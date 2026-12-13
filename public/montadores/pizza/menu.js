const themes=['Forno a lenha','Cantina italiana','Brasa urbana','Jardim toscano']
const sizes=[['P',25,4,25],['M',30,6,30],['G',35,8,35]]
const styles=[['Tradicional',0],['Fina e crocante',0],['Borda de requeijão',8],['Borda de cheddar',8]]
const sauces=[['Tomate',0],['Sem molho',0],['Pesto',4],['Molho branco',3],['Chocolate',6]]
const categories={'Da casa':[0,1,2,3,4,5,13,8,7,12,9,11],Base:[],Queijos:[0,18,19,20,21,22,23],Carnes:[1,5,6,11,12,13,14,15,16,17],Horta:[2,3,4,7,8,9,10,24,25,26,27,28,29,37,38,39,40],Doces:[30,31,32,33,34,35,41,42,43,44],Mais:[36,37,38,39,40,41,42,43,44]}
const coords=(i,n)=>i%n*100/(n-1)+'% '+Math.floor(i/n)*100/(n-1)+'%'
const art=(file,n,i)=>'url('+file+'.webp) '+coords(i,n)+'/'+n*100+'% '+n*100+'% no-repeat'
const cut=i=>art('porcoes',5,i),extra=i=>art('extras',5,i),orig=i=>art('toppings',5,i)
const foodNames=['Muçarela','Pepperoni','Tomate','Manjericão','Cebola roxa','Frango','Presunto','Cogumelo','Azeitona preta','Milho','Brócolis','Camarão','Bacon','Calabresa','Carne seca','Frango desfiado','Atum','Salame','Parmesão','Gorgonzola','Cheddar','Requeijão','Búfala','Ricota','Pimentão','Alho','Rúcula','Azeitona verde','Tomate seco','Palmito','Morango','Banana','Chocolate','Abacaxi','Coco','Confeitos','Ovo','Pimenta','Orégano','Berinjela','Abobrinha','Kiwi','Manga','Uva','Amendoim']
const costs=[7,9,4,3,4,8,6,6,3,3,5,12,7,7,9,7,8,9,6,8,6,7,9,6,4,3,4,3,6,5,6,4,7,4,3,5,4,2,1,4,4,6,4,5,4]
const raw=[art('montagem',2,0),orig(1),art('montagem',2,1),art('fresh',2,0),orig(3),art('sabores',3,6),orig(6),orig(7),orig(2),orig(8),extra(21),extra(22),cut(0),cut(1),extra(23),orig(5),cut(2),cut(3),...Array.from({length:12},(_,i)=>cut(i+4)),cut(20),cut(21),cut(22),cut(19),extra(18),extra(15),cut(16),cut(17),cut(18),cut(23),cut(24),extra(10),extra(11),extra(12),extra(17)]
const cooked={1:art('assados',2,0),2:art('montagem',2,2),3:art('assados',2,1),4:art('assados',2,2),5:art('assados',2,3)}
const widths=[78,19,23,16,21,20,14,16,8,11,13,15,12,19,16,16,14,19,12,11,17,12,17,13,20,10,21,8,16,14,16,16,7,12,12,12,16,10,6,17,17,14,14,14,12]
const foods=foodNames.map((name,id)=>({id,name,cost:costs[id],raw:raw[id],cooked:cooked[id],width:widths[id]}))
// Bits in clockwise order, starting at the top right.
const zones=[15,12,3,8,1,4,2]
const portions=['','¼ sup. dir.','¼ inf. dir.','Direita','¼ inf. esq.','Dois quartos','Inferior','¾ sem sup. esq.','¼ sup. esq.','Superior','Dois quartos','¾ sem inf. esq.','Esquerda','¾ sem inf. dir.','¾ sem sup. dir.','Inteira']
const count=mask=>[1,2,4,8].filter(x=>x&mask).length
const area=(mask,color)=>'conic-gradient('+[1,2,4,8].map((k,i)=>(mask&k?color:'transparent')+' '+90*i+'deg '+90*(i+1)+'deg').join(',')+')'
const money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const initial=()=>({size:2,crust:0,sauce:0,items:{0:15,1:15,3:15}})
const lines=r=>[[sizes[r.size][1]+' cm · '+styles[r.crust][0],sizes[r.size][3]+styles[r.crust][1]],[sauces[r.sauce][0],sauces[r.sauce][1]],...Object.entries(r.items).map(([id,m])=>[foods[id].name,foods[id].cost*count(m)/4,m,+id])]
const price=r=>lines(r).reduce((s,[,value])=>s+value,0)
