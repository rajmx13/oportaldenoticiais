// Previsão do tempo de Jacobina-BA — Open-Meteo (sem chave).
// Latitude -11.18, longitude -40.52.
import { JACOBINA } from "./config";

export interface WeatherDay { date: string; max: number | null; min: number | null; code: number | null; precipitationProb: number | null; }
export interface WeatherData {
  current: { temperature: number | null; feelsLike: number | null; humidity: number | null; windKmh: number | null; code: number | null; time: string | null };
  daily: WeatherDay[];
  fetchedAt: string;
}

export const WEATHER_CODES: Record<number, string> = {
  0: "Céu limpo", 1: "Quase limpo", 2: "Parcialmente nublado", 3: "Nublado",
  45: "Nevoeiro", 48: "Nevoeiro com geada", 51: "Garoa leve", 53: "Garoa",
  55: "Garoa intensa", 61: "Chuva leve", 63: "Chuva", 65: "Chuva intensa",
  71: "Neve leve", 73: "Neve", 75: "Neve intensa", 80: "Pancadas leves",
  81: "Pancadas", 82: "Pancadas intensas", 95: "Tempestade", 96: "Tempestade com granizo", 99: "Tempestade com granizo",
};
export function weatherLabel(code: number | null): string {
  if (code === null) return "indisponível";
  return WEATHER_CODES[code] ?? "Condição desconhecida";
}

export async function getWeather(): Promise<WeatherData> {
  const fetchedAt = new Date().toISOString();
  const empty: WeatherData = { current: { temperature: null, feelsLike: null, humidity: null, windKmh: null, code: null, time: null }, daily: [], fetchedAt };
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${JACOBINA.latitude}&longitude=${JACOBINA.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FSao_Paulo&forecast_days=7`;
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) return empty;
    const d = await res.json() as { current?: { temperature_2m?: number; apparent_temperature?: number; relative_humidity_2m?: number; wind_speed_10m?: number; weather_code?: number; time?: string }; daily?: { time?: string[]; temperature_2m_max?: (number | null)[]; temperature_2m_min?: (number | null)[]; weather_code?: (number | null)[]; precipitation_probability_max?: (number | null)[] } };
    const daily: WeatherDay[] = (d.daily?.time ?? []).map((date, i) => ({
      date,
      max: d.daily?.temperature_2m_max?.[i] ?? null,
      min: d.daily?.temperature_2m_min?.[i] ?? null,
      code: d.daily?.weather_code?.[i] ?? null,
      precipitationProb: d.daily?.precipitation_probability_max?.[i] ?? null,
    }));
    return {
      current: {
        temperature: d.current?.temperature_2m ?? null,
        feelsLike: d.current?.apparent_temperature ?? null,
        humidity: d.current?.relative_humidity_2m ?? null,
        windKmh: d.current?.wind_speed_10m ?? null,
        code: d.current?.weather_code ?? null,
        time: d.current?.time ?? null,
      },
      daily, fetchedAt,
    };
  } catch { return empty; }
}
