(()=>{
'use strict';
const query=new URLSearchParams(location.search),k=query.get('tipo')||'burger',burger=k==='burger',pizza=k==='pizza',sushi=k==='sushi';
const $=id=>document.getElementById(id),cash=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),safe=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const api=parent!==window&&parent.MypeddiMenuCart, config=api&&api.getBuilderConfig(k);
if(sushi&&!config||![burger,pizza,sushi].some(Boolean)||query.has('embedded')&&!config){$('msg').textContent='Reabra o montador pelo cardápio da loja.';return}
const full=config?.stages||MP_SCENE_PRESETS[k],stages=pizza?full.slice(0,4):full, cap=config?.capacity||8,mode=config?.mode||'combo';
if(!config)for(const stage of full)for(const o of stage.ops)if(o.off&&o.r.startsWith('b:')){o.off=false;o.p=pizza?100:stage.id==='bread'?800:300}
const style=config?.style||{},theme=config?.theme||0,colors=(burger?['#183ae9','#922625','#edaa3e','#1c1b20']:pizza?['#bc3521','#13634e','#2f2633','#84983d']:['#12213b','#783e20','#346a47','#e6e2db','#23222b','#faf8ef','#ffc3d5','#422b90']);
const bg=style.surface||colors[theme]||colors[0],ac=style.accent||'#ffda41';
function contrast(c){const rgb=c.match(/[a-f0-9]{2}/gi).map(v=>Math.pow(parseInt(v,16)/255,2.2));return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.18?'#10192b':'#fff'}
for(let [key,v] of Object.entries({bg,ac,ink:contrast(bg),text:contrast(ac),radius:style.shape==='square'?'9px':'30px',font:style.font==='serif'?'Georgia':style.font==='rounded'?'"Trebuchet MS"':'Arial'}))document.body.style.setProperty('--'+key,v)
$('brand').textContent=config?config.brand:'Mypeddi · Demonstração';
$('title').textContent=burger?'Monte seu lanche':pizza?'Monte sua pizza':'Monte seu combinado';
let step=0,mask=15,sel,parts,tops,last,history=[];
const opts=i=>stages[i].ops.filter(o=>!o.off),get=(i,id)=>stages[i].ops.find(o=>o.r===id);
const art=(o,part)=>'<i aria-hidden="true" style="'+studioArt(k,o,part)+'"></i>';
function reset(){
 step=0;mask=15;parts={};tops=[];last=null;history=[];
 sel=stages.map((e,i)=>e.max===1&&e.min&&opts(i)[0]?[opts(i)[0].r]:[]);
 draw();
}
function payload(){
 if(burger)return {version:1,kind:k,items:sel.flat().map(id=>({id,quantity:1}))};
 const code=i=>Number(sel[i][0]?.split(':')[1]);
 return {version:1,kind:k,options:pizza?{size:code(0),crust:code(1),sauce:code(2),placements:Object.entries(parts).map(([id,mask])=>({id,mask}))}:{size:[4,8,12,16,20,24].find(n=>n>=sel[0].length)||cap,pieces:sel[0],extras:sel[1],temakis:sel[2],toppings:tops}};
}
function subtotal(){
 if(config)return api.quoteBuiltItem(payload());
 return sel.reduce((sum,ids,i)=>sum+ids.reduce((s,id)=>s+get(i,id).p*(pizza&&i===3?bits(parts[id]):1),0),0)
}
const bits=n=>[1,2,4,8].filter(b=>b&n).length;
const piece=(o,x,y,w,s=1,part='',animate=false)=>'<div class="piece '+(animate?'fall':'')+'" style="top:'+y+'%;left:'+x+'%;width:'+w+'%;--s:'+s+'">'+art(o,part)+'</div>';
function preview(){
 let out='',extra=[];
 if(burger){
 const bun=get(0,sel[0][0]),stack=sel[1].map(id=>get(1,id));
 const layers=stack.map(o=>{
 const id=Number(o.r),height=[0,19,9,19,15,11,11,13,18,13,15,16,9,9,9,9,18,9,15,13][id]||(/carne|bovino|peixe|frango/i.test(o.n)?15:8);
 const profile=[1,2,3,4,5,6,7,8,9,10,11,12,18,19].includes(id);
 return {o,height,dy:({1:13,2:14,3:3,4:7,5:6,6:6,19:-3})[id]||0,stretch:profile?1:height/65};
 });
 const total=layers.reduce((a,b)=>a+b.height,0)+sel[2].length*2,scale=Math.min(.95,94/(59+total));
 let y=50+(total+55)/2;
 if(bun)out+=piece(bun,50,y-(bun.r==='0'||/^[bx]:/.test(bun.r)?24:10),94,bun.r==='0'||/^[bx]:/.test(bun.r)?1:.26,'bottom');
 y-=17;
 layers.forEach(({o,height,dy,stretch},i)=>{out+=piece(o,50,y-height/2-dy,94,stretch,'profile',i===layers.length-1&&last===o.r);y-=height});
 sel[2].forEach((id,i)=>{
 const color=['#bb2811','#f5b513','#fff2c9','#682411','#ee9524','#90a847','#ffb31b','#cb3115'][+id-36];
 if(color)out+='<div class="drizzle" style="top:'+y+'%;background:'+color+'"></div>';
 else out+=piece(get(2,id),50,y,75,.11);
 y-=2;
 });
 if(bun)out+=piece(bun,50,y-(bun.r==='0'?22:14),94,bun.r==='0'?1:.43,'top',!!last);
 extra=sel[3].map(id=>get(3,id));
 out='<div style="scale:'+scale+'">'+out+'</div>';
 }else if(pizza){
 const size=Number(sel[0][0]?.slice(-1)||0),stuffed=+sel[1][0]?.slice(-1)>=2;
 out='<div class="pizza" style="scale:'+(.8+size*.1)+'">';
 if(sel[1][0])out+=piece(get(1,sel[1][0]),50,50,100);
 out+='<div class="toppings" style="inset:'+(stuffed?'5.5%':'0')+'">';
 if(sel[2][0]&&sel[2][0]!=='sauce:1')out+=piece(get(2,sel[2][0]),50,50,79);
 const cheese=parts['topping:0'];
 if(cheese){
 const mask=[1,2,4,8].map((b,i)=>(cheese&b?'black':'transparent')+' '+90*i+'deg '+90*(i+1)+'deg').join(',');
 out+='<div style="position:absolute;inset:0;mask-image:conic-gradient('+mask+')">'+piece(get(3,'topping:0'),50,50,78,1,'',last==='topping:0')+'</div>';
 }
 for(let q=0;q<4;q++){
 const ids=Object.keys(parts).filter(id=>id!=='topping:0'&&(parts[id]&(1<<q)));
 if(!ids.length)continue;
 const n=Math.max(ids.length,ids.length===1?3:6);
 for(let j=0;j<n;j++){
 const id=ids[(j+q)%ids.length],i=id.startsWith('topping:')?Number(id.slice(8)):-1;
 const w=[78,19,23,16,21,20,14,16,8,11,13,15,12,19,16,16,14,19,12,11,17,12,17,13,20,10,21,8,16,14,16,16,7,12,12,12,16,10,6,17,17,14,14,14,12][i]||13;
 const outer=Math.ceil(n*.65),inner=j>=outer,t=inner?(j-outer+.5)/(n-outer):(j+.5)/outer;
 const a=(q-1+t)*Math.PI/2,r=(inner?14:29)+1.25*Math.cos(i+q+j);
 out+=piece(get(3,id),50+Math.cos(a)*r,50+Math.sin(a)*r,Math.min(w,n>6?10:n>3?14:19),1,'',last===id);
 }
 }
 out+='</div></div>';
 }else{
 const n=Math.max(4,Math.min(cap,Math.ceil(sel[0].length/4)*4)),cols=n===4?2:n>16?6:4;
 out='<div class="tray" style="grid-template-columns:repeat('+cols+',1fr);--tray:'+({t0:'#242323',t1:'#ece7da',t2:'#845332',t3:'#bb915f',t4:'#af522c',t5:'#3f303e'}[config?.tray]||'#8c2b1f')+'">';
 for(let t=0;t<n;t++)out+='<span>'+(sel[0][t]?art(get(0,sel[0][t]))+tops.filter(v=>v.targetIndex===t).map(v=>art(get(3,v.id))).join(''):'')+'</span>';
 out+='</div>';extra=[1,2].flatMap(i=>sel[i].map(id=>get(i,id)));
 }
 $('view').innerHTML=out;$('sides').innerHTML=extra.map(o=>art(o)).join('');
 $('chosen').innerHTML=sel.map((ids,i)=>[...new Set(ids)].map(id=>'<button data-remove="'+id+'" data-stage="'+i+'">'+safe(get(i,id).n)+(pizza&&i===3?' '+bits(parts[id])+'/4':ids.filter(v=>v===id).length>1?' ×'+ids.filter(v=>v===id).length:'')+' ×</button>').join('')).join('')||'Selecione uma opção abaixo';
 $('chosen').scrollLeft=$('chosen').scrollWidth;
}
function zoneAvailable(id,m){return [0,1,2,3].every(q=>!(m&(1<<q))||full[3+q].ops.some(o=>o.r===id&&!o.off))}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function choices(){
 const term=norm($('find').value);
 const list=(pizza&&step===3?stages[3].ops.filter(o=>zoneAvailable(o.r,mask)):opts(step)).filter(o=>norm(o.n).includes(term));
 $('choices').innerHTML=list.map(o=>{
 const portion=pizza&&step===3, count=sel[step].filter(v=>v===o.r).length;
 const value=portion?[0,1,2,3].reduce((v,q)=>v+(mask&(1<<q)?full[q+3].ops.find(x=>x.r===o.r).p:0),0):o.p*(sushi&&step===0&&mode==='group'?4:1);
 return '<button data-pick="'+o.r+'" aria-pressed="'+(portion?(parts[o.r]&mask)===mask:count>0)+'">'+art(o)+'<span>'+safe(o.n)+(count&&!portion?' ×'+count:'')+'<small>'+(value?cash(value):'Incluso')+'</small></span></button>';
 }).join('')||'Sem opções disponíveis para esta seleção.';
}
function draw(){
 $('steps').innerHTML=stages.map((e,i)=>'<button data-go="'+i+'" aria-pressed="'+(i===step)+'">'+safe(pizza&&i===3?'Ingredientes':e.n)+'</button>').join('');
 const tab=$('steps').children[step];$('steps').scrollLeft=tab.offsetLeft-$('steps').offsetLeft-70;
 $('zones').innerHTML=pizza&&step===3?[15,12,3,1,2,4,8].map((m,i)=>'<button data-zone="'+m+'" aria-pressed="'+(m===mask)+'">'+['Inteira','Esquerda','Direita','¼ ↗','¼ ↘','¼ ↙','¼ ↖'][i]+'</button>').join(''):'';
 const total=subtotal();$('msg').textContent=sushi?sel[0].length+' de '+cap+' peças · '+({group:'Grupos de 4',unit:'Por unidade',combo:'Complete múltiplos de 4'}[mode]):pizza&&step===3?'Escolha a região e toque nos ingredientes.':'Toque no item selecionado acima para remover.';
 $('submit').textContent=(step===stages.length-1?'Revisar':'Próximo')+' · '+(total===null?'Confira':cash(total));$('back').textContent=step?'Voltar':'Desfazer';$('back').disabled=!step&&!history.length;
 preview();choices();last=null;
}
function go(i){step=i;$('find').value='';document.querySelector('article').scrollTop=0;draw()}
function choose(i,id,remove){
 const row=sel[i],e=stages[i],batch=sushi&&!i&&mode==='group'?4:1;
 const prior=JSON.stringify({sel,parts,tops});
 if(pizza&&i===3){
 const m=parts[id]||0,next=remove?0:(m&mask)===mask?m&~mask:m|mask;
 if(next)parts[id]=next;else delete parts[id];sel[i]=Object.keys(parts);
 }else if(remove||(!e.repeat&&row.includes(id)&&e.max>1)){
 if(e.min&&e.max===1){go(i);return}
 for(let j=0;j<batch;j++){
 const pos=row.lastIndexOf(id);if(pos<0)break;row.splice(pos,1);
 if(sushi&&i===0){tops=tops.filter(t=>t.targetIndex!==pos);tops.forEach(t=>{if(t.targetIndex>pos)t.targetIndex--});sel[3]=tops.map(t=>t.id)}
 if(sushi&&i===3)tops.splice(pos,1)
 }
 }else if(e.max===1)sel[i]=[id];
 else{
 if(row.length+batch>(sushi&&!i?cap:e.max))return $('msg').textContent='Limite atingido. Remova um item antes de adicionar.';
 if(sushi&&i===3){
 const t=sel[0].findIndex((_,j)=>tops.filter(x=>x.targetIndex===j).length<2);
 if(t<0)return $('msg').textContent='Escolha uma peça livre. São até duas coberturas por peça.';
 tops.push({targetIndex:t,id});
 }
 for(let j=0;j<batch;j++)row.push(id);
 }
 history.push(prior);last=remove?null:id;draw();
}
$('choices').onclick=e=>{let b=e.target.closest('[data-pick]');if(b)choose(step,b.dataset.pick,false)};
$('steps').onclick=e=>{if(e.target.dataset.go)go(+e.target.dataset.go)};
$('zones').onclick=e=>{if(e.target.dataset.zone){mask=+e.target.dataset.zone;draw()}};
$('chosen').onclick=e=>{const b=e.target.closest('[data-remove]');if(b)choose(+b.dataset.stage,b.dataset.remove,true)};
$('reset').onclick=()=>{$('find').value='';reset()};
$('find').oninput=choices;
$('back').onclick=()=>{if(step)go(step-1);else if(history.length){({sel,parts,tops}=JSON.parse(history.pop()));draw()}};
$('submit').onclick=()=>{
 if(step<stages.length-1)return go(step+1);
 let missing=stages.findIndex((e,i)=>sel[i].length<e.min);
 if(sushi&&(!sel[0].length&&!sel[2].length||mode==='combo'&&(!sel[0].length||sel[0].length%4)))missing=0;
 if(pizza&&!sel[3].length)missing=3;
 if(missing>=0){go(missing);$('msg').textContent='Complete esta etapa antes de continuar.';return}
 if(subtotal()==null)return $('msg').textContent='Confira as opções disponíveis nesta loja.';
 $('summary').textContent=sel.map((ids,i)=>[...new Set(ids)].map(id=>get(i,id).n+(pizza&&i===3?' · '+bits(parts[id])+'/4':' × '+ids.filter(x=>x===id).length)).join('\n')).filter(Boolean).join('\n')+'\n\nTotal '+cash(subtotal())+(config?'':'\nDemonstração sem cobrança ou envio.');
 $('buy').textContent=config?'Adicionar à sacola':'Concluir demonstração';document.querySelector('dialog').showModal();
};
$('change').onclick=()=>document.querySelector('dialog').close();
$('buy').onclick=()=>{if(!config){$('change').click();reset();return}const r=api.addBuiltItem(payload());if(!r.ok){$('change').click();$('msg').textContent=r.message}};
reset();
})();
