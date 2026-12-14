import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getViews, incrementViews } from "@/lib/views";

export const dynamic = "force-dynamic";

// Contador de visitas do rodapé. POST conta uma visita; GET só lê o total.
// Proteções: robôs conhecidos não contam e o mesmo endereço só conta uma
// vez a cada 30 minutos (além da trava de sessão no navegador), para o
// número não inflar com atualização de página nem com robô.
const BOT_UA = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|preview|headless|lighthouse|pingdom|uptimerobot/i;
const DEDUPE_MS = 30 * 60 * 1000;
const lastCounted = new Map<string, number>();

function json(views: number) {
  return NextResponse.json(
    { views },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function GET() {
  return json(getViews());
}

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (BOT_UA.test(ua)) return json(getViews());
  const ip = (req.headers.get("x-forwarded-for") ?? "desconhecido").split(",")[0].trim();
  const now = Date.now();
  const last = lastCounted.get(ip) ?? 0;
  if (now - last < DEDUPE_MS) return json(getViews());
  lastCounted.set(ip, now);
  if (lastCounted.size > 5000) {
    for (const [key, t] of lastCounted) if (now - t >= DEDUPE_MS) lastCounted.delete(key);
  }
  return json(incrementViews());
}
