import LegalPage, { CONTATO } from "@/components/LegalPage";
import { PLAN_PRICES, TRIAL_DAYS, formatPlanPrice } from "@/lib/app/plano";
export const metadata = { title: "Termos de Uso | Mypeddi" };
export default function Page() {
  return (
    <LegalPage title="Termos de Uso" updated="26/12/2026">
      <p>Ao criar uma conta ou usar a Mypeddi (mypeddi.vercel.app), você concorda com estes termos. Se não concordar, não use o serviço.</p>
      <h2>1. O serviço</h2>
      <p>A Mypeddi permite criar uma loja ou cardápio online, receber pedidos pelo link e acompanhá-los num painel. A Mypeddi não vende os produtos das lojas: cada loja é responsável pelo que vende.</p>
      <h2>2. Conta</h2>
      <p>Você precisa informar dados verdadeiros e manter seu acesso em segurança. Você é responsável por tudo o que for feito na sua conta.</p>
      <h2>3. Planos e pagamento</h2>
      <ul>
        <li>Toda loja nova tem {TRIAL_DAYS} dias grátis para testar.</li>
        <li>Depois, a loja continua no ar com a assinatura do plano escolhido (Essencial: {formatPlanPrice(PLAN_PRICES.essencial)} por mês; Max: {formatPlanPrice(PLAN_PRICES.max)} por mês). Os valores anuais são mostrados no painel.</li>
        <li>O Pix na chave do próprio lojista não tem taxa da Mypeddi. Pedidos pagos online pelo Mercado Pago conectado têm taxa de R$ 0,49 por pedido de R$ 20 ou mais, além das tarifas do próprio Mercado Pago.</li>
        <li>Sem pagamento da assinatura, a loja pode ser pausada até a regularização. Os dados não são apagados na hora.</li>
        <li>Você pode cancelar quando quiser. O período já pago não é devolvido, mas a loja fica ativa até o fim dele.</li>
      </ul>
      <h2>4. Responsabilidades do lojista</h2>
      <ul>
        <li>Preços, estoque, qualidade, entrega, trocas, notas fiscais e impostos dos produtos.</li>
        <li>Atender os clientes e cumprir o Código de Defesa do Consumidor.</li>
        <li>Usar os dados dos clientes só para atender os pedidos, conforme a LGPD.</li>
        <li>Ter direito de uso das fotos, marcas e textos que publicar.</li>
      </ul>
      <h2>5. O que não é permitido</h2>
      <p>Vender produtos ilegais, falsificados, armas, drogas, conteúdo adulto ou qualquer item proibido por lei; enganar clientes; enviar spam; tentar invadir ou atrapalhar o sistema. Nesses casos a loja pode ser suspensa sem aviso.</p>
      <h2>6. Disponibilidade</h2>
      <p>Trabalhamos para manter o serviço sempre no ar, mas podem acontecer falhas ou manutenções. Não nos responsabilizamos por lucros que deixaram de ser ganhos por causa de instabilidade, nem por problemas em serviços de terceiros (como bancos, Mercado Pago ou Correios).</p>
      <h2>7. Mudanças</h2>
      <p>Podemos atualizar estes termos e os preços. Mudanças de preço serão avisadas no painel com antecedência mínima de 30 dias.</p>
      <h2>8. Contato</h2>
      <p>Dúvidas sobre estes termos: <a href={`mailto:${CONTATO}`}>{CONTATO}</a>. Estes termos seguem as leis do Brasil.</p>
    </LegalPage>
  );
}
