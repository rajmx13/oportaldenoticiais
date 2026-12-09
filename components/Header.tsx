"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORIES, SITE_NAME, SITE_TAGLINE } from "@/lib/config";
import Clock from "./Clock";

export default function Header({ onSearch }: { onSearch?: (q: string) => void }) {
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const saved = localStorage.getItem("giro-theme");
    const isDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("giro-theme", next ? "dark" : "light");
  };
  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-zinc-950 border-b dark:border-zinc-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
        <Link href="/" className="flex items-center gap-3">
          <span className="bg-red-600 text-white font-black text-2xl px-3 py-1 rounded">GIRO</span>
          <span className="leading-tight">
            <span className="block font-black text-xl tracking-tight">{SITE_NAME}</span>
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">{SITE_TAGLINE}</span>
          </span>
        </Link>
        <div className="flex-1 min-w-[200px]">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); onSearch?.(e.target.value); window.dispatchEvent(new CustomEvent("giro-search", { detail: e.target.value })); }}
            placeholder="Buscar notícias por palavra-chave…"
            className="w-full rounded-full border dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-red-600"
            aria-label="Buscar notícias"
          />
        </div>
        <Clock />
        <button onClick={toggle} aria-label="Alternar modo claro/escuro" className="rounded-full border dark:border-zinc-700 px-3 py-2 text-sm">
          {dark ? "☀️ Claro" : "🌙 Escuro"}
        </button>
      </div>
      <nav className="max-w-7xl mx-auto px-4 pb-2 flex gap-1 overflow-x-auto text-sm whitespace-nowrap" aria-label="Categorias">
        {CATEGORIES.map((c) => (
          <a key={c} href={`#${encodeURIComponent(c)}`} className="px-3 py-1.5 rounded-full hover:bg-red-50 dark:hover:bg-zinc-800 hover:text-red-700 font-medium">
            {c}
          </a>
        ))}
        {/* Link comum (não Next Link): o /admin é protegido por Basic Auth e
            só uma navegação completa de documento faz o navegador mostrar a
            janela de login; a navegação interna (RSC) recebe o 401 e falha
            em silêncio, sem prompt. */}
        <a href="/admin" className="px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 font-medium">Admin</a>
      </nav>
    </header>
  );
}
