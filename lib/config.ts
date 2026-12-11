// O PORTAL DAS NOTÍCIAS — configuração central.
// Para trocar o nome do portal, edite NEXT_PUBLIC_SITE_NAME no .env.local
// ou altere o fallback abaixo. Não é preciso caçar o nome em vários arquivos.
export const SITE_NAME =
  process.env.NEXT_PUBLIC_SITE_NAME || "O PORTAL DAS NOTÍCIAS";
export const SITE_TAGLINE =
  process.env.NEXT_PUBLIC_SITE_TAGLINE || "Notícia rápida de hora em hora · Direto ao ponto, sem enrolação";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://oportaldenoticiais-production.up.railway.app";
export const SITE_DESCRIPTION =
  "O Portal das Notícias — portal de notícias do Brasil e do mundo, com foco na Bahia e em Jacobina-BA. Notícia rápida de hora em hora.";

export const TIMEZONE = "America/Sao_Paulo";
export const REFRESH_MINUTES = 60;
export const CACHE_TTL_MS = 60 * 60 * 1000;

export const CATEGORIES = [
  "Destaques",
  "Brasil",
  "Bahia",
  "Jacobina",
  "Polícia",
  "Política",
  "Economia",
  "Mundo",
  "Guerras e conflitos",
  "Clima e meio ambiente",
  "Tecnologia",
  "Saúde",
  "Esportes",
  "Entretenimento",
] as const;
export type Category = (typeof CATEGORIES)[number];

// Categorias com card próprio na página inicial (ordem de exibição padrão).
export const HOME_CATEGORIES: Category[] = [
  "Destaques",
  "Brasil",
  "Bahia",
  "Jacobina",
  "Polícia",
  "Política",
  "Economia",
  "Mundo",
  "Guerras e conflitos",
  "Clima e meio ambiente",
  "Tecnologia",
  "Saúde",
  "Esportes",
  "Entretenimento",
];

export const JACOBINA = { name: "Jacobina-BA", latitude: -11.18, longitude: -40.52 };
