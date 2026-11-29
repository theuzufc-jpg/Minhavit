"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/panelClient";
import { browserDb } from "@/lib/supabase-browser";
import type { MyStore } from "@/lib/myStore";
import Wizard from "./Wizard";

type Ctx = { mpAvailable: boolean; plansAvailable: boolean; store: MyStore; setStore: (s: MyStore) => void; save: (patch: Partial<MyStore> & Record<string, unknown>) => Promise<MyStore>; isAdmin: boolean; reload: () => void };
const StoreCtx = createContext<Ctx | null>(null);
export const useStore = () => useContext(StoreCtx)!;

const NAV = [
  { href: "/painel", label: "Início", d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/painel/pedidos", label: "Pedidos", d: "M6 2h12l2 4v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6zM4 6h16M9 11h6M9 15h6" },
  { href: "/painel/produtos", label: "Produtos", d: "M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8" },
  { href: "/painel/aparencia", label: "Aparência", d: "M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-.9-.8-1.4-.8-2.3 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3zM7.5 11.5h0M10 7.5h0M15 7.5h0" },
  { href: "/painel/ajustes", label: "Ajustes", d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z" },
];

export default function PanelShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [state, setState] = useState<{ loading: boolean; store: MyStore | null; isAdmin: boolean; mp?: boolean; plans?: boolean; error?: string }>({ loading: true, store: null, isAdmin: false });
  const load = useCallback(() => {
    api<{ store: MyStore | null; isAdmin?: boolean; mpAvailable?: boolean; plansAvailable?: boolean }>("/api/painel/store")
      .then((r) => setState({ loading: false, store: r.store, isAdmin: !!r.isAdmin, mp: !!r.mpAvailable, plans: !!r.plansAvailable }))
      .catch((e) => setState({ loading: false, store: null, isAdmin: false, error: e.message }));
  }, []);
  useEffect(load, [load]);

  const save = useCallback(async (patch: Record<string, unknown>) => {
    const r = await api<{ store: MyStore }>("/api/painel/store", { method: "PATCH", body: patch });
    setState((s) => ({ ...s, store: r.store }));
    return r.store;
  }, []);
  const logout = async () => { await browserDb().auth.signOut(); window.location.href = "/entrar"; };

  if (state.loading) return <div className="pn"><div className="pnBody"><p className="muted" style={{ textAlign: "center", padding: 60 }}>Carregando seu painel…</p></div></div>;
  if (state.error) return <div className="pn"><div className="pnBody"><div className="card"><p>{state.error}</p><button className="btnP" onClick={load}>Tentar de novo</button></div></div></div>;
  if (!state.store) return <Wizard onDone={load} onLogout={logout} />;

  const ctx: Ctx = { mpAvailable: !!state.mp, plansAvailable: !!state.plans, store: state.store, setStore: (s) => setState((x) => ({ ...x, store: s })), save, isAdmin: state.isAdmin, reload: load };
  return (
    <StoreCtx.Provider value={ctx}>
      <div className="pn">
        <div className="pnTop"><div className="in">
          <Link href="/painel" className="brand">MINHA<span>VIT</span></Link>
          <div className="row" style={{ gap: 8 }}>
            {state.isAdmin && <Link href="/painel/dono" className="pill">Dono</Link>}
            <a className="pill" href={`/loja/${state.store.slug}`} target="_blank" rel="noreferrer">Ver loja ↗</a>
            <button className="link" onClick={logout}>Sair</button>
          </div>
        </div></div>
        <div className="pnBody">{children}</div>
        <nav className="pnNav">
          {NAV.map((n) => {
            const on = n.href === "/painel" ? path === "/painel" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={on ? "on" : ""}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={n.d} /></svg>
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </StoreCtx.Provider>
  );
}
