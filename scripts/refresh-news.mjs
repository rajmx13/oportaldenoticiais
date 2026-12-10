// Coleta horária — Cron Job da Railway (scripts/refresh-news.mjs).
//
// Uso: crie um segundo serviço na Railway a partir do MESMO repositório,
// com Start Command `npm run refresh` e Cron Schedule `0 * * * *` (UTC,
// = a cada hora; os horários da Railway são em UTC). O serviço executa
// este script e ENCERRA — é assim que o cron da Railway funciona: se o
// processo não terminar, as próximas execuções são ignoradas.
//
// Variáveis de ambiente do serviço de cron (defina no painel da Railway):
//   CRON_SECRET — o mesmo segredo do serviço web (nunca commite o valor).
//   APP_URL     — domínio público do serviço web, ex.:
//                 https://o-portal-das-noticias.up.railway.app
//                 (sem barra no final; sem ele, o script não sabe onde chamar).
//
// O script chama GET /api/cron/refresh com Authorization: Bearer CRON_SECRET
// — a mesma rota e a mesma autenticação que o agendador externo usava na
// Netlify. Não coleta nada diretamente; só dispara a coleta no serviço web.

const appUrl = (process.env.APP_URL || "").replace(/\/$/, "");
const secret = process.env.CRON_SECRET || "";

if (!appUrl) {
  console.error("refresh-news: defina APP_URL com o domínio público do serviço web.");
  process.exit(1);
}
if (!secret) {
  console.error("refresh-news: defina CRON_SECRET (o mesmo do serviço web).");
  process.exit(1);
}

const res = await fetch(`${appUrl}/api/cron/refresh`, {
  method: "GET",
  headers: { Authorization: `Bearer ${secret}` },
});
const body = await res.text();
console.log("refresh-news:", res.status, body.slice(0, 300));
process.exit(res.ok ? 0 : 1);
