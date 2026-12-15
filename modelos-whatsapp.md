# Modelos de WhatsApp para aprovar na Meta

Cadastre cada modelo no Gerenciador do WhatsApp (WhatsApp Manager > Modelos de mensagem > Criar modelo) com:

- Categoria: **Utilidade**
- Idioma: **Português (BR)**
- Nome: exatamente como abaixo
- Corpo: copie o texto; para as variáveis, a Meta pede um exemplo de cada uma (use os exemplos indicados)

Exemplos: nome = Maria; valor = R$ 1.500,00; vencimento = 20/12/2026; link = https://www.asaas.com/i/exemplo

## regua_antes_5

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = vencimento, {{4}} = link

> Olá, {{1}}! Lembrete do escritório D. Rocha e Silva Advogados: seu boleto de {{2}} vence em {{3}}. Acesse aqui: {{4}}. Se já pagou, por favor desconsidere.

## regua_vencimento

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Olá, {{1}}! Seu boleto de {{2}} vence hoje. Para pagar: {{3}}. Se já pagou, desconsidere. D. Rocha e Silva Advogados.

## regua_atraso_1

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Olá, {{1}}. Não identificamos o pagamento do boleto de {{2}}, vencido ontem. Segunda via atualizada: {{3}}. Se já pagou, desconsidere. D. Rocha e Silva Advogados.

## regua_atraso_3

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Olá, {{1}}. Seu boleto de {{2}} está vencido há 3 dias. Segunda via: {{3}}. Qualquer dúvida, é só responder aqui. Se já pagou, desconsidere.

## regua_atraso_5

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Olá, {{1}}. O boleto de {{2}} segue em aberto há 5 dias. Para regularizar: {{3}}. Se estiver com dificuldade, responda aqui que conversamos. Se já pagou, desconsidere.

## regua_atraso_10

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Prezado(a) {{1}}, seu boleto de {{2}} está vencido há 10 dias. Solicitamos a regularização: {{3}}. Se preferir negociar, responda esta mensagem. Se já pagou, desconsidere.

## regua_atraso_15

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Prezado(a) {{1}}, o boleto de {{2}} está em aberto há 15 dias. Regularize em {{3}} ou responda aqui para combinarmos uma forma de pagamento. Se já pagou, desconsidere.

## regua_atraso_20

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Prezado(a) {{1}}, o boleto de {{2}} segue em aberto há 20 dias. Podemos negociar prazo ou parcelamento: é só responder aqui. Para pagar agora: {{3}}. Se já pagou, desconsidere.

## regua_atraso_25

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Prezado(a) {{1}}, seu boleto de {{2}} está vencido há 25 dias. Pedimos a regularização nos próximos dias: {{3}}. Para negociar, responda aqui. Se já pagou, desconsidere.

## regua_atraso_30

Variáveis: {{1}} = nome, {{2}} = valor, {{3}} = link

> Prezado(a) {{1}}, o boleto de {{2}} completa 30 dias de atraso. Este é nosso último aviso automático. Sem pagamento ou acordo, o débito será encaminhado para protesto e cobrança judicial, conforme contrato. Pague em {{3}} ou responda para negociar. Se já pagou, desconsidere.
