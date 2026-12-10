const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync('public/app/niche-hub.js','utf8');
const micro=()=>new Promise(r=>setImmediate(r));
function setup(){
 let uid=0,saved=0;
 const s={id:'1',tipo:'comida',template:'old',pal:{p:'#111111'},prods:[{id:'old',n:'Pão próprio',ativo:true}],cats:[{id:'c1',n:'Cafés'}],entrega:{a:true},receb:{a:true},plano:'Teste grátis'};
 const group={n:'Leite',min:1,max:1,obrig:true,ops:[{n:'Aveia',p:350}]};
 const cafe={id:'cafeteria',name:'Cafeteria',group:'Café e manhã',description:'Bebidas frescas',categories:['Cafés','Doces'],features:['Monte seu café'],templates:['cafe'],drafts:[{name:'Latte exemplo',description:'Gelado',price:1200,category:'Cafés',groups:[group]}]};
 const p={id:'padaria',name:'Padaria',group:'Café e manhã',description:'Pão',categories:['Pães'],features:[],templates:[],drafts:[]};
 const t=vm.createContext({window:{MV_NICHE_CATALOG:[cafe,p],mvSync:async()=>true},XT:{},TPL:{cafe:{nome:'Café',cat:'cafe',tipo:'comida',pal:{p:'#222222',a:'#eebbaa',bg:'#ffffff',tx:'#111111'}}},UI:{tab:'nichos'},ACT:{wseg(){},tab(){}},store:()=>s,
  esc:String,brl:String,uid:()=>String(++uid),segIdOf:()=>'',pCatalogo:()=>'',pMenu:()=>'',pConfig:()=>'<h2>Ajustes</h2>',pAparencia:()=>'',setIn:()=>{},save:()=>saved++,render:()=>{},toast:()=>{},renderLoja:()=>'',GPR:{},gprList:()=>[]});
 vm.runInContext(src,t);
 return {s,t,getSaved:()=>saved};
}
test('using two profiles combines groups without changing the store visual, delivery or products',async()=>{
 const {s,t}=setup();
 assert.equal(t.XT.nichos,undefined);
 assert.doesNotMatch(t.pMenu(s),/Explorar nichos/);
 t.ACT.nhopen({v:'profiles'});
 assert.match(t.pConfig(s),/Tipo de negócio/);
 assert.match(t.pConfig(s),/Outro cardápio/);
 t.setIn('niche.primary','cafeteria');
 t.setIn('niche.extra','padaria');t.ACT.nhadd();t.ACT.nhapply({v:'profiles'});await micro();
 assert.deepEqual(Array.from(s.nicheProfiles),['cafeteria','padaria']);assert.equal(t.gprList(s)[0][1].g.ops[0].p,350);
 assert.equal(s.template,'old');assert.equal(s.prods.length,1);assert.equal(s.entrega.a,true);assert.equal(s.receb.a,true);
 t.ACT.nhopen({v:'appearance'});
 assert.match(t.pAparencia(s),/Modelos recomendados/);
 assert.doesNotMatch(t.pAparencia(s),/Categorias e exemplos/);
 t.ACT.nhdesign({v:'cafe'});t.ACT.nhapply({v:'design'});await micro();
 assert.equal(s.template,'cafe');assert.equal(s.pal.p,'#222222');assert.equal(s.prods.length,1);
});
test('draft import reuses the existing category and is idempotent for equal item names',async()=>{
 const {s,t,getSaved}=setup();t.ACT.nhopen({v:'catalog'});
 assert.match(t.pCatalogo(s),/Categorias e exemplos/);
 assert.doesNotMatch(t.pCatalogo(s),/Explorar nichos|Salvar tipos de negócio|Aplicar modelo e cores/);
 t.ACT.nhapply({v:'drafts'});await micro();
 assert.equal(s.prods[1].ativo,false);assert.equal(s.prods[1].cat,'c1');assert.equal(s.prods[1].nicheDraft,'cafeteria');assert.equal(s.prods[1].grupos[0].ops[0].p,350);
 t.ACT.nhapply({v:'drafts'});await micro();
 assert.equal(s.prods.length,2);assert.equal(s.cats.length,1);assert.equal(getSaved(),1);
});
