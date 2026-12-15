// Régua de cobrança - D. Rocha e Silva Advogados
// Lógica pura: recebe cobranças do Asaas (já com os dados do cliente) e a data de hoje,
// devolve a lista de mensagens a enviar. Usada no nó "Code" do n8n e nos testes.

const ESCRITORIO = 'D. Rocha e Silva Advogados';
const ENCARGOS = 'multa de 10%, correção monetária pela Tabela Prática do TJSP e juros de mora de 0,33% ao dia';

// dias em relação ao vencimento (negativo = antes), tom e canais
const PONTOS = [
  { dias: -5, email: true, whatsapp: true },
  { dias: 0, email: true, whatsapp: true },
  { dias: 1, email: true, whatsapp: true },
  { dias: 3, email: true, whatsapp: true },
  { dias: 5, email: true, whatsapp: true },
  { dias: 10, email: true, whatsapp: true },
  { dias: 15, email: true, whatsapp: true },
  { dias: 20, email: true, whatsapp: true },
  { dias: 25, email: true, whatsapp: true },
  { dias: 30, email: true, whatsapp: true },
];

const DESCONSIDERE = 'Se já pagou, desconsidere esta mensagem.';
const ASSINATURA = `Atenciosamente, ${ESCRITORIO}.`;

// Textos aprovados no documento "Régua de cobrança e textos"
const TEXTOS = {
  '-5': (c) => ({
    assunto: `Lembrete: seu boleto vence em ${c.vencimento}`,
    email: `Olá, ${c.nome}. Passando para lembrar que o boleto referente a ${c.descricao}, no valor de ${c.valor}, vence em ${c.vencimento}. Você pode acessá-lo pelo link: ${c.link}. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Olá, ${c.nome}! Lembrete do escritório ${ESCRITORIO}: seu boleto de ${c.valor} vence em ${c.vencimento}. Acesse aqui: ${c.link}. Se já pagou, por favor desconsidere.`,
  }),
  '0': (c) => ({
    assunto: 'Seu boleto vence hoje',
    email: `Olá, ${c.nome}. O boleto referente a ${c.descricao}, no valor de ${c.valor}, vence hoje, ${c.vencimento}. Para pagar, acesse: ${c.link}. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Olá, ${c.nome}! Seu boleto de ${c.valor} vence hoje. Para pagar: ${c.link}. Se já pagou, desconsidere. ${ESCRITORIO}.`,
  }),
  '1': (c) => ({
    assunto: `Boleto em aberto desde ${c.vencimento}`,
    email: `Olá, ${c.nome}. Não identificamos até agora o pagamento do boleto de ${c.valor}, vencido em ${c.vencimento}. Pode ter sido apenas um esquecimento. A segunda via atualizada está em: ${c.link}. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Olá, ${c.nome}. Não identificamos o pagamento do boleto de ${c.valor}, vencido ontem. Segunda via atualizada: ${c.link}. Se já pagou, desconsidere. ${ESCRITORIO}.`,
  }),
  '3': (c) => ({
    assunto: 'Lembrete: boleto vencido há 3 dias',
    email: `Olá, ${c.nome}. O boleto referente a ${c.descricao}, no valor de ${c.valor}, está vencido desde ${c.vencimento}. Para regularizar, acesse a segunda via: ${c.link}. Se tiver qualquer dúvida, é só responder este e-mail. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Olá, ${c.nome}. Seu boleto de ${c.valor} está vencido há 3 dias. Segunda via: ${c.link}. Qualquer dúvida, é só responder aqui. Se já pagou, desconsidere.`,
  }),
  '5': (c) => ({
    assunto: 'Pendência financeira em aberto',
    email: `Olá, ${c.nome}. Seguimos sem identificar o pagamento do boleto de ${c.valor}, vencido em ${c.vencimento}. Pedimos que regularize pelo link ${c.link}. Se estiver com alguma dificuldade, responda este e-mail para conversarmos. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Olá, ${c.nome}. O boleto de ${c.valor} segue em aberto há 5 dias. Para regularizar: ${c.link}. Se estiver com dificuldade, responda aqui que conversamos. Se já pagou, desconsidere.`,
  }),
  '10': (c) => ({
    assunto: 'Boleto vencido há 10 dias',
    email: `Prezado(a) ${c.nome}, o boleto referente a ${c.descricao}, no valor de ${c.valor}, está vencido há 10 dias. Solicitamos a regularização pelo link ${c.link}, acrescido dos encargos previstos em contrato: ${ENCARGOS}. Caso prefira negociar, responda este e-mail. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Prezado(a) ${c.nome}, seu boleto de ${c.valor} está vencido há 10 dias. Solicitamos a regularização: ${c.link}. Se preferir negociar, responda esta mensagem. Se já pagou, desconsidere.`,
  }),
  '15': (c) => ({
    assunto: 'Débito em aberto há 15 dias',
    email: `Prezado(a) ${c.nome}, o boleto referente a ${c.descricao}, no valor de ${c.valor}, permanece em aberto desde ${c.vencimento}. Pedimos a regularização pelo link ${c.link}. Estamos à disposição para combinar uma forma de pagamento: basta responder este e-mail. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Prezado(a) ${c.nome}, o boleto de ${c.valor} está em aberto há 15 dias. Regularize em ${c.link} ou responda aqui para combinarmos uma forma de pagamento. Se já pagou, desconsidere.`,
  }),
  '20': (c) => ({
    assunto: 'Proposta para regularizar seu débito',
    email: `Prezado(a) ${c.nome}, o boleto de ${c.valor}, vencido em ${c.vencimento}, continua em aberto. Sabemos que imprevistos acontecem e queremos ajudar: responda este e-mail para negociarmos prazo ou parcelamento. Se preferir pagar à vista, use o link ${c.link}. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Prezado(a) ${c.nome}, o boleto de ${c.valor} segue em aberto há 20 dias. Podemos negociar prazo ou parcelamento: é só responder aqui. Para pagar agora: ${c.link}. Se já pagou, desconsidere.`,
  }),
  '25': (c) => ({
    assunto: 'Comunicado sobre débito em aberto',
    email: `Prezado(a) ${c.nome}, informamos que o boleto referente a ${c.descricao}, no valor de ${c.valor}, está vencido há 25 dias. Solicitamos a regularização até o 30º dia de atraso pelo link ${c.link}, ou o contato para negociação respondendo este e-mail. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Prezado(a) ${c.nome}, seu boleto de ${c.valor} está vencido há 25 dias. Pedimos a regularização nos próximos dias: ${c.link}. Para negociar, responda aqui. Se já pagou, desconsidere.`,
  }),
  '30': (c) => ({
    assunto: 'Aviso final sobre débito em aberto',
    email: `Prezado(a) ${c.nome}, o boleto referente a ${c.descricao}, no valor de ${c.valor}, completa hoje 30 dias de atraso. Este é nosso último aviso automático. Sem a regularização ou um acordo, o débito será encaminhado para protesto e cobrança judicial, conforme previsto em contrato. Para pagar, acesse ${c.link}; para negociar, responda este e-mail. ${DESCONSIDERE} ${ASSINATURA}`,
    whatsapp: `Prezado(a) ${c.nome}, o boleto de ${c.valor} completa 30 dias de atraso. Este é nosso último aviso automático. Sem pagamento ou acordo, o débito será encaminhado para protesto e cobrança judicial, conforme contrato. Pague em ${c.link} ou responda para negociar. Se já pagou, desconsidere.`,
  }),
};

