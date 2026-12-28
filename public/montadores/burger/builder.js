const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
const phone=matchMedia('(max-width:950px),(max-aspect-ratio:11/10)')
const demo=()=>[0,3,1,2,7]
const shop=menuCart()?.getBuilderConfig?.('burger');
if(shop)for(const option of catalog){const role=isBread(option.id)?'bread':isSide(option.id)?'sides':isSauce(option.id)?'sauces':'fill',item=shop.prices?.[role+':'+option.id];if(item){option.price=item.price;option.off=!item.enabled}}
for(const stage of shop?.stages||[])for(const op of stage.ops){
 if(op.off||!/^([bx]):[0-9]+$/.test(op.r))continue;
 const id=catalog.length,group={sides:2,sauces:1}[stage.id]||0;
 catalog.push({id,key:op.r,kind:['core','sauce','side'][group],name:esc(String(op.n)),price:op.p,scale:.84,art:studioArt('burger',op)});
 if(stage.id==='bread')breads.push(id);
 groups[group].push(id)
}
const firstBread=()=>breads.find(i=>!catalog[i]?.off)??0
const startRecipe=r=>{r=r.filter(i=>!catalog[i]?.off);if(!r.some(isBread))r.unshift(firstBread());return r}
let brand=shop?{...getBrand(),name:shop.brand,theme:shop.theme,color:shop.color,logo:''}:getBrand(), recipe=startRecipe(location.search.includes('inicio=zero')?[0]:demo()),stackHistory=[],tab=0,mode='make'
let noticeTimer,openTimer,pourId=0,drag=null,preventTap=false
function useBrand(b){
 brand=sanitize(b);brandVars(brand)
 document.title=brand.name+' • Monte seu hambúrguer'
 document.querySelector('meta[name=theme-color]').content=brand.color
 const logo=brand.logo?'<img src="'+brand.logo+'" alt="">':icon('burger')
 const name=esc(brand.name)
 const mark='<div class="mark word">'+logo+'<b>'+name+'</b></div>'
 $('identity').innerHTML=mark;$('stamp').innerHTML=mark
 $('stamp').classList.toggle('long',brand.name.length>15)
 $('flapname').textContent='★  '+brand.name+'  ★'
 $('print').innerHTML='<div class="pattern">'+Array.from({length:36},(_,i)=>(i+Math.floor(i/6))%2?logo:'<span>'+esc(brand.name.slice(0,14)).replace(' ','<br>')+'</span>').join('')+'</div>'
}
function notify(msg,time=1100){
 clearTimeout(noticeTimer)
 $('notification').textContent=msg;$('notification').classList.toggle('show',!!msg)
 noticeTimer=setTimeout(()=>$('notification').classList.remove('show'),time)
}
function food(i,how='pic'){
 let side=isSide(i),sauce=isSauce(i)
 let label=side?'<span class="label">'+(brand.logo?'<img src="'+brand.logo+'" alt="">':icon('burger'))+'</span>':''
 return '<span class="food '+(side?'portion':sauce?'bottle':'')+'" style="'+sprite(i,how)+'">'+label+'</span>'
}
function button(i,pan=false){
 let f=catalog[i],n=qty(recipe,i),k=groups[0].indexOf(i),usePan=pan&&k>=0&&k<12
 const img=usePan?'<span class="food" style="'+art('pans',k,3,4)+'"></span>':food(i)
 return '<button class="item '+(usePan?'pans ':'')+(n?'selected':'')+'" data-i="'+i+'" aria-label="'+f.name+', '+money(f.price)+(n?', '+n+' no pedido':'')+'"><span class="itemPic">'+img+(n?'<span class="badge">'+(n>1?n+'×':icon('tick'))+'</span>':'')+'</span><b>'+f.name+' <small>'+short(f.price)+'</small></b></button>'
}
function menu(){
 const mobile=phone.matches
 $('options').dataset.tab=mobile?tab:0
 $('options').innerHTML=groups[mobile?tab:0].filter(i=>!catalog[i]?.off).map(i=>button(i,!mobile)).join('')
 $('bottles').innerHTML=[40,36,38,39].filter(i=>!catalog[i]?.off).map(i=>button(i)).join('')+'<button class="more" data-all="1">Mais 4</button>'
 $('sideList').innerHTML=[44,46,45].filter(i=>!catalog[i]?.off).map(i=>button(i)).join('')
 document.querySelectorAll('[data-tab]:is(button)').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===tab))
}
function center(el){let r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}}
function fly(el,origin,delay=0){
 if(!motion||!origin)return
 const r=center(el),x=origin.x-r.x,y=origin.y-r.y
 el.animate([{translate:x+'px '+y+'px',scale:.2,rotate:'-17deg',opacity:.2},{opacity:1,offset:.16},{translate:x*.5+'px '+(y*.5-45)+'px',scale:.68,rotate:'9deg',offset:.52},{translate:'0 0',scale:1.07,rotate:'0deg',offset:.87},{translate:'0 0',scale:1}],{duration:470,delay,fill:'backwards',easing:'cubic-bezier(.22,.66,.33,1)'})
}
function sauce(el,id,index,origin){
 const key='stripe'+(++pourId)
 const d=['M28 20 C20 19 12 27 23 28 C48 27 57 21 76 23 Q89 25 80 30 C53 40 38 36 14 45 Q6 51 17 51 C40 53 69 40 85 43 Q95 46 84 51 C64 58 33 56 17 68 Q11 75 25 73 C42 73 66 62 77 65 Q85 68 75 71 Q50 79 39 84','M50 50 C66 37 70 66 48 66 C19 64 19 28 51 27 C88 25 94 78 51 81 C3 85 1 13 54 11 C77 10 91 30 89 49'][index%2]
 const color=sauceColors[id-36]||'#efb455'
 el.innerHTML='<svg viewBox="0 0 100 100"><defs><path id="'+key+'" d="'+d+'" pathLength="1"/></defs><g stroke-dasharray="1 1"><use href="#'+key+'" stroke="#34180075" stroke-width="5.2" y=".7"/><use href="#'+key+'" stroke="'+color+'" stroke-width="5.2"/><use href="#'+key+'" stroke="#32070030" stroke-width="1.25" y="1.6"/><use href="#'+key+'" stroke="#ffffff42" stroke-width="1.6" y="-.7"/><use href="#'+key+'" stroke="#ffffff70" stroke-width=".5" y="-1.1"/></g></svg>'
 if(!origin||!motion)return
 const path=el.querySelector('path'),group=el.querySelector('g'),r=el.getBoundingClientRect(),b=document.createElement('div')
 b.className='squeeze';b.innerHTML=food(id);document.body.appendChild(b)
 const size=r.width*.84
 b.style.width=size+'px'
 const point=p=>{const v=path.getPointAtLength(path.getTotalLength()*p);return {x:r.x+v.x*r.width/100,y:r.y+v.y*r.height/100}}
 const frame=(p,rot,t,scale)=>({transform:'translate('+p.x+'px,'+p.y+'px) rotate('+rot+'deg) scale('+scale+')',offset:t})
 const frames=[frame(origin,0,0,.36)]
 for(let i=0;i<=80;i++)frames.push(frame(point(i/80),140+8*Math.sin(i/17),.2+i*.0085,.94))
 frames.push(frame(origin,0,1,.24))
 group.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:680,delay:200,fill:'backwards'})
 const animation=b.animate(frames,1000)
 animation.onfinish=()=>b.remove()
}
function draw(add=-1,origin,opening=false){
 const parts=layers(recipe),capped=mode!=='make',holder=$('stack')
 holder.replaceChildren()
 if(capped)parts.push(recipe[0])
 parts.forEach((i,k)=>{
  const last=capped&&k===parts.length-1,f=catalog[i],el=document.createElement('div')
  el.className='layer'
  const existing=parts.slice(0,k).filter(x=>x===i).length
  const size=last?.89:isSauce(i)?.88:f.scale
  const angle=last?0:[2,12,13,32].includes(i)?19+existing*31:(k*23%42)-18+existing*29
  el.style.width=size*100+'%'
  holder.append(el)
  if(isSauce(i)){sauce(el,i,k,k===add?origin:null);return}
  el.innerHTML='<div style="'+sprite(i,last?'top':'layer')+';transform:rotate('+angle+'deg)"></div>'
  if(k===add)fly(el,origin)
  if(opening&&motion)el.animate([{translate:'0 -75%',opacity:0,scale:1.23},{translate:'0 0',opacity:1,scale:1}],{duration:320,delay:600+k*113,fill:'backwards',easing:'ease-out'})
 })
 const sides=recipe.filter(isSide),slot=$('slot')
 slot.setAttribute('aria-label','Escolher porções ('+sides.length+' de 4)')
 slot.innerHTML='<span aria-hidden="true" class="liner">'+$('print').innerHTML+'</span>'+(sides.length?'<span class="sideGrid" data-count="'+sides.length+'">'+sides.map(id=>food(id)).join('')+'</span><span class="sideCount">'+sides.length+'/4</span>':'<span class="sidePrompt"><span class="add">+</span><span>Até 4 porções</span></span>')
 if(add===-2&&sides.length)fly(slot.querySelector('.sideGrid .food:last-child'),origin)

}
function summary(r,edit=false){
 return '<div class="ticket">'+[...new Set(r)].map(i=>'<div class="line">'+food(i)+'<span>'+(qty(r,i)>1?qty(r,i)+'× ':'')+catalog[i].name+'</span><strong>'+money(qty(r,i)*catalog[i].price)+'</strong>'+(edit&&!isBread(i)?'<button class="round" data-less="'+i+'" aria-label="Tirar uma porção de '+catalog[i].name+'">−</button>':'')+'</div>').join('')+'</div><div class="line total">Total<strong>'+money(menuCart()?.quoteBuiltItem?.(burgerPayload(r))??total(r))+'</strong></div>'
}
function render(add,origin,opening=false){
 const editing=mode==='make'
 document.body.classList.toggle('review',!editing)
 $('layers').lastElementChild.textContent=layers(recipe).length+(layers(recipe).length===1?' camada':' camadas')
 $('undoBtn').disabled=!stackHistory.length
 $('reset').disabled=recipe.length===1&&recipe[0]===firstBread()
 $('receipt').innerHTML=editing?'':'<div class="cap"><h2>Seu pedido</h2><button data-edit>Editar</button></div>'+summary(recipe)
 $('cta').innerHTML='<span>'+icon(editing?'burger':'bag')+(editing?'Fechar lanche':mode==='pack'?'Embalando…':'Adicionar à sacola')+'</span><strong>'+money(menuCart()?.quoteBuiltItem?.(burgerPayload(recipe))??total(recipe))+'</strong>'
 $('cta').disabled=mode==='pack'
 menu();draw(add,origin,opening)
}
function remember(){stackHistory.push([...recipe]);if(stackHistory.length>70)stackHistory.shift()}
function choose(i,origin){
 if(mode==='pack')return
 if(mode!=='make'&&!isSide(i))return
 const f=catalog[i]
 if(isBread(i)&&recipe[0]===i){all('bread');return}
 if(catalog[i]?.off){notify('Esta opção está indisponível nesta loja.',3500);return}
 if(isSide(i)&&recipe.filter(isSide).length>=4){notify('Até 4 porções por lanche. Retire uma em Camadas.',3600);return}
 if(qty(recipe,i)>=12){notify('Até 12 porções de '+f.name);return}
 remember()
 let add
 if(isBread(i)){recipe[0]=i;add=0}
 else if(isSide(i)){
  recipe.push(i);add=-2
 }else{add=layers(recipe).length;recipe.splice(add,0,i)}
 render(add,origin)
 notify(f.name+(qty(recipe,i)?qty(recipe,i)>1?' × '+qty(recipe,i):' ✓':' removido'))
}
function show(title,html){
 $('dialogTitle').textContent=title;$('detail').innerHTML=html
 if(!$('popup').open)$('popup').showModal()
}
const closePop=()=>$('popup').close()
function all(type){
 const search=type==='search',bread=type==='bread'
 show(search?'Buscar':bread?'Escolha o pão':type===1?'Molhos':'Porções',(search?'<input id="query" type="search" placeholder="Ex. bacon, alho ou fritas" aria-label="Buscar no cardápio">':'')+'<div id="results" class="results"></div>')
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 function filter(){
  let ids=search?groups.flat().filter(i=>norm(catalog[i].name).includes(norm($('query').value.trim()))):bread?breads:groups[type]
  ids=ids.filter(i=>!catalog[i]?.off)
  $('results').innerHTML=ids.map(i=>button(i)).join('')||'<span>Nenhum resultado.</span>'
 }
 if(search){$('query').oninput=filter;$('query').focus()}
 filter()
}
function list(){
 show('Seu lanche','<p class="hint">Toque de novo no ingrediente para repetir. Retire uma camada com o botão de menos.</p>'+summary(recipe,true)+'<button class="secondary" data-bread>Trocar pão</button><button class="primary" data-close>Continuar montando</button>')
}
function menuCart(){
 if(typeof window.MypeddiMenuCart?.addBuiltItem==='function')return window.MypeddiMenuCart
 try{if(parent!==window&&parent.location.origin===location.origin&&typeof parent.MypeddiMenuCart?.addBuiltItem==='function')return parent.MypeddiMenuCart}catch{}
 return null
}
function burgerPayload(r){
 const items=[...new Set(r)].map(id=>({id:catalog[id].key??id,name:catalog[id].name,quantity:qty(r,id)}))
 return {version:1,kind:'burger',items,summary:items.map(x=>x.quantity+'× '+x.name).join(', '),displayTotal:total(r)}
}
$('exit').onclick=closePop
$('layers').onclick=list
$('slot').onclick=()=>all(2)
$('find').onclick=$('mobileSearch').onclick=()=>all('search')
$('reset').onclick=()=>{remember();recipe=[firstBread()];tab=0;render();$('options').scrollTop=0;notify('Escolha o recheio')}
$('undoBtn').onclick=()=>{if(stackHistory.length){recipe=stackHistory.pop();render();notify('Alteração desfeita')}}
$('cta').onclick=async()=>{
 if(mode==='make'){
  if(!valid(recipe)){notify('Escolha um recheio para o lanche');tab=0;menu();return}
  mode='review';notify('');render(layers(recipe).length,{x:innerWidth*.5,y:-40});$('receipt').scrollTop=0
 }else if(mode==='review'){
  const host=menuCart();if(!host){notify('A sacola fica no cardápio oficial. Abra o montador por lá.',4500);return}
  const payload=burgerPayload(recipe)
  mode='pack';render();clearTimeout(openTimer);$('lid').classList.add('sealed')
  try{
   if(motion)await new Promise(resolve=>setTimeout(resolve,520))
   const result=await host.addBuiltItem(payload)
   if(result?.ok!==true)throw Error(result?.message||'Não deu pra adicionar ao cardápio. Tente novamente.')
   mode='make';recipe=[firstBread()];tab=0;stackHistory=[];render();$('options').scrollTop=0;$('lid').classList.remove('sealed');notify('Adicionado à sacola do cardápio.',3500)
  }catch(e){mode='review';render();$('lid').classList.remove('sealed');notify(e?.message||'Não deu pra adicionar ao cardápio.',4500)}
 }
}

