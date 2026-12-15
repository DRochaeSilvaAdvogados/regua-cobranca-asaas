// Envio diário da régua de cobrança.
// Busca cobranças no Asaas, decide as mensagens do dia (regua.js) e envia por e-mail (Brevo) e WhatsApp (Meta).
//
// Variáveis de ambiente (no GitHub, em Settings > Secrets and variables > Actions):
//   ASAAS_API_KEY        chave de API do Asaas (obrigatória)
//   BREVO_API_KEY        chave de API da Brevo, para e-mail
//   EMAIL_REMETENTE      e-mail que envia e recebe respostas (padrão contato@rochaesilvaadvogados.com.br)
//   WHATSAPP_TOKEN       token permanente da API do WhatsApp (Meta)
//   WHATSAPP_PHONE_ID    ID do número de telefone na Meta
//   MODO                 simular (padrão: só mostra o que enviaria) | teste (envia tudo ao escritório) | producao
//   TESTE_EMAIL, TESTE_CELULAR   destinos do modo teste
//   HOJE                 opcional, AAAA-MM-DD, para simular outro dia

const { montarMensagens, periodoBusca, hojeSaoPaulo } = require('./regua.js');

const ASAAS = 'https://api.asaas.com/v3';
const GRAPH = 'https://graph.facebook.com/v23.0';
const env = process.env;
const MODO = (env.MODO || 'simular').toLowerCase();
const REMETENTE = env.EMAIL_REMETENTE || 'contato@rochaesilvaadvogados.com.br';
const NOME_REMETENTE = 'D. Rocha e Silva Advogados';

async function asaas(caminho) {
  const r = await fetch(ASAAS + caminho, {
    headers: { access_token: env.ASAAS_API_KEY, 'User-Agent': 'regua-cobranca', 'Content-Type': 'application/json' },
  });
  if (!r.ok) throw new Error(`Asaas ${caminho}: ${r.status} ${await r.text()}`);
  return r.json();
}

async function buscarCobrancas(de, ate) {
  const itens = [];
  for (let offset = 0; ; offset += 100) {
    const q = `/payments?dueDate%5Bge%5D=${de}&dueDate%5Ble%5D=${ate}&limit=100&offset=${offset}`;
    const pg = await asaas(q);
    itens.push(...pg.data);
    if (!pg.hasMore) break;
  }
  const abertas = itens.filter((c) => c.status === 'PENDING' || c.status === 'OVERDUE');
  const clientes = {};
  for (const id of [...new Set(abertas.map((c) => c.customer))]) clientes[id] = await asaas(`/customers/${id}`);
  return abertas.map((c) => ({ ...c, cliente: clientes[c.customer] }));
}

async function enviarEmail(m) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: NOME_REMETENTE, email: REMETENTE },
      replyTo: { email: REMETENTE, name: NOME_REMETENTE },
      to: [{ email: m.para }],
      subject: m.assunto,
      textContent: m.texto,
    }),
  });
  if (!r.ok) throw new Error(`Brevo ${r.status} ${await r.text()}`);
}

async function enviarWhatsApp(m) {
  const r = await fetch(`${GRAPH}/${env.WHATSAPP_PHONE_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: m.para,
      type: 'template',
      template: {
        name: m.template,
        language: { code: 'pt_BR' },
        components: [{ type: 'body', parameters: m.parametros.map((t) => ({ type: 'text', text: String(t) })) }],
      },
    }),
  });
  if (!r.ok) throw new Error(`WhatsApp ${r.status} ${await r.text()}`);
}

const rotulo = (d) => (d < 0 ? `${-d} dias antes do vencimento` : d === 0 ? 'vence hoje' : `${d} dias de atraso`);

async function main() {
  if (!env.ASAAS_API_KEY) throw new Error('Falta ASAAS_API_KEY');
  const hoje = env.HOJE || hojeSaoPaulo();
  const periodo = periodoBusca(hoje);
  console.log(`Régua de ${hoje} - modo ${MODO}`);
  if (!periodo) return console.log('Fim de semana: nada a enviar.');

  const cobrancas = await buscarCobrancas(periodo.vencimentoDe, periodo.vencimentoAte);
  const teste = MODO === 'teste' ? { email: env.TESTE_EMAIL || REMETENTE, celular: env.TESTE_CELULAR } : null;
  const msgs = montarMensagens(cobrancas, hoje, teste);
  console.log(`${cobrancas.length} cobranças em aberto no período, ${msgs.length} mensagens para hoje.`);

  const linhas = [];
  const linksWhats = [];
  let falhas = 0;
  for (const m of msgs) {
    let st = 'simulado';
    if (MODO !== 'simular') {
      try {
        if (m.canal === 'email') {
          if (!env.BREVO_API_KEY) { st = 'pulado (sem BREVO_API_KEY)'; } else { await enviarEmail(m); st = 'enviado'; }
        } else if (m.canal === 'whatsapp') {
          if (env.WHATSAPP_TOKEN) { await enviarWhatsApp(m); st = 'enviado'; }
          else { linksWhats.push(m); st = 'na lista de links'; }
        }
      } catch (e) { st = 'FALHOU: ' + e.message.replace(/\s+/g, ' '); falhas++; }
    }
    const linha = `| ${m.cliente} | ${m.valor} | ${m.vencimento} | D${m.ponto >= 0 ? '+' : ''}${m.ponto} | ${m.canal} | ${st} |`;
    linhas.push(linha);
    console.log(linha);
    if (MODO === 'simular') console.log(`    para: ${m.para}${m.assunto ? `\n    assunto: ${m.assunto}` : ''}\n    ${m.texto}\n`);
  }
  // Sem API do WhatsApp: manda ao escritório um e-mail com um link por mensagem,
  // que abre a conversa no WhatsApp já com o texto pronto.
  if (linksWhats.length && env.BREVO_API_KEY) {
    const itens = linksWhats.map((m) =>
      `${m.cliente} (${m.valor}, venc. ${m.vencimento}, ${rotulo(m.ponto)}):\nhttps://wa.me/${m.para}?text=${encodeURIComponent(m.texto)}`);
    try {
      await enviarEmail({
        para: env.TESTE_EMAIL || REMETENTE,
        assunto: `WhatsApp de cobrança do dia: ${linksWhats.length} mensagem(ns)`,
        texto: `Clique em cada link para abrir a conversa no WhatsApp com o texto pronto e aperte enviar.\n\n${itens.join('\n\n')}`,
      });
      console.log(`E-mail com ${linksWhats.length} links de WhatsApp enviado ao escritório.`);
    } catch (e) { console.error('Falha no e-mail de links: ' + e.message); falhas++; }
  }

  if (env.GITHUB_STEP_SUMMARY) {
    require('fs').appendFileSync(env.GITHUB_STEP_SUMMARY,
      `## Régua de ${hoje} (${MODO})\n\n| Cliente | Valor | Vencimento | Ponto | Canal | Situação |\n| --- | --- | --- | --- | --- | --- |\n${linhas.join('\n')}\n`);
  }
  if (falhas) { console.error(`${falhas} envios falharam.`); process.exitCode = 1; }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
