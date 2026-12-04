import type { NewsItem } from "@/lib/news";
import { TIMEZONE } from "@/lib/config";

function timeAgo(iso: string): string {
  const diff = Date.now() - +new Date(iso);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h}h`;
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }).format(new Date(iso));
}

export default function NewsCard({ item, featured }: { item: NewsItem; featured?: boolean }) {
  return (
    <article className={`rounded-xl border dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden hover:shadow-md transition ${featured ? "md:col-span-2" : ""}`}>
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image} alt="" loading="lazy" className="w-full h-40 object-cover" />
      ) : null}
      <div className="p-4">
        <div className="flex gap-2 text-xs mb-2 flex-wrap">
          <span className="font-bold text-red-600">{item.source}</span>
          <span className="text-zinc-500">{timeAgo(item.publishedAt)}</span>
          {item.isOpinion ? <span className="bg-amber-100 text-amber-800 px-2 rounded-full font-semibold">Opinião</span> : null}
          {item.groupId ? <span className="bg-zinc-100 dark:bg-zinc-800 px-2 rounded-full">Cobertura relacionada</span> : null}
        </div>
        <h3 className={`font-bold leading-snug ${featured ? "text-xl" : "text-base"}`}>
          <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:text-red-700 hover:underline">{item.title}</a>
        </h3>
        {item.summary ? <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2 line-clamp-3">{item.summary}</p> : null}
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm font-semibold text-red-600 hover:underline">Ler na fonte ↗</a>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", headline: item.title, datePublished: item.publishedAt, url: item.link, publisher: { "@type": "Organization", name: item.source } }) }} />
    </article>
  );
}
