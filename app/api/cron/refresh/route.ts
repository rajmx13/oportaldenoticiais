import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { collectNews, getCacheStatus, invalidateCache } from "@/lib/news";

export const dynamic = "force-dynamic";

// Vercel Cron (vercel.json): GET /api/cron/refresh a cada hora (0 * * * *).
// POST também aceito (botão "Atualizar agora" do /admin).
export async function GET(req: NextRequest) { return handle(req); }
export async function POST(req: NextRequest) { return handle(req); }

async function handle(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") ?? "";
  // Autorização aceita: Bearer CRON_SECRET (a Vercel Cron envia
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
    return NextResponse.json({ ok: true, fetchedAt: data.fetchedAt, count: data.items.length, errors: data.logs.flatMap((l) => l.errors) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Falha na coleta", status: getCacheStatus() }, { status: 500 });
  }
}
