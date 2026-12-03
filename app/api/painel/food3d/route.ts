import { NextResponse } from "next/server";
import { requireStore, errorResponse } from "@/lib/auth";

// Geração por fotos só será liberada quando um worker próprio estiver instalado e validado.
// Nenhuma foto é encaminhada a um processador pago por esta rota.
export async function GET() {
  try {
    await requireStore();
    return NextResponse.json({ configured: false, job: null });
  } catch (error) { return errorResponse(error); }
}

export async function POST() {
  try {
    await requireStore();
    return NextResponse.json({ error: "O processador 3D próprio ainda não está instalado. As fotos não foram enviadas." }, { status: 503 });
  } catch (error) { return errorResponse(error); }
}
