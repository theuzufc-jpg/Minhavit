import express from 'express';
import Provider,{errors} from 'oidc-provider';
import {randomBytes,createHash,createHmac,scryptSync,timingSafeEqual,generateKeyPairSync} from 'node:crypto';
import {adapter,readRow,putRow,revokeRows} from './state.js';
const SCOPE='mypeddi.read';
const PROFILE=Object.freeze({loja:'Hamburgueria Horizonte (fictícia)',cargo:'Dono',permissao:'somente leitura'});
const versions=['2025-03-26','2025-06-18','2025-11-25','2026-07-28'];
const rand=()=>randomBytes(24).toString('base64url');
const hash=(s)=>createHash('sha256').update(s).digest('base64url');
const escaped=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const html=(title,body)=>`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Mypeddi</title><style>body{font:16px system-ui;background:#f5f4ef;color:#182133;margin:0;padding:22px}main{max-width:490px;margin:5vh auto;background:white;padding:26px;border:1px solid #e1e1dc;border-radius:20px}small{color:#526071}input,button{font:inherit;padding:9px;box-sizing:border-box}input:not([type=checkbox]){width:100%;margin:5px 0 12px;border:1px solid #718097;border-radius:7px}button{background:#293dd0;color:white;border:0;border-radius:8px;margin-right:8px;margin-top:10px}a{color:#2336c1;overflow-wrap:anywhere}.plain{background:#e6e8f4;color:#182133}li{margin-bottom:7px}</style><main><strong>Mypeddi</strong> <small>· PROVA ISOLADA</small><h1>${title}</h1>${body}</main></html>`;
const cookies=(req)=>Object.fromEntries(String(req.headers.cookie||'').split(';').map(s=>s.trim().split('=')));
const cookieName=(secure)=>secure?'__Host-myp-proof-disconnect':'myp-proof-disconnect';
const urlreq=(req)=>String(req.originalUrl).split('?')[0];

