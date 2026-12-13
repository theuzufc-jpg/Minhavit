/* Appearance media and independent product framing; omitted config retains legacy rendering. */
(function () {
  var shapes = {square:'Quadrada', round:'Redonda', wide:'Destaque horizontal', portrait:'Vertical'};
  var sizes = {square:'1 / 1',round:'1 / 1',wide:'16 / 9',portrait:'4 / 5'};
  var lim = function (v, fallback) {return v == null || !Number.isFinite(+v) ? fallback : Math.max(0,Math.min(100,Math.round(+v)));};
  function frame(cfg) {
    cfg=cfg||{};return {fit:cfg.fit==='contain'?'contain':'cover',x:lim(cfg.x,50),y:lim(cfg.y,50),shape:Object.hasOwn(shapes,cfg.shape)?cfg.shape:''};
  }
  function decl(cfg) {var f=frame(cfg);return 'object-fit:'+f.fit+'!important;object-position:'+f.x+'% '+f.y+'%!important;';}
  function mediaTag(store, image, config, width, isLogo) {
    if(!image)return '<span class="mv-media-empty">Nenhuma imagem enviada</span>';
    return '<img src="'+esc(image)+'" alt="'+(isLogo?'Logo enviada':'')+'" width="'+width+'" style="'+decl(config)+'">';
  }
  function videoTag(b,controls) {
    if(!b.video)return '';
    var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return '<video class="mv-cover-video" src="'+esc(b.video)+'"'+(b.img||b.oldimg?' poster="'+esc(b.img||b.oldimg)+'"':'')+' muted playsinline loop preload="metadata" style="'+decl(b.frame)+'" aria-label="Vídeo da capa"'+(controls||reduced?' controls':' autoplay')+'></video>';
  }
  function prefs(key,current,shapePref) {
    var f=frame(current);
    return '<div class="mv-media-prefs"><label class="lbl">Enquadramento<select class="inp" data-in="mvm.'+key+'.fit"><option value="cover">Preencher</option><option value="contain"'+(f.fit==='contain'?' selected':'')+'>Mostrar inteira</option></select></label>'+
      (shapePref?'<label class="lbl">Formato<select class="inp" data-in="mvm.'+key+'.shape"><option value="">Do modelo</option>'+Object.keys(shapes).map(function(k){return '<option value="'+k+'"'+(f.shape===k?' selected':'')+'>'+shapes[k]+'</option>';}).join('')+'</select></label>':'')+
      '<label class="lbl">Posição horizontal<input type="range" min="0" max="100" value="'+f.x+'" data-in="mvm.'+key+'.x"></label><label class="lbl">Posição vertical<input type="range" min="0" max="100" value="'+f.y+'" data-in="mvm.'+key+'.y"></label></div>';
  }
  function block(s,kind) {
    var isLogo=kind==='logo', b=isLogo?s.logo:s.banner, im=b.img||b.oldimg;
    var actions=isLogo?(b.img?'<button class="btn sm" type="button" data-act="mvmclear" data-v="logo">Remover imagem</button>':''):
      '<label class="btn sm mv-file">Enviar vídeo<input type="file" accept="video/mp4,video/webm" data-cover-video></label>'+
      (b.video?'<button class="btn sm" type="button" data-act="mvmvideo">'+(b.tipo==='video'?'Voltar para a foto':'Usar o vídeo como capa')+'</button><button class="btn sm" type="button" data-act="mvmclear" data-v="video">Remover vídeo</button>':'');
    return '<section class="mv-media" data-mv-editor="'+kind+'"><div class="mv-media-title"><b>'+ (isLogo?'Sua logo':b.tipo==='video'?'Seu vídeo de capa':'Sua foto de capa')+'</b><span class="mv-live-tag">Ao vivo</span></div><div class="mv-media-preview '+(isLogo?'mv-logo-preview':'')+'">'+(!isLogo&&b.tipo==='video'&&b.video?videoTag(b,true):mediaTag(s,im,b.frame,isLogo?128:360,isLogo))+'</div>'+
      '<div class="row">'+actions+'</div>'+((im||b.video)?prefs(kind,b.frame,false)+'<small class="mut" data-mv-frame-hint></small>':'')+(!isLogo?'<small class="mut">MP4 ou WebM, até 12 MB. O vídeo toca sem som na capa.</small>':'')+'</section>';
  }
  var appearance=pAparencia;
  pAparencia=function(s){
    var html=appearance(s), k=UI.apsub;
    if(k!=='logo'&&k!=='capa')return html;
    return html.replace(/(<h3[^>]*>(?:Logo|Banner e textos)<\/h3>)/,function(tag){return tag+block(s,k==='logo'?'logo':'banner');});
  };
  var logos=logoSVG;
  logoSVG=function(s,sz){
    var h=logos(s,sz);
    return s.logo&&s.logo.img?h.replace('<img ', '<img data-mv-frame="logo" ').replace('style="','style="'+decl(s.logo.frame)):h;
  };
  // Consume the model's actual cover slot when it renders the custom image. On
  // text-only designs a video banner gets its own slot before the model header.
  Object.keys(HERO).forEach(function(k){
    var hero=HERO[k];
    HERO[k]=function(s){
      var b=s.banner||{}, html=hero(s);
      if(b.tipo==='padrao')return html;
      var chosen=b.img||b.oldimg, hit=false;
      if(chosen){html=html.replace(/<img\b[^>]*>/g,function(tag){
        if(hit||(tag.indexOf('src="'+esc(chosen)+'"')<0&&tag.indexOf('src="'+esc(chosen.split('#')[0])+'"')<0)||/\bfg-art\b/.test(tag))return tag;
        hit=true;
        if(b.tipo==='video'&&b.video){
          var style=(tag.match(/ style="([^"]*)"/)||[])[1]||'', classes=(tag.match(/ class="([^"]*)"/)||[])[1]||'';
          return videoTag(b,false).replace('<video ', '<video data-mv-frame="banner" ').replace('class="mv-cover-video"','class="mv-cover-video '+classes+'"').replace('style="','style="'+style+';');
        }
        tag=tag.replace('<img ', '<img data-mv-frame="banner" ');
        if(!b.frame)return tag;
        return tag.indexOf('style="')>=0?tag.replace('style="','style="'+decl(b.frame)):tag.replace(/>$/,' style="'+decl(b.frame)+'">');
      });}
      if(!hit&&b.tipo==='video'&&b.video)return '<div class="mv-video-fallback">'+videoTag(b,false).replace('<video ', '<video data-mv-frame="banner" ')+'</div>'+html;
      return html;
    };
  });
  ACT.mvmvideo=function(){var b=store().banner;if(!b.video)return;b.tipo=b.tipo==='video'?(b.img?'foto':'padrao'):'video';save();};
  ACT.mvmclear=function(d){var s=store();if(d.v==='logo'){delete s.logo.img;delete s.logo.frame;}else{delete s.banner.video;if(s.banner.tipo==='video')s.banner.tipo=s.banner.img?'foto':'padrao';}save();};
  var setter=setIn;
  setIn=function(k,v,ch){
    var m=/^mvm\.(logo|banner|card|detail)\.(x|y|fit|shape)$/.exec(k);
    if(!m)return setter(k,v,ch);
    if(!ch)return;
    var s=store(),p=UI.edit,target;
    if(m[1]==='logo'||m[1]==='banner'){target=s[m[1]].frame||(s[m[1]].frame={});}
    else if(p){p.mediaFrames=p.mediaFrames||{};target=p.mediaFrames[m[1]]||(p.mediaFrames[m[1]]={});}
    if(!target)return;
    if(m[1]==='logo'||m[1]==='banner'){
      target[m[2]]=(m[2]==='x'||m[2]==='y')?lim(v,50):v;
      updateBrandPreview(m[1],target);save();return;
    }
    target[m[2]]=v;
    var edit=document.querySelector('.sheet [data-in="mvm.'+m[1]+'.'+m[2]+'"]');
    var sheet=edit&&edit.closest('.sheet'), sc=sheet&&sheet.scrollTop;
    render();
    var newEdit=document.querySelector('.sheet [data-in="mvm.'+m[1]+'.'+m[2]+'"]');
    if(newEdit){var newSheet=newEdit.closest('.sheet');if(newSheet&&sc)newSheet.scrollTop=sc;newEdit.focus({preventScroll:true});}
  };
  function applyFrame(media,f) {
    if(!media)return;
    media.style.setProperty('object-fit',f.fit,'important');
    media.style.setProperty('object-position',f.x+'% '+f.y+'%','important');
  }
  function updateBrandPreview(kind,prefs) {
    var editor=document.querySelector('[data-mv-editor="'+kind+'"]');
    if(!editor)return;
    var f=frame(prefs), media=editor.querySelector('.mv-media-preview > img,.mv-media-preview > video'), hint=editor.querySelector('[data-mv-frame-hint]');
    applyFrame(media,f);
    document.querySelectorAll('.phone [data-mv-frame="'+kind+'"]').forEach(function(photo){applyFrame(photo,f);});
    if(hint){
      hint.textContent=f.fit==='contain'?'“Mostrar inteira” não corta a imagem. Use “Preencher” para ajustar o recorte.':'Arraste os controles: a prévia muda na hora no eixo em que a imagem é cortada.';
    }
    editor.querySelectorAll('input[type="range"]').forEach(function(input){
      input.setAttribute('aria-valuetext',input.value+'%');
    });
  }
  document.addEventListener('input',function(e){
    var el=e.target;
    if(!el.matches||!el.matches('input[type="range"][data-in^="mvm."]'))return;
    var brand=el.closest('[data-mv-editor]');
    if(brand){
      var kind=brand.dataset.mvEditor, key='mvm.'+kind+'.';
      updateBrandPreview(kind,{fit:brand.querySelector('[data-in="'+key+'fit"]').value,x:brand.querySelector('[data-in="'+key+'x"]').value,y:brand.querySelector('[data-in="'+key+'y"]').value});
      return;
    }
    var panel=el.closest('details')||el.closest('.mv-media');
    var inputs=panel&&panel.querySelectorAll('input[type="range"][data-in^="mvm."]');
    var preview=panel&&panel.querySelector('img,video');
    if(preview&&inputs.length===2)preview.style.setProperty('object-position',(+inputs[0].value)+'% '+(+inputs[1].value)+'%','important');
  });
  document.addEventListener('change',function(e){
    var el=e.target;
    if(el.matches&&el.matches('input[type="range"][data-in^="mvm."]'))setIn(el.dataset.in,el.value,true);
  });
  document.addEventListener('change',function(e){
    var el=e.target;
    if(!el.matches||!el.matches('[data-cover-video]')||!el.files.length)return;
    var f=el.files[0], s=store(), type=f.type, app=window.MV_REAL||{};
    if(!['video/mp4','video/webm'].includes(type)||f.size>12*1024*1024){toast('Use um vídeo MP4 ou WebM de até 12 MB.');return;}
    if(!window.mvApi||!app.supabaseUrl)return;
    var id=s.id;el.disabled=true;toast('Enviando vídeo…');
    window.mvApi('/api/painel/upload',{body:{contentType:type}}).then(function(u){
      return fetch(app.supabaseUrl+'/storage/v1/object/upload/sign/public/'+u.path+'?token='+encodeURIComponent(u.token),{method:'PUT',headers:{'Content-Type':type,'x-upsert':'false'},body:f}).then(function(r){
        if(!r.ok)throw new Error('Não foi possível enviar o vídeo.');
        var current=store();if(!current||current.id!==id)throw new Error('A loja mudou antes de salvar. Envie o vídeo de novo.');
        var b=current.banner;b.video=u.url;b.tipo='video';save();return window.mvSync?window.mvSync():true;
      });
    }).then(function(ok){if(ok)toast('Vídeo de capa salvo.');}).catch(function(e){toast(e.message);}).finally(function(){render();});
  });
  var edit=editHTML;
  editHTML=function(){
    var h=edit(),p=UI.edit;
    if(!p)return h;
    var img=pImgs(p)[0], f=p.mediaFrames||{};
    if(!img||img.indexOf('svg:')===0)return h;
    return h.replace(/(<div class="row" style="justify-content:space-between;margin-top:8px">)/,function(mark){
      return '<div class="mv-media"><h3>Como a foto aparece</h3><p class="mut">Ajuste a mesma foto para a vitrine e para a tela que abre ao tocar.</p>'+['card','detail'].map(function(k){
        var v=frame(f[k]);return '<details'+(UI.mvMediaPanel===k?' open':'')+'><summary>'+ (k==='card'?'No cardápio':'Ao abrir o produto')+'</summary><div class="mv-preview-product" style="aspect-ratio:'+(sizes[v.shape]||'4 / 3')+';border-radius:'+(v.shape==='round'?'50%':'12px')+'">'+mediaTag(store(),img.split('#')[0],v,240,false)+'</div>'+prefs(k,v,true)+'</details>';
      }).join('')+'</div>'+mark;
    });
  };
  document.addEventListener('toggle',function(e){var el=e.target;if(el.matches&&el.matches('.sheet .mv-media details')&&el.open)UI.mvMediaPanel=el.textContent.indexOf('No cardápio')===0?'card':'detail';},true);
  var baseRender=render;
  render=function(){
    baseRender();
    // Apply only to a product's own image, not category icons or the hero.
    var root=document.getElementById('app'), ov=document.getElementById('ov'), s=store();
    if(s){
      if(s.logo)updateBrandPreview('logo',s.logo.frame);
      if(s.banner)updateBrandPreview('banner',s.banner.frame);
    }
    if(root&&s&&s.prods){
      var by=new Map(s.prods.filter(function(p){return p.mediaFrames&&p.mediaFrames.card;}).map(function(p){return [p.id,p];}));
      if(by.size)root.querySelectorAll('[data-act="prod"][data-id]').forEach(function(btn){
        var p=by.get(btn.dataset.id), img=btn.querySelector('img');if(!p||!img)return;
        apply(img,p.mediaFrames.card,false);
      });
    }
    var sh=UI.sheet, own=sh&&sh.pid?store(sh.sid):null, product=own&&own.prods.find(function(p){return p.id===sh.pid;});
    if(ov&&product&&product.mediaFrames&&product.mediaFrames.detail)(ov.querySelectorAll('.gslide img').length?ov.querySelectorAll('.gslide img'):ov.querySelectorAll('.ps img[src]')).forEach(function(img){
      if(!pImgs(product).some(function(url){return img.getAttribute('src')===url.split('#')[0];}))return;
      apply(img,product.mediaFrames.detail,true);
    });

  };
  function apply(img,config,detail){
    var f=frame(config), box=img.parentElement;
    img.style.setProperty('object-fit',f.fit,'important');img.style.setProperty('object-position',f.x+'% '+f.y+'%','important');
    if(!f.shape)return;
    var target=detail&&box.classList.contains('gslide')?img:box;
    if(!detail&&target.matches('button,a'))target=img;
    target.style.setProperty('aspect-ratio',sizes[f.shape],'important');
    target.style.setProperty('border-radius',f.shape==='round'?'50%':'12px','important');
    target.style.setProperty('overflow','hidden');target.style.setProperty('height','auto','important');
    if(detail){target.style.setProperty('width',f.shape==='wide'?'100%':'min(100%, 24rem)','important');target.style.setProperty('max-height','100%');target.style.marginInline='auto';}
    if(target!==img)img.style.setProperty('height','100%','important');
  }
  if(document.readyState!=='loading')render();
  else document.addEventListener('DOMContentLoaded',function(){render();},{once:true});
})();
