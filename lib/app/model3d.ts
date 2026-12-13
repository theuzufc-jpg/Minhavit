/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";

const basic = new Set(["hamburguer", "pizza", "sushi"].map(id => `/models/${id}.glb`));
const library = new Set([...basic, ...["acai", "donut", "milkshake", "sorvete", "panquecas", "lamen", "hotdog"].map(id => `/models/${id}.glb`)]);

export function publicModelUrl(value: unknown, storeId: number): boolean {
  if (typeof value !== "string" || value.length > 1500) return false;
  if (value === "/models/coke_can.glb" || library.has(value)) return true;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  try {
    const u = new URL(value), root = new URL(base);
    return u.protocol === "https:" && u.origin === root.origin && !u.username && !u.password && !u.search && !u.hash &&
      new RegExp(`^/storage/v1/object/public/public/lojas/${storeId}/[0-9]+-[a-f0-9]{8}\\.glb$`).test(u.pathname);
  } catch { return false; }
}

// Autoriza só modelos do catálogo. Vinculações externas preexistentes não podem ser copiadas.
export function validaBiblioteca(c: any, row: any, paid: boolean, max: boolean): string | null {
  if (!c.prods) return null;
  if (!Array.isArray(c.prods)) return "Confira os produtos do cardápio.";
  const previous = new Map<string, string>();
  for (const p of row?.config?.prods || []) {
    if (p?.model3d) previous.set(String(p.id), p.model3d);
  }
  const used = new Set<string>();
  let count = 0, added = false;
  for (const p of c.prods) {
    if (!p?.model3d) continue;
    const id = String(p.id);
    if (!id || p.id == null || used.has(id)) return "Confira os identificadores dos produtos em 3D.";
    used.add(id);
    if (!publicModelUrl(p.model3d, row?.id)) return "Modelo 3D inválido.";
    if (library.has(p.model3d)) {
      delete p.modelScale; // GLBs de catálogo usam medidas reais em metros.
      if (max || basic.has(p.model3d)) count++;
    }
    if (previous.get(id) === p.model3d) continue;
    if (!paid || !row || c.tipo !== "comida") return "A biblioteca 3D requer um plano ativo de cardápio.";
    if (!library.has(p.model3d)) return "Escolha um modelo da biblioteca da Mypeddi.";
    if (!max && !basic.has(p.model3d)) return "Este modelo 3D faz parte do plano Max.";
    added = true;
  }
  const limit = max ? 10 : 3;
  if (added && count > limit) return `Seu plano permite até ${limit} produtos com modelos da biblioteca 3D.`;
  return null;
}

// Aplicar na cópia pública. Um downgrade não apaga escolhas salvas no painel.
export function restringirBiblioteca(c: any, paid: boolean, max: boolean) {
  let remaining = paid ? (max ? 10 : 3) : 0;
  if (Array.isArray(c.prods)) for (const p of c.prods) {
    if (!library.has(p?.model3d)) continue;
    if (!remaining || (!max && !basic.has(p.model3d)) || c.tipo !== "comida") {
      delete p.model3d;
      delete p.modelScale;
    } else remaining--;
  }
  return c;
}
