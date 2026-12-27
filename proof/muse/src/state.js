import {get,head,put,BlobPreconditionFailedError,BlobNotFoundError} from '@vercel/blob';
import {errors} from 'oidc-provider';

const file='muse-proof/sandbox-state-v1.json';
const fresh=()=>({rows:{},config:null});
export function memoryState() {
  let current=fresh();
  return {async read(){return structuredClone(current)}, async change(edit){
    const next=structuredClone(current);const result=edit(next);current=next;return result;
  }};
}
export function blobState(){
  const read=async()=>{
    for(let i=0;i<6;i++){
      let before;
      try{before=await head(file)}catch(e){if(e instanceof BlobNotFoundError)return {value:fresh(),etag:null};e.proofStage='blob-head';throw e}
      const item=await get(file,{access:'private',useCache:false});
      if(!item||item.statusCode!==200)throw Error('Estado de teste indisponível');
      const value=await new Response(item.stream).json();
      const after=await head(file);
      // CAS must use the version supplied by the Blob API, not the download response ETag.
      if(before.etag&&before.etag===after.etag)return {value,etag:after.etag};
    }
    throw Error('Versão do estado de teste indisponível');
  };
  return {async read(){return (await read()).value},async change(edit){
    for(let i=0;i<8;i++){
      const {value,etag}=await read();
      const result=edit(value);
      const now=Date.now();
      for(const [k,v] of Object.entries(value.rows))if(v.expiresAt<=now)delete value.rows[k];
      const json=JSON.stringify(value);
      if(json.length>350_000)throw Error('Limite da prova atingido');
      try{
        await put(file,json,{access:'private',contentType:'application/json',cacheControlMaxAge:60,addRandomSuffix:false,...(etag?{ifMatch:etag}:{allowOverwrite:false})});
        return result;
      }catch(e){if(!(e instanceof BlobPreconditionFailedError||(!etag&&/already exists/i.test(e?.message)))){e.proofStage='blob-write';throw e;}}
    }
    throw Error('Prova ocupada; tente novamente');
  }};
}
const key=(model,id)=>model+':'+id;
const lifetime=(model)=>model==='Client'?86400:7200;
export function readRow(data,model,id) {
  const r=data.rows[key(model,id)];
  return r?.expiresAt>Date.now()? r.value : undefined;
}
export function putRow(data,model,id,value,seconds=lifetime(model)){
  data.rows[key(model,id)]={value,expiresAt:Date.now()+seconds*1000};
}
export function revokeRows(data,grantId) {
  putRow(data,'RevokedGrant',grantId,true,86400);
  for(const [k,v] of Object.entries(data.rows)){
    if(k===key('Grant',grantId)||v.value?.grantId===grantId)delete data.rows[k];
  }
}
export function adapter(state){
  return class {
    constructor(model){this.model=model}
    async upsert(id,value,expiresIn){
      await state.change(s=>{
        if(value.grantId&&readRow(s,'RevokedGrant',value.grantId))throw new errors.InvalidGrant('Acesso revogado');
        putRow(s,this.model,id,value,expiresIn);
        if(this.model==='Session'&&value.uid)putRow(s,'SessionIndex',value.uid,id,expiresIn);
      });
    }
    async find(id){return readRow(await state.read(),this.model,id)}
    async findByUid(uid){const s=await state.read();return readRow(s,this.model,readRow(s,'SessionIndex',uid))}
    async findByUserCode(){return undefined}
    async consume(id){
      await state.change(s=>{
        const a=readRow(s,this.model,id);
        if(!a||a.consumed)throw new errors.InvalidGrant('Código indisponível');
        a.consumed=Math.floor(Date.now()/1000);
      });
    }
    async destroy(id){await state.change(s=>{delete s.rows[key(this.model,id)]})}
    async revokeByGrantId(id){await state.change(s=>revokeRows(s,id))}
  };
}
