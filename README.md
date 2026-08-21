# VIAJÔ

Aplicação full-stack para busca e venda de passagens rodoviárias, com conta de cliente, passageiros salvos, seleção de assentos, reservas e painel administrativo.

## Stack

- React 19 e vinext/Vite
- Cloudflare Workers
- Cloudflare D1 e Drizzle ORM
- Integração de pagamentos preparada para Asaas

## Desenvolvimento

Requisitos: Node.js 22.13 ou superior.

```bash
npm ci
npm run dev
```

Verificações: `npm run lint`, `npm run build` e `npm test`.

## Banco de dados

O binding D1 deve se chamar `DB`. As migrações estão em `drizzle/`.

```bash
npx wrangler d1 migrations apply site-creator-d1 --local
npx wrangler d1 migrations apply site-creator-d1 --remote
```

O catálogo inicial é criado somente quando a tabela de rotas está vazia. Clientes, reservas e pagamentos não são criados pelo seed.

## Contas e administradores

Todo cadastro público nasce obrigatoriamente como `customer`. O painel `/admin` possui login e cookie próprios; uma sessão de cliente não autoriza APIs administrativas.

Para criar o primeiro administrador, cadastre e confirme o e-mail normalmente e promova a conta diretamente no D1, em uma operação controlada:

```bash
npx wrangler d1 execute site-creator-d1 --remote --command "UPDATE users SET role = 'admin' WHERE email = 'admin@exemplo.com.br' AND email_verified_at IS NOT NULL"
```

Depois disso, outros administradores podem ser promovidos ou ter seus acessos revogados na seção **Administradores** do painel. Toda promoção exige e-mail verificado e a alteração revoga as sessões existentes da conta.

## E-mail transacional

Verificação de e-mail e recuperação de senha usam a API do Resend quando estas variáveis estão configuradas como secrets:

```text
RESEND_API_KEY=re_xxxxxxxxx
VIAJO_EMAIL_FROM=VIAJÔ <contas@seu-dominio.com.br>
VIAJO_PUBLIC_URL=https://seu-dominio.com.br
```

Em desenvolvimento, `VIAJO_SHOW_AUTH_LINKS=true` exibe os links diretamente na interface. Não habilite essa opção em produção.

## Asaas

Sem `ASAAS_API_KEY`, o projeto funciona em modo demonstrativo. Com a chave configurada, novas reservas ficam pendentes, os assentos são bloqueados por 30 minutos e a confirmação ocorre pelo webhook.

```text
ASAAS_ENVIRONMENT=sandbox
ASAAS_API_KEY=$aact_hmlg_xxxxxxxxxxxxxxxxxx
ASAAS_WEBHOOK_TOKEN=gere-um-token-aleatorio-com-pelo-menos-32-caracteres
```

Em produção, use `ASAAS_ENVIRONMENT=production` e uma chave `$aact_prod_`. Guarde a chave e o token como secrets; nunca os exponha no frontend ou no repositório.

Configure um webhook `POST` em `https://SEU_DOMINIO/api/webhooks/asaas`, usando em `authToken` o mesmo `ASAAS_WEBHOOK_TOKEN`. Eventos:

- `PAYMENT_CONFIRMED`
- `PAYMENT_RECEIVED`
- `PAYMENT_REFUNDED`
- `PAYMENT_DELETED`
- `PAYMENT_CREDIT_CARD_CAPTURE_REFUSED`
- `PAYMENT_REPROVED_BY_RISK_ANALYSIS`
- `PAYMENT_CHARGEBACK_REQUESTED`

O webhook é idempotente. PIX retorna QR Code e copia-e-cola. Para cartão, o cliente é direcionado à fatura hospedada pelo Asaas, evitando que a VIAJÔ armazene dados sensíveis.

Não é necessário alterar código para ativar o Asaas. No ambiente publicado, configure apenas:

```text
ASAAS_ENVIRONMENT=sandbox
ASAAS_API_KEY=cole-a-chave-da-api
ASAAS_WEBHOOK_TOKEN=gere-um-segredo-forte
VIAJO_PUBLIC_URL=https://seu-dominio.com.br
```

No painel do Asaas, a URL do webhook será `https://seu-dominio.com.br/api/webhooks/asaas`. O cancelamento de uma reserva paga já está preparado para solicitar o reembolso pela API. Sem chave, o projeto continua em modo demonstrativo.

## Rotinas e segurança operacional

O Worker executa uma rotina a cada cinco minutos para cancelar reservas pendentes expiradas, liberar assentos e remover sessões, tokens e bloqueios antigos. As respostas recebem headers contra MIME sniffing, framing e vazamento excessivo de referência.

O painel possui uma seção **Auditoria**, com registro das promoções de administradores, alterações da operação, acessos administrativos, exportações de conta e revogações de sessão. A API `/api/account/export` entrega ao cliente uma cópia dos dados vinculados à sua conta.

Documentação oficial: [autenticação](https://docs.asaas.com/docs/authentication), [cobranças](https://docs.asaas.com/reference/create-new-payment), [QR Code PIX](https://docs.asaas.com/reference/get-qr-code-for-pix-payments) e [webhooks](https://docs.asaas.com/docs/payment-events).

## Rotas principais

- `/`: busca pública
- `/login` e `/register`: autenticação
- `/my-trips`: histórico real
- `/profile/passengers`: passageiros no D1
- `/admin`: operação protegida
- `/api/bookings`: reserva e início do pagamento
- `/api/webhooks/asaas`: reconciliação financeira
- `/api/account/sessions`: consulta e revogação de sessões
- `/api/account/export`: exportação de dados pessoais
- `/api/account` (`DELETE`): anonimização da conta após confirmação de senha
- `/api/notifications`: notificações transacionais
- `/api/admin/audit`: trilha de auditoria protegida

## Checklist de implantação

1. Aplicar as migrações no D1 remoto.
2. Configurar Resend e a URL pública; manter links locais desativados.
3. Cadastrar e verificar a conta que será o primeiro administrador.
4. Promover o primeiro administrador diretamente no D1.
5. Cadastrar os secrets do Asaas.
6. Validar o fluxo completo no Sandbox.
7. Configurar o webhook e confirmar uma cobrança de teste.
8. Executar lint, build e testes em ambiente limpo.
