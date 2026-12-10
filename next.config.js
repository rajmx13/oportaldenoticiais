/** @type {import('next').NextConfig} */
const nextConfig = {
  // Saída standalone: build mínimo para hospedagem como servidor Node
  // (ex.: Railway — o start usa `node .next/standalone/server.js`).
  // O `postbuild` copia `public/` e `.next/static` para dentro do
  // standalone, como exige o modo standalone do Next.js.
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=600" }],
      },
    ];
  },
};
module.exports = nextConfig;
