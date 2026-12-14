// O PORTAL DAS NOTÍCIAS — proteção do /admin com senha via variável de ambiente.
// Sem dependência nova e sem Supabase: HTTP Basic Auth (usuário "admin",
// senha ADMIN_PASSWORD). Em produção, se ADMIN_PASSWORD não estiver
// definida, o /admin fica bloqueado (fail closed). Em desenvolvimento
// local, sem senha definida, o acesso é liberado para facilitar testes.
//
// IMPORTANTE (Netlify): o middleware vira Edge Function. Por isso este
// arquivo NÃO usa APIs do Node (Buffer, crypto, etc.) — só APIs Web
// disponíveis no Edge Runtime (atob, TextDecoder, etc.). Usar Buffer aqui
// quebrava o /admin na Netlify com página em branco.
import { NextRequest, NextResponse } from "next/server";

function unauthorized(message: string) {
  return new NextResponse(message, {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="O Portal das Notícias Admin"' },
  });
}

// Comparação sem saída antecipada (o middleware roda no Edge Runtime,
// onde o módulo Node 'crypto' não é suportado).
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Decodifica base64 sem Buffer (Edge-safe): atob devolve uma string
// latin-1 (um char por byte); converte os bytes para UTF-8 de verdade,
// para senhas com acentos funcionarem.
function decodeBase64Utf8(b64: string): string {
  const latin1 = atob(b64);
  const bytes = new Uint8Array(latin1.length);
  for (let i = 0; i < latin1.length; i++) bytes[i] = latin1.charCodeAt(i);
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}


// Trava contra força bruta no /admin: depois de 10 senhas erradas em
// 10 minutos vindas do mesmo endereço, novas tentativas ficam bloqueadas
// por 15 minutos (HTTP 429). O registro fica na memória da instância —
// suficiente para um portal de uma instância só e sem custo. Um acerto
// limpa o histórico do endereço.
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 10 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;
const attempts = new Map<string, { failures: number[]; lockedUntil: number }>();

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded ? forwarded.split(",")[0].trim() : "desconhecido";
}

function isLocked(ip: string): boolean {
  const entry = attempts.get(ip);
  return !!entry && entry.lockedUntil > Date.now();
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const entry = attempts.get(ip) ?? { failures: [], lockedUntil: 0 };
  entry.failures = entry.failures.filter((t) => now - t < FAILURE_WINDOW_MS);
  entry.failures.push(now);
  if (entry.failures.length >= MAX_FAILURES) entry.lockedUntil = now + LOCKOUT_MS;
  attempts.set(ip, entry);
}

function recordSuccess(ip: string): void {
  attempts.delete(ip);
}

export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV === "production") {
      return unauthorized("Admin bloqueado: defina ADMIN_PASSWORD nas variáveis de ambiente.");
    }
    return NextResponse.next();
  }
  const ip = clientIp(req);
  if (isLocked(ip)) {
    return new NextResponse("Muitas tentativas de senha. Tente de novo em 15 minutos.", { status: 429 });
  }
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Basic ")) return unauthorized("Autenticação necessária.");
  let decoded = "";
  try {
    decoded = decodeBase64Utf8(auth.slice(6));
  } catch {
    recordFailure(ip);
    return unauthorized("Autenticação inválida.");
  }
  const sep = decoded.indexOf(":");
  const user = sep >= 0 ? decoded.slice(0, sep) : decoded;
  const pass = sep >= 0 ? decoded.slice(sep + 1) : "";
  if (user !== "admin" || !safeEqual(pass, password)) {
    recordFailure(ip);
    return unauthorized("Autenticação inválida.");
  }
  recordSuccess(ip);
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