export async function buildProof(issuer,state,{testClient}={}){
  const resource=issuer+'/mcp', secure=new URL(issuer).protocol==='https:';
  const app=express(); app.disable('x-powered-by'); app.set('trust proxy',1);
  app.use((req,res,next)=>{res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https:; frame-ancestors 'none'; base-uri 'none'"});next()});
  let {config}=await state.read();
  if(!config){
    const privateKey=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({format:'jwk'});
    config=await state.change(s=>s.config??=( {keys:[rand(),rand()],jwks:{keys:[{...privateKey,use:'sig',alg:'RS256',kid:rand()}]}} ));
  }
  const provider=new Provider(issuer,{
    adapter:adapter(state), clients:testClient?[testClient]:[], jwks:config.jwks,
    cookies:{keys:config.keys,short:{secure},long:{secure}},
    pkce:{required:()=>true}, scopes:[SCOPE,'openid'],
    responseTypes:['code'], clientAuthMethods:['none','client_secret_post','client_secret_basic'],
    issueRefreshToken:()=>false,
    ttl:{AccessToken:900,AuthorizationCode:60,Grant:3600,Session:1800,Interaction:600},
    routes:{authorization:'/oauth/autorizar',token:'/oauth/token',registration:'/oauth/registrar',revocation:'/oauth/revogar'},
    features:{devInteractions:{enabled:false},registration:{enabled:true},revocation:{enabled:true,
      allowedPolicy:(_ctx,client,token)=>token.clientId===client.clientId},
      userinfo:{enabled:false},
      resourceIndicators:{enabled:true,defaultResource:()=>resource,useGrantedResource:()=>true,
        getResourceServerInfo:(_ctx,indicator)=>{
          if(indicator!==resource)throw new errors.InvalidTarget('Recurso diferente desta prova');
          return {scope:SCOPE,audience:resource,accessTokenFormat:'opaque',accessTokenTTL:900};
        }}},
    interactions:{url:(_ctx,i)=>'/prova/autorizar/'+i.uid},
    findAccount:async(_ctx,id)=>readRow(await state.read(),'FixtureAccount',id)?{accountId:id,claims:async()=>({sub:id})}:undefined,
  });
  provider.proxy=true;
  provider.on('server_error',(ctx,e)=>{
    const n=String(e?.name??'Error').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,45);
    const name=safeStage(e);
    ctx.set('X-Proof-Error',n+':'+name);
  });
  function safeStage(e){
    const m=String(e?.message??'');
    if(e?.proofStage)return e.proofStage;
    if(/body|json|stream|parse/i.test(m))return 'request-body';
    if(/estado|ocupada|limite da prova/i.test(m))return 'state';
    return 'provider';
  }
  const browserForm=express.urlencoded({extended:false,limit:'6kb',parameterLimit:10});
  function sameOrigin(req,res,next){
    const origin=req.get('origin');
    if((origin&&origin!=='null'&&origin!==issuer)||req.get('sec-fetch-site')==='cross-site')return res.status(403).send('Origem não autorizada');
    next();
  }
  app.get('/',(_req,res)=>res.send(html('Prova de conexão',`<p>Conector somente leitura. Esta página não está ligada à Mypeddi de produção.</p><ol><li>No app Muse, uma pessoa adulta pede um conector remoto MCP com login OAuth, usando <code>${escaped(resource)}</code>.</li><li>Abra o link do Muse. Crie um login fictício na tela da Mypeddi e autorize leitura. Não use senha, e-mail ou dados de uma loja real.</li><li>Peça ao Gerente Mypeddi: “Qual loja e cargo foram autorizados?”</li><li>Neste mesmo navegador, <a href="/prova/desconectar">revogue o acesso</a> e repita a consulta.</li></ol><p>Só existe uma ferramenta: conferir vínculo de teste. Sem pedidos, vendas ou dados reais.</p>`)));
  app.get('/health',(_req,res)=>res.json({ok:true,prova:true}));
  app.get('/.well-known/oauth-protected-resource/mcp',(_req,res)=>res.json({resource,authorization_servers:[issuer],scopes_supported:[SCOPE],bearer_methods_supported:['header'],resource_name:'Gerente Mypeddi (prova)'}));
  app.get('/.well-known/oauth-protected-resource',(_req,res)=>res.redirect(307,'/.well-known/oauth-protected-resource/mcp'));
  app.get('/.well-known/oauth-authorization-server',(req,res)=>{req.url='/.well-known/openid-configuration';return provider.callback()(req,res)});
  // Some in-app browsers omit Origin or send an opaque origin on form navigation.
  // Require a server-generated proof tied to the current signed OAuth interaction
  // (or to the private browser revocation handle), independently of those headers.
  const formToken=(context)=>createHmac('sha256',config.keys[0]).update(context).digest('base64url');
  function validForm(value,context){
    if(typeof value!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(value))return false;
    return timingSafeEqual(Buffer.from(value),Buffer.from(formToken(context)));
  }
  const interactionForm=(i)=>'interaction:'+i.uid+':'+i.prompt.name;
  app.get('/prova/autorizar/:uid',async(req,res)=>{
    const i=await provider.interactionDetails(req,res);
    if(i.uid!==req.params.uid)return res.sendStatus(403);
    const csrf=`<input type="hidden" name="csrf" value="${formToken(interactionForm(i))}">`;
    if(i.prompt.name==='login'){
      return res.send(html('Entrar na Mypeddi de teste',`<p>Conta fictícia independente. Não informe seu e-mail, senha real ou dados da sua loja.</p><form method="post">${csrf}<label for="alias">Identificador fictício</label><br><small id="alias-hint">Exemplo: <strong>brasa.teste</strong>. Use de 6 a 40 caracteres: letras sem acento, números, ponto, hífen ou sublinhado. Não use e-mail.</small><input id="alias" name="alias" minlength="6" maxlength="40" placeholder="brasa.teste" required autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="alias-hint"><label for="password">Senha exclusiva desta prova</label><br><small id="password-hint">De 12 a 96 caracteres. Não é obrigatório incluir número, maiúscula ou símbolo. Não use uma senha real.</small><input id="password" type="password" name="password" minlength="12" maxlength="96" required autocomplete="new-password" aria-describedby="password-hint"><label><input name="adulto" type="checkbox" value="sim" required> Tenho 18 anos ou mais.</label><br><button name="mode" value="criar">Criar login fictício</button><button class="plain" name="mode" value="entrar">Entrar no login de teste</button></form>`));
    }
    if(i.prompt.name!=='consent')return res.sendStatus(400);
    return res.send(html('Autorizar somente leitura',`<p>O aplicativo solicitou a confirmação do vínculo fictício. Ele receberá apenas o nome da loja de teste, seu cargo de Dono e a permissão de leitura. Nenhuma venda ou cliente será compartilhado.</p><form method="post">${csrf}<button name="mode" value="permitir">Permitir leitura</button><button class="plain" name="mode" value="recusar">Recusar</button></form>`));
  });
  app.post('/prova/autorizar/:uid',sameOrigin,browserForm,async(req,res)=>{
    const i=await provider.interactionDetails(req,res);
    if(i.uid!==req.params.uid||!validForm(req.body?.csrf,interactionForm(i)))return res.status(403).send('Formulário expirado ou inválido. Abra o link de autorização novamente.');
    const {mode,alias,password,adulto}=req.body;
    if(i.prompt.name==='login'){
      const loginError=(status,message)=>res.status(status).send(html('Confira o login de teste',`<p role="alert">${escaped(message)}</p><a href="/prova/autorizar/${escaped(i.uid)}">Voltar ao formulário</a>`));
      const normalized=typeof alias==='string'?alias.trim().toLowerCase():'';
      if(adulto!=='sim')return loginError(400,'Marque a confirmação de 18 anos ou mais para testar.');
      if(!/^[a-z0-9._-]{6,40}$/.test(normalized))return loginError(400,'Identificador inválido. Use de 6 a 40 caracteres: letras sem acento, números, ponto, hífen ou sublinhado. Exemplo: brasa.teste. Não use e-mail.');
      if(typeof password!=='string'||password.length<12||password.length>96)return loginError(400,'A senha de teste precisa ter de 12 a 96 caracteres, sem exigência de número, maiúscula ou símbolo.');
      if(!['criar','entrar'].includes(mode))return loginError(400,'Escolha Criar login fictício ou Entrar no login de teste.');
      const accountId=hash(normalized);
      const limits=await state.change(s=>{
        const k=hash(i.uid);
        const count=(readRow(s,'Attempts',k)??0)+1; putRow(s,'Attempts',k,count,600);return count;
      });
      if(limits>8)return res.status(429).send('Limite de tentativas desta autorização.');
      const current=readRow(await state.read(),'FixtureAccount',accountId);
      const salt=current?.salt??rand();
      const digest=scryptSync(password,salt,32);
      if(mode==='criar'){
        const saved=await state.change(s=>{
          if(readRow(s,'FixtureAccount',accountId))return false;
          putRow(s,'FixtureAccount',accountId,{salt,digest:digest.toString('base64url')},86400);return true;
        });
        if(!saved)return loginError(409,'Identificador de teste já usado. Escolha outro ou toque em Entrar no login de teste se já tiver criado o seu.');
      }else if(!current||!timingSafeEqual(digest,Buffer.from(current.digest,'base64url')))return loginError(401,'Identificador ou senha incorretos. Se é a primeira vez, toque em Criar login fictício.');
      return provider.interactionFinished(req,res,{login:{accountId}},{mergeWithLastSubmission:false});
    }
    if(i.prompt.name!=='consent'||!i.session?.accountId)return res.sendStatus(400);
    if(mode==='recusar')return provider.interactionFinished(req,res,{error:'access_denied',error_description:'Acesso recusado'},{mergeWithLastSubmission:false});
    if(mode!=='permitir')return res.sendStatus(400);
    const grant=i.grantId?await provider.Grant.find(i.grantId):new provider.Grant({accountId:i.session.accountId,clientId:i.params.client_id});
    if(!grant)return res.sendStatus(400);
    grant.addResourceScope(resource,SCOPE);
    if(String(i.params.scope??"").split(" ").includes(SCOPE))grant.addOIDCScope(SCOPE);
    if(String(i.params.scope??'').split(' ').includes('openid'))grant.addOIDCScope('openid');
    const grantId=await grant.save(), link=rand();
    const previous=cookies(req)[cookieName(secure)];
    await state.change(s=>{
      if(previous){
        const k=hash(previous), old=readRow(s,'Disconnect',k);
        if(old&&old.id!==grantId)revokeRows(s,old.id);
        delete s.rows['Disconnect:'+k];
      }
      putRow(s,'Disconnect',hash(link),{id:grantId},3600);
    });
    res.cookie(cookieName(secure),link,{httpOnly:true,secure,sameSite:'lax',path:'/',maxAge:3600_000});
    return provider.interactionFinished(req,res,{consent:{grantId}},{mergeWithLastSubmission:true});
  });
  app.get('/prova/desconectar',async(req,res)=>{
    const link=cookies(req)[cookieName(secure)];
    const v=link&&readRow(await state.read(),'Disconnect',hash(link));
    return res.send(html('Desconectar a prova',v?`<form method="post"><input type="hidden" name="csrf" value="${formToken('disconnect:'+link)}"><p>Revoga a autorização concedida neste navegador.</p><button>Revogar acesso agora</button></form>`:'<p>Nenhum vínculo ativo neste navegador.</p>'));
  });
  app.post('/prova/desconectar',sameOrigin,browserForm,async(req,res)=>{
    const link=cookies(req)[cookieName(secure)];
    if(!link||!validForm(req.body?.csrf,'disconnect:'+link))return res.status(403).send('Formulário de revogação inválido. Abra a página novamente.');
    const ok=await state.change(s=>{
      const k=hash(link),v=readRow(s,'Disconnect',k);
      if(!v)return false;
      revokeRows(s,v.id);delete s.rows['Disconnect:'+k];return true;
    });
    if(!ok)return res.sendStatus(403);
    res.clearCookie(cookieName(secure),{httpOnly:true,secure,sameSite:'lax',path:'/'});
    return res.send(html('Acesso revogado','<p>O conector não pode mais consultar o vínculo fictício.</p>'));
  });
  async function bearer(req,res,next){
    const access=/^Bearer ([a-zA-Z0-9_.~-]{1,512})$/i.exec(req.get('authorization')||'')?.[1];
    const token=access&&await provider.AccessToken.find(access);
    if(!token||token.aud!==resource||!token.grantId||!token.accountId||!await provider.Grant.find(token.grantId)){
      return res.set('WWW-Authenticate',`Bearer resource_metadata="${issuer}/.well-known/oauth-protected-resource/mcp", scope="${SCOPE}"`).status(401).json({erro:'Autorização de leitura exigida'});
    }
    if(!String(token.scope).split(' ').includes(SCOPE))return res.set('WWW-Authenticate',`Bearer error="insufficient_scope", scope="${SCOPE}"`).sendStatus(403);
    next();
  }
  app.get('/mcp',bearer,(_req,res)=>res.set('Allow','POST').sendStatus(405));
  app.post('/mcp',bearer,express.json({limit:'12kb'}),(req,res)=>{
    const b=req.body;
    if(!b||Array.isArray(b)||b.jsonrpc!=='2.0')return res.status(400).json({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid Request'}});
    if(b.id===undefined)return res.sendStatus(202);
    const out=result=>res.json({jsonrpc:'2.0',id:b.id,result});
    const err=(code,message)=>res.json({jsonrpc:'2.0',id:b.id,error:{code,message}});
    if(b.method==='initialize')return out({protocolVersion:versions.includes(b.params?.protocolVersion)?b.params.protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'gerente-mypeddi-prova',version:'0.1.0'}});
    if(b.method==='ping')return out({});
    if(b.method==='tools/list')return out({tools:[{name:'conferir_vinculo_ficticio',description:'Retorna exclusivamente loja fictícia, cargo e permissão concedida.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}]});
    if(b.method==='tools/call'&&b.params?.name==='conferir_vinculo_ficticio'&&(!b.params.arguments||(typeof b.params.arguments==='object'&&!Array.isArray(b.params.arguments)&&!Object.keys(b.params.arguments).length)))return out({content:[{type:'text',text:JSON.stringify(PROFILE)}]});
    return err(b.method==='tools/call'?-32602:-32601,'Operação não disponível nesta prova somente leitura');
  });
  app.use((req,res,next)=>{
    if(urlreq(req).startsWith('/prova/'))return res.sendStatus(404);
    return provider.callback()(req,res,next);
  });
  app.use((e,req,res,_next)=>{
    if(res.headersSent)return res.end();
    const status=[400,403,404,413,429].includes(e.status)?e.status:500;
    res.status(status).send(status===500?'Prova indisponível.': 'Solicitação inválida ou expirada.');
  });
  return app;
}
