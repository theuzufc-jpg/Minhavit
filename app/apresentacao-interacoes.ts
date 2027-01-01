// @ts-nocheck
export function iniciarApresentacao(root: HTMLElement) {
'use strict';
const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
const menus={
 brasa:['Minha hamburgueria','Escolha o hambúrguer e personalize os adicionais.','/exemplo/estudio-hamburgueria'],
 pizza:['Minha pizzaria','Explore as pizzas e escolha tamanho e sabores.','/exemplo/estudio-pizzaria'],
 acai:['Meu açaí','Escolha o tamanho do açaí e monte com seus complementos.','/exemplo/estudio-acai']
};
let currentMenu='brasa';

const toggle = $('#navtoggle'), nav = $('#links');
function menuOpen(value) {
 toggle.setAttribute('aria-expanded',String(value));
 nav.classList.toggle('opened',value);
}
toggle.addEventListener('click',()=>menuOpen(!nav.classList.contains('opened')));
root.addEventListener('click',e=>{if(!toggle.contains(e.target))menuOpen(false)});
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('opened')){menuOpen(false);toggle.focus()}});
const choices=$$('[data-food]'), scenes=$$('.scene');
function showShop(i) {
 choices.forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===i));scenes[k].hidden=k!==i});
}
choices.forEach((button,i)=>button.addEventListener('click',()=>pickMenu(['brasa','pizza','acai'][i])));
function demoURL(key){return menus[key][2];}
function pickMenu(key){
 const d=menus[key];if(!d)return;
 showShop(['brasa','pizza','acai'].indexOf(key));
 const frame=$('#demo-frame');
 if(key!==currentMenu){currentMenu=key;frame.src=demoURL(key)+'?vitrine=1';}
 frame.title='Cardápio Mypeddi em demonstração: '+d[0];
 $('#demo-name').textContent=d[0];$('#demo-desc').textContent=d[1];
 $('#demo-full').href=demoURL(key);
 $(".pcBar a").href=demoURL(key);
 for(const b of $$('[data-menu]'))b.setAttribute('aria-pressed',String(b.dataset.menu===key));
}
for(const b of $$('[data-menu]'))b.addEventListener('click',()=>pickMenu(b.dataset.menu));
for(const b of $$('[data-select-menu]'))b.addEventListener('click',()=>pickMenu(b.dataset.selectMenu));
pickMenu('brasa');
const inPed=$('#calc-pedidos'), inTicket=$('#calc-ticket'), inputTaxa=$('#calc-taxa');
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const reais=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=cents=>reais.format(cents/100);

// Amostra do montador do Max. Não cria uma sacola nem envia pedidos.
const extras=$$('[data-mx]');
const marcado=b=>b.getAttribute('aria-pressed')==='true';
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const heights=[45,33,34,29,28,23,0,0,23,26,21,28,24,24];
const step=[29,15,14.5,5.3,8.4,5.8,0,0,7,9,5.5,6,7,7];
function montar(added){
 const selected=extras.filter(marcado);
 const stack=[1,...selected.map(b=>Number(b.dataset.mx)),0];
 const height=stack.reduce((v,n)=>v+step[n],0);
 let y=50+height/2;
 $('.mp-layers').style.transform='scale('+Math.min(1,86/height)+')';
 for(const layer of $$('[data-layer]')){
  const n=Number(layer.dataset.layer);
  layer.hidden=!stack.includes(n);
  if(layer.hidden)continue;
  layer.style.top=(y-step[n]/2+(n===0?-1.8:n===1?-2.3:[3,11].includes(n)?2.5:0))+'%';
  y-=step[n];
  layer.style.height=heights[n]+'%';
  layer.style.width=([8,10,12,13].includes(n)?86:n===4?104:100)+'%';
  if(!quiet&&added!==undefined){
   const img=layer.firstChild;
   img.getAnimations().forEach(a=>a.cancel());
   if(!n)img.animate([{transform:'none'},{transform:'translateY(-48%) rotate(3deg)',offset:.34},{transform:'none'}],460);
   else if(n===added)img.animate([{transform:'translateY(-130%) scale(.6)',opacity:0},{transform:'none',opacity:1}],340);
  }
 }
 $('#mx-sum').textContent=money(selected.reduce((v,b)=>v+Number(b.dataset.cents),990));
 $('#mx-reset').disabled=!selected.length;
}
for(const b of extras){
 b.setAttribute('aria-label',b.textContent+' + '+money(Number(b.dataset.cents)));
 b.addEventListener('click',()=>{b.setAttribute('aria-pressed',String(!marcado(b)));montar(+b.dataset.mx)});
}
$('#mx-reset').onclick=()=>{extras.forEach(b=>b.setAttribute('aria-pressed','false'));montar()};
montar();

