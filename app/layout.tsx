import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MINHAVIT – Sua loja e seu cardápio no link",
  description: "Monte seu cardápio em 2 minutos e receba pedidos pelo link, com Pix direto na sua conta.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1d3fe0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
