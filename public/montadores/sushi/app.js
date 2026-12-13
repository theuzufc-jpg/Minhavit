import './menu-cart.js';
import {items,itemMap,trayDefs,readSettings,currency} from './data.js';
const sel=(s)=>document.querySelector(s), all=(s)=>[...document.querySelectorAll(s)];
let shop=null;try{shop=(parent.location.origin===location.origin?parent:window).MypeddiMenuCart?.getBuilderConfig?.('sushi')}catch{}
const cfg=shop?{...readSettings(),brand:shop.brand,theme:shop.sushiTheme,accent:'#ffe138',logo:'',background:'',tray:shop.tray,capacity:shop.capacity,mode:shop.mode,extraPrices:{}}:readSettings(); for(const x of items)if(x.kind==='extras'&&Number.isInteger(cfg.extraPrices?.[x.id]))x.price=cfg.extraPrices[x.id];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stageNames={pecas:['01','Escolha as peças','Toque em uma peça para colocar na bandeja.'],extras:['02','Escolha os extras','Molhos e acompanhamentos vão nos compartimentos.'],final:['03','Dê seu toque final','Selecione uma peça na bandeja e aplique a cobertura.']};
const initial=()=>({size:+cfg.capacity,pcs:[],extras:[],temakis:[],tops:[],focus:null});
let state=initial(), selected='pecas', page=0, filter='', query='', history=[], serial=0, toastTimer, busy=false, pending=new Set();
const asset=(id)=>'img/'+(itemMap[id]?.asset||id)+'.webp';
const featured=['a0','a1','a2','a15','a16','a7'];
const pageOrder=(x)=>featured.includes(x.id)?featured.indexOf(x.id):-1;
const snapshot=()=>{history.push(structuredClone(state));if(history.length>80)history.shift();};
const sum=xs=>xs.reduce((total,p)=>total+itemMap[p.id].price,0);
const localTotal=()=>sum([...state.pcs,...state.extras,...state.temakis,...state.tops]);
const optionsPayload=()=>({size:cap(),salesMode:cfg.mode,tray:cfg.tray,pieces:state.pcs.map(p=>p.id),extras:state.extras.map(p=>p.id),temakis:state.temakis.map(p=>p.id),toppings:state.tops.map(p=>({id:p.id,targetIndex:state.pcs.findIndex(x=>x.n===p.to)}))});
const total=()=>{try{if(shop){const q=parent.MypeddiMenuCart.quoteBuiltItem({version:1,kind:'sushi',options:optionsPayload()});if(q!==null)return q}}catch{}return localTotal()};
if(shop)for(const item of items){const key={pecas:'pieces',extras:'extras',temaki:'temakis',final:'tops'}[item.kind]+':'+item.id, v=shop.prices?.[key];if(v){item.price=v.price;item.off=!v.enabled}}

const pieceCount=()=>state.pcs.length;
const included=()=>[...state.pcs,...state.extras,...state.temakis,...state.tops].length;
const batch=()=>cfg.mode==='group'?4:1;
const cap=()=>+state.size;
const esc=(v)=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function message(text){sel('#status').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>sel('#status').textContent='',2900);}
function setBrand(){sel('#brand').textContent=cfg.brand;sel('#receiptBrand').textContent=cfg.brand;
 document.documentElement.style.setProperty('--accent',cfg.accent);
 const w=sel('.studio');w.dataset.theme=cfg.theme;document.body.dataset.scene=cfg.theme;
 if(cfg.theme==='custom'&&cfg.background)w.style.backgroundImage='linear-gradient(#0607134f,#06071366),url("'+cfg.background+'")';
 if(cfg.logo){sel('#mark').style.backgroundImage='url("'+cfg.logo+'")';sel('#mark').textContent='';}}
