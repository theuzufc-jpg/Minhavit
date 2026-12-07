import type { Metadata, Viewport } from "next";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Mypeddi | Cardápio digital e pedidos",
  description: "Monte seu cardápio em 2 minutos e receba pedidos pelo link, com Pix direto na sua conta.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1d3fe0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <link rel="stylesheet" href="/app/cookies-notice.css?v=61" />
        {children}
        <Script src="/app/cookies-notice.js?v=61" strategy="afterInteractive" />
      </body>
    </html>
  );
}
