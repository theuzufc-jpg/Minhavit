"use client";
import { useState } from "react";

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export default function Calculadora() {
  const [venda, setVenda] = useState(8000);
  const [taxa, setTaxa] = useState(20);
  const perde = (venda * taxa) / 100;
  return (
    <div className="lxCalc">
      <label>
        <span>Quanto você vende por mês nos apps de entrega</span>
        <b>{brl(venda)}</b>
        <input type="range" min={1000} max={50000} step={500} value={venda} onChange={(e) => setVenda(+e.target.value)} aria-label="Vendas por mês" />
      </label>
      <label>
        <span>Comissão que o app fica de cada pedido</span>
        <b>{taxa}%</b>
        <input type="range" min={5} max={30} step={1} value={taxa} onChange={(e) => setTaxa(+e.target.value)} aria-label="Comissão em porcentagem" />
      </label>
      <div className="lxCalcR">
        <div><small>Você deixa nos apps por mês</small><strong className="bad">{brl(perde)}</strong></div>
        <div><small>No seu link MINHAVIT com Pix</small><strong className="ok">R$ 0 de comissão</strong></div>
      </div>
      <p>Em um ano são <b>{brl(perde * 12)}</b> que podem ficar com você. O plano Essencial custa R$ 39 por mês.</p>
    </div>
  );
}