function renderSizes(){const max=+cfg.capacity;const opts=[...new Set([4,8,12,16,20,24,30,36,40,48,50,60,max].filter(n=>n<=max))].filter(n=>cfg.mode!=='group'||n%4===0).sort((a,b)=>a-b);sel('#size').innerHTML=opts.map(n=>'<option value="'+n+'">'+n+' peças</option>').join('');sel('#size').value=state.size;}
function filters(){let cat=[''];if(selected==='pecas')cat.push('Niguiri','Sashimi','Especiais','Maki','Uramaki','Hot roll','Temaki');if(selected==='extras')cat.push('Molhos','Acompanhamentos');
 sel('#filter').innerHTML=cat.map(x=>'<option value="'+esc(x)+'">'+esc(x||(selected==='pecas'?'Destaques':'Todos'))+'</option>').join('');sel('#filter').value=filter;sel('#filter').disabled=cat.length===1;}
function compatible(p){return !p.off&&(p.kind===selected||(p.kind==='temaki'&&selected==='pecas'))&&(!filter||p.category===filter)&&normal(p.name).includes(normal(query));}
function normal(x){return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function renderCatalog(spin=false){
 const [num,name,desc]=stageNames[selected];sel('#stepNo').textContent='ETAPA '+num;
 sel('#stepName').textContent=name;sel('#stepDesc').textContent=selected==='pecas'&&batch()===4?'Cada clique adiciona quatro peças iguais. Temakis são avulsos.':desc;
 all('[data-step]').forEach(b=>{const yes=b.dataset.step===selected;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',yes);});
 const source=items.filter(compatible).sort((a,b)=>(pageOrder(a)<0?999:pageOrder(a))-(pageOrder(b)<0?999:pageOrder(b))), n=6, last=Math.max(0,Math.ceil(source.length/n)-1);page=Math.min(Math.max(page,0),last);
 const html=source.slice(page*n,page*n+n).map(p=>{
  const n=p.kind==='pecas'?batch():1;
  const duplicate=p.kind==='pecas'&&['a0','a1','a2'].includes(p.id);
  const pic='<img alt="" src="'+asset(p.id)+'">';
  return '<button type="button" class="food" data-item="'+p.id+'" title="'+esc(p.name)+'" aria-label="Adicionar '+esc(p.name)+'"><span class="plate '+(duplicate?'pair':'')+'">'+pic+(duplicate?pic:'')+'</span><span class="placard"><strong>'+esc(p.name)+'</strong><small>'+(n===4?'4 un. · ':'')+(p.price?currency(p.price*n):'Incluído')+'</small></span></button>';
 }).join('');
 const area=sel('#catalog');area.innerHTML=html||'<p class="empty">Nada encontrado.</p>';
 if(spin){sel('.wheel').style.setProperty('--wheel-angle',(page*36)+'deg');area.classList.remove('spin');void area.offsetWidth;area.classList.add('spin');}
 sel('#pageNo').textContent=source.length?(page+1)+' / '+(last+1):'0 opções';sel('#prev').disabled=page===0;sel('#next').disabled=page>=last;
}
function boardButton(piece){
 if(!piece)return '<span class="board-slot ghost"></span>';
 const a=itemMap[piece.id], layers=state.tops.filter(t=>t.to===piece.n);
 return '<button type="button" class="board-slot filled '+(pending.has(piece.n)?'arriving ':'')+((state.focus===piece.n&&selected==='final')?'targeted':'')+'" data-n="'+piece.n+'" title="'+esc(a.name)+'" aria-label="'+(selected==='final'&&a.kind==='pecas'?'Selecionar ':'Remover ')+esc(a.name)+'"><img alt="" src="'+asset(a.id)+'">'+layers.slice(-2).map((p,i)=>'<img class="splash" style="rotate:'+(i*16-8)+'deg" src="'+asset(p.id)+'" alt="">').join('')+'</button>';
}
const specs={r0:[4,5,52,90],t0:[10,12,80,76],t1:[10,12,80,76],t2:[19,24,62,52],t3:[7,10,86,80],t4:[8,10,84,80]};
function grid(pcs,n,l,t,w,h,cls='asset-grid',columns=null){
 if(n<1)return '';const rows=columns?Math.ceil(n/columns):n>4?2:1, cols=columns||Math.ceil(n/rows);
 return '<div class="'+cls+'" style="left:'+l+'%;top:'+t+'%;width:'+w+'%;height:'+h+'%;grid-template-columns:repeat('+cols+',minmax(0,1fr));grid-template-rows:repeat('+rows+',minmax(0,1fr))">'+Array.from({length:n},(_,i)=>boardButton(pcs[i])).join('')+'</div>';
}
function tray(id,pcs,n,extras,label,cls=''){
 let panels='';const bento=id==='r0';const d=specs[id]||specs.t0;
 if(bento){const top=Math.ceil(n/2);
  panels=grid(pcs.slice(0,top),top,4.8,12,49,31,'asset-grid',Math.max(1,top))+grid(pcs.slice(top),n-top,4.8,57,49,30,'asset-grid',Math.max(1,n-top))+grid(extras,4,58.5,12,36,76,'extra-grid',2);
 }else if(id==='t5'){const a=Math.ceil(n/2);panels=grid(pcs.slice(0,a),a,5,10,42,80)+grid(pcs.slice(a),n-a,53,10,42,80);}
 else if(id==='t2'){panels=grid(pcs,n,...d,'asset-grid',Math.min(6,Math.ceil(n/2)));}
 else{panels=grid(pcs,n,...d,'asset-grid',n>16?8:Math.ceil(n/2));}
 return '<div class="tray-slot '+cls+'"><div class="tray-film"><img alt="" class="tray-base" src="'+asset(id)+'">'+panels+'<span class="film-lid"></span></div>'+(label?'<span class="tray-label">'+esc(label)+'</span>':'')+'</div>';
}
function renderTrays(){
 const cold=state.pcs.filter(p=>!itemMap[p.id].hot), hot=state.pcs.filter(p=>itemMap[p.id].hot), mixed=cold.length>0&&hot.length>0;
 const main=mixed?cold:state.pcs, mainSlots=mixed?Math.max(cold.length,cap()-hot.length):cap(), perTray=trayDefs[cfg.tray].max;
 const bento=cfg.tray==='r0', sides=bento?state.extras.slice(4):state.extras;
 let out='';
 for(let i=0;i<mainSlots;i+=perTray){
  if(i>=Math.max(perTray,main.length) && mainSlots>perTray)break;
  const tag=mixed?'Peças frias':hot.length?'Peças quentes':'';
  out+=tray(cfg.tray,main.slice(i,i+perTray),Math.min(perTray,mainSlots-i),bento&&i===0?state.extras.slice(0,4):[],i?('Embalagem '+(1+Math.floor(i/perTray))):tag,i?'secondary':'');
 }
 if(mixed)for(let i=0;i<hot.length;i+=15)out+=tray('t0',hot.slice(i,i+15),Math.min(15,Math.max(4,hot.length-i)),[],'Quentes · embalagem separada','secondary');
 if(sides.length)out+=tray('t5',sides,sides.length,[],'Acompanhamentos','side');
 if(state.temakis.length)out+='<div class="temaki-packs"><span class="tray-label">Temaki · unidade</span>'+state.temakis.map(p=>'<div class="temaki-pack">'+boardButton(p)+'<span class="film-lid"></span></div>').join('')+'</div>';
 const tr=sel('#trays'),left=tr.scrollLeft;
 tr.innerHTML=out;const many=tr.children.length>1;
 tr.classList.toggle('many-trays',many);sel('#moreTraysHint').hidden=!many;
 if(many){tr.setAttribute('tabindex','0');tr.setAttribute('aria-label','Bandejas: deslize na horizontal para alternar.');tr.scrollLeft=left;}
 else{tr.removeAttribute('tabindex');tr.removeAttribute('aria-label');}
 sel('#trayInfo').textContent=mixed?'Quentes e frios embalados à parte':pieceCount()?pieceCount()+' '+(pieceCount()===1?'peça montada':'peças montadas'):'Escolha sua primeira peça';
 sel('#editHint').textContent=selected==='final'?'Toque numa peça para escolher o alvo':'Toque na peça da bandeja para remover';
}
function renderReceipt(){
 sel('#counter').textContent=pieceCount()+' / '+cap();
 sel('#trayCounter').textContent=pieceCount()+' / '+cap()+' peças';
 sel('#mobileCounter').textContent=pieceCount()+'/'+cap()+' peças';sel('#mobileTotal').textContent=currency(total());
 let counts={};
 for(const p of [...state.pcs,...state.extras,...state.tops,...state.temakis])counts[p.id]=(counts[p.id]||0)+1;
 sel('#receiptRows').innerHTML=Object.entries(counts).map(([id,n])=>'<div class="line"><span>'+n+'× '+esc(itemMap[id].name)+(itemMap[id].hot?' <em>quente</em>':'')+'</span><span>'+(itemMap[id].price?currency(itemMap[id].price*n):'incluído')+'</span></div>').join('')||'<p>As suas escolhas aparecem aqui.</p>';
 sel('#total').textContent=currency(total());sel('#undo').disabled=!history.length||busy;sel('#reset').disabled=!included()||busy;
 const exact=cfg.mode==='combo'&&pieceCount()!==cap();
 sel('#pack').disabled=busy||(!pieceCount()&&!state.temakis.length)||exact;
 sel('#quickUndo').disabled=sel('#undo').disabled;sel('#quickReset').disabled=sel('#reset').disabled;
 const remaining=cap()-pieceCount(),mobile=sel('#mobilePack');
 mobile.textContent=busy?'Embalando…':!sel('#pack').disabled?'Embalar meu combinado':cfg.mode==='combo'?'Escolher mais '+remaining+' '+(remaining===1?'peça':'peças'):'Escolher as peças';
 mobile.disabled=busy;
 sel('#packHelp').textContent=busy?'Embalando…':!window.MypeddiBuilderCheckout.connected()?'Prévia sem cardápio conectado.':exact?'Faltam '+(cap()-pieceCount())+' peças para fechar o combinado.':'Os extras não ocupam vagas do combinado.';
}
function paint(){renderTrays();renderReceipt();}
function moveTo(e,p,end){
 const source=e.querySelector('img'), from=source?.getBoundingClientRect();
 const target=sel('[data-n="'+end.n+'"]');
 if(!target||!from||reduced){pending.delete(end.n);target?.classList.remove('arriving');return;}
 const dest=target.getBoundingClientRect(),
 fx=from.left+from.width/2,fy=from.top+from.height/2,tx=dest.left+dest.width/2,ty=dest.top+dest.height/2;
 if(ty<0||ty>innerHeight||fy<0||fy>innerHeight){pending.delete(end.n);target.classList.remove('arriving');return;}
 const actor=document.createElement('div');actor.className='fly';const size=Math.max(22,Math.min(60,dest.width*.77,dest.height*.87));
 actor.innerHTML='<img class="pickpiece" style="width:'+size+'px;height:'+size+'px;left:'+(-size/2)+'px;top:'+(-size/2)+'px" alt="" src="'+asset(p.id)+'">'+(p.kind==='pecas'||p.kind==='temaki'?'<img class="hand" alt="" src="'+asset('h0')+'">':'');
 document.body.append(actor);
 const time=540,curve=Math.min(90,Math.abs(tx-fx)*.28+30);
 const anim=actor.animate([{transform:'translate('+(fx+17)+'px,'+(fy-28)+'px) scale(.9)',opacity:0},{transform:'translate('+fx+'px,'+fy+'px) scale(.92)',opacity:1,offset:.16},{transform:'translate('+((tx+fx)/2)+'px,'+(Math.min(fy,ty)-curve)+'px) scale(1.02)',opacity:1,offset:.52},{transform:'translate('+tx+'px,'+ty+'px) scale(1)',opacity:1,offset:.88},{transform:'translate('+tx+'px,'+ty+'px) scale(1)',opacity:0}],{duration:time+80,easing:'cubic-bezier(.32,.07,.38,1)'});
 anim.finished.catch(()=>{}).finally(()=>{actor.remove();pending.delete(end.n);sel('[data-n="'+end.n+'"]')?.classList.remove('arriving');if(p.category==='Molhos')pour(p.id,end.n);});
}
function pour(id,n){
 if(reduced)return;const t=sel('[data-n="'+n+'"]');if(!t)return;const b=t.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
 const x=b.x+b.width/2, y=b.y+b.height*.47;
 const btl=new Image();btl.src='img/bisnaga.webp';btl.alt='';btl.className='sauce-bottle';btl.style.left=x+'px';btl.style.top=(y-88)+'px';
 const ribbon=document.createElement('i');ribbon.className='sauce-ribbon';ribbon.style.left=(x-2)+'px';ribbon.style.top=(y-34)+'px';
 ribbon.style.setProperty('--sauce-color',id==='e5'?'#fa9a50':id==='e10'?'#d23e19':'#4c1d0f');
 document.body.append(btl,ribbon);setTimeout(()=>{btl.remove();ribbon.remove();},690);
}
function seasoning(id,n){
 if(reduced)return;const target=sel('[data-n="'+n+'"]');if(!target)return;const b=target.getBoundingClientRect();for(let i=0;i<6;i++){const q=document.createElement('i');q.className='spark';q.style.cssText='left:'+(b.x+b.width*.49)+'px;top:'+(b.y+b.height*.6)+'px;--dx:'+(-12+i*5)+'px;--dy:'+(-4+i%3*4)+'px;background:'+(['e7','e0'].includes(id)?'#80af32':'#dd9b56');document.body.append(q);setTimeout(()=>q.remove(),600);}}
function put(button){
 if(busy)return;const p=itemMap[button.dataset.item];if(!p)return;
 if(p.kind==='pecas'&&pieceCount()+batch()>cap()){message('Não há espaço para '+batch()+' '+(batch()===1?'peça':'peças')+'.');return;}
 if(p.kind==='extras'&&state.extras.length>=8){message('Até oito acompanhamentos por combinado.');return;}
 if(p.kind==='temaki'&&state.temakis.length>=4){message('Até quatro temakis por montagem.');return;}
 if(p.kind==='final'&&!state.pcs.length){message('Coloque uma peça na bandeja antes da cobertura.');return;}
 if(p.kind==='final'){const n=state.focus??state.pcs.at(-1).n;if(state.tops.filter(t=>t.to===n).length>=2){message('Até duas coberturas por peça.');return;}snapshot();state.tops.push({id:p.id,to:n,n:++serial});paint();seasoning(p.id,n);return;}
 snapshot();const collection=p.kind==='pecas'?state.pcs:p.kind==='temaki'?state.temakis:state.extras;
 const g=serial+1;const add=Array.from({length:p.kind==='pecas'?batch():1},()=>({id:p.id,n:++serial,g}));
 collection.push(...add);if(p.kind==='pecas')state.focus=add.at(-1).n;
 if(!reduced)pending.add(add[0].n);paint();moveTo(button,p,add[0]);
}
function remove(n){
 if(busy)return;const pc=state.pcs.find(p=>p.n===n);
 if(pc&&selected==='final'){state.focus=n;paint();message(itemMap[pc.id].name+' selecionado');return;}
 const list=[state.pcs,state.extras,state.temakis].find(xs=>xs.some(p=>p.n===n));if(!list)return;snapshot();
 const entry=list.find(p=>p.n===n);let ids=[n];if(list===state.pcs&&batch()>1){ids=list.filter(p=>p.g===entry.g).map(p=>p.n);}
 for(let i=list.length-1;i>=0;i--)if(ids.includes(list[i].n))list.splice(i,1);
 state.tops=state.tops.filter(p=>!ids.includes(p.to));if(ids.includes(state.focus))state.focus=state.pcs.at(-1)?.n??null;paint();
}
async function pack(){
 if(sel('#pack').disabled||busy)return;
 const permitted=window.MypeddiBuilderCheckout.connected();
 busy=true;pending.clear();paint();
 const counts={};for(const p of [...state.pcs,...state.extras,...state.tops,...state.temakis])counts[p.id]=(counts[p.id]||0)+1;
 const items=Object.entries(counts).map(([id,quantity])=>({id,name:itemMap[id].name,quantity}));
 const payload={version:1,kind:'sushi',items,summary:items.map(p=>p.quantity+'× '+p.name).join(' · '),displayTotal:total(),options:{size:cap(),salesMode:cfg.mode,tray:cfg.tray,pieces:state.pcs.map(p=>p.id),extras:state.extras.map(p=>p.id),temakis:state.temakis.map(p=>p.id),toppings:state.tops.map(p=>({id:p.id,targetIndex:state.pcs.findIndex(x=>x.n===p.to)}))}};
 all('.tray-film,.temaki-pack').forEach(t=>t.classList.add('packed'));const surface=sel('.tray-film');if(surface)surface.insertAdjacentHTML('beforeend','<img class="wrapped-hashi" alt="" src="'+asset('h1')+'">');
 await new Promise(resolve=>setTimeout(resolve,reduced?20:900));
 const result=await window.MypeddiBuilderCheckout.submit(payload);
 busy=false;
 if(result.ok){state=initial();history=[];renderSizes();paint();message('Combinado adicionado à sacola do cardápio.');}
 else{paint();message(result.message);if(!permitted)sel('#packHelp').textContent=result.message;}
}
all('[data-step]').forEach(b=>b.addEventListener('click',()=>{if(busy)return;selected=b.dataset.step;page=0;filter='';query='';sel('#search').value='';filters();renderCatalog();renderTrays();}));
sel('#filter').addEventListener('change',e=>{filter=e.target.value;page=0;renderCatalog(true);});
sel('#search').addEventListener('input',e=>{query=e.target.value.trim();page=0;renderCatalog();});sel('#prev').onclick=()=>{page--;renderCatalog(true);};sel('#next').onclick=()=>{page++;renderCatalog(true);};
sel('#size').addEventListener('change',e=>{if(busy||+e.target.value<pieceCount()){e.target.value=state.size;if(!busy)message('Remova peças antes de diminuir a bandeja.');return;}snapshot();state.size=+e.target.value;paint();});
sel('#catalog').onclick=e=>{const b=e.target.closest('[data-item]');if(b)put(b);};
sel('#trays').onclick=e=>{const b=e.target.closest('[data-n]');if(b)remove(+b.dataset.n);};
sel('#undo').onclick=()=>{if(!history.length||busy)return;state=history.pop();renderSizes();paint();};
sel('#reset').onclick=()=>{if(busy)return;snapshot();state=initial();renderSizes();paint();message('Bandeja limpa. Você pode desfazer.');};
sel('#pack').onclick=pack;
sel('#quickUndo').onclick=()=>sel('#undo').click();sel('#quickReset').onclick=()=>sel('#reset').click();
sel('#openReceipt').onclick=()=>{sel('#receiptCopy').innerHTML='<div class="counter"><span>PEÇAS</span><strong>'+pieceCount()+' / '+cap()+'</strong></div><div class="receipt-rows">'+sel('#receiptRows').innerHTML+'</div><div class="totals"><span>Total</span><strong>'+currency(total())+'</strong></div>';sel('#receiptDialog').showModal();};
sel('#mobilePack').onclick=()=>{if(!sel('#pack').disabled){pack();return;}if(selected!=='pecas')sel('[data-step="pecas"]').click();if(compact.matches)sel('#catalog .food')?.focus({preventScroll:true});else sel('.picker').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});};
sel('#searchToggle').onclick=()=>{const node=sel('#searchBar');node.hidden=!node.hidden;sel('#searchToggle').setAttribute('aria-expanded',String(!node.hidden));if(!node.hidden)sel('#search').focus();else{sel('#search').value='';query='';page=0;renderCatalog();}};
const compact=matchMedia('(max-width:810px) and (orientation:portrait)');
function placePager(){
 const nav=sel('.pager'), filter=sel('.filter-row'), picker=sel('.picker');
 if(compact.matches)filter.append(nav);else picker.append(nav);
}
compact.addEventListener('change',placePager);
placePager();
setBrand();renderSizes();filters();renderCatalog();paint();if(window.MypeddiBuilderCheckout.connected())sel('#builderMode').textContent='MONTE SEU COMBINADO';
