import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { collectNews, getCacheStatus, invalidateCache } from "@/lib/news";

export const dynamic = "force-dynamic";

// Agendador: (1) Scheduled Function da Netlify (netlify/functions/
// giro-news-refresh.mjs, "@hourly") — chama GET /api/cron/refresh com
// Authorization: Bearer CRON_SECRET; (2) agendador externo (ex.:
// cron-job.org): GET /api/cron/refresh a cada hora (0 * * * *), com
// Authorization: Bearer CRON_SECRET. O vercel.json (Vercel Cron) é
// ignorado pela Netlify. ATENÇÃO: a coleta só é autorizada se
// CRON_SECRET estiver definido nas variáveis de ambiente da Netlify
// (a rota exige Bearer quando CRON_SECRET ou ADMIN_PASSWORD existe).
// POST também aceito (botão "Atualizar agora" do /admin).
export async function GET(req: NextRequest) { return handle(req); }
export async function POST(req: NextRequest) { return handle(req); }

async function handle(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") ?? "";
  // Autorização aceita: Bearer CRON_SECRET (o agendador externo envia
  // automaticamente quando CRON_SECRET está definido) ou Basic admin /
  // ADMIN_PASSWORD (o botão "Atualizar agora" do /admin, já autenticado
  // pelo middleware, envia a credencial do navegador na mesma origem).
  const bearerOk = !!cronSecret && auth === `Bearer ${cronSecret}`;
  let basicOk = false;
  if (adminPassword && auth.startsWith("Basic ")) {
    try {
      const decoded = Buffer.from(auth.slice(6), "base64").toString("utf-8");
      const sep = decoded.indexOf(":");
      basicOk = decoded.slice(0, sep) === "admin" && decoded.slice(sep + 1) === adminPassword;
    } catch {
      basicOk = false;
    }
  }
  if ((cronSecret || adminPassword) && !bearerOk && !basicOk) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    invalidateCache();
    const data = await collectNews();
    // Sem isto, a home (ISR, revalidate=3600) continua servindo a versão
    // antiga até um visitante chegar depois do cache expirar.
    revalidatePath("/");
    return NextResponse.json({ ok: true, fetchedAt: data.fetchedAt, count: data.items.length, errors: data.logs.flatMap((l) => l.errors) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Falha na coleta", status: getCacheStatus() }, { status: 500 });
  }
}
