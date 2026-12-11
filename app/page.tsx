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
  alternates: { canonical: "https://mypeddi.vercel.app/" },
};

export default async function Home() {
  const sessionCookies = await cookies();
  const signedIn = sessionCookies.getAll().some((c) => c.name.startsWith("sb-")) && !!(await currentUser());
  const markup = homeMarkup.replace("__SESSION_LINK__", signedIn ? '<a class="sign" href="/painel">Meu painel</a>' : '<a class="sign" href="/entrar">Entrar</a>').replace("__SUPORTE__", CONTATO);
  return <Apresentacao markup={markup} />;
}
