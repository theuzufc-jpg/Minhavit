import "server-only";
/* eslint-disable @typescript-eslint/no-explicit-any */
// Dono do MINHAVIT: quem tem role "admin" em profiles ou um e-mail da lista ADMIN_EMAILS (Vercel).
const DEFAULT = ["theuzufc@gmail.com"];
export function adminEmails() {
  const env = (process.env.ADMIN_EMAILS || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  return env.length ? env : DEFAULT;
}
export async function isAdmin(db: any, user: { id: string; email?: string | null }) {
  if (user.email && adminEmails().includes(user.email.toLowerCase())) return true;
  const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return prof?.role === "admin";
}
