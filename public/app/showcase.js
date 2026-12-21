(function(){
const available=p=>p.ativo!==false&&(!p.vars?.length||p.vars.some(v=>v.est>0));
const tile=p=>'<button type="button" data-act="prod" data-id="'+esc(p.id)+'">'+(p.img?prodImg(p.img,p.n):'')+'<span>'+esc(p.n)+'<small>Ver opções →</small></span></button>';
window.mpLayout=function(s,rows){
 const ps=s.prods.filter(available);
 return '<div class="mpShow">'+rows.map(a=>{
 const name=esc(a.title);
 if(a.type==='product')return ps.filter(p=>p.id===a.id).map(tile).join('');
 if(a.type==='category'){
 const items=ps.filter(p=>p.cat===a.id);
 return items.length?'<h3>'+name+'</h3><div>'+items.map(tile).join('')+'</div>':'';
 }
 if(a.type==='banner'&&/^https:\/\//i.test(a.img))return '<figure><img src="'+esc(a.img)+'" alt="'+name+'"></figure>';
 return a.type==='section'?'<h3>'+name+'</h3>':'<p>'+name+'</p>';
 }).join('')+'</div>';
};
if(MV_MODE!=='loja')return;
const cfg=MV_REAL.studio||{};
const original=cartHTML;
cartHTML=function(){
 const html=original(),s=store();
 if(!cfg.combos||!s)return html;
 const ids=UI.cart.filter(i=>i.sid===s.id).map(i=>i.pid);
 const score=p=>ids.reduce((n,id)=>n+(Number(cfg.pairs?.[id]?.[p.id])||0)*10,0)+(/bebida|suco|refrigerante|batata|água|acompanhamento/i.test(p.n+' '+s.cats.find(x=>x.id===p.cat)?.n)?2:0)+(p.dest?1:0);
 const list=s.prods.filter(p=>available(p)&&!ids.includes(p.id)&&score(p)>0).sort((a,b)=>score(b)-score(a)).slice(0,3);
 return list.length&&ids.length?html.replace(/<button [^>]*data-act="checkout"/,m=>'<div class="mpShow"><h3>Combina com seu pedido</h3><div>'+list.map(tile).join('')+'</div></div>'+m):html;
};
function mount(){
 const s=store(),host=document.querySelector('#app .sf')||document.querySelector('#app>div');
 if(!s||!host||host.querySelector('.mpFeature')||UI.q||UI.cat!=='todos'||UI.ckStep)return;
 if(!cfg.layout?.length&&!cfg.club)return;
 const box=document.createElement('section');box.className='mpFeature';
 const c=cfg.club;
 box.innerHTML=(c?'<p>Clube da loja · '+Number(c.rate)+' ponto(s) por real e '+Number(c.cash)+'% em crédito nos pedidos pagos e concluídos. Peça seu cupom à loja.</p>':'')+mpLayout(s,cfg.layout||[]);
 const anchor=host.querySelector('[data-act="prod"]');
 if(!anchor)return;
 let parent=anchor;
 while(parent.parentElement!==host)parent=parent.parentElement;
 parent.before(box);
}
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true});
window.addEventListener('load',mount);
})();
