/** @type {import('next').NextConfig} */

// Cabeçalhos de segurança em todas as respostas. A CSP permite o que o
// portal realmente usa: imagens das fontes de notícias (https), streams
// das rádios (media/connect https + blob para o hls.js) e as fontes do
// Google. Todo o resto fica restrito à própria origem: nada de embutir o
// portal em página falsa (frame-ancestors), nada de objetos/plugins e
// nenhum formulário enviando dados para fora.
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' https: data: blob:",
      "media-src https: blob:",
      "connect-src 'self' https:",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig = {
  // Saída standalone: build mínimo para hospedagem como servidor Node
  // (ex.: Railway — o start usa `node .next/standalone/server.js`).
  // O `postbuild` copia `public/` e `.next/static` para dentro do
  // standalone, como exige o modo standalone do Next.js.
  output: 'standalone',
  reactStrictMode: true,
  // Não anunciar a tecnologia usada (reduz reconhecimento por robôs).
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=600" }],
      },
    ];
  },
};
module.exports = nextConfig;
