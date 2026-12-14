import type { WeatherData } from "@/lib/weather";
import { weatherLabel } from "@/lib/weather";
import { TIMEZONE } from "@/lib/config";

export default function WeatherCard({ weather }: { weather: WeatherData }) {
  const c = weather.current;
  const fmtDay = (iso: string) => new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" }).format(new Date(iso + "T12:00:00"));
  return (
    <section className="rounded-xl border dark:border-zinc-800 bg-gradient-to-br from-sky-500 to-blue-700 text-white p-4" aria-label="Previsão do tempo em Jacobina">
      <h2 className="font-black text-lg">🌤️ Jacobina-BA — agora</h2>
      {c.temperature === null ? (
        <p className="text-sm mt-2">Previsão indisponível no momento (Open-Meteo não respondeu).</p>
      ) : (
        <>
          <div className="text-4xl font-black mt-2">{c.temperature.toFixed(0)}°C</div>
          <p className="text-sm opacity-90">{weatherLabel(c.code)} · sensação {c.feelsLike?.toFixed(0) ?? "—"}°C</p>
          <p className="text-sm mt-1">Umidade {c.humidity ?? "—"}% · Vento {c.windKmh ?? "—"} km/h</p>
        </>
      )}
      <div className="grid grid-cols-7 gap-1 mt-4 text-center text-xs">
        {weather.daily.map((d) => (
          <div key={d.date} className="bg-white/15 rounded-lg p-1.5">
            <div className="font-bold capitalize">{fmtDay(d.date)}</div>
            <div>{weatherLabel(d.code)}</div>
            <div>{d.max?.toFixed(0) ?? "—"}° / {d.min?.toFixed(0) ?? "—"}°</div>
            {d.precipitationProb !== null ? <div>🌧 {d.precipitationProb}%</div> : null}
          </div>
        ))}
      </div>
      <p className="text-[11px] opacity-70 mt-2">Fonte: Open-Meteo · {weather.fetchedAt ? new Date(weather.fetchedAt).toLocaleTimeString("pt-BR", { timeZone: TIMEZONE }) : ""}</p>
    </section>
  );
}
