(function(){
const root=document.createElement('dialog');
root.id='mpStudio';
root.setAttribute('aria-label','Studio da loja');
document.body.append(root);
const $=q=>root.querySelector(q),e=esc;
const tabs={layout:'Vitrine',combos:'Combos',crm:'Clientes',stock:'Ingredientes',club:'Clube'};
let d,c,s,tab='layout',pid,people,filter='',segment='Todos',sending=false;
const button=(name,op,id='',cls='')=>'<button type="button" class="'+cls+'" data-op="'+op+'" data-key="'+e(id)+'">'+e(name)+'</button>';
const field=(title,key,v,type='text')=>'<label>'+e(title)+'<input type="'+type+'" data-path="'+e(key)+'" value="'+e(v)+'" '+(type==='number'?'step="any"':'maxlength="150"')+'></label>';
const row=h=>'<div class="rowx">'+h+'</div>';
const select=(id,options,v)=>'<select aria-label="'+e(id)+'" id="'+id+'">'+options.map(([k,n])=>'<option value="'+e(k)+'" '+(k===v?'selected':'')+'>'+e(n)+'</option>').join('')+'</select>';
const note=t=>{$('output').textContent=t};
const preview=()=>{$('#preview').innerHTML=mpLayout(s,c.layout)||'';$('#preview').querySelectorAll('[data-act]').forEach(b=>{b.removeAttribute('data-act');b.disabled=true})};
const now=()=>new Date(Date.now()-10800000).toISOString().slice(0,10);
function customers(){
 const map=new Map();
 for(const o of d.orders){
 const phone=String(o.customer_phone||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');
 if(!/^\d{10,11}$/.test(phone))continue;
 if(!map.has(phone))map.set(phone,{phone,name:o.customer_name,orders:[],sum:0,count:0,points:0,credit:0,rewards:[]});
 const a=map.get(phone);a.orders.push(o);
 if(o.pay_status==='pago'&&o.status==='concluido'){
 a.last=a.last||o.created_at;a.sum+=o.total_cents;a.count++;a.birth=a.birth||o.birth;
 }
 }
 for(const m of d.moves.filter(x=>x.active)){const a=map.get(m.phone);if(a){a.points+=m.points;a.credit+=m.credit}}
 for(const m of d.rewards){const a=map.get(m.phone);if(a){a.points-=m.points;a.credit-=m.credit;a.rewards.push(m)}}
 return [...map.values()].sort((a,b)=>b.sum-a.sum);
}
function layout(){
 const kinds={banner:'Banner',text:'Texto',section:'Seção',product:'Produto',category:'Categoria'};
 return '<h2>Monte a vitrine acima do cardápio</h2><p>Arraste pelo símbolo ⠿ ou use as setas. O catálogo completo continua logo abaixo.</p><div class="two"><div>'+
 row(button('+ Seção','add','section')+button('+ Texto','add','text')+button('+ Banner','add','banner'))+
 ['product','category'].map(k=>row(select(k,(k==='product'?s.prods:s.cats).map(p=>[p.id,p.n]))+button('+ '+kinds[k],'add',k))).join('')+
 c.layout.map((a,i)=>'<article data-index="'+i+'">'+row('<button class="handle" aria-label="Mover bloco">⠿</button><b>'+kinds[a.type]+'</b>'+button('↑','up',i)+button('↓','down',i)+button('Remover','remove',i))+(a.type==='product'?e(a.title):field('Título ou texto','layout.'+i+'.title',a.title))+(a.type==='banner'?field('Endereço HTTPS da imagem','layout.'+i+'.img',a.img):'')+'</article>').join('')+'</div><div id="preview"></div></div>';
}
function stock(){
 const product=s.prods.find(x=>x.id===pid);
 const items=Object.entries(c.stock);
 const recipe=c.recipes[pid]||{};
 return '<h2>Estoque e ficha técnica</h2><p>Use a mesma unidade na compra e na receita. A baixa acontece no pedido e o cancelamento devolve os ingredientes. Salve antes de receber vendas.</p>'+
 button('+ Ingrediente','ingredient')+items.map(([id,i])=>'<article>'+row(field('Ingrediente','stock.'+id+'.name',i.name)+select('unit'+id,['un','g','kg','ml','L'].map(k=>[k,k]),i.unit)+field('Saldo','stock.'+id+'.qty',i.qty,'number')+field('Alerta em','stock.'+id+'.min',i.min,'number')+field('R$ por unidade','stock.'+id+'.cost',i.cost/100,'number'))+'<div id="alert'+id+'"></div></article>').join('')+
 (product?'<h2>Consumo por produto</h2>'+select('pid',s.prods.map(p=>[p.id,p.n]),pid)+'<p>Quantidade por item ou por kg para produtos por peso. Deixe 0 se não usa.</p>'+row(items.map(([id,i])=>field(i.name+' ('+i.unit+')','recipes.'+pid+'.'+id,recipe[id]||0,'number')).join(''))+'<article id="cost"></article>':'Cadastre um produto para montar uma receita.');
}
function costs(){
 let cost=0;
 for(const [id,i] of Object.entries(c.stock)){
 const warn=$('#alert'+id);warn.className=i.qty<=i.min?'alert':'';warn.textContent=i.qty<=i.min?'Estoque baixo · '+i.name:'';
 cost+=i.cost*(c.recipes[pid]?.[id]||0);
 }
 const p=s.prods.find(x=>x.id===pid);if(!p)return;
 const price=p.promo||p.preco;
 $('#cost').textContent='Ingredientes '+brl(Math.round(cost))+' · Venda '+brl(price)+' · Margem antes das demais despesas '+(price?((price-cost)*100/price).toFixed(1)+'%':'—');
}
function crm(){
 return '<h2>Relacionamento e resgates</h2><p>Totais de pedidos pagos e concluídos por telefone. Confira a identidade antes de entregar um cupom.</p>'+
 row('<input id="search" placeholder="Nome ou telefone" value="'+e(filter)+'">'+select('segment',['Todos','VIP','Aniversário hoje','Inativos há 30 dias'].map(x=>[x,x]),segment))+
 '<label>Mensagem da campanha manual<textarea id="msg">Oi, {nome}! Temos novidades no cardápio. Quer conhecer?</textarea></label><p>Envie apenas a clientes que autorizaram. O WhatsApp abre para revisão individual.</p><div id="people"></div>';
}
function list(){
 let total=0,count=0;
 const html=people.map(a=>{
 const vip=a.sum>=c.club.vip,bday=a.birth?.slice(5)===now().slice(5);
 if(![a.name,a.phone].join(' ').toLowerCase().includes(filter.toLowerCase())||segment==='VIP'&&!vip||segment==='Aniversário hoje'&&!bday||segment.startsWith('Inativos')&&(!a.last||Date.now()-Date.parse(a.last)<2592e6))return '';
 total+=a.sum;count++;
 return '<details><summary><b>'+e(a.name)+'</b> · '+(vip?'VIP':a.count>1?'Frequente':'Inicial')+' · '+brl(a.sum)+' · '+a.count+' compra(s)</summary><p>'+a.phone+' · Aniversário '+e(a.birth?.slice(5).split('-').reverse().join('/')||'não informado')+'</p>'+
 row(button('Revisar no WhatsApp','wa',a.phone))+'<p>'+a.points+' pontos · '+brl(a.credit)+' em crédito</p>'+
 (c.club.on?row((a.points>=c.club.threshold?button('Trocar pontos','points',a.phone):'')+(a.credit>0?button('Emitir crédito','credit',a.phone):'')+(bday&&c.club.gift?button('Cupom de aniversário','birthday',a.phone):'')):'')+
 a.rewards.map(r=>'<p><b>'+e(r.code)+'</b> · '+brl(r.amount)+(r.used_by?' · usado':' · disponível')+'</p>').join('')+
 a.orders.map(o=>'<article>#'+e(o.code)+' · '+new Date(o.created_at).toLocaleDateString('pt-BR')+' · '+brl(o.total_cents)+' · '+e(o.status)+' / '+e(o.pay_status)+'<p>'+e((o.items||[]).map(i=>i.quantity+' × '+i.name).join(', '))+'</p></article>').join('')+'</details>';
 }).join('');
 $('#people').innerHTML='<b>'+count+' clientes · '+brl(total)+'</b>'+html;
}
function club(){
 return '<h2>Clube da loja</h2><p>Válido para novos pedidos concluídos e pagos. A loja emite cupons individuais em Clientes. O subtotal deve superar o crédito. Aniversário vale uma vez por ano, no dia informado.</p>'+
 '<label><input type="checkbox" data-path="club.on" '+(c.club.on?'checked':'')+'> Ativar em plano com cupons</label>'+
 row(Object.entries({rate:'Pontos por R$ 1',cash:'Cashback (%)',threshold:'Pontos por recompensa',prize:'Recompensa (R$)',gift:'Aniversário (R$)',vip:'VIP a partir de (R$)'}).map(([k,t])=>field(t,'club.'+k,c.club[k]/(['gift','prize','vip'].includes(k)?100:1),'number')).join(''))+'<p>Inicial até uma compra, Frequente a partir da segunda, VIP pelo total gasto. O crédito só pode ser usado nesta loja.</p>';
}
function draw(){
 root.innerHTML=row('<strong style="flex:1">Mypeddi Studio · '+e(s.nome)+'</strong>'+button('Fechar','exit'))+row(Object.entries(tabs).map(([k,v])=>button(v,'tab',k,tab===k?'sel':'')).join(''))+
 ({layout,stock,crm,club,combos:()=>'<h2>Combina com seu pedido</h2><article><label><input type="checkbox" data-path="combos" '+(c.combos?'checked':'')+'> Sugerir até três itens na sacola</label><p>Prioriza compras em conjunto nos últimos 500 pedidos pagos e concluídos. Sem histórico, sugere bebidas, acompanhamentos e destaques disponíveis. O cliente escolhe as opções antes de adicionar.</p></article>'})[tab]()+ (tab==='crm'?'':row(button(tab==='layout'?'Publicar vitrine':'Salvar alterações','save','','sel')))+'<output role="status"></output>';
 if(tab==='layout')preview();if(tab==='stock')costs();if(tab==='crm')list();
}
async function load(){
 root.innerHTML='<p>Carregando a loja…</p><output></output>';
 try{
 s=store();d=await mvApi('/api/painel/studio');c=d.settings;
 c.layout??=[];c.stock??={};c.recipes??={};c.club??={on:false,rate:1,cash:0,threshold:100,prize:500,gift:0,vip:50000};
 pid=s.prods[0]?.id;people=customers();draw();
 }catch(err){root.innerHTML=button('Fechar','exit')+'<output></output>';note(err.message)}
}
function move(i,j){if(j<0||j>=c.layout.length)return;c.layout.splice(j,0,c.layout.splice(i,1)[0]);draw()}
root.oninput=ev=>{
 const t=ev.target;if(t.id==='search'){filter=t.value;list();return}
 if(!t.dataset.path)return;
 const path=t.dataset.path.split('.'),k=path.pop();let target=c;
 for(const name of path){if(['__proto__','constructor','prototype'].includes(name))return;target=target[name]??={}}
 const val=t.type==='number'?Number(t.value):t.type==='checkbox'?t.checked:t.value;
 target[k]=['gift','prize','vip'].includes(k)?Math.round(val*100):k==='cost'?val*100:val;
 if(path[0]==='recipes'&&!val)delete target[k];
 if(tab==='layout')preview();if(tab==='stock')costs();
};
root.onchange=ev=>{
 const t=ev.target;if(t.id==='pid'){pid=t.value;draw()}
 if(t.id==='segment'){segment=t.value;list()}
 if(t.id.startsWith('unit'))c.stock[t.id.slice(4)].unit=t.value;
};
root.onpointerdown=ev=>{
 if(!ev.target.matches('.handle'))return;
 const i=Number(ev.target.closest('article').dataset.index);ev.target.setPointerCapture(ev.pointerId);
 let dest;
 root.onpointermove=m=>{
 const next=document.elementFromPoint(m.clientX,m.clientY)?.closest('[data-index]');
 dest?.classList.remove('over');dest=next;dest?.classList.add('over');
 };
 root.onpointerup=()=>{root.onpointermove=root.onpointerup=null;if(dest)move(i,Number(dest.dataset.index))};
 root.onpointercancel=()=>{root.onpointermove=root.onpointerup=null;dest?.classList.remove('over')};
};
root.onclick=async ev=>{
 const btn=ev.target.closest('[data-op]');if(!btn||sending)return;
 const {op,key:k}=btn.dataset;
 if(op==='exit')return root.close();
 if(op==='wa'){const a=people.find(x=>x.phone===k);return window.open('https://wa.me/55'+k+'?text='+encodeURIComponent($('#msg').value.replaceAll('{nome}',a.name)),'_blank','noopener')}
 if(op==='tab')tab=k;
 if(op==='add'){
 const id=$('#'+k)?.value||'';const item=(k==='category'?s.cats:s.prods).find(p=>p.id===id);
 if(['category','product'].includes(k)&&!item)return note('Cadastre esse item no cardápio primeiro.');
 c.layout.push({type:k,id,title:item?.n||'',img:''});
 }
 if(op==='up'||op==='down')return move(+k,Number(k)+(op==='up'?-1:1));
 if(op==='remove')c.layout.splice(+k,1);
 if(op==='ingredient')c.stock['i'+crypto.randomUUID()]={name:'',unit:'un',qty:0,min:0,cost:0};
 if(['save','points','birthday','credit'].includes(op)){
 if(op!=='save'&&!confirm('Emitir um cupom para '+k+'? O saldo utilizado será reservado.'))return;
 const value=tab==='stock'?{stock:c.stock,recipes:c.recipes}:c[tab];
 try{
 sending=true;note('Salvando…');
 const r=await mvApi('/api/painel/studio',{body:{id:d.id,revision:d.revision,tab,value,reward:op==='save'?null:op,phone:k}});
 if(r.code){await load();note('Cupom emitido · '+r.code)}else{d.revision=r.revision;note('Salvo em '+s.nome+'.')}
 }catch(err){note(err.message)}finally{sending=false}
 return;
 }
 draw();
};
function attach(){
 const host=document.querySelector('#app main.main')||document.querySelector('#app .main');
 if(!host||!MV_REAL.store||document.getElementById('mpOpen'))return;
 const b=document.createElement('button');b.id='mpOpen';b.textContent='Abrir Studio · Vitrine, clientes e estoque';b.onclick=()=>{root.showModal();load()};host.prepend(b);
}
new MutationObserver(attach).observe(document.getElementById('app'),{childList:true,subtree:true});attach();
})();
