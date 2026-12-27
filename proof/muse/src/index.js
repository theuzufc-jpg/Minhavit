import express from 'express';
import {buildProof} from './proof.js';
import {blobState,memoryState} from './state.js';

const app=express();
let ready;
app.use(async(req,res,next)=>{
  try{
    if(process.env.VERCEL&&process.env.VERCEL_ENV!=='preview')return res.status(404).end();
    const host=process.env.VERCEL_URL;
    const issuer=process.env.VERCEL ? 'https://'+host : 'http://localhost:'+(process.env.PORT??3000);
    if(process.env.VERCEL&&(!host||req.hostname!==host))return res.status(404).send('Use a URL exata do preview.');
    ready??=buildProof(issuer,process.env.VERCEL?blobState():memoryState()).catch(e=>{ready=null;throw e});
    return (await ready)(req,res,next);
  }catch(e){
    console.error('muse-proof init',e?.name,e?.code);
    if(!res.headersSent)res.status(503).send('Armazenamento privado da prova indisponível. Nenhum acesso concedido.');
  }
});
export default app;
if(!process.env.VERCEL)app.listen(Number(process.env.PORT??3000));
