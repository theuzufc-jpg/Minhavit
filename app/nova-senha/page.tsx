"use client";
import { useState } from "react";
import { browserDb } from "@/lib/supabase-browser";

export default function NovaSenha() {
  const [p, setP] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <main className="page" style={{ paddingTop: 40 }}>
      <a href="/" className="brand">MINHAVIT</a>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Criar nova senha</h1>
        <input className="inp" type="password" value={p} onChange={(e) => setP(e.target.value)} placeholder="nova senha (mínimo 6)" />
        {msg && <div className="note">{msg}</div>}
        <button className="btnP" onClick={async () => {
          const { error } = await browserDb().auth.updateUser({ password: p });
          if (error) setMsg(error.message); else window.location.href = "/painel";
        }}>Salvar senha</button>
      </div>
    </main>
  );
}
