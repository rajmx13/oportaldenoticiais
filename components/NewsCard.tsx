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

// Card limpo, sem caixa: foto 16:9, manchete em fonte de jornal, resumo e
// fonte/horário em texto simples. Nenhum texto menor que 13px.
export default function NewsCard({ item, featured }: { item: NewsItem; featured?: boolean }) {
  return (
    <article className={featured ? "md:col-span-2" : ""}>
      {item.image ? (
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image} alt="" loading="lazy" className="w-full aspect-video object-cover transition-transform duration-200 hover:scale-[1.02]" />
        </a>
      ) : null}
      <h3 className={`font-serif font-bold leading-snug tracking-tight mt-3 break-words ${featured ? "text-2xl sm:text-3xl" : "text-xl sm:text-[21px]"}`}>
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline decoration-2 underline-offset-4">{item.title}</a>
      </h3>
      {item.summary ? <p className="text-[15px] text-zinc-600 dark:text-zinc-300 mt-1.5 line-clamp-3">{item.summary}</p> : null}
      <p className="mt-2.5 text-[13px] text-zinc-500 dark:text-zinc-400">
        <strong className="text-zinc-800 dark:text-zinc-100">{item.source}</strong> · {timeAgo(item.publishedAt)}
        {item.isOpinion ? <span className="font-bold text-amber-700 dark:text-amber-400"> · Opinião</span> : null}
        {item.groupId ? <span> · Cobertura relacionada</span> : null}
        {" · "}
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">Ler na fonte ↗</a>
      </p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", headline: item.title, datePublished: item.publishedAt, url: item.link, publisher: { "@type": "Organization", name: item.source } }).replace(/</g, "\\u003c") }} />
    </article>
  );
}
