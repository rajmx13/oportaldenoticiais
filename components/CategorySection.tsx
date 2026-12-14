"use client";
import { useState } from "react";
import type { NewsItem } from "@/lib/news";
import NewsCard from "./NewsCard";
import { TIMEZONE } from "@/lib/config";

// Cor de destaque própria de cada editoria — título, barra colorida e
// linha divisória usam a mesma cor. Tons escolhidos com bom contraste
// nos modos claro e escuro (texto escuro no claro, claro no escuro).
const CATEGORY_COLORS: Record<string, { text: string; bar: string; border: string }> = {
  "Destaques": { text: "text-red-600 dark:text-red-400", bar: "bg-red-600 dark:bg-red-500", border: "border-red-600 dark:border-red-500" },
  "Brasil": { text: "text-green-700 dark:text-green-400", bar: "bg-green-600 dark:bg-green-500", border: "border-green-600 dark:border-green-500" },
  "Bahia": { text: "text-blue-700 dark:text-blue-400", bar: "bg-blue-600 dark:bg-blue-500", border: "border-blue-600 dark:border-blue-500" },
  "Jacobina": { text: "text-orange-600 dark:text-orange-400", bar: "bg-orange-500 dark:bg-orange-400", border: "border-orange-500 dark:border-orange-400" },
  "Polícia": { text: "text-violet-700 dark:text-violet-400", bar: "bg-violet-600 dark:bg-violet-500", border: "border-violet-600 dark:border-violet-500" },
  "Política": { text: "text-amber-700 dark:text-amber-400", bar: "bg-amber-500 dark:bg-amber-400", border: "border-amber-500 dark:border-amber-400" },
  "Economia": { text: "text-emerald-700 dark:text-emerald-400", bar: "bg-emerald-600 dark:bg-emerald-500", border: "border-emerald-600 dark:border-emerald-500" },
  "Mundo": { text: "text-sky-700 dark:text-sky-400", bar: "bg-sky-600 dark:bg-sky-500", border: "border-sky-600 dark:border-sky-500" },
  "Guerras e conflitos": { text: "text-rose-700 dark:text-rose-400", bar: "bg-rose-600 dark:bg-rose-500", border: "border-rose-600 dark:border-rose-500" },
  "Clima e meio ambiente": { text: "text-teal-700 dark:text-teal-400", bar: "bg-teal-600 dark:bg-teal-500", border: "border-teal-600 dark:border-teal-500" },
  "Tecnologia": { text: "text-cyan-700 dark:text-cyan-400", bar: "bg-cyan-600 dark:bg-cyan-500", border: "border-cyan-600 dark:border-cyan-500" },
  "Saúde": { text: "text-pink-600 dark:text-pink-400", bar: "bg-pink-600 dark:bg-pink-500", border: "border-pink-600 dark:border-pink-500" },
  "Esportes": { text: "text-lime-700 dark:text-lime-400", bar: "bg-lime-600 dark:bg-lime-500", border: "border-lime-600 dark:border-lime-500" },
  "Entretenimento": { text: "text-fuchsia-600 dark:text-fuchsia-400", bar: "bg-fuchsia-600 dark:bg-fuchsia-500", border: "border-fuchsia-600 dark:border-fuchsia-500" },
};
const DEFAULT_COLOR = { text: "text-zinc-800 dark:text-zinc-100", bar: "bg-zinc-500", border: "border-zinc-400 dark:border-zinc-500" };

export default function CategorySection({ category, items, fetchedAt, layout }: { category: string; items: NewsItem[]; fetchedAt: string | null; layout: "grid" | "list" }) {
  const [open, setOpen] = useState(true);
  const [visible, setVisible] = useState(6);
  const [refreshing, setRefreshing] = useState(false);
  const shown = items.slice(0, visible);
  const updated = fetchedAt ? new Date(fetchedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }) : "—";
  const colors = CATEGORY_COLORS[category] ?? DEFAULT_COLOR;
  return (
    <section id={category} className={`scroll-mt-32 border-t-2 ${colors.border} pt-5`}>
      <div className="flex items-center gap-3 flex-wrap mb-2">
        <h2 className={`text-2xl md:text-3xl font-black uppercase tracking-tight ${colors.text}`}>{category}</h2>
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
      <div aria-hidden="true" className={`h-1.5 w-24 rounded-full ${colors.bar} mb-4`} />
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
