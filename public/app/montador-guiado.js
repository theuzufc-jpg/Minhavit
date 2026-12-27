/* O guia muda a apresentação, não os preços ou a sacola do cardápio. */
(function () {
  'use strict';
  var skins={claro:'Papel quente',escuro:'Grafite',marca:'Cor da loja'};
  function theme(s,k) {
    var v=s?.mtGuia?.[k];
    return (s?.plano==='Essencial'||s?.max===true) && Object.hasOwn(skins,v) ? v : '';
  }
  function presentation(sh, t, panels, titles, review, valid) {
    var count=panels.length;
    var i=Math.min(count,Math.max(0,Number(sh.guiaEtapa)||0));
    sh.guiaEtapa=i; sh.guiaTotal=count; sh.guiaMensagens=valid;
    var done=i===count;
    var prev=i>0?'<button type="button" class="mpg-prev" data-act="guiaIr" data-to="'+(i-1)+'">Voltar</button>':'';
    var next=!done?'<button type="button" class="mpg-next" data-act="guiaIr" data-to="'+(i+1)+'">'+(i===count-1?'Revisar montagem':'Continuar')+'</button>':'';
    return '<div class="mpg" data-theme="'+t+'"><div class="mpg-head"><span>Monte do seu jeito</span><span aria-live="polite">'+(done?'Revisão':('Etapa '+(i+1)+' de '+count))+'</span></div>'+
      '<div class="mpg-progress" aria-hidden="true">'+panels.map(function(_,j){return '<i'+(j<=i?' class="on"':'')+'></i>';}).join('')+'</div>'+
      '<div class="mpg-panel" id="mpg-panel" tabindex="-1" aria-label="'+(done?'Revisar montagem':esc(titles[i]))+'">'+(done?review:panels[i])+'</div>'+
      '<div class="mpg-nav">'+prev+next+'</div></div>';
  }
  window.mpGuiaTema=theme;window.mpGuiaHtml=presentation;
  ACT.guiaIr=function(d){
    var sh=UI.sheet;if(!sh||!Number.isInteger(sh.guiaTotal))return;
    var i=+d.to;
    if(!Number.isInteger(i)||i<0||i>sh.guiaTotal||Math.abs(i-sh.guiaEtapa)!==1)return;
    if(i>sh.guiaEtapa&&sh.guiaMensagens?.[sh.guiaEtapa]){toast(sh.guiaMensagens[sh.guiaEtapa]);return 'nav';}
    sh.guiaEtapa=i;
    requestAnimationFrame(function(){var el=document.querySelector('#mpg-panel');if(el){el.focus({preventScroll:true});if(el.getBoundingClientRect().top<64)el.scrollIntoView({block:'nearest'});}});
  };
  ACT.guiaTema=function(d) {
    var s=store();if(!s||s.tipo!=='comida'||(s.plano!=='Essencial'&&s.max!==true))return;
    if(!['burger','pizza','sushi_base'].includes(d.k)|| (d.v!=='lista'&&!Object.hasOwn(skins,d.v)))return;
    s.mtGuia=Object.assign({},s.mtGuia);
    if(d.v==='lista')delete s.mtGuia[d.k];else s.mtGuia[d.k]=d.v;
    save();toast('Visual do montador salvo.');
  };
  window.mpGuiaOpcoes=function(s,k){
    if(s.plano!=='Essencial'&&s.max!==true)return '';
    var atual=theme(s,k)||'lista';
    return '<div class="mpg-settings"><small>Visual no cardápio</small><div class="xseg">'+[['lista','Lista clássica']].concat(Object.entries(skins)).map(function(pair){return '<button type="button" class="'+(atual===pair[0]?'on':'')+'" aria-pressed="'+(atual===pair[0])+'" data-act="guiaTema" data-k="'+k+'" data-v="'+pair[0]+'">'+pair[1]+'</button>';}).join('')+'</div></div>';
  };
})();
