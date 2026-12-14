"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORIES, SITE_TAGLINE, TIMEZONE } from "@/lib/config";
import Clock from "./Clock";

// Topo estilo jornal (masthead): data e relógio nas pontas, logotipo
// grande centralizado, slogan em linha fina e menu de editorias em uma
// linha só, com régua grossa separando do conteúdo. O menu fica fixo no
// topo ao rolar; o masthead rola junto com a página.
export default function Header({ onSearch }: { onSearch?: (q: string) => void }) {
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [today, setToday] = useState("");
  // Se o arquivo do logotipo ainda não estiver no servidor, mostra o nome
  // em texto em vez de uma imagem quebrada.
  const [logoOk, setLogoOk] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem("giro-theme");
    const isDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    setToday(
      new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TIMEZONE }).format(new Date())
    );
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("giro-theme", next ? "dark" : "light");
  };
  const [sloganMain, ...sloganRest] = SITE_TAGLINE.split("·").map((s) => s.trim());
  return (
    <>
      <header className="bg-white dark:bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 pt-3">
          <div className="flex items-center justify-between gap-3 text-[13px] text-zinc-500 dark:text-zinc-400 border-b dark:border-zinc-800 pb-2.5">
            <span className="first-letter:uppercase truncate">{today || " "}</span>
            <span className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline">Jacobina-BA · <Clock /></span>
              <span className="sm:hidden"><Clock /></span>
              <button onClick={toggle} aria-label="Alternar modo claro/escuro" className="font-semibold text-zinc-700 dark:text-zinc-200 hover:text-brand transition-colors">
                {dark ? "☀️ Claro" : "🌙 Escuro"}
              </button>
            </span>
          </div>
          <div className="text-center pt-5 pb-4">
            <Link href="/" className="inline-block" aria-label="O Portal das Notícias — página inicial">
              {/* O logotipo (JPG, fundo branco) vai num container branco
                  arredondado, que mantém o contraste no modo escuro. */}
              <span className="inline-block bg-white rounded-lg px-2 py-1">
                {logoOk ? (
                  <Image
                    src="/logo-o-portal-das-noticias.jpg"
                    alt="O Portal das Notícias — Notícia rápida de hora em hora"
                    width={945}
                    height={320}
                    className="h-20 min-[400px]:h-24 sm:h-28 w-auto max-w-full mx-auto"
                    priority
                    onError={() => setLogoOk(false)}
                  />
                ) : (
                  <span className="font-serif font-black text-3xl sm:text-4xl tracking-tight text-zinc-900">O PORTAL DAS NOTÍCIAS</span>
                )}
              </span>
            </Link>
            <p className="mt-2.5 px-2 text-[15px] sm:text-lg font-extrabold tracking-tight text-brand text-balance">
              {sloganMain}{sloganRest.length ? <> · {sloganRest.join(" · ")}</> : null}
            </p>
            <div className="mt-4 max-w-md mx-auto relative">
              <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">🔍</span>
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); onSearch?.(e.target.value); window.dispatchEvent(new CustomEvent("giro-search", { detail: e.target.value })); }}
                placeholder="Buscar notícias por palavra-chave…"
                className="w-full rounded-full border-2 border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 pl-11 pr-4 py-2.5 text-[15px] font-medium shadow-sm placeholder:text-zinc-500 dark:placeholder:text-zinc-400 outline-none focus:border-brand focus:ring-2 focus:ring-brand/40"
                aria-label="Buscar notícias"
              />
            </div>
          </div>
        </div>
      </header>
      <nav className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur border-t-[3px] border-ink dark:border-zinc-100 border-b border-b-zinc-200 dark:border-b-zinc-800" aria-label="Categorias">
        <div className="max-w-7xl mx-auto px-4 flex gap-x-4 lg:gap-x-3.5 gap-y-1 overflow-x-auto lg:overflow-visible lg:flex-wrap no-scrollbar whitespace-nowrap text-sm lg:text-[13px] font-bold tracking-tight py-2.5">
          {CATEGORIES.map((c, i) => (
            <a key={c} href={`#${encodeURIComponent(c)}`} className={`py-1 hover:text-brand transition-colors ${i === 0 ? "text-brand" : ""}`}>
              {c}
            </a>
          ))}
          {/* Link comum (não Next Link): o /admin é protegido por Basic Auth e
              só uma navegação completa de documento faz o navegador mostrar a
              janela de login; a navegação interna (RSC) recebe o 401 e falha
              em silêncio, sem prompt. */}
          <a href="/admin" className="ml-auto text-zinc-500 dark:text-zinc-400 hover:text-brand transition-colors">Admin</a>
        </div>
      </nav>
    </>
  );
}
