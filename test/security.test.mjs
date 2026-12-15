import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import {once} from 'node:events';

async function fixture(t,production=false,override={}){
  const dir=await mkdtemp(join(tmpdir(),'hur-security-'));
  const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));
  const port=probe.address().port;await new Promise(r=>probe.close(r));
  const base=`http://localhost:${port}`, origin=production?'https://hurricanes.example':base;
  const env={...process.env,NODE_ENV:production?'production':'test',PORT:String(port),DATA_DIR:dir,PUBLIC_ORIGIN:origin,ADMIN_EMAIL:'test@example.com',ADMIN_PASSWORD:'Test-pass-12345',...override};
  const child=spawn(process.execPath,['backend/server.mjs'],{env,stdio:['ignore','pipe','pipe']});
  t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){const stopped=once(child,'exit');child.kill();await stopped;}await rm(dir,{recursive:true,force:true});});
  const ready=new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('error',reject);child.once('exit',code=>reject(Error('Servidor encerrou: '+code)));});
  return {base,origin,ready,child};
}
const credentials={email:'test@example.com',password:'Test-pass-12345'};
const get=(base,path,cookie)=>fetch(base+path,{redirect:'manual',headers:cookie?{cookie}:{}});
const post=(base,path,data,origin,cookie,extra={})=>fetch(base+path,{method:'POST',headers:{'content-type':'application/json',...(origin?{origin}:{}),...(cookie?{cookie}:{}),...extra},body:JSON.stringify(data)});

test('produção: cookies, rascunho, rotas privadas e origem',async t=>{
  const {base,origin,ready}=await fixture(t,true);await ready;
  const root=await get(base,'/');assert.equal(root.status,200);
  assert.equal(root.headers.get('strict-transport-security'),'max-age=31536000');
  assert.match(root.headers.get('permissions-policy'),/camera=\(\)/);
  assert.match(root.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  const preview=await get(base,'/admin/preview');assert.equal(preview.status,303);assert.equal(preview.headers.get('location'),'/admin');
  assert.equal((await get(base,'/admin')).headers.get('x-robots-tag'),'noindex, nofollow');
  for(const path of ['/.env','/data/site.json','/backups/site.json','/backend/config/env.mjs'])assert.equal((await get(base,path)).status,404);
  assert.equal((await get(base,'/api/admin/draft')).status,401);
  assert.equal((await post(base,'/api/login',credentials,null)).status,403);
  assert.equal((await post(base,'/api/login',credentials,'https://other.example')).status,403);
  assert.equal((await post(base,'/api/login',credentials,origin,null,{'content-type':'application/json-other'})).status,403);
  assert.equal((await post(base,'/api/login',credentials,origin,null,{'sec-fetch-site':'cross-site'})).status,403);
  assert.equal((await post(base,'/api/login',{password:'a'.repeat(9000)},origin)).status,413);
  const login=await post(base,'/api/login',credentials,origin);assert.equal(login.status,200);
  const header=login.headers.get('set-cookie');assert.match(header,/; Secure/);assert.match(header,/HttpOnly/);assert.match(header,/SameSite=Strict/);
  const cookie=header.split(';')[0];assert.equal((await get(base,'/admin/preview',cookie)).status,200);
  const draft=await get(base,'/api/admin/draft',cookie);assert.equal(draft.status,200);assert.equal(draft.headers.get('cache-control'),'no-store');
  assert.equal((await post(base,'/api/admin/discard',{},'https://other.example',cookie)).status,403);
  const logout=await post(base,'/api/admin/logout',{},origin,cookie);assert.equal(logout.status,200);assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
  assert.equal((await get(base,'/api/admin/draft',cookie)).status,401);assert.equal((await get(base,'/admin/preview',cookie)).status,303);
});

test('limite de tentativas incorretas e sessão inexistente',async t=>{
  const {base,origin,ready}=await fixture(t);await ready;
  for(let i=0;i<8;i++)assert.equal((await post(base,'/api/login',{...credentials,password:'senha-errada'},origin)).status,401);
  const blocked=await post(base,'/api/login',credentials,origin);assert.equal(blocked.status,429);assert.equal(blocked.headers.get('retry-after'),'900');
  assert.equal((await get(base,'/api/admin/draft','hur_session='+'a'.repeat(64))).status,401);
});

test('configuração insegura impede iniciar o servidor',async t=>{
  for(const [production,override] of [[false,{ADMIN_PASSWORD:'SUBSTITUA_POR_UMA_SENHA_FORTE'}],[true,{PUBLIC_ORIGIN:'http://example.com'}],[true,{DATA_DIR:''}],[true,{PUBLIC_ORIGIN:'https://example.com/path'}]]){
    const {ready}=await fixture(t,production,override);await assert.rejects(ready,/Servidor encerrou: 1/);
  }
});
