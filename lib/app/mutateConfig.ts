import "server-only";

// Evita substituir uma configuração mais recente, inclusive reservas de estoque.
export async function mutateConfig(db: any, storeId: number, change: (cfg: any) => any, columns: Record<string, unknown> = {}) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const { data: row, error: readError } = await db.from("stores").select("config, updated_at").eq("id", storeId).single();
    if (readError) throw readError;
    const cfg = change(structuredClone(row.config || {}));
    const { data, error } = await db.from("stores")
      .update({ config: cfg, ...columns })
      .eq("id", storeId).eq("updated_at", row.updated_at).select("id").maybeSingle();
    if (error) throw error;
    if (data) return cfg;
  }
  throw new Error("A loja foi alterada ao mesmo tempo. Tente novamente.");
}
