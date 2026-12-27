(()=>{
const $=id=>document.getElementById(id), form=$('create'), admin=new URLSearchParams(location.search).get('equipe')==='1', url='/api/ingredientes?equipe='+Number(admin);
const groups={burger:{bread:'Pão',fill:'Recheio',sauces:'Molhos',sides:'Acompanhamento'},pizza:{q0:'Ingrediente'},sushi:{pieces:'Peça',extras:'Extra',temakis:'Temaki',tops:'Finalização'}};
const value=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const field=k=>form.elements.namedItem(k);
field('kind').onchange=()=>{const k=field('kind').value;field('stage').innerHTML=Object.entries(groups[k]).map(([id,n])=>'<option value="'+id+'">'+n+'</option>').join('');$('amount').firstChild.textContent=k==='pizza'?'Adicional por ¼ da pizza em reais':'Preço adicional em reais'};
field('kind').onchange();
let shop;
async function request(data,extra=''){
 const r=await fetch(url+extra,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 if(r.status===401){location.href='/entrar';throw Error('Entre na Mypeddi para continuar.')}
 const a=await r.json();if(!r.ok)throw Error(a.error||'Tente novamente.');return a;
}
async function photo(file){
 if(!file)return null;
 if(file.size>10000000)throw Error('Use uma imagem de até 10 MB.');
 const im=await createImageBitmap(file),canvas=document.createElement('canvas'),s=Math.min(1,680/Math.max(im.width,im.height));
 canvas.width=im.width*s;canvas.height=im.height*s;canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);im.close();
 return canvas.toDataURL('image/webp',.86);
}
async function run(button,fn){button.disabled=true;$('alert').textContent='';try{await fn()}catch(e){$('alert').textContent=e.message}finally{button.disabled=false}}
async function load(){
 shop=await request();form.hidden=admin;
 $('about').textContent=admin?'Fila da equipe · Max primeiro':shop.shop+' · Até '+shop.limit+' solicitações por mês.';
 $('talk').hidden=admin;$('talk').href='https://wa.me/5575999233911?text='+encodeURIComponent('Oi, sou da loja '+shop.shop+' ('+shop.slug+'). Quero ajuda com os ingredientes do montador.');
 $('list').replaceChildren();if(!shop.rows.length)$('list').textContent='Nenhuma solicitação ainda.';
 for(const row of shop.rows){
 const box=document.createElement('article'),done=row.status==='Adicionado';
 box.innerHTML='<strong>'+value(row.status)+'</strong><h3>#'+row.id+' · '+value(row.title)+'</h3><small>'+value(row.shop)+' · '+value(groups[row.kind][row.stage])+' · R$ '+(row.price/100).toFixed(2).replace('.',',')+' · '+new Date(row.created_at).toLocaleDateString('pt-BR')+'</small><p>'+value(row.details)+'</p><button class="ghost">Ver referência</button><div></div>'+row.messages.map(m=>'<p><b>'+value(m.by)+'</b> '+value(m.text)+'</p>').join('')+'<input placeholder="Escrever mensagem" aria-label="Mensagem" maxlength="600"><button>Enviar mensagem</button>';
 const [ref,send]=box.querySelectorAll('button');
 const update=async data=>{await request({id:row.id,rev:row.rev,...data});await load()};
 send.onclick=()=>run(send,()=>update({message:box.querySelector('input').value}));
 ref.onclick=()=>run(ref,async()=>{const img=(await request(null,'&referencia='+row.id)).rows[0]?.reference_photo;if(!img){ref.textContent='Sem foto enviada';return}const node=new Image();node.src=img;ref.nextElementSibling.replaceChildren(node)});
 if(admin&&!done){
 const d=document.createElement('details');d.innerHTML='<summary>Produção e publicação</summary><select>'+['Em análise','Em produção','Em testes','Recusado'].map(s=>'<option '+(row.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select><button>Atualizar status</button><label>Imagem final recortada<input type="file" accept="image/webp,image/png"></label><img hidden alt="Prévia"><button>Publicar nesta loja</button>';
 const [save,publish]=d.querySelectorAll('button');save.onclick=()=>run(save,()=>update({status:d.querySelector('select').value}));const img=d.querySelector('img');
 d.querySelector('input').onchange=e=>run(publish,async()=>{img.hidden=true;img.src=await photo(e.target.files[0]);img.hidden=false});
 publish.onclick=()=>run(publish,async()=>{if(img.hidden||!img.naturalWidth)throw Error('Confira a imagem final.');if(confirm('Adicionar '+row.title+' somente ao cardápio de '+row.shop+'?'))await update({publish:true,photo:img.src})});
 box.append(d)
 }
 $('list').append(box)
 }
}
form.onsubmit=e=>{e.preventDefault();run(form.querySelector('button'),async()=>{
 await request({storeId:shop.storeId,kind:field('kind').value,stage:field('stage').value,title:field('title').value,price:Math.round(field('price').valueAsNumber*100),details:field('details').value,photo:await photo(field('picture').files[0])});
 form.reset();field('kind').onchange();await load();$('alert').textContent='Solicitação enviada. Acompanhe o andamento nesta página.'
})};
load().catch(e=>{$('about').textContent=e.message});
})();