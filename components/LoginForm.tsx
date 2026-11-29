"use client";
import { useState } from "react";
import { browserDb } from "@/lib/supabase-browser";

export default function LoginForm({ initial = "entrar" }: { initial?: "entrar" | "criar" }) {
  const [tab, setTab] = useState<"entrar" | "criar">(initial);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null); setBusy(true);
    try {
      if (tab === "criar") {
        const r = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
      }
      const { error } = await browserDb().auth.signInWithPassword({ email: f.email.trim().toLowerCase(), password: f.password });
      if (error) throw new Error(/invalid/i.test(error.message) ? "E-mail ou senha errados." : error.message);
      window.location.href = "/painel";
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro");
    } finally { setBusy(false); }
  };

  const reset = async () => {
    if (!f.email.includes("@")) return setMsg("Digite seu e-mail acima e toque de novo em Esqueci minha senha.");
    const { error } = await browserDb().auth.resetPasswordForEmail(f.email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/nova-senha` });
    setMsg(error ? error.message : "Enviamos um link para o seu e-mail.");
  };

  return (
    <form className="card" onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="seg">
        <button type="button" className={tab === "entrar" ? "on" : ""} onClick={() => setTab("entrar")}>Entrar</button>
        <button type="button" className={tab === "criar" ? "on" : ""} onClick={() => setTab("criar")}>Criar conta</button>
      </div>
      <h1 style={{ margin: "4px 0", fontSize: 26 }}>{tab === "entrar" ? "Bem-vindo de volta" : "Crie sua loja grátis"}</h1>
      {tab === "criar" && <label className="lbl">Seu nome<input className="inp" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>}
      <label className="lbl">E-mail<input className="inp" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" placeholder="voce@email.com" /></label>
      <label className="lbl">Senha<input className="inp" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={tab === "entrar" ? "current-password" : "new-password"} placeholder="mínimo 6 caracteres" /></label>
      {msg && <div className="note">{msg}</div>}
      <button className="btnP" disabled={busy}>{busy ? "Aguarde..." : tab === "entrar" ? "Entrar" : "Criar conta"}</button>
      {tab === "entrar" && <button type="button" className="link" onClick={reset}>Esqueci minha senha</button>}
    </form>
  );
}
