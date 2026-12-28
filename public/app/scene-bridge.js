/* As bancadas visuais são o mesmo domínio do cardápio, nunca outra sacola. */
(function(){
'use strict';
const U=window.MP_SCENE_PRESETS||{},own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const face={burger:['Dona Chapa','Smash House','Retro Grill','Chapa escura'],pizza:['Forno a lenha','Cantina italiana','Brasa urbana','Jardim toscano'],sushi:['urbano','madeira','bambu','marmore','vulcanica','minimal','sakura','neon']};
const inside=()=> {
 const sh=UI.sheet;if(!sh||sh.kind||!sh.pid)return null;
 const s=store(sh.sid),custom=window.mpBancadaProduto?.(s,sh.pid);
 if(custom){const m=window.mpBancadaModel(s,custom.mt);return m?{s,p:custom,m,sh,custom:true}:null;}
 const p=s?.prods?.find(x=>x.id===sh.pid),m=s?.mt?.[p?.mt];
 if(p?.mtSimples===true)return null;
 return s?.max===true&&p?.ativo!==false&&m?.bancada===true&&m.classic!==true&&own(U,p.mt)&&mtOn(s,p)?{s,p,m,sh}:null;
};
const safeIndex=(v,m)=>Number.isInteger(+v)&&+v>=0&&+v<m?+v:0;
function config(x){
 const {s,p,m}=x,k=p.mt,faceIx=safeIndex(m.bancadaTema,face[k].length);
 const color=/^#[0-9a-f]{6}$/i.test(s.pal?.b||s.cor||'')?(s.pal?.b||s.cor):'#1d3fe0';
 const mode=['combo','unit','group'].includes(m.bancadaModo)?m.bancadaModo:'combo';
 const raw=Number(m.bancadaPecas),size=[4,8,12,16,20,24].includes(raw)?raw:8;
 const tray=['r0','t0','t1','t2','t3','t4','t5'].includes(m.bancadaBandeja)?m.bancadaBandeja:'r0';
 const max={r0:16,t0:24,t1:24,t2:12,t3:24,t4:24,t5:16}[tray];
 return {stages:m.etapas,style:{accent:m.accent,surface:m.surface,font:m.font,shape:m.shape},prices:Object.fromEntries(m.etapas.flatMap(e=>e.ops.map(op=>[e.id+':'+op.r,{price:Math.max(0,Number(op.p)||0),enabled:op.off!==true}]))),brand:String(s.nome||'Mypeddi').slice(0,32),color,theme:faceIx,sushiTheme:face.sushi[faceIx]||'urbano',tray,capacity:Math.min(size,max),mode};
}
function fromPayload(x,payload,partial=false){
 if(!payload||payload.version!==1||payload.kind!==x.p.mt)return {error:'Esta montagem não pertence ao item aberto.'};
 const map=new Map(),k=x.p.mt,o=payload.options||{},part=(v)=>Array.isArray(v)?v:[],add=(loc,id,n=1)=>{
  if(!Number.isInteger(n)||n<1||n>120)throw Error('Quantidade de opção inválida.');
  const list=map.get(loc)||[];if(list.length+n>144)throw Error('Há opções demais nesta etapa.');
  for(let j=0;j<n;j++)list.push(String(id));map.set(loc,list);
 };
 try{
  if(k==='burger'){
   if(part(payload.items).length>53)throw Error('Há opções demais no lanche.');
   for(const q of part(payload.items)){
    if(/^b:\d+$|^x:\d+$/.test(q.id)){const e=x.m.etapas.find(e=>e.ops.some(o=>o.r===q.id));if(!e)throw Error('Opção indisponível');add(e.id,q.id,q.quantity);continue}
    const id=Number(q.id);if(!Number.isInteger(id)||id<0||id>51)throw Error('Ingrediente indisponível.');
    add([0,24,25,26,27].includes(id)?'bread':id>=44?'sides':id>=36?'sauces':'fill',id,q.quantity);
   }
   if((map.get('sides')||[]).length>4)throw Error('Até quatro porções por lanche.');
  }else if(k==='sushi'){
   const a=part(o.pieces),b=part(o.extras),c=part(o.temakis),t=part(o.toppings),rules=config(x);
   if(a.length>rules.capacity||b.length>8||c.length>4||t.length>120)throw Error('Limite de itens excedido.');
   if(!partial){
    const size=+o.size;
    if(!a.length&&!c.length||!Number.isInteger(size)||size<4||size>rules.capacity||a.length>size||
     (rules.mode==='combo'&&a.length!==size)||
     (rules.mode==='group'&&(a.length%4||Object.values(a.reduce((d,id)=>(d[id]=(d[id]||0)+1,d),Object.create(null))).some(n=>n%4))))throw Error('Complete o combinado de acordo com o tamanho escolhido.');
   }
   for(const [l,v] of [['pieces',a],['extras',b],['temakis',c]])for(const id of v)add(l,id);
   const per=new Map();
   for(const z of t){
    if(!Number.isInteger(z?.targetIndex)||!a[z.targetIndex])throw Error('Escolha uma peça para finalizar.');
    const n=(per.get(z.targetIndex)||0)+1;if(n>2)throw Error('Até duas coberturas por peça.');
    per.set(z.targetIndex,n);add('tops',z.id);
   }
  }else{
   if(![0,1,2].includes(o.size)||![0,1,2,3].includes(o.crust)||![0,1,2,3,4].includes(o.sauce))throw Error('Tamanho, massa ou molho inválido.');
   const plist=part(o.placements);
   if(plist.length>144||(!partial&&!plist.length))throw Error('Coloque pelo menos um ingrediente na pizza.');
   add('size','size:'+o.size);add('crust','crust:'+o.crust);add('sauce','sauce:'+o.sauce);
   const seen=new Set();
   for(const z of plist){
    if(!/^[bx]:\d+$/.test(z.id)&&!/^topping:(?:[0-9]|[1-3][0-9]|4[0-4])$/.test(z.id)||seen.has(z.id)||!Number.isInteger(z.mask)||z.mask<1||z.mask>15)throw Error('Confira os ingredientes em cada quarto da pizza.');
    seen.add(z.id);for(let i=0;i<4;i++)if(z.mask&(1<<i))add('q'+i,z.id);
   }
  }
  const selection=x.m.etapas.map(E=>{
   const ids=map.get(E.id)||[];map.delete(E.id);
   if(ids.length>Math.max(1,Number(E.max)||1))throw Error('Limite em '+E.n+'.');
   return ids.map(id=>{
    const i=E.ops.findIndex(op=>op.r===id&&op.off!==true);
    if(i<0)throw Error('Uma opção está indisponível nesta loja.');
    return i;
   });
  });
  if(map.size)throw Error('O cardápio mudou. Atualize e tente novamente.');
  const result=mpCalc(x.s,x.p,selection,x.m);
  if(result.falta&&!partial)throw Error(result.falta.t);
  return {selection,result};
 }catch(e){return {error:e.message||'Confira os ingredientes.'};}
}
if(typeof sheetHTML!=='function')return;
window.MypeddiMenuCart={
 getBuilderConfig(k){const x=inside();return x?.p.mt===k?config(x):null;},
 quoteBuiltItem(payload){const x=inside();if(!x)return null;const r=fromPayload(x,payload,true);return r.error?null:(Number(x.p.promo||x.p.preco||0)+r.result.extra)*(Number(x.sh.qtd)||1);},
 addBuiltItem(payload){
  const x=inside();
  if(!x||!document.querySelector('#mp-scene-frame'))return {ok:false,message:'Abra o montador pelo item do cardápio.'};
  const r=fromPayload(x,payload);
  if(r.error)return {ok:false,message:r.error};
  if(typeof itemAvailableNow==='function'&&!itemAvailableNow(x.p))return {ok:false,message:'Item fora do horário de pedidos.'};
  if(x.custom&&Number(x.p.preco||0)+r.result.extra<1)return {ok:false,message:'Essa montagem está sem preço. Escolha outra opção ou fale com a loja.'};
  x.sh.mt=r.selection;const before=UI.cart.length;
  if(x.custom){
   UI.cart.push({key:uid(),sid:x.s.id,pid:x.p.id,n:x.p.n,img:x.p.img,qtd:x.sh.qtd,preco:x.p.preco,extra:r.result.extra,ops:r.result.ops,obs:x.sh.obs||'',sel:{mt:{k:x.p.mt,e:r.selection}}});
   UI.sheet=null;
  }else ACT.mtadd({});
  if(UI.cart.length!==before+1)return {ok:false,message:'O item não entrou na sacola do cardápio.'};
  ACT.cart({});render();return {ok:true};
 }
};
const prior=sheetHTML;
sheetHTML=function(){
 const live=inside();
 if(!live)return prior.apply(this,arguments);
 const k=live.p.mt,c=config(live);
 const useMax=live.s.max===true&&k!=='sushi'&&(!live.custom||live.m.edition==='max');
 const path=useMax?'/montadores/'+k+'/index.html?':'/studio/index.html?tipo='+k+'&amp;';
 const query=new URLSearchParams({loja:c.brand,estilo:String(c.theme),inicio:k==='burger'?'zero':k==='pizza'?'massa':'',embedded:'1'});
 return '<div class="scrim mp-scene-shell" role="dialog" aria-modal="true" aria-label="Montador"><section class="mp-scene-panel"><header><strong>'+esc(live.p.n)+'</strong><span>O item vai para a sacola do cardápio</span><button type="button" data-act="closesheet" aria-label="Fechar montador">×</button></header><iframe id="mp-scene-frame" title="Bancada de montagem" src="'+path+esc(query.toString())+'"></iframe></section></div>';
};
})();

