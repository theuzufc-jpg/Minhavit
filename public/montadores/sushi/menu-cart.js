(() => {
 const unavailable='Prévia sem cardápio conectado. Nenhum item foi enviado.';
 function getCart(){
  try{if(parent!==window&&parent.location.origin===location.origin&&typeof parent.MypeddiMenuCart?.addBuiltItem==='function')return parent.MypeddiMenuCart;}catch{}
  return typeof window.MypeddiMenuCart?.addBuiltItem==='function'?window.MypeddiMenuCart:null;
 }
 window.MypeddiBuilderCheckout={connected:()=>!!getCart(),async submit(payload){
  const cart=getCart();if(!cart)return {ok:false,preview:true,message:unavailable};
  try{const result=await cart.addBuiltItem(payload);return result?.ok===true?{ok:true}:{ok:false,message:typeof result?.message==='string'?result.message.slice(0,160):'Não foi possível adicionar. Sua montagem foi mantida.'};}
  catch{return {ok:false,message:'Não foi possível adicionar. Sua montagem foi mantida.'};}
 }};
})();
