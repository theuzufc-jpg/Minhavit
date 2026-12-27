import { html } from "@/lib/app/shell";

export const dynamic = "force-static";

const TIPOS: [string, string, string][] = [
  ["estudio-acai", "Açaí", "🍇"], ["estudio-hamburgueria", "Hambúrguer", "🍔"], ["estudio-pizzaria", "Pizza", "🍕"],
  ["estudio-sushi", "Sushi", "🍣"], ["doce-encanto", "Doces e bolos", "🎂"], ["gelato-mar", "Sorvete", "🍦"], ["cafe-esquina", "Lanche e café", "☕"], ["adega-gelada", "Adega", "🍷"],
];
const CORES = ["#1D3FE0", "#7C3AED", "#E11D48", "#EA580C", "#16A34A", "#0F766E", "#111827"];

/** Demonstração instantânea: o dono digita o nome, escolhe tipo, cor e logo, e vê o cardápio dele na hora. */
export function GET() {
  return html(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Veja o seu cardápio em 1 minuto | Mypeddi</title><meta name="description" content="Digite o nome da sua loja, escolha a logo e veja agora como fica o seu cardápio Mypeddi. Grátis, sem cadastro.">
<meta name="theme-color" content="#1D3FE0"><link rel="icon" href="/logo.svg">
<style>
*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;background:#f4f6fc;color:#0f1630;min-height:100vh}
.top{background:radial-gradient(120% 90% at 0% 0%,#3b5bff 0%,#1d3fe0 45%,#0f1f8a 100%);color:#fff;padding:22px 20px 70px}
.top a{color:#fff;text-decoration:none;font-weight:800;display:inline-flex;align-items:center;gap:8px}.top a img{width:30px;height:22px;filter:brightness(0) invert(1)}
.top h1{font-size:clamp(28px,7vw,44px);line-height:1.05;letter-spacing:-.04em;margin:22px 0 10px;max-width:620px}.top p{opacity:.86;font-size:16px;max-width:520px;line-height:1.45}
main{max-width:620px;margin:-48px auto 40px;padding:0 14px}
form{background:#fff;border-radius:24px;padding:20px;box-shadow:0 20px 60px rgba(15,22,48,.12);display:grid;gap:20px}
label,.lab{display:block;font-weight:800;font-size:14px;margin-bottom:8px}.lab small,label small{font-weight:500;color:#64748b}
input[type=text]{width:100%;font:inherit;font-size:17px;padding:14px 15px;border:1.5px solid #dbe1f0;border-radius:14px;background:#fbfcff;outline:none}input[type=text]:focus{border-color:#1d3fe0;box-shadow:0 0 0 4px #e0e7ff}
.tipos{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.tipos button{font:inherit;font-weight:700;font-size:13px;padding:12px 6px;border-radius:14px;border:1.5px solid #dbe1f0;background:#fff;color:#0f1630;display:grid;gap:4px;justify-items:center;cursor:pointer}.tipos button span{font-size:24px}
.tipos button[aria-pressed=true]{border-color:#1d3fe0;background:#eef2ff;box-shadow:0 0 0 3px #e0e7ff}
.cores{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.cores button{width:38px;height:38px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1.5px #dbe1f0;cursor:pointer}.cores button[aria-pressed=true]{box-shadow:0 0 0 3px #0f1630}
.cores label{margin:0;display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:13px;color:#475569}.cores input{width:38px;height:38px;border:0;padding:0;background:none}
.logo{display:flex;align-items:center;gap:14px}.prev{width:64px;height:64px;border-radius:50%;background:#eef2ff center/cover no-repeat;border:2px dashed #c7d2fe;display:grid;place-items:center;font-size:22px;color:#94a3b8;flex:none}
.pick{font:inherit;font-weight:700;padding:12px 16px;border-radius:12px;border:1.5px solid #dbe1f0;background:#fff;cursor:pointer}.logo small{display:block;color:#64748b;font-size:12px;margin-top:6px}
.go{font:inherit;font-size:17px;font-weight:800;padding:17px;border:0;border-radius:16px;background:#1d3fe0;color:#fff;cursor:pointer;box-shadow:0 12px 30px rgba(29,63,224,.35)}.go:disabled{opacity:.5}
.note{text-align:center;color:#64748b;font-size:13px;line-height:1.5}
.share{display:none;gap:8px;grid-template-columns:1fr 1fr}.share.on{display:grid}.share a,.share button{font:inherit;font-weight:700;font-size:14px;text-align:center;text-decoration:none;padding:13px;border-radius:13px;border:1.5px solid #dbe1f0;background:#fff;color:#0f1630;cursor:pointer}.share a{background:#22c55e;border-color:#22c55e;color:#062c14}
</style></head><body>
<header class="top"><a href="/"><img src="/logo.svg" alt=""> Mypeddi</a><h1>Veja o seu cardápio pronto em 1 minuto.</h1><p>Digite o nome da sua loja, escolha o tipo e a logo. Sem cadastro e sem cartão.</p></header>
<main><form id="f" novalidate>
<div><label for="nome">Nome da loja</label><input type="text" id="nome" maxlength="40" placeholder="Ex.: Açaí da Praça" autocomplete="organization" required></div>
<div><span class="lab">O que você vende?</span><div class="tipos" id="tipos">${TIPOS.map(([slug, n, e], i) => `<button type="button" data-slug="${slug}" aria-pressed="${i === 0}"><span aria-hidden="true">${e}</span>${n}</button>`).join("")}</div></div>
<div><span class="lab">Cor da marca</span><div class="cores" id="cores">${CORES.map((c, i) => `<button type="button" data-cor="${c}" aria-label="Cor ${c}" aria-pressed="${i === 0}" style="background:${c}"></button>`).join("")}<label>Outra <input type="color" id="outra" value="#1D3FE0"></label></div></div>
<div><span class="lab">Logo <small>(opcional)</small></span><div class="logo"><div class="prev" id="prev" aria-hidden="true">+</div><div><button type="button" class="pick" id="pick">Escolher imagem</button><small>A logo fica só neste celular. Não é enviada para ninguém.</small></div></div><input type="file" id="file" accept="image/*" hidden></div>
<div><label for="cidade">Cidade <small>(opcional)</small></label><input type="text" id="cidade" maxlength="40" placeholder="Ex.: Nova Cipó/BA"></div>
<button class="go" id="go" type="submit">Ver meu cardápio</button>
<div class="share" id="share"><a id="wa" target="_blank" rel="noopener">Mandar no WhatsApp</a><button type="button" id="copy">Copiar link</button></div>
<p class="note">É uma prévia com produtos de exemplo. Quando criar a sua loja, você coloca os seus produtos, preços e fotos.</p>
</form></main>
<script>
(function(){
var slug="${TIPOS[0][0]}",cor="${CORES[0]}",$=function(i){return document.getElementById(i)};
function press(box,el){box.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b===el?"true":"false")});}
$("tipos").onclick=function(e){var b=e.target.closest("button");if(!b)return;slug=b.dataset.slug;press($("tipos"),b);};
$("cores").onclick=function(e){var b=e.target.closest("button");if(!b)return;cor=b.dataset.cor;press($("cores"),b);};
$("outra").oninput=function(){cor=this.value.toUpperCase();press($("cores"),null);};
$("pick").onclick=function(){$("file").click();};
try{var old=sessionStorage.getItem("mp-demo-logo");if(old)$("prev").style.backgroundImage="url("+old+")",$("prev").textContent="";}catch(e){}
$("file").onchange=function(){var f=this.files&&this.files[0];if(!f)return;var img=new Image(),u=URL.createObjectURL(f);
 img.onload=function(){var s=Math.min(img.width,img.height),c=document.createElement("canvas");c.width=c.height=320;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,320,320);x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,320,320);
  var d=c.toDataURL("image/jpeg",.86);URL.revokeObjectURL(u);try{sessionStorage.setItem("mp-demo-logo",d);}catch(e){}$("prev").style.backgroundImage="url("+d+")";$("prev").textContent="";};
 img.onerror=function(){alert("Não consegui abrir essa imagem. Tente outra.");};img.src=u;};
function link(){var q=new URLSearchParams({minha:"1",nome:$("nome").value.trim(),cor:cor});var c=$("cidade").value.trim();if(c)q.set("cidade",c);return location.origin+"/exemplo/"+slug+"?"+q.toString();}
$("f").onsubmit=function(e){e.preventDefault();if(!$("nome").value.trim()){$("nome").focus();$("nome").placeholder="Digite o nome da sua loja";return;}
 var l=link();$("wa").href="https://wa.me/?text="+encodeURIComponent("Olha como ficou o cardápio da "+$("nome").value.trim()+": "+l);$("share").classList.add("on");location.href=l;};
$("copy").onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(link()).then(function(){$("copy").textContent="Link copiado";});};
})();
</script></body></html>`);
}
