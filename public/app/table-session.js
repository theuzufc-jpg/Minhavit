/* Real table orders use an active check and PIN, independently of delivery checkout. */
(function(){
 var r=window.MV_REAL;
 if(!r||window.MV_IS_DEMO)return;
 var paymentName=pagNome;
 pagNome=function(m){return m==='comanda'?'Na comanda da mesa':paymentName(m);};
 if(window.MV_MODE==='pedido'&&r.order&&r.order.entrega&&r.order.entrega.mesa&&r.store){
  var prior=VIEWS.pedido;
  VIEWS.pedido=function(){return '<div class="wrap" style="padding-top:12px"><a class="btn" href="/loja/'+encodeURIComponent(r.store.slug)+'?mesa='+encodeURIComponent(r.order.entrega.mesa)+'">Voltar ao cardápio da mesa</a></div>'+prior();};
 }
 if(window.MV_MODE!=='loja'||!r.mesa||!r.store)return;
 var slug=r.store.slug, mesa=Number(r.mesa), key='mv-table-access:'+slug+':'+mesa, token='', busy=false, state='loading', joined=false, waiter=false, fault='', pin='', pick='';
 try{token=localStorage.getItem(key)||'';}catch(e){}
 var endpoint='/api/app/mesa', query='?slug='+encodeURIComponent(slug)+'&mesa='+mesa;
 async function api(url,body){
  var res=await fetch(url,{cache:'no-store',method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  var data=await res.json().catch(function(){return {};});
  if(!res.ok){var e=new Error(data.error||'Não foi possível consultar a mesa.');e.status=res.status;throw e;}
  return data;
 }
 function setToken(t){token=t;try{if(t)localStorage.setItem(key,t);else localStorage.removeItem(key);}catch(e){}}
 function paint(){if(UI.mesa===mesa)render();}
 function send(action,extra){return api(endpoint,Object.assign({slug:slug,mesa:mesa,action:action,token:token},extra));}
 var checking=false;
 async function refresh(){
  if(checking||busy||!UI.mesa||document.hidden)return;
  checking=true;
  var before=[state,joined,waiter].join('|');
  try{
   var st=await api(endpoint+query);
   state=st.state;
   if(state==='closed'){joined=false;waiter=false;setToken('');}
   else if(token){
    try{var j=await send('status');joined=true;waiter=j.waiter;state=j.state;}
    catch(e){if(e.status===403||e.status===409){joined=false;waiter=false;setToken('');}else throw e;}
   }
  }catch(e){if(state==='loading')state='unavailable';}
  finally{checking=false;if(before!==[state,joined,waiter].join('|'))paint();}
 }
 function feedback(){return fault?'<p role="alert" class="mv-table-error">'+esc(fault)+'</p>':'';}
 function controls(){
  var line=state==='loading'?'Consultando atendimento…':state==='unavailable'?'Não foi possível consultar a mesa agora.':state==='closed'?'Comanda fechada. Você pode consultar o cardápio e pedir à equipe para abrir.':state==='bill'?'Conta solicitada ou em fechamento.':'Peça pelo celular e pague no fim do atendimento.';
  var actions='';
  if(state==='unavailable'||state==='closed')actions='<button type="button" class="btn sm" data-act="tablecheck">Consultar mesa</button>';
  else if(state!=='loading'&&!joined)actions='<div class="mv-table-actions"><input id="mv-table-pin" data-in="mvtable.pin" aria-label="Código da mesa" inputmode="numeric" autocomplete="off" maxlength="6" value="'+esc(pin)+'" placeholder="Código de 6 números"><button type="button" class="btn sm p" data-act="tablejoin"'+(busy?' disabled':'')+'>Confirmar código</button></div>';
  else if(joined&&pick==='waiter')actions='<div class="mv-table-pick"><b>Por que você está chamando?</b><div>'+[['pedido','Fazer pedido'],['agua','Água ou gelo'],['talheres','Talheres ou guardanapo'],['ajuda','Outra ajuda']].map(function(r){return '<button type="button" class="btn sm" data-act="tablewaitgo" data-id="'+r[0]+'"'+(busy?' disabled':'')+'>'+r[1]+'</button>';}).join('')+'</div><button type="button" class="mv-table-cancel" data-act="tablepickx">Voltar</button></div>';
  else if(joined&&pick==='bill')actions='<div class="mv-table-pick"><b>Como você quer pagar?</b><div>'+[['pix','Pix'],['cartao','Cartão'],['dinheiro','Dinheiro']].map(function(r){return '<button type="button" class="btn sm" data-act="tablebillgo" data-id="'+r[0]+'"'+(busy?' disabled':'')+'>'+r[1]+'</button>';}).join('')+'</div><button type="button" class="mv-table-cancel" data-act="tablepickx">Voltar</button></div>';
  else if(joined)actions='<div class="mv-table-actions"><button type="button" class="btn sm" data-act="tablewait"'+(busy||waiter?' disabled':'')+'>'+(waiter?'Garçom a caminho':'Chamar garçom')+'</button><button type="button" class="btn sm p" data-act="tablebill"'+(busy||state==='bill'?' disabled':'')+'>'+(state==='bill'?'Conta solicitada':'Pedir a conta')+'</button></div>';
  return '<section class="mv-table"><div><small>ATENDIMENTO NO SALÃO</small><strong>Mesa '+mesa+'</strong><p>'+line+'</p></div>'+actions+feedback()+'</section>';
 }
 var oldNote=closedNote;
 closedNote=function(s){return (UI.mesa===mesa?'<div class="wrap">'+controls()+'</div>':'')+oldNote(s);};
 var oldCheckout=ACT.checkout;
 ACT.checkout=function(d){
  if(UI.mesa!==mesa)return oldCheckout(d);
  UI.sheet=null;UI.ckStep='table-session';window.scrollTo(0,0);void refresh();
 };
 var oldRender=renderCheckout;
 renderCheckout=function(s){
  if(UI.ckStep!=='table-session'||UI.mesa!==mesa)return oldRender(s);
  var cart=UI.cart.filter(function(i){return i.sid===s.id;});
  return '<div class="ck"><button type="button" class="btn" data-act="ckback">Voltar ao cardápio</button><h1>Pedido da Mesa '+mesa+'</h1>'+controls()+ '<div class="bx"><h3>Seu pedido</h3>'+cart.map(function(i){return '<div class="mv-table-line"><span>'+i.qtd+'× '+esc(i.n)+'</span><strong>'+brl((i.preco+i.extra)*i.qtd)+'</strong></div>';}).join('')+'<div class="mv-table-line"><strong>Total deste pedido</strong><strong>'+brl(cartTotal(s))+'</strong></div></div>'+(joined&&state==='open'&&cart.length?'<button type="button" class="go btn p" data-act="tableplace"'+(busy?' disabled':'')+'>'+(busy?'Enviando…':'Enviar para a cozinha')+'</button>':'')+'</div>';
 };
 document.addEventListener('input',function(e){if(e.target.id==='mv-table-pin'){pin=e.target.value.replace(/\D/g,'').slice(0,6);e.target.value=pin;}});
 document.addEventListener('keydown',function(e){if(e.target.id==='mv-table-pin'&&e.key==='Enter'){e.preventDefault();ACT.tablejoin();}});
 ACT.tablecheck=function(){void refresh();return 'nav';};
 ACT.tablejoin=function(){
  if(busy)return 'nav';
  if(!/^\d{6}$/.test(pin)){fault='Digite o código de seis números informado pela equipe.';paint();return 'nav';}
  busy=true;fault='';paint();
  send('join',{pin:pin}).then(function(j){setToken(j.token);joined=true;pin='';}).catch(function(e){fault=e.message;}).finally(function(){busy=false;paint();void refresh();});
  return 'nav';
 };
 function call(action,extra){if(busy||!joined)return 'nav';busy=true;fault='';pick='';paint();
  send(action,extra).then(function(j){state=j.state;waiter=j.waiter;toast(action==='bill'?'Conta solicitada.':'Garçom chamado.');}).catch(function(e){fault=e.message;}).finally(function(){busy=false;paint();void refresh();});
  return 'nav';}
 ACT.tablewait=function(){pick='waiter';paint();return 'nav';};ACT.tablebill=function(){pick='bill';paint();return 'nav';};ACT.tablepickx=function(){pick='';paint();return 'nav';};ACT.tablewaitgo=function(d){return call('waiter',{reason:d.id});};ACT.tablebillgo=function(d){return call('bill',{method:d.id});};
 let priorCart,priorAttempt;
 ACT.tableplace=function(){
  if(busy||!joined||state!=='open')return 'nav';
  var s=store(), cart=UI.cart.filter(function(i){return i.sid===s.id;}).map(function(i){return {pid:i.pid,qtd:i.qtd,sel:i.sel||{},v:i.v,obs:i.obs||'',gramas:i.gramas};});
  if(!cart.length)return 'nav';
  busy=true;fault='';paint();
  if(priorCart!==JSON.stringify(cart)){priorCart=JSON.stringify(cart);priorAttempt=crypto.randomUUID();}
  api('/api/app/orders',{attempt:priorAttempt,slug:slug,cart:cart,ck:{modo:'mesa',mesa:mesa,pag:'comanda'},tableToken:token}).then(function(d){
   if(!d.order||!d.order.token)throw Error('Não foi possível ler a confirmação do pedido.');
   priorCart=null;UI.cart=UI.cart.filter(function(i){return i.sid!==s.id;});ST.orders.push(d.order);save();
   location.assign('/pedido/'+encodeURIComponent(d.order.token)+'?mesa='+mesa);
  }).catch(function(e){fault=e.message;busy=false;paint();void refresh();});
  return 'nav';
 };
 void refresh();setInterval(refresh,6000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)void refresh();});
})();
