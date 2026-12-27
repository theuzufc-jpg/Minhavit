const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');

function sandbox() {
  const demo = {id:'vo',tipo:'comida',cats:[],prods:[]};
  let uid=0;
  const c=vm.createContext({
    window:{MV_MODE:'painel'}, XT:{}, TPL:{}, SEGS:[{id:'hamburguer',n:'Hamburgueria',tipo:'comida',src:'vo'}], ST:{stores:[demo]},
    UI:{}, VIEWS:{}, NCATS:{}, EMO:{}, NNOME:{}, ACT:{wseg(){}},
    PALS:[{p:'#000',a:'#fff',bg:'#fff',tx:'#000'}], slugify:()=> 'qa',
    esc:String, cents: v=>Math.round(Number(String(v).replace(',','.'))*100),
    pConfig:()=>'', setIn(){}, uid:()=>++uid,
  });
  for(const f of ['painel','niche-catalog','niche-hub']) {
    vm.runInContext(readFileSync('public/app/'+f+'.js','utf8'),c);
  }
  return c;
}

function wiz(taxa, exemplo=false) {
  return {seg:'hamburguer',nome:'Loja QA',cidade:'Cipó/BA',taxa,taxaValor:'7,75',ent:{local:true},pag:{},exemplo};
}
test('fixed and free delivery use fixed pricing after setup; neighborhood stays neighborhood',()=>{
  const {previewStore}=sandbox();
  for(const [option,mode,fee] of [['fixa','fixa',775],['gratis','fixa',0],['bairro','bairro',undefined]]){
    const local=previewStore(wiz(option)).entrega.local;
    assert.equal(local.taxaModo,mode);
    assert.equal(local.fixa,fee);
    if(mode==='fixa') assert.equal(local.bairros[0].taxa,fee);
  }
});
test('opt-in brings matching niche draft products, without activating or altering the selected style',()=>{
  const {previewStore}=sandbox();
  assert.equal(previewStore(wiz('fixa')).prods.length,0);
  const s=previewStore({...wiz('fixa',true),tpl:'noturno'});
  assert.equal(s.template,'noturno');
  assert(s.prods.length>0 && s.prods.length<=15);
  assert(s.prods.some(x=>/smash|hamb[uú]rguer/i.test(x.n)));
  assert(s.prods.every(x=>x.ativo===false&&x.nicheDraft&&!x.mt&&s.cats.some(c=>c.id===x.cat)));
});
test('production setup exposes the draft toggle instead of forcing it off',()=>{
  const read=(name)=>readFileSync('public/app/'+name+'.js','utf8');
  assert.match(read('v2'),/Importar produtos de exemplo como rascunho/);
  assert.doesNotMatch(read('fix30'),/ACT\.wex|wiz\.exemplo|data-act="wex"/);
  assert.match(read('real'),/if \(!UI\.wiz\.exemplo\)/);
});
