import type { Metadata } from "next";
import Header from "@/components/Header";
import Ticker from "@/components/Ticker";
import FinanceBar from "@/components/FinanceBar";
import WeatherCard from "@/components/WeatherCard";
import RadioPlayer from "@/components/RadioPlayer";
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
      <FinanceBar finance={finance} />
      <Ticker items={items} />
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><RadioPlayer /></div>
          <WeatherCard weather={weather} />
        </div>
        <HomeClient items={items} fetchedAt={fetchedAt} />
      </main>
      <footer className="border-t dark:border-zinc-800 py-6 text-center text-sm text-zinc-500">
        <p><strong>{SITE_NAME}</strong> — {SITE_TAGLINE} · Jacobina-BA, Brasil</p>
        <p className="mt-1">Notícias das fontes originais (G1, Agência Brasil, CNN Brasil, BBC, UOL, Folha, Estadão e outras). Clique em &ldquo;Ler na fonte&rdquo; para a matéria completa. Indicadores: AwesomeAPI, CoinGecko, Banco Central e Brapi/Yahoo. Tempo: Open-Meteo.</p>
      </footer>
    </div>
  );
}
