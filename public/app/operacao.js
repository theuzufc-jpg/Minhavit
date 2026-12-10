/* MINHAVIT · Operação de restaurantes e lojas */
(function(){
 if(typeof XT==="undefined")return;
 var staff=[],settlements=[],settledIds=[],loaded=false,loading=false;
 var staffInvites=[],staffTables=[],invitePick=[],lastInvite=null,staffEdit={},staffBusy=false,teamError="";
 var roleNames={cozinha:"Cozinha",garcom:"Garçom",caixa:"Caixa",gerente:"Gerente"};
 var days=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
 function api(url,opt){return window.mvApi?window.mvApi(url,opt):Promise.reject(Error("Abra o painel da sua loja."));}
 function load(){
  if(loading||loaded||window.MV_MODE!=="painel")return;
  loading=true;
  Promise.allSettled([api("/api/painel/equipe"),api("/api/painel/acertos")]).then(function(r){
   var team=r[0].status==="fulfilled"?r[0].value:{},payments=r[1].status==="fulfilled"?r[1].value:{};
   staff=team.staff||[];staffInvites=team.invites||[];staffTables=team.tables||[];
   teamError=r[0].status==="rejected"?r[0].reason.message:"";
   settlements=payments.settlements||[];settledIds=payments.settledIds||[];
   loading=false;loaded=true;if(UI.tab==="operacao")render();
  });
 }
 function fld(key,label,value,placeholder){
  return '<label class="lbl">'+label+'<input class="inp" data-in="op.'+key+'" value="'+esc(value==null?"":value)+'" placeholder="'+esc(placeholder||"")+'"></label>';
 }
 function product(id){return (store().prods||[]).find(function(p){return String(p.id)===String(id);});}
 function teamTables(key,picked) {
  if(!staffTables.length)return '<p class="mut">Cadastre as mesas em Recursos → Mesas e QR Code.</p>';
  return '<fieldset class="op-team-mesas"><legend>Mesas que pode atender</legend>'+
   staffTables.map(function(n){return '<label><input type="checkbox" data-op-mesa="'+n+'" data-op-member="'+key+'"'+(picked.indexOf(n)>=0?' checked':'')+'><span>Mesa '+n+'</span></label>';}).join("")+'</fieldset>';
 }
 function teamCard(cfg) {
  var role=cfg.role||"cozinha";
  return '<section class="card"><h3>Equipe e permissões</h3><p>Gere um código sem cadastrar e-mail. Cada funcionário entra na própria conta e recebe o acesso dessa função. Os códigos valem 24 horas e são de uso único.</p>'+
   (teamError?'<p class="note">Não foi possível carregar a equipe. <button class="btn sm" data-act="opstaffreload">Tentar novamente</button></p>':'')+
   (loaded&&!teamError?'<div class="op-form"><label class="lbl">Função<select class="inp" aria-label="Função" data-in="op.role">'+Object.keys(roleNames).map(function(k){return '<option value="'+k+'"'+(role===k?' selected':'')+'>'+roleNames[k]+'</option>';}).join("")+'</select></label>'+
    (role==="garcom"?teamTables("invite",invitePick)+'<small>O garçom só verá pedidos das mesas liberadas. Você pode alterar a seleção depois.</small>':"")+
    '<button class="btn p" data-act="opstaffadd"'+(staffBusy?' disabled':'')+'>Gerar código de acesso</button></div>'+
    (lastInvite?'<div class="op-team-code"><small>Código novo · copie e envie ao funcionário</small><strong>'+esc(lastInvite.code)+'</strong><button class="btn sm" data-act="copy" data-v="'+esc(lastInvite.code)+'">Copiar código</button><a href="/entrar?next=/equipe" target="_blank" rel="noopener">Abrir entrada da equipe ↗</a></div>':"")+
    '<h4>Funcionários com acesso</h4>'+
    (staff.length?staff.map(function(m){
      var editing=Object.prototype.hasOwnProperty.call(staffEdit,m.id);
      return '<div class="op-team-member"><div class="op-row"><b>'+esc(m.name)+'</b><small>'+esc(roleNames[m.role]||m.role)+(m.role==="garcom"?' · '+(m.table_numbers.length?'Mesas '+esc(m.table_numbers.join(", ")):'Nenhuma mesa liberada'):'')+'</small>'+
       (m.role==="garcom"&&!editing?'<button class="btn sm" data-act="opstaffedit" data-v="'+m.id+'">Editar mesas</button>':"")+
       '<button class="btn sm" data-act="opstaffdel" data-v="'+m.id+'">Remover</button></div>'+
       (editing?teamTables(m.id,staffEdit[m.id])+'<button class="btn sm p" data-act="opstaffsave" data-v="'+m.id+'">Salvar mesas</button> <button class="btn sm" data-act="opstaffcancel" data-v="'+m.id+'">Cancelar</button>':"")+'</div>';
    }).join(""):'<p class="mut">Ainda não há funcionários na equipe.</p>')+
    '<h4>Convites pendentes</h4>'+
    (staffInvites.length?staffInvites.map(function(m){return '<div class="op-row"><b>'+esc(roleNames[m.role]||m.role)+'</b><small>Final '+esc(m.code_suffix)+' · expira '+esc(new Date(m.expires_at).toLocaleString("pt-BR",{timeZone:"America/Bahia",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}))+'</small><button class="btn sm" data-act="opstaffrevoke" data-v="'+m.id+'">Revogar</button></div>';}).join(""):'<p class="mut">Nenhum convite pendente.</p>'):'<p class="mut">'+(teamError?"Equipe indisponível.":"Carregando equipe…")+'</p>')+
   '</section>';
 }
 function panel(s){
  load();var cfg=s.operacao||(s.operacao={}),units=s.unidades||(s.unidades=[]);
  var orders=ordersOf(s.id).filter(function(o){return !o.cancelado;});
  var paid=orders.filter(function(o){return o.pag&&(o.pag.status==="pago"||o.etapa>=4&&o.pag.status==="na entrega");});
  var revenue=paid.reduce(function(n,o){return n+o.total-(o.frete||0);},0);
  var costed=paid.filter(function(o){return o.custoCompleto===true&&typeof o.custoItens==="number";});
  var cost=costed.reduce(function(n,o){return n+o.custoItens;},0);
  var deliveries=orders.filter(function(o){return o.entrega?.tipo==="local"&&o.dbId&&o.etapa>=4&&settledIds.indexOf(o.dbId)<0;});
  return '<div class="op-page"><header class="op-hero"><span>Mypeddi · OPERAÇÃO</span><h2>Seu negócio em movimento.</h2><p>Pedidos, cozinha, equipe, pontos de retirada e margens em um só lugar.</p></header>'+
  '<div class="op-grid"><section class="card"><h3>Como receber pedidos</h3><p>O cliente preenche os dados. Você escolhe como receber a solicitação.</p>'+
  [["app","No painel","Entra em Pedidos e pode imprimir."],["whats","No WhatsApp","Abre mensagem pronta; também fica no painel."],["ambos","Cliente escolhe","Oferece as opções disponíveis."]].map(function(x){return '<button class="op-choice'+((s.fechar||"app")===x[0]?" on":"")+'" data-act="opmode" data-v="'+x[0]+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>';}).join("")+
  '</section><section class="card"><h3>Cozinha ao vivo</h3><p>Pedidos novos, em preparo e prontos, com aviso sonoro enquanto a tela estiver aberta.</p><a class="btn p" href="/equipe?loja='+encodeURIComponent(String(s.id).replace(/^s/,""))+'" target="_blank" rel="noopener">Abrir tela da equipe ↗</a><p>Gere um código abaixo para cada funcionário entrar com sua conta.</p></section></div>'+
  '<section class="card"><h3>Margem estimada</h3><p>Vendas menos custo dos itens cadastrado no momento do pedido. Frete, impostos, adicionais e outras despesas não entram.</p><div class="op-kpis"><span>Vendas sem frete <b>'+brl(revenue)+'</b></span><span>Custo conhecido <b>'+brl(cost)+'</b></span><span>Margem <b>'+(paid.length&&costed.length===paid.length?brl(revenue-cost):"Cadastre custos")+'</b></span></div>'+
  (costed.length<paid.length?'<p>Pedidos sem custo completo não entram na margem.</p>':"")+
  '<div class="op-products">'+(s.prods||[]).map(function(p){var a=p.promoAgenda||{};
   return '<div class="op-product"><div class="op-name">'+prodImg(p.img,p.n)+'<div><b>'+esc(p.n)+'</b><small>'+brl(p.preco)+(p.porPeso?" / kg":" / un.")+'</small></div></div><div class="op-fields">'+
   fld("cost."+p.id,p.porPeso?"Custo por kg":"Custo por unidade",p.custoCentavos?money(p.custoCentavos):"","0,00")+
   (s.tipo==="comida"?'<button class="op-toggle'+(p.porPeso?" on":"")+'" data-act="opweight" data-id="'+esc(p.id)+'">Vender por peso '+(p.porPeso?"✓":"")+'</button>':"")+
   (p.porPeso?'<label class="lbl">Passo de peso<select class="inp" data-in="op.step.'+esc(p.id)+'">'+[50,100,250,500].map(function(n){return '<option value="'+n+'"'+(Number(p.passoGramas||100)===n?" selected":"")+'>'+n+' g</option>';}).join("")+'</select></label>':"")+
   (p.promo&&p.promo<p.preco?'<div class="op-schedule"><button class="op-toggle'+(a.on?" on":"")+'" data-act="opschedule" data-id="'+esc(p.id)+'">Promoção com dia e horário '+(a.on?"✓":"")+'</button>'+(a.on?'<div class="op-days">'+days.map(function(d,i){return '<button class="chip'+((a.dias||[]).indexOf(i)>=0?" on":"")+'" data-act="opday" data-id="'+esc(p.id)+'" data-v="'+i+'">'+d+'</button>';}).join("")+'</div>'+fld("start."+p.id,"Começa",a.inicio||"10:00")+fld("end."+p.id,"Termina",a.fim||"18:00"):"")+'</div>':"")+
   '</div></div>';}).join("")+'</div></section>'+
   '<div class="op-grid"><section class="card"><h3>Pontos de retirada</h3><p>Até 10 endereços; o cliente escolhe onde retirar.</p>'+
   units.map(function(u,i){return '<div class="op-row"><b>'+esc(u.nome)+'</b><small>'+esc(u.endereco)+'</small><button class="btn sm" data-act="opunitdel" data-v="'+i+'">Remover</button></div>';}).join("")+
   '<div class="op-form">'+fld("unitName","Nome",cfg.unitName||"","Loja Centro")+fld("unitAddress","Endereço",cfg.unitAddress||"","Rua, número e bairro")+'<button class="btn p" data-act="opunitadd">Adicionar ponto</button></div></section>'+
   teamCard(cfg)+'</div>'+
   '<section class="card"><h3>Acerto de entregas</h3><p>Selecione entregas concluídas e confira o dinheiro recebido, troco e remuneração.</p><div class="op-deliveries">'+
   (deliveries.length?deliveries.slice(0,50).map(function(o){return '<label class="op-delivery"><input type="checkbox" data-op-order="'+o.dbId+'"'+((cfg.orderIds||[]).indexOf(o.dbId)>=0?" checked":"")+'><span><b>#'+esc(o.num)+' · '+esc(o.cliente.n)+'</b><small>'+brl(o.total)+' · '+esc(pagNome(o.pag.metodo))+(o.pag.troco?" · troco para "+brl(o.pag.troco):"")+'</small></span></label>';}).join(""):"<p>Sem entregas pendentes de acerto.</p>")+'</div>'+
   '<div class="op-form op-settle">'+fld("driver","Entregador",cfg.driver||"","Nome")+fld("driverFee","Valor combinado",cfg.driverFee||"","0,00")+fld("handed","Dinheiro entregue ao caixa",cfg.handed||"","0,00")+'<button class="btn p" data-act="opsettle">Registrar acerto</button></div><h4>Últimos acertos</h4>'+
   (loaded?settlements.slice(0,8).map(function(x){return '<div class="op-row"><b>'+esc(x.driver_name)+'</b><small>Esperado '+brl(x.expected_cents)+' · entregue '+brl(x.handed_over_cents)+' · diferença '+brl(x.difference_cents)+'</small></div>';}).join("")||"Nenhum acerto registrado.":"Carregando…")+'</section></div>';
 }
 XT.operacao=panel;TABS.push(["operacao","Operação","receipt"]);
 var oldHome=pInicio;
 pInicio=function(s){var h=oldHome(s);if(s.tipo!=="comida")return h;var card='<div class="op-home"><div><small>OPERAÇÃO DA LOJA</small><h2>Pedidos organizados, cozinha no ritmo.</h2><p>Equipe, impressão, margem e pontos de retirada.</p></div><button class="btn p" data-act="tab" data-v="operacao">Abrir operação →</button></div>',i=h.indexOf("</section>");return i>=0&&h.indexOf("mv3d-hero")>=0?h.slice(0,i+10)+card+h.slice(i+10):card+h;};
 var oldMenu=pMenu;pMenu=function(s){return '<button class="op-menu" data-act="tab" data-v="operacao"><b>Operação da loja</b><small>Cozinha, equipe, custos, unidades e acertos →</small></button>'+oldMenu(s);};
 var oldTab=ACT.tab;ACT.tab=function(d){var r=oldTab(d);if(d.v==="operacao")load();return r;};
 ACT.opmode=function(d){store().fechar=d.v;save();};
 ACT.opweight=function(d){var x=product(d.id);if(!x)return;if(!x.porPeso&&((x.vars||[]).length||x.mt||(x.pz||[]).length)){toast("Crie um produto sem variações ou montador para vender por peso.");return;}x.porPeso=!x.porPeso;x.passoGramas=x.passoGramas||100;save();};
 ACT.opschedule=function(d){var x=product(d.id);if(!x)return;x.promoAgenda=x.promoAgenda||{dias:[1,2,3,4,5],inicio:"10:00",fim:"18:00"};x.promoAgenda.on=!x.promoAgenda.on;save();};
 ACT.opday=function(d){var x=product(d.id),n=+d.v,a=x.promoAgenda.dias||[];x.promoAgenda.dias=a.indexOf(n)<0?a.concat(n):a.filter(function(v){return v!==n;});save();};
 var oldIn=setIn;
 setIn=function(key,value,changed){if(key.indexOf("op.")!==0)return oldIn(key,value,changed);var a=key.split("."),cfg=store().operacao||(store().operacao={}),x=product(a[2]);
  if(a[1]==="cost"&&x)x.custoCentavos=Math.max(0,cents(value));else if(a[1]==="step"&&x)x.passoGramas=+value;
  else if((a[1]==="start"||a[1]==="end")&&x)x.promoAgenda[a[1]==="start"?"inicio":"fim"]=value;
  else cfg[a[1]]=value;
  if(a[1]==="cost"||a[1]==="step"||a[1]==="start"||a[1]==="end")save();
  if(changed)render();
 };
 document.addEventListener("change",function(e){var id=e.target.getAttribute&&e.target.getAttribute("data-op-order");if(!id)return;var cfg=store().operacao||(store().operacao={}),ids=cfg.orderIds||[],n=+id;cfg.orderIds=e.target.checked?ids.indexOf(n)<0?ids.concat(n):ids:ids.filter(function(x){return x!==n;});});
 ACT.opunitadd=function(){var s=store(),c=s.operacao||{},n=String(c.unitName||"").trim(),a=String(c.unitAddress||"").trim(),list=s.unidades||(s.unidades=[]);if(n.length<2||a.length<8||list.length>=10){toast("Confira nome, endereço e limite de 10 pontos.");return;}list.push({id:"u"+uid(),nome:n.slice(0,60),endereco:a.slice(0,180),ativa:true});c.unitName=c.unitAddress="";save();};
 ACT.opunitdel=function(d){(store().unidades||[]).splice(+d.v,1);save();};
 function reloadStaff(){loaded=false;load();}
 ACT.opstaffreload=function(){reloadStaff();return "nav";};
 document.addEventListener("change",function(e){
  var t=e.target,n=+(t.getAttribute&&t.getAttribute("data-op-mesa")),key=t.getAttribute&&t.getAttribute("data-op-member");
  if(!n||!key)return;
  var picked=key==="invite"?invitePick:staffEdit[key];
  if(!picked)return;
  var pos=picked.indexOf(n);
  if(t.checked&&pos<0)picked.push(n);if(!t.checked&&pos>=0)picked.splice(pos,1);
 });
 ACT.opstaffadd=function(){
  if(staffBusy)return "nav";
  var c=store().operacao||{},role=c.role||"cozinha";
  staffBusy=true;lastInvite=null;render();
  api("/api/painel/equipe",{body:{role:role,tables:role==="garcom"?invitePick.slice():[]}}).then(function(r){
   lastInvite=r;invitePick=[];reloadStaff();toast("Código gerado. Copie e envie ao funcionário.");
  }).catch(function(e){toast(e.message);}).finally(function(){staffBusy=false;if(UI.tab==="operacao")render();});
  return "nav";
 };
 ACT.opstaffedit=function(d){var m=staff.find(function(x){return String(x.id)===d.v;});if(m)staffEdit[m.id]=(m.table_numbers||[]).filter(function(n){return staffTables.indexOf(n)>=0;});};
 ACT.opstaffcancel=function(d){delete staffEdit[d.v];};
 ACT.opstaffsave=function(d){
  if(!staffEdit[d.v])return "nav";
  api("/api/painel/equipe",{method:"PATCH",body:{id:+d.v,tables:staffEdit[d.v].slice()}}).then(function(){delete staffEdit[d.v];reloadStaff();toast("Mesas atualizadas.");}).catch(function(e){toast(e.message);});
  return "nav";
 };
 ACT.opstaffrevoke=function(d){
  if(!confirm("Revogar este código?"))return "nav";
  api("/api/painel/equipe?convite="+encodeURIComponent(d.v),{method:"DELETE"}).then(function(){lastInvite=null;reloadStaff();toast("Convite revogado.");}).catch(function(e){toast(e.message);});
  return "nav";
 };
 ACT.opstaffdel=function(d){
  if(!confirm("Remover o acesso deste funcionário?"))return "nav";
  api("/api/painel/equipe?id="+encodeURIComponent(d.v),{method:"DELETE"}).then(function(){delete staffEdit[d.v];reloadStaff();toast("Acesso removido.");}).catch(function(e){toast(e.message);});
  return "nav";
 };
 ACT.opsettle=function(){var c=store().operacao||{},ids=c.orderIds||[];if(!ids.length){toast("Selecione as entregas.");return "nav";}api("/api/painel/acertos",{body:{orderIds:ids,driverName:c.driver,driverFeeCents:cents(c.driverFee||""),handedOverCents:cents(c.handed||"")}}).then(function(){c.orderIds=[];c.handed="";loaded=false;load();toast("Acerto registrado.");}).catch(function(e){toast(e.message);});return "nav";};
 var drawer=drawerHTML;drawerHTML=function(){var h=drawer(),o=ST.orders.find(function(x){return x.id===UI.drawer;});return o?h.replace('<button class="btn" data-act="seeorder"','<button class="btn" data-act="opprint" data-v="cozinha" data-id="'+esc(o.id)+'">Via da cozinha</button><button class="btn" data-act="opprint" data-v="caixa" data-id="'+esc(o.id)+'">Via do caixa</button><button class="btn" data-act="seeorder"'):h;};
 ACT.opprint=function(d){var o=ST.orders.find(function(x){return x.id===d.id;});if(!o)return;var kitchen=d.v==="cozinha",s=store(o.storeId),width=Number(recOf(s).comanda?.papel)===80?80:58;
  var rows=(o.itens||[]).map(function(i){return '<p><b>'+i.qtd+'× '+esc(i.n)+'</b>'+(kitchen?"":" · "+brl((i.preco+(i.extra||0))*i.qtd))+'</p>'+(i.ops||[]).map(function(v){return '<div>↳ '+esc(v)+'</div>';}).join("")+(i.obs?'<b>OBS.: '+esc(i.obs)+'</b>':"");}).join("");
  var w=window.open("","_blank","width=430,height=680");if(!w){toast("Permita abrir janelas para imprimir.");return "nav";}
  w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Pedido #'+esc(o.num)+'</title><style>@page{size:'+width+'mm auto;margin:2mm}body{font:12px/1.35 monospace;width:'+(width-4)+'mm;color:#000}h1{text-align:center;font-size:16px}p{margin:8px 0}hr{border:0;border-top:1px dashed #000}div{overflow-wrap:anywhere}</style><body><h1>'+esc(s.nome)+' · '+(kitchen?"COZINHA":"CAIXA")+'</h1><b>PEDIDO #'+esc(o.num)+'</b><p>'+(o.entrega.mesa?"MESA "+esc(o.entrega.mesa):o.entrega.tipo==="local"?"ENTREGA":"RETIRADA")+(o.entrega.nomeUnidade?" · "+esc(o.entrega.nomeUnidade):"")+'</p><p>'+esc(o.cliente.n)+'</p><hr>'+rows+(o.observacao?'<p><b>OBS. DO PEDIDO: '+esc(o.observacao)+'</b></p>':"")+(kitchen?"":'<hr><p>TOTAL '+brl(o.total)+'</p><p>'+esc(pagNome(o.pag.metodo))+(o.pag.troco?" · troco para "+brl(o.pag.troco):"")+'</p>'+(o.entrega.end?'<p>'+esc(o.entrega.end)+'</p>':""))+'<script>setTimeout(function(){print()},300)<\/script></body></html>');w.document.close();return "nav";
 };
 var checkout=renderCheckout;renderCheckout=function(s){var h=checkout(s),c=UI.ck||{};if(UI.ckStep!=="form")return h;
  var bg=s.pal&&s.pal.bg,tone=typeof bg==="string"&&lum(bg)<.25?"dark":"light";
  var birth=/^\d{4}-\d{2}-\d{2}$/.test(String(c.nascimento||""))?String(c.nascimento):"";
  var extra='<div class="bx ck-details" data-tone="'+tone+'"><h3>Mais detalhes</h3><label class="lbl ck-detail-field" for="mv-ck-observacao">Observação (opcional)<textarea id="mv-ck-observacao" class="inp" data-in="ck.observacao" maxlength="300" rows="2" placeholder="Ex.: sem cebola ou tocar a campainha">'+esc(c.observacao||"")+'</textarea></label><label class="lbl ck-detail-field" for="mv-ck-nascimento">Data de nascimento (opcional)<span class="ck-detail-date'+(birth?"":" is-empty")+'"><input id="mv-ck-nascimento" class="inp" type="date" autocomplete="bday" data-in="ck.nascimento" aria-describedby="mv-ck-birth-hint" value="'+esc(birth)+'"><span class="ck-detail-date-mask" aria-hidden="true">DD/MM/AAAA</span></span><small id="mv-ck-birth-hint">Toque no campo para selecionar a data.</small></label></div>';
  h=h.replace('<div class="bx"><h3>Pagamento</h3>',extra+'<div class="bx"><h3>Pagamento</h3>');
  var units=(s.unidades||[]).filter(function(u){return u.ativa!==false;});
  if(c.modo==="retirada"&&units.length){if(!c.unidade&&units.length===1)c.unidade=units[0].id;var sel='<div class="bx"><h3>Onde retirar?</h3><select class="inp" data-in="ck.unidade"><option value="">Escolha um local</option>'+units.map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===c.unidade?" selected":"")+'>'+esc(u.nome)+' · '+esc(u.endereco)+'</option>';}).join("")+'</select></div>';h=h.replace('<div class="bx"><h3>Pagamento</h3>',sel+'<div class="bx"><h3>Pagamento</h3>');}
  return h;};
 function syncBirthPrompt(e){
  var input=e.target;
  if(input&&input.id==="mv-ck-nascimento"&&input.parentElement)input.parentElement.classList.toggle("is-empty",!input.value);
 }
 document.addEventListener("input",syncBirthPrompt,true);
 document.addEventListener("change",syncBirthPrompt,true);
 var place=placeOrder;placeOrder=function(){var s=store(),units=(s.unidades||[]).filter(function(u){return u.ativa!==false;});if(UI.ck.modo==="retirada"&&units.length&&!units.some(function(u){return u.id===UI.ck.unidade;})){UI.ck.err="Escolha o ponto de retirada.";return;}return place();};
 var sheet=sheetHTML;sheetHTML=function(){var sh=UI.sheet,p=sh&&store(sh.sid).prods.find(function(x){return x.id===sh.pid;}),h=sheet();if(!p||!p.porPeso||!h)return h;
  var step=Number(p.passoGramas)||100,grams=Number(sh.gramas)||500,base=p.promo||p.preco,value=Math.round(base*grams/1000);
  var box='<div class="op-grams"><b>Quanto você quer?</b><p>'+brl(base)+' por kg</p><button data-act="opgramsminus">−</button><strong>'+grams+' g</strong><button data-act="opgramsplus">+</button><small>Passos de '+step+' g · estimativa '+brl(value+(sh.extra||0))+'</small></div>';
  h=h.replace('<div class="bar">',box+'<div class="bar">');
  h=h.replace(/<div class="stp"><button data-act="qm"[\s\S]*?<\/div><button class="go" data-act="addcart"/,'<button class="go" data-act="addcart"');
  h=h.replace(/(<button class="go" data-act="addcart"[^>]*>Adicionar(?: · | <span>))R\$ [\d.,]+(<\/span>)?(<\/button>)/,function(_,start,span){return start+brl(value+(sh.extra||0))+(span||"")+'</button>';});
  return h;};
 ACT.opgramsminus=function(){var sh=UI.sheet,p=product(sh.pid),step=Number(p.passoGramas)||100;sh.gramas=Math.max(step,(Number(sh.gramas)||500)-step);};
 ACT.opgramsplus=function(){var sh=UI.sheet,p=product(sh.pid),step=Number(p.passoGramas)||100;sh.gramas=Math.min(10000,(Number(sh.gramas)||500)+step);};
 var add=addToCart;addToCart=function(){var sh=UI.sheet,p=sh&&product(sh.pid);if(!p||!p.porPeso)return add();var grams=Number(sh.gramas)||500,step=Number(p.passoGramas)||100;if(grams<step||grams>10000||grams%step){toast("Escolha o peso em passos de "+step+" g.");return;}var q=sh.qtd,price=p.preco,promo=p.promo,n=UI.cart.length;sh.qtd=1;p.preco=Math.round(price*grams/1000);if(p.promo)p.promo=Math.round(promo*grams/1000);try{add();}finally{p.preco=price;p.promo=promo;sh.qtd=q;}var it=UI.cart[n];if(it){it.gramas=grams;it.ops.unshift(grams+" g · por kg");}};
 var cp=ACT.cp,cm=ACT.cm;ACT.cp=function(d){var i=UI.cart.find(function(x){return x.key===d.k;});if(i?.gramas){toast("Adicione outro item para mudar o peso.");return;}return cp(d);};ACT.cm=function(d){var i=UI.cart.find(function(x){return x.key===d.k;});if(i?.gramas){UI.cart=UI.cart.filter(function(x){return x!==i;});return;}return cm(d);};
 function promoNow(a){if(!a?.on)return true;var parts=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Bahia",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()),find=function(k){return(parts.find(function(x){return x.type===k;})||{}).value||"";},m={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6},d=m[find("weekday")],hm=find("hour")+":"+find("minute");if(!Array.isArray(a.dias)||!a.inicio||!a.fim)return false;return a.inicio<=a.fim?a.dias.indexOf(d)>=0&&hm>=a.inicio&&hm<a.fim:a.dias.indexOf(d)>=0&&hm>=a.inicio||a.dias.indexOf((d+6)%7)>=0&&hm<a.fim;}
 function refreshPromos(){if(window.MV_MODE!=="loja"||!ST.stores.length)return;var changed=false;(store().prods||[]).forEach(function(p){if(!p.promoAgenda?.on)return;if(p._opOriginal===undefined)p._opOriginal=p.promo||0;var next=promoNow(p.promoAgenda)?p._opOriginal:0;if(p.promo!==next){p.promo=next;changed=true;}});if(changed&&!UI.ckStep&&!UI.sheet)render();}
 refreshPromos();setInterval(refreshPromos,30000);
})();
