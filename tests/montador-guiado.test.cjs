const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const read=n=>fs.readFileSync(require('node:path').join(__dirname,'..',n),'utf8');
function load(n,require=()=>({})){const m={exports:{}};vm.runInNewContext(ts.transpile(read(n),{module:ts.ModuleKind.CommonJS}),{exports:m.exports,require});return m.exports;}
const bancada=load('lib/app/bancadas.ts');
const {precoMontado}=load('lib/app/montar.ts',()=>bancada);
function factory(){
 const p={id:'item',mt:'sushi_base',n:'Combinado de teste',preco:500,ativo:true};
 const s={id:'shop',tipo:'comida',plano:'Essencial',mtGuia:{sushi_base:'claro'},prods:[p],mt:{sushi_base:{on:true,etapas:[
  {n:'Pares',min:4,max:4,repeat:true,ops:[{n:'2 hots',p:600},{n:'2 sashimis',p:800}]},
  {n:'Molhos',min:0,max:2,free:1,ops:[{n:'Shoyu',p:100},{n:'Tarê',p:150}]}]}}};
 const UI={sheet:{sid:s.id,pid:p.id,qtd:1},cart:[]};
 const w={MV_MODE:'loja'};
 const host={window:w,ACT:{},UI,store:()=>s,document:{querySelector:()=>null},requestAnimationFrame:fn=>fn(),esc:String,vars:()=>'',sfCls:()=>'',pRecursos:()=>'',editHTML:()=>'',sheetHTML:()=>'',isOpen:()=>true,prodImg:()=>'',brl:n=>String(n),ic:()=>'',uid:()=>'',toast:()=>{},save:()=>{}};
 vm.runInNewContext(read('public/app/montador-guiado.js'),host);
 vm.runInNewContext(read('public/app/montar.js'),host);
 return {s,p,UI,host,w};
}
test('Essencial: repete pares contando, respeita limite e cobra preço do servidor',()=>{
 const {s,p,UI,host}=factory();
 assert.match(host.sheetHTML(),/Etapa 1 de 2/);
 host.ACT.guiaIr({to:'1'});assert.equal(UI.sheet.guiaEtapa,0);
 for (let i=0;i<3;i++)host.ACT.mtop({e:'0',o:'0'});
 host.ACT.mtop({e:'0',o:'1'});host.ACT.mtop({e:'0',o:'1'});
 assert.equal(UI.sheet.mt[0].length,4);
 host.ACT.mtop({e:'0',o:'0',remove:'1'});assert.equal(UI.sheet.mt[0].length,3);
 host.ACT.mtop({e:'0',o:'0'});
 host.sheetHTML();host.ACT.guiaIr({to:'1'});
 assert.match(host.sheetHTML(),/Etapa 2 de 2/);
 host.ACT.mtop({e:'1',o:'0'});host.ACT.mtop({e:'1',o:'1'});
 host.sheetHTML();host.ACT.guiaIr({to:'2'});
 assert.match(host.sheetHTML(),/Revise sua montagem/);
 host.ACT.mtadd();assert.equal(UI.cart.length,1);
 assert.equal(UI.cart[0].extra,2750);
 const order=precoMontado(s,p,UI.cart[0].sel.mt);assert.equal(order.extra,2750);
 assert.match(precoMontado(s,p,{k:'sushi_base',e:[[0,0],[]]}).error,/4 opções/);
});
test('tema inválido é ignorado e configuração não altera os preços',()=>{
 const {s,p,host,w}=factory();
 assert.equal(w.mpGuiaTema(s,'sushi_base'),'claro');
 host.ACT.guiaTema({k:'sushi_base',v:'escuro'});assert.equal(w.mpGuiaTema(s,'sushi_base'),'escuro');
 host.ACT.guiaTema({k:'sushi_base',v:'<script>'});assert.equal(w.mpGuiaTema(s,'sushi_base'),'escuro');
 host.ACT.guiaTema({k:'sushi_base',v:'lista'});assert.equal(w.mpGuiaTema(s,'sushi_base'),'');assert.equal(p.preco,500);
});
test('sushi simples não vende no teste expirado nem libera bancada do Max',()=>{
 const {s,p}=factory();const e=[[0,0,0,0],[]];
 const trial={...s,plano:'Teste grátis'};
 assert.match(precoMontado(trial,p,{k:'sushi_base',e}).error,/não pode mais/);
 const pp={...p,mt:'sushi'};
 assert.match(precoMontado({...s,mt:{sushi:s.mt.sushi_base}},pp,{k:'sushi',e}).error,/não pode mais/);
});
test('botão da jornada fica escondido antes do relatório e abre cadastro sem cobrar',()=>{
 const h=read('public/apresentacao/jornada.html'),js=read('public/apresentacao/jornada.js');
 assert.match(h,/id="launch-trial" href="\/entrar\?criar=1" hidden/);
 assert.match(js,/hidden = step !== states.length - 1/);
});
