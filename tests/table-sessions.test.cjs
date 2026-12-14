const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../public/app/table-session.js"),"utf8");
const fakeToken="a".repeat(64);
const tick=()=>new Promise(r=>setImmediate(r));
function browserFixture(){
 let state="closed", requested=false;
 const calls=[],memory=new Map();
 const shop={slug:"lanchonete-teste",id:"s1"};
 const context=vm.createContext({window:{MV_REAL:{mesa:7,store:shop},MV_MODE:"loja",scrollTo(){}},
  ACT:{checkout(){calls.push("ordinary-checkout");}},UI:{mesa:7,cart:[{sid:"s1",pid:"x",qtd:2,n:"Lanche",preco:1000,extra:0}]},
  ST:{orders:[]},VIEWS:{pedido:()=>""},pagNome:x=>x,closedNote:()=>"",renderCheckout:()=>"ordinary",
  localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},
  esc:String,brl:String,cartTotal:()=>2000,toast:()=>{},render:()=>{},save:()=>{},
  store:()=>shop, document:{hidden:false,addEventListener:(type,f)=>{if(type==="input")context.pinInput=f;}}, location:{assign:p=>calls.push(p)},setInterval:f=>{context.poll=f;},
  fetch:async(url,opts)=>{
   const b=opts.body&&JSON.parse(opts.body);calls.push(b||url);
   if(url==="/api/app/orders")return {ok:true,json:async()=>({order:{token:"tracked-order"}})};
   if(!b)return {ok:true,json:async()=>({state})};
   if(b.action==="join")return b.pin==="543210"?{ok:true,json:async()=>({token:fakeToken})}:{ok:false,status:403,json:async()=>({error:"Código incorreto."})};
   if(b.action==="bill"){state="bill";} if(b.action==="waiter")requested=true;
   return {ok:true,json:async()=>({state,waiter:requested})};
  }
 });
 vm.runInContext(source,context);
 return {context,calls,setState:v=>{state=v;}};
}
test("same table QR is browse-only until the restaurant opens and the customer enters its code",async()=>{
 const {context:c,calls,setState}=browserFixture();await tick();
 c.ACT.checkout();assert.match(c.renderCheckout({id:"s1"}),/Comanda fechada/);
 assert.doesNotMatch(c.renderCheckout({id:"s1"}),/Enviar para a cozinha/);
 c.ACT.tableplace();assert.equal(calls.some(v=>v?.ck),false);
 await tick();setState("open");await c.poll();
 assert.match(c.renderCheckout({id:"s1"}),/Código de 6 números/);
 c.pinInput({target:{id:"mv-table-pin",value:"543210"}});c.ACT.tablejoin();await tick();
 assert.match(c.renderCheckout({id:"s1"}),/Enviar para a cozinha/);
 c.ACT.tableplace();await tick();
 const b=calls.find(v=>v?.ck);assert.deepEqual(b.ck,{modo:"mesa",mesa:7,pag:"comanda"});assert.equal(b.tableToken,fakeToken);
 assert.ok(calls.includes("/pedido/tracked-order?mesa=7"));
});
test("waiter and bill use authorized table session; bill freezes buttons without opening a delivery checkout",async()=>{
 const {context:c,calls,setState}=browserFixture();await tick();await tick();setState("open");await c.poll();
 c.ACT.checkout();c.pinInput({target:{id:"mv-table-pin",value:"543210"}});c.ACT.tablejoin();await tick();
 c.ACT.tablewait();assert.match(c.renderCheckout({id:"s1"}),/Por que você está chamando/);
 c.ACT.tablewaitgo({id:"agua"});await tick();assert.match(c.renderCheckout({id:"s1"}),/Garçom a caminho/);
 assert.equal(calls.find(v=>v?.action==="waiter").reason,"agua");
 c.ACT.tablebill();assert.match(c.renderCheckout({id:"s1"}),/Como você quer pagar/);
 c.ACT.tablebillgo({id:"pix"});await tick();assert.match(c.renderCheckout({id:"s1"}),/Conta solicitada/);
 assert.equal(calls.find(v=>v?.action==="bill").method,"pix");
 assert.doesNotMatch(c.renderCheckout({id:"s1"}),/Enviar para a cozinha/);
 assert.equal(calls.find(v=>v?.action==="bill").token,fakeToken);
});
test("a double tap on the comanda button sends only one kitchen order while the request is pending",async()=>{
 const {context:c,calls,setState}=browserFixture(); await tick();setState("open");await c.poll();
 c.ACT.checkout();c.pinInput({target:{id:"mv-table-pin",value:"543210"}});c.ACT.tablejoin();await tick();
 c.ACT.tableplace();c.ACT.tableplace();await tick();
 assert.equal(calls.filter(v=>v?.ck).length,1);
});
