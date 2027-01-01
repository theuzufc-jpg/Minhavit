(function(){
  if(window.MV_IS_DEMO){
    ACT.checkout=function(){
      const el=document.createElement('dialog'), s=store(), total=brl(cartTotal(s));
      const pages=[
        ['Confira sua sacola',cartCount(s)+' item(ns) · Retirada no balcão','Escolher pagamento'],
        ['Pix na chave da loja','Aqui apareceria o QR Code com o valor do pedido. Nenhuma transferência será feita.','Simular envio do comprovante'],
        ['Painel do restaurante','Pedido #1045 · Comprovante recebido. Na loja real, confira o extrato antes de aceitar.','Simular confirmação e aceite'],
        ['Cozinha · Em preparo','O cliente já acompanha o pedido pelo link.','Marcar como pronto'],
        ['Pronto para retirar','O cliente pode buscar o pedido no balcão.','Concluir simulação']
      ];
      el.className='mv-demo';document.body.append(el);
      let i=0;
      function draw(){
        const [title,desc,next]=pages[i];
        el.innerHTML='<small>DEMONSTRAÇÃO · SEM COBRANÇA</small><h2>'+title+'</h2><progress max="5" value="'+(i+1)+'"></progress><p>'+desc+'</p><b>'+total+'</b><button class="primary">'+next+'</button><button>Voltar à loja</button>';
        el.querySelector('.primary').onclick=()=>{if(++i===pages.length)el.close();else draw()};
        el.lastChild.onclick=()=>el.close();
      }
      draw();el.onclose=()=>el.remove();el.showModal();return 'nav';
    };
    return;
  }
  if(window.MV_MODE!=='painel')return;
  let started='',repeat=30,live=false,frame;
  function connect(s){
    if(!s||started===s.id||!/^s[0-9]+$/.test(s.id))return;
    started=s.id;live=false;frame?.remove();
    frame=document.createElement('iframe');frame.hidden=true;frame.title='Sincronização';frame.src='/sinais?loja='+started.slice(1);document.body.append(frame);
    try{const prefs=JSON.parse(localStorage.getItem('turno-'+started)||'{}');repeat=prefs.repeat??30;window.mvVolume=prefs.volume??1}catch{}
  }
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==frame?.contentWindow||e.data?.type!=='mv-sinal'||'s'+e.data.id!==started)return;
    live=['pedido','SUBSCRIBED'].includes(e.data.state);if(live)window.mvRefreshOrders();
  });
  const oldCard=orderCard;
  orderCard=function(o,s){
    let h=oldCard(o,s);
    if(o.cancelado||o.etapa>1)return h;
    const proof=o.comp?.verdict, waiting=o.prova==='obrigatorio'&&!proof&&o.etapa===0;
    const text=proof&&o.etapa===0?'Comprovante recebido':o.avisoPix&&o.etapa===0?'Cliente informou o Pix':o.etapa===0?'Aguardando pagamento':'Novo · aguardando aceite';
    if(waiting)h=h.replace(/<button[^>]*data-act="adv"[^>]*>[\s\S]*?<\/button>/g,'');
    return '<div><div class="mv-alert">'+text+' · <span data-age="'+Number(o.criado)+'"></span>'+
      (proof?' <a class="mv-proof" href="/api/app/comprovante?id='+Number(o.dbId)+'" target="_blank" rel="noopener">Ver comprovante</a>':'')+
      (o.comp?.reasons?.length?'<br>'+esc(o.comp.reasons.join(' ')):'')+'</div>'+h+'</div>';
  };
  const select=(id,label,list,val)=>'<label>'+label+'<select id="mv-'+id+'">'+list.map(([v,n])=>'<option value="'+v+'" '+(v==val?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  const oldPedidos=pPedidos;
  pPedidos=function(s){
    connect(s);const opt=s.turno||{},som=recOf(s).som;
    return '<section class="mv-turno"><div class="mv-actions"><strong id="mv-indicator" role="status">Sincronizando…</strong><button data-act="mvBell">Testar som</button><button data-act="mvFull">Tela cheia</button><a href="/parceiros">Indicações</a><a href="/suporte">Tutoriais</a><a href="/equipe?loja='+s.id.slice(1)+'">Cozinha</a></div>'+
    '<details '+(window.mvOpen?'open':'')+' id="mv-options"><summary>Recebimento, campainha e Pix</summary><div class="mv-fields">'+
    select('auto','Aceite',[[0,'Manual'],[1,'Automático']],+!!opt.auto)+
    select('proof','Comprovante Pix',[['obrigatorio','Obrigatório'],['opcional','Opcional'],['sem','Sem anexo']],opt.prova)+
    select('time','Prazo do Pix',[5,10,15,30].map(v=>[v,v+' minutos']),opt.minutos||15)+
    select('sound','Som',[['campainha','Campainha'],['sino','Sino'],['alarme','Alarme'],['off','Desligado']],som.on?som.tipo:'off')+
    select('repeat','Repetir neste aparelho',[0,10,15,30,60].map(v=>[v,v?v+' segundos':'Uma vez']),repeat)+
    '<label>Volume neste aparelho<input id="mv-volume" type="range" min="0" max="100" value="'+Math.round((window.mvVolume??1)*100)+'"></label></div>'+
    '<p>Pix manual exige conferência no banco em todos os modos. O prazo pausa quando o cliente envia o comprovante ou avisa que pagou.</p><button class="primary" data-act="mvSave">Salvar ajustes</button></details></section>'+oldPedidos(s);
  };
  const val=id=>document.getElementById('mv-'+id).value;
  ACT.mvFull=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('Tela cheia indisponível'));else toast('Tela cheia indisponível');return 'nav'};
  ACT.mvBell=()=>{window.mvVolume=+val('volume')/100;unlockBeep().then(()=>beep(val('sound')==='off'?'campainha':val('sound')));return 'nav'};
  ACT.mvSave=()=>{
    const s=store();s.turno={prova:val('proof'),auto:val('auto')==='1',minutos:+val('time')};
    Object.assign(recOf(s).som,{on:val('sound')!=='off',tipo:val('sound')==='off'?'campainha':val('sound')});
    repeat=+val('repeat');window.mvVolume=+val('volume')/100;
    try{localStorage.setItem('turno-'+s.id,JSON.stringify({repeat,volume:window.mvVolume}))}catch{}
    window.mvSync().then(ok=>{if(ok){window.mvOpen=false;render();toast('Ajustes salvos para os próximos pedidos.')}});return 'nav';
  };
  document.addEventListener('toggle',e=>{if(e.target.id==='mv-options')window.mvOpen=e.target.open},true);
  window.mvLastBell=Date.now();
  function tick(){
    if(document.hidden||!ST.stores.length)return;
    const s=store();if(!s)return;connect(s);
    const pending=ordersOf(s.id).filter(o=>!o.cancelado&&(o.etapa===1||o.etapa===0&&(o.comp?.verdict||o.avisoPix)));
    const el=document.getElementById('mv-indicator');
    if(el)el.textContent=(!navigator.onLine||window.mvOffline?'Sem conexão · tentando novamente':live?'Ao vivo':'Consulta a cada 5 s')+' · '+pending.length+' pendente(s)';
    document.querySelectorAll('[data-age]').forEach(a=>{const t=Math.max(0,Math.floor((Date.now()-Number(a.dataset.age))/1000));a.textContent=Math.floor(t/60)+' min '+t%60+' s';a.parentElement.toggleAttribute('data-hot',t>=300)});
    if(repeat&&pending.length&&Date.now()-window.mvLastBell>=repeat*1000&&recOf(s).som.on){
      beep(recOf(s).som.tipo);window.mvLastBell=Date.now();
    }
  }
  setInterval(tick,1000);render();tick();
})();

