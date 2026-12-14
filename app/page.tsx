import type { Metadata } from "next";
import Header from "@/components/Header";
import Ticker from "@/components/Ticker";
import FinanceBar from "@/components/FinanceBar";
import WeatherCard from "@/components/WeatherCard";
import RadioPlayer from "@/components/RadioPlayer";
import LeadStory from "@/components/LeadStory";
import ViewCounter from "@/components/ViewCounter";
import HomeClient from "./HomeClient";
import { getFinance } from "@/lib/finance";
import { getWeather } from "@/lib/weather";
import { getNews } from "@/lib/news";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/config";

export const metadata: Metadata = { title: `${SITE_NAME} — ${SITE_TAGLINE}`, description: SITE_DESCRIPTION };
export const revalidate = 3600; // 60 min, alinhado ao cron

export default async function Home() {
  const [{ items, fetchedAt }, finance, weather] = await Promise.all([getNews(), getFinance(), getWeather()]);
  return (
    <div className="min-h-screen">
      <Header />
      <Ticker items={items} />
      <FinanceBar finance={finance} />
      <main className="max-w-7xl mx-auto px-4 py-5 sm:py-7 space-y-8 sm:space-y-10">
        <LeadStory items={items} />
        <div className="grid gap-8 lg:gap-10 lg:grid-cols-2">
          <RadioPlayer />
          <WeatherCard weather={weather} />
        </div>
        <HomeClient items={items} fetchedAt={fetchedAt} />
      </main>
      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        <p className="font-serif font-black text-lg text-zinc-800 dark:text-zinc-100">{SITE_NAME}</p>
        <p className="mt-1">{SITE_TAGLINE} · Jacobina-BA, Brasil</p>
        <ViewCounter />
        <p className="mt-2 max-w-2xl mx-auto px-4">Notícias das fontes originais (G1, Agência Brasil, CNN Brasil, BBC, UOL, Folha, Estadão e outras). Clique em &ldquo;Ler na fonte&rdquo; para a matéria completa. Indicadores: AwesomeAPI, CoinGecko, Banco Central e Brapi/Yahoo. Tempo: Open-Meteo.</p>
      </footer>
    </div>
  );
}
