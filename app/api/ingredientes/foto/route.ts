import {adminDb} from '@/lib/admin';
export async function GET(req:Request){
 const id=Number(new URL(req.url).searchParams.get('id'));
 if(!Number.isSafeInteger(id)||id<1)return new Response(null,{status:404});
 const {data}=await adminDb().from('studio_requests').select('artwork').eq('id',id).eq('status','Adicionado').maybeSingle();
 const pic=/^data:(image\/(?:png|webp|jpeg));base64,(.*)$/.exec(data?.artwork||'');
 if(!pic)return new Response(null,{status:404});
 return new Response(new Uint8Array(Buffer.from(pic[2],'base64')),{headers:{'Content-Type':pic[1],'Cache-Control':'public,max-age=86400','X-Content-Type-Options':'nosniff'}});
}