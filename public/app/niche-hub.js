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

  // The former central is no longer a page. Restore old sessions in Ajustes.
  if(UI.tab==='nichos')UI.tab='config';

  function state(s){
    if(!UI.nicheHub||UI.nicheHub.shop!==s.id){
      var active=choices(s);
      var preset=active[0]||C[0].id;
      UI.nicheHub={shop:s.id,ids:active,menuProfile:preset,lookProfile:preset,extra:'',template:'',preview:false,open:{},busy:false};
    }
    return UI.nicheHub;
  }
  function menuOptions(value,placeholder){
    return (placeholder?'<option value="">'+esc(placeholder)+'</option>':'')+groupNames.map(function(g){
      return '<optgroup label="'+esc(g)+'">'+C.concat(other).filter(function(n){return n.group===g;}).map(function(n){
        return '<option value="'+esc(n.id)+'"'+(value===n.id?' selected':'')+'>'+esc(n.name)+'</option>';
      }).join('')+'</optgroup>';
    }).join('');
  }
  function folded(s,key,title,note,expanded){
    var h=state(s),open=!!h.open[key];
    return '<section class="nh-piece" aria-label="'+esc(title)+'"><button type="button" class="nh-piece-toggle" data-act="nhopen" data-v="'+key+'" aria-expanded="'+open+'"><span><b>'+esc(title)+'</b><small>'+esc(note)+'</small></span><span class="nh-piece-plus" aria-hidden="true">'+(open?'−':'+')+'</span></button>'+
      (open?'<div class="nh-piece-body">'+expanded()+'</div>':'')+'</section>';
  }
  function profilesPanel(s){
    var h=state(s), active=choices(s);
    return folded(s,'profiles','Tipo de negócio',active.length?active.map(function(n){return by[n].name;}).join(' · '):'Escolha como sua loja vende',function(){
      var pending=h.busy?' disabled':'';
      return '<label class="lbl">Tipo principal<select class="inp" data-in="niche.primary" aria-label="Tipo principal"'+pending+'>'+menuOptions(h.ids[0],'Escolha um tipo de negócio')+'</select></label>'+
        '<div class="nh-chips">'+h.ids.slice(1).map(function(id){return '<span>'+esc(by[id].name)+'<button type="button" data-act="nhremove" data-v="'+id+'" aria-label="Remover '+esc(by[id].name)+'"'+pending+'>×</button></span>';}).join('')+'</div>'+
        '<div class="nh-inline"><label class="lbl">Também vendo como<select class="inp" data-in="niche.extra" aria-label="Também vendo como"'+pending+'>'+menuOptions(h.extra,'Escolha outro tipo')+'</select></label><button type="button" class="btn sm" data-act="nhadd"'+(!h.extra||h.ids.length>=NL||h.busy?' disabled':'')+'>Combinar</button></div>'+
        '<p>Combine até '+NL+' tipos. O painel sugere opções pros seus itens sem mexer nos produtos publicados.</p><button type="button" class="btn p" data-act="nhapply" data-v="profiles"'+(!h.ids.length||h.busy?' disabled':'')+'>Salvar tipos de negócio</button>';
    });
  }
  function extrasPanel(s){
    var h=state(s);
    return folded(s,'catalog','Categorias e exemplos','Itens de exemplo ficam desativados até você publicar.',function(){
      var r=by[h.menuProfile]||C[0], pending=h.busy?' disabled':'';
      var examples=(r.drafts||[]).map(function(d){
        return '<li><span><b>'+esc(d.name)+'</b><small>'+esc((d.groups||[]).map(function(g){return g.n;}).join(' · ')||d.category)+'</small></span><b>'+esc(brl(d.price))+(d.weight?' / kg':'')+'</b></li>';
      }).join('');
      return '<label class="lbl">Tipo de negócio<select class="inp" data-in="niche.catalog" aria-label="Tipo de negócio"'+pending+'>'+menuOptions(r.id)+'</select></label>'+
        '<div class="nh-chips">'+r.categories.map(function(c){return '<span>'+esc(c)+'</span>';}).join('')+'</div>'+
        '<button type="button" class="btn sm" data-act="nhapply" data-v="cats"'+pending+'>Adicionar categorias</button>'+
        (examples?'<ul class="nh-examples">'+examples+'</ul><button type="button" class="btn sm" data-act="nhapply" data-v="drafts"'+pending+'>Adicionar exemplos como rascunho</button>':'')+
        '<p>Complementos e horários podem ser ajustados ao editar cada item.</p>';
    });
  }
  function designsPanel(s){
    var h=state(s);
    return folded(s,'appearance','Modelos recomendados','Veja designs que combinam com o seu tipo de negócio.',function(){
      var r=by[h.lookProfile]||C[0],ts=designKeys(r),pending=h.busy?' disabled':'';
      return '<label class="lbl">Tipo de negócio<select class="inp" data-in="niche.look" aria-label="Tipo de negócio"'+pending+'>'+menuOptions(r.id)+'</select></label>'+
       (ts.length?'<div class="nh-designs" aria-label="Sugestões de design">'+ts.map(function(t){
        var p=TPL[t];return '<button type="button" class="nh-design" data-act="nhdesign" data-v="'+esc(t)+'" aria-pressed="'+(h.template===t)+'"'+pending+'><span>'+swatches(p.pal||r.pal)+'</span><b>'+esc(p.nome||'Modelo')+'</b></button>';
       }).join('')+'</div><div class="nh-actions"><button type="button" class="btn sm" data-act="nhpreview" aria-expanded="'+!!h.preview+'"'+pending+'>'+(h.preview?'Fechar prévia':'Ver prévia com exemplos')+'</button><button type="button" class="btn p sm" data-act="nhapply" data-v="design"'+(!h.template||h.busy?' disabled':'')+'>Aplicar modelo e cores</button></div>':'<p>Para este tipo, escolha qualquer design na lista de modelos abaixo.</p>')+
       (h.preview&&ts.length?'<div class="nh-preview"><b>Prévia com produtos fictícios</b><div class="phone">'+renderLoja(sampleStore(s,r,h.template||ts[0]),true)+'</div></div>':'');
    });
  }

  function insertAfter(html,pattern,content) {
    if(!content)return html;
    return pattern.test(html)?html.replace(pattern,function(hit){return hit+content;}):content+html;
  }
  var oldCatalog=pCatalogo;
  pCatalogo=function(s){
    var h=oldCatalog(s);return s.tipo==='comida'?
      insertAfter(h, /data-act="newprod"[^>]*>[\s\S]*?<\/button>\s*<\/div>\s*<\/div>/,extrasPanel(s)):h;
  };
  var oldConfig=pConfig;
  pConfig=function(s){
    var h=oldConfig(s);return s.tipo==='comida'?
      insertAfter(h, /<h2[^>]*>Ajustes<\/h2>/,profilesPanel(s)):h;
  };
  var oldAppearance=pAparencia;
  pAparencia=function(s){
    var h=oldAppearance(s);return s.tipo==='comida'&&(!UI.apsub||UI.apsub==='modelo')?
      insertAfter(h, /<div class="apsub apsub-editor"[^>]*>[\s\S]*?<\/div>/,designsPanel(s)):h;
  };
  var oldSet=setIn;setIn=function(k,v,ch){
    if(/^niche\.(primary|extra|catalog|look)$/.test(k)){
      var h=state(store());if(h.busy)return;
      if(k==='niche.primary'&&by[v]){
        h.ids=[v].concat((h.ids.indexOf(v)>0?h.ids:h.ids.slice(1)).filter(function(id){return id!==v;})).slice(0,NL);
      }
      if(k==='niche.extra')h.extra=by[v]?v:'';
      if(k==='niche.catalog'&&by[v])h.menuProfile=v;
      if(k==='niche.look'&&by[v]){h.lookProfile=v;h.template='';h.preview=false;}
      render();return;
    }
    return oldSet(k,v,ch);
  };
  Object.assign(ACT,{
    nhopen:function(d){var h=state(store());if(['profiles','catalog','appearance'].indexOf(d.v)>=0)h.open[d.v]=!h.open[d.v];},
    nhadd:function(){var h=state(store());if(h.busy||!by[h.extra])return;if(h.ids.indexOf(h.extra)>=0){toast('Esse tipo já foi escolhido.');return;}if(h.ids.length<NL)h.ids.push(h.extra);h.extra='';},
    nhremove:function(d){var h=state(store()),i=h.ids.indexOf(d.v);if(!h.busy&&i>0)h.ids.splice(i,1);},
    nhdesign:function(d){var h=state(store());if(!h.busy&&designKeys(by[h.lookProfile]).indexOf(d.v)>=0)h.template=d.v;},
    nhpreview:function(){var h=state(store());h.preview=!h.preview;},
    nhapply:function(d){
      var s=store(),h=state(s),mode=d.v;
      var r=by[mode==='design'?h.lookProfile:h.menuProfile];
      if(h.busy||s.tipo!=='comida'||!r)return 'nav';
      var msg;
      if(mode==='profiles'){if(!h.ids.length)return 'nav';s.nicheProfiles=h.ids.slice();h.menuProfile=h.lookProfile=h.ids[0];h.template='';h.preview=false;msg='Perfis atualizados. Os grupos sugeridos já aparecem ao editar um item.';}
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
        .finally(function(){h.busy=false;if(['catalogo','aparencia','config'].indexOf(UI.tab)>=0)render();});
      return 'nav';
    }
  });
  if(typeof document!=='undefined'&&window.MV_MODE==='painel')document.addEventListener('DOMContentLoaded',function(){
    if(['inicio','catalogo','menu','config','aparencia'].indexOf(UI.tab)>=0||location.hash==='#cadastro')render();
  },{once:true});
})();
