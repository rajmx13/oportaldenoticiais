"use client";
import { useState } from "react";
import type { Category } from "@/lib/config";

export interface SearchFilters { query: string; category: string; period: "all" | "24h" | "7d"; }

export default function SearchBar({ categories, onChange }: { categories: Category[]; onChange: (f: SearchFilters) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [period, setPeriod] = useState<"all" | "24h" | "7d">("all");
  const emit = (q: string, c: string, p: "all" | "24h" | "7d") => onChange({ query: q, category: c, period: p });
  return (
    <div className="flex gap-2 flex-wrap items-center bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-xl p-3">
      <input value={query} onChange={(e) => { setQuery(e.target.value); emit(e.target.value, category, period); }} placeholder="Palavra-chave…" className="flex-1 min-w-[180px] border dark:border-zinc-700 rounded-full px-4 py-2 text-sm bg-transparent outline-none" aria-label="Palavra-chave" />
      <select value={category} onChange={(e) => { setCategory(e.target.value); emit(query, e.target.value, period); }} className="border dark:border-zinc-700 rounded-full px-3 py-2 text-sm bg-transparent" aria-label="Categoria">
        <option value="Todas">Todas as categorias</option>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select value={period} onChange={(e) => { const p = e.target.value as "all" | "24h" | "7d"; setPeriod(p); emit(query, category, p); }} className="border dark:border-zinc-700 rounded-full px-3 py-2 text-sm bg-transparent" aria-label="Período">
        <option value="all">Qualquer período</option>
        <option value="24h">Últimas 24h</option>
        <option value="7d">Últimos 7 dias</option>
      </select>
    </div>
  );
}
