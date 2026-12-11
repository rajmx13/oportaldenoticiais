# O PORTAL DAS NOTÍCIAS — Notícia rápida de hora em hora

Portal de notícias do Brasil e do mundo, com foco na Bahia e em **Jacobina-BA**.
Next.js (App Router) + React + TypeScript + Tailwind CSS + componentes no estilo Shadcn/UI (componentes próprios com Tailwind, sem CLI do shadcn).

> **Nome alterável:** edite `NEXT_PUBLIC_SITE_NAME` no `.env.local` ou o fallback em `lib/config.ts`.

## O que já funciona sem chaves

- **Notícias reais via RSS / Google News RSS** (`lib/news.ts`, `app/api/news/route.ts`): G1, Agência Brasil, CNN Brasil, BBC News Brasil, UOL, Folha, Estadão, Poder360, InfoMoney, BBC News, Reuters, AP, Al Jazeera, Deutsche Welle, The Guardian, France 24, G1 Bahia, Bahia Notícias, Correio 24h, A Tarde e Google News (Jacobina, Polícia, etc.). Nenhuma notícia é inventada — tudo vem das fontes, com link original.
- **Indicadores financeiros reais, sem chave:** AwesomeAPI (dólar comercial compra/venda/variação e euro), CoinGecko (Bitcoin e Ethereum em BRL/USD, variação 24h), Banco Central (Selic, série 11). Ibovespa via brapi.dev (endpoint público; `BRAPI_TOKEN` opcional). **Se uma API não responder, o valor aparece como “indisponível” — nunca inventado.**
- **Tempo de Jacobina-BA sem chave:** Open-Meteo (lat. -11,18 / lon. -40,52) — temperatura, sensação, umidade, vento, condição e 7 dias.
- **Relógio digital** no cabeçalho (HH:MM:SS + data completa, fuso `America/Sao_Paulo`, a cada segundo), **modo claro/escuro**, busca por palavra-chave/categoria/período (client-side), personalização de cards (mostrar/ocultar, reordenar, grade/lista, salvo em `localStorage`).
- **SEO:** metadata + Open Graph por página, `app/sitemap.ts`, `app/robots.ts`, Schema.org `NewsArticle` em cada card.

## O que depende de Supabase / hospedagem

| Recurso | Status nesta versão | Para ativar |
| --- | --- | --- |
| Coleta automática a cada 60 min | Cron Job da Railway (`scripts/refresh-news.mjs`, `0 * * * *` UTC) ou agendador externo (ex.: cron-job.org) chamando `GET /api/cron/refresh` a cada hora, com `Authorization: Bearer CRON_SECRET`. A função agendada `netlify/functions/giro-news-refresh.mjs` só roda na Netlify. | Deploy na Railway ou na Netlify + cron; defina `CRON_SECRET` |
| Cache | Em memória no servidor (TTL 60 min, `lib/news.ts`) — suficiente para 1 instância | — |
| Supabase | **Não usado nesta versão.** Fontes/rádios/categorias vivem em `lib/sources.ts`, `lib/radios.ts`, `lib/config.ts` | Criar projeto no Supabase, preencher `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` no `.env.local` e migrar a persistência do `/admin` para tabelas (ver `README` — seção Supabase) |
| Autenticação do `/admin` | **Protegida por senha nesta versão** — HTTP Basic Auth via `middleware.ts` (usuário `admin`, senha `ADMIN_PASSWORD`). Sem a senha definida, o `/admin` é bloqueado em produção. Para trocar por Supabase Auth no futuro, substitua o middleware por verificação de sessão. | **Antes de publicar:** defina `ADMIN_PASSWORD` (e `CRON_SECRET`) nas variáveis de ambiente da hospedagem (Railway). |

## Rádios ao vivo — verificação em 09–10/12/2026

Streams testados por `curl -I` / GET parcial, todos HTTP 200 e ao vivo: **Clube FM 91.7** (`https://centova5.transmissaodigital.com:20133/stream`, AAC+), **Serrana Líder 93.5** (`https://centova5.transmissaodigital.com:20159/stream`, AAC), **Jacobina FM 99.1** (HLS `https://5a57bda70564a.streamlock.net/jacobinafm/jacobinafm.stream/playlist.m3u8`, via hls.js no Chrome) e **Jaraguar 94.5** (`https://cast.radiu.live:6776/stream`, AAC). A **Comunitária 87.9** não tem streaming web — o card mostra **“Indisponível”**. **Nenhuma URL foi inventada.** O player toca só uma rádio por vez; se o formato AAC+ não abrir no navegador, o card mostra o link para ouvir no site oficial da rádio. O botão **OUVIR MAIS RÁDIOS** abre https://www.radios.com.br/ em nova aba.

## Como rodar

```bash
npm install
cp .env.example .env.local   # ajuste NEXT_PUBLIC_SITE_NAME / SITE_URL se quiser
npm run dev                  # http://localhost:3000
npm run build && npm start   # produção local
npm run typecheck            # tsc --noEmit
```

## Variáveis de ambiente

Veja `.env.example` (sem valores reais — nunca commite `.env.local`):

- `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_TAGLINE`
- `ADMIN_PASSWORD` (senha do `/admin`, usuário `admin` — obrigatória em produção)
- `CRON_SECRET` (protege `/api/cron/refresh` com `Authorization: Bearer …`; o agendador externo o envia a cada hora)
- `BRAPI_TOKEN` (opcional; Ibovespa)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (futuro)

## Publicação na Railway

