"use client";

import { useEffect, useRef } from "react";
import { iniciarApresentacao } from "./apresentacao-interacoes";

export default function Apresentacao({ markup }: { markup: string }) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!node.current || node.current.dataset.iniciada) return;
    iniciarApresentacao(node.current);
    node.current.dataset.iniciada = "sim";
  }, [markup]);
  // O conteúdo editorial é importado do repositório, sem HTML de usuário.
  return <div ref={node} className="mypeddi-apresentacao" dangerouslySetInnerHTML={{ __html: markup }} />;
}