// Modelos de WhatsApp para aprovação na Meta: o mesmo texto, com {{1}}, {{2}}... no lugar dos campos.
// A Meta exige variáveis numeradas em sequência, então numeramos na ordem em que aparecem.
const CAMPOS = ['nome', 'valor', 'vencimento', 'descricao', 'link'];
const NOMES_TEMPLATE = { '-5': 'regua_antes_5', '0': 'regua_vencimento', '1': 'regua_atraso_1', '3': 'regua_atraso_3',
  '5': 'regua_atraso_5', '10': 'regua_atraso_10', '15': 'regua_atraso_15', '20': 'regua_atraso_20',
  '25': 'regua_atraso_25', '30': 'regua_atraso_30' };
const TEMPLATES_WHATSAPP = {};
for (const k of Object.keys(TEXTOS)) {
  const marc = Object.fromEntries(CAMPOS.map((f) => [f, `@@${f}@@`]));
  let corpo = TEXTOS[k](marc).whatsapp;
  const campos = [];
  corpo = corpo.replace(/@@(\w+)@@/g, (_, f) => {
    let i = campos.indexOf(f);
    if (i < 0) { campos.push(f); i = campos.length - 1; }
    return `{{${i + 1}}}`;
  });
  TEMPLATES_WHATSAPP[k] = { nome: NOMES_TEMPLATE[k], corpo, campos };
}

// ---------- utilidades ----------
const DIA_MS = 86400000;
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const diasEntre = (de, ate) => Math.round((parseISO(ate) - parseISO(de)) / DIA_MS);
const addDias = (iso, n) => new Date(parseISO(iso) + n * DIA_MS).toISOString().slice(0, 10);
const diaSemana = (iso) => new Date(parseISO(iso)).getUTCDay(); // 0 = domingo
const dataBR = (iso) => iso.split('-').reverse().join('/');
const realBR = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const soDigitos = (s) => String(s || '').replace(/\D/g, '');

