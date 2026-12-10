# Automação de WhatsApp da Mypeddi

Objetivo: o restaurante não perder cliente por demora no WhatsApp.
A automação responde na hora, avisa o status do pedido, chama uma pessoa
quando o cliente pede e faz **um** follow-up se ele conversou e não pediu.

Ela usa a **WhatsApp Cloud API oficial da Meta** (nada de QR Code/Evolution,
que pode bloquear o número do restaurante). O atendente padrão é por regras,
**sem custo de IA**: responde saudação, cardápio/link, horário, entrega/taxa/
pedido mínimo, pagamento/Pix, endereço/retirada e status do último pedido
pelo telefone. Palavras como `atendente`, `humano` ou `reclamação` transferem
para uma pessoa; `parar`/`sair` é opt-out (para voltar: `voltar`).

> Estado: código pronto em branch local. **Não está em produção** até aplicar
> a migration, configurar as variáveis, conectar um número oficial da Meta,
> aprovar templates (se for usar) e fazer deploy aprovado.

## Como funciona

- Webhook: `GET/POST /api/whatsapp/webhook`
  - GET verifica o `hub.verify_token` contra `WHATSAPP_VERIFY_TOKEN`.
  - POST valida `X-Hub-Signature-256` quando `WHATSAPP_APP_SECRET` existe.
  - Mensagens duplicadas da Meta são ignoradas (idempotência por `wa_message_id`).
- Multi-loja: uma conexão por loja em `whatsapp_connections`
  (`phone_number_id`, `waba_id`, número exibido, ativo, configurações).
  O token da Meta fica **criptografado com AES-256-GCM** (`access_token_enc`),
  nunca em texto puro e nunca no config público da loja.
- Avisos de pedido: criado (cliente + lojista), preparando, saiu/pronto,
  concluído e cancelado, ligados à criação do pedido, ao painel, à equipe
  e ao entregador. Se o WhatsApp falhar, **o pedido não quebra**: a mensagem
  fica na outbox (`whatsapp_outbox`) com retry e backoff.
- Fila: processada logo após enfileirar e pelo cron protegido
  `GET/POST /api/cron/whatsapp` (header `Authorization: Bearer <CRON_SECRET>`).
  Agende a cada 5–10 minutos. Atenção: o plano Hobby da Vercel limita a
  frequência de crons; se for o caso, use um cron externo chamando essa URL
  com o segredo, ou faça upgrade. Sem cron frequente, retries/follow-ups
  atrasam, mas respostas e avisos imediatos continuam saindo.
- Follow-up anti-perda: um único lembrete, só **dentro da janela de 24h**
  aberta pelo cliente, cancelado se ele pedir, responder de novo, pedir
  humano ou fizer opt-out. Sem spam e sem marketing sem consentimento.
- Painel do lojista: tela mínima em `/painel/whatsapp` e API
  `GET/PUT/PATCH/DELETE /api/painel/whatsapp` (nunca devolve o token).
- Desligada ou sem conexão: comportamento atual da Mypeddi é preservado.

## Variáveis de ambiente (servidor/Vercel)

| Variável | Para quê |
|---|---|
| `WHATSAPP_VERIFY_TOKEN` | Token de verificação do webhook (você inventa uma frase secreta e cadastra igual na Meta). |
| `WHATSAPP_APP_SECRET` | App Secret do app da Meta, para validar a assinatura do webhook. Recomendado/obrigatório em produção. |
| `WHATSAPP_TOKEN_KEY` | Chave para criptografar os tokens das lojas. Gere 32 bytes aleatórios (hex/base64) ou use uma frase longa e secreta. **Se trocar essa chave, os tokens salvos param de abrir.** |
| `WHATSAPP_GRAPH_VERSION` | Opcional. Versão da Graph API (padrão `v22.0`). |
| `CRON_SECRET` | Segredo do cron da fila (já usado pelo cron de assinaturas). |
| `APP_URL` | URL pública da Mypeddi, usada nos links de cardápio/pedido. |

Nunca envie token, App Secret ou chave por chat/WhatsApp. Cadastre direto
na Vercel e na tela `/painel/whatsapp` do lojista.

## Checklist de ativação (por restaurante)

1. Aplicar a migration `supabase/migrations/20261210000000_whatsapp_automation.sql`
   no Supabase do ambiente.
2. Configurar as variáveis acima na Vercel e fazer deploy aprovado.
3. Na Meta (developers.facebook.com): criar app, adicionar WhatsApp,
   criar/vincular a conta comercial (WABA) e o número do restaurante.
   Um número já usado no app WhatsApp comum/Business precisa ser migrado
   conforme as regras da Meta; número novo/virtual é o caminho mais simples.
4. Gerar um token de acesso (de preferência token de usuário do sistema,
   sem expiração curta) com permissão de mensagens do WhatsApp.
5. Cadastrar o webhook na Meta:
   - URL: `https://SEU-DOMINIO/api/whatsapp/webhook`
   - Verify token: o mesmo valor de `WHATSAPP_VERIFY_TOKEN`
   - Assinar o campo `messages`.
6. No painel da Mypeddi, abrir `/painel/whatsapp`, preencher Phone Number ID,
   WABA ID, número exibido, token, WhatsApp do lojista para avisos e ativar.
7. Testar com o número de teste da Meta / um celular real: mandar `oi`,
   pedir cardápio, fazer um pedido de teste e mudar o status no painel.
8. Agendar o cron da fila a cada 5–10 minutos com o `CRON_SECRET`.

## Templates (mensagens fora da janela de 24h)

Dentro de 24h desde a última mensagem do cliente, a loja pode responder
com texto livre. Fora dessa janela, avisos iniciados pela loja precisam de
**template aprovado** na Meta (categoria utilidade para status de pedido).

Se quiser usar template nos avisos de pedido, crie na Meta templates de
utilidade em `pt_BR` com 3 parâmetros no corpo, nesta ordem:
`{{1}}` primeiro nome do cliente, `{{2}}` número do pedido, `{{3}}` nome da loja.
Exemplo de corpo: `Oi, {{1}}! Seu pedido #{{2}} em {{3}} foi atualizado.`

Depois informe os nomes aprovados em `settings.templates` da conexão
(`created`, `preparando`, `saiu`, `concluido`, `cancelado`) via API do painel.
Sem template configurado, o aviso vai como texto livre (funciona dentro da
janela de 24h; fora dela a Meta pode recusar e a outbox registra o erro).

## Custos e limites

- Construir e testar com número de teste da Meta: sem custo da Mypeddi.
- Em produção, a Meta cobra por mensagem conforme a categoria e o país do
  destinatário (utilidade/serviço bem mais barato que marketing). Confira a
  tabela vigente na página de preços da WhatsApp Business Platform antes de
  precificar; não use marketing sem consentimento.
- O atendente por regras não usa IA paga. Se um dia quiser IA, o ponto de
  extensão é o fallback de `buildAutoReply` em `lib/whatsapp/rules.ts` /
  o tratamento em `lib/whatsapp/server.ts`, mantendo opt-out, handoff e
  respostas factuais pelas regras.
- Limites da Meta (qualidade do número, tier de mensagens, janela de 24h e
  políticas de comércio) continuam valendo; número com muita denúncia pode
  ser limitado/bloqueado pela Meta.

## Testes

```bash
node --test tests/whatsapp-automation.test.mjs
npm run build
```

Os testes cobrem telefone, intenções/respostas, opt-out/humano, mensagens
de status, janela do follow-up e assinatura do webhook. Eles não chamam a
Meta nem o Supabase.
