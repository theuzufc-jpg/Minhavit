"use client";
import { useRef, useState } from "react";
import { browserDb } from "@/lib/supabase-browser";

export default function LoginForm({ initial = "entrar", erro, next = "/painel" }: { initial?: "entrar" | "criar"; erro?: string; next?: "/painel" | "/equipe" }) {
  const [tab, setTab] = useState<"entrar" | "criar">(initial);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const resendAfter = useRef(0);
  const [msg, setMsg] = useState<string | null>(erro ?? null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null); setBusy(true);
    try {
      if (tab === "criar") {
        if (f.password !== new FormData(e.currentTarget as HTMLFormElement).get("repeat")) throw new Error("As senhas não coincidem.");
        if (f.password.length < 8) throw new Error("A senha precisa de pelo menos 8 caracteres.");
        const { data, error } = await browserDb().auth.signUp({ email: f.email.trim().toLowerCase(), password: f.password,
          options: { data: { name: f.name.trim().slice(0, 60) }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${next}` } });
        if (error) throw error;
        if (data.session) { window.location.assign(next); return; }
        setMsg("Enviamos um link de confirmação para seu e-mail. Confirme antes de entrar.");
        return;
      }
      const { error } = await browserDb().auth.signInWithPassword({ email: f.email.trim().toLowerCase(), password: f.password });
      if (error) throw new Error(error.code === "email_not_confirmed" ? "Confirme seu e-mail antes de entrar. Você pode reenviar o link abaixo." : /invalid/i.test(error.message) ? "E-mail ou senha errados." : error.message);
      window.location.href = next === "/equipe" ? "/equipe" : "/acesso";
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro");
    } finally { setBusy(false); }
  };

  const google = async () => {
    setMsg(null); setBusy(true);
    try {
      // confere se o Google já está ligado no Supabase antes de sair da página
      const st = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! } }).then((r) => r.json()).catch(() => null);
      if (st && st.external && !st.external.google) throw new Error("O login com Google ainda está sendo ativado. Use e-mail e senha por enquanto.");
      const { error } = await browserDb().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=${next}`, queryParams: { prompt: "select_account" } } });
      if (error) throw new Error(error.message);
      // O SDK inicia a navegação; se o navegador a impedir, não deixar o botão preso.
      window.setTimeout(() => { setBusy(false); setMsg("Se o Google não abriu, tente novamente ou use e-mail e senha."); }, 12000);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro"); setBusy(false);
    }
  };

  const resend = async () => {
    if (busy) return;
    const email = f.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg("Digite seu e-mail para reenviar a confirmação.");
    if (Date.now() < resendAfter.current) return setMsg("Aguarde um minuto antes de pedir um novo link.");
    resendAfter.current = Date.now() + 60_000;
    setBusy(true);
    try {
      const { error } = await browserDb().auth.resend({ type: "signup", email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${next}` } });
      if (error?.status === 429) return setMsg("Muitas tentativas de reenvio. Aguarde antes de tentar novamente.");
      if (error && (!error.status || error.status >= 500)) throw error;
      setMsg("Se houver uma confirmação pendente, você receberá o link. Confira também a pasta de spam.");
    } catch {
      setMsg("Não deu para solicitar o link agora. Tente novamente em instantes.");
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
      <h1 style={{ margin: "4px 0", fontSize: 26 }}>{tab === "entrar" ? "Bem-vindo de volta" : "Crie sua conta grátis"}</h1>
      <button type="button" className="gbtn" onClick={google} disabled={busy}>
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>
        {tab === "entrar" ? "Entrar com Google" : "Criar conta com Google"}
      </button>
      <div className="ou"><span>ou com e-mail</span></div>
      {tab === "criar" && <label className="lbl">Seu nome<input className="inp" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>}
      <label className="lbl">E-mail<input className="inp" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" placeholder="voce@email.com" /></label>
      <label className="lbl">Senha<input className="inp" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={tab === "entrar" ? "current-password" : "new-password"} placeholder="mínimo 8 caracteres" /></label>
      {tab==="criar" && <><label className="lbl">Confirme a senha<input required className="inp" type="password" name="repeat" autoComplete="new-password"/></label>
      <label><input required type="checkbox"/> Li e aceito os <a href="/termos" target="_blank">termos de uso</a> e a <a href="/privacidade" target="_blank">política de privacidade</a>.</label></>}
      {msg && <div className="note" role="status">{msg}</div>}
      <button className="btnP" disabled={busy}>{busy ? "Aguarde..." : tab === "entrar" ? "Entrar" : "Criar conta"}</button>
      {tab === "entrar" && <button type="button" className="link" onClick={reset}>Esqueci minha senha</button>}
      <button type="button" className="link" onClick={resend} disabled={busy}>Reenviar e-mail de confirmação</button>
      <p className="lgTerms">Ao continuar, você concorda com os <a href="/termos">Termos de uso</a> e a <a href="/privacidade">Política de privacidade</a>.</p>
    </form>
  );
}
