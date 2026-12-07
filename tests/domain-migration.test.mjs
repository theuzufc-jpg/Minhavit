import test from "node:test";
import assert from "node:assert/strict";
import config from "../next.config.ts";
test("links públicos e QR antigos migram para a mesma rota; app e callbacks não pegam redirecionamento geral",async()=>{
 const redirects=await config.redirects();
 for(const url of ["/","/loja/:path*","/exemplo/:path*","/pedido/:path*","/termos","/privacidade"]) {
  const d=redirects.find(d=>d.source===url);assert.equal(d?.destination,"https://mypeddi.vercel.app"+url);
  assert.deepEqual(d.has,[{type:"host",value:"minhavit.vercel.app"}]);
 }
 assert.ok(redirects.every(r=>!(/\/(api|auth|painel)/.test(r.source))&&r.permanent===false));
 assert.ok(!redirects.some(r=>r.source==="/:path*"));
});
