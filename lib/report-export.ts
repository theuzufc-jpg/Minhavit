/** Minimal XLSX for the sales report. Text uses inline strings, never formulas. */
type Cell = string | number;
const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const xml = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const prefix = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const sheetNS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const relNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const pkgNS = "http://schemas.openxmlformats.org/package/2006/relationships";

function storedZip(files: [string, string][]): ArrayBuffer {
  const encoder = new TextEncoder();
  const uint = (n: number) => new Uint8Array(n);
  const table = Array.from({ length: 256 }, (_, i) => {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
    return c >>> 0;
  });
  const crc = (b: Uint8Array) => {
    let c = 0xffffffff;
    for (const byte of b) c = (c >>> 8) ^ table[(c ^ byte) & 0xff];
    return (c ^ 0xffffffff) >>> 0;
  };
  const locals: Uint8Array[] = [], central: Uint8Array[] = [];
  let offset = 0, centralSize = 0;
  for (const [name, contents] of files) {
    const path = encoder.encode(name), body = encoder.encode(prefix + contents);
    const local = uint(30), l = new DataView(local.buffer);
    l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(12, 33, true); l.setUint32(14, crc(body), true); l.setUint32(18, body.length, true); l.setUint32(22, body.length, true); l.setUint16(26, path.length, true);
    const entry = uint(46), e = new DataView(entry.buffer);
    e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); entry.set(local.subarray(4, 30), 6); e.setUint32(42, offset, true);
    locals.push(local, path, body); central.push(entry, path);
    offset += local.length + path.length + body.length; centralSize += entry.length + path.length;
  }
  const end = uint(22), v = new DataView(end.buffer);
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, centralSize, true); v.setUint32(16, offset, true);
  const result = uint(offset + centralSize + end.length);
  let at = 0;
  for (const part of [...locals, ...central, end]) { result.set(part, at); at += part.length; }
  return result.buffer;
}

function column(i: number): string {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s;
  return s;
}

export function reportXlsx(rows: Cell[][]): Blob {
  const grid = rows.map((row, y) => '<row r="' + (y + 1) + '">' + row.map((value, x) => {
    const addr = column(x) + (y + 1);
    return typeof value === "number" && Number.isFinite(value)
      ? `<c r="${addr}" s="1"><v>${value}</v></c>`
      : `<c r="${addr}" t="inlineStr"><is><t xml:space="preserve">${xml(String(value ?? "").slice(0, 32767))}</t></is></c>`;
  }).join("") + '</row>').join("");
  const right = column(Math.max(0, (rows[0]?.length ?? 1) - 1));
  return new Blob([storedZip([
    ["[Content_Types].xml", `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ["_rels/.rels", `<Relationships xmlns="${pkgNS}"><Relationship Id="rId1" Type="${relNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<workbook xmlns="${sheetNS}" xmlns:r="${relNS}"><sheets><sheet name="Vendas" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<Relationships xmlns="${pkgNS}"><Relationship Id="rId1" Type="${relNS}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${relNS}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `<styleSheet xmlns="${sheetNS}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ["xl/worksheets/sheet1.xml", `<worksheet xmlns="${sheetNS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="2" width="17" customWidth="1"/><col min="3" max="3" width="27" customWidth="1"/><col min="4" max="6" width="17" customWidth="1"/><col min="7" max="7" width="40" customWidth="1"/><col min="8" max="14" width="20" customWidth="1"/></cols><sheetData>${grid}</sheetData><autoFilter ref="A1:${right}${Math.max(rows.length, 1)}"/></worksheet>`],
  ])], { type: mime });
}

export function reportCsv(rows: Cell[][]): Blob {
  const text = rows.map((row) => row.map((c) => {
    let value = typeof c === "number" ? c.toFixed(2).replace(".", ",") : String(c ?? "");
    if (typeof c !== "number" && /^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(value)) value = "'" + value;
    return '"' + value.replace(/"/g, '""') + '"';
  }).join(";")).join("\r\n");
  return new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" });
}
