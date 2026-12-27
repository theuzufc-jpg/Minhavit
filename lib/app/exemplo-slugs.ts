// Compatibilidade com os nomes abreviados dos links já compartilhados.
const aliases = new Map([
  ["sushi", "estudio-sushi"], ["japones", "estudio-sushi"], ["estudio-japones", "estudio-sushi"],
  ["sorveteria", "gelato-mar"], ["sorvete", "gelato-mar"], ["estudio-sorveteria", "gelato-mar"], ["estudio-sorvete", "gelato-mar"],
  ["lanchonete", "cafe-esquina"], ["lanche-e-cafe", "cafe-esquina"], ["estudio-lanchonete", "cafe-esquina"], ["estudio-lanche", "cafe-esquina"], ["estudio-cafe", "cafe-esquina"],
  ["adega", "adega-gelada"], ["estudio-adega", "adega-gelada"], ["estudio-adega-gelada", "adega-gelada"],
]);
export function demoSlug(slug: string) {
  const normalized=slug.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  return aliases.get(normalized) ?? normalized;
}