const chats=[
 ['Oi! Tem lanche sem carne?','Tem sim! O Horta leva cogumelos, alface, tomate e abacate.','Quanto custa com batata?','O Horta sai por R$ 28,90 e a batata por R$ 8. Juntos ficam R$ 36,90.','Gostei! Me manda o cardápio?','Claro! É só tocar em “Ver cardápio” aqui embaixo.'],
 [null,'Oi, Bia! Seu carrinho ficou salvo com um Duplo e uma batata. Quer continuar?','Quero! Dá pra tirar o bacon?','Sim. Abra o carrinho e desmarque o bacon no Duplo.','Pronto, consegui!','Ótimo! Agora é só conferir o endereço e finalizar.'],
 ['Meu pedido já saiu?','O pedido #42 está na chapa. Posso avisar quando sair?','Sim, por favor!','Saiu para entrega! Deve chegar entre 20h e 20h15.','Valeu!'],
 ['Preciso mudar o endereço de entrega.','Seu pedido já está em preparo. Quer falar com a equipe?','Quero, por favor.','Já passei o pedido #42 para a Ana.','Obrigada!','Oi, aqui é a Ana. Qual é o novo endereço?']
];
const tabs=$$('[data-chat]'), bubbles=$('#mp-bubbles'), pause=$('#mp-pause');
let scene=0, line=0, paused=quiet, visible=false, typing=false, clock;
function queue(ms){
 clearTimeout(clock);
 if(!paused&&visible)clock=setTimeout(advance,ms);
}
function advance(){
 if(!root.isConnected)return;
 if(line>=chats[scene].length){choose((scene+1)%tabs.length);return}
 if(line%2&&!typing&&!paused){
  typing=true;$('#mp-online').textContent='digitando…';queue(950);return;
 }
 $('#mp-online').textContent=scene===3&&line===5?'Ana · Atendimento':'Assistente virtual';
 typing=false;
 const msg=document.createElement('div');
 msg.className=line%2?'mp-reply':'mp-client';
 msg.textContent=chats[scene][line++];
 if(!scene&&line===6){const card=document.createElement('b');card.textContent='Ver cardápio';msg.append(card)}
 bubbles.append(msg);bubbles.scrollTop=bubbles.scrollHeight;
 queue(line===chats[scene].length?4200:2100);
}
function choose(i){
 scene=i;line=chats[i][0]?0:1;typing=false;
 tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 bubbles.replaceChildren();advance();
 if(paused)while(line<chats[i].length)advance();
}
tabs.forEach((b,i)=>b.onclick=()=>choose(i));
pause.textContent=paused?'Reproduzir':'Pausar';
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Reproduzir':'Pausar';if(!paused&&line===chats[scene].length)choose(scene);else queue(700)};
$('#mp-repeat').onclick=()=>{paused=false;pause.textContent='Pausar';choose(scene)};
choose(0);
new IntersectionObserver(es=>{visible=es[0].isIntersecting;queue(1200)}).observe(bubbles);

