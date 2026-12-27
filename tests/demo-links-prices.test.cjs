const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), ts=require('typescript');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
function load(file){const e={};vm.runInNewContext(ts.transpile(read(file),{module:ts.ModuleKind.CommonJS}),{exports:e});return e}
test('aliases de quatro segmentos apontam para cardápios reais de exemplo',()=>{
 const {demoSlug}=load('lib/app/exemplo-slugs.ts');
 const fixtures=[...JSON.parse(read('lib/exemplos.json')),...JSON.parse(read('lib/exemplosStudio.json'))];
 for(const [alias,slug] of Object.entries({sushi:'estudio-sushi','estudio-sorveteria':'gelato-mar',lanchonete:'cafe-esquina',adega:'adega-gelada'})){
  assert.equal(demoSlug(alias),slug);
  assert(fixtures.some(p=>p.slug===slug&&p.prods.length));
 }
 assert.equal(demoSlug('gelato-mar'),'gelato-mar');
 const sushi=fixtures.find(s=>s.slug==='estudio-sushi');
 assert.equal(sushi.whatsapp,''); assert.equal(sushi.prods.length,4);assert(sushi.prods.every(x=>x.preco>0&&!('mt' in x)));
});
test('Termos e Suporte leem os mesmos preços do Essencial e Max',()=>{
 const {PLAN_PRICES,formatPlanPrice}=load('lib/app/plano.ts');
 assert.match(formatPlanPrice(PLAN_PRICES.essencial),/79,90/);assert.match(formatPlanPrice(PLAN_PRICES.max),/129,90/);
 for(const p of ['app/termos/page.tsx','app/suporte/page.tsx']){
  assert.match(read(p),/formatPlanPrice\(PLAN_PRICES\.essencial\)/);
  assert.match(read(p),/formatPlanPrice\(PLAN_PRICES\.max\)/);
  assert.doesNotMatch(read(p),/R\$\s*39/);
 }
});
