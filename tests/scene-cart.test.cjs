const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),tsx=require('typescript');
const source=n=>fs.readFileSync(require('node:path').join(__dirname,'..',n),'utf8');
const JS=source('public/app/scene-bridge.js'),PS=source('public/app/scene-presets.js');
function moduleFor(path, require=()=>({})){
 const m={exports:{}};
 vm.runInNewContext(tsx.transpile(source(path),{module:tsx.ModuleKind.CommonJS}),{exports:m.exports,require});
 return m.exports;
}
const bancada=moduleFor('lib/app/bancadas.ts');
const rules=moduleFor('lib/app/montar.ts',()=>bancada);
const {precoMontado}=rules;
function use(k){
 const w={},p={id:'p1',mt:k,n:'Teste',preco:700,ativo:true},s={id:'s1',max:true,tipo:'comida',nome:'Loja Teste',mt:{},prods:[p]};
 vm.runInNewContext(PS,{window:w});
 const M=s.mt[k]={bancada:true,on:true,etapas:JSON.parse(JSON.stringify(w.MP_SCENE_PRESETS[k]))};
 const UI={sheet:{sid:'s1',pid:'p1',qtd:1},cart:[]};
 const host={window:w,UI,document:{querySelector:()=>true},URLSearchParams,style:{},esc:String,sheetHTML:()=> 'legado',store:()=>s,mtOn:()=>true,
  mpCalc:(shop,item,e)=>{const r=precoMontado(shop,item,{k,e});if('error' in r)return {extra:0,falta:{t:r.error}};return r;},
  ACT:{mtadd(){UI.cart.push({sel:{mt:{k,e:UI.sheet.mt}}});UI.sheet=null},cart(){UI.sheet={kind:'cart'};}},render:()=>{}};
 vm.runInNewContext(JS,host);return {p,s,M,UI,host,cart:w.MypeddiMenuCart};
}
test('burger sends one item through native add and rejects a fifth side',()=>{
 const {M,p,s,UI,cart,host}=use('burger');
 assert.match(host.sheetHTML(),/montadores\/burger/);
 const list=[{id:0,quantity:1},{id:1,quantity:1},{id:44,quantity:2},{id:45,quantity:2}];
 M.etapas[3].ops[0].p=900;
 assert.equal(cart.addBuiltItem({version:1,kind:'burger',items:[...list,{id:46,quantity:1}]}).ok,false);
 assert.equal(UI.cart.length,0);
 assert.equal(cart.addBuiltItem({version:1,kind:'burger',displayTotal:1,items:list}).ok,true);
 assert.equal(UI.cart.length,1);assert.equal(UI.sheet.kind,'cart');
 const priced=precoMontado(s,p,UI.cart[0].sel.mt);
 assert.equal(priced.extra,500+850+1800+2200);
 assert.equal(cart.addBuiltItem({version:1,kind:'burger',items:list}).ok,false);
});
test('pizza assigns toppings to individual quarters and ignores browser total',()=>{
 const {p,s,UI,cart}=use('pizza');
 const res=cart.addBuiltItem({version:1,kind:'pizza',displayTotal:1,options:{size:0,crust:0,sauce:0,placements:[{id:'topping:1',mask:3}]}});
 assert.equal(res.ok,true);
 const priced=precoMontado(s,p,UI.cart[0].sel.mt);
 assert.equal(priced.extra,2500+2*225);
 assert(priced.ops.some(s=>s.includes('1º quarto')));assert(priced.ops.some(s=>s.includes('2º quarto')));
});
test('sushi rejects incomplete fixed size, and accepts repeats on the canonical order',()=>{
 const {p,s,UI,cart}=use('sushi');
 const z={version:1,kind:'sushi',options:{size:4,pieces:Array(3).fill('a0'),extras:['e3'],temakis:[],toppings:[]}};
 assert.equal(cart.addBuiltItem(z).ok,false);z.options.pieces.push('a0');
 assert.equal(cart.addBuiltItem(z).ok,true);
 assert.equal(precoMontado(s,p,UI.cart[0].sel.mt).extra,1800);
});
test('merchant activates or restores the visual workbench from the native Resources editor',()=>{
 const win={MV_MODE:'painel'};vm.runInNewContext(PS,{window:win});
 const original={n:'Original',min:1,max:1,ops:[{n:'Anterior',p:300}]};
 const shop={max:true,tipo:'comida',prods:[],mt:{burger:{on:true,etapas:[original]}}};
 let saves=0;
 const host={window:win,ACT:{},UI:{mtopen:'burger'},document:{addEventListener(){}},sheetHTML:()=>'',pRecursos:()=>'',editHTML:()=>'',setIn:()=>{},save:()=>{saves++},store:()=>shop,confirm:()=>true,esc:String};
 vm.runInNewContext(source('public/app/max-presets.js'),host);
 vm.runInNewContext(source('public/app/montar.js'),host);
 assert.match(host.pRecursos(shop),/Ativar bancada visual/);
 host.ACT.mtbancada({v:'burger'});assert.equal(shop.mt.burger.bancada,true);
 assert.match(host.pRecursos(shop),/mtscene.burger.bancadaTema/);
 host.setIn('mtscene.burger.bancadaTema','2');assert.equal(shop.mt.burger.bancadaTema,'2');
 host.ACT.mtbancada({v:'burger'});assert.equal(shop.mt.burger.etapas[0].n,'Original');
 assert.equal(saves,3);assert(!win.MP_SCENE_PRESETS.acai);
});

