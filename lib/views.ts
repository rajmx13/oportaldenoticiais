import fs from "fs";
import path from "path";

// Contador de visitas permanente. O número fica num arquivo JSON dentro
// do volume da Railway (montado em /data), que sobrevive a republicações
// e reinícios. Sem o volume (ex.: desenvolvimento local), usa uma pasta
// local e o número pode zerar — por isso o volume é o passo do dono no
// painel. Nenhum dado do visitante é guardado: só o total.
const DATA_DIR = process.env.DATA_DIR || (fs.existsSync("/data") ? "/data" : path.join(process.cwd(), ".data"));
const FILE = path.join(DATA_DIR, "views.json");

let cached: number | null = null;

function readCount(): number {
  if (cached !== null) return cached;
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf-8")) as { views?: unknown };
    cached = typeof parsed.views === "number" && parsed.views >= 0 ? Math.floor(parsed.views) : 0;
  } catch {
    cached = 0;
  }
  return cached;
}

function writeCount(value: number): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ views: value }));
    fs.renameSync(tmp, FILE);
  } catch {
    // Se o disco falhar, o contador continua em memória nesta instância.
  }
}

export function getViews(): number {
  return readCount();
}

export function incrementViews(): number {
  const next = readCount() + 1;
  cached = next;
  writeCount(next);
  return next;
}
