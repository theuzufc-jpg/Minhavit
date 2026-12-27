const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const ownerCode = fs.readFileSync("public/app/real.js", "utf8");
const ownerPoll = ownerCode.slice(ownerCode.indexOf("    var last = Number(R.ordersSince)"), ownerCode.indexOf("    // Chrome/Safari"));
const teamCode = fs.readFileSync("app/equipe/page.tsx","utf8");
const teamPoll = teamCode.slice(teamCode.indexOf(" const refresh=useCallback("), teamCode.indexOf(" useEffect(()=>{\n  void refresh();"));
const tick = () => new Promise(resolve => setImmediate(resolve));

function owner() {
  const commands = [], listeners = {}, timers = [], sounds = [], renders = [], orders = [], alerts = [];
  const document = {hidden:false, addEventListener:(name, fn) => { listeners[name] = fn; }};
  const box = {
    document, window: { addEventListener() {} }, R:{ordersSince:100}, ST:{stores:[{}], orders},
    UI:{edit:false, fresh:{}}, snap:{orders:{}}, typing:()=>box.input,
    render:()=>renders.push(orders.map(d=>d.id)), store:()=>({}), recOf:()=>({som:{on:true,tipo:"sino"}}),
    beep:type=>sounds.push(type), showOrderAlert:(_store, novos)=>alerts.push(...novos),
    setTimeout:(fn, ms)=>{timers.push({fn,ms});return timers.length;}, clearTimeout(){}, AbortController,
    api:(url, {signal})=>new Promise((resolve,reject)=>{
      commands.push({url,signal,resolve,reject}); signal.addEventListener("abort",()=>reject(Error("timeout")));
    }),
  };
  vm.createContext(box);
  vm.runInContext(ownerPoll, box);
  return {box,timers,commands,listeners,sounds,renders,orders,alerts};
}

test("painel adia atualização visual durante a edição e mostra pedido ao desocupar o campo",async()=>{
 const x=owner();
 x.box.input=true;
 x.box.pollOrders(); x.box.pollOrders();
 assert.equal(x.commands.length,1);
 x.commands[0].resolve({now:200,orders:[{id:"o1",num:123}]});
 await tick();
 assert.equal(x.orders[0].id,"o1");
 assert.equal(x.renders.length,0);
 assert.equal(x.alerts.length,1);
 x.box.input=false;
 x.listeners.focusout();
 x.timers.find(t=>t.ms===0).fn();
 assert.deepEqual(x.renders,[["o1"]]);
 x.box.pollOrders();assert.match(x.commands[1].url, /since=200$/);
 x.commands[1].resolve({now:300,orders:[{id:"o1",num:123}]});
 await tick();assert.equal(x.alerts.length,1);
});

test("painel não promete alerta perdido: retoma cursor depois de tela oculta ou timeout",async()=>{
 const x=owner(); x.box.pollOrders();
 x.box.document.hidden=true;
 x.commands[0].resolve({now:200,orders:[{id:"o1"}]});
 await tick();assert.equal(x.orders.length,0);
 x.box.document.hidden=false;x.listeners.visibilitychange();
 assert.match(x.commands[1].url, /since=100$/);
 x.timers.filter(t=>t.ms===15000).at(-1).fn();
 await tick();assert.equal(x.commands[1].signal.aborted,true);
 x.box.pollOrders();x.commands[2].resolve({now:300,orders:[{id:"o1"}]});
 await tick();assert.equal(x.orders.length,1);
});

function kitchen(){
 const hits=[],applied=[],errors=[];
 const box={
   useCallback:fn=>fn, pendingRefresh:{current:null}, loja:7, shopParam:{current:null}, AbortController,
   setUpdating(){},setAuthStatus(){},setData:d=>applied.push(d),setError:e=>errors.push(e),setMesa(){},
   fetch:(url, {signal})=>new Promise((resolve,reject)=>{hits.push({url,signal,resolve});signal.addEventListener("abort",()=>reject(Error("abort")));}),
   teamAlertIds:()=>new Set(),soundOn:{current:false},old:{current:null},setTimeout,clearTimeout,
 };
 vm.createContext(box);
 const refresh=vm.runInContext(teamPoll+"\nrefresh;",box);
 return {hits,applied,errors,refresh};
}
const payload=(id)=>({ok:true,json:async()=>({orders:[{dbId:id}],role:"cozinha",tables:[]})});

test("cozinha aceita consulta mais lenta que o intervalo, sem duplicar requisições",async()=>{
 const k=kitchen();
 const first=k.refresh();
 await k.refresh(); await k.refresh();
 assert.equal(k.hits.length,1);
 k.hits[0].resolve(payload(18)); await first;
 assert.equal(k.applied[0].orders[0].dbId,18);
 const next=k.refresh();
 k.hits[1].resolve(payload(19)); await next;
 assert.equal(k.applied[1].orders[0].dbId,19);
});

test("cozinha atualiza depois de avançar etapa sem aplicar resposta anterior",async()=>{
 const k=kitchen();
 const obsolete=k.refresh(),latest=k.refresh(true);
 assert.equal(k.hits[0].signal.aborted,true);
 k.hits[1].resolve(payload(20)); await Promise.all([obsolete,latest]);
 assert.equal(k.applied.length,1);
 assert.equal(k.applied[0].orders[0].dbId,20);
 assert.deepEqual(k.errors,[""]);
});
