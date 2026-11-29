import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async rewrites() {
    return [
      { source: "/:a/img/:f", destination: "/app/img/:f" },
      { source: "/:a/:b/img/:f", destination: "/app/img/:f" },
      { source: "/img/:f", destination: "/app/img/:f" },
      { source: "/:a/cidades.json", destination: "/app/cidades.json" },
      { source: "/cidades.json", destination: "/app/cidades.json" },
    ];
  },
};

export default nextConfig;
