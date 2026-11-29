// Gera o "Pix copia e cola" (BR Code EMV) com valor, para a chave do lojista.
function f(id: string, v: string) { return id + String(v.length).padStart(2, "0") + v; }
function crc16(s: string) {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
const clean = (s: string, n: number) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, "").trim().slice(0, n).toUpperCase() || "LOJA";

export function pixBrCode(o: { key: string; name: string; city: string; amountCents: number; txid: string }) {
  const mai = f("00", "br.gov.bcb.pix") + f("01", o.key);
  const p = f("00", "01") + f("26", mai) + f("52", "0000") + f("53", "986") +
    f("54", (o.amountCents / 100).toFixed(2)) + f("58", "BR") + f("59", clean(o.name, 25)) + f("60", clean(o.city, 15)) +
    f("62", f("05", o.txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***")) + "6304";
  return p + crc16(p);
}
