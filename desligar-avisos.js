// Desliga no Asaas os avisos automáticos de vencimento e atraso de todos os clientes,
// para o cliente não receber em dobro (a régua própria já cobre esses pontos).
// Mantém: cobrança criada, cobrança atualizada e pagamento recebido.
//
// APLICAR=sim  aplica as mudanças; sem isso, só lista o que mudaria.
// Roda de novo sem problema: só altera o que ainda estiver ligado (pega clientes novos).

const ASAAS = 'https://api.asaas.com/v3';
const DESLIGAR = new Set(['PAYMENT_DUEDATE_WARNING', 'PAYMENT_OVERDUE', 'SEND_LINHA_DIGITAVEL']);
const aplicar = process.env.APLICAR === 'sim';

async function asaas(caminho, opt = {}) {
  const r = await fetch(ASAAS + caminho, {
    ...opt,
    headers: { access_token: process.env.ASAAS_API_KEY, 'User-Agent': 'regua-cobranca', 'Content-Type': 'application/json' },
  });
  if (!r.ok) throw new Error(`Asaas ${caminho}: ${r.status} ${await r.text()}`);
  return r.json();
}

async function todos(caminho) {
  const itens = [];
  for (let offset = 0; ; offset += 100) {
    const sep = caminho.includes('?') ? '&' : '?';
    const pg = await asaas(`${caminho}${sep}limit=100&offset=${offset}`);
    itens.push(...pg.data);
    if (!pg.hasMore) break;
  }
  return itens;
}

async function main() {
  if (!process.env.ASAAS_API_KEY) throw new Error('Falta ASAAS_API_KEY');
  const clientes = await todos('/customers');
  let total = 0;
  for (const cli of clientes) {
    const nots = await todos(`/customers/${cli.id}/notifications`);
    const ligados = nots.filter((n) => DESLIGAR.has(n.event) && n.enabled);
    if (!ligados.length) continue;
    total += ligados.length;
    console.log(`${cli.name}: ${ligados.map((n) => `${n.event}(${n.scheduleOffset})`).join(', ')}`);
    if (aplicar) {
      await asaas('/notifications/batch', {
        method: 'PUT',
        body: JSON.stringify({ customer: cli.id, notifications: ligados.map((n) => ({ id: n.id, enabled: false })) }),
      });
    }
  }
  console.log(`${clientes.length} clientes, ${total} avisos ${aplicar ? 'desligados' : 'seriam desligados (simulação)'}.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
