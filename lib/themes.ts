import THEMES_JSON from "./themes.json";
import PALS_JSON from "./palettes.json";

export type Pal = { p: string; a: string; bg: string; tx: string };
export type Theme = {
  id: string; nome: string; base: string; cat: string; tipo: "comida" | "produtos"; desc: string;
  fh: string; fb: string; r: string; cs: string; pal: Pal;
};

export const THEMES = THEMES_JSON as unknown as Record<string, Theme>;
export const PALS = PALS_JSON as (Pal & { n: string })[];
export const themeOf = (id?: string | null): Theme => THEMES[id ?? ""] ?? THEMES.vitrine;
