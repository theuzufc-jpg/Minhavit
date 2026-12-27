import ESTUDIO from "@/lib/exemplosStudio.json";
import { appShell, html } from "@/lib/app/shell";

const fotos = { burger:"/midia-demonstracao/ef6322183f86909cc8813272.webp", sushi:"/montadores/sushi/img/a0.webp" };
const stages = {
  burger: [
    { n:"Pão", min:1, max:1, ops:[{n:"Brioche",p:0,img:"ing:pao-hamburguer"},{n:"Australiano",p:200,img:"ing:pao-hamburguer"}] },
    { n:"Carne", min:1, max:1, ops:[{n:"Smash",p:0,img:"ing:carne-hamburguer"},{n:"Blend 150 g",p:650,img:"ing:carne-hamburguer"}] },
    { n:"Adicionais", min:0, max:3, ops:[{n:"Cheddar",p:300,img:"ing:cheddar"},{n:"Bacon",p:400,img:"ing:bacon"},{n:"Picles",p:200,img:"ing:picles"}] },
    { n:"Acompanhamentos", min:0, max:2, ops:[{n:"Fritas",p:850,img:"ing:batata-frita"},{n:"Refrigerante",p:600,img:"ing:lata-cola"}] }
  ],
  sushi_base: [
    { n:"Pares do combinado", min:4, max:4, repeat:true, ops:[{n:"2 hossomakis de salmão",p:600,img:"/montadores/sushi/img/a0.webp"},{n:"2 uramakis",p:700,img:"/montadores/sushi/img/a1.webp"},{n:"2 sashimis",p:800,img:"/montadores/sushi/img/a2.webp"}] },
    { n:"Molhos", min:0, max:2, free:1, ops:[{n:"Shoyu",p:100,img:"ing:shoyu"},{n:"Tarê",p:150}] }
  ]
};

export async function GET(req:Request,{params}:{params:Promise<{tipo:string}>}){
  const {tipo}=await params;
  if(!["burger","pizza","sushi"].includes(tipo))return new Response("Demonstração não encontrada",{status:404});
  const key=tipo==="sushi"?"sushi_base":tipo;
  const s=JSON.parse(JSON.stringify(ESTUDIO.find(x=>x.slug===(tipo==="pizza"?"estudio-pizzaria":"estudio-hamburgueria"))));
  const q=new URL(req.url).searchParams;
  const theme=q.get("tema")||"claro";
  Object.assign(s,{id:"guia-exemplo-"+tipo,slug:"guia-exemplo-"+tipo,nome:tipo==="burger"?"Hamburgueria de exemplo":tipo==="pizza"?"Pizzaria de exemplo":"Sushi de exemplo",bio:"Montador Essencial em etapas. Nenhuma cobrança ou pedido real.",plano:"Essencial",max:false,mtGuia:{[key]:["claro","escuro","marca"].includes(theme)?theme:"claro"},whatsapp:""});
  const head=s.prods[0];
  if(tipo==="pizza"){
    s.pz={on:true, max:2, cobra:"maior", tams:[{n:"Média",f:6},{n:"Grande",f:8}], bordas:[{n:"Queijo",p:700},{n:"Catupiry",p:850}]};
    s.prods=s.prods.slice(0,3).map((p:any,i:number)=>({...p,pz:[3990+i*500,4890+i*500]}));
  } else {
    const kind=tipo==="burger"?"burger":"sushi_base";
    s.mt={[kind]:{on:true,etapas:stages[kind]}};
    s.prods=[{...head,id:"guia-produto-"+tipo,n:tipo==="burger"?"Monte seu hambúrguer":"Monte seu combinado de 8 peças",d:tipo==="burger"?"Pão, carne, adicionais e acompanhamentos.":"Escolha quatro pares e os molhos.",img:tipo==="burger"?fotos.burger:fotos.sushi,preco:tipo==="burger"?1990:500,mt:kind,mtSimples:true,grupos:[],vars:[]}];
  }
  const modeLinks='<nav aria-label="Temas da demonstração" style="padding:12px 16px;text-align:center;background:#f5ede0;color:#211a15;font:600 14px/2 system-ui">Visual do Essencial · <a href="?tema=claro">Papel quente</a> · <a href="?tema=escuro">Grafite</a> · <a href="?tema=marca">Cor da loja</a></nav>';
  const page=appShell({title:s.nome+" · Montador Essencial",desc:s.bio,mode:"loja",data:{store:s,mesa:0,balcao:false},hash:"#loja",demo:true,noindex:true});
  return html(page.replace("<body>","<body>"+modeLinks));
}
