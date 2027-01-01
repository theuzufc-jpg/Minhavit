"use client";
import {useState} from "react";
const aulas=[
 ["cardapio","Cadastre produtos","Abra Produtos, escolha uma categoria e confira o preço antes de ativar. Abra o link público para revisar."],
 ["aparencia","Personalize o cardápio","Escolha o modelo, ajuste as cores e publique a capa. Confira o contraste dos preços no celular."],
 ["pedidos","Receba o primeiro pedido","Abra Pedidos e toque em Testar som. Em outro celular, faça um pedido de retirada e confira o número antes de aceitar."],
 ["cozinha","Organize a cozinha","Entre com o acesso da equipe, inicie o preparo e marque como pronto. O responsável pela entrega registra a saída."],
 ["mesas","Atenda por mesa","Ative as mesas, imprima o QR individual e confira o número antes de colocar na mesa."],
 ["relat","Confira o fechamento","Abra os relatórios, escolha o período e confira o total por forma de pagamento com o caixa."],
 ["montador-burger","Monte um hambúrguer","Escolha os ingredientes e confira o valor dos adicionais na sacola."],
 ["montador-pizza","Monte uma pizza","Confira tamanhos, sabores e bordas disponíveis e revise o total antes de enviar."]
];
const norm=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export default function Ajuda({faq}:{faq:string[][]}){
 const [q,set]=useState("");
 const match=(row:string[])=>norm(row.join(" ")).includes(norm(q.trim()));
 const results=faq.filter(match),videos=aulas.filter(match);
 return <section>
 <input className="inp" style={{width:"100%",padding:15,border:"1px solid #c6cde1",borderRadius:14}} value={q} onChange={e=>set(e.target.value)} aria-label="Pesquisar ajuda" placeholder="Pesquise por Pix, pedidos, senha…"/>
 {!results.length&&!videos.length&&<p>Nenhum resultado. Tente uma palavra diferente ou use o suporte acima.</p>}
 {results.map(([question,a])=><details key={question}><summary>{question}</summary><p>{a}</p></details>)}
 {!!videos.length&&<h2 id="academia">Academia Mypeddi</h2>}
 {videos.map(([id,title,desc])=><details key={id}><summary>{title}</summary><p>{desc}</p>
 <video style={{width:"100%",borderRadius:14}} controls playsInline muted loop preload="none" aria-label={title} src={"/apresentacao/videos/"+id+".mp4"}/></details>)}
 </section>
}