// Nome para a saudação: primeiro nome da pessoa física; nome completo da empresa (CNPJ).
// O Asaas costuma guardar nomes em maiúsculas, então ajusta para "Maria" / "Nova Maq Compra e Venda ... Ltda".
const MINUSCULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em']);
function titulo(txt) {
  return txt.toLowerCase().split(/\s+/).filter(Boolean)
    .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
}
function nomeTratamento(cli) {
  const nome = String(cli.name || '').trim();
  if (!nome) return 'cliente';
  if (soDigitos(cli.cpfCnpj).length === 14) return titulo(nome);
  return titulo(nome.split(/\s+/)[0]);
}

// "Honorários advocatícios. " -> "honorários advocatícios"
function limparDescricao(d) {
  const t = String(d || '').trim().replace(/[\s.,;]+$/, '');
  if (!t) return 'honorários advocatícios';
  return t.charAt(0).toLowerCase() + t.slice(1);
}

// Data de hoje no fuso de São Paulo, formato AAAA-MM-DD
function hojeSaoPaulo(agora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora);
}

// Celular brasileiro no formato internacional (5519999999999), ou null se inválido
function celularE164(tel) {
  let d = soDigitos(tel);
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  if (d.length !== 11 || d[2] !== '9') return null;
  return '55' + d;
}

// Datas que o envio de hoje cobre. A régua roda de segunda a sexta;
// na segunda-feira também envia os pontos que caíram no sábado e no domingo.
function datasCobertas(hoje) {
  const dow = diaSemana(hoje);
  if (dow === 0 || dow === 6) return [];
  if (dow === 1) return [hoje, addDias(hoje, -1), addDias(hoje, -2)];
  return [hoje];
}

/**
 * cobrancas: itens com { id, status, value, dueDate, description, invoiceUrl, bankSlipUrl,
 *                        cliente: { name, email, mobilePhone, notificationDisabled } }
 * Retorna mensagens: { canal, para, assunto?, texto, cobrancaId, ponto }
 */
// modoTeste: { email, celular } troca todos os destinatários pelos contatos do escritório
function montarMensagens(cobrancas, hoje = hojeSaoPaulo(), modoTeste = null) {
  const datas = datasCobertas(hoje);
  const saida = [];
  for (const cob of cobrancas) {
    if (!['PENDING', 'OVERDUE'].includes(cob.status)) continue;
    const cli = { ...(cob.cliente || {}) };
    if (cli.notificationDisabled) continue;
    // ponto da régua que caiu em alguma das datas cobertas hoje
    const ponto = PONTOS.find((p) => datas.some((d) => diasEntre(cob.dueDate, d) === p.dias));
    if (!ponto) continue;
    if (ponto.dias > 0 && cob.status !== 'OVERDUE') continue; // já pago ou cancelado
    if (ponto.dias <= 0 && cob.status !== 'PENDING') continue;

    const c = {
      nome: nomeTratamento(cli),
      valor: realBR(cob.value),
      vencimento: dataBR(cob.dueDate),
      descricao: limparDescricao(cob.description),
      link: cob.invoiceUrl || cob.bankSlipUrl,
    };
    const t = TEXTOS[String(ponto.dias)](c);
    const base = { cobrancaId: cob.id, ponto: ponto.dias, cliente: (cob.cliente || {}).name || '', valor: c.valor, vencimento: c.vencimento };
    if (modoTeste) { cli.email = modoTeste.email; cli.mobilePhone = modoTeste.celular; }
    if (ponto.email && cli.email) saida.push({ ...base, canal: 'email', para: cli.email, assunto: t.assunto, texto: t.email });
    const cel = celularE164(cli.mobilePhone);
    if (ponto.whatsapp && cel) {
      const tpl = TEMPLATES_WHATSAPP[String(ponto.dias)];
      saida.push({ ...base, canal: 'whatsapp', para: cel, texto: t.whatsapp,
        template: tpl.nome, parametros: tpl.campos.map((k) => c[k]) });
    }
  }
  return saida;
}

// Período de vencimentos a buscar no Asaas para o envio de hoje
function periodoBusca(hoje = hojeSaoPaulo()) {
  const datas = datasCobertas(hoje);
  if (!datas.length) return null;
  const min = datas[datas.length - 1];
  return { vencimentoDe: addDias(min, -30), vencimentoAte: addDias(hoje, 5) };
}

if (typeof module !== 'undefined') {
  module.exports = { nomeTratamento, PONTOS, TEXTOS, TEMPLATES_WHATSAPP, montarMensagens, periodoBusca, datasCobertas, hojeSaoPaulo, celularE164, realBR };
}
