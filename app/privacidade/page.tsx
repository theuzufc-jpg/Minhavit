import LegalPage, { CONTATO } from "@/components/LegalPage";
export const metadata = { title: "Política de Privacidade | MINHAVIT" };
export default function Page() {
  return (
    <LegalPage title="Política de Privacidade" updated="05/12/2026">
      <p>Esta política explica quais dados o MINHAVIT (minhavit.vercel.app) coleta, para que usa e como você pode pedir para ver, corrigir ou apagar os seus dados, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
      <h2>1. Quem somos</h2>
      <p>O MINHAVIT é uma plataforma que permite a lojistas criar uma loja ou cardápio online e receber pedidos pelo link. Contato para assuntos de privacidade: <a href={`mailto:${CONTATO}`}>{CONTATO}</a>.</p>
      <h2>2. Dados que coletamos</h2>
      <ul>
        <li><b>Lojistas (donos de loja):</b> nome, e-mail, senha (guardada criptografada) ou dados básicos da conta Google (nome, e-mail e foto) quando você entra com o Google; dados da loja (nome, WhatsApp, cidade, chave Pix, produtos, fotos, horários e configurações).</li>
        <li><b>Clientes das lojas:</b> nome, WhatsApp, endereço de entrega, itens do pedido, forma de pagamento e, quando enviado, a foto do comprovante de Pix.</li>
        <li><b>Dados técnicos:</b> cookies de sessão para manter você conectado, seleção da loja no painel, armazenamento local para preferências e histórico de pedidos neste navegador, e registros técnicos necessários para segurança. O aviso grava sua confirmação no navegador para não aparecer novamente toda vez que você acessar. Você pode limpar esses dados nas configurações do navegador; isso pode desconectar sua conta e apagar preferências locais.</li>
      </ul>
      <p>Não vendemos dados pessoais e não usamos os dados dos clientes das lojas para anúncios.</p>
      <h2>3. Para que usamos</h2>
      <ul>
        <li>Criar e manter a sua conta e a sua loja.</li>
        <li>Registrar, mostrar e acompanhar pedidos, para o lojista e para o cliente.</li>
        <li>Processar pagamentos da assinatura e dos pedidos.</li>
        <li>Conferir automaticamente se o comprovante de Pix enviado bate com o valor e o recebedor do pedido.</li>
        <li>Dar suporte, prevenir fraudes e cumprir obrigações legais.</li>
      </ul>
      <h2>4. Com quem compartilhamos</h2>
      <p>Apenas com os serviços necessários para o MINHAVIT funcionar: Supabase (banco de dados e login), Vercel (hospedagem e leitura automática de comprovantes por inteligência artificial), Google (login com Google, quando você escolhe), Mercado Pago (pagamentos, quando o lojista conecta a conta) e Melhor Envio (frete e etiquetas, quando o lojista usa). Os dados do pedido também ficam visíveis para a loja em que o cliente comprou.</p>
      <h2>5. Papéis de cada um</h2>
      <p>Cada lojista é responsável pelos dados dos próprios clientes e pelo uso que faz deles (por exemplo, ao chamar no WhatsApp). O MINHAVIT guarda e processa esses dados em nome do lojista, para fazer a loja funcionar.</p>
      <h2>6. Por quanto tempo guardamos</h2>
      <p>Enquanto a conta estiver ativa. Se a conta for encerrada, apagamos ou anonimizamos os dados em até 90 dias, exceto o que a lei mandar guardar por mais tempo (como registros de pagamento).</p>
      <h2>7. Seus direitos</h2>
      <p>Você pode pedir a qualquer momento para saber quais dados temos, corrigir, apagar, levar para outro serviço ou retirar o consentimento. Basta mandar um e-mail para <a href={`mailto:${CONTATO}`}>{CONTATO}</a>. Clientes de uma loja também podem pedir diretamente ao lojista.</p>
      <h2>8. Segurança</h2>
      <p>Usamos conexão segura (HTTPS), senhas criptografadas, acesso restrito ao banco de dados e chaves de pagamento guardadas criptografadas.</p>
      <h2>9. Mudanças</h2>
      <p>Se esta política mudar, a data no topo será atualizada e, se a mudança for importante, avisaremos os lojistas no painel.</p>
    </LegalPage>
  );
}
