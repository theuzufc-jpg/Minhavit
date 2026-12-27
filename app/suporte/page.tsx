import LegalPage, { CONTATO } from "@/components/LegalPage";
import { PLAN_PRICES, TRIAL_DAYS, formatPlanPrice } from "@/lib/app/plano";
export const metadata = { title: "Suporte | Mypeddi" };
const FAQ: [string, string][] = [
  ["Como crio minha loja?", "Toque em Criar conta, entre com o Google ou com e-mail e siga o cadastro guiado. Em poucos minutos o link da loja fica pronto."],
  ["Esqueci minha senha", "Na tela de entrar, digite seu e-mail e toque em Esqueci minha senha. Se você criou a conta com o Google, é só tocar em Entrar com Google."],
  ["Como recebo os pagamentos?", "Pelo Pix na sua própria chave (sem taxa da Mypeddi) ou conectando o Mercado Pago no painel, em Ajustes. O dinheiro cai direto na sua conta."],
  ["Quanto custa?", `Os primeiros ${TRIAL_DAYS} dias são grátis. Depois, o Essencial custa ${formatPlanPrice(PLAN_PRICES.essencial)} por mês e o Max custa ${formatPlanPrice(PLAN_PRICES.max)} por mês. Você pode conferir os valores anuais no painel.`],
  ["Como cancelo?", "No painel, em Menu › Meu plano, ou mandando um e-mail para o suporte."],
  ["Sou cliente de uma loja e tive problema com meu pedido", "Fale direto com a loja pelo botão do WhatsApp no link do pedido. A loja é quem prepara e entrega."],
  ["Quero apagar minha conta e meus dados", `Mande um e-mail para ${CONTATO} com o assunto “Apagar conta” a partir do e-mail da conta.`],
];
export default function Page() {
  return (
    <LegalPage title="Suporte">
      <p>Precisa de ajuda? Fale com a gente:</p>
      <p><a className="btnP" href={`mailto:${CONTATO}?subject=Suporte%20Mypeddi`}>Enviar e-mail para o suporte</a></p>
      <p className="muted">Respondemos em até 1 dia útil. Se for sobre um pedido, mande o número dele.</p>
      <h2>Perguntas frequentes</h2>
      {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </LegalPage>
  );
}
