/* Mypeddi · cardápios por nicho. Presets always use the same real merchant/customer flow. */
(function () {
  var C = window.MV_NICHE_CATALOG;
  if (!Array.isArray(C) || !C.length || typeof XT === 'undefined') return;
  var aliases = {hamburguer:'hamburgueria',pizza:'pizzaria',japones:'sushi',marmitas:'marmitaria',bolos:'confeitaria',docinhos:'doceria',fit:'comida-saudavel',churrasco:'churrascaria',tapioca:'tapiocaria'};
  var originalIds = {};
  Object.keys(aliases).forEach(function (id) { originalIds[aliases[id]] = id; });
  var by = Object.create(null), groupNames = [], NL = 4;
  var icons={hamburgueria:'🍔',pastelaria:'🥟',espetinhos:'🍢','food-truck':'🚚',pizzaria:'🍕',restaurante:'🍽️',bar:'🍻',churrascaria:'🥩',cafeteria:'☕',padaria:'🥖',tapiocaria:'🫓',cuscuzeria:'🌽',confeitaria:'🎂',doceria:'🍫',acai:'🥣',sorveteria:'🍦',marmitaria:'🍱','comida-saudavel':'🥗',congelados:'❄️',rotisseria:'🍗',sushi:'🍣','comida-oriental':'🥢',adega:'🍷','buffet-por-quilo':'⚖️'};
  C.forEach(function (r) {
    by[r.id]=r;
    if (groupNames.indexOf(r.group)<0) groupNames.push(r.group);
  });
  var other={id:'outro',name:'Outro cardápio',group:'Outros formatos',description:'Comece com seu próprio cardápio. Você pode combinar outros nichos depois.',categories:['Pratos e produtos','Bebidas','Sobremesas'],features:['Categorias editáveis','Complementos por item','Entrega e retirada'],templates:[],drafts:[]};
  by.outro=other;
  if(groupNames.indexOf(other.group)<0)groupNames.push(other.group);

  function label(r){return icons[r.id]||'✦';}
  function key(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
  function profile(id){return by[aliases[id]||id];}
  function choices(s) {
    var ids=Array.isArray(s.nicheProfiles)?s.nicheProfiles:[], seen=[];
    ids.forEach(function(id){if(by[id]&&seen.indexOf(id)<0&&seen.length<NL)seen.push(id);});
    if(!seen.length){var r=profile(segIdOf(s));if(r)seen.push(r.id);}
    return seen;
  }
  function designKeys(r) {return (r.templates||[]).filter(function(t){return TPL[t]&&(!window.mvTplOk||window.mvTplOk(t,'comida'));}).slice(0,3);}
  function swatches(p){return p?[p.bg,p.p,p.a].map(function(h){return /^#[0-9a-f]{6}$/i.test(h)?'<i style="background:'+esc(h)+'"></i>':'';}).join(''):'';}
  function addCats(s,names){
    var cats=s.cats||(s.cats=[]), mapped=Object.create(null), added=0;
    cats.forEach(function(c){if(key(c.n)&&!mapped[key(c.n)])mapped[key(c.n)]=c.id;});
    names.forEach(function(name){
      var k=key(name);if(!k||mapped[k])return;
      var c={id:'c'+uid(),n:name};cats.push(c);mapped[k]=c.id;added++;
    });
    return {map:mapped,added:added};
  }
  function product(s,r,d,cat,preview){
    var icon=typeof ART !== 'undefined'&&ART.copo?'copo':'tag';
    var p={id:'p'+uid(),n:d.name,d:d.description||'',preco:d.price,img:'svg:'+icon+':'+s.pal.p,cat:cat,ativo:preview===true,grupos:JSON.parse(JSON.stringify(d.groups||[]))};
    if(d.weight){p.porPeso=true;p.passoGramas=[50,100,250,500].indexOf(d.step)>=0?d.step:100;}
    if(!preview)p.nicheDraft=r.id;
    return p;
  }
  function sampleStore(s,r,t) {
    var b=JSON.parse(JSON.stringify(s));b.template=t||b.template;b.pal=Object.assign({},(t&&TPL[t]&&TPL[t].pal)||r.pal||s.pal);
    b.cats=[];b.prods=[];b.nichoPreview=true;
    b.pag=Object.assign({},b.pag);b.banner={tipo:'padrao'};b.bio=r.description;
    var cats=addCats(b,(r.categories||[]).concat((r.drafts||[]).map(function(d){return d.category;})));
    b.prods=(r.drafts||[]).map(function(d){return product(b,r,d,cats.map[key(d.category)],true);});
    return b;
  }

  /* Extend the existing wizard; retain historical IDs so existing hooks keep working. */
  if(typeof SEGS!=='undefined'){
    C.concat(other).forEach(function(r){
      var id=originalIds[r.id]||r.id,seg=SEGS.find(function(s){return s.id===id;});
      var t=designKeys(r)[0];
      if(!seg){seg={id:id,n:r.name,grp:r.group,tipo:'comida',ic:'store',src:'vo'};SEGS.push(seg);}
      if(seg.tipo!=='comida')return;
      NCATS[id]=r.categories.slice();
      EMO[id]=label(r);
      NNOME[id]=r.name;
      if(t){seg.tpl=t;if(typeof SEGCAT!=='undefined')SEGCAT[id]=TPL[t].cat;}
    });
    var oldSeg=ACT.wseg;
    ACT.wseg=function(d){
      var ret=oldSeg(d),r=profile(d.v),t=r&&designKeys(r)[0];
      if(UI.wiz&&t)UI.wiz.tpl=t;
      return ret;
    };
    var oldPreview=previewStore;
    previewStore=function(w){
      var s=oldPreview(w),r=profile(w.seg);
      if(r&&s.tipo==='comida')s.nicheProfiles=[r.id];
      return s;
    };
  }

  var groupsByNiche=Object.create(null);
  if(typeof GPR!=='undefined'&&typeof gprList==='function'){
    C.forEach(function(r){
      var list=[],names=Object.create(null);
      (r.drafts||[]).forEach(function(d){(d.groups||[]).forEach(function(g){
        var name=key(g.n);if(names[name])return;names[name]=true;
        var id='niche_'+r.id+'_'+list.length;
        GPR[id]={t:g.n+' · '+r.name,g:g};list.push([id,GPR[id]]);
      });});
      groupsByNiche[r.id]=list;
    });
    var oldGpr=gprList;gprList=function(s){
      var out=oldGpr(s),used=Object.create(null);
      out.forEach(function(entry){used[key(entry[1].g.n)]=true;});
      choices(s).forEach(function(id){(groupsByNiche[id]||[]).forEach(function(entry){
        var name=key(entry[1].g.n);if(!used[name]){used[name]=true;out.push(entry);}
      });});
      return out;
    };
  }

  function state(s){
    if(!UI.nicheHub||UI.nicheHub.shop!==s.id){
      var active=choices(s);
      UI.nicheHub={shop:s.id,ids:active,focus:active[0]||C[0].id,group:'',q:'',template:'',preview:false,busy:false};
    }
    return UI.nicheHub;
  }
  function launch(s) {
    if(s.tipo!=='comida')return '';
    return '<section class="nh-entry"><div class="nh-entry-icon" aria-hidden="true">✦</div><div><strong>Cardápios por nicho</strong><p>'+C.length+' perfis com modelos, categorias e opções de pedido.</p></div><button type="button" class="btn p" data-act="tab" data-v="nichos">Explorar nichos</button></section>';
  }
  XT.nichos=function(s){
    if(s.tipo!=='comida')return '<section class="card"><h3>Cardápios por nicho</h3><p>Esta seção é para lojas de alimentação.</p></section>';
    var h=state(s),r=by[h.focus]||C[0],ts=designKeys(r),q=key(h.q);
    var list=C.concat(other).filter(function(n){return (!h.group||h.group===n.group)&&(!q||key(n.name+' '+n.id+' '+n.description+' '+n.categories.join(' ')).indexOf(q)>=0);});
    var pending=h.busy?' disabled':'', chosen=h.ids.indexOf(r.id)>=0, have=choices(s);
    var groupButtons=[''].concat(groupNames).map(function(g){
      var v=g?groupNames.indexOf(g):'-1';
      return '<button type="button" class="nh-filter" aria-pressed="'+(h.group===g)+'" data-act="nhgroup" data-v="'+v+'">'+esc(g||'Todos')+'</button>';
    }).join('');
    var cards=list.map(function(n){return '<button type="button" class="nh-card" data-act="nhfocus" data-v="'+esc(n.id)+'" aria-pressed="'+(r.id===n.id)+'"><span class="nh-card-icon" aria-hidden="true">'+label(n)+'</span><strong>'+esc(n.name)+'</strong><small>'+esc(n.group)+'</small>'+(h.ids.indexOf(n.id)>=0?'<span class="nh-picked">Selecionado</span>':'')+'</button>';}).join('');
    var select=h.ids.map(function(id,i){return '<span class="nh-selection">'+esc(by[id].name)+(i===0?' <small>Principal</small>':'')+' <button type="button" data-act="nhtoggle" data-v="'+id+'" aria-label="Remover '+esc(by[id].name)+'"'+pending+'>×</button></span>';}).join('');
    var samples=(r.drafts||[]).map(function(d){
      return '<li><span><b>'+esc(d.name)+'</b><small>'+esc((d.groups||[]).map(function(g){return g.n;}).join(' · ')||d.category)+'</small></span><strong>'+esc(brl(d.price))+(d.weight?'/kg':'')+'</strong></li>';
    }).join('');
    var setDesign=ts.length?'<fieldset class="nh-designs"><legend>Visual do cardápio</legend>'+ts.map(function(t){
      var p=TPL[t];return '<button type="button" class="nh-design" data-act="nhdesign" data-v="'+esc(t)+'" aria-pressed="'+(h.template===t)+'"'+pending+'><span>'+swatches(p.pal||r.pal)+'</span><b>'+esc(p.nome||'Modelo')+'</b></button>';
    }).join('')+'</fieldset><div class="nh-actions"><button type="button" class="btn sm" data-act="nhpreview" aria-expanded="'+!!h.preview+'"'+pending+'>'+(h.preview?'Fechar prévia':'Ver prévia com exemplos')+'</button><button type="button" class="btn sm" data-act="nhapply" data-v="design"'+(!h.template||h.busy?' disabled':'')+'>Aplicar só o visual</button></div>':'';
    var setupLink=r.id==='pizzaria'
      ? '<div class="nh-tool"><b>Pizza meio a meio</b><span>Ative o montador e informe o preço por tamanho de cada sabor.</span><button type="button" class="btn sm" data-act="nhpizza">Configurar montador</button></div>'
      : '<div class="nh-tool"><b>Dias e horários dos itens</b><span>Edite um item para escolher quando ele aceita pedidos, sem mudar o horário da loja.</span><button type="button" class="btn sm" data-act="tab" data-v="catalogo">Abrir Cardápio</button></div>';
    var labelNext=Array.isArray(r.advanced)?r.advanced.join(' · '):r.advanced;
    var demo=h.preview?'<div class="nh-preview"><b>Prévia com produtos fictícios</b><div class="phone">'+renderLoja(sampleStore(s,r,h.template||ts[0]),true)+'</div></div>':'';
    return '<section class="nh"><header class="nh-head"><div><small>MODELOS E FLUXOS</small><h2>Cardápios por nicho</h2><p>Escolha um perfil principal ou combine até '+NL+' tipos. Seus produtos e QR Codes continuam salvos.</p></div><b>'+C.length+' nichos</b></header>'+
      '<section class="nh-select"><div><b>Perfis da sua loja</b><div class="nh-selections">'+(select||'<span class="mut">Nenhum selecionado.</span>')+'</div></div><div class="nh-actions"><button type="button" class="btn p" data-act="nhapply" data-v="profiles"'+(!h.ids.length||h.busy?' disabled':'')+'>Salvar perfis</button></div></section>'+
      '<div class="nh-work"><section class="nh-find"><label class="lbl">Buscar nicho<input class="inp" data-in="niche.query" placeholder="Ex.: café, pizza, açaí..." value="'+esc(h.q)+'"></label><div class="nh-filters" aria-label="Grupos de nichos">'+groupButtons+'</div><div class="nh-cards">'+(cards||'<p>Nenhum perfil encontrado. Tente outro termo ou selecione Todos.</p>')+'</div></section>'+
      '<section class="nh-detail" aria-label="Configurar perfil"><div class="nh-detail-head"><span aria-hidden="true">'+label(r)+'</span><div><small>'+esc(r.group)+'</small><h3>'+esc(r.name)+'</h3></div></div>'+
      '<p>'+esc(r.description)+'</p><div class="nh-actions"><button type="button" class="btn p" data-act="nhtoggle" data-v="'+r.id+'" aria-pressed="'+chosen+'"'+pending+'>'+(chosen?'Remover dos perfis':'Selecionar perfil')+'</button>'+(chosen&&h.ids[0]!==r.id?'<button type="button" class="btn sm" data-act="nhprimary" data-v="'+r.id+'"'+pending+'>Tornar principal</button>':'')+'</div>'+
      '<div class="nh-tags">'+(r.categories||[]).map(function(c){return '<span>'+esc(c)+'</span>';}).join('')+'</div><h4>Como usar neste nicho</h4><ul class="nh-notes">'+(r.features||[]).map(function(f){return '<li>'+esc(f)+'</li>';}).join('')+'</ul>'+
      (labelNext?'<p class="nh-next"><b>O que ainda não é automático</b><br>'+esc(labelNext)+'</p>':'')+setupLink+setDesign+demo+
      (samples?'<h4>Itens de exemplo</h4><p>Adicione só se quiser. Eles ficam desativados até você revisar e publicar.</p><ul class="nh-items">'+samples+'</ul><button type="button" class="btn sm" data-act="nhapply" data-v="drafts"'+pending+'>Adicionar exemplos ao Cardápio</button>':'')+
      '<button type="button" class="btn sm nh-cats" data-act="nhapply" data-v="cats"'+pending+'>Adicionar categorias deste perfil</button>'+
      (have.length?'<p class="nh-saved">No painel: '+esc(have.map(function(x){return by[x].name;}).join(', '))+'</p>':'')+'</section></div></section>';
  };
  var oldCatalog=pCatalogo;pCatalogo=function(s){return launch(s)+oldCatalog(s);};
  var oldMenu=pMenu;pMenu=function(s){return launch(s)+oldMenu(s);};
  var oldAppearance=pAparencia;pAparencia=function(s){return launch(s)+oldAppearance(s);};
  var oldSet=setIn;setIn=function(k,v,ch){
    if(k==='niche.query'){state(store()).q=String(v||'').slice(0,70);render();return;}
    return oldSet(k,v,ch);
  };
  Object.assign(ACT,{
    nhgroup:function(d){state(store()).group=groupNames[Number(d.v)]||'';},
    nhfocus:function(d){var h=state(store());if(by[d.v]){
      h.focus=d.v;h.template='';h.preview=false;
      if(window.matchMedia&&window.matchMedia('(max-width:930px)').matches)requestAnimationFrame(function(){
        var card=document.querySelector('.nh-detail');if(card)card.scrollIntoView({block:'start'});
      });
    }},
    nhtoggle:function(d){var h=state(store());if(h.busy||!by[d.v])return;var i=h.ids.indexOf(d.v);if(i>=0)h.ids.splice(i,1);else if(h.ids.length<NL)h.ids.push(d.v);else toast('Escolha até '+NL+' perfis.');},
    nhprimary:function(d){var h=state(store()),i=h.ids.indexOf(d.v);if(!h.busy&&i>0)h.ids.unshift(h.ids.splice(i,1)[0]);},
    nhdesign:function(d){var h=state(store());if(!h.busy&&designKeys(by[h.focus]).indexOf(d.v)>=0)h.template=d.v;},
    nhpreview:function(){var h=state(store());h.preview=!h.preview;},
    nhpizza:function(){ACT.tab({v:'recursos'});requestAnimationFrame(function(){var p=document.getElementById('pzcard');if(p)p.scrollIntoView({block:'start'});});},
    nhapply:function(d){
      var s=store(),h=state(s),r=by[h.focus],mode=d.v;
      if(h.busy||s.tipo!=='comida'||!r)return 'nav';
      var msg;
      if(mode==='profiles'){if(!h.ids.length)return 'nav';s.nicheProfiles=h.ids.slice();msg='Perfis atualizados. Os grupos sugeridos já aparecem ao editar um item.';}
      if(mode==='cats'){var c=addCats(s,r.categories);if(!c.added){toast('Essas categorias já estão no seu cardápio.');return 'nav';}msg='Categorias adicionadas ao cardápio.';}
      if(mode==='design'){
        if(designKeys(r).indexOf(h.template)<0)return 'nav';
        s.template=h.template;
        var t=TPL[h.template];if(t.pal)s.pal={p:t.pal.p,a:t.pal.a,bg:t.pal.bg,tx:t.pal.tx};
        msg='Visual atualizado. Produtos, pedidos, QR Codes e entrega não mudaram.';
      }
      if(mode==='drafts'){
        var ps=s.prods||[],ds=(r.drafts||[]).filter(function(d){return !ps.some(function(p){return key(p.n)===key(d.name);});});
        if(!ds.length){toast('Os exemplos deste perfil já existem no cardápio.');return 'nav';}
        if(s.plano!=='Essencial'&&ps.length+ds.length>15){toast('No teste grátis há espaço para 15 produtos, incluindo rascunhos.');return 'nav';}
        var map=addCats(s,ds.map(function(d){return d.category;})).map;
        s.prods=ps.concat(ds.map(function(d){return product(s,r,d,map[key(d.category)],false);}));
        msg=ds.length+' '+(ds.length===1?'item adicionado':'itens adicionados')+' como rascunho no Cardápio.';
      }
      if(!msg)return 'nav';
      h.busy=true;save();render();
      Promise.resolve(window.mvSync?window.mvSync():true).then(function(ok){if(ok===true)toast(msg);})
        .catch(function(){toast('Não foi possível salvar. Atualize a loja e tente novamente.');})
        .finally(function(){h.busy=false;if(UI.tab==='nichos')render();});
      return 'nav';
    }
  });
  if(typeof document!=='undefined'&&window.MV_MODE==='painel')document.addEventListener('DOMContentLoaded',function(){
    if(['inicio','catalogo','menu','nichos','aparencia'].indexOf(UI.tab)>=0||location.hash==='#cadastro')render();
  },{once:true});
})();
