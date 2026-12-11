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
 assert.match(t.pConfig(s),/aria-checked="false"/);
 assert.equal(t.gprList(s).length,0);
 t.ACT.nhtoggle();
 t.ACT.nhopen({v:'profiles'});
 assert.match(t.pConfig(s),/Tipo de negócio/);
 assert.match(t.pConfig(s),/Outro cardápio/);
 t.setIn('niche.primary','cafeteria');
 t.setIn('niche.extra','padaria');t.ACT.nhadd();t.ACT.nhapply({v:'profiles'});await micro();
 assert.deepEqual(Array.from(s.nicheProfiles),['cafeteria','padaria']);assert.equal(t.gprList(s)[0][1].g.ops[0].p,350);
 assert.equal(s.template,'old');assert.equal(s.prods.length,1);assert.equal(s.entrega.a,true);assert.equal(s.receb.a,true);
 assert.doesNotMatch(t.pAparencia(s),/Modelos recomendados/);
 assert.doesNotMatch(t.pCatalogo(s),/Categorias e exemplos/);
 t.ACT.nhtoggle();
 assert.match(t.pConfig(s),/aria-checked="false"/);
 assert.equal(t.gprList(s).length,0);
 assert.deepEqual(Array.from(s.nicheProfiles),['cafeteria','padaria']);
});
test('old import and design actions are inert and cannot change the menu',()=>{
 const {s,t}=setup();
 t.ACT.nhtoggle();
 assert.equal(t.ACT.nhapply({v:'drafts'}),'nav');
 assert.equal(t.ACT.nhapply({v:'design'}),'nav');
 assert.equal(s.prods.length,1);
 assert.equal(s.cats.length,1);
 assert.equal(s.template,'old');
});
