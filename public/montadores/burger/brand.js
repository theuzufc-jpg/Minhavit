const $=id=>document.getElementById(id)
const defaults=[
 ['Lanchonete','#ffbf32','#19359b','#fff9ec'],
 ['Na brasa','#202024','#ff7836','#fff2da'],
 ['Retrô','#b81526','#fff7d7','#fff5de'],
 ['Minimalista','#171719','#f0efeb','#fafafa']
]
const configKey='mpBurgerBrand1', preview=window.parent!==window&&location.search==='?preview'
const validLogo=s=>typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<1500000
function sanitize(d){
 const theme=Number.isInteger(d?.theme)&&defaults[d.theme]?d.theme:0
 const color=/^#[0-9a-f]{6}$/i.test(d?.color)?d.color:defaults[theme][1]
 return {theme,color,name:String(d?.name||'Dona Chapa').trim().slice(0,32)||'Dona Chapa',logo:validLogo(d?.logo)?d.logo:''}
}
function getBrand(){
 try{return sanitize(JSON.parse(localStorage.getItem(configKey)))}catch{return sanitize()}
}
const esc=s=>s.replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
function lum(hex){const rgb=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722}
function brandVars(d){
 const root=document.documentElement, [,bg,ink,paper]=defaults[d.theme]
 const x=lum(d.color),y=lum(ink)
 const contrast=(Math.max(x,y)+.05)/(Math.min(x,y)+.05)
 const fg=contrast>=4.25?ink:x>.19?'#14141c':'#fffaf0'
 root.dataset.theme=d.theme
 for(const [k,v] of Object.entries({brand:d.color,fg,paper,accent:d.color===bg?['#1b3497','#ac3909','#aa1824','#151518'][d.theme]:x>.16?'#171719':d.color,offset:(d.theme%2)*100+'% '+Math.floor(d.theme/2)*100+'%'}))root.style.setProperty('--'+k,v)
}
