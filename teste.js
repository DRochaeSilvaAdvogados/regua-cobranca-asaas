const r = require('./regua.js');
const assert = require('assert');
const cli = { name: 'Maria Souza', email: 'm@x.com', mobilePhone: '(19) 99999-1234' };
const mk = (id, status, dueDate) => ({ id, status, value: 1500, dueDate, description: 'honorários dez/2026', invoiceUrl: 'https://www.asaas.com/i/abc123', cliente: cli });
// hoje = quarta 2026-12-16
const hoje = '2026-12-16';
const cobs = [
  mk('a','PENDING','2026-12-21'), // -5
  mk('b','PENDING','2026-12-16'), // 0
  mk('c','OVERDUE','2026-12-15'), // 1
  mk('d','OVERDUE','2026-12-13'), // 3
  mk('e','OVERDUE','2026-11-16'), // 30
  mk('f','OVERDUE','2026-12-14'), // 2 -> nada
  mk('g','RECEIVED','2026-12-15'), // pago
  mk('h','OVERDUE','2026-11-15'), // 31 -> nada
];
const m = r.montarMensagens(cobs, hoje);
const by = {}; m.forEach(x => (by[x.cobrancaId] = by[x.cobrancaId] || []).push(x.canal));
console.log(by);
assert.deepStrictEqual(by.a, ['email','whatsapp']);
assert.deepStrictEqual(by.b, ['email','whatsapp']);
assert.deepStrictEqual(by.d, ['email','whatsapp']);
assert.ok(!by.f && !by.g && !by.h && by.c && by.e);
// segunda 2026-12-21 cobre sab 19 e dom 20
const seg = r.montarMensagens([mk('s','OVERDUE','2026-12-18'), mk('t','OVERDUE','2026-12-16')], '2026-12-21');
console.log(seg.map(x=>x.cobrancaId+':'+x.ponto));
assert.ok(seg.some(x=>x.cobrancaId==='s' && x.ponto===1)); // venceu sex, D+1 caiu no sab
assert.ok(seg.some(x=>x.cobrancaId==='t' && x.ponto===3)); // D+3 caiu no sab
assert.strictEqual(r.montarMensagens(cobs,'2026-12-19').length,0);
assert.strictEqual(r.celularE164('(19) 99648-4714'),'5519996484714');
assert.strictEqual(r.realBR(1234.5),'R$ 1.234,50');
console.log(r.periodoBusca('2026-12-21'), r.hojeSaoPaulo());
console.log('OK');
const tm = r.montarMensagens([mk('b','PENDING','2026-12-16')], '2026-12-16', {email:'contato@teste.com', celular:'(19) 99648-4714'});
console.log(tm.map(x=>x.para)); assert.ok(tm.every(x=>x.para==='contato@teste.com'||x.para==='5519996484714'));
assert.strictEqual(r.nomeTratamento({name:'MARIA DILMA DE SOUZA', cpfCnpj:'12345678901'}), 'Maria');
assert.strictEqual(r.nomeTratamento({name:'NOVA MAQ COMPRA E VENDA DE MAQUINA LTDA', cpfCnpj:'12.345.678/0001-90'}), 'Nova Maq Compra e Venda de Maquina Ltda');
console.log('OK nomes');
