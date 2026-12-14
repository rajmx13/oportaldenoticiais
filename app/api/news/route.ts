import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getNews, invalidateCache, collectNews } from "@/lib/news";
import type { Category } from "@/lib/config";

export const dynamic = "force-dynamic";

// Trava anti-abuso da coleta forçada pública (?refresh=1, botão "Atualizar"
// das editorias): no máximo uma coleta forçada por minuto no total. Sem
// isto, qualquer robô poderia disparar a coleta completa das fontes sem
// parar, sobrecarregando o servidor e as fontes. Uso normal não percebe:
// dentro do minuto, devolve as notícias já coletadas.
let lastForcedRefresh = 0;
const FORCED_REFRESH_COOLDOWN_MS = 60_000;

// GET /api/news?category=Bahia — notícias coletadas (cache 60 min)
// GET /api/news?refresh=1 — força nova coleta
export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") as Category | null;
  const refresh = req.nextUrl.searchParams.get("refresh");
  try {
    if (refresh === "1" && Date.now() - lastForcedRefresh >= FORCED_REFRESH_COOLDOWN_MS) {
      lastForcedRefresh = Date.now();
      invalidateCache();
      await collectNews();
    }
    const data = await getNews(category ?? undefined);
    return NextResponse.json({ ...data, count: data.items.length });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Falha ao coletar notícias", items: [], fetchedAt: null, logs: [] }, { status: 500 });
  }
}
