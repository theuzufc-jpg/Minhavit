import Ajuda from "@/components/Ajuda";
import LegalPage, { CONTATO } from "@/components/LegalPage";
import { PLAN_PRICES, TRIAL_DAYS, formatPlanPrice } from "@/lib/app/plano";
export const metadata = { title: "Suporte | Mypeddi" };
const FAQ: [string, string][] = [
  ["Quando o pedido aparece no painel?", "Ao concluir o pedido no cardápio, você recebe o número no painel, mesmo sem mensagem no WhatsApp. Confira também a aba de pagamentos pendentes."],
  ["Como ativar a campainha?", "Em Pedidos, abra Recebimento, campainha e Pix. Escolha o som, defina o intervalo e salve. Toque em Testar som em cada aparelho e mantenha a tela ativa."],
  ["Como conferir um Pix na chave?", "Abra o comprovante, confira no extrato o valor recebido e a transação correspondente e só então confirme no painel. O envio do arquivo não comprova o crédito."],
  ["Posso dispensar o comprovante?", "Sim. Em Pedidos, escolha obrigatório, opcional ou sem anexo. O padrão é obrigatório e o prazo inicial é de 15 minutos. O ajuste vale para os próximos pedidos."],
  ["O Pix venceu, mas o cliente pagou. E agora?", "Confira o extrato e o número do pedido. Verifique o estoque antes de combinar atendimento ou devolução. Não peça ao cliente para pagar novamente."],
  ["O aceite automático confirma pagamentos?", "Não. Ele pode iniciar o preparo de pedidos elegíveis. Pix manual aguarda conferência e o pagamento online depende do provedor."],
  ["O que a equipe da cozinha vê?", "A equipe vê itens, quantidades, observações e etapas. Use um acesso próprio por funcionário. Não compartilhe a senha do dono."],
  ["Como imprimir uma comanda?", "Escolha o pedido e abra a comanda. No celular use o diálogo de impressão ou salve em PDF. A impressão direta exige equipamento e navegador compatíveis."],
  ["O WhatsApp responde sozinho?", "O painel oferece mensagens prontas para envio manual. O atendimento automático com IA não está ativo."],
  ["Como importar uma planilha?", "Em Produtos, use Importar CSV. Exporte a planilha separada por ponto e vírgula com nome, categoria, preço e descrição. Revise os rascunhos antes de publicá-los."],
  ["Como funcionam as indicações?", "Em Indicações, escolha o programa. O piloto depende de aprovação. A mesma loja não gera crédito e comissão em dinheiro. Testes gratuitos não geram pagamentos."],
  ["Preciso de cartão para testar?", "Não. O teste de 18 dias inclui os recursos do Essencial. Os itens do Max continuam separados."],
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
      <Ajuda faq={FAQ}/>
    </LegalPage>
  );
}
