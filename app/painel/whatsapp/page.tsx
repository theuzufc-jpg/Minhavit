"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/panelClient";

type Settings = {
  enabled: boolean;
  autoReply: boolean;
  orderNotifications: boolean;
  merchantNotifications: boolean;
  merchantPhone: string;
  followUpEnabled: boolean;
  followUpDelayMinutes: number;
  templates: Record<string, string>;
  templateLanguage: string;
};
type Connection = {
  active: boolean;
  phoneNumberId: string;
  wabaId: string;
  displayPhoneNumber: string;
  hasToken: boolean;
  settings: Settings;
  lastError: string | null;
} | null;

const DEFAULTS: Settings = {
  enabled: true, autoReply: true, orderNotifications: true, merchantNotifications: true,
  merchantPhone: "", followUpEnabled: true, followUpDelayMinutes: 120,
  templates: {}, templateLanguage: "pt_BR",
};

const box: React.CSSProperties = { maxWidth: 640, margin: "0 auto", padding: 20, fontFamily: "system-ui, sans-serif" };
const field: React.CSSProperties = { display: "block", width: "100%", padding: "10px 12px", margin: "4px 0 14px", border: "1px solid #ccc", borderRadius: 10, boxSizing: "border-box" };
const check: React.CSSProperties = { display: "flex", gap: 8, alignItems: "center", margin: "10px 0" };

export default function WhatsappPanelPage() {
  const [conn, setConn] = useState<Connection>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [wabaId, setWabaId] = useState("");
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [active, setActive] = useState(false);
  const [msg, setMsg] = useState("Carregando…");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ connection: Connection }>("/api/painel/whatsapp")
      .then(({ connection }) => {
        setConn(connection);
        if (connection) {
          setSettings({ ...DEFAULTS, ...connection.settings });
          setPhoneNumberId(connection.phoneNumberId || "");
          setWabaId(connection.wabaId || "");
          setDisplayPhoneNumber(connection.displayPhoneNumber || "");
          setActive(connection.active);
        }
        setMsg(connection ? "" : "Nenhum número conectado ainda. Preencha os dados da Meta para ativar.");
      })
      .catch((e) => setMsg((e as Error).message));
  }, []);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));

  async function save() {
    setBusy(true); setMsg("");
    try {
      const { connection } = await api<{ connection: Connection }>("/api/painel/whatsapp", {
        method: "PUT",
        body: { phoneNumberId, wabaId, displayPhoneNumber, accessToken: accessToken || undefined, active, settings },
      });
      setConn(connection);
      setAccessToken("");
      setMsg("Configuração salva. O token fica guardado criptografado no servidor e não é exibido aqui.");
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function disconnect() {
    setBusy(true);
    try {
      await api("/api/painel/whatsapp", { method: "DELETE" });
      setConn(null); setActive(false); setAccessToken("");
      setMsg("Automação desligada e token removido.");
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const webhook = typeof window !== "undefined" ? `${window.location.origin}/api/whatsapp/webhook` : "/api/whatsapp/webhook";

  return (
    <main style={box}>
      <p><a href="/painel">← Voltar ao painel</a></p>
      <h1>WhatsApp automático</h1>
      <p>Responde o cliente na hora, avisa status do pedido e chama você quando ele pedir uma pessoa — para o restaurante não perder cliente por demora.</p>
      <p><strong>Status:</strong> {conn ? (conn.active ? "conectado e ativo" : "conectado, mas desligado") : "não conectado"}{conn?.hasToken ? " · token salvo" : ""}</p>
      {conn?.lastError ? <p style={{ color: "#b00020" }}>Último erro: {conn.lastError}</p> : null}
      <p style={{ background: "#f4f4f5", padding: 12, borderRadius: 10 }}>
        URL do webhook para cadastrar na Meta:<br /><code>{webhook}</code>
      </p>

      <label>Phone Number ID (Meta)<input style={field} value={phoneNumberId} onChange={(e) => setPhoneNumberId(e.target.value)} inputMode="numeric" /></label>
      <label>WABA ID (opcional)<input style={field} value={wabaId} onChange={(e) => setWabaId(e.target.value)} inputMode="numeric" /></label>
      <label>Número exibido do restaurante<input style={field} value={displayPhoneNumber} onChange={(e) => setDisplayPhoneNumber(e.target.value)} placeholder="5575999999999" /></label>
      <label>Token da Meta {conn?.hasToken ? "(deixe vazio para manter o atual)" : ""}<input style={field} type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} autoComplete="off" /></label>
      <label>WhatsApp do lojista para avisos de pedido novo<input style={field} value={settings.merchantPhone} onChange={(e) => set("merchantPhone", e.target.value)} placeholder="5575999999999" /></label>
      <label>Follow-up após quantos minutos sem pedido<input style={field} type="number" min={15} max={1200} value={settings.followUpDelayMinutes} onChange={(e) => set("followUpDelayMinutes", Number(e.target.value))} /></label>

      <label style={check}><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Conexão ativa</label>
      <label style={check}><input type="checkbox" checked={settings.enabled} onChange={(e) => set("enabled", e.target.checked)} /> Automação ligada</label>
      <label style={check}><input type="checkbox" checked={settings.autoReply} onChange={(e) => set("autoReply", e.target.checked)} /> Atendente automático (cardápio, horário, entrega, pagamento, status)</label>
      <label style={check}><input type="checkbox" checked={settings.orderNotifications} onChange={(e) => set("orderNotifications", e.target.checked)} /> Avisar cliente sobre o pedido</label>
      <label style={check}><input type="checkbox" checked={settings.merchantNotifications} onChange={(e) => set("merchantNotifications", e.target.checked)} /> Avisar lojista de pedido novo</label>
      <label style={check}><input type="checkbox" checked={settings.followUpEnabled} onChange={(e) => set("followUpEnabled", e.target.checked)} /> Follow-up único dentro de 24h se conversou e não pediu</label>

      {msg ? <p role="status">{msg}</p> : null}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={save} disabled={busy} style={{ padding: "12px 18px", borderRadius: 10, border: 0, background: "#128c4a", color: "#fff", fontWeight: 700 }}>
          {busy ? "Salvando…" : "Salvar"}
        </button>
        {conn ? <button onClick={disconnect} disabled={busy} style={{ padding: "12px 18px", borderRadius: 10 }}>Desligar e remover token</button> : null}
      </div>
      <p style={{ color: "#555", fontSize: 14 }}>
        Fora da janela de 24h aberta pelo cliente, a Meta exige template aprovado para avisos.
        Veja o passo a passo em <code>docs/whatsapp-automacao.md</code> no repositório.
      </p>
    </main>
  );
}
