import type { NewsItem } from "@/lib/news";
import { CATEGORY_COLORS, DEFAULT_CATEGORY_COLOR, TIMEZONE } from "@/lib/config";

// Abertura estilo capa de jornal: uma manchete principal grande com foto
// larga (prioridade para Jacobina, depois Bahia) e três secundárias ao
// lado. O leitor entende em segundos qual é a notícia do momento.
function timeAgo(iso: string): string {
  const diff = Date.now() - +new Date(iso);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h}h`;
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }).format(new Date(iso));
}

function pickLead(items: NewsItem[]): { main: NewsItem | null; side: NewsItem[] } {
  const recent = [...items].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const withImage = recent.filter((n) => n.image);
  // Manchete sempre fresca: Jacobina e Bahia só lideram com notícia das
  // últimas 24 horas. Sem notícia local de hoje, lidera a mais recente
  // com foto de qualquer editoria — nunca notícia de dias atrás no topo
  // (foi o que aconteceu em 2026-12-16, quando a fonte local ficou sem
  // publicar desde 14/12 e a manchete envelheceu).
  const last24h = Date.now() - 24 * 3600 * 1000;
  const main =
    withImage.find((n) => n.category === "Jacobina" && +new Date(n.publishedAt) > last24h) ??
    withImage.find((n) => n.category === "Bahia" && +new Date(n.publishedAt) > last24h) ??
    withImage.find((n) => +new Date(n.publishedAt) > last24h) ??
    withImage[0] ??
    recent[0] ??
    null;
  if (!main) return { main: null, side: [] };
  const side: NewsItem[] = [];
  const usedCats = new Set<string>([main.category]);
  const usedGroups = new Set(main.groupId ? [main.groupId] : []);
  const preferred = ["Bahia", "Brasil", "Mundo", "Política", "Jacobina", "Economia", "Esportes"];
  for (const cat of preferred) {
    if (side.length >= 3) break;
    if (usedCats.has(cat)) continue;
    const candidate = recent.find(
      (n) => n.category === cat && n.id !== main.id && !(n.groupId && usedGroups.has(n.groupId))
    );
    if (candidate) {
      side.push(candidate);
      usedCats.add(cat);
      if (candidate.groupId) usedGroups.add(candidate.groupId);
    }
  }
  for (const n of recent) {
    if (side.length >= 3) break;
    if (n.id === main.id || side.some((s) => s.id === n.id)) continue;
    if (n.groupId && usedGroups.has(n.groupId)) continue;
    side.push(n);
    if (n.groupId) usedGroups.add(n.groupId);
  }
  return { main, side };
}

export default function LeadStory({ items }: { items: NewsItem[] }) {
  const { main, side } = pickLead(items);
  if (!main) return null;
  const mainColors = CATEGORY_COLORS[main.category] ?? DEFAULT_CATEGORY_COLOR;
  return (
    <section aria-label="Manchete principal" className="grid gap-6 lg:gap-8 lg:grid-cols-3">
      <article className="lg:col-span-2">
        {main.image ? (
          <a href={main.link} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={main.image} alt="" className="w-full aspect-video object-cover transition-transform duration-200 hover:scale-[1.02]" />
          </a>
        ) : null}
        <p className={`mt-4 text-[13px] font-extrabold uppercase tracking-widest ${mainColors.text}`}>{main.category}</p>
        <h2 className="font-serif font-black text-[26px] sm:text-4xl leading-[1.1] tracking-tight mt-1.5 break-words">
          <a href={main.link} target="_blank" rel="noopener noreferrer" className="hover:underline decoration-2 underline-offset-4">{main.title}</a>
        </h2>
        {main.summary ? <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 max-w-[62ch] line-clamp-3">{main.summary}</p> : null}
        <p className="mt-3 text-[13px] text-zinc-500 dark:text-zinc-400">
          <strong className="text-zinc-800 dark:text-zinc-100">{main.source}</strong> · {timeAgo(main.publishedAt)}
        </p>
      </article>
      <div className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800 lg:border-l lg:border-zinc-200 lg:dark:border-zinc-800 lg:pl-8">
        {side.map((n) => {
          const colors = CATEGORY_COLORS[n.category] ?? DEFAULT_CATEGORY_COLOR;
          return (
            <article key={n.id} className="py-4 sm:py-5 first:pt-0 last:pb-0">
              <p className={`text-[13px] font-extrabold uppercase tracking-widest ${colors.text}`}>{n.category}</p>
              <h3 className="font-serif font-bold text-lg sm:text-xl leading-snug tracking-tight mt-1 break-words">
                <a href={n.link} target="_blank" rel="noopener noreferrer" className="hover:underline decoration-2 underline-offset-4">{n.title}</a>
              </h3>
              <p className="mt-2 text-[13px] text-zinc-500 dark:text-zinc-400">
                <strong className="text-zinc-800 dark:text-zinc-100">{n.source}</strong> · {timeAgo(n.publishedAt)}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