(function(){
  if(window.MV_MODE!=='painel')return;
  const catalog=pCatalogo,home=pInicio;
  pCatalogo=function(s){
    return '<section class="mv-turno"><details><summary>Importar CSV</summary><p>Use uma linha por produto com os campos nome;categoria;preço;descrição. Exemplo: X-Bacon;Lanches;22,90;Pão e bacon. Os itens entram como rascunhos.</p><input style="max-width:100%" type="file" accept=".csv,text/csv" id="mvCsv"></details></section>'+catalog(s)
  };
  document.addEventListener('change',async e=>{
    if(e.target.id!=='mvCsv'||!e.target.files[0])return;
    const file=e.target.files[0],s=store();
    if(file.size>250000)return toast('Use um CSV de até 250 KB.');
    try{
      const rows=(await file.text()).trim().split(/\r?\n/).filter(x=>x.trim());
      if(/^nome;/i.test(rows[0]))rows.shift();
      if(!rows.length||rows.length>300)throw Error('Selecione entre 1 e 300 produtos.');
      const cats=[...s.cats],existing=new Set(s.prods.map(p=>p.n.toLowerCase()));
      const products=rows.map((line,i)=>{
        const [n,cat,price,d='',extra]=line.split(';').map(x=>x.trim().replace(/^"|"$/g,''));
        if(!n||!cat||n.length>90||cat.length>50||extra!==undefined||!/^[0-9]{1,6}([,.][0-9]{1,2})?$/.test(price)||+price.replace(',','.')<=0||/[<>]/.test(line))throw Error('Confira o produto '+(i+1)+' e os separadores.');
        if(existing.has(n.toLowerCase()))throw Error('Nome repetido no produto '+(i+1)+'.');
        existing.add(n.toLowerCase());
        let c=cats.find(x=>x.n.toLowerCase()===cat.toLowerCase());
        if(!c){c={id:'c'+uid(),n:cat};cats.push(c)}
        return {id:'n'+uid(),cat:c.id,n,d:d.slice(0,400),preco:Math.round(Number(price.replace(',','.'))*100),ativo:false,grupos:[],img:'svg:copo:'+s.pal.p,imgs:[]}
      });
      if(store()!==s||!confirm('Importar '+products.length+' rascunhos em '+s.nome+'?'))return;
      s.cats=cats;s.prods.push(...products);
      if(await window.mvSync()){render();toast('Rascunhos importados. Confira antes de ativar.')}
    }catch(err){toast(err.message)}
  });

    pInicio=function(s){
      let h=home(s);
      if(!s.max)return h;
      const clients=new Map();
      ordersOf(s.id).filter(o=>!o.cancelado&&o.etapa===4&&o.cliente?.tel).forEach(o=>{
        const tel=String(o.cliente.tel).replace(/\D/g,''),c=clients.get(tel)||{name:o.cliente.n,last:0,count:0,sum:0};
        c.last=Math.max(c.last,o.criado);c.count++;c.sum+=o.total;clients.set(tel,c)
      });
      const people=Array.from(clients.values()).sort((a,b)=>b.sum-a.sum);
      return h+'<section class="mv-turno"><details><summary>Clientes · '+people.length+'</summary><p>Pedidos concluídos carregados no painel, até 90 dias. Agrupados por telefone.</p>'+people.map(c=>{
        const days=Math.floor((Date.now()-c.last)/86400000);
        return '<div class="mv-stats"><span>'+esc(c.name)+'</span><span>'+c.count+' pedido(s) · '+brl(c.sum)+'</span><strong>'+days+' dias'+(days>=30?' · inativo':'')+'</strong></div>'
      }).join('')+'</details></section>';
    };
    render();
})();
