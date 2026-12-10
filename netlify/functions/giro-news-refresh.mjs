// O Portal das Notícias — atualização horária na Netlify (Scheduled Function).
// Substitui o cron do vercel.json, que a Netlify ignora.
// A cada hora (UTC, minuto 0), chama a rota existente /api/cron/refresh
// com o Bearer CRON_SECRET — a mesma autenticação que a rota já aceita.
// Sem dependência nova: JS puro, sem @netlify/functions.
export default async (req) => {
  const base =
    process.env.URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://oportaldasnoticias.netlify.app";
  const secret = process.env.CRON_SECRET || "";
  const res = await fetch(`${base.replace(/\/$/, "")}/api/cron/refresh`, {
    method: "GET",
    headers: secret ? { Authorization: `Bearer ${secret}` } : {},
  });
  const body = await res.text();
  console.log("giro-news-refresh", res.status, body.slice(0, 200));
  return new Response(JSON.stringify({ ok: res.ok, status: res.status }), {
    headers: { "Content-Type": "application/json" },
  });
};

export const config = {
  schedule: "@hourly",
};
