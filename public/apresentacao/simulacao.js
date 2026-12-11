'use strict';
const $=s=>document.querySelector(s), modes=['mesa','cozinha','delivery','caixa'];
const key='mypeddi-operacao-demo-v1', raw=new URLSearchParams(location.search).get('tela'), mode=modes.includes(raw)?raw:'cozinha';
const names={mesa:['Salão e comandas','O QR identifica a mesa antes do pedido entrar na comanda.'],cozinha:['Operação da loja','Acompanhe pedidos novos, em preparo e prontos como na fila da cozinha.'],delivery:['Delivery próprio','Acompanhe um pedido de entrega até chegar ao cliente.'],caixa:['Caixa e relatórios','Confira o movimento do turno e registre pagamentos fictícios.']};
const states={novo:'Novo',preparo:'Em preparo',pronto:'Pronto',rota:'Em rota',entregue:'Entregue'};
const clean=()=>[{id:101,channel:'mesa',where:'Mesa 06',item:'Smash Clássico',note:'Sem cebola · bacon extra',price:34.9,state:'novo',pay:''},{id:102,channel:'delivery',where:'Entrega de exemplo',item:'Duplo Cheddar',note:'Molho da casa à parte',price:42.9,state:'preparo',pay:''},{id:100,channel:'mesa',where:'Mesa 02',item:'Bacon Supremo',note:'',price:37.9,state:'entregue',pay:'Pix'}];
function get(){try{const s=JSON.parse(localStorage.getItem(key));if(Array.isArray(s)&&s.every(x=>x&&x.id))return s}catch{}return clean()}
const qs=new URLSearchParams(location.search), staged=qs.get('vitrine')==='1';
if(staged)document.documentElement.classList.add('stage-embed','stage-'+mode);
let rows=staged?clean():get(),filter='todos';const status=$('#status'), content=$('#content');
function update(msg){let saved=true;try{if(!staged)localStorage.setItem(key,JSON.stringify(rows))}catch{saved=false}render();status.textContent=msg+(saved?'':' As mudanças só estarão nesta tela.')}
function n(tag,cls,t){const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e}
function btn(t,f,cls='primary'){const b=n('button',cls,t);b.type='button';b.onclick=f;return b}
function link(t,href){const a=n('a','actionLink',t);a.href=href;return a}
const money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function add(channel,note){const id=Math.max(100,...rows.map(x=>x.id))+1;rows.push({id,channel,where:channel==='delivery'?'Entrega de exemplo':'Mesa 06',item:channel==='delivery'?'Duplo Cheddar':'Smash Clássico',note,price:channel==='delivery'?42.9:34.9,state:'novo',pay:''});filter='todos';update('Pedido #'+id+' criado na simulação. Abre Cozinha para acompanhar.')}
function area(title){const a=n('article');a.append(n('h2','',title));return a}
function card(o,actions=[]){const c=n('article'), r=n('div','row'), v=n('div');v.append(n('strong','',o.where+' · #'+o.id),n('p','',o.item+' · '+money(o.price)));r.append(v,n('span','pill '+(o.pay?'pago':o.state),o.pay?'Pago · '+o.pay:states[o.state]));c.append(r);if(o.note)c.append(n('p','note',o.note));if(actions.length){const z=n('div','actions');z.append(...actions);c.append(z)}return c}
function advance(o,next){o.state=next;update('Pedido #'+o.id+': '+states[next]+'.')}
function kitchenActions(o){if(o.state==='novo')return [btn('Iniciar preparo',()=>advance(o,'preparo'))];if(o.state==='preparo')return [btn('Marcar pronto',()=>advance(o,'pronto'))];return []}
function list(data,actions,empty){const div=n('div','queue');if(!data.length){const a=area('Sem pedidos nesta etapa');a.append(n('p','',empty));div.append(a)}else data.forEach(o=>div.append(card(o,actions(o))));return div}
function stagedView(){
 const board=n('div','stage-board');
 const addBoard=(group,title,tone)=>{const lane=n('section','stage-lane '+tone);lane.append(n('h2','',title),n('span','stage-count',String(group.length)));if(!group.length)lane.append(n('p','stage-empty','Sem pedidos'));group.forEach(o=>lane.append(card(o)));board.append(lane)};
 if(mode==='cozinha'||mode==='delivery'){
  const targets=mode==='delivery'?[['preparo','Em preparo','blue'],['pronto','Pronto','mint'],['rota','Em rota','gold'],['entregue','Entregue','mint']]:[['novo','Novos','gold'],['preparo','Em preparo','blue'],['pronto','Prontos','mint']];
  board.style.setProperty('--lanes',targets.length);
  const filtered=mode==='delivery'?rows.filter(x=>x.channel==='delivery'):rows;
  const pill=n('p','stage-caption',mode==='delivery'?'Pedidos de entrega · Loja de demonstração':'Fila de pedidos · Loja de demonstração');
  targets.forEach(([id,title,tone])=>addBoard(filtered.filter(x=>x.state===id),title,tone));content.append(pill,board);return;
 }
 if(mode==='mesa'){
  const scan=area('Mesa 06');scan.className='stage-table';const qr=n('img','qr');qr.src='assets/qr-mesa-demo.svg';qr.alt='QR da Mesa 06 de demonstração';scan.append(qr,n('p','','Cardápio da mesa'));content.append(scan,n('p','stage-caption','Comanda · últimos pedidos'),...rows.filter(x=>x.channel==='mesa'&&x.where==='Mesa 06').slice().reverse().map(o=>card(o)));return;
 }
 const paid=rows.filter(x=>x.pay), stats=n('div','stats');
 [['Vendas pagas',money(paid.reduce((sum,o)=>sum+o.price,0))],['Pagamentos',String(paid.length)],['Em aberto',String(rows.length-paid.length)]].forEach(([label,value])=>{const a=n('article');a.append(n('span','',label),n('b','',value));stats.append(a)});const listPay=area('Vendas registradas');
 paid.forEach(o=>{const line=n('p','stage-pay');line.append(n('strong','',o.pay+' · #'+o.id),n('span','',money(o.price)));listPay.append(line)});
 content.append(n('p','stage-caption','Relatório do turno · Loja de demonstração'),stats,listPay);
}
function render(){content.replaceChildren();if(staged){stagedView();return;}if(mode==='mesa'){
 const duo=n('div','split'), scan=area('QR de teste · Mesa 06'), client=area('Visão do cliente');client.id='cliente';
 scan.append(n('p','','Aponte a câmera para abrir a experiência da mesa. O botão ao lado do QR funciona no mesmo aparelho.'));const q=n('img','qr');q.src='assets/qr-mesa-demo.svg';q.alt='QR Code da mesa 06 de demonstração';scan.append(q,link('Abrir como cliente','#cliente'));
 client.append(n('p','','Mesa 06 identificada · 1 Smash Clássico por '+money(34.9)));const l=n('label','labelInput','Observação');const i=n('input');i.value='Sem cebola';i.maxLength=100;l.append(i);client.append(l);const a=n('div','actions');a.append(btn('Simular pedido da mesa',()=>add('mesa',i.value.trim())),link('Ver na cozinha','?tela=cozinha'));client.append(a);duo.append(scan,client);content.append(duo,list(rows.filter(x=>x.channel==='mesa').slice().reverse(),o=>o.pay?[]:[link('Ver no caixa','?tela=caixa')],'Os pedidos da mesa aparecem aqui.'));
 }else if(mode==='cozinha'){
 const f=n('div','filters');for(const [v,t] of [['todos','Todos'],['novo','Novos'],['preparo','Em preparo'],['pronto','Prontos']]){const count=rows.filter(o=>['novo','preparo','pronto'].includes(o.state)&&(v==='todos'||o.state===v)).length;const b=btn(t+' '+count,()=>{filter=v;render();content.querySelector('[aria-pressed=true]')?.focus()},'');b.setAttribute('aria-pressed',String(v===filter));f.append(b)}content.append(f,list(rows.filter(o=>['novo','preparo','pronto'].includes(o.state)&&(filter==='todos'||o.state===filter)).slice().reverse(),kitchenActions,'Simula um pedido pelo QR ou pelo delivery.'));
 }else if(mode==='delivery'){
 const a=area('Pedidos de entrega');a.append(n('p','','Do preparo à entrega. Cria outro pedido para testar desde o início.'));const z=n('div','actions');z.append(btn('Simular nova entrega',()=>add('delivery','Retirada pelo entregador · exemplo')),link('Ver fila da cozinha','?tela=cozinha'));a.append(z);content.append(a,list(rows.filter(o=>o.channel==='delivery').slice().reverse(),o=>o.state==='pronto'?[btn('Enviar para entrega',()=>advance(o,'rota'))]:o.state==='rota'?[btn('Confirmar entrega',()=>advance(o,'entregue'))]:kitchenActions(o),'Nenhuma entrega registrada.'));
 }else{
 const stats=n('div','stats'), paid=rows.filter(o=>o.pay);for(const [name,value] of [['Vendas pagas',money(paid.reduce((s,o)=>s+o.price,0))],['Pagamentos',String(paid.length)],['Em aberto',String(rows.length-paid.length)]]){const a=n('article');a.append(n('span','',name),n('b','',value));stats.append(a)}
 const a=area('Relatório do turno');a.append(n('p','', 'As vendas pagas alimentam o total. Registra um pagamento de teste abaixo.'));const amounts=n('div','actions');for(const m of ['Pix','Cartão'])amounts.append(n('span','pill',m+' · '+money(paid.filter(o=>o.pay===m).reduce((s,o)=>s+o.price,0))));a.append(amounts);content.append(stats,list(rows.slice().reverse(),o=>o.pay?[]:['Pix','Cartão'].map(m=>btn('Marcar '+m+' pago',()=>{o.pay=m;update('Pagamento de teste registrado no relatório.')},'quiet')),'Nenhum pedido registrado.'),a);
 }}
