// O PORTAL DAS NOTÍCIAS — configuração central.
// Para trocar o nome do portal, edite NEXT_PUBLIC_SITE_NAME no .env.local
// ou altere o fallback abaixo. Não é preciso caçar o nome em vários arquivos.
export const SITE_NAME =
  process.env.NEXT_PUBLIC_SITE_NAME || "O PORTAL DAS NOTÍCIAS";
export const SITE_TAGLINE =
  process.env.NEXT_PUBLIC_SITE_TAGLINE || "Notícia rápida de hora em hora · Direto ao ponto, sem enrolação";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://oportaldenoticiais.up.railway.app";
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

// Cor própria de cada editoria (pedido do dono: letra maior, cores
// diferentes e separação por linha). Tons fechados e profissionais, com
// contraste garantido no claro e no escuro. text/bar/border usam a mesma
// cor; os valores arbitrários do Tailwind precisam estar literais aqui
// para o JIT gerá-los (lib/ está no content do tailwind.config).
export const CATEGORY_COLORS: Record<string, { text: string; bar: string; border: string }> = {
  "Destaques": { text: "text-[#c8102e] dark:text-red-400", bar: "bg-[#c8102e] dark:bg-red-500", border: "border-[#c8102e] dark:border-red-500" },
  "Brasil": { text: "text-[#15803d] dark:text-green-400", bar: "bg-[#15803d] dark:bg-green-500", border: "border-[#15803d] dark:border-green-500" },
  "Bahia": { text: "text-[#1d4ed8] dark:text-blue-400", bar: "bg-[#1d4ed8] dark:bg-blue-500", border: "border-[#1d4ed8] dark:border-blue-500" },
  "Jacobina": { text: "text-[#b45309] dark:text-amber-400", bar: "bg-[#b45309] dark:bg-amber-500", border: "border-[#b45309] dark:border-amber-500" },
  "Polícia": { text: "text-[#6d28d9] dark:text-violet-400", bar: "bg-[#6d28d9] dark:bg-violet-500", border: "border-[#6d28d9] dark:border-violet-500" },
  "Política": { text: "text-[#86198f] dark:text-fuchsia-400", bar: "bg-[#86198f] dark:bg-fuchsia-500", border: "border-[#86198f] dark:border-fuchsia-500" },
  "Economia": { text: "text-[#0e7490] dark:text-cyan-400", bar: "bg-[#0e7490] dark:bg-cyan-500", border: "border-[#0e7490] dark:border-cyan-500" },
  "Mundo": { text: "text-[#0f766e] dark:text-teal-400", bar: "bg-[#0f766e] dark:bg-teal-500", border: "border-[#0f766e] dark:border-teal-500" },
  "Guerras e conflitos": { text: "text-[#991b1b] dark:text-red-300", bar: "bg-[#991b1b] dark:bg-red-400", border: "border-[#991b1b] dark:border-red-400" },
  "Clima e meio ambiente": { text: "text-[#3f6212] dark:text-lime-400", bar: "bg-[#3f6212] dark:bg-lime-500", border: "border-[#3f6212] dark:border-lime-500" },
  "Tecnologia": { text: "text-[#4338ca] dark:text-indigo-400", bar: "bg-[#4338ca] dark:bg-indigo-500", border: "border-[#4338ca] dark:border-indigo-500" },
  "Saúde": { text: "text-[#be123c] dark:text-rose-400", bar: "bg-[#be123c] dark:bg-rose-500", border: "border-[#be123c] dark:border-rose-500" },
  "Esportes": { text: "text-[#c2410c] dark:text-orange-400", bar: "bg-[#c2410c] dark:bg-orange-500", border: "border-[#c2410c] dark:border-orange-500" },
  "Entretenimento": { text: "text-[#db2777] dark:text-pink-400", bar: "bg-[#db2777] dark:bg-pink-500", border: "border-[#db2777] dark:border-pink-500" },
};
export const DEFAULT_CATEGORY_COLOR = { text: "text-zinc-800 dark:text-zinc-100", bar: "bg-zinc-500", border: "border-zinc-400 dark:border-zinc-500" };
