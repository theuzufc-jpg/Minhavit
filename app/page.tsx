import type { Metadata } from "next";
import { cookies } from "next/headers";
import { currentUser } from "@/lib/supabase-server";
import { CONTATO } from "@/components/LegalPage";
import Apresentacao from "./Apresentacao";
import { homeMarkup } from "./apresentacao-markup";
import "./apresentacao.css";

export const metadata: Metadata = {
  title: "Mypeddi | Cardápio digital, delivery e salão",
  description: "Seu cliente pede pelo link ou QR de mesa. Veja como o cardápio, a cozinha, o delivery e o caixa funcionam juntos.",
  metadataBase: new URL("https://mypeddi.vercel.app"),
  alternates: { canonical: "https://mypeddi.vercel.app/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://mypeddi.vercel.app/",
    siteName: "Mypeddi",
    title: "Mypeddi | Seu cardápio digital do seu jeito",
    description: "Pedidos pelo link e pelo QR da mesa, cozinha, delivery e caixa juntos. Pix direto na sua chave. 18 dias grátis, sem cartão.",
    images: [{ url: "/og-mypeddi.jpg", width: 1200, height: 630, alt: "Mypeddi: cardápio digital com pedidos pelo link e QR da mesa" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mypeddi | Seu cardápio digital do seu jeito",
    description: "Pedidos pelo link e pelo QR da mesa. Pix direto na sua chave. 18 dias grátis.",
    images: ["/og-mypeddi.jpg"],
  },
};

export default async function Home() {
  const sessionCookies = await cookies();
  const signedIn = sessionCookies.getAll().some((c) => c.name.startsWith("sb-")) && !!(await currentUser());
  const markup = homeMarkup.replace("__SESSION_LINK__", signedIn ? '<a class="sign" href="/painel">Meu painel</a>' : '<a class="sign" href="/entrar">Entrar</a>').replaceAll("__SUPORTE__", CONTATO);
  return <Apresentacao markup={markup} />;
}
