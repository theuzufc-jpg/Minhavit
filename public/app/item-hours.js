/* Dias/horários de venda por item. O servidor confere de novo ao receber o pedido. */
(function () {
  if (typeof ACT === 'undefined' || typeof store !== 'function') return;
  var days=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  var short=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  var fromDay={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
  var clock=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Bahia',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function valid(s){
    return s&&s.on===true&&Array.isArray(s.dias)&&s.dias.length>0&&s.dias.length<=7&&s.dias.every(function(d){return Number.isInteger(d)&&d>=0&&d<=6;})&&
      typeof s.inicio==='string'&&typeof s.fim==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.inicio)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.fim)&&s.inicio!==s.fim;
  }
  function allowed(p,date){
    var s=p&&p.itemHours;if(!s||s.on!==true)return true;if(!valid(s))return false;
    var t={};clock.formatToParts(date||new Date()).forEach(function(v){t[v.type]=v.value;});
    var d=fromDay[t.weekday], hm=t.hour+':'+t.minute, dias=s.dias;
    return s.inicio<s.fim?dias.includes(d)&&hm>=s.inicio&&hm<s.fim:
      (dias.includes(d)&&hm>=s.inicio)||(dias.includes((d+6)%7)&&hm<s.fim);
  }
  function hoursLabel(s){
    if(!valid(s))return 'Confirme os horários disponíveis com a loja.';
    return 'Pedidos: '+s.dias.map(function(d){return short[d];}).join(', ')+' · '+s.inicio+'–'+s.fim+(s.inicio>s.fim?' (até o dia seguinte)':'')+' · horário de Brasília.';
  }
  function current(){
    var sh=UI.sheet,s=sh&&store(sh.sid);return sh&&!sh.kind&&s&&Array.isArray(s.prods)?{p:s.prods.find(function(p){return p.id===sh.pid;}),s:s,sh:sh}:null;
  }
  if(typeof editHTML==='function'){
    var editor=editHTML;
    editHTML=function(){
      var h=editor.apply(this,arguments),p=UI.edit,s=store();if(!p||!h||!s||s.tipo!=='comida')return h;
      var sc=p.itemHours, on=!!(sc&&sc.on===true), daysOn=on&&Array.isArray(sc.dias)?sc.dias:[];
      var ui='<fieldset class="mv-item-hours"><legend>Quando este item aceita pedidos</legend><p>Controle a disponibilidade por dia e horário. Não altera o estoque nem reserva horários de retirada.</p>'+
        '<button type="button" class="btn sm" data-act="mih-toggle" aria-pressed="'+on+'">'+(on?'Desativar dias e horários':'Definir dias e horários')+'</button>'+
        (on?'<div class="mv-item-days" aria-label="Dias de venda">'+days.map(function(day,i){return '<button type="button" class="btn sm" data-act="mih-day" data-v="'+i+'" aria-label="'+day+'" aria-pressed="'+daysOn.includes(i)+'">'+short[i]+'</button>';}).join('')+'</div>'+
          '<div class="mv-item-times"><label class="lbl">Das<input class="inp" type="time" data-in="mih.inicio" value="'+esc(sc.inicio||'')+'"></label><label class="lbl">Até<input class="inp" type="time" data-in="mih.fim" value="'+esc(sc.fim||'')+'"></label></div><small>Horário de Brasília. Se o fim for menor que o início, ele vale no dia seguinte.</small>':'')+'</fieldset>';
      var anchor=h.lastIndexOf('<div class="row" style="justify-content:space-between;margin-top:8px">');
      return anchor>=0?h.slice(0,anchor)+ui+h.slice(anchor):h;
    };
    ACT['mih-toggle']=function(){
      if(!UI.edit)return;
      if(UI.edit.itemHours)delete UI.edit.itemHours;
      else UI.edit.itemHours={on:true,dias:[1,2,3,4,5],inicio:'10:00',fim:'14:00'};
    };
    ACT['mih-day']=function(d){
      var s=UI.edit&&UI.edit.itemHours,n=Number(d.v);if(!s||!Array.isArray(s.dias)||!Number.isInteger(n)||n<0||n>6)return;
      s.dias=s.dias.includes(n)?s.dias.filter(function(k){return k!==n;}):s.dias.concat(n).sort();
    };
    var previousSave=ACT.saveprod;
    ACT.saveprod=function(){
      var s=UI.edit&&UI.edit.itemHours;
      if(s&&s.on===true&&!valid(s)){toast('Selecione os dias e dois horários diferentes para a disponibilidade do item.');return 'nav';}
      return previousSave.apply(this,arguments);
    };
    var previousInput=setIn;
    setIn=function(k,value){
      var sc=UI.edit&&UI.edit.itemHours;
      if(sc&&(k==='mih.inicio'||k==='mih.fim')){sc[k.slice(4)]=String(value);return;}
      return previousInput.apply(this,arguments);
    };
  }

  ['addcart','pzadd','mtadd','pzsab'].forEach(function(action){
    var original=ACT[action];if(typeof original!=='function')return;
    ACT[action]=function(d){
      var c=current();if(c&&c.p){
        if(action==='pzsab'){
          var flavor=c.s.prods.find(function(x){return x.id===d.v;});
          if(flavor&&!allowed(flavor)){toast('Este sabor está fora do horário de pedidos.');return 'nav';}
        }else{
          if(!allowed(c.p)){toast('Este item está fora do horário de pedidos.');render();return 'nav';}
          if(action==='pzadd'&&c.sh.pz&&c.sh.pz.s.some(function(id){return !allowed(c.s.prods.find(function(p){return p.id===id;}));})){
            toast('Um sabor está fora do horário de pedidos. Escolha outro.');return 'nav';
          }
        }
      }
      return original.apply(this,arguments);
    };
  });
  if(typeof sheetHTML==='function'){
    var oldSheet=sheetHTML;
    sheetHTML=function(){
      var h=oldSheet.apply(this,arguments),c=current();if(!h||!c||!c.p)return h;
      var s=c.p.itemHours, slot=s&&s.on===true?hoursLabel(s):'', ok=allowed(c.p);
      if(!ok){
        h=h.replace(/<button\b(?=[^>]*\bdata-act="(?:addcart|pzadd|pzfalta|mtadd|mtfalta|apfalta)")[^>]*>[\s\S]*?<\/button>/g,'<button type="button" class="go mv-item-disabled" disabled>Fora do horário de pedidos</button>');
      }
      if(slot){var note='<p class="mv-item-hours-note"'+(ok?'':' role="status"')+'>'+esc(slot)+'</p>';
        h=h.replace(/(<h2\b[^>]*>[\s\S]*?<\/h2>)/,function(_,t){return t+note;});
      }
      if(/class="[^"]*\bpzsheet\b/.test(h)){
        h=h.replace(/<button\b[^>]*\bdata-act="pzsab"\s+data-v="([^"]+)"[^>]*>/g,function(hit,id){
          var p=c.s.prods.find(function(x){return esc(x.id)===id;});
          return p&&!allowed(p)?hit.slice(0,-1)+' disabled title="Fora do horário de pedidos">':hit;
        });
      }
      return h;
    };
  }
})();
