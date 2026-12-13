/* O mesmo montador roda no cardápio e na demonstração sem criar pedidos na loja. */
(function(){
'use strict';
const demo=window.MP_PREVIEW===true;
const titles={burger:'Hambúrguer',pizza:'Pizza',acai:'Açaí',sushi:'Sushi'};
const prices={burger:2390,pizza:3990,acai:1590,sushi:2990};
const money=v=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const enc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const supported=k=>Object.hasOwn(titles,k);
const photo=o=>/^https:\/\//.test(o?.img||'')?'<img class="mx-photo" alt="" src="'+enc(o.img)+'" loading="lazy">':'';
function tile(id,css=''){
 const b=id.startsWith('b'),i=+id.slice(1),n=b?3:5;
 return '<i aria-hidden="true" class="mx-piece '+(b?'b':id[0])+'" style="background-position:'+((i%n)*100/(n-1))+'% '+(Math.floor(i/n)*100/(b?3:4))+'%;'+css+'"></i>';
}
const ingredients=[
 [/gengibre|wasabi/,'s9'],[/kiwi/,'s10'],[/manga/,'s11'],[/uva/,'s12'],[/abacaxi/,'s13'],[/mirtilo|frutas vermelhas|framboesa/,'s14'],[/confete|jujuba|confeito/,'s15'],[/marshmallow/,'s16'],[/amendoim/,'s17'],[/coco ralado/,'s18'],[/cereal de chocolate|chocoball/,'s19'],[/batata palha/,'s20'],[/brocolis/,'s21'],[/camarao/,'s22'],[/carne seca|carne de sol/,'s23'],[/creme de avela/,'s24'],
 [/picles/,'b8'],[/cebola/,'b7'],[/tomate/,'b6'],[/alface|rucula|agriao|folha/,'b5'],[/bacon/,'b4'],[/ovo/,'b10'],[/frango empanado|crispy chicken/,'b9'],[/frango|peito de peru/,'t5'],[/carne|smash|bovin|burguer|costela|blend|picanha|file|angus|patinho|fraldinha|acem/,'b2'],[/cheddar|prato|queijo|mussarela|mucarela|provolone|gorgonzola/,'b3'],[/maionese|ketchup|molho|mostarda|requeijao|catupiry|barbecue|creme de alho/,'b11'],[/pao|brioche|australiano/,'b0'],
 [/pepperoni|calabresa|salame/,'t1'],[/azeitona/,'t2'],[/manjericao|oregano|hortela/,'t4'],[/presunto|lombo/,'t6'],[/champignon|cogumelo/,'t7'],[/milho/,'t8'],[/pizza|margherita|portuguesa/,'t0'],[/acai|copo|barca/,'t10'],[/morango|frutas vermelhas/,'t11'],[/banana/,'t12'],[/granola|pacoca|castanha|amendoim|cereal|pistache|farofa/,'t13'],[/leite em po|ninho|coco/,'t14'],[/arroz/,'t15'],[/salmao|atum|sashimi/,'t16'],[/abacate/,'t18'],[/pepino|wasabi/,'t19'],[/roll|maki|sushi|philadelphia|nigiri|joy/,'t20'],[/sorvete|creme|cupuacu/,'t23'],[/chocolate|choco|brigadeiro|avela|bombom|cacau|gotas/,'t24']
];
function asset(o,k,i){
 const n=norm(o.n);
 if(k==='sushi' && i===0)return /sashimi/.test(n)?(/atum/.test(n)?'s6':'t16'):/nigiri/.test(n)?(/camarao/.test(n)?'s2':/atum/.test(n)?'s1':'s0'):/hot /.test(n)?'s3':/california|futomaki/.test(n)?'s4':/kappa|pepino/.test(n)?'s5':/joy/.test(n)?'s7':/gunkan/.test(n)?'s8':'t20';
 if(k==='burger' && i===1)return /frango/.test(n)?'b9':'b2';
 if(k==='burger' && i===2)return '';
 return ingredients.find(a=>a[0].test(n))?.[1]||'';
}
function symbol(o,k,i){
 const id=asset(o,k,i);
 return photo(o)||(id?tile(id):'<span class="mx-mono">'+enc(o.n.trim().slice(0,2).toUpperCase())+'</span>');
}
function layer(content,x,y,w,fx='',animate=false,delay=0){
 return '<div class="mx-layer" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;filter:'+fx+'"><div class="'+(animate?'mx-fall':'')+'" style="animation-delay:'+delay+'ms">'+content+'</div></div>';
}
function art(k,rows,sh){
 let h='',active=sh.fly;
 const added=r=>active===r.key;
 const names=rows.map(r=>norm(r.o.n)).join(' ');
 if(k==='burger'){
   const bun=rows.find(r=>r.i===0), fx=/australian|preto/.test(norm(bun?.o.n))?'brightness(.53) saturate(.72)':'';
   const stack=[{id:'b1',rise:16,fx}];
   for(const r of rows){
     if(r.i===0||r.i===2)continue;
     const id=asset(r.o,k,r.i), n=norm(r.o.n);
     if(!id||!id.startsWith('b')||id==='b0'){
       if(id||photo(r.o))stack.push({id,custom:photo(r.o),flat:true,rise:6,anim:added(r)});
       continue;
     }
     let f=id==='b3'&&!/cheddar/.test(n)?'saturate(.38) brightness(1.23)':id==='b11'?(/barbecue/.test(n)?'brightness(.45) sepia(1)':''):'';
     stack.push({id,rise:/^b(2|9)$/.test(id)?15:id==='b3'?7:8,anim:added(r),fx:f});
   }
   if(sh.finish||sh.review)stack.push({id:'b0',rise:18,anim:sh.finish,fx});
   const z=stack.reduce((a,x)=>a+x.rise,0),ratio=Math.min(1,68/z);
   let y=83;
   stack.forEach((x,i)=>{
     const width=Math.min(78,ratio*93)*(x.id==='b5'?1.06:1);
     y-=x.rise*ratio;
     h+=layer(x.flat?'<div class="mx-flat">'+(x.custom||tile(x.id))+'</div>':tile(x.id),50,y+(i===0?5:0),width,x.fx||'',x.anim);
   });
   h='<div class="mx-board"></div>'+h;
 }else if(k==='pizza'){
   h+=layer(tile('t0'),50,49,96,/integral/.test(names)?'brightness(.86)':'');
   for(const r of rows){
     const n=norm(r.o.n),part=r.i===1?1:r.i===2?2:0;
     if(r.i===0)continue;
     if(r.i===3){if(!/^sem/.test(n))h+='<i class="mx-crust"></i>';continue;}
     let ids=/camarao/.test(n)?['s22',4]:/brocolis/.test(n)?['s21',6]:/carne|sertaneja|costela/.test(n)?['s23',3]:/banana/.test(n)?[12,24]:/doce|prestigio|brigadeiro/.test(n)?[24,'s18']:/napolitana|bauru/.test(n)?[9,6,2]:/baiana|toscana/.test(n)?[1,22,3]:/lombo/.test(n)?[6,4]:/rucula/.test(n)?[19,9]:/calabresa/.test(n)?[1,3,1,2]:/pepperoni|salame/.test(n)?[1]:/portuguesa/.test(n)?[6,22,2,3]:/margherita/.test(n)?[4,9]:/frango/.test(n)?[5,5,8]:/vegetar/.test(n)?[4,7,3,9]:/chocolate/.test(n)?[24,11]:/bacon/.test(n)?[6,8]:/tomate/.test(n)?[9]:/cebola/.test(n)?[3]:/ovo/.test(n)?[22]:/atum/.test(n)?[16,3]:/milho/.test(n)?[8]:/azeitona/.test(n)?[2]:/oregano|manjericao/.test(n)?[4]:/champignon/.test(n)?[7]:[];
     const count=part?8:5;
     for(let j=0;j<count && ids.length;j++){
       let a=part?(Math.PI*(j+.55)/(j<5?5:3)+Math.PI*(part===1?.5:-.5)+(j>=5?Math.PI/3:0)):2*Math.PI*j/count+r.j*1.7;
       let rad=part?(j<5?32:15):21+(r.j%4)*3;
       if(part&&j>=5)a=Math.PI*(j-5+.5)/3+Math.PI*(part===1?.5:-.5);
       const id=ids[j%ids.length];
       h+=layer(tile(typeof id==='number'?'t'+id:id,'transform:rotate('+j*64+'deg)'),50+Math.cos(a)*rad,49+Math.sin(a)*rad,(id===2?6:part?13:9),'',added(r),j*30);
     }
   }
   h+='<div class="mx-divide"></div>';
 }else if(k==='acai'){
   h='<div class="mx-bowl"></div>'+layer(tile('t10'),50,50,82,/cupuacu|ninho/.test(names)?'saturate(.28) brightness(2)':'');
   const fruit=rows.filter(r=>r.i>=2);
   fruit.forEach((r,i)=>{
     const id=asset(r.o,k,r.i), n=norm(r.o.n),a=i*2.4-1.8,d=fruit.length===1?0:i<6?22:9;
     if(r.i===4){const c=/choco|avela/.test(n)?'#512714':/morango/.test(n)?'#b52136':/mel|caramelo|doce/.test(n)?'#c7772a':'#fff4d1';
       h+='<svg class="mx-drizzle" viewBox="0 0 100 100" aria-hidden="true"><path d="M23 31 Q65 23 75 32 T26 44 T74 56 T29 68 T67 74" stroke="'+c+'" stroke-width="3.6" stroke-linecap="round" fill="none"/></svg>';return;}
     if(id&&!id.startsWith('b')||photo(r.o))h+=layer(photo(r.o)||tile(id),50+Math.cos(a)*d,50+Math.sin(a)*d,fruit.length<4?36:27,'',added(r));
   });
 }else{
   const pairs=rows.filter(r=>r.i===0);
   h='<div class="mx-tray">';
   const cells=Math.max(6,pairs.length*2);
   for(let j=0;j<cells;j++){
     const r=pairs[Math.floor(j/2)], n=norm(r?.o.n);
     const fx=/skin/.test(n)?'sepia(.7) brightness(.75)':'';
     h+='<div class="mx-slot" style="filter:'+fx+'">'+(r?'<div class="'+(added(r)?'mx-fall':'')+'">'+(photo(r.o)||tile(asset(r.o,k,0)))+'</div>':'')+'</div>';
   }
   h+='</div>';
 }
 return '<div class="mx-food mx-'+k+'" aria-hidden="true">'+h+'</div>';
}
let test=null;
function sample(k){
 const s={max:true,mt:window.MTDEF,tipo:'comida'}, p={mt:k,n:titles[k],preco:prices[k]}, m=s.mt[k];
 const sh={qtd:1,obs:'',mt:m.etapas.map(()=>[]),step:0};
 // A sugestão inicial é só da demonstração e pode ser desmontada.
 sh.mt=({burger:[[0],[0],[1],[0],[0,4,5],[]],pizza:[[0],[1],[3],[0],[]],acai:[[1],[0],[0,1],[0],[],[]],sushi:[[5,4],[],[]]})[k];
 sh.step={burger:4,pizza:1,acai:2,sushi:0}[k];
 test={s,p,sh};
}
function current(){
 if(demo)return test;
 const sh=UI.sheet;
 if(!sh||sh.kind||!sh.pid)return;
 const s=store(sh.sid),p=s?.prods?.find(x=>x.id===sh.pid);
 if(p?.mtSimples===true||!s?.max||!supported(p?.mt)||!mtOn(s,p)||s.mt[p.mt].classic===true)return;
 return {s,p,sh};
}
const btn=(act,label,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-mx="'+act+'" '+attrs+'>'+label+'</button>';
function rowsFor(m,sh){
 return m.etapas.flatMap((e,i)=>sh.mt[i].map((j,a)=>({i,j,a,o:e.ops[j],key:i+'-'+a}))).filter(r=>r.o&&!r.o.off);
}
function html({s,p,sh}){
 const k=p.mt,m=s.mt[k],steps=m.etapas;
 sh.mt ||= steps.map(()=>[]);
 sh.step ||= 0;
 const i=sh.step,E=steps[i],chosen=sh.mt[i],max=+E.max||1,free=+E.free||0;
 const rows=rowsFor(m,sh),calc=mpCalc(s,p,sh.mt),total=money(((p.promo||p.preco||0)+calc.extra)*sh.qtd);
 const repeat=k==='sushi' && E.repeat;
 const name=enc(titles[k]), title=demo?'Monte '+(k==='pizza'?'sua':'seu')+' <em>'+name.toLowerCase()+'</em>':enc(p.n);
 const tabs=steps.map((e,x)=>btn('tab',enc(e.n)+(sh.mt[x].length?' <b>'+sh.mt[x].length+'</b>':''),'mx-tab','data-x="'+x+'" aria-pressed="'+(i===x)+'"')).join('');
 const chips=sh.sent?'':rows.map(r=>btn('remove',enc(r.o.n)+' <span>×</span>','mx-chip','data-i="'+r.i+'" data-x="'+r.a+'" aria-label="Retirar '+enc(r.o.n)+'"')).join('');
 const grid=E.ops.map((o,j)=>{
    if(o.off)return '';
    const count=chosen.filter(n=>n===j).length, on=count>0;
    const included=(on&&!repeat?chosen.indexOf(j):max===1?0:chosen.length)<free;
    const caption=o.p&&!included?'+ '+money(o.p):'Incluso';
    return btn('pick','<span class="mx-icon">'+symbol(o,k,i)+'</span><strong>'+enc(o.n)+'</strong><small>'+caption+'</small><b>'+(on?(repeat?count+'×':'✓'):'+')+'</b>','mx-opt','data-x="'+j+'" aria-pressed="'+on+'" aria-label="'+enc(o.n)+' · '+caption+'"');
 }).join('');
 const next=i<steps.length-1?i+1:calc.falta?.i;
 const hint=(E.min?(E.min===max?'Escolha '+max:'Escolha de '+E.min+' a '+max):'Até '+max)+(free?' · '+free+(free===1?' incluso':' inclusos'):'')+(repeat?' · Pode repetir':'');
 const screen=sh.sent||0;
 const sum='<div class="mx-lines">'+steps.map((e,x)=>sh.mt[x].length?'<p><b>'+enc(e.n)+'</b>'+sh.mt[x].map((v,t)=>{const o=e.ops[v];return enc(o.n)+(o.p&&t>=e.free?' (+'+money(o.p)+')':'')}).join(', ')+'</p>':'').join('')+(sh.obs?'<p><b>Observação</b>'+enc(sh.obs)+'</p>':'')+'</div>';
 const editor='<div class="mx-tabs">'+tabs+'</div><div class="mx-hint"><span>'+hint+'</span><b>'+chosen.length+'/'+max+'</b></div>'+
   (E.ops.length>8?'<input type="search" class="mx-search" autocomplete="off" placeholder="Buscar em '+enc(E.n.toLowerCase())+'" aria-label="Buscar ingrediente" value="'+enc(sh.query||'')+'">':'')+
   '<div class="mx-scroll"><div class="mx-options">'+grid+'</div><p class="mx-empty" hidden>Nenhuma opção encontrada.</p></div>';
 const status=['','Novo pedido','Em preparo','Pronto para retirada'];
 const review='<div class="mx-scroll mx-review"><h3>'+(screen?status[screen]:'Confira sua montagem')+'</h3>'+(screen?'<p>Simulação da cozinha · Pedido #042</p>':'')+sum+
   (!screen?'<label>Observação para a cozinha<textarea maxlength="200" placeholder="Ex.: sem cebola na metade de calabresa">'+enc(sh.obs)+'</textarea></label>':'<p><b>'+sh.qtd+' × '+name+' · '+total+'</b></p><p role="status">No celular do cliente · '+['','Pedido enviado','Preparando seu pedido','Pode retirar seu pedido'][screen]+'</p>')+'</div>';
 const actions=screen?btn('advance',['','Aceitar na cozinha','Marcar como pronto','Montar de novo'][screen],'mx-main'):sh.review?
   btn('back','Editar','mx-back')+btn('send',(demo?'Simular pedido':'Adicionar à sacola')+' <b>'+total+'</b>','mx-main'):
   (next!==undefined?btn('next','Avançar','mx-back'):'')+btn('review',(calc.falta?'Falta escolher':'Conferir')+' <b>'+total+'</b>','mx-main');
 const model=!demo&&typeof window.Mypeddi3DButton==='function'&&window.Mypeddi3DButton(p);
 return '<div class="mx-view" role="dialog" aria-label="Montador visual" aria-modal="true"><div class="mx-top">'+
   (demo?'<a class="mx-logo" href="/#planos">Mypeddi <em>Max</em></a><span>DEMONSTRAÇÃO</span>':'<span>'+enc(s.nome)+'</span>')+
   (demo?'<a class="mx-close" href="/#planos" aria-label="Voltar aos planos">×</a>':btn('close','×','mx-close','aria-label="Fechar"'))+'</div>'+
   (demo?'<div class="mx-switch">'+Object.keys(titles).map(a=>btn('type',titles[a],'','data-type="'+a+'" aria-pressed="'+(k===a)+'"')).join('')+'</div>':'')+
   '<div class="mx-layout"><section class="mx-stage"><h2>'+title+'</h2><div class="mx-scene">'+art(k,rows,sh)+'</div><div class="mx-legend">'+(model?btn('model','Ver modelo em 3D','mx-3d'):'')+'<span>Imagem ilustrativa</span></div><div class="mx-chips">'+(chips||'<span>Escolha seus ingredientes</span>')+'</div></section>'+
   '<section class="mx-config">'+(sh.review?review:editor)+'<div class="mx-error" aria-live="polite"></div>'+
   (!screen?'<div class="mx-qty"><span>'+(demo?'Pedido de teste':!isOpen(s)?'Loja fechada · confira o horário':'Quantidade')+'</span>'+btn('down','−','','aria-label="Diminuir quantidade"')+'<b>'+sh.qtd+'</b>'+btn('up','+','','aria-label="Aumentar quantidade"')+'</div>':'')+
   '<div class="mx-actions">'+actions+'</div></section><aside class="mx-receipt"><small>'+(demo?'MYPEDDI MAX':'SEU PEDIDO')+'</small><h3>'+sh.qtd+' × '+name+'</h3>'+sum+'<div>Total <b>'+total+'</b></div>'+(demo?'<a href="/#planos">Conhecer os planos →</a>':'')+'</aside></div></div>';
}
function filter(box,q){
 let n=0;
 box.querySelectorAll('.mx-opt').forEach(b=>{b.hidden=!norm(b.querySelector('strong').textContent).includes(norm(q));if(!b.hidden)n++});
 const empty=box.querySelector('.mx-empty');if(empty)empty.hidden=n>0;
}
const root=()=>document.querySelector('.mx-view');
function refresh(reset=false,focus=''){
 const ctx=current(),box=root(); if(!ctx||!box)return;
 const sc=box.querySelector('.mx-scroll')?.scrollTop||0;
 box.outerHTML=html(ctx);
 ctx.sh.fly=null;ctx.sh.finish=false;
 const v=root(),sel=v.querySelector('.mx-tab[aria-pressed=true]');
 if(sel)sel.parentElement.scrollLeft=sel.offsetLeft-sel.parentElement.clientWidth/2+sel.offsetWidth/2;
 if(ctx.sh.query)filter(v,ctx.sh.query);
 const scroll=v.querySelector('.mx-scroll');if(scroll)scroll.scrollTop=reset?0:sc;
 const chips=v.querySelector('.mx-chips');chips.scrollLeft=chips.scrollWidth;
 if(focus)v.querySelector(focus)?.focus({preventScroll:true});
}
document.addEventListener('input',e=>{
 if(!e.target.closest('.mx-view'))return;
 const ctx=current();if(!ctx)return;
 if(e.target.matches('.mx-search')){ctx.sh.query=e.target.value;filter(root(),ctx.sh.query)}
 if(e.target.matches('textarea'))ctx.sh.obs=e.target.value;
});
document.addEventListener('keydown',e=>{
 if(!root()||(!demo&&UI.food3d))return;
 if(e.key==='Escape'&&!demo){e.preventDefault();root().querySelector('.mx-close').click()}
 if(e.key==='Tab'&&!demo){
   const buttons=[...root().querySelectorAll('input,textarea,button,a')].filter(b=>b.getClientRects().length);
   if(!root().contains(document.activeElement)||document.activeElement===(e.shiftKey?buttons.at(0):buttons.at(-1))){e.preventDefault();(e.shiftKey?buttons.at(-1):buttons[0])?.focus()}
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('.mx-view [data-mx]');if(!b)return;
 const ctx=current();if(!ctx)return;
 e.preventDefault();e.stopPropagation();
 const {sh,p,s}=ctx, m=s.mt[p.mt], d=b.dataset, a=d.mx, i=sh.step, j=+d.x, E=m.etapas[i], arr=sh.mt[i], mx=+E.max||1;
 const calc=mpCalc(s,p,sh.mt);
 function message(t){root().querySelector('.mx-error').textContent=t}
 function go(t){sh.query='';sh.step=t;sh.review=false;refresh(true,'.mx-tab[aria-pressed=true]')}
 if(a==='close'&&!demo){ACT.closesheet({});render();return}
 if(a==='model'&&!demo){ACT.food3dopen({});render();return}
 if(a==='type'&&demo){sample(d.type);history.replaceState(null,'','?tipo='+d.type);refresh(true);return}
 if(a==='tab'){go(j);return}
 if(a==='pick'){
   const at=arr.indexOf(j);
   if(at>=0&&!(p.mt==='sushi'&&E.repeat))arr.splice(at,1);
   else{
     if(mx===1)arr.length=0;
     if(arr.length>=mx){message('Limite de '+mx+'. Retire uma opção pelo × para trocar.');return}
     sh.fly=i+'-'+arr.length;arr.push(j);
   }
   refresh(false,'[data-mx="pick"][data-x="'+j+'"]');return;
 }
 if(a==='remove'){
   if(sh.sent)return;
   sh.mt[+d.i].splice(j,1);go(+d.i);return;
 }
 if(a==='up')sh.qtd=Math.min(99,sh.qtd+1);
 if(a==='down')sh.qtd=Math.max(1,sh.qtd-1);
 if(a==='next'){
   if(arr.length<E.min){message('Escolha pelo menos '+E.min+' nesta etapa.');return}
   go(i<m.etapas.length-1?i+1:calc.falta?.i||0);return;
 }
 if(a==='review'){
   if(calc.falta){go(calc.falta.i);message(calc.falta.t);return}
   sh.review=true;sh.finish=true;sh.query='';
 }
 if(a==='back')sh.review=false;
 if(a==='send'){
   if(calc.falta||sh.sent)return;
   if(!demo){ACT.mtadd({});render();return}
   sh.sent=1;
 }
 if(a==='advance'&&demo){if(sh.sent===3)sample(p.mt);else sh.sent++}
 refresh(a!=='up'&&a!=='down');
},true);
if(demo){
 const q=new URLSearchParams(location.search).get('tipo');
 sample(supported(q)?q:'burger');
 document.getElementById('mx-demo').innerHTML=html(test);
 refresh(true);
}else if(typeof sheetHTML==='function'){
 const prior=sheetHTML;
 sheetHTML=function(){const ctx=current();return ctx?html(ctx):prior.apply(this,arguments)};
}
})();
