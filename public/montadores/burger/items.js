// All amounts in centavos. The order of layers is also the kitchen order.
const catalog=[]
const group=(kind,file,start,names,prices,scales=[])=>names.forEach((name,i)=>catalog.push({id:catalog.length,name,kind,file,cell:i+start,price:prices[i],scale:scales[i]||.8}))
group('core','main',0,['Gergelim','Smash','Cheddar','Alface','Tomate','Picles','Cebola roxa','Bacon'],[500,850,350,150,150,250,200,450],[.92,.94,.72,1,.79,.66,.76,.87])
group('core','plus',0,['Frango crispy','Ovo','Cebola caramelizada','Anéis de cebola','Suíço','Muçarela','Coalho','Gorgonzola','Grão-de-bico','Jalapeño','Cogumelos','Abacaxi','Frango grelhado','Porco desfiado','Abacate','Rúcula'],[950,250,350,390,450,350,450,450,900,250,390,250,850,950,390,200],[.95,.76,.7,.77,.73,.72,.73,.69,.93,.62,.73,.76,.91,.8,.78,.98])
group('core','buns',0,['Brioche','Australiano','Pão preto','Batata'],[500,650,650,550],[.92,.92,.92,.92])
group('core','buns',8,['Bovino 150 g','Suíno','Peixe','Batata palha','Presunto','Calabresa','Repolho roxo','Vinagrete'],[1250,950,990,250,250,430,150,250],[.94,.94,.9,.74,.85,.82,.76,.7])
group('sauce','sides',0,['Ketchup','Mostarda','Maionese de alho','Barbecue','Especial','Maionese verde','Cheddar cremoso','Pimenta'],[100,100,200,200,250,200,350,150])
group('side','sides',8,['Fritas','Fritas espiral','Onion rings','Rústicas','Nuggets','Fritas com bacon','Palitos de queijo','Tiras de frango'],[850,1100,1200,1050,1150,1550,1390,1490])
const sauceColors=['#d3210f','#ffbf04','#fff1cb','#641c0c','#ff9656','#b6cc71','#ff9800','#ac1306']
const breads=[0,24,25,26,27], groups=[[0,1,2,3,4,5,6,7,9,8,10,12,...breads.slice(1),28,29,30,16,20,21,11,13,14,15,17,18,19,22,23,31,32,33,34,35],catalog.slice(36,44).map(f=>f.id),catalog.slice(44).map(f=>f.id)]
const isBread=i=>breads.includes(i)
const isSide=i=>catalog[i]?.kind==='side'
const isSauce=i=>catalog[i]?.kind==='sauce'
const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const short=n=>money(n).replace(',00','')
const total=r=>r.reduce((sum,i)=>sum+catalog[i].price,0)
const layers=r=>r.filter(i=>!isSide(i))
const valid=r=>Array.isArray(r)&&isBread(r[0])&&r.length>1&&r.slice(1).every(i=>Number.isInteger(i)&&catalog[i]&&!isBread(i))&&r.some(i=>!isBread(i)&&!isSide(i)&&!isSauce(i))&&r.filter(isSide).length<=4
const qty=(r,i)=>r.filter(v=>v===i).length
const art=(file,i,n=file==='main'?3:4,rows=n)=>'background-image:url('+file+'.webp);background-size:'+n*100+'% '+rows*100+'%;background-position:'+(i%n)*100/(n-1)+'% '+Math.floor(i/n)*100/(rows-1)+'%'
function sprite(i,what){
 const f=catalog[i]
 if(f.art)return f.art;
 if(isBread(i)&&what==='top')return i===0?art('main',8):art('buns',f.cell)
 return art(f.file,f.cell+(isBread(i)&&i!==0&&what==='layer'?4:0))
}

