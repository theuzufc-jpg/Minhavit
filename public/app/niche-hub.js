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
      if(r&&s.tipo==='comida'){
        s.nicheProfiles=[r.id];
        if(w.exemplo && Array.isArray(r.drafts) && r.drafts.length){
          var categories=Object.create(null);
          s.cats=[]; s.prods=r.drafts.slice(0,15).map(function(d){
            if(!categories[d.category]){
              categories[d.category]='nc'+(s.cats.length+1);
              s.cats.push({id:categories[d.category],n:d.category});
            }
            return {id:'n'+uid(),n:d.name,d:d.description,cat:categories[d.category],preco:d.price,
              img:'svg:copo:'+s.pal.p,grupos:JSON.parse(JSON.stringify(d.groups||[])),
              ativo:false,nicheDraft:true};
          });
        }
      }
      if(w.exemplo) s.prods=(s.prods||[]).slice(0,15);
      if(w.exemplo) (s.prods||[]).forEach(function(p){
        p.ativo=false; p.nicheDraft=true;
        delete p.mt; delete p.bancada; delete p.modelJob;
      });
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
      (s.nicheSuggestions === true ? choices(s) : []).forEach(function(id){(groupsByNiche[id]||[]).forEach(function(entry){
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
      UI.nicheHub={shop:s.id,ids:active,extra:'',open:{},busy:false};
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
  function insertAfter(html,pattern,content) {
    if(!content)return html;
    return pattern.test(html)?html.replace(pattern,function(hit){return hit+content;}):content+html;
  }
  var oldConfig=pConfig;
  pConfig=function(s){
    var html=oldConfig(s), on=s.nicheSuggestions===true;
    if(s.tipo!=='comida')return html;
    var controls='<section class="card"><div class="row" style="justify-content:space-between"><div><h3>Sugestões por tipo de negócio</h3><p class="mut">Quando ligadas, você recebe sugestões de adicionais ao editar um produto. Nenhum item ou design é alterado.</p></div><button type="button" class="sw'+(on?' on':'')+'" role="switch" aria-label="Sugestões por tipo de negócio" aria-checked="'+on+'" data-act="nhtoggle"></button></div>'+ (on?profilesPanel(s):'')+'</section>';
    return insertAfter(html, /<h2[^>]*>Ajustes<\/h2>/, controls);
  };
  ACT.nhtoggle=function(){var s=store();s.nicheSuggestions=s.nicheSuggestions!==true;save();};
  var oldSet=setIn;setIn=function(k,v,ch){
    if(/^niche\.(primary|extra)$/.test(k)){
      var h=state(store());if(h.busy||store().nicheSuggestions!==true)return;
      if(k==='niche.primary'&&by[v]){
        h.ids=[v].concat((h.ids.indexOf(v)>0?h.ids:h.ids.slice(1)).filter(function(id){return id!==v;})).slice(0,NL);
      }
      if(k==='niche.extra')h.extra=by[v]?v:'';
      render();return;
    }
    return oldSet(k,v,ch);
  };
  Object.assign(ACT,{
    nhopen:function(d){var h=state(store());if(d.v==='profiles')h.open.profiles=!h.open.profiles;},
    nhadd:function(){var h=state(store());if(h.busy||!by[h.extra])return;if(h.ids.indexOf(h.extra)>=0){toast('Esse tipo já foi escolhido.');return;}if(h.ids.length<NL)h.ids.push(h.extra);h.extra='';},
    nhremove:function(d){var h=state(store()),i=h.ids.indexOf(d.v);if(!h.busy&&i>0)h.ids.splice(i,1);},
    nhapply:function(d){
      var s=store(),h=state(s);
      if(d.v!=='profiles'||h.busy||s.tipo!=='comida'||s.nicheSuggestions!==true||!h.ids.length)return 'nav';
      s.nicheProfiles=h.ids.slice();h.busy=true;save();render();
      Promise.resolve(window.mvSync?window.mvSync():true).then(function(ok){if(ok===true)toast('Tipos salvos. Os adicionais sugeridos aparecem ao editar o item.');})
        .catch(function(){toast('Não foi possível salvar. Atualize a loja e tente novamente.');})
        .finally(function(){h.busy=false;if(UI.tab==='config')render();});
      return 'nav';
    }
  });
  if(typeof document!=='undefined'&&window.MV_MODE==='painel')document.addEventListener('DOMContentLoaded',function(){
    if(['inicio','catalogo','menu','config','aparencia'].indexOf(UI.tab)>=0||location.hash==='#cadastro')render();
  },{once:true});
})();