const planos=$$('[data-monthly]');
const calcular=()=>{
  const ped=Number(inPed.value), tk=Number(inTicket.value), taxa=Number(inputTaxa.value);
  const valor=ped*tk*30;
  $('#calc-pedidos-valor').textContent=String(ped);
  $('#calc-ticket-valor').textContent=brl.format(tk);
  $('#calc-taxa-valor').textContent=taxa+'%';
  $('#calc-vendas-valor').textContent=brl.format(valor);
  const selecionado=planos.find(marcado);
  const mensalidade=Number(selecionado.dataset.monthly);
  const comissao=Math.round(valor*taxa); // Valor em reais × percentual inteiro resulta em centavos.
  const economia=comissao-mensalidade;
  $('#calc-plan').textContent='Plano '+selecionado.textContent;
  $('#calc-fee').textContent=money(mensalidade)+'/mês';
  $('#commission').textContent=money(comissao);
  $('#result-caption').textContent = economia<0 ? 'Custo adicional estimado por mês' : 'Economia estimada por mês';
  $('#calc-total').textContent = money(Math.abs(economia));
  $('#annual').textContent = money(Math.abs(economia)*12)+(economia<0?' a mais':'')+' em 12 meses';
  inPed.setAttribute('aria-valuetext',ped+' pedidos por dia');
  inTicket.setAttribute('aria-valuetext',brl.format(tk));
  inputTaxa.setAttribute('aria-valuetext',taxa+'%');
};
for(const b of planos)b.addEventListener('click',()=>{
  for(const opcao of planos)opcao.setAttribute('aria-pressed',String(b===opcao));
  calcular();
});
calcular();
for(const i of [inPed,inTicket,inputTaxa])i.addEventListener('input',calcular);

// Vitrine "Veja na prática": vídeos carregam perto da tela e só tocam quando visíveis.
const rail=$('#rail'), slides=$$('.slide'), dots=$$('[data-dot]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const load=v=>{
 v.muted=true;v.playsInline=true;
 if(!v.getAttribute('src')&&v.dataset.src)v.src=v.dataset.src;
 if(!v.dataset.recover){
  v.dataset.recover='1';
  v.addEventListener('error',()=>{v.controls=true;if(!v.dataset.retried){v.dataset.retried='1';v.load()}});
 }
 if(reduce)v.controls=true;
};
const vis=new IntersectionObserver(es=>{for(const e of es){const v=e.target.querySelector('video');if(!v)continue;
  if(e.isIntersecting&&e.intersectionRatio>.55){load(v);if(!reduce)v.play().catch(()=>{v.controls=true});}else v.pause();}},{threshold:[0,.55,.9]});
slides.forEach(s=>vis.observe(s));
const near=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const v=e.target.querySelector('video');if(v){v.preload='metadata';load(v)}}},{rootMargin:'600px'});
slides.forEach(s=>near.observe(s));
const mtv=Array.from(document.querySelectorAll('.mtv-card'));mtv.forEach(c=>{vis.observe(c);near.observe(c);});
const current=()=>{const r=rail.getBoundingClientRect();let best=0,d=1e9;slides.forEach((s,i)=>{const b=s.getBoundingClientRect();const k=Math.abs(b.left+b.width/2-(r.left+r.width/2));if(k<d){d=k;best=i}});return best;};
const goTo=i=>{const s=slides[(i+slides.length)%slides.length];rail.scrollTo({left:s.offsetLeft-(rail.clientWidth-s.clientWidth)/2,behavior:reduce?'auto':'smooth'});};
const mark=()=>{const c=current();dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===c)));};
let t;rail.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(mark,80)},{passive:true});mark();
dots.forEach((d,i)=>d.addEventListener('click',()=>goTo(i)));
$('#prev').addEventListener('click',()=>goTo(current()-1));
$('#next').addEventListener('click',()=>goTo(current()+1));
rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();goTo(current()+1)}if(e.key==='ArrowLeft'){e.preventDefault();goTo(current()-1)}});
for(const a of $$('[data-go]'))a.addEventListener('click',e=>{e.preventDefault();$('#recursos').scrollIntoView({behavior:reduce?'auto':'smooth'});setTimeout(()=>goTo(Number(a.dataset.go)),reduce?0:450);});
const player=$('#player'), pv=$('#player-video');
for(const b of $$('[data-full]'))b.addEventListener('click',()=>{const s=b.closest('.slide'),v=s.querySelector('video');pv.src=v.dataset.src;pv.poster=v.poster;$('#player-title').textContent=s.querySelector('h3').textContent;player.dataset.kind=s.querySelector('.dev').classList.contains('cel')?'phone':'wide';player.showModal();pv.play().catch(()=>{});});
const closeP=()=>{pv.pause();player.close();};
$('#player-close').addEventListener('click',closeP);
player.addEventListener('click',e=>{if(e.target===player)closeP();});
player.addEventListener('close',()=>pv.pause());

