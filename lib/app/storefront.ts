export async function storefront(db:any,s:number){
 const {data,error}=await db.from("mp_studio").select("settings").eq("store_id",s).maybeSingle();
 if(error||!data)return {};
 const {layout,combos,club}=data.settings;
 const pairs:Record<string,Record<string,number>>=Object.create(null);
 if(combos){
 const {data:orders}=await db.from("orders").select("items:doc->itens").eq("store_id",s).eq("status","concluido").eq("pay_status","pago").order("id",{ascending:false}).limit(500);
 for(const o of orders||[]){
 const ids=Array.from(new Set<string>((Array.isArray(o.items)?o.items:[]).map((i:any)=>String(i.pid)))).slice(0,25);
 for(const a of ids)for(const b of ids)if(a!==b){
 const scores=pairs[a]??=Object.create(null);
 scores[b]=(scores[b]||0)+1;
 }
 }
 }
 return {layout,combos,pairs,club:club?.on?club:null};
}
