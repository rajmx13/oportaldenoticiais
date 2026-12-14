"use client";
import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "@/lib/news";
import { HOME_CATEGORIES, type Category } from "@/lib/config";
import CategorySection from "@/components/CategorySection";
import SearchBar, { type SearchFilters } from "@/components/SearchBar";
import CategoryCustomizer, { loadPrefs, type Prefs } from "@/components/CategoryCustomizer";
import NewsCard from "@/components/NewsCard";

export default function HomeClient({ items, fetchedAt }: { items: NewsItem[]; fetchedAt: string }) {
  const [prefs, setPrefs] = useState<Prefs>({ visible: [...HOME_CATEGORIES], order: [...HOME_CATEGORIES], layout: "grid", hidden: [] });
  const [filters, setFilters] = useState<SearchFilters>({ query: "", category: "Todas", period: "all" });
  const [headerQuery, setHeaderQuery] = useState("");
  useEffect(() => { setPrefs(loadPrefs()); }, []);

  const filtered = useMemo(() => {
    const q = (filters.query || headerQuery).trim().toLowerCase();
    const cutoff = filters.period === "24h" ? Date.now() - 86400000 : filters.period === "7d" ? Date.now() - 7 * 86400000 : 0;
    return items.filter((n) => {
      if (filters.category !== "Todas" && n.category !== filters.category) return false;
      if (cutoff && +new Date(n.publishedAt) < cutoff) return false;
      if (q && !(n.title + " " + n.summary + " " + n.source).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, filters, headerQuery]);

  const searching = Boolean(filters.query || headerQuery || filters.category !== "Todas" || filters.period !== "all");
  const ordered = prefs.order.filter((c) => prefs.visible.includes(c));

  // O Header vive no server component (app/page.tsx); a busca do cabeçalho é
  // espelhada aqui via evento customizado quando disponível.
  useEffect(() => {
    const handler = (e: Event) => setHeaderQuery((e as CustomEvent<string>).detail ?? "");
    window.addEventListener("giro-search", handler);
    return () => window.removeEventListener("giro-search", handler);
  }, []);

  return (
    <div className="space-y-10">
      <SearchBar categories={HOME_CATEGORIES as Category[]} onChange={setFilters} />
      <CategoryCustomizer prefs={prefs} onChange={setPrefs} />
      {searching ? (
        <section>
          <h2 className="font-serif text-2xl font-black tracking-tight mb-5">Resultados da busca ({filtered.length})</h2>
          {filtered.length === 0 ? <p className="text-sm text-zinc-500">Nenhuma notícia encontrada para esses filtros.</p> : (
            <div className={prefs.layout === "grid" ? "grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-8 max-w-3xl"}>
              {filtered.map((n) => <NewsCard key={n.id} item={n} />)}
            </div>
          )}
        </section>
      ) : (
        ordered.map((cat) => {
          const catItems = cat === "Destaques" ? filtered.slice(0, 5) : filtered.filter((n) => n.category === cat);
          // Destaques: 5 principais (mais recentes). Demais: todas coletadas da categoria.
          const list = cat === "Destaques" ? catItems : catItems;
          return <CategorySection key={cat} category={cat} items={list} fetchedAt={fetchedAt} layout={prefs.layout} />;
        })
      )}
    </div>
  );
}
