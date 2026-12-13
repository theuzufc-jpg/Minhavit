// @ts-nocheck
export function iniciarApresentacao(root: HTMLElement) {
'use strict';
const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
const menus={
 brasa:['Minha hamburgueria','Escolha o hambúrguer e personalize os adicionais.','/exemplo/estudio-hamburgueria'],
 pizza:['Minha pizzaria','Explore as pizzas e escolha tamanho e sabores.','/exemplo/estudio-pizzaria'],
 acai:['Meu açaí','Escolha o tamanho do açaí e monte com seus complementos.','/exemplo/estudio-acai']
};
const features={
 delivery:{tag:'PEDIDOS NO SEU LINK',title:'Delivery próprio, sem anotar tudo de novo.',text:'O cliente monta o pedido no seu cardápio, com tamanho, adicionais e observações. A loja acompanha pelo painel e configura as regras de entrega.',checks:['Entrega e retirada no mesmo cardápio','Taxa, mínimo e frete grátis conforme as regras da loja'],path:'/apresentacao/simulacao.html?tela=delivery',cta:'Abrir simulação do delivery',steps:[['Cliente escolhe','Produto, adicionais e observação'],['Pedido entra no painel','Equipe confere os dados'],['Loja acompanha','Preparo, retirada ou entrega']]},
 mesa:{tag:'ATENDIMENTO NO SALÃO',title:'A mesa vem identificada no pedido.',text:'Cada mesa pode ter seu QR. O cliente abre o cardápio no próprio celular, e a equipe acompanha os pedidos na comanda correspondente.',checks:['Identificação por mesa','Comandas acessíveis pela equipe autorizada'],path:'/apresentacao/simulacao.html?tela=mesa',cta:'Experimentar QR e comandas',steps:[['Cliente usa o QR','Abre no navegador, sem app'],['A mesa aparece na comanda','O pedido fica associado ao lugar certo'],['Equipe acompanha','Consulta o andamento e a comanda']]},
 cozinha:{tag:'FILA DE PREPARO',title:'A cozinha enxerga o que chegou.',text:'Abra a fila pra acompanhar o que está novo, em preparo ou pronto. Equipe e gerência têm suas próprias visões conforme a configuração.',checks:['Observações e adicionais junto dos itens','Aviso sonoro quando ativado'],path:'/apresentacao/simulacao.html?tela=cozinha',cta:'Abrir Mypeddi Equipe',steps:[['Novo pedido','Itens e observações junto do pedido'],['Em preparo','Equipe acompanha o andamento'],['Pronto','Atualização no painel da operação']]},
 caixa:{tag:'CAIXA E RELATÓRIOS',title:'Veja o movimento do dia no painel.',text:'Acompanhe pedidos e vendas no Mypeddi. Essa visão é da operação da loja, não de uma contabilidade ou DRE completa.',checks:['Consulte os pedidos registrados','Veja as informações de vendas no painel'],path:'/apresentacao/simulacao.html?tela=caixa',cta:'Abrir simulação do caixa',steps:[['Pedidos registrados','Consulte o que entrou na operação'],['Caixa','Acompanhe os registros do turno'],['Relatórios','Entenda os números do período']]}
};
let currentMenu='brasa';
const start3d=$("#start3d");
start3d.addEventListener("click",()=>{
 start3d.disabled=true;start3d.textContent="Carregando modelo…";
 const viewer=document.createElement("model-viewer");
 const retry=()=>{start3d.disabled=false;start3d.textContent="Tentar carregar novamente";viewer.replaceWith(start3d)};
 const show=()=>{
 viewer.setAttribute("camera-controls","");viewer.setAttribute("alt","Lata de refrigerante em 3D");
 viewer.setAttribute("src","/models/coke_can.glb");viewer.addEventListener("error",retry,{once:true});start3d.replaceWith(viewer);
 };
 if(customElements.get("model-viewer"))show();
 else {const script=document.createElement("script");script.type="module";script.src="/vendor/model-viewer.min.js";script.onload=show;script.onerror=retry;document.head.appendChild(script)}
});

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
function feature(key,focus=false){
 const f=features[key];if(!f)return;
 for(const n of $$('[data-feature]')){
  const yes=n.dataset.feature===key;n.tabIndex=yes?0:-1;
  n.setAttribute('aria-selected',String(yes));if(yes&&focus)n.focus();
 }
 $('#feature').setAttribute('aria-labelledby','f-'+key);
 $('#feature-kicker').textContent=f.tag;$('#feature-title').textContent=f.title;$('#feature-text').textContent=f.text;
 $('#feature-link').href=f.path;$('#feature-link').textContent=f.cta;
 $('#feature-list').replaceChildren(...f.checks.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
 initPreview(key,f);
}
for(const b of $$('[data-menu]'))b.addEventListener('click',()=>pickMenu(b.dataset.menu));
for(const b of $$('[data-select-menu]'))b.addEventListener('click',()=>pickMenu(b.dataset.selectMenu));
for(const b of $$('[data-open-feature]'))b.addEventListener('click',()=>feature(b.dataset.openFeature));
const ft=$$('[data-feature]');
for(const [i,b] of ft.entries()){
 b.addEventListener('click',()=>feature(b.dataset.feature));
 b.addEventListener('keydown',e=>{const k={ArrowLeft:(i+ft.length-1)%ft.length,ArrowRight:(i+1)%ft.length,Home:0,End:ft.length-1}[e.key];if(k!==undefined){e.preventDefault();feature(ft[k].dataset.feature,true);}});
}
const screenNotes={delivery:'Acompanhe um pedido até a entrega.',mesa:'Veja o QR identificar a mesa e a comanda receber o pedido.',cozinha:'Veja um pedido passar da fila para o preparo e para pronto.',caixa:'Veja o Pix registrado entrar no relatório do turno.'};
const screenTitles={delivery:'Delivery próprio',mesa:'QR e comandas',cozinha:'Cozinha',caixa:'Caixa e relatórios'};
let previewKey='delivery';
function initPreview(k,f){
 previewKey=k;
 const frame=$('#operation-preview'), src=f.path+'&vitrine=1';
 $('#play-tour').setAttribute('aria-label','Ver em ação: '+screenTitles[k]);
 $('#open-screen').setAttribute('aria-label','Ampliar e testar: '+screenTitles[k]);
 if(frame.getAttribute('src')!==src)frame.setAttribute('src',src);
 frame.title='Prévia: '+screenTitles[k];
 $('#screen-frame').dataset.layout=k==='mesa'?'phone':'desktop';
 $('#screen-format').textContent=k==='mesa'?'Tela de celular':'Tela de computador';
 $('#open-screen').href=f.path;$('#screen-note').textContent=screenNotes[k]+' Dados fictícios.';
}
$('#play-tour').addEventListener('click',()=>{
 const frame=$('#operation-preview');
 const next=features[previewKey].path+'&vitrine=1&play='+Date.now();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 frame.setAttribute('src',next+(reduce?'&static=1':''));
 $('#screen-note').textContent=reduce?'Resultado da simulação. Dados fictícios.':'Simulação iniciada. Use Ampliar e testar pra fazer o passo a passo.';
});
feature('delivery');
pickMenu('brasa');
const inputVendas=$('#calc-vendas'), inputTaxa=$('#calc-taxa');
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const calcular=()=>{
  const valor=Number(inputVendas.value), taxa=Number(inputTaxa.value);
  $('#calc-vendas-valor').textContent=brl.format(valor);
  $('#calc-taxa-valor').textContent=taxa+'%';
  // A simulação considera o mesmo volume de pedidos em 12 meses pagos.
  const comissao = valor * taxa / 100;
  const economia = comissao - 39;
  $('#commission').textContent = brl.format(comissao);
  $('#result-caption').textContent = economia<0 ? 'Custo adicional estimado por mês' : 'Economia estimada por mês';
  $('#calc-total').textContent = brl.format(Math.abs(economia));
  $('#annual').textContent = brl.format(Math.abs(economia)*12)+(economia<0?' a mais':'')+' em 12 meses';
  inputVendas.setAttribute('aria-valuetext',brl.format(valor));
  inputTaxa.setAttribute('aria-valuetext',taxa+'%');
};
calcular();
inputVendas.addEventListener('input',calcular);
inputTaxa.addEventListener('input',calcular);
$('#demo-form').addEventListener('submit',e=>{
 e.preventDefault();
 const f=new FormData(e.currentTarget), get=k=>String(f.get(k)||'').trim();
 const body=['Olá, gostaria de conhecer o Mypeddi.','', 'Nome: '+get('nome'),'Negócio: '+get('loja'),'Tipo de operação: '+get('tipo'),'WhatsApp: '+(get('telefone')||'Não informado'),'O que gostaria de ver: '+(get('interesse')||'Ainda não informado')].join('\n');
 const out='mailto:'+e.currentTarget.dataset.contato+'?subject='+encodeURIComponent('Pedido de demonstração Mypeddi')+'&body='+encodeURIComponent(body);
 const a=document.createElement('a');a.href=out;a.textContent='Abrir rascunho de e-mail';
 $('#form-status').replaceChildren(document.createTextNode('Rascunho pronto. Revise e envie no seu e-mail. '),a,document.createTextNode('. Nada foi enviado por aqui.'));
});

}

