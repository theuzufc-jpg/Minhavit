/* Vitrine dos montadores Max. A vitrine nunca cria nem edita produtos do cardápio. */
(function(){
'use strict';
const catalog={
  burger:{name:'Monte seu hambúrguer',title:'Montar hambúrguer',desc:'Escolha os ingredientes do seu lanche.',image:'/apresentacao/duplo.webp',themes:['Dona Chapa','Smash House','Retro Grill','Chapa escura']},
  pizza:{name:'Monte sua pizza',title:'Montar pizza',desc:'Escolha a massa, os sabores e a borda.',image:'/midia-demonstracao/1262851ac031a1d5f5434e47.webp',themes:['Forno a lenha','Cantina italiana','Brasa urbana','Jardim toscano']},
  sushi:{name:'Monte seu combinado',title:'Montar sushi',desc:'Escolha as peças do seu combinado.',image:'/montadores/sushi/img/a0.webp',themes:['Japonês urbano','Madeira','Bambu','Mármore','Pedra vulcânica','Minimalista','Sakura','Neon']},
};
const keys=Object.keys(catalog), has=k=>keys.includes(k), pid=k=>'mx-builder-'+k;
const simple=(s,p)=>{
  const m=s?.mt?.[p?.mt];
  if(!m||p?.mtSimples!==true)return m;
  if(m.bancada===true){
    const etapa=m.simples?.etapas??m.bancadaBackup?.etapas;
    return Array.isArray(etapa)&&etapa.length?{on:m.on,classic:true,etapas:etapa}:null;
  }
  return {...m,classic:true};
};
window.mpModeloProduto=simple;
const chosen=(s,k)=>s?.bancadas?.[k]??s?.mt?.[k];
function stageModel(s,k){
  const m=chosen(s,k);
  return (s?.max===true||s?.recursosEssencial===true)&&s.tipo==='comida'&&has(k)&&m?.on===true&&m.bancada===true&&!m.classic&&Array.isArray(m.etapas)&&m.etapas.length?m:null;
}
const amount=v=>Math.round(Math.max(0,Math.min(100000000,Number(v)||0)));
window.mpBancadaModel=stageModel;
window.mpBancadaProduto=function(s,id){
  const k=String(id||'').replace(/^mx-builder-/,'');
  const m=id===pid(k)&&stageModel(s,k);
  return m?{id,mt:k,n:catalog[k].name,img:catalog[k].image,preco:amount(m.bancadaBase),ativo:true}:null;
};
function card(k,m,preview,editor){
  const d=catalog[k], patterns=window.mpCardPatterns,t=patterns.theme(k,m);
  const arrow='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  const photo='<span class="mp-entry-visual"><img loading="lazy" src="'+d.image+'" alt="">'+(k==='sushi'?'<img loading="lazy" src="/montadores/sushi/img/a1.webp" alt=""><img loading="lazy" src="/montadores/sushi/img/a2.webp" alt="">':'')+'</span>';
  const cta='<span class="mp-entry-cta" aria-hidden="true">'+(t.size==='compact'?'<span>Começar a montar</span>':'')+arrow+'</span>';
  const content=patterns.svg(t)+photo+'<span class="mp-entry-copy"><strong>'+d.title+'</strong>'+(t.size==='compact'?'<span class="mp-entry-desc">'+d.desc+'</span>'+cta:'')+'</span>'+(t.size==='ultra'?cta:'');
  const attr=' class="mp-entry-card mp-entry-'+k+' mp-entry-'+t.size+'" style="'+patterns.styles(t)+'"';
  return preview?'<div'+attr+(editor?' data-mx-card-preview="'+k+'"':'')+'>'+content+'</div>':'<button type="button"'+attr+' data-act="mxopenfront" data-v="'+k+'">'+content+'</button>';
}
window.mpBancadasShowcase=function(s,preview){
  if(UI.q||(UI.cat&&UI.cat!=='todos'))return '';
  const active=keys.filter(k=>stageModel(s,k));
  if(!active.length)return '';
  return '<section class="wrap mp-entry-wrap" aria-label="Monte seu próprio pedido"><div class="mp-entry-heading"><small>DO SEU JEITO</small><h2>Monte seu próprio pedido</h2></div><div class="mp-entry-grid'+(active.length===1?' mp-entry-single':'')+'">'+active.map(k=>card(k,stageModel(s,k),preview,false)).join('')+'</div></section>';
};
ACT.mxopenfront=function(d){
  const p=window.mpBancadaProduto(store(),pid(d.v));
  if(!p)return toast('Este montador não está disponível nesta loja.');
  const s=store();
  UI.sheet={sid:s.id,pid:p.id,qtd:1,sel:{},obs:''};
};

if(window.MV_MODE!=='painel')return;

const copy=v=>JSON.parse(JSON.stringify(v));
function editable(s,k){
  if((!s?.max&&!s?.recursosEssencial)||s.tipo!=='comida'||!has(k)||!window.MP_SCENE_PRESETS?.[k])return null;
  s.bancadas=s.bancadas||{};
  if(s.bancadas[k])return enrich(s.bancadas[k],k);
  const old=stageModel(s,k);
  return s.bancadas[k]=old?copy(old):{bancada:true,on:false,classic:false,etapas:copy(window.MP_SCENE_PRESETS[k]),bancadaBase:0};
}
const money=v=>(amount(v)/100).toFixed(2).replace('.',',');
const asCents=v=>amount(Math.round(Number(String(v).replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'))*100));
const select=(k,f,values,current)=>'<select class="inp" data-in="mxf.'+k+'.'+f+'">'+values.map(([v,n])=>'<option value="'+esc(String(v))+'"'+(String(v)===String(current)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
function cardEditor(k,m){
  const p=window.mpCardPatterns,t=p.theme(k,m);
  const picker=(label,key,value)=>'<label class="mp-color-control">'+label+'<input type="color" class="inp" data-in="mxf.'+k+'.'+key+'" value="'+value+'"></label>';
  return '<section class="mp-card-editor" aria-label="Cartão no cardápio"><h4>Cartão no cardápio</h4><p class="mut">Escolha o tamanho, a estampa e as cores. A foto do catálogo não muda.</p>'+
    '<div class="mp-feat-fields"><label>Tamanho '+select(k,'cardSize',[['compact','Compacta'],['ultra','Ultracompacta']],t.size)+'</label>'+
    '<label>Estampa '+select(k,'cardPattern',p.art[k].map((v,j)=>[j,v[0]]),t.i)+'</label>'+
    picker('Cor do fundo','cardBackground',t.bg)+picker('Cor do botão','cardButton',t.accent)+'</div>'+
    '<button type="button" class="btn sm" data-act="mxcardcolorsreset" data-v="'+k+'">Restaurar as cores da estampa</button>'+
    '<small class="mut">Prévia ao vivo</small>'+card(k,m,true,true)+'</section>';
}
function enrich(m,k){
 if(!m?.bancada)return m;
 for(const e of m.etapas){
  const def=window.MP_SCENE_PRESETS[k]?.find(x=>x.id===e.id);
  if(!def)continue;
  for(const op of def.ops)if(op.r.startsWith('b:')&&!e.ops.some(x=>x.r===op.r))e.ops.push(copy(op));
  if(/^q/.test(e.id))e.max=144;
 }
 return m;
}
function panel(s,k,m){
 enrich(m,k);
  const d=catalog[k], stages=m.etapas, i=Math.max(0,Math.min(stages.length-1,(UI.mxFrontStage||{})[k]||0)), stage=stages[i];
  return '<div class="mp-feat-editor">'+
    (k==='sushi'?'':('<h4>1. Experiência do cliente</h4><div class="mp-modes">'+(s.max?['essential','max']:['essential']).map(mode=>'<button type="button" data-act="mxmode" data-v="'+k+'.'+mode+'" aria-pressed="'+((m.edition==='max'&&s.max?'max':'essential')===mode)+'"><b>Montador '+(mode==='max'?'Max':'Essencial')+'</b><small>'+(mode==='max'?(k==='pizza'?'Monte por quartos e leve ao forno':'Arraste os ingredientes para a chapa'):'Escolha por etapas, com fotos e preços')+'</small></button>').join('')+'</div><a class="btn sm" target="_blank" rel="noopener" href="'+(s.max&&m.edition==='max'?'/montadores/'+k+'/index.html?inicio='+(k==='pizza'?'massa':'zero'):'/studio/index.html?tipo='+k)+'">Testar exemplo</a>'))+
    '<details class="mp-config"><summary>2. Cartão no cardápio</summary>'+cardEditor(k,m)+'</details><details class="mp-config"><summary>3. Aparência e preço base</summary>'+
    (s.max&&m.edition==='max'?'<p class="mut">No Max, a cena usa o estilo escolhido e as cores da loja. As outras opções visuais ficam salvas para o Essencial.</p>':'')+
    '<div class="mp-feat-fields"><label>Cor de fundo<input class="inp" type="color" data-in="mxf.'+k+'.surface" value="'+esc(m.surface||'#183ae9')+'"></label><label>Botões<input class="inp" type="color" data-in="mxf.'+k+'.accent" value="'+esc(m.accent||'#ffda41')+'"></label><label>Fonte '+select(k,'font',[['sans','Clássica'],['rounded','Suave'],['serif','Serifada']],m.font||'sans')+'</label><label>Formato '+select(k,'shape',[['round','Arredondado'],['square','Reto']],m.shape||'round')+'</label><label>Estilo '+select(k,'bancadaTema',d.themes.map((v,i)=>[i,v]),m.bancadaTema||0)+'</label>'+
    '<label>Preço base do pedido <input class="inp" inputmode="decimal" data-money data-in="mxf.'+k+'.bancadaBase" value="'+money(m.bancadaBase)+'"></label>'+
    (k==='sushi'?'<label>Bandeja '+select(k,'bancadaBandeja',[['r0','Bentô vermelha'],['t0','Retangular preta'],['t1','Retangular branca'],['t2','Barca'],['t3','Kraft'],['t4','Caixa estampada'],['t5','Bandeja dupla']],m.bancadaBandeja||'r0')+'</label><label>Limite de peças '+select(k,'bancadaPecas',[4,8,12,16,20,24].map(n=>[n,n+' peças']),m.bancadaPecas||8)+'</label><label>Venda '+select(k,'bancadaModo',[['combo','Combinado fechado'],['unit','Por unidade'],['group','Grupos de 4']],m.bancadaModo||'combo')+'</label>':'')+'</div>'+
    '<small class="mut">O preço base soma com os ingredientes escolhidos. As imagens vêm do catálogo da Mypeddi.</small></details><h4>4. Ingredientes e preços</h4>'+
    (k==='pizza'&&i>=3?'<p class="mut">Valores por quarto. Para a pizza inteira, somamos os quatro quartos.</p><button type="button" class="btn sm" data-act="mxquarters">Copiar preços e disponibilidade deste quarto para os demais</button>':'')+
    '<div class="mx-stages" role="group" aria-label="Etapas da bancada">'+stages.map((e,j)=>'<button type="button" data-act="mxfrontstage" data-v="'+k+'.'+j+'" aria-pressed="'+(i===j)+'">'+esc(e.n)+'</button>').join('')+'</div>'+
    '<input type="search" class="inp" placeholder="Buscar um ingrediente" aria-label="Buscar um ingrediente" data-mp-find="1"><div class="mp-feat-ops">'+stage.ops.map((o,j)=>'<div class="mp-feat-op"><span><i class="studio-small" style="'+studioArt(k,o)+'"></i>'+esc(o.n)+'</span><input class="inp" data-money inputmode="decimal" data-in="mxf.'+k+'.op.'+i+'.'+j+'" aria-label="Preço de '+esc(o.n)+'" value="'+money(o.p)+'"><button type="button" data-act="mxfrontstock" data-v="'+k+'.'+i+'.'+j+'" aria-pressed="'+(o.off!==true)+'">'+(o.off?'Desativado':'Disponível')+'</button></div>').join('')+'</div></div>';
}
const original=pRecursos;
pRecursos=function(s){
  const h=original.apply(this,arguments);
  if((!s?.max&&!s?.recursosEssencial)||s.tipo!=='comida')return h;
  const rows=keys.filter(k=>k!=='sushi'||stageModel(s,k)).map(k=>{
    const d=catalog[k], active=!!stageModel(s,k), open=UI.mxFront===k, m=open?editable(s,k):chosen(s,k);
    return '<div class="mp-feat-row"><div class="mp-feat-label"><strong>'+d.name+'</strong><small class="'+(active?'mp-feat-on':'mut')+'">'+(active?'Visível no cardápio':'Oculto no cardápio')+'</small></div><div class="mp-feat-actions"><button type="button" class="btn sm'+(active?'':' p')+'" data-act="mxfronttoggle" data-v="'+k+'">'+(active?'Ocultar do cardápio':'Ativar no cardápio')+'</button>'+(k!=='sushi'||m?.bancada?'<button type="button" class="btn sm" data-act="mxfrontedit" data-v="'+k+'" aria-expanded="'+open+'">'+(open?'Fechar edição':'Editar preços e visual')+'</button>':'')+'</div>'+(open&&m?.bancada?panel(s,k,m):'')+'</div>';
  }).join('');
  const box='<section class="card" id="mx-featured-admin"><h3>Montadores visuais</h3><p class="mut">Escolha o prato, confira os preços e ative o destaque no cardápio. Para adicionais em um produto, use o Montador Simples abaixo.</p><a class="btn sm" href="/studio/solicitacoes.html">Solicitar ingrediente e acompanhar</a>'+rows+'</section>';
  const marker='<section class="card" id="mtcard">';
  return h.includes(marker)?h.replace(marker,box+marker):box+h;
};
ACT.mxmode=function(d){
 const [k,v]=d.v.split('.'),s=store();
 if(!s.max||!['burger','pizza'].includes(k)||!['max','essential'].includes(v))return;
 const m=editable(s,k);if(m){m.edition=v;save()}
};
ACT.mxquarters=function(){
 const m=editable(store(),'pizza'),e=m?.etapas?.[UI.mxFrontStage?.pizza];
 if(!e||!/^q/.test(e.id)||!confirm('Substituir preços e disponibilidade nos outros três quartos?'))return;
 for(const stage of m.etapas.slice(3))for(const op of stage.ops){const src=e.ops.find(x=>x.r===op.r);if(src){op.p=src.p;op.off=src.off}}
 save();
};
ACT.mxfronttoggle=function(d){
  const s=store(), active=!!stageModel(s,d.v),m=editable(s,d.v);
  if(!m||d.v==='sushi'&&!active)return;
  m.on=!active;
  UI.mxFront=m.on?d.v:null;
  save();
};
ACT.mxfrontedit=function(d){
  const s=store();
  if((!s?.max&&!s?.recursosEssencial)||!has(d.v)||!editable(s,d.v)?.bancada)return;
  UI.mxFront=UI.mxFront===d.v?null:d.v;
};
ACT.mxfrontstage=function(d){
  const [k,i]=String(d.v).split('.');
  if(!chosen(store(),k)?.etapas?.[i])return;
  (UI.mxFrontStage||=(Object.create(null)))[k]=+i;
};
ACT.mxfrontstock=function(d){
  const [k,i,j]=String(d.v).split('.');
  const o=editable(store(),k)?.etapas?.[i]?.ops?.[j];
  if(o){o.off=!o.off;save();}
};
ACT.mxcardcolorsreset=function(d){
  const m=editable(store(),d.v);if(!m)return;
  delete m.cardBackground;delete m.cardButton;save();
};
document.addEventListener('input',function(e){
 if(!e.target.matches('[data-mp-find]'))return;
 const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 e.target.nextElementSibling.querySelectorAll('.mp-feat-op').forEach(r=>r.style.display=norm(r.querySelector('span').textContent).includes(norm(e.target.value))?'':'none');
});
const prior=setIn;
setIn=function(k,v,ch){
  const style=/^mxf\.(burger|pizza|sushi)\.(accent|surface|font|shape)$/.exec(k);
  if(style){const m=editable(store(),style[1]);if(m){m[style[2]]=String(v).slice(0,12);if(ch)save()}return}
  const a=/^mxf\.(burger|pizza|sushi)\.(cardSize|cardPattern|cardBackground|cardButton)$/.exec(k);
  if(a){
    const key=a[1], field=a[2], patterns=window.mpCardPatterns;
    const m=editable(store(),key);if(!m)return;
    if(field==='cardSize'||field==='cardPattern'){
      if(field==='cardSize'&&(v==='compact'||v==='ultra'))m[field]=v;
      if(field==='cardPattern'&&/^\d{1,2}$/.test(v)&&patterns.art[key][Number(v)])m[field]=Number(v);
      save();render();return;
    }
    const value=patterns.hex(v,null);if(!value)return;
    m[field]=value;
    const el=document.querySelector('[data-mx-card-preview="'+key+'"]');
    if(el)el.setAttribute('style',patterns.styles(patterns.theme(key,m)));
    if(ch)save();
    return;
  }
  const f=/^mxf\.(burger|pizza|sushi)\.(bancadaTema|bancadaBase|bancadaBandeja|bancadaPecas|bancadaModo|op\.(\d+)\.(\d+))$/.exec(k);
  if(!f)return prior.apply(this,arguments);
  const m=editable(store(),f[1]);if(!m)return;
  if(f[3]!==undefined){const o=m.etapas[f[3]]?.ops?.[f[4]];if(!o)return;o.p=asCents(v);}
  else if(f[2]==='bancadaTema'){m.bancadaTema=String(v);delete m.surface;render()}else m[f[2]]=f[2]==='bancadaBase'?asCents(v):String(v).slice(0,12);
  save();
};
})();

