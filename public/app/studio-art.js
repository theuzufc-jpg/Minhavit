// Atlas de fotos indexado pelo identificador do ingrediente, não pela posição exibida.
window.studioArt=function(k,o,part){
 const id=o.r;
 const atlas=(file,i,n=5)=>'background-image:url('+file+'.webp);background-size:'+n*100+'% '+n*100+'%;background-position:'+((i%n)*100/(n-1))+'% '+(Math.floor(i/n)*100/(n-1))+'%;';
 if(k==='burger'&&['top','bottom','profile'].includes(part)){
 const cell=part==='bottom'?1:part==='top'?0:({1:2,2:3,3:4,4:5,5:6,6:7,7:8,8:9,9:10,10:11,11:12,12:13,18:15,19:14})[id];
 if(cell!=null&&(part==='profile'||id==='0'||part==='bottom'&&/^[bx]:/.test(id)))return atlas('/studio/perfil',cell,4);
 }
 const br=i=>atlas('/studio/f'+Math.floor(i/25),i%25);
 if(/^b:\d+$/.test(id))return br(+id.slice(2));
 if(/^x:\d+$/.test(id))return 'background-image:url(/api/ingredientes/foto?id='+id.slice(2)+');';
 const root='/montadores/'+k+'/';
 if(k==='burger'){
  const i=+id;
  if(part==='bottom'&&i===0)return atlas(root+'main',0,3);
  if(i===0)return atlas(root+'main',8,3);
  if(i<8)return atlas(root+'main',i,3);
  if(i<24)return atlas(root+'plus',i-8,4);
  if(i<36)return atlas(root+'buns',i-24+(i>=28||part==='bottom'?4:0),4);
  return atlas(root+'sides',i-36,4);
 }
 if(k==='sushi'){
  if(id==='f0')return br(161);
  const file=({f1:'h1',f2:'molheira',f3:'guardanapos'})[id]||id;
  return /^[a-z0-9]+$/.test(file)?'background-image:url('+root+'img/'+file+'.webp);':'';
 }
 const [type,n]=id.split(':'),i=+n;
 if(type==='sauce')return i===1?atlas(root+'forno',2,2):atlas(root+'bases',i===0?5:i-2,3);
 if(type==='size'||type==='crust')return type==='size'||!i?atlas(root+'forno',2,2):atlas(root+'bases',5+i,3);
 const cut=i=>atlas(root+'porcoes',i),extra=i=>atlas(root+'extras',i),orig=i=>atlas(root+'toppings',i);
 const art=(file,n,i)=>atlas(root+file,i,n);
 const raw=[art('montagem',2,0),orig(1),art('montagem',2,1),art('fresh',2,0),orig(3),art('sabores',3,6),orig(6),orig(7),orig(2),orig(8),extra(21),extra(22),cut(0),cut(1),extra(23),orig(5),cut(2),cut(3),...Array.from({length:12},(_,i)=>cut(i+4)),cut(20),cut(21),cut(22),cut(19),extra(18),extra(15),cut(16),cut(17),cut(18),cut(23),cut(24),extra(10),extra(11),extra(12),extra(17)];
 return raw[i]||'';
};
