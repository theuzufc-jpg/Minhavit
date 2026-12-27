const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const {test}=require('node:test'), ts=require('typescript');
const compiled=ts.transpileModule(fs.readFileSync('app/api/mp/webhook/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;

async function deliver(fail,payStatus='aguardando'){
  const ex={}; let writes=0;
  const store={id:1,mp_user_id:31}, order={id:2,pay_status:payStatus,total_cents:2490,doc:{status:'novo'}};
  const db={from(table){const q={
    select(){return q}, eq(){return q}, neq(){return q},
    async maybeSingle(){return {data:table==='stores'?store:order,error:fail===table?new Error('mocked read failure'):null}},
    update(){writes++; return {...q,eq(){return {...q,neq(){return Promise.resolve({error:fail==='update'?new Error('mocked write failure'):null})}}}}},
  };return q}};
  const modules={
    'next/server':{NextResponse:{json:(body,opts)=>({body,status:opts?.status||200})}},
    '@/lib/admin':{adminDb:()=>db},
    '@/lib/mp':{sellerToken:async()=> 'sandbox',mpFetch:async()=>({id:'3',external_reference:'order:2',currency_id:'BRL',collector_id:31,transaction_amount:24.90,status:'approved'})},
    '@/lib/app/orders':{markPaidDoc:d=>d,statusColumns:()=>({})},
  };
  vm.runInNewContext(compiled,{exports:ex,require:id=>modules[id]||{},URL,Date,console:{error(){}}});
  const r=await ex.POST(new Request('https://localhost/api/mp/webhook?s=1',{method:'POST',body:JSON.stringify({type:'payment',data:{id:'3'}})}));
  return {status:r.status,writes};
}

test('provider payment notification is retriable on read or write failure',async()=>{
  for(const fail of ['stores','orders','update']) assert.equal((await deliver(fail)).status,500);
});
test('valid approval writes once; already-paid notification does not write again',async()=>{
  assert.deepEqual(await deliver(),{status:200,writes:1});
  assert.deepEqual(await deliver(null,'pago'),{status:200,writes:0});
});
