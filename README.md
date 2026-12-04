# iBossaFlow

CRM da Bossa Flow: pipe de vendas, cadastro de clientes, financeiro e dashboard.

**Stack:** Next.js 15 (App Router) · Tailwind CSS 4 · Supabase (Postgres + login por link mágico) · Recharts · Vercel.

## Menus

| Menu | O que faz |
| --- | --- |
| **Pipe Vendas** | Kanban com Lead Interessado, Agendamento/Reunião, Proposta Comercial, Follow-up, Ganho e Lost. Arraste os cards ou use o seletor "mover para". |
| **Cadastro** | Ao mover um negócio para **Ganho**, o cliente recebe um ID automático (`BF-0001`, `BF-0002`...) e entra aqui com razão social, e-mail e telefone do negócio. Complete nome fantasia, endereço, número, complemento, telefone, e-mail de cobrança e prazo de pagamento. |
| **Financeiro** | Kanban com Pendente de Faturamento, Aguardando Pagamento e Pago. Todo negócio ganho gera um faturamento pendente com o valor do negócio. Ao mover para Aguardando, a emissão vira hoje e o vencimento usa o prazo de pagamento do cliente (30 dias se vazio). Ao mover para Pago, registra a data de pagamento. |
| **Dashboard** | Indicadores, funil de vendas e faturamento x recebimento dos últimos 6 meses. |

## Acesso

Só entram e-mails **@bossaflow.com.br** e **sj.thiago@gmail.com**. A regra é aplicada em quatro camadas:

1. tela de login (não envia link para outros e-mails);
2. middleware do Next.js (desloga quem não estiver na regra);
3. RLS no banco (`is_allowed_user()`), que bloqueia leitura e escrita;
4. hook opcional do Supabase Auth que impede até a criação da conta.

Para liberar outro e-mail avulso: adicione em `NEXT_PUBLIC_ALLOWED_EMAILS` (Vercel) **e** na tabela `allowed_emails` do Supabase.

## Configuração (uma vez)

### 1. Supabase
1. Crie um projeto em [supabase.com](https://supabase.com) (plano gratuito serve).
2. Em **SQL Editor**, cole e rode todo o arquivo [`supabase/schema.sql`](supabase/schema.sql).
3. Em **Authentication → URL Configuration**, defina *Site URL* com a URL do Vercel (ex.: `https://ibossaflow.vercel.app`) e adicione `https://ibossaflow.vercel.app/auth/callback` em *Redirect URLs*.
4. (Recomendado) Em **Authentication → Hooks**, ative *Before User Created* → *Postgres* → função `public.hook_restrict_signup`.
5. Em **Project Settings → API**, copie a *Project URL* e a *anon public key*.

### 1b. Login com Google (Workspace)
1. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um projeto, configure a *OAuth consent screen* como **External** (para o e-mail @gmail.com também entrar; a restrição de domínio é feita pelo app e pelo banco).
2. Crie uma credencial **OAuth client ID → Web application** com *Authorized redirect URI* `https://<seu-projeto>.supabase.co/auth/v1/callback`.
3. No Supabase, em **Authentication → Sign In / Providers → Google**, ative e cole o *Client ID* e o *Client Secret*.

O login por link no e-mail continua disponível. No plano gratuito o Supabase só envia 2 e-mails por hora; para usar mais, configure um SMTP próprio em **Authentication → SMTP Settings**.

### 2. Vercel
Em **Settings → Environment Variables** do projeto, cadastre:

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL do Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `NEXT_PUBLIC_ALLOWED_DOMAIN` | `bossaflow.com.br` |
| `NEXT_PUBLIC_ALLOWED_EMAILS` | `sj.thiago@gmail.com` |
| `NEXT_PUBLIC_SITE_URL` | URL de produção, ex.: `https://ibossaflow.vercel.app` |

Depois faça **Redeploy** (variáveis `NEXT_PUBLIC_*` entram no build). Sem Supabase configurado, a produção mostra a tela "quase lá" e não abre o app.

## Desenvolvimento

```bash
npm install
cp .env.example .env.local   # sem as chaves do Supabase, roda em modo demonstração
npm run dev
```

Antes de qualquer commit ou deploy:

```bash
npm run check   # typecheck + testes + build
```

O modo demonstração (sem Supabase) usa dados de exemplo salvos só no navegador. Em produção ele só liga com `NEXT_PUBLIC_DEMO=1`.
