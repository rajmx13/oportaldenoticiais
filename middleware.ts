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

export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV === "production") {
      return unauthorized("Admin bloqueado: defina ADMIN_PASSWORD nas variáveis de ambiente.");
    }
    return NextResponse.next();
  }
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Basic ")) return unauthorized("Autenticação necessária.");
  let decoded = "";
  try {
    decoded = decodeBase64Utf8(auth.slice(6));
  } catch {
    return unauthorized("Autenticação inválida.");
  }
  const sep = decoded.indexOf(":");
  const user = sep >= 0 ? decoded.slice(0, sep) : decoded;
  const pass = sep >= 0 ? decoded.slice(sep + 1) : "";
  if (user !== "admin" || !safeEqual(pass, password)) {
    return unauthorized("Autenticação inválida.");
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
