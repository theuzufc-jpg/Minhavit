import type { Metadata, Viewport } from "next";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  title: "MINHAVIT – Sua loja e seu cardápio no link",
  description: "Monte seu cardápio em 2 minutos e receba pedidos pelo link, com Pix direto na sua conta.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1d3fe0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <link rel="stylesheet" href="/app/cookies-notice.css?v=59" />
        {children}
        <Script src="/app/cookies-notice.js?v=59" strategy="afterInteractive" />
      </body>
    </html>
  );
}