// Qual é a sua operação?
const ops={
 delivery:['PARA DELIVERY',['Cardápio no link, com adicionais e observação','Taxa por bairro, pedido mínimo e frete grátis','Pix direto na sua chave, sem taxa por pedido','Aviso de status pro cliente no WhatsApp','Cupons e cartão fidelidade']],
 salao:['PARA SALÃO COM MESAS',['QR Code em cada mesa, sem baixar aplicativo','Comanda por mesa, com chamado do garçom e pedido de conta','Tela da cozinha com aviso sonoro','Comanda impressa','Caixa e relatórios do dia']],
 ambos:['PARA DELIVERY E SALÃO',['Pedidos do link e das mesas no mesmo painel','Comandas por mesa e entregas por bairro','Tela da cozinha pra todos os pedidos','Pix direto na sua chave','Relatórios com o que mais vende e os melhores horários']],
 balcao:['PARA RETIRADA NO BALCÃO',['Cliente pede pelo link e escolhe o horário','Pedido chega pronto na tela da cozinha','Aviso no WhatsApp quando o pedido fica pronto','Pix direto na sua chave','Cupons e cartão fidelidade']]
};
const opBtns=$$('[data-op]');
const pickOp=k=>{const o=ops[k];if(!o)return;opBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.op===k)));$('#quiz-kicker').textContent=o[0];$('#quiz-list').replaceChildren(...o[1].map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));};
opBtns.forEach(b=>b.addEventListener('click',()=>pickOp(b.dataset.op)));pickOp('delivery');

// Mypeddi 3D: modelos de exemplo (Sketchfab, CC BY 4.0), carregados só ao tocar.
const M3D={
 hamburguer:{src:'/models/hamburguer.glb',alt:'Hambúrguer em 3D',credit:'Modelo 3D “burger” por Myrtille (Sketchfab), licença CC BY 4.0.',orbit:'20deg 72deg auto'},
 pizza:{src:'/models/pizza.glb',alt:'Pizza em 3D',credit:'Modelo 3D “Pizza” por erebus3d (Sketchfab), licença CC BY 4.0.',orbit:'0deg 55deg auto'},
 sushi:{src:'/models/sushi.glb',alt:'Combinado de sushi em 3D',credit:'Modelo 3D “Sushi” por seirogan (Sketchfab), licença CC BY 4.0.',orbit:'-25deg 58deg auto'},
 acai:{src:'/models/acai.glb',alt:'Açaí com frutas',orbit:'10deg 47deg auto'},
 hotdog:{src:'/models/hotdog.glb',alt:'Cachorro-quente',orbit:'20deg 61deg auto'},
 lamen:{src:'/models/lamen.glb',alt:'Lámen',orbit:'-10deg 42deg auto'},
 milkshake:{src:'/models/milkshake.glb',alt:'Milk-shake de morango',orbit:'22deg 70deg auto'},
 sorvete:{src:'/models/sorvete.glb',alt:'Casquinha de sorvete',orbit:'-18deg 72deg auto'},
 panquecas:{src:'/models/panquecas.glb',alt:'Panquecas com frutas',orbit:'12deg 59deg auto'},
 donut:{src:'/models/donut.glb',alt:'Donut de chocolate',orbit:'15deg 49deg auto'}
};
const try3d=$('#m3d-try'), stage=$('#m3d-stage'), picks=$$('[data-m3d]');
let m3dKey='hamburguer', mv=null;
const setModel=k=>{const m=M3D[k];if(!m)return;m3dKey=k;picks.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m3d===k)));
 if(mv){mv.setAttribute('src',m.src);mv.setAttribute('alt',m.alt);mv.setAttribute('camera-orbit',m.orbit);$('#m3d-credit').textContent=m.credit||'Modelo ilustrativo da Mypeddi.';}};
