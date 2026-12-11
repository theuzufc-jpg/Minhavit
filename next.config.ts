import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/midia-demonstracao/*": ["./lib/midiaEstudio.bin"] },
  images: { unoptimized: true },
  async redirects() {
    const oldHost = [{ type: "host" as const, value: "minhavit.vercel.app" }];
    // Existing menu and QR paths follow the brand; payment callbacks and signed-in sessions stay intact.
    return ["/", "/loja/:path*", "/exemplo/:path*", "/pedido/:path*", "/suporte", "/termos", "/privacidade"]
      .map(source => ({ source, has: oldHost, destination: "https://mypeddi.vercel.app" + source, permanent: false }));
  },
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
