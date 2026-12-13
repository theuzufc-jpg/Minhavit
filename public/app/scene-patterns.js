/* Original, transparent artwork. Paths do not contain merchant data. */
(function(){
'use strict';
const motifs={
 burger:'M5 26c0-10 8-18 19-18s20 8 20 18H5zm1 5c5-5 9 5 15 0s9 4 14 0 7 0 9 0M5 36h39v3c0 4-4 6-8 6H13c-4 0-8-2-8-6zM14 18l3-2m7 2 2 2m7-5 3 2',
 fries:'M11 23h28l-4 21H15zM14 22 12 8l5-1 3 15m2 0V5h6v18m3 0 4-17 5 1-3 16M20 32c2 4 8 4 10 0',
 cup:'M12 17h26l-4 27H16zM10 17v-4h30v4m-14-4 4-9 9-2M19 28c4-3 8 3 13 0',
 sauce:'M17 18h15l4 8v17H13V26zm4-1 3-12h3l2 12m-12 13h15v8H17z',
 fire:'M24 45C8 44 7 31 14 22c-1 7 5 5 6-2 2-6 1-13 7-17 0 9 5 14 8 18 8 12 2 24-11 24zm0 0c-7-4-6-9 1-16 0 5 6 7 3 14',
 pepper:'M5 34c13 9 34 4 39-11 2-7-7-11-11-4-7 11-17 14-28 15zm37-18c0-5 2-7 5-8M18 16l3-3m-9 6 2 2',
 steam:'M13 44c9-9-8-14 0-25C19 12 14 8 12 5m13 39c9-9-8-14 0-25 6-7 1-11-1-14m13 39c9-9-8-14 0-25 6-7 1-11-1-14',
 star:'M24 2q0 20 22 22-22 0-22 22Q24 25 2 24 24 23 24 2z',
 layer:'M4 17q11-19 41-6M2 25q6 6 12 1t12 0 12-1 10 0M1 34c17-8 28-1 46-7M4 42q23 5 41-5M14 12l2-2m10 0 2 2m7-4 2 2',
 stamp:'M25 3a21 21 0 1 0 0 42 21 21 0 0 0 0-42zm0 4a17 17 0 1 0 0 34 17 17 0 0 0 0-34zM16 35l11-14m-5-2 5-8 8 5-5 8zm5 0 4-5',
 seed:'M7 16C3 10 13 7 16 9c4 4-3 10-9 7zm22 16c-4-5 1-12 7-10 4 4-3 12-7 10zM6 40c0-3 4-4 5-2 2 3-4 5-5 2zm33-25c-3-1-2-6 1-6 3 0 2 6-1 6z',
 fold:'M2 24h5V12l7-7h20l7 7v12h5m0 2h-5v11l-7 7H14l-7-7V26H2m12-12h4m4 0h4m4 0h4m-20 20h4m4 0h4m4 0h4',
 wave:'M0 36a12 12 0 0 1 24 0 12 12 0 0 1 24 0M0 42a12 12 0 0 1 24 0 12 12 0 0 1 24 0M-12 24a12 12 0 0 1 24 0 12 12 0 0 1 24 0 12 12 0 0 1 24 0M0 15a12 12 0 0 1 24 0 12 12 0 0 1 24 0',
 pop:'M3 8h1m5 0h2m7 0h3m6 0h4m6 0h6M3 17h1m5 0h2m7 0h3m6 0h4m6 0h6M9 26h2m7 0h3m6 0h4m6 0h6m-25 9h3m6 0h4m6 0h6m-16 9h4m6 0h6',
 oven:'M4 38H45v4H4zm3 0V27a18 18 0 0 1 36 0v11m-31 0V27a13 13 0 0 1 26 0v11M22 9V5h9v6M9 19l4 2m7-10 1 4m15 1-3 4m-14 18c-3-6 2-7 2-12 6 5 3 7 6 7 2 0 2-3 2-4 5 5 3 7 1 9',
 slice:'M6 41 16 5c13 0 24 7 30 19L6 41zm9-31c12 0 20 6 26 16M17 28a3 3 0 1 0 6 0 3 3 0 1 0-6 0zm9-8a3 3 0 1 0 6 0 3 3 0 1 0-6 0z',
 tile:'M2 2h44v44H2zM24 24c-10-2-9-12-3-12 5 0 6 6 3 12 2-10 12-9 12-3 0 5-6 6-12 3 10 2 9 12 3 12-5 0-6-6-3-12-2 10-12 9-12 3 0-5 6-6 12-3z',
 basil:'M8 43C27 31 37 16 44 4 27 4 14 12 14 32M8 43C6 29 5 21 2 15c13 0 20 8 15 19m6-4 11-2m-7-4 1-7',
 wheat:'M10 46C24 33 30 21 35 3m-7 20C17 22 17 14 19 11c7 2 10 5 9 12zm-6 9C11 32 9 25 10 21c7 1 12 4 12 11zm9-14C30 7 35 4 40 3c1 7-4 13-9 15zm-5 11c3-9 8-11 15-10-2 7-7 11-15 10zm-9 10c4-8 11-9 16-7-4 6-10 8-16 7',
 peel:'M9 8h22q5 0 5 5v13q0 5-6 7l-3 1-1 12h-6l-1-12-7-1c-5-3-7-5-7-9V14q0-6 4-6zm28 2 8-4m-8 11 10-1',
 tomato:'M24 4a20 20 0 1 0 0 40 20 20 0 0 0 0-40zm0 9c2 6 6 9 12 10-6 2-10 6-12 12-2-6-6-10-12-12 6-1 10-4 12-10zm-10 4 2 1m14-5 1 3m2 14 2-1m-18 1 1 3',
 half:'M2 32a22 22 0 0 1 44 0zm8 0a14 14 0 0 1 28 0m-23 0a9 9 0 0 1 18 0M4 38h40m-32 4h24',
 crest:'M2 41C13 41 9 13 29 8c9-2 16 2 17 11-4-4-8-4-10-1 7 1 9 5 11 11-9-6-19 0-27 6M16 39c9-4 21-7 31 3M22 27c4-7 8-12 13-14',
 cherry:'M2 45q18-22 44-36M17 28 13 13m14 7 8 5m-2-17c-9-2-7-8-4-8 2 0 3 2 3 3 2-5 7-3 6 0 5 1 2 6-2 6 0 4-4 6-5 2-4 1-4-3 2-3zM9 13c-7-1-5-9 0-6 1-6 8-3 7 1 5 2 1 7-3 5-1 5-6 5-4 0z',
 nori:'M0 24 12 3l12 21-12 21zM24 24 36 3l12 21-12 21zM0 24h48M12 3v42M36 3v42M0 24l24-14 24 14-24 14z',
 fish:'M3 23c10-12 24-17 36-8l8-5-2 13 2 11-9-5C24 40 9 33 3 23zm9-5h1m3-2c3 5 3 11 0 14m3-15 5-8 9 7m-7 15 5 7 4-8m-10-8 9 2m-9 3 7 1',
 fan:'M24 43 2 20a31 31 0 0 1 44 0zm0 0L8 15m16 28L15 10m9 33V8m0 35 9-33m-9 33 16-28M6 24a28 28 0 0 1 36 0',
 ceramic:'M0 24a12 12 0 1 0 24 0 12 12 0 1 0-24 0zm24 0a12 12 0 1 0 24 0 12 12 0 1 0-24 0zM12 12a12 12 0 1 0 24 0 12 12 0 1 0-24 0zm0 24a12 12 0 1 0 24 0 12 12 0 1 0-24 0z',
 carp:'M5 14c13-15 32-5 30 10-1 5-5 9-7 12l10 8-16-4-4 5 1-11c9-6 12-13 4-15-6-3-11 4-17 2-3-1-4-4-1-7zm5 2h1m4-6c2 3 2 7-1 11m9-10 3 4m2 3 4 3m-5 2 4 2m-7 3 3 2M1 37q5-6 12-7m-9 12 9-5',
 hashi:'M5 33 43 8l2 3L6 35zm0 7 39-24 2 3L6 42zm13-20-4-5q-2-3 0-5l3-2q3-2 5 0l5 6m3 14 4 6q1 3-2 5l-3 2q-2 1-4-2l-3-5',
 bamboo:'M12 47V1m6 0v46M11 12h8m-8 12h8m-8 12h8M31 1l-2 47m8-47-2 47m-5-37h8m-8 14h8m-9 12h8M18 24q9-16 14-12-4 8-14 12zm-6 13Q4 23 2 24q-1 8 10 13zm24-4q5-12 11-11 0 6-11 11z',
 lamp:'M24 1v9m-6 1h12m-12 27h12m-6 1v8m-4-2v3m8-3v3M16 12c-14 2-14 23 0 26h16c14-3 14-24 0-26zM8 19h32M6 25h36M8 31h32'
};
const catalog={
burger:[
 ['Giz na chapa','#232527','#f2eadf','burger','burger','burger'],
 ['Papel de lanche','#fff1dc','#b01920','fries','cup','sauce','burger'],
 ['Xadrez retrô','#fbefce','#123659','check'],
 ['Adesivos retrô','#ae111b','#ffdfa1','burger','fries','fire','cup'],
 ['Molho da casa','#ffcc3e','#ae1918','splash'],
 ['Apimentado','#541639','#f4b9d8','pepper'],
 ['Quadra','#066260','#f9edd0','stripes'],
 ['Chapa quente','#213649','#9bd5e9','grill','steam'],
 ['Estrelas diner','#bceef4','#142e53','star'],
 ['Camadas','#fbdeb1','#86451f','layer'],
 ['Carimbo','#ffcbd9','#980e42','stamp'],
 ['Gergelim','#12563f','#fff6d6','seed'],
 ['Embalagem','#a9241e','#fff0ce','frame'],
 ['Ondas do balcão','#d9bce6','#6a225c','waves'],
 ['Cardápio pop','#ffcdab','#a42919','pop']
], pizza:[
 ['Forno a lenha','#8f2d1b','#ffe7c3','oven'],
 ['Fatias','#fff0d8','#ae2024','slice'],
 ['Azulejo','#fbf0d6','#153969','tiles'],
 ['Horta','#194328','#cae3ad','basil'],
 ['Farinha','#ffe2a4','#824117','wheat','seed'],
 ['Pizzaiolo','#102c51','#bcdff5','peel','steam'],
 ['Cantina','#fff1d5','#15533c','awning'],
 ['Tomate','#ffd6ce','#ad221b','tomato'],
 ['Caixa','#343439','#fff3dd','frame'],
 ['Meia a meia','#e1cee7','#6e3158','half']
], sushi:[
 ['Mar do Japão','#102e4c','#ffedcf','sea'],
 ['Sakura','#ffd4df','#79274c','cherry'],
 ['Nori','#163e2d','#b5cf9a','nori'],
 ['Mercado de Tóquio','#fff0d2','#174680','market'],
 ['Leque','#a93120','#ffe4be','fan'],
 ['Cerâmica','#c7e4f5','#173e78','ceramic'],
 ['Carpa','#24262c','#f3d99a','carp'],
 ['Hashi','#fff1db','#a51c24','hashi'],
 ['Bambu','#d1e9d1','#21563d','bamboo'],
 ['Lanternas','#38213f','#fff1c8','lamp']
]};
const graphic=(name,x,y,s=1,rot=0)=>'<g transform="translate('+x+' '+y+') scale('+s+') rotate('+rot+' 24 24)"><path d="'+motifs[name]+'"/></g>';
function design(q){
  const n=q[3], i=q.slice(3), d=(n,x,y,s,r)=>graphic(n,x,y,s,r);
  if(n==='check'){let out='';for(let y=0;y<6;y++)for(let x=0;x<32;x++)if((x+y)%2===0&&(x<6||y===0||y===5))out+='<rect fill="currentColor" stroke="none" x="'+(x*26)+'" y="'+(y*27)+'" width="26" height="27"/>';return out;}
  if(n==='stripes'||n==='grill'){let out='';for(let x=-130;x<900;x+=34)if(x<175||x>540)out+='<path opacity="'+(n==='grill'?'.68':'.84')+'" stroke-width="'+(n==='grill'?5:14)+'" d="M'+x+' 160l150-160"/>';return out+(n==='grill'?d('steam',690,47,1.1):'');}
  if(n==='tiles'||n==='waves'||n==='sea'){let out='';for(let x=0;x<810;x+=48)out+=d(n==='tiles'?'tile':'wave',x,n==='tiles'?-10:124);if(n==='sea')out+=d('crest',642,-18,3.4);if(n==='tiles')out+=d('tile',0,38)+d('tile',0,86)+d('tile',0,134);return out;}
  if(n==='splash')return '<path fill="currentColor" stroke="none" d="M0 0h315C244 49 133 5 93 57S30 100 0 92zm800 160H498c74-54 132 1 183-47s85-73 119-60z"/><path stroke-width="3" opacity=".55" d="M5 98c74 15 76-71 153-70m446 107c84 11 96-69 182-65"/>';
  if(n==='frame')return '<path stroke-width="3" stroke-dasharray="8 5" d="M28 15h744l14 13v104l-14 13H28l-14-13V28zM187 15v130m441-130v130"/><path d="M10 80h17m-8-8v16m748-8h17m-8-8v16"/>';
  if(n==='awning'){let out='<path stroke-width="5" d="M0 151h800"/>';for(let x=0;x<800;x+=38)out+='<path fill="currentColor" stroke="none" d="M'+x+' 0h19v19a9.5 9.5 0 0 1-19 0z"/>';return out;}
  if(n==='market')return d('fish',651,11,2.85,-19)+d('wave',689,118,1.2)+d('wave',18,122,1.4)+d('wave',751,126,1);
  const p=(j)=>i[j%i.length];
  if(n==='nori'||n==='ceramic'){let out='';for(let y=-16;y<160;y+=48)for(const x of [3,51,692,740,788])out+=d(n,x,y);return out;}
  return d(p(0),5,1,1,-13)+d(p(1),31,105,1.12,12)+d(p(2),137,113,.78,-12)+d(p(3),674,-8,1.3,15)+d(p(4),736,19,1.22,-15)+d(p(5),659,108,1.25,-14)+d(p(6),749,102,1.03,14);
}
const art=catalog;
const get=(k,i)=>art[k][i]||art[k][0];
const hex=(v,f)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v)?v.toLowerCase():f;
const luminance=x=>[1,3,5].reduce((acc,p,i)=>{const u=parseInt(x.slice(p,p+2),16)/255;return acc+[.2126,.7152,.0722][i]*(u<=.04045?u/12.92:((u+.055)/1.055)**2.4);},0);
const ink=x=>luminance(x)>.179?'#000000':'#ffffff';
function theme(k,m){
  const i=Number.isInteger(m?.cardPattern)&&art[k][m.cardPattern]?m.cardPattern:0, p=get(k,i);
  const bg=hex(m?.cardBackground,p[1]), accent=hex(m?.cardButton,'#ffbf31');
  return {i,p,bg,accent,fg:ink(bg),cta:ink(accent),size:m?.cardSize==='ultra'?'ultra':'compact'};
}
const styles=t=>'--mx-bg:'+t.bg+';--mx-accent:'+t.accent+';--mx-ink:'+t.fg+';--mx-cta-ink:'+t.cta+';--mx-print:'+(Math.abs(luminance(t.bg)-luminance(t.p[2]))<.13?t.fg:t.p[2]);
window.mpCardPatterns={art,theme,styles,hex,svg:t=>'<svg class="mp-entry-pattern" aria-hidden="true" focusable="false" viewBox="0 0 800 160" preserveAspectRatio="none" overflow="hidden" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+design(t.p)+'</svg>'};
})();