const open3d=()=>{
 if(mv||try3d.disabled)return;
 try3d.disabled=true;try3d.lastChild.textContent=' Carregando…';
 const show=()=>{const m=M3D[m3dKey];mv=document.createElement('model-viewer');
  for(const [k,v] of Object.entries({src:m.src,alt:m.alt,'camera-controls':'','auto-rotate':'','auto-rotate-delay':'0','rotation-per-second':'24deg','camera-orbit':m.orbit,ar:'','ar-modes':'webxr scene-viewer quick-look','ar-scale':'fixed','ar-placement':'floor','shadow-intensity':'1.2','shadow-softness':'.9','exposure':'1.1','environment-image':'neutral','interaction-prompt':'none','touch-action':'pan-y'}))mv.setAttribute(k,v);
  if(reduce)mv.removeAttribute('auto-rotate');
  const btn=document.createElement('button');btn.slot='ar-button';btn.className='ar-btn';btn.textContent='Ver na minha mesa';mv.appendChild(btn);
  const bar=document.createElement('div');bar.slot='progress-bar';bar.className='m3d-progress';mv.appendChild(bar);
  mv.addEventListener('progress',e=>{bar.style.transform='scaleX('+e.detail.totalProgress+')';bar.style.opacity=e.detail.totalProgress>=1?'0':'1';});
  stage.classList.add('is3d');stage.prepend(mv);$('#m3d-credit').hidden=false;$('#m3d-credit').textContent=m.credit||'Modelo ilustrativo da Mypeddi.';
  try3d.hidden=true;};
 if(customElements.get('model-viewer'))show();
 else{const sc=document.createElement('script');sc.type='module';sc.src='/vendor/model-viewer.min.js';sc.onload=show;sc.onerror=()=>{try3d.disabled=false;try3d.lastChild.textContent=' Tentar de novo';};document.head.appendChild(sc);}
};
try3d.addEventListener('click',()=>open3d());
picks.forEach(b=>b.addEventListener('click',()=>{setModel(b.dataset.m3d);open3d();const r=stage.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-120)stage.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});}));

// Barra fixa: aparece depois do topo e some perto do fim.
const bar=$('#stickybar'), heroEl=$('.start'), endEl=$('.end');
let pastHero=false, atEnd=false, atBuilder=false;
const upd=()=>{const on=pastHero&&!atEnd&&!atBuilder;bar.classList.toggle('on',on);bar.setAttribute('aria-hidden',String(!on));for(const a of bar.querySelectorAll('a'))a.tabIndex=on?0:-1;};
new IntersectionObserver(es=>{pastHero=!es[0].isIntersecting;upd();}).observe(heroEl);
new IntersectionObserver(es=>{atEnd=es[0].isIntersecting;upd();}).observe(endEl);
const activeDemos=new Set();
const demosObserver=new IntersectionObserver(es=>{
 for(const e of es)e.isIntersecting?activeDemos.add(e.target):activeDemos.delete(e.target);
 atBuilder=activeDemos.size>0;upd();
});
for(const id of ['#montadores','#whatsapp','#mypeddi-3d'])demosObserver.observe($(id));
$('#demo-form').addEventListener('submit',e=>{
 e.preventDefault();
 const f=new FormData(e.currentTarget), get=k=>String(f.get(k)||'').trim();
 const body=['Olá! Quero conhecer a Mypeddi.','','Nome: '+get('nome'),'Negócio: '+get('loja'),'Tipo de operação: '+get('tipo'),'WhatsApp: '+(get('telefone')||'este mesmo'),'O que quero ver: '+(get('interesse')||'Uma demonstração geral')].join('\n');
 const url='https://wa.me/5575999233911?text='+encodeURIComponent(body);
 const w=window.open(url,'_blank','noopener');
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='Abrir o WhatsApp';
 $('#form-status').replaceChildren(document.createTextNode(w?'Mensagem pronta no WhatsApp. É só enviar. ':'Toque para abrir: '),a);
});

}

