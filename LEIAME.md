# Régua de cobrança Asaas: como colocar no ar

Todo dia útil às 9h (Brasília), o GitHub roda `enviar.js`. Ele busca no Asaas os boletos em aberto, vê quem está num ponto da régua (5 dias antes, no dia, e 1, 3, 5, 10, 15, 20, 25 e 30 dias de atraso) e envia o e-mail (pela Brevo) e o WhatsApp (pela API oficial da Meta) com os textos aprovados.

Custo de software: zero. O WhatsApp é cobrado pela Meta por mensagem enviada (centavos por mensagem de utilidade).

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `regua.js` | A régua: pontos, textos e quem recebe o quê a cada dia |
| `enviar.js` | Busca no Asaas e envia e-mail e WhatsApp |
| `teste.js` | Testes automáticos da régua, rodados antes de cada envio |
| `modelos-whatsapp.md` | Os 10 modelos para cadastrar e aprovar na Meta |
| `.github/workflows/regua.yml` | O agendamento diário no GitHub |

## Passo a passo

1. **GitHub.** Crie uma conta gratuita em github.com e conecte-a ao Claude. O código vai para um repositório privado.
2. **Brevo (e-mail).** Crie uma conta gratuita em brevo.com (até 300 e-mails por dia). Cadastre `contato@rochaesilvaadvogados.com.br` como remetente e autentique o domínio `rochaesilvaadvogados.com.br` (a Brevo mostra os registros para colocar no DNS do site). Sem isso, os e-mails tendem a cair no spam. Gere uma chave de API em SMTP & API.
3. **WhatsApp.** Sem a API da Meta (`WHATSAPP_TOKEN` vazio), o escritório recebe todo dia útil um e-mail com um link por mensagem: cada link abre a conversa no WhatsApp do número atual com o texto pronto, e basta apertar enviar. Para envio 100% automático no futuro: **(Meta).** Crie uma conta no Meta Business (business.facebook.com), adicione o número (19) 99648-4714 à plataforma do WhatsApp Business, de preferência na modalidade de coexistência, que mantém o app funcionando no celular. Cadastre os 10 modelos de `modelos-whatsapp.md`, cadastre uma forma de pagamento, gere um token permanente e anote o ID do número.
4. **Chaves no GitHub.** No repositório, em Settings > Secrets and variables > Actions, crie os segredos `ASAAS_API_KEY`, `BREVO_API_KEY`, `WHATSAPP_TOKEN` e `WHATSAPP_PHONE_ID`. Em Variables, crie `TESTE_EMAIL` e `TESTE_CELULAR` com os contatos do escritório. As chaves ficam só ali, nunca no chat.
5. **Asaas.** Desligue os avisos automáticos de vencimento e atraso do próprio Asaas, para o cliente não receber mensagens em dobro. Pode manter o aviso de "cobrança recebida".
6. **Testar.** Em Actions > Régua de cobrança > Run workflow:
    1. `simular`: mostra quem receberia o quê, sem enviar nada.
    2. `teste`: envia as mensagens do dia para o e-mail e o WhatsApp do escritório.
    3. Quando estiver tudo certo, crie a variável `MODO` com o valor `producao`. A partir daí o envio diário vai para os clientes.

Cada execução mostra, na aba Actions, uma tabela com cada mensagem e se foi enviada ou falhou.

## Regras que o código já segue

- Envia só de segunda a sexta. Na segunda, também cobre os pontos que caíram no sábado e no domingo.
- Não envia para boletos pagos ou cancelados, nem para clientes com notificações desativadas no Asaas.
- WhatsApp só vai para celular válido; e-mail só se o cliente tiver e-mail cadastrado.
- Feriados ainda não são considerados.
- Rodar o envio duas vezes no mesmo dia repete as mensagens. Use `simular` para conferir.
