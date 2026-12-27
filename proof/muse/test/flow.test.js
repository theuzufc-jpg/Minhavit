import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash,randomBytes} from 'node:crypto';
import {memoryState} from '../src/state.js';
import {buildProof} from '../src/proof.js';
const callback='https://client.example/cb';
for(const originMode of ['same-origin','null','absent'])test('OAuth and revocation with browser Origin '+originMode,async()=>{
  let app;
  const server=createServer((req,res)=>app(req,res));
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  try{
    const origin='http://127.0.0.1:'+server.address().port;
    app=await buildProof(origin,memoryState());
    const jar={};
    async function browser(path,{post,browserHeaders}={}){
      const rr=await fetch(new URL(path,origin),{redirect:'manual',headers:{cookie:Object.entries(jar).map(([k,v])=>k+'='+v).join('; '),...(post?{'content-type':'application/x-www-form-urlencoded',...(originMode==='absent'?{}:{origin:originMode==='null'?'null':origin}),...browserHeaders}:{})},...(post?{method:'POST',body:new URLSearchParams(post)}:{})});
      for(const cookie of rr.headers.getSetCookie()){
        const [k,v]=cookie.split(';')[0].split('=');if(v)jar[k]=v;else delete jar[k];
      }
      return rr;
    }
    const meta=await (await fetch(origin+'/.well-known/oauth-authorization-server')).json();
    assert.equal(meta.issuer,origin);
    const challenged=await fetch(origin+'/mcp',{method:'POST'});
    assert.equal(challenged.status,401);
    assert.match(challenged.headers.get('www-authenticate'),/resource_metadata=/);
    const dcr=await fetch(meta.registration_endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({client_name:'MCP Compat QA',redirect_uris:[callback],token_endpoint_auth_method:'none',response_types:['code'],grant_types:['authorization_code']})});
    assert.equal(dcr.status,201,await dcr.clone().text());const {client_id}=await dcr.json();
    const verifier=randomBytes(32).toString('base64url');
    const u=new URL(meta.authorization_endpoint);
    const scope='mypeddi.read';
    for(const [k,v] of Object.entries({client_id,response_type:'code',redirect_uri:callback,scope,state:'verificar-valor',resource:origin+'/mcp',code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'}))u.searchParams.set(k,v);
    const jump=r=>r.headers.get('location');
    let r=await browser(u);
    assert.equal(r.status,303,await r.clone().text());
    const csrf=html=>html.match(/name="csrf" value="([A-Za-z0-9_-]{43})"/)?.[1];
    let url=jump(r);const login=await browser(url);const loginPage=await login.text();assert.match(loginPage,/Entrar na Mypeddi de teste/);
    const password=randomBytes(16).toString('hex');
    const fakeLogin={mode:'criar',alias:'qa-'+randomBytes(8).toString('hex'),password,adulto:'sim'};
    assert(csrf(loginPage));
    const before=await browser(url,{post:{...fakeLogin,csrf:csrf(loginPage)},browserHeaders:{origin:'https://outside.example','sec-fetch-site':'cross-site'}});
    assert.equal(before.status,403);
    assert.equal((await browser(url,{post:fakeLogin})).status,403);
    r=await browser(url,{post:{...fakeLogin,csrf:csrf(loginPage)}});
    assert.equal(r.status,303,await r.clone().text());
    r=await browser(jump(r));url=jump(r);assert(url);
    const consentPage=await (await browser(url)).text();
    assert.match(consentPage,/Autorizar somente leitura/);
    assert.equal((await browser(url,{post:{csrf:csrf(loginPage),mode:'permitir'}})).status,403);
    r=await browser(url,{post:{csrf:csrf(consentPage),mode:'permitir'}});
    assert.equal(r.status,303,await r.clone().text());
    r=await browser(jump(r));const ret=new URL(jump(r));assert.equal(ret.origin,'https://client.example');
    assert.equal(ret.searchParams.get('state'),'verificar-valor');const code=ret.searchParams.get('code');
    assert(code,ret.search);
    const exchange=()=>fetch(meta.token_endpoint,{method:'POST',body:new URLSearchParams({client_id,grant_type:'authorization_code',code,redirect_uri:callback,code_verifier:verifier,resource:origin+'/mcp'})});
    r=await exchange();assert.equal(r.status,200,await r.clone().text());const tok=await r.json();
    assert.equal(tok.token_type,'Bearer');assert.equal(tok.refresh_token,undefined);
    const rpc=(method,params)=>fetch(origin+'/mcp',{method:'POST',headers:{authorization:'Bearer '+tok.access_token,'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
    const list=await rpc('tools/list');assert.equal(list.status,200,await list.clone().text());
    assert.deepEqual((await list.json()).result.tools.map(x=>x.name),['conferir_vinculo_ficticio']);
    const result=await (await rpc('tools/call',{name:'conferir_vinculo_ficticio',arguments:{}})).json();
    assert.deepEqual(JSON.parse(result.result.content[0].text),{loja:'Hamburgueria Horizonte (fictícia)',cargo:'Dono',permissao:'somente leitura'});
    assert.equal((await (await rpc('tools/call',{name:'criar_pedido'})).json()).error.code,-32602);
    const disconnectPage=await (await browser('/prova/desconectar')).text();
    assert.equal((await browser('/prova/desconectar',{post:{}})).status,403);
    const disconnect=await browser('/prova/desconectar',{post:{csrf:csrf(disconnectPage)}});assert.equal(disconnect.status,200);
    assert.match(await disconnect.text(),/Acesso revogado/);
    assert.equal((await rpc('tools/list')).status,401);
    assert.equal((await exchange()).status,400);
  }finally{server.close()}
});
