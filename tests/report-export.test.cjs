const assert = require('node:assert/strict');
const test = require('node:test');
const { reportCsv, reportXlsx } = require('../lib/report-export.ts');

function readStoredZip(buffer) {
  const input = Buffer.from(buffer);
  let offset = 0;
  const entries = new Map();
  while (input.readUInt32LE(offset) === 0x04034b50) {
    const size = input.readUInt32LE(offset + 18);
    const nameSize = input.readUInt16LE(offset + 26);
    const fileName = input.toString('utf8', offset + 30, offset + 30 + nameSize);
    const dataStart = offset + 30 + nameSize + input.readUInt16LE(offset + 28);
    entries.set(fileName, input.toString('utf8', dataStart, dataStart + size));
    offset = dataStart + size;
  }
  assert.equal(input.readUInt32LE(offset), 0x02014b50);
  return entries;
}
test('Excel download is a workbook with typed amounts, inline customer text, and frozen header', async () => {
  const blob = reportXlsx([['Cliente', 'Total'], ['=1+2 & <Loja>', 12.5]]);
  const zip = readStoredZip(await blob.arrayBuffer());
  assert.equal(blob.type, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  assert.match(zip.get('xl/workbook.xml'), /name="Vendas"/);
  assert.match(zip.get('xl/worksheets/sheet1.xml'), /t="inlineStr".*=1\+2 &amp; &lt;Loja&gt;/);
  assert.match(zip.get('xl/worksheets/sheet1.xml'), /<c r="B2" s="1"><v>12.5<\/v><\/c>/);
  assert.match(zip.get('xl/worksheets/sheet1.xml'), /state="frozen"/);
  assert.doesNotMatch(zip.get('xl/worksheets/sheet1.xml'), /<f[\s>]/);
});
test('CSV quotes cells and neutralizes formula input without changing numeric values', async () => {
  const content = await reportCsv([['\t=1+2', 'João "X"', 12.5, -2]]).text();
  assert.equal(content.split(";")[0].charCodeAt(1), 39);
  assert.match(content, /João ""X""/);
  assert.ok(content.endsWith('"12,50";"-2,00"'));
});
