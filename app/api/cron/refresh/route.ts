import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { collectNews, getCacheStatus, invalidateCache } from "@/lib/news";

export const dynamic = "force-dynamic";

// Vercel Cron (vercel.json): GET /api/cron/refresh a cada hora (0 * * * *).
// POST também aceito (botão "Atualizar agora" do /admin).
export async function GET(req: NextRequest) { return handle(req); }
export async function POST(req: NextRequest) { return handle(req); }

async function handle(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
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