O projeto está preparado para rodar como servidor Node standalone na Railway (`output: "standalone"` em `next.config.js`; o `npm start` serve `.next/standalone/server.js`). O site está publicado na Railway em https://oportaldenoticiais-production.up.railway.app (hospedagem principal). A Netlify continua no ar como reserva — `netlify.toml` e `netlify/functions/` ficam no repositório e não atrapalham a Railway (a função agendada da Netlify **não** roda na Railway; o cron horário lá é o serviço de cron abaixo).

> **Importante — `HOSTNAME`:** o servidor standalone precisa escutar em todas as interfaces. O `npm start` já é `HOSTNAME=:: node .next/standalone/server.js`. Sem isso, o servidor escuta só no nome interno do container e a Railway responde 502 “Application failed to respond” mesmo com o deploy Active e “Ready” no log. Se houver um Start Command definido no painel da Railway, ele tem precedência sobre o `package.json` — então ele também precisa incluir `HOSTNAME=::`.

1. Em https://railway.com, crie uma conta (há um crédito de teste; depois, o plano Hobby é US$ 5/mês com US$ 5 de uso incluído) e crie um **New Project → Deploy from GitHub repo**, escolhendo o repositório. A Railway detecta o Next.js sozinha (Railpack/Nixpacks) e faz deploy automático a cada push na `main`.
2. No serviço, aba **Variables**, defina as mesmas variáveis de produção (sem valores neste README — veja `.env.example`): `ADMIN_PASSWORD` e `CRON_SECRET` (valores fortes e diferentes, definidos por você) e `NEXT_PUBLIC_SITE_URL` com o domínio público do serviço. Variáveis `NEXT_PUBLIC_*` são embutidas no build — se mudarem, faça redeploy.
3. Em **Settings → Networking → Generate Domain**, gere o domínio público gratuito (`*.up.railway.app`). É esse endereço que vai em `NEXT_PUBLIC_SITE_URL`. Domínio próprio pode ser adicionado depois na mesma tela.
4. **Cron horário (coleta automática):** crie um segundo serviço no mesmo projeto (**+ New → GitHub Repo**, mesmo repositório) e renomeie para algo como `refresh-cron`. Nele, em **Settings**, configure **Start Command** `npm run refresh` e **Cron Schedule** `0 * * * *` (a cada hora; os horários da Railway são em **UTC**). Na aba **Variables** desse serviço, defina `CRON_SECRET` (o mesmo do serviço web) e `APP_URL` com o domínio público do serviço web (ex.: `https://oportaldenoticiais-production.up.railway.app`, sem barra no final). O script `scripts/refresh-news.mjs` chama `GET /api/cron/refresh` com `Authorization: Bearer CRON_SECRET` e encerra — o serviço de cron precisa encerrar; se ficar ativo, as próximas execuções são ignoradas. Confira as execuções em **Deployments** do serviço de cron. Sem o cron, a coleta também ocorre por demanda (primeiro acesso após 60 min invalida o cache) e pelo botão “Atualizar agora” do `/admin`.
5. Depois do primeiro deploy, confira: página inicial com o logotipo, `/admin` pedindo login (usuário `admin`) e a hora de “Atualizado às” avançando a cada hora.

## Deploy na Netlify + domínio (hospedagem reserva)

1. Suba o código para o GitHub (`git init`, commit — `.gitignore` já exclui `node_modules`, `.next`, `.env*`, `.vercel`).
2. Na Netlify: **Add new site → Import an existing project** e escolha o repositório. Framework: Next.js (detectado automaticamente; `netlify.toml` já define build `npm run build`, publish `.next` e Node 20).
3. Em **Site settings → Environment variables**, defina `NEXT_PUBLIC_SITE_NAME` e `NEXT_PUBLIC_SITE_URL` com o domínio final, **e `ADMIN_PASSWORD` + `CRON_SECRET`** (valores fortes e diferentes; guarde-os — a senha do admin não pode ser recuperada depois). Qualquer mudança de variável exige redeploy.
4. **Cron (a Netlify não agenda chamadas HTTP):** em um agendador externo (ex.: cron-job.org), crie um job a cada hora (`0 * * * *`) chamando `GET https://SEU-SITE.netlify.app/api/cron/refresh` com o cabeçalho `Authorization: Bearer <seu CRON_SECRET>`. Sem o cron, a coleta também ocorre por demanda (primeiro acesso após 60 min invalida o cache) e pelo botão “Atualizar agora” do `/admin`.
5. Domínio: **Site settings → Domain management → Add a domain** (ex.: `oportaldasnoticias.netlify.app`), aponte o DNS conforme a Netlify indicar (CNAME para `<site>.netlify.app`); o certificado HTTPS é automático.

## Estrutura

```
app/
  layout.tsx  page.tsx  HomeClient.tsx  globals.css
  sitemap.ts  robots.ts
  admin/page.tsx
  api/news/route.ts          # GET ?category=&refresh=1
  api/cron/refresh/route.ts  # GET/POST — cron a cada hora
components/  Header  Ticker  NewsCard  CategorySection  RadioPlayer
             WeatherCard  FinanceBar  Clock  SearchBar
             CategoryCustomizer  AdminPanel
lib/  config.ts  news.ts  finance.ts  weather.ts  radios.ts  sources.ts
```

## Supabase (quando ativar)

1. Crie o projeto em https://supabase.com e copie URL + anon key para `.env.local`.
2. Crie tabelas `sources` (id, name, url, category, active), `radios` (id, name, frequency, stream_url) e `collection_logs`.
3. Troque `DEFAULT_SOURCES` (`lib/sources.ts`) por leitura do Supabase no servidor e o `AdminPanel` por escrita nessas tabelas; proteja `/admin` com Supabase Auth (middleware verificando a sessão).
