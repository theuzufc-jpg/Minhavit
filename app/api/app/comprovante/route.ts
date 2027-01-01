import {requireStore,errorResponse,HttpError} from "@/lib/auth";
export async function GET(req:Request){
 try{
  const {db,store}=await requireStore();
  const {data}=await db.from("orders").select("proof_url").eq("store_id",store.id).eq("id",Number(new URL(req.url).searchParams.get("id"))).maybeSingle();
  if(!data?.proof_url?.startsWith("lojas/"+store.id+"/"))throw new HttpError(404,"Comprovante indisponível.");
  const file=await db.storage.from("comprovantes").download(data.proof_url);
  if(!file.data)throw new HttpError(404,"Arquivo indisponível.");
  return new Response(file.data,{headers:{"Content-Type":file.data.type,"Cache-Control":"private,no-store","Content-Security-Policy":"sandbox","X-Content-Type-Options":"nosniff","Content-Disposition":file.data.type==="application/pdf"?"attachment; filename=comprovante.pdf":"inline"}});
 }catch(e){return errorResponse(e)}
}
