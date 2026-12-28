const $=id=>document.getElementById(id), icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const params=new URLSearchParams(location.search)
let shop=null;try{shop=(parent.location.origin===location.origin?parent:window).MypeddiMenuCart?.getBuilderConfig?.('pizza')}catch{}
/* Preços e opções desligadas vêm da loja (Mypeddi). Sem loja, valem os preços de exemplo. */
const offOpt={size:new Set(),crust:new Set(),sauce:new Set()}
if(shop?.prices){
 const P=shop.prices,cents=v=>Math.max(0,Number(v)||0)/100
 sizes.forEach((z,i)=>{const v=P['size:size:'+i];if(v){z[3]=cents(v.price);if(!v.enabled)offOpt.size.add(i)}})
 for(const [k,list] of [['crust',styles],['sauce',sauces]])list.forEach((z,i)=>{const v=P[k+':'+k+':'+i];if(v){z[1]=cents(v.price);if(!v.enabled)offOpt[k].add(i)}})
 foods.forEach(f=>{const q=[0,1,2,3].map(n=>P['q'+n+':topping:'+f.id]).filter(Boolean);if(q.length){f.cost=q.reduce((t,v)=>t+cents(v.price),0)*4/q.length;f.off=q.every(v=>!v.enabled)}})
}
const byId=id=>foods[id].key||'topping:'+id;
for(const op of shop?.stages?.[3]?.ops||[]){
 if(!/^[bx]:[0-9]+$/.test(op.r))continue;
 const q=[0,1,2,3].map(i=>shop.prices['q'+i+':'+op.r]);
 if(!q.some(x=>x?.enabled))continue;
 const id=foods.length,el=document.createElement('i');
 el.style.cssText=studioArt('pizza',op);
 const art=el.style.backgroundImage+' '+(el.style.backgroundPosition||'center')+'/'+(el.style.backgroundSize||'contain')+' no-repeat';
 const name=String(op.n).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 foods.push({id,name,key:op.r,cost:q.reduce((a,x)=>a+(x?.price||0),0)/100,raw:art});
 widths.push(14);raw.push(art);(categories['Da loja']??=[]).push(id);
}
const allowed=(i,mask)=>!shop||[0,1,2,3].every(q=>!(mask&(1<<q))||shop.prices['q'+q+':'+byId(i)]?.enabled);
const portionPrice=(i,mask)=>!shop?foods[i].cost*count(mask)/4:[0,1,2,3].reduce((a,q)=>a+(mask&(1<<q)?shop.prices['q'+q+':'+byId(i)]?.price||0:0),0)/100;
const firstOn=(k,n)=>{for(let i=0;i<n;i++)if(!offOpt[k].has(i))return i;return 0}
const fixRecipe=r=>{for(const [k,n] of [['size',sizes.length],['crust',styles.length],['sauce',sauces.length]])if(offOpt[k].has(r[k]))r[k]=firstOn(k,n);for(const id of Object.keys(r.items))if(foods[id]?.off)delete r.items[id];return r}
function displayedPrice(r){
 if(shop){try{const v=parent.MypeddiMenuCart.quoteBuiltItem({version:1,kind:'pizza',options:{size:r.size,crust:r.crust,sauce:r.sauce,placements:Object.entries(r.items).map(([id,mask])=>({id:byId(id),mask}))}});if(v!==null)return v/100}catch{}}
 return price(r);
}

