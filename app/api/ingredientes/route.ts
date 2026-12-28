import {NextResponse} from 'next/server';
import {requireUser,requireStore,HttpError} from '@/lib/auth';
import {adminDb} from '@/lib/admin';
import {max,recursosEssencial} from '@/lib/app/plano';

const fields='id,store_id,shop,created_at,kind,stage,title,price,details,messages,priority,status,rev';
const groups:Record<string,string[]>={burger:['bread','fill','sauces','sides'],pizza:['q0'],sushi:['pieces','extras','temakis','tops']};
const image=(value:unknown)=>{
 if(typeof value!=='string'||value.length>360000||!/^data:image\/(?:png|webp|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(value))throw new HttpError(400,'Envie uma foto menor.');
 return value;
};
function fail(e:unknown){
 return NextResponse.json({error:e instanceof HttpError?e.message:'Não foi possível salvar agora. Tente novamente.'},{status:e instanceof HttpError?e.status:500});
}
async function context(req:Request){
 const user=await requireUser();
 if(new URL(req.url).searchParams.get('equipe')==='1'){
  if(user.app_metadata?.mypeddi_admin!==true)throw new HttpError(403,'Acesso restrito à equipe da Mypeddi.');
  return {user,db:adminDb(),admin:true,store:null};
 }
 const {db,store}=await requireStore();
 return {user,db,store,admin:false};
}
export async function GET(req:Request){
 try{
  const {db,admin,store}=await context(req);
  const photo=Number(new URL(req.url).searchParams.get('referencia'));
  let q=db.from('studio_requests').select(photo?'reference_photo':fields);
  if(!admin)q=q.eq('store_id',store.id);
  if(photo)q=q.eq('id',photo);
  const {data,error}=await q.order('priority',{ascending:false}).order('created_at',{ascending:false}).limit(100);
  if(error)throw error;
  return NextResponse.json({rows:data,admin,shop:store?.config?.nome||store?.name,storeId:store?.id,slug:store?.slug,limit:admin?null:max(store)?6:2},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){return fail(e)}
}
export async function POST(req:Request){
 try{
  if(!req.headers.get('content-type')?.startsWith('application/json'))throw new HttpError(400,'Formato inválido.');
  const {db,user,admin,store}=await context(req);
  const body=await req.json();
  const title=String(body.title||'').trim().slice(0,60);
  if(!body.id){
   if(admin||store.id!==body.storeId||!recursosEssencial(store)||store.config?.tipo!=='comida')throw new HttpError(403,'Confira a loja ativa e seu plano.');
   if(body.kind==="sushi"||!Object.hasOwn(groups,body.kind)||!groups[body.kind].includes(body.stage)||title.length<2||!Number.isInteger(body.price)||body.price<0||body.price>1000000)throw new HttpError(400,'Confira nome, categoria e preço.');
   const {error}=await db.from('studio_requests').insert({author:user.id,store_id:store.id,shop:store.config.nome||store.name||store.slug,priority:max(store),title,kind:body.kind,stage:body.stage,price:body.price,details:String(body.details||'').slice(0,800),reference_photo:body.photo?image(body.photo):null});
   if(error?.message.includes('studio_limit'))throw new HttpError(409,'Você atingiu o limite de solicitações deste mês.');
   if(error)throw error;
  }else{
   const {data:r}=await db.from('studio_requests').select('id,store_id,rev,status,messages').eq('id',body.id).maybeSingle();
   if(!r||(!admin&&r.store_id!==store.id))throw new HttpError(404,'Solicitação não encontrada.');
   if(r.rev!==body.rev)throw new HttpError(409,'A solicitação mudou. Atualize antes de continuar.');
   if(admin&&body.publish===true){
    const {data,error}=await db.rpc('studio_release',{rid:r.id,expected:r.rev,photo:image(body.photo)});
    if(error||!data)throw new HttpError(409,'Confira se o montador foi configurado na loja e se o item ainda está pendente.');
   }else{
    const patch:Record<string,unknown>={rev:r.rev+1};
    const msg=String(body.message||'').trim().slice(0,600);
    if(msg&&r.messages.length<100)patch.messages=[...r.messages,{by:admin?'Mypeddi':'Loja',text:msg}];
    if(admin&&r.status!=='Adicionado'&&['Em análise','Em produção','Em testes','Recusado'].includes(body.status))patch.status=body.status;
    if(!patch.status&&!patch.messages)throw new HttpError(400,'Informe uma mensagem.');
    const {data,error}=await db.from('studio_requests').update(patch).eq('id',r.id).eq('rev',r.rev).select('id').maybeSingle();
    if(error||!data)throw new HttpError(409,'Atualize a página para ver as novas mensagens.');
   }
  }
  return NextResponse.json({ok:true});
 }catch(e){return fail(e)}
}
