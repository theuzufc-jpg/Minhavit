import PedidoView from "@/components/PedidoView";

export const metadata = { title: "Seu pedido | MINHAVIT" };

export default async function PedidoPage({ params }: { params: Promise<{ token: string }> }) {
  return <PedidoView token={(await params).token} />;
}