$('#title').textContent=names[mode][0];$('#subtitle').textContent=names[mode][1];$('#view').value=mode;$('#view').onchange=e=>{if(modes.includes(e.target.value))location.search='?tela='+e.target.value};
document.querySelectorAll('[data-mode]').forEach(a=>{if(a.dataset.mode===mode)a.setAttribute('aria-current','page')});
$('#reset').onclick=()=>{rows=clean();filter='todos';update('A simulação voltou aos pedidos iniciais.')};addEventListener('storage',e=>{if(!staged&&e.key===key){rows=get();render()}});render();

if(staged&&qs.has('play')){
 const orders=()=>rows.find(o=>o.id===(mode==='delivery'?102:101));
 const steps={
  mesa:[()=>add('mesa','Sem cebola · observação da mesa')],
  cozinha:[()=>advance(orders(),'preparo'),()=>advance(orders(),'pronto')],
  delivery:[()=>advance(orders(),'pronto'),()=>advance(orders(),'rota'),()=>advance(orders(),'entregue')],
  caixa:[()=>{orders().pay='Pix';update('Pix fictício registrado. Total atualizado no relatório.')}]
 }[mode];
 steps.forEach((action,i)=>{
  if(qs.has('static')){action();return;}
  setTimeout(action,1100+i*2100);
 });
}
