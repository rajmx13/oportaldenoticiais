"use client";
import { useState } from "react";
import type { NewsItem } from "@/lib/news";
import NewsCard from "./NewsCard";
import { CATEGORY_COLORS, DEFAULT_CATEGORY_COLOR, TIMEZONE } from "@/lib/config";

// Editoria com cor própria refinada: régua grossa na cor da editoria,
// título grande em caixa alta na mesma cor e linha divisória — como o
// dono pediu (letra maior, cores diferentes, separado por linha).
export default function CategorySection({ category, items, fetchedAt, layout }: { category: string; items: NewsItem[]; fetchedAt: string | null; layout: "grid" | "list" }) {
  const [open, setOpen] = useState(true);
  const [visible, setVisible] = useState(6);
  const [refreshing, setRefreshing] = useState(false);
  const shown = items.slice(0, visible);
  const updated = fetchedAt ? new Date(fetchedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }) : "—";
  const colors = CATEGORY_COLORS[category] ?? DEFAULT_CATEGORY_COLOR;
  return (
    <section id={category} className={`scroll-mt-20 border-t-[3px] ${colors.border} pt-4`}>
      <div className="flex items-baseline gap-x-3 gap-y-1 flex-wrap mb-5">
        <h2 className={`text-[22px] md:text-3xl font-extrabold uppercase tracking-tight ${colors.text}`}>{category}</h2>
        <span className="text-[13px] text-zinc-500 dark:text-zinc-400">{items.length} notícias · Atualizado às {updated}</span>
        <div className="ml-auto flex gap-2 text-[13px] sm:text-sm">
          <button onClick={() => setOpen(!open)} className="border dark:border-zinc-700 rounded-full px-3 py-1 hover:border-zinc-400 transition-colors">{open ? "Recolher ▲" : "Expandir ▼"}</button>
          <button
            onClick={async () => { setRefreshing(true); await fetch("/api/news?refresh=1", { cache: "no-store" }); setRefreshing(false); window.location.reload(); }}
            className="border dark:border-zinc-700 rounded-full px-3 py-1 hover:border-zinc-400 transition-colors"
          >{refreshing ? "Atualizando…" : "↻ Atualizar"}</button>
        </div>
      </div>
      {open && (
        <>
          {items.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 border dark:border-zinc-800 rounded-xl p-4">Nenhuma notícia coletada para esta categoria no momento. Tente atualizar.</p>
          ) : (
            <div className={layout === "grid" ? "grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-8 max-w-3xl"}>
              {shown.map((n, i) => <NewsCard key={n.id} item={n} featured={i === 0 && category === "Destaques"} />)}
            </div>
          )}
          {items.length > visible ? (
            <button onClick={() => setVisible((v) => v + 6)} className="mt-8 w-full border dark:border-zinc-700 rounded-full py-2.5 text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">Ver mais ({items.length - visible} restantes)</button>
          ) : null}
        </>
      )}
    </section>
  );
}
