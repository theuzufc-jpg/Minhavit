import "server-only";
import { adminDb } from "@/lib/admin";
import { requireUser, HttpError } from "@/lib/auth";

export async function staffAccess() {
  const user = await requireUser(), db = adminDb();
  const email = String(user.email || "").toLowerCase();
  if (!email) throw new HttpError(403, "Confirme seu e-mail para acessar a equipe.");
  const { data: owned, error: ownerError } = await db.from("stores").select("id,name").eq("owner_id", user.id).order("id");
  if (ownerError) throw ownerError;
  if (!user.email_confirmed_at && !(owned || []).length) throw new HttpError(403, "Confirme seu e-mail para acessar a equipe.");
  const { data, error } = await db.from("store_staff").select("id,store_id,role,stores(name)")
    .eq("email", email).eq("active", true).order("id");
  if (error) throw error;
  const memberships = [...(owned || []).map(s => ({ id: 0, store_id: s.id, role: "gerente", stores: { name: s.name } })), ...(data || [])];
  return { db, memberships };
}