$('brand').textContent=(params.get('loja')||'Brasa Pizza').slice(0,30)
let recipe=fixRecipe(initial()),zone=15,tab='Da casa',historyStack=[],stage='mix',theme=Number(params.get('estilo'))||0
if(!themes[theme])theme=0
if(params.get('inicio')==='massa'){recipe.items={};recipe.sauce=1;tab='Base';fixRecipe(recipe)}
function pressed(on){return ' aria-pressed="'+!!on+'"'}
let toastTimer,coverTimer
function status(s,ms=1450){
 clearTimeout(toastTimer);$('status').textContent=s;$('status').classList.toggle('show',!!s)
 if(ms)toastTimer=setTimeout(()=>$('status').classList.remove('show'),ms)
}
function changeTheme(i){
 theme=i;document.body.dataset.theme=i
 clearTimeout(coverTimer)
 $('cover').className='lid closed instant'
 const url=new URL(location.href);url.searchParams.set('estilo',i);history.replaceState(null,'',url)
 coverTimer=setTimeout(()=>$('cover').className='lid',reduced?0:900)
}
const pan=i=>i<36?'--pos:'+coords(i,6):'background:'+raw[i]+',linear-gradient(#fff9eb,#eddfcb)'
function renderTabs(){
 $('tabs').innerHTML=Object.keys(categories).map(k=>'<button data-tab="'+k+'"'+pressed(k===tab)+'>'+k+'</button>').join('')
 $('zones').hidden=tab==='Base'
 $('zones').innerHTML=zones.map(m=>'<button data-zone="'+m+'" aria-label="'+portions[m]+'" title="'+portions[m]+'"'+pressed(zone===m)+'><i style="--paint:'+area(m,'currentColor')+'"></i>'+(m===zone?(count(m)===1?'¼':portions[m]):'')+'</button>').join('')
}
function baseArt(key,i){
 if(key==='crust')return i===0?art('forno',2,2):art('bases',3,5+i)
 return i===1?art('forno',2,2):art('bases',3,i===0?5:i-2)
}
function bins(){
 const bins=$('bins');bins.className=tab==='Base'?'base':''
 if(tab==='Base'){
 bins.innerHTML=[['crust','Massa e borda',styles],['sauce','Molho',sauces]].map(([k,title,opts])=>'<h3>'+title+'</h3>'+opts.map(([name,v],i)=>offOpt[k].has(i)?'':'<button data-base="'+k+'" data-choice="'+i+'"'+pressed(recipe[k]===i)+'><i style="background:'+baseArt(k,i)+'"></i><span>'+name+'<small class="details">'+(v?'+ '+money(v):'Incluso')+'</small></span>'+(recipe[k]===i?icon('tick'):'')+'</button>').join('')).join('');return
 }
 bins.innerHTML=categories[tab].filter(i=>!foods[i].off&&allowed(i,zone)).map(i=>{
 let f=foods[i],mask=recipe.items[i]||0,on=(mask&zone)===zone,portion=on?zone:zone&~mask
 return '<button data-food="'+i+'" class="bin '+(on?'chosen':'')+'"'+pressed(on)+'><i class="pan" style="'+pan(i)+'">'+(mask?'<span class="badge">'+(on?icon('tick'):'<i class="smallZone" style="--paint:'+area(mask,'currentColor')+'"></i>')+'</span>':'')+'</i><b>'+f.name+'</b><small>'+(on?'−':'+')+' '+money(portionPrice(i,portion)).replace(',00','')+'</small></button>'
 }).join('')
}
function receipt(r){
 return '<div class="details">'+sizes[r.size][1]+' cm · '+sizes[r.size][2]+' fatias</div><div class="receiptBody">'+lines(r).map(([name,v,m,i])=>'<div class="row">'+(m?'<i class="smallZone" style="--paint:'+area(m,'currentColor')+'"></i>':'')+'<span>'+name+(m&&m!==15?'<small>'+portions[m]+'</small>':'')+'</span><b>'+(v?money(v):'Incluso')+'</b>'+(m&&stage==='mix'?'<button data-remove="'+i+'" aria-label="Remover '+name+'">'+icon('close')+'</button>':'')+'</div>').join('')+'</div>'
}
function display(){
 const busy=stage==='heat'||stage==='pack',sel=Object.keys(recipe.items).length
 document.body.classList.toggle('finished',stage!=='mix')
 $('undoBtn').disabled=!historyStack.length
 $('reset').disabled=!sel&&recipe.sauce===1&&!recipe.crust
 $('sizes').innerHTML=sizes.map(([s,d],i)=>offOpt.size.has(i)?'':'<button data-size="'+i+'" title="'+d+' cm" aria-label="'+s+', '+d+' centímetros"'+pressed(recipe.size===i)+'>'+s+'</button>').join('')
 renderTabs();bins()
 $('receipt').innerHTML='<div class="headline"><h2>Sua receita</h2></div>'+receipt(recipe)
 $('cost').textContent=money(displayedPrice(recipe))
 $('action').disabled=busy||(!sel&&recipe.sauce===1)
 $('action').innerHTML=icon(stage==='done'||stage==='pack'?'sack':'fire')+({mix:'Levar ao forno',heat:'Assando…',done:window.MypeddiBuilderCheckout.connected()?'Adicionar à sacola':'Fechar caixa de demonstração',pack:'Embalando…'})[stage]
 $('ready').innerHTML=icon(stage==='done'?'tick':'fire')+'<h2>'+({heat:'No forno a lenha',done:'Pizza pronta!',pack:'Fechando a caixa'}[stage]||'')+'</h2>'+(stage==='done'?'<div class="summary"><b>'+sizes[recipe.size][1]+' cm · '+styles[recipe.crust][0]+'</b><p>'+lines(recipe).slice(1).map(([name,v,m])=>name+(m&&m!==15?' ('+portions[m]+')':'')).join(' · ')+'</p></div><button class="edit" data-edit>Voltar à montagem</button>':'')
 $('total').disabled=busy
}
function dot(i,x,y,w,angle,key,source){
 let el=$('bit'+key),f=foods[i]
 if(!el){
  el=document.createElement('div');el.id='bit'+key;el.className='bit'+(i===0?' melt':'')
  el.innerHTML='<span style="background:'+f.raw+'"></span>'+(f.cooked?'<span style="background:'+f.cooked+'"></span>':'')
  $('food').append(el)
 }
 const scale=i===3?1.08:1
 Object.assign(el.style,{left:x-w*scale/2+'%',top:y-w*scale/2+'%',width:w*scale+'%',transform:'rotate('+angle+'deg)',zIndex:i===0?1:[3,26,38].includes(i)?7:[4,8,27,24].includes(i)?6:widths[i]<14?5:3})
 if(source&&!reduced){
  const a=el.getBoundingClientRect(),factor=[.78,.9,1][recipe.size]*(recipe.crust>=2?.89:1),dx=(source.x-a.x-a.width/2)/factor,dy=(source.y-a.y-a.height/2)/factor
  el.animate([{translate:dx+'px '+dy+'px',scale:i===0?.22:.75,opacity:0},{opacity:1,offset:.15},{translate:dx*.44+'px '+(dy*.42-42)+'px',scale:i===0?.67:1.34,offset:.48},{translate:'0 0',scale:1}],{duration:490,delay:source.delay++*21,fill:'backwards',easing:'cubic-bezier(.22,.66,.35,1)'})
 }
 return el
}
function arrange(added=-1,from=null,parts=15){
 const r=recipe,keep=new Set(),src=from?{...from,delay:0}:null
 $('pizza').style.scale=[.78,.9,1][r.size]
 $('raw').style.background=baseArt('crust',r.crust)
 $('pizza').classList.toggle('stuffed',r.crust>=2)
 const sauce=$('sauce')
 sauce.style.background=baseArt('sauce',r.sauce)
 sauce.style.opacity=r.sauce===1?0:1
 const cheese=r.items[0]||0
 if(cheese){
  const el=dot(0,50,50,78,0,0,added===0?src:null)
  el.style.maskImage=area(cheese,'black');keep.add(el)
 }
 // Each quarter owns its pieces. Share large positions among toppings instead of stacking identical rings.
 for(let q=0;q<4;q++){
  const ids=Object.keys(r.items).map(Number).filter(i=>i&&r.items[i]&(1<<q))
  const groups=[ids.filter(i=>widths[i]>=14&&![3,4,24,26].includes(i)),ids.filter(i=>[3,4,24,26].includes(i)),ids.filter(i=>widths[i]<14)]
  groups.forEach((group,g)=>{
   if(!group.length)return
   const n=Math.max(group.length,group.length===1&&group[0]===3?(q%2===0?1:2):g===0?(group.length===1&&widths[group[0]]>20?2:4):g===1?group.length===1?2:4:group.length===1?5:8)
   for(let j=0;j<n;j++){
    let i=group[(j+q)%group.length],s=widths[i]
    const inner=j>=Math.ceil(n*.68),num=inner?Math.floor(n*.32):Math.ceil(n*.68)
    const radius=(inner?(g===2?11:14):g===1?(j===0?24:18):g===2?31:29)+Math.sin(i*2.7+q+3*j)*1.8
    const w=Math.min(s,group.length>3?12:group.length>1?16.5:22,2*(40-radius))*(.96+.045*Math.sin(5*i+j+q))
    const min=Math.asin(Math.min(.699,w*.48/radius))
    const step=num<=1?.5:((j%Math.ceil(n*.68))/(num-1))
    const skew=.065*Math.sin(i*13+j*8+q*2)
    let a=q*Math.PI/2+min+(Math.PI/2-2*min)*(num===1?.5+.15*Math.sin(i+q):Math.max(.02,Math.min(.98,step*.94+.03+skew)))
    if(r.items[i]===15){
     if(g===0&&group.length===1)a=q*Math.PI/2+(inner?.48:Math.PI*(j+.17)/(2*num))+skew
     if(g===1)a=q*Math.PI/2+(n===1?.39:j===0?.18:1.07)+skew*2
     if(g===2)a+=.31+skew
    }
    const x=50+Math.sin(a)*radius,y=50-Math.cos(a)*radius
    keep.add(dot(i,x,y,w,(j*131+q*73+i*19)%360,i+'-'+q+'-'+j,i===added&&(parts&(1<<q))?src:null))
   }
  })
 }
 for(const el of [...$('food').children])if(!keep.has(el))el.remove()
 $('baked').style.background=art('bases',3,3)
 $('glaze').style.background=art('bases',3,4)
 $('glaze').style.maskImage=area(cheese,'black')
}
function update(mutator,i,from,parts){
 if(stage!=='mix')return
 historyStack.push(structuredClone(recipe));if(historyStack.length>80)historyStack.shift()
 mutator();arrange(i,from,parts);display()
}
function toggle(i,from,addOnly=false){
 const old=recipe.items[i]||0,off=(old&zone)===zone,next=off?old&~zone:old|zone
 if(off&&addOnly)return
 if(!off&&(foods[i]?.off||!allowed(i,zone))){status('Indisponível nesta loja',1600);return}
 update(()=>{if(next)recipe.items[i]=next;else delete recipe.items[i]},off?-1:i,from,zone&~old)
 status((off?'Removido · ':'')+foods[i].name+' · '+portions[zone],1100)
}
function popup(title,html){
 $('popTitle').textContent=title;$('inside').innerHTML=html
 if(!$('popup').open)$('popup').showModal()
}
$('exit').onclick=()=>$('popup').close()
function showBill(){popup('Sua receita',receipt(recipe)+'<div class="row"><b>Total</b><b>'+money(displayedPrice(recipe))+'</b></div><button class="cta" data-close>Voltar</button>')}
$('total').onclick=showBill
function phase(v){
 stage=v;document.body.classList.toggle('heating',v==='heat')
 if(v==='mix')document.body.classList.remove('cooked')
 status('');display()
}
$('action').onclick=()=>{
 if(stage==='mix'){
  phase('heat')
  setTimeout(()=>document.body.classList.add('cooked'),reduced?0:520)
  setTimeout(()=>phase('done'),reduced?50:1950)
 }else if(stage==='done'){
  phase('pack');clearTimeout(coverTimer);$('cover').className='lid closed'
  const placements=Object.entries(recipe.items).map(([id,mask])=>({id:byId(id),mask}));
  const items=[{id:'crust:'+recipe.crust,name:styles[recipe.crust][0],quantity:1},{id:'sauce:'+recipe.sauce,name:sauces[recipe.sauce][0],quantity:1},...placements.map(p=>({id:p.id,name:foods.find(x=>byId(x.id)===p.id).name,quantity:1}))];
  const payload={version:1,kind:'pizza',items,summary:sizes[recipe.size][1]+' cm · '+lines(recipe).map(([name,,mask])=>name+(mask&&mask!==15?' ('+portions[mask]+')':'')).join(' · '),displayTotal:Math.round(price(recipe)*100),options:{size:recipe.size,crust:recipe.crust,sauce:recipe.sauce,placements}};
  setTimeout(async()=>{
   const result=await window.MypeddiBuilderCheckout.submit(payload);
   if(result.ok){recipe=initial();recipe.items={};fixRecipe(recipe);zone=15;tab='Da casa';historyStack=[];phase('mix');arrange();$('cover').className='lid';status('Pizza adicionada à sacola do cardápio.',2800);}
   else{phase('done');$('cover').className='lid';status(result.message,4200);}
  },reduced?40:990);
 }
}
$('popup').onclose=()=>{if(stage==='mix')$('cover').className='lid'}
$('reset').onclick=()=>{update(()=>{recipe.items={};recipe.sauce=1;recipe.crust=0;fixRecipe(recipe);tab='Base';zone=15});$('bins').scrollTop=0;status('Escolha a massa e o molho')}
$('undoBtn').onclick=()=>{if(historyStack.length){recipe=historyStack.pop();arrange();display();status('Alteração desfeita')}}
function origin(b){const a=b.getBoundingClientRect();return {x:a.x+a.width/2,y:a.y+a.height/2}}
let guideTimer
function hintArea(){
 clearTimeout(guideTimer);$('guide').style.background=area(zone,'#ffbd43a3');$('guide').style.opacity=1
 guideTimer=setTimeout(()=>$('guide').style.opacity=0,540)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 const d=b.dataset
 if('close' in d)$('popup').close()
 if('look' in d){$('popup').close();changeTheme(+d.look)}
 if('edit' in d){phase('mix');arrange()}
 if(stage!=='mix')return
 if('tab' in d){tab=d.tab;renderTabs();bins();$('bins').scrollTop=0;$('tabs').querySelector('[aria-pressed=true]').scrollIntoView({inline:'center',block:'nearest'})}
 if('zone' in d){zone=+d.zone;renderTabs();bins();hintArea();status(portions[zone],750)}
 if('size' in d){update(()=>recipe.size=+d.size);const [,cm,n]=sizes[recipe.size];status(cm+' cm · '+n+' fatias')}
 if('base' in d){
  update(()=>recipe[d.base]=+d.choice)
  if(d.base==='sauce'&&!reduced)$('sauce').animate(Array.from({length:28},(_,i)=>({clipPath:'circle('+i*1.9+'%)',rotate:(i*11-297)+'deg'})),{duration:550})
  status((d.base==='crust'?styles:sauces)[+d.choice][0])
 }
 if('food' in d&&!ignoreClick)toggle(+d.food,origin(b.querySelector('.pan')))
 if('remove' in d){update(()=>delete recipe.items[d.remove]);if($('popup').open)showBill()}
})
let drag=null,ignoreClick=false
$('bins').onpointerdown=e=>{
 const b=e.target.closest('[data-food]');if(!b||e.button!==0)return
 drag={x:e.clientX,y:e.clientY,id:+b.dataset.food,active:false,button:b}
 ignoreClick=false
}
window.addEventListener('pointermove',e=>{
 if(!drag)return
 if(!drag.button.isConnected){release(e);return}
 if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
  drag.active=true;drag.button.setPointerCapture(e.pointerId)
  $('grab').style.display='block';$('grab').style.background=foods[drag.id].raw
 }
 if(!drag.active)return
 $('grab').style.transform='translate('+(e.clientX-37)+'px,'+(e.clientY-37)+'px)'
 const a=$('box').getBoundingClientRect()
 drag.over=e.clientX>a.x&&e.clientX<a.right&&e.clientY>a.y&&e.clientY<a.bottom
 $('box').classList.toggle('target',drag.over)
})
function release(e){
 if(!drag)return
 if(drag.active){
  ignoreClick=true
  if(e.type==='pointerup'&&drag.over)toggle(drag.id,{x:e.clientX,y:e.clientY},true)
  $('grab').style.display='none';$('box').classList.remove('target')
  setTimeout(()=>ignoreClick=false,120)
 }
 drag=null
}
for(const ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,release)
display();arrange();changeTheme(theme)

