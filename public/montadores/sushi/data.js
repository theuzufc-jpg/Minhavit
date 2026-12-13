const a=['Niguiri de salmão','Niguiri de atum','Niguiri de camarão','Niguiri de avocado','Niguiri de peixe branco','Niguiri de salmão maçaricado','Niguiri de tamago','Jyo de cebolinha','Gunkan de ikura','Gunkan de atum picante','Hossomaki de salmão','Hossomaki de atum','Kappa maki de pepino','Hossomaki de takuan','Futomaki de kani','Uramaki Philadelphia','Uramaki Califórnia','Uramaki de camarão crocante','Uramaki de atum e avocado','Uramaki de manga e pepino','Hot roll Philadelphia','Hot roll de camarão','Hot roll com cream cheese','Hot roll com tarê','Hot roll spicy de salmão'];
const b=['Sashimi de salmão','Sashimi de atum','Sashimi de peixe branco','Sashimi de salmão maçaricado','Jyo de maracujá','Jyo de ikura','Jyo de manga','Jyo de salmão e pepino','Uramaki de massago','Uramaki de gergelim preto','Uramaki de avocado','Uramaki de salmão e avocado','Niguiri de unagi','Niguiri de kani','Niguiri de polvo','Hot roll crocante com tarê'];
const extra=['Salada wakame','Wasabi','Gengibre em conserva','Shoyu','Tarê','Maionese picante','Gergelim','Cebolinha','Cebola crocante','Massago','Molho sweet chili','Cream cheese','Temaki de salmão','Temaki de camarão','Temaki de atum','Temaki de pepino'];
const make=(name,id,kind,category,price,hot=false)=>({name,id,kind,category,price,hot});
export const items=[...a.map((x,i)=>make(x,'a'+i,'pecas',i<7?'Niguiri':i<10?'Especiais':i<15?'Maki':i<20?'Uramaki':'Hot roll',i<10?450+(i%3)*50:i<15?290:i<20?390:490,i>=20)),...b.map((x,i)=>make(x,'b'+i,'pecas',i<4?'Sashimi':i<8?'Especiais':i<12?'Uramaki':i<15?'Niguiri':'Hot roll',i<4?560:i<8?520:i<12?430:i<15?490:520,i===15)),...extra.map((x,i)=>make(x,'e'+i,i<6||i===10?'extras':i<12?'final':'temaki',i<3?'Acompanhamentos':i<6||i===10?'Molhos':i<12?'Coberturas':'Temaki',[450,190,190,0,200,230,90,100,180,240,220,230,2390,2690,2590,1990][i]))];
items.push(
 {...make('Shoyu light','f0','extras','Molhos',150),asset:'e3'},
 {...make('Hashi embalado','f1','extras','Acompanhamentos',0),asset:'h1'},
 {...make('Molheira vazia','f2','extras','Acompanhamentos',120),asset:'molheira'},
 {...make('Guardanapos','f3','extras','Acompanhamentos',0),asset:'guardanapos'}
);
export const itemMap=Object.fromEntries(items.map(x=>[x.id,x]));
export const trayDefs={
 r0:{name:'Bentô vermelha e preta',max:16},t0:{name:'Retangular preta',max:24},t1:{name:'Retangular branca',max:24},t2:{name:'Barca japonesa',max:12},t3:{name:'Caixa kraft',max:24},t4:{name:'Caixa estampada',max:24},t5:{name:'Bandeja dupla',max:16}
};
export const themes={urbano:'Japonês urbano',madeira:'Madeira tradicional',bambu:'Bambu natural',marmore:'Mármore preto',vulcanica:'Pedra vulcânica',minimal:'Japonês minimalista',sakura:'Sakura',neon:'Neon de Tóquio',custom:'Imagem própria'};
export const base={brand:'Nori Sushi',accent:'#ffe138',theme:'urbano',tray:'r0',capacity:8,mode:'combo',logo:'',background:'',extraPrices:{}};
const storeKey='mypeddi.sushi.settings.v1';
export function readSettings(){try{const v=JSON.parse(localStorage.getItem(storeKey)||'{}');return {...base,...v};}catch{return {...base};}}
export function saveSettings(v){localStorage.setItem(storeKey,JSON.stringify(v));}
export const currency=(v)=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
