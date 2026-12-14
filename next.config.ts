import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // Cloudflare Pages sirve los archivos estaticos directamente; no ejecuta Next.js Node.
  trailingSlash: false,
};

export default nextConfig;