test('Max editor keeps its format selector inline and leaves other builders independently enabled',()=>{
 const win={MV_MODE:'painel'};vm.runInNewContext(PS,{window:win});
 const shop={max:true,tipo:'comida',prods:[],mt:{}},UI={};
 const host={window:win,ACT:{},UI,document:{addEventListener(){}},sheetHTML:()=>'',pRecursos:()=>'',editHTML:()=>'',setIn:()=>{},save:()=>{},store:()=>shop,confirm:()=>true,esc:String,money:String,cents:()=>425,prodImg:()=>''};
 vm.runInNewContext(source('public/app/max-presets.js'),host);
 vm.runInNewContext(source('public/app/montar.js'),host);
 host.ACT.mton({v:'burger'});
 let html=host.pRecursos(shop);
 assert.match(html,/class="mx-format"/);assert.doesNotMatch(html,/class="mx-view"/);
 assert.match(html,/data-act="mxstage"/);
 host.ACT.mxview({v:'burger',classic:'1'});
 assert.equal(shop.mt.burger.classic,true);
 host.ACT.mtbancada({v:'burger'});
 html=host.pRecursos(shop);
 assert.match(html,/class="mx-opt mx-bancada-opt/);
 assert.doesNotMatch(html,/data-act="mxlib"|data-act="mteadd"/);
 host.setIn('mto.burger.0.0.p','4,25');
 assert.equal(shop.mt.burger.etapas[0].ops[0].p,425);
 host.ACT.mxstock({v:'burger.0.0'});
 assert.equal(shop.mt.burger.etapas[0].ops[0].off,true);
 host.ACT.mton({v:'pizza'});host.ACT.mton({v:'sushi'});
 assert.equal(shop.mt.burger.on&&shop.mt.pizza.on&&shop.mt.sushi.on,true);
});

test('direct Max feature is orderable at server prices without any linked product',()=>{
 const x=use('burger'), s=x.s;
 const pricing=moduleFor('lib/app/pricing.ts',key=>key.endsWith('/bancadas')?bancada:key.endsWith('/montar')?rules:key.endsWith('/itemHours')?{itemOrderable:()=>true}:{});
 s.prods=[];
 s.bancadas={burger:{...x.M,bancadaBase:700}};
 s.entrega={retirada:{on:true}};s.pag={dinheiro:true};
 const pid='mx-builder-burger', ck={nome:'Teste',tel:'55555555555',modo:'retirada',pag:'dinheiro',agendar:'Amanhã'};
 const sel={mt:{k:'burger',e:[[0],[0],[],[]]}};
 const submit=(s,line)=>pricing.priceOrder(s,[{pid,qtd:1,sel,...line}],ck,{mpOk:false});
 const priced=submit(s,{preco:0});
 assert.equal(priced.sub,700+x.M.etapas[0].ops[0].p+x.M.etapas[1].ops[0].p);
 assert.equal(priced.itens[0].pid,pid);
 assert.match(priced.itens[0].n,/hambúrguer/);
 assert.match(submit(s,{sel:{}}).error,/complete/i);
 assert.match(submit({...s,max:false}).error,/não está mais disponível/);
 assert.match(submit({...s,bancadas:{burger:{...x.M,on:false}}}).error,/não está mais disponível/);
 const ordinary={id:'p1',mt:'burger',mtSimples:true,n:'Hambúrguer comum',preco:2500};
 s.mt.burger.bancadaBackup={etapas:[{n:'Molho',min:0,max:1,ops:[{n:'Maionese',p:100}]}]};
 assert.equal(precoMontado(s,ordinary,{k:'burger',e:[[0]]}).extra,100);
});
test('merchant can expose or hide a fixed-photo Max highlight without enabling product attachment',()=>{
 const x=use('burger'), w={MV_MODE:'painel'};vm.runInNewContext(PS,{window:w});
 const s={...x.s,prods:[],mt:{}}, UI={cat:'todos'}, host={window:w,UI,ACT:{},pRecursos:()=>'<section class="card" id="mtcard"></section>',setIn(){},esc:String,store:()=>s,save(){},toast(){}};
 vm.runInNewContext(source('public/app/scene-entry.js'),host);
 assert.equal(w.mpBancadasShowcase(s,false),'');
 host.ACT.mxfronttoggle({v:'burger'});
 assert.equal(s.mt.burger,undefined);
 assert.match(w.mpBancadasShowcase(s,false),/Começar a montar/);
 assert.match(host.pRecursos(s),/As imagens vêm do catálogo/);
 assert.doesNotMatch(host.pRecursos(s),/type="file"/);
 host.setIn('mxf.burger.op.0.0','4,50');
 assert.equal(s.bancadas.burger.etapas[0].ops[0].p,450);
 host.ACT.mxopenfront({v:'burger'});
 assert.equal(UI.sheet.pid,'mx-builder-burger');
 host.ACT.mxfronttoggle({v:'burger'});
 assert.equal(w.mpBancadasShowcase(s,false),'');
 host.ACT.mxfronttoggle({v:'burger'});
 assert.equal(s.bancadas.burger.etapas[0].ops[0].p,450);
});
