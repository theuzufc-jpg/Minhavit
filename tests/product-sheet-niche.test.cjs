const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const script=readFileSync(resolve(__dirname,'../public/app/product-sheet-niche.js'),'utf8');
const original='<div class="scrim" data-act="closesheet"><div class="sheet ps t-demo" role="dialog"><button data-act="addcart">Adicionar</button></div></div>';
function render(template,p={},override={}){
 const item={id:'produto',...p},s={tipo:'comida',template,prods:[item],...override.store};
 const context=vm.createContext({store:()=>s,sheetHTML:()=>override.html||original,UI:{sheet:{pid:item.id,...override.sheet}},document:{addEventListener:()=>{}}});
 vm.runInContext(script,context);return context.sheetHTML();
}
test('Açaí da Vila abre a Tigela tropical no modo inteiro mesmo sem adicionais',()=>{
 const html=render('doces-fd3',{n:'Tigela tropical'});
 assert.match(html,/mv-full-product-scrim/);assert.match(html,/sheet ps mv-full-product/);assert.match(html,/aria-modal="true"/);
 assert.match(html,/data-act="addcart"/);
});
test('modelos simples, lojas de produtos e outros tipos de janela não mudam',()=>{
 assert.equal(render('nc-escuro-1',{grupos:[{ops:[1,2]}]}),original);
 assert.equal(render('doces-fd3',{porPeso:true},{store:{tipo:'produtos'}}),original);
 assert.equal(render('doces-fd3',{porPeso:true},{sheet:{kind:'cart'}}),original);
});
test('montadores, preço por peso, várias opções ou grupos ganham espaço sem perder as ações',()=>{
 for(const p of [{porPeso:true},{grupos:[{},{}]},{grupos:[{ops:Array(7).fill(1)}]},{vars:[1,2,3,4,5]}]) {
  assert.match(render('nc-escuro-1',p),/mv-full-product/);
 }
 const html=original.replace('t-demo','pzsheet t-demo').replace('addcart','pzadd');
 assert.match(render('pizzaria',{}, {html}),/mv-full-product pzsheet/);
 assert.match(render('pizzaria',{}, {html}),/data-act="pzadd"/);
});
