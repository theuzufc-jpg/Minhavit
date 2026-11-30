/* eslint-disable @typescript-eslint/no-explicit-any */
import { adminDb } from "@/lib/admin";
import { drvTheme, planoPago, tokenOk } from "@/lib/entregador";

export const dynamic = "force-dynamic";

const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function aviso(titulo: string, txt: string) {
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;background:#0B1020;color:#fff;padding:24px;text-align:center}div{max-width:360px}h1{font-size:22px;margin:0 0 8px}p{color:#aab2c8;line-height:1.5;margin:0}</style></head><body><div><h1>${esc(titulo)}</h1><p>${esc(txt)}</p></div></body></html>`, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = new URL(req.url).searchParams.get("k");
  const { data: row } = await adminDb().from("stores").select("*").eq("slug", slug).maybeSingle();
  if (!row || !tokenOk(row, k)) return aviso("Link inválido", "Esse link do entregador não funciona mais. Peça o link novo para a loja.");
  if (!planoPago(row)) return aviso("App pausado", "O app do entregador volta a funcionar quando a loja ativar o plano Essencial.");
  const cfg = row.config || {};
  const t = drvTheme(cfg);
  const nome = cfg.nome || row.name || "Loja";
  const logo = typeof cfg.logo?.img === "string" && /^https?:/.test(cfg.logo.img) ? cfg.logo.img : "";
  const boot = JSON.stringify({ slug, k, nome, wa: String(cfg.whatsapp || row.whatsapp || "").replace(/\D/g, ""), cidade: cfg.cidade || row.city || "" }).replace(/</g, "\\u003c");
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${esc(t.hd)}"><meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<title>Entregas · ${esc(nome)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--dc:${t.dc};--on:${t.on};--hd:${t.hd};--bg:${t.bg};--sf:${t.sf};--tx:${t.tx};--mt:${t.mt};--ln:${t.ln};--soft:color-mix(in srgb,var(--dc) 14%,var(--sf));--ok:#16A34A;--warn:#D97706}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--tx);font-family:'Plus Jakarta Sans',system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
button{font:inherit;cursor:pointer;border:0}a{color:inherit;text-decoration:none}
.top{position:sticky;top:0;z-index:5;background:var(--hd);color:#fff;padding:calc(12px + env(safe-area-inset-top)) 16px 14px}
.tr{display:flex;align-items:center;gap:12px;max-width:560px;margin:0 auto}
.lg{width:44px;height:44px;border-radius:14px;background:var(--dc);color:var(--on);display:grid;place-items:center;font-weight:800;font-size:20px;overflow:hidden;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.15)}
.lg img{width:100%;height:100%;object-fit:cover}
.tt{flex:1;min-width:0}.tt b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tt small{color:rgba(255,255,255,.65);font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:6px}
.live{width:8px;height:8px;border-radius:50%;background:#22C55E;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:pl 2s infinite}.live.off{background:#F87171;animation:none}
@keyframes pl{70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
.ref{width:42px;height:42px;border-radius:13px;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center}
.ref.spin svg{animation:rt .8s linear infinite}@keyframes rt{to{transform:rotate(360deg)}}
.sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:560px;margin:14px auto 0}
.sum div{background:rgba(255,255,255,.08);border-radius:14px;padding:10px 12px}.sum b{display:block;font-size:20px}.sum span{font-size:11.5px;color:rgba(255,255,255,.65);font-weight:600}
.tabs{position:sticky;top:0;display:flex;gap:6px;max-width:560px;margin:14px auto 0;padding:0 16px}
.tabs button{flex:1;min-height:44px;padding:0 6px;white-space:nowrap;border-radius:13px;background:var(--sf);color:var(--mt);font-weight:700;font-size:13.5px;border:1.5px solid var(--ln);display:flex;align-items:center;justify-content:center;gap:6px}
.tabs button.on{background:var(--dc);color:var(--on);border-color:var(--dc)}
.tabs i{font-style:normal;min-width:20px;height:20px;border-radius:999px;background:color-mix(in srgb,currentColor 18%,transparent);font-size:12px;display:inline-grid;place-items:center;padding:0 6px}
main{max-width:560px;margin:0 auto;padding:14px 16px calc(40px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
.card{background:var(--sf);border:1px solid var(--ln);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 6px 20px rgba(0,0,0,.05);animation:in .25s ease}
@keyframes in{from{opacity:0;transform:translateY(6px)}}
.card.go{border:2px solid var(--dc);box-shadow:0 10px 30px color-mix(in srgb,var(--dc) 25%,transparent)}
.ch{display:flex;justify-content:space-between;align-items:center;gap:8px}.ch b{font-size:15px}.ch small{color:var(--mt);font-weight:600;font-size:13px}
.st{font-size:12px;font-weight:800;padding:5px 10px;border-radius:999px;background:var(--soft);color:var(--tx)}
.cli{font-size:19px;font-weight:800;letter-spacing:-.01em}
.end{display:flex;gap:10px;align-items:flex-start;background:var(--bg);border-radius:16px;padding:12px;font-weight:600;line-height:1.4}
.end svg{flex:none;color:var(--dc);margin-top:1px}
.pay{display:flex;align-items:center;gap:10px;border-radius:16px;padding:12px;font-weight:700}
.pay.pg{background:color-mix(in srgb,var(--ok) 14%,var(--sf));color:var(--ok)}
.pay.co{background:color-mix(in srgb,var(--warn) 16%,var(--sf));color:color-mix(in srgb,var(--warn) 70%,var(--tx))}
.pay big{margin-left:auto;font-size:20px;font-weight:800}
.its{color:var(--mt);font-size:14px;line-height:1.5}.its b{color:var(--tx)}
.obs{font-size:14px;background:var(--soft);border-radius:12px;padding:10px 12px}
.acts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.acts a{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:14px;background:var(--bg);font-size:12px;font-weight:700;color:var(--tx);border:1px solid var(--ln)}
.acts a svg{color:var(--dc)}
.big{min-height:56px;border-radius:16px;background:var(--dc);color:var(--on);font-weight:800;font-size:17px;display:flex;align-items:center;justify-content:center;gap:8px;width:100%}
.big.ok{background:var(--ok);color:#fff}
.big:active,.acts a:active{transform:scale(.98)}
.empty{text-align:center;padding:50px 20px;color:var(--mt)}.empty div{width:72px;height:72px;border-radius:24px;background:var(--soft);color:var(--dc);display:grid;place-items:center;margin:0 auto 14px}.empty b{display:block;color:var(--tx);font-size:17px;margin-bottom:4px}
.sh{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;z-index:20}
.shb{background:var(--sf);width:100%;max-width:560px;margin:0 auto;border-radius:26px 26px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;animation:up .2s ease}
@keyframes up{from{transform:translateY(40px);opacity:0}}
.shb h3{margin:0;font-size:20px}.shb p{margin:0 0 6px;color:var(--mt)}
.ghost{min-height:52px;border-radius:16px;background:var(--bg);color:var(--tx);font-weight:700;font-size:16px;border:1px solid var(--ln)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111;color:#fff;padding:12px 18px;border-radius:14px;font-weight:700;z-index:30;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.done{opacity:.75}
</style></head><body>
<header class="top"><div class="tr"><div class="lg">${logo ? `<img src="${esc(logo)}" alt="">` : esc(String(nome).trim().charAt(0).toUpperCase())}</div>
<div class="tt"><b>${esc(nome)}</b><small><span class="live" id="lv"></span><span id="upd">Conectando…</span></small></div>
<button class="ref" id="rf" aria-label="Atualizar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>
<div class="sum"><div><b id="s1">–</b><span>Para levar</span></div><div><b id="s2">–</b><span>Entregues hoje</span></div><div><b id="s3">–</b><span>Taxas hoje</span></div></div></header>
<nav class="tabs" id="tabs"></nav><main id="m"></main><div id="ov"></div>
<script>
var B=${boot},O=[],TAB='levar',SEEN=null,busy=0;
var $=function(i){return document.getElementById(i)};
var brl=function(c){return (c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var IC={pin:'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',nav:'M3 11l18-8-8 18-2-8z',phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',wa:'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z',moto:'M5 17a2 2 0 1 0 0 .1M19 17a2 2 0 1 0 0 .1M7 17h8l3-6h-4l-2-4H9M14 11l-2 6',check:'M5 12l5 5L20 7',bag:'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',map:'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',clock:'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'};
var ic=function(n,s){return '<svg width="'+(s||20)+'" height="'+(s||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+IC[n]+'"/></svg>'};
var FORMA={dinheiro:'Dinheiro',cartao_entrega:'Cartão na entrega',pix_chave:'Pix',mp:'Mercado Pago'};
function ago(d){var m=Math.max(0,Math.round((Date.now()-new Date(d))/6e4));return m<1?'agora':m<60?'há '+m+' min':'há '+Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')}
function grp(){return{levar:O.filter(function(o){return o.status==='saiu'}),prep:O.filter(function(o){return o.status==='novo'||o.status==='preparando'}),feitas:O.filter(function(o){return o.status==='concluido'}).reverse()}}
function toast(t){var e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},2200)}
function beep(){try{var a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.25,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.6);o.start();o.stop(a.currentTime+.6);if(navigator.vibrate)navigator.vibrate([200,80,200])}catch(e){}}
function mapa(e){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e+(B.cidade?', '+B.cidade:''))}
function waze(e){return 'https://waze.com/ul?navigate=yes&q='+encodeURIComponent(e+(B.cidade?', '+B.cidade:''))}
function fone(f){f=String(f||'').replace(/\\D/g,'');return f&&f.length<=11?'55'+f:f}
function card(o){
  var cobra=!o.pago, pay=cobra?'<div class="pay co">'+ic('bag')+'<span>Cobrar · '+esc(FORMA[o.forma]||'Na entrega')+(o.troco?' · troco p/ '+brl(o.troco):'')+'</span><big>'+brl(o.total)+'</big></div>':'<div class="pay pg">'+ic('check')+'<span>Já está pago</span><big>'+brl(o.total)+'</big></div>';
  var its='<div class="its">'+o.itens.map(function(i){return '<b>'+i.q+'×</b> '+esc(i.n)}).join(' · ')+'</div>';
  var f=fone(o.fone), acts=o.status==='concluido'?'':'<div class="acts"><a href="'+(o.mapa||mapa(o.endereco||''))+'" target="_blank" rel="noopener">'+ic('map')+'Mapa</a><a href="'+(o.mapa?'https://waze.com/ul?navigate=yes&ll='+o.mapa.split('q=')[1]:waze(o.endereco||''))+'" target="_blank" rel="noopener">'+ic('nav')+'Waze</a>'+(f?'<a href="tel:+'+f+'">'+ic('phone')+'Ligar</a><a href="https://wa.me/'+f+'?text='+encodeURIComponent('Olá, '+(o.nome||'')+'! Sou o entregador da '+B.nome+'. Estou a caminho com o seu pedido #'+o.code+'.')+'" target="_blank" rel="noopener">'+ic('wa')+'WhatsApp</a>':'')+'</div>';
  var st=o.status==='saiu'?'A caminho':o.status==='concluido'?'Entregue':o.status==='preparando'?'Em preparo':'Novo';
  var btn=o.status==='saiu'?'<button class="big ok" data-a="fim" data-id="'+o.id+'">'+ic('check',22)+'Entreguei</button>':(o.status==='novo'||o.status==='preparando')?'<button class="big" data-a="sai" data-id="'+o.id+'">'+ic('moto',22)+'Peguei, saindo agora</button>':'';
  return '<article class="card'+(o.status==='saiu'?' go':'')+(o.status==='concluido'?' done':'')+'"><div class="ch"><b>Pedido #'+esc(o.code)+'</b><span class="st">'+st+'</span></div><div><div class="cli">'+esc(o.nome||'Cliente')+'</div><small style="color:var(--mt);font-weight:600">'+ic('clock',13)+' '+ago(o.criado)+'</small></div><div class="end">'+ic('pin')+'<span>'+esc(o.endereco||'Endereço não informado')+'</span></div>'+(o.status==='concluido'?'':pay)+its+(o.obs?'<div class="obs">'+esc(o.obs)+'</div>':'')+acts+btn+'</article>';
}
function draw(){
  var g=grp(),hoje=g.feitas;
  $('s1').textContent=g.levar.length;$('s2').textContent=hoje.length;$('s3').textContent=brl(hoje.reduce(function(a,o){return a+(o.taxa||0)},0));
  var T=[['levar','Para levar',g.levar.length],['prep','Em preparo',g.prep.length],['feitas','Entregues',hoje.length]];
  $('tabs').innerHTML=T.map(function(t){return '<button class="'+(TAB===t[0]?'on':'')+'" data-t="'+t[0]+'">'+t[1]+' <i>'+t[2]+'</i></button>'}).join('');
  var L=g[TAB],E={levar:['Nenhuma entrega com você','Quando pegar um pedido em "Em preparo", ele aparece aqui.'],prep:['Nada sendo preparado','Os pedidos de entrega da loja aparecem aqui sozinhos.'],feitas:['Nenhuma entrega hoje','As entregas que você concluir ficam aqui.']}[TAB];
  $('m').innerHTML=L.length?L.map(card).join(''):'<div class="empty"><div>'+ic(TAB==='feitas'?'check':'moto',34)+'</div><b>'+E[0]+'</b>'+E[1]+'</div>';
}
function load(manual){
  if(busy)return;busy=1;$('rf').classList.add('spin');
  fetch('/api/entregador/'+encodeURIComponent(B.slug)+'?k='+encodeURIComponent(B.k),{cache:'no-store'}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Erro');return j})}).then(function(j){
    var ids=j.orders.filter(function(o){return o.status==='novo'||o.status==='preparando'}).map(function(o){return o.id});
    if(SEEN&&ids.some(function(i){return SEEN.indexOf(i)<0})){beep();toast('Pedido novo para entrega')}
    SEEN=ids;O=j.orders;draw();$('lv').className='live';$('upd').textContent='Atualizado '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    if(manual)toast('Atualizado');
  }).catch(function(e){$('lv').className='live off';$('upd').textContent=e.message||'Sem conexão'}).then(function(){busy=0;$('rf').classList.remove('spin')});
}
function mudar(id,status,recebido){
  return fetch('/api/entregador/'+encodeURIComponent(B.slug),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({k:B.k,id:id,status:status,recebido:!!recebido})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Erro');return j})});
}
function close(){$('ov').innerHTML=''}
document.addEventListener('click',function(ev){
  var t=ev.target.closest('[data-t],[data-a]');if(!t)return;
  if(t.dataset.t){TAB=t.dataset.t;draw();window.scrollTo({top:0});return}
  var a=t.dataset.a,id=+t.dataset.id,o=O.find(function(x){return x.id===id});
  if(a==='x'){close();return}
  if(a==='sai'){t.disabled=true;mudar(id,'saiu').then(function(){o.status='saiu';TAB='levar';draw();toast('Boa entrega!')}).catch(function(e){toast(e.message);t.disabled=false});return}
  if(a==='fim'){
    if(o&&!o.pago){$('ov').innerHTML='<div class="sh" data-a="x"><div class="shb" onclick="event.stopPropagation()"><h3>Recebeu '+brl(o.total)+'?</h3><p>Pagamento: '+esc(FORMA[o.forma]||'na entrega')+'. Confirme para fechar a entrega.</p><button class="big ok" data-a="ok" data-id="'+id+'" data-r="1">'+ic('check',22)+'Sim, recebi '+brl(o.total)+'</button><button class="ghost" data-a="ok" data-id="'+id+'">Entreguei, mas não recebi</button><button class="ghost" data-a="x">Voltar</button></div></div>';return}
    a='ok';
  }
  if(a==='ok'){t.disabled=true;mudar(id,'concluido',t.dataset.r==='1'||(o&&o.pago)).then(function(){o.status='concluido';o.atualizado=new Date().toISOString();if(t.dataset.r==='1')o.pago=true;close();draw();toast('Entrega concluída')}).catch(function(e){toast(e.message);t.disabled=false})}
});
$('rf').onclick=function(){load(true)};
document.addEventListener('visibilitychange',function(){if(!document.hidden)load()});
load();setInterval(function(){if(!document.hidden)load()},15000);setInterval(draw,60000);
</script></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
