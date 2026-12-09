// GIRO NEWS — proteção do /admin com senha via variável de ambiente.
// Sem dependência nova e sem Supabase: HTTP Basic Auth (usuário "admin",
// senha ADMIN_PASSWORD). Em produção, se ADMIN_PASSWORD não estiver
// definida, o /admin fica bloqueado (fail closed). Em desenvolvimento
// local, sem senha definida, o acesso é liberado para facilitar testes.
import { NextRequest, NextResponse } from "next/server";

function unauthorized(message: string) {
  return new NextResponse(message, {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Giro News Admin"' },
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
    decoded = Buffer.from(auth.slice(6), "base64").toString("utf-8");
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
