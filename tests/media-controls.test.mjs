import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source = name => readFileSync(new URL('../public/app/' + name + '.js', import.meta.url), 'utf8');
const make = () => {
  const listeners = {};
  const p = {id:'p1',n:'Pizza',img:'/pizza.jpg'};
  let saves=0;
  const s={id:'s1',nome:'Loja',logo:{img:'/logo.png'},banner:{tipo:'foto',img:'/capa.jpg'},pal:{p:'#123456'},tipo:'comida',prods:[p],template:'x'};
  const doc={addEventListener(n, fn){(listeners[n]??=[]).push(fn);},readyState:'loading',getElementById(){return null;},querySelector(){return null;}};
  const c={window:{matchMedia(){return {matches:false};}},HERO:{x: s=>'<section><img src="'+s.banner.img+'" alt=""><img src="/produto.jpg" alt=""></section>'},UI:{apsub:'logo',edit:p}, ACT:{},
    logoSVG:(s)=>'<img src="'+s.logo.img+'" style="object-fit:cover">',pImgs:p=>[p.img],
    pAparencia:()=>'<div><h3>Logo</h3><h3>Banner e textos</h3></div>',editHTML:()=>'<div class="row" style="justify-content:space-between;margin-top:8px">',store:()=>s,
    esc:v=>String(v).replaceAll('"','&quot;'),document:doc,setIn(){},save(){saves++;},render(){},TPL:{}};
  vm.createContext(c);vm.runInContext(source('media-controls'),c);
  return {c,p,s,listeners,saves:()=>saves};
};
test('foto de logo original aparece na seção e aplica um foco diferente na loja',()=>{
  const {c,s,saves}=make();
  assert.match(c.pAparencia(s),/Sua logo.*src="\/logo\.png"/);
  c.setIn('mvm.logo.x','75',true);
  assert.match(c.logoSVG(s),/object-position:75% 50%/);
  assert.equal(saves(),1);
});
test('conserva foto como poster e troca só a mídia do banner',()=>{
  const {c,s}=make();
  s.banner.tipo='video';s.banner.video='/capa.mp4';
  const h=c.HERO.x(s);
  assert.match(h,/<video[^>]+src="\/capa\.mp4"[^>]+poster="\/capa\.jpg"/);
  assert.match(h,/<img src="\/produto\.jpg"/);
  c.ACT.mvmvideo();
  assert.equal(s.banner.tipo,'foto');
  c.ACT.mvmclear({v:'video'});
  assert.deepEqual(s.banner,{tipo:'foto',img:'/capa.jpg'});
});
test('respeita preferência de movimento reduzido',()=>{
  const {c,s}=make(); c.window.matchMedia=()=>({matches:true});
  s.banner.tipo='video';s.banner.video='/capa.webm';
  const h=c.HERO.x(s);
  assert.match(h,/controls/); assert.doesNotMatch(h,/autoplay/);
});
test('vitrine e ficha ajustam formato e posição independentemente, sem salvar antes de confirmar o produto',()=>{
  const {c,p,saves}=make();
  assert.equal(p.mediaFrames,undefined);
  c.setIn('mvm.card.shape','round',true);c.setIn('mvm.card.x','30',true);
  c.setIn('mvm.detail.fit','contain',true);c.setIn('mvm.detail.y','28',true);
  assert.equal(p.mediaFrames.card.shape,'round');assert.equal(p.mediaFrames.card.x,'30');
  assert.equal(p.mediaFrames.detail.fit,'contain');assert.equal(p.mediaFrames.detail.y,'28');
  assert.equal(p.mediaFrames.detail.shape,undefined);assert.equal(saves(),0);
  const h=c.editHTML();
  assert.match(h,/Como a foto aparece/);assert.match(h,/border-radius:50%/);assert.match(h,/object-position:50% 28%/);
});
test('faixas de frete simples 7 a 11 são selecionáveis sem mexer na regra de entrega',()=>{
  const {c,s}=make();c.ic=()=>'icone';c.toast=()=>{};c.freteAppearance=null;
  s.entrega={local:{on:true,bairros:[],fixa:0}};c.xModo=()=>'fixa';
  vm.runInContext(source('frete-gratis'),c);
  assert.match(c.freteAppearance(s),/Etiqueta compacta/);
  for(let i=7;i<=11;i++){c.ACT.fgtheme({v:i});assert.equal(s.freteBanner,i);const h=c.freteAppearance(s);assert.match(h,new RegExp('fg-cardapio-'+i+' fg-simple'));assert.match(c.HERO.x(s),/Entrega grátis/);}
  assert.equal(s.entrega.local.fixa,0);
});
