const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const read = p => fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("Mypeddi aparece na home, no título, no acesso e no app instalável",()=>{
 for(const f of ["app/layout.tsx","app/page.tsx","components/AccessChoice.tsx","public/app/painel.js","app/equipe/page.tsx"]) {
  assert.match(read(f),/Mypeddi/);
  assert.doesNotMatch(read(f),/\b(MinhaVit|MINHAVIT)\b(?=[^*\n]*[<>"'])/);
 }
 const m=JSON.parse(read("public/painel.webmanifest"));assert.equal(m.short_name,"Mypeddi");
 assert.equal(m.id,"/painel");assert.equal(m.start_url,"/painel");
});
test("a troca não invalida a sessão local, a chave de criptografia nem os QR já usados",()=>{
 for(const f of ["public/app/core.js","public/app/real-pre.js"])assert.match(read(f),/minhavit-demo-v4/);
 assert.match(read("lib/mp.ts"),/minhavit:\$\{process\.env\.MP_CLIENT_SECRET/);
 assert.match(read("public/app/mesa.js"),/\/loja\/.*\?mesa=/);
});
