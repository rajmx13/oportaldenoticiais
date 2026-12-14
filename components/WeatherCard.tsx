import type { WeatherData } from "@/lib/weather";
import { weatherLabel } from "@/lib/weather";
import { TIMEZONE } from "@/lib/config";

// Clima de Jacobina compacto: temperatura grande, condições e próximos
// dias numa faixa só, sem caixa colorida.
export default function WeatherCard({ weather }: { weather: WeatherData }) {
  const c = weather.current;
  const fmtDay = (iso: string) => new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(new Date(iso + "T12:00:00")).replace(".", "");
  return (
    <section aria-label="Previsão do tempo em Jacobina" className="border-t-[3px] border-sky-600 dark:border-sky-500 pt-4">
      <h2 className="text-lg font-extrabold uppercase tracking-tight text-sky-700 dark:text-sky-400">Tempo em Jacobina-BA</h2>
      {c.temperature === null ? (
        <p className="text-sm mt-2 text-zinc-500 dark:text-zinc-400">Previsão indisponível no momento (Open-Meteo não respondeu).</p>
      ) : (
        <div className="flex items-end gap-4 mt-2">
          <p className="text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums leading-none">{c.temperature.toFixed(0)}°</p>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 pb-0.5">
            {weatherLabel(c.code)} · sensação {c.feelsLike?.toFixed(0) ?? "—"}°
            <br />
            Umidade {c.humidity ?? "—"}% · Vento {c.windKmh ?? "—"} km/h
          </p>
        </div>
      )}
      <div className="grid grid-cols-4 min-[520px]:grid-cols-7 gap-x-2 gap-y-3 mt-4">
        {weather.daily.map((d) => (
          <div key={d.date} className="min-w-0 text-[13px] text-zinc-500 dark:text-zinc-400 tabular-nums">
            <p className="font-bold capitalize text-zinc-800 dark:text-zinc-100 text-sm">{fmtDay(d.date)}</p>
            <p>{d.max?.toFixed(0) ?? "—"}° / {d.min?.toFixed(0) ?? "—"}°</p>
            <p className="truncate" title={weatherLabel(d.code)}>{weatherLabel(d.code)}</p>
            {d.precipitationProb !== null ? <p>🌧 {d.precipitationProb}%</p> : null}
          </div>
        ))}
      </div>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-2">Fonte: Open-Meteo · {weather.fetchedAt ? new Date(weather.fetchedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }) : ""}</p>
    </section>
  );
}
