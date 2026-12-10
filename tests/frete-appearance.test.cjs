const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const script=fs.readFileSync(path.resolve(__dirname,"../public/app/frete-gratis.js"),"utf8");
function fixture(tipo="comida",on=true){
 const s={id:"s",tipo,template:"nc-escuro-1",entrega:{local:{on,gratisAcima:2000,bairros:[{n:"Centro",taxa:500}]}}};
 const context=vm.createContext({HERO:{base:()=>"<i>capa</i>"},TPL:{},UI:{ck:{}},ACT:{tab:d=>{context.UI.tab=d.v;}},
   save:()=>{context.saved++;},saved:0,toast:()=>{},document:{addEventListener:()=>{}},cartTotal:()=>0,
   esc:String,brl:n=>"R$ "+(n/100).toFixed(2).replace(".",","),ic:()=>"<i></i>",store:()=>s,pEntregas:()=>"<h2>Entregas</h2>"});
 vm.runInContext(script,context);
 return {s,context};
}
test("the selector previews and saves the chosen art without changing the pricing or the storefront copy",()=>{
 const {s,context:c}=fixture(),pricing=JSON.stringify(s.entrega);
 assert.match(c.freteAppearance(s),/PRÉVIA DO BANNER/);
 c.ACT.fgtheme({v:"6"});
 assert.equal(c.saved,1);assert.equal(s.freteBanner,6);assert.equal(JSON.stringify(s.entrega),pricing);
 assert.match(c.HERO.base(s),/cardapio-6\.svg/);assert.match(c.HERO.base(s),/Frete grátis a partir de R\$ 20,00/);
 assert.match(c.pEntregas(s),/Editar em Aparência/);assert.doesNotMatch(c.pEntregas(s),/fg-gallery/);
 c.ACT.fgappearance();assert.equal(c.UI.tab,"aparencia");assert.equal(c.UI.apsub,"frete");
 c.ACT.fgtheme({v:"0"});assert.equal(s.freteBanner,undefined);
});
test("an illustrative preview never creates a free-shipping offer, and shops retain their six designs",()=>{
 const {s,context:c}=fixture("produtos",false);
 assert.match(c.freteAppearance(s),/EXEMPLO DE COMO FICA/);
 assert.match(c.freteAppearance(s),/vitrine-6\.svg/);
 assert.equal(c.HERO.base(s),"<i>capa</i>");
});
