"use client";
import type { NewsItem } from "@/lib/news";

export default function Ticker({ items }: { items: NewsItem[] }) {
  const top = items.slice(0, 8);
  if (!top.length) return null;
  return (
    <div className="bg-red-600 text-white overflow-hidden" aria-label="Últimas notícias">
      <div className="max-w-7xl mx-auto px-4 py-2 flex gap-3 items-center text-sm">
        <span className="font-black shrink-0 bg-white text-red-600 px-2 py-0.5 rounded text-xs">AO VIVO</span>
        <div className="flex gap-6 overflow-x-auto whitespace-nowrap">
          {top.map((n) => (
            <a key={n.id} href={n.link} target="_blank" rel="noopener noreferrer" className="hover:underline">{n.title}</a>
          ))}
        </div>
      </div>
    </div>
  );
}
