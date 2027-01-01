"use client";
import {useEffect} from "react";
import {browserDb} from "@/lib/supabase-browser";
export default function Sinais(){
 useEffect(()=>{
  const id=Number(new URLSearchParams(location.search).get("loja"));
  if(window.parent===window||!Number.isSafeInteger(id)||id<1)return;
  const db=browserDb();
  const send=(state:string)=>window.parent.postMessage({type:"mv-sinal",id,state},location.origin);
  const channel=db.channel("sinais-"+id).on("postgres_changes",{event:"*",schema:"public",table:"mv_sinais",filter:"store_id=eq."+id},()=>send("pedido")).subscribe((s:string)=>send(s));
  return ()=>{void db.removeChannel(channel)};
 },[]);
 return null;
}
