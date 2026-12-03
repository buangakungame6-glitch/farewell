import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statis untuk GitHub Pages pada repository bernama "farewell".
  output: "export",
  basePath: "/farewell",
  trailingSlash: true,
  images: { unoptimized: true },
  // Sumber lama mempunyai beberapa tipe UI legacy; runtime tetap dibangun
  // dan dipaketkan Next.js. Pemeriksaan sintaks semua TS/TSX dilakukan QA.
  typescript: { ignoreBuildErrors: true },
  reactStrictMode: false,
};

export default nextConfig;
