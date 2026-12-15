// Relatório de inadimplência: todos os boletos vencidos no Asaas, enviado por e-mail ao escritório
// com uma planilha (CSV) anexa.
//
// Variáveis: ASAAS_API_KEY, BREVO_API_KEY, EMAIL_REMETENTE (destino e remetente), HOJE (opcional)

const { hojeSaoPaulo, realBR, PONTOS } = require('./regua.js');

const ASAAS = 'https://api.asaas.com/v3';
const env = process.env;
const ESCRITORIO = env.EMAIL_REMETENTE || 'contato@rochaesilvaadvogados.com.br';
const MULTA = 0.10; // 10% (contrato)
const JUROS_DIA = 0.0033; // 0,33% ao dia (contrato)

async function asaas(caminho) {
  const r = await fetch(ASAAS + caminho, {
    headers: { access_token: env.ASAAS_API_KEY, 'User-Agent': 'regua-cobranca' },
  });
  if (!r.ok) throw new Error(`Asaas ${caminho}: ${r.status} ${await r.text()}`);
  return r.json();
}

async function todos(caminho) {
  const itens = [];
  for (let offset = 0; ; offset += 100) {
    const pg = await asaas(`${caminho}&limit=100&offset=${offset}`);
    itens.push(...pg.data);
    if (!pg.hasMore) break;
  }
  return itens;
}

const dias = (de, ate) => Math.round((Date.parse(ate) - Date.parse(de)) / 86400000);
const dataBR = (iso) => iso.split('-').reverse().join('/');
const numBR = (v) => v.toFixed(2).replace('.', ',');

// Último ponto da régua já alcançado (ou "fora da régua" depois de 30 dias)
function pontoRegua(d) {
  if (d > 30) return 'Encerrada: avaliar protesto/ação';
  const p = PONTOS.filter((x) => x.dias > 0 && x.dias <= d).pop();
  return p ? `Aviso de ${p.dias} dia${p.dias > 1 ? 's' : ''}` : 'Nenhum aviso ainda';
}

function montar(cobrancas, clientes, hoje) {
  return cobrancas.map((c) => {
    const cli = clientes[c.customer] || {};
    const d = dias(c.dueDate, hoje);
    const atualizado = c.value * (1 + MULTA + JUROS_DIA * d);
    return {
      cliente: cli.name || c.customer, documento: cli.cpfCnpj || '', email: cli.email || '',
      celular: cli.mobilePhone || cli.phone || '', descricao: (c.description || '').trim(),
      vencimento: c.dueDate, dias: d, valor: c.value, atualizado, regua: pontoRegua(d), link: c.invoiceUrl || '',
    };
  }).sort((a, b) => b.dias - a.dias);
}

function csv(linhas) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const cab = ['Cliente', 'CPF/CNPJ', 'E-mail', 'Celular', 'Descrição', 'Vencimento', 'Dias de atraso',
    'Valor original (R$)', 'Valor com multa e juros (R$)', 'Situação na régua', 'Link do boleto'];
  const corpo = linhas.map((l) => [l.cliente, l.documento, l.email, l.celular, l.descricao, dataBR(l.vencimento),
    l.dias, numBR(l.valor), numBR(l.atualizado), l.regua, l.link].map(esc).join(';'));
  return '﻿' + [cab.map(esc).join(';'), ...corpo].join('\r\n'); // BOM para o Excel abrir com acentos
}

function html(linhas, hoje) {
  const total = linhas.reduce((s, l) => s + l.valor, 0);
  const totalAt = linhas.reduce((s, l) => s + l.atualizado, 0);
  const faixa = (a, b) => linhas.filter((l) => l.dias >= a && l.dias <= b);
  const resumo = [['1 a 10 dias', faixa(1, 10)], ['11 a 30 dias', faixa(11, 30)], ['Mais de 30 dias', faixa(31, 1e9)]]
    .map(([n, ls]) => `<tr><td>${n}</td><td align="right">${ls.length}</td><td align="right">${realBR(ls.reduce((s, l) => s + l.valor, 0))}</td></tr>`).join('');
  const td = 'style="padding:4px 8px;border-bottom:1px solid #ddd"';
  const linhasHtml = linhas.map((l) => `<tr><td ${td}>${l.cliente}</td><td ${td}>${dataBR(l.vencimento)}</td>` +
    `<td ${td} align="right">${l.dias}</td><td ${td} align="right">${realBR(l.valor)}</td>` +
    `<td ${td} align="right">${realBR(l.atualizado)}</td><td ${td}>${l.regua}</td><td ${td}><a href="${l.link}">boleto</a></td></tr>`).join('');
  return `<div style="font-family:Arial,sans-serif;font-size:14px">
<p><b>${linhas.length} boletos vencidos</b> em ${dataBR(hoje)}, somando <b>${realBR(total)}</b>
(${realBR(totalAt)} com multa de 10% e juros de 0,33% ao dia, sem correção monetária).</p>
<table cellspacing="0" style="border-collapse:collapse;margin-bottom:16px"><tr><th align="left">Atraso</th><th>Boletos</th><th>Valor original</th></tr>${resumo}</table>
<table cellspacing="0" style="border-collapse:collapse"><tr><th align="left">Cliente</th><th>Vencimento</th><th>Dias</th><th>Valor</th><th>Com encargos</th><th align="left">Régua</th><th></th></tr>${linhasHtml}</table>
<p style="color:#666">A planilha completa, com contatos, está anexa. O valor com encargos é estimado e não inclui a correção pela Tabela Prática do TJSP.</p></div>`;
}

async function main() {
  if (!env.ASAAS_API_KEY) throw new Error('Falta ASAAS_API_KEY');
  const hoje = env.HOJE || hojeSaoPaulo();
  const cobrancas = await todos('/payments?status=OVERDUE');
  const clientes = {};
  for (const id of [...new Set(cobrancas.map((c) => c.customer))]) clientes[id] = await asaas(`/customers/${id}`);
  const linhas = montar(cobrancas, clientes, hoje);
  const total = linhas.reduce((s, l) => s + l.valor, 0);
  console.log(`${linhas.length} boletos vencidos, ${realBR(total)}.`);
  linhas.forEach((l) => console.log(`| ${l.cliente} | ${dataBR(l.vencimento)} | ${l.dias} dias | ${realBR(l.valor)} | ${l.regua} |`));

  if (!env.BREVO_API_KEY) return console.log('Sem BREVO_API_KEY: relatório não enviado por e-mail.');
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Régua de cobrança', email: ESCRITORIO },
      to: [{ email: ESCRITORIO }],
      subject: `Inadimplência em ${dataBR(hoje)}: ${linhas.length} boletos, ${realBR(total)}`,
      htmlContent: html(linhas, hoje),
      attachment: [{ name: `inadimplencia-${hoje}.csv`, content: Buffer.from(csv(linhas), 'utf8').toString('base64') }],
    }),
  });
  if (!r.ok) throw new Error(`Brevo ${r.status} ${await r.text()}`);
  console.log(`Relatório enviado para ${ESCRITORIO}.`);
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { montar, csv, html, pontoRegua };
