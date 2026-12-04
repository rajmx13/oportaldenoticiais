"use client";
import { useState } from "react";
import type { NewsItem } from "@/lib/news";
import NewsCard from "./NewsCard";

export default function CategorySection({ category, items, fetchedAt, layout }: { category: string; items: NewsItem[]; fetchedAt: string | null; layout: "grid" | "list" }) {
  const [open, setOpen] = useState(true);
  const [visible, setVisible] = useState(6);
  const [refreshing, setRefreshing] = useState(false);
  const shown = items.slice(0, visible);
  const updated = fetchedAt ? new Date(fetchedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—";
  return (
    <section id={category} className="scroll-mt-32">
      <div className="flex items-center gap-3 flex-wrap mb-3">
        <h2 className="text-xl font-black">{category}</h2>
        <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-full">{items.length} notícias</span>
        <span className="text-xs text-zinc-500">Atualizado às {updated}</span>
        <div className="ml-auto flex gap-2 text-sm">
          <button onClick={() => setOpen(!open)} className="border dark:border-zinc-700 rounded-full px-3 py-1">{open ? "Recolher ▲" : "Expandir ▼"}</button>
          <button
            onClick={async () => { setRefreshing(true); await fetch("/api/news?refresh=1", { cache: "no-store" }); setRefreshing(false); window.location.reload(); }}
            className="border dark:border-zinc-700 rounded-full px-3 py-1"
          >{refreshing ? "Atualizando…" : "↻ Atualizar"}</button>
        </div>
      </div>
      {open && (
        <>
          {items.length === 0 ? (
            <p className="text-sm text-zinc-500 border dark:border-zinc-800 rounded-xl p-4 bg-white dark:bg-zinc-900">Nenhuma notícia coletada para esta categoria no momento. Tente atualizar.</p>
          ) : (
            <div className={layout === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-4"}>
              {shown.map((n, i) => <NewsCard key={n.id} item={n} featured={i === 0 && category === "Destaques"} />)}
            </div>
          )}
          {items.length > visible ? (
            <button onClick={() => setVisible((v) => v + 6)} className="mt-4 w-full border dark:border-zinc-700 rounded-full py-2 text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800">Ver mais ({items.length - visible} restantes)</button>
          ) : null}
        </>
      )}
    </section>
  );
}