$('popup').onclose=()=>{if(mode==='make')$('lid').classList.remove('sealed')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||mode==='pack')return
 const d=b.dataset
 if('close' in d)closePop()
 if('edit' in d){mode='make';render()}
 if('tab' in d){tab=+d.tab;menu();$('options').scrollTop=0}
 if('bread' in d)all('bread')
 if('all' in d)all(+d.all)
 if('less' in d){
  const k=recipe.lastIndexOf(+d.less)
  if(k>0){remember();recipe.splice(k,1);render();list()}
 }
 if('i' in d&&!preventTap){
  const p=center(b.querySelector('.itemPic'))
  if($('popup').open)closePop()
  choose(+d.i,p)
 }
})
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-i]')
 if(!b||e.button!==0||$('popup').open||mode==='pack')return
 preventTap=false;drag={x:e.clientX,y:e.clientY,b,id:+b.dataset.i}
})
window.addEventListener('pointermove',e=>{
 if(!drag)return
 if(!drag.moving&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){
  drag.moving=true;drag.b.setPointerCapture(e.pointerId);$('float').innerHTML=food(drag.id);$('float').style.display='block'
 }
 if(!drag.moving)return
 $('float').style.transform='translate('+(e.clientX-49)+'px,'+(e.clientY-49)+'px)'
 const a=$('tray').getBoundingClientRect()
 drag.over=e.clientX>a.x&&e.clientX<a.right&&e.clientY>a.y&&e.clientY<a.bottom
 $('tray').classList.toggle('over',drag.over)
})
function release(e){
 if(drag?.moving){
  preventTap=true
  if(drag.over&&e.type==='pointerup')choose(drag.id,{x:e.clientX,y:e.clientY})
  $('float').style.display='none';$('tray').classList.remove('over')
  setTimeout(()=>preventTap=false,100)
 }
 drag=null
}
for(const k of ['pointerup','pointercancel','blur'])window.addEventListener(k,release)
phone.addEventListener('change',menu)
if(preview)window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.brand){useBrand(e.data.brand);render()}})
window.addEventListener('storage',e=>{if(e.key===configKey&&!preview){useBrand(getBrand());render()}})
useBrand(brand);render(-1,null,true)
openTimer=setTimeout(()=>$('lid').classList.remove('sealed'),motion?560:0)

