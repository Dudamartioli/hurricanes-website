import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {initial} from '../backend/data/initial.mjs';

const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII=';
const bytes=Buffer.from(png.split(',')[1],'base64');
const name=createHash('sha256').update(bytes).digest('hex')+'.png';
const image='/media/assets/'+name;
const origin='https://test-hurricanes.vercel.app';
const key='sb_secret_fake_test';
Object.assign(process.env,{HURRICANES_SERVERLESS:'1',NODE_ENV:'production',STORAGE_MODE:'supabase',SUPABASE_URL:'https://test-project.supabase.co',SUPABASE_SERVICE_ROLE_KEY:key,SUPABASE_BUCKET:'hurricanes-media',SUPABASE_STATE_ID:'site-vercel-test',PUBLIC_ORIGIN:origin,ADMIN_EMAIL:'test@example.com',ADMIN_PASSWORD:'test-password-not-real',SESSION_SECRET:'a'.repeat(43)});
const nativeFetch=globalThis.fetch;
const state={draft:structuredClone(initial),published:structuredClone(initial)};
state.draft.themes[0].logo={$hurricanesAsset:name};
let row={state,updated_at:'2026-01-01T00:00:00.000Z'},version=1;
const sessions=new Set(), attempts=new Map(), objects=new Map([['/storage/v1/object/hurricanes-media/assets/'+name,bytes]]);
const response=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json'}});
let conflict=false;
globalThis.fetch=async(url,opts)=>{
 const u=new URL(url);assert.equal(u.origin,process.env.SUPABASE_URL);assert.equal(opts.headers.apikey,key);
 if(u.pathname.startsWith('/rest/v1/rpc/')){
  const arg=JSON.parse(opts.body),id=arg.p_scope+':'+arg.p_token;
  if(u.pathname.endsWith('take_login_attempt')){const a=arg.p_scope+':'+arg.p_address;attempts.set(a,(attempts.get(a)||0)+1);return response(attempts.get(a)<=8);}
  if(u.pathname.endsWith('create_session')){sessions.delete(arg.p_scope+':'+arg.p_old);sessions.add(id);return response(true);}
  if(u.pathname.endsWith('check_session'))return response(sessions.has(id));
  if(u.pathname.endsWith('revoke_session')){sessions.delete(id);return response(true);}
 }
 if(u.pathname==='/rest/v1/hurricanes_site_state'){
  assert.equal(u.searchParams.get('id'),'eq.site-vercel-test');
  if(opts.method==='PATCH'){
   if(conflict||u.searchParams.get('updated_at')!=='eq.'+row.updated_at)return response([]);
   row={...JSON.parse(opts.body),updated_at:`2026-01-01T00:00:${String(++version).padStart(2,'0')}.000Z`};return response([row]);
  }
  return response([row]);
 }
 const path=u.pathname.replace('/object/authenticated/','/object/');
 if(opts.method==='POST'){objects.set(path,Buffer.from(opts.body));return response({});}
 return objects.has(path)?new Response(objects.get(path)):response({},404);
};
const {default:handler}=await import('../api/handler.mjs');
const srv=http.createServer(handler);
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port;
const get=(path,cookie='')=>nativeFetch(base+path,{headers:{cookie},redirect:'manual'});
const post=(path,body,cookie='',o=origin,ip='test-ip')=>nativeFetch(base+path,{method:'POST',headers:{cookie,origin:o,'content-type':'application/json','x-vercel-forwarded-for':ip},body:JSON.stringify(body)});
let cookie,draft;
test('Vercel: reescrita, página, CSS e proteção de arquivos privados',async()=>{
 assert.equal((await get('/api/handler?__hur_path=/')).status,200);
 assert.equal((await get('/css/styles.css')).status,200);
 assert.equal((await get('/.env')).status,404);
 assert.equal((await get('/backend/config/env.mjs')).status,404);
 assert.equal((await get('/admin/preview')).status,303);
 assert.equal((await get('/api/admin/draft')).status,401);
 assert.equal((await get(image)).status,404);
});
test('Vercel: origem, senha e sessão persistida fora da memória',async()=>{
 assert.equal((await post('/api/login',{},'', 'https://wrong.example')).status,403);
 assert.equal((await post('/api/login',{email:'test@example.com',password:'bad'})).status,401);
 const r=await post('/api/login',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
 assert.equal(r.status,200);cookie=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/HttpOnly.*SameSite=Strict.*Secure/);
 assert.equal(sessions.size,1);assert.ok(![...sessions][0].includes(cookie.slice(12)));
 assert.deepEqual(await (await get('/api/session',cookie)).json(),{authenticated:true,assetUploads:true});
 assert.equal((await get('/admin/preview',cookie)).status,200);
});
test('Vercel: mídia privada, upload individual, salvar e publicar sem base64',async()=>{
 draft=await (await get('/api/admin/draft',cookie)).json();assert.equal(draft.themes[0].logo,image);
 assert.equal((await get(image,cookie)).status,200);
 const uploaded=await post('/api/admin/assets/upload',{image:png},cookie);assert.equal(uploaded.status,201);assert.equal((await uploaded.json()).image,image);
 draft.content.title='Rascunho Vercel';draft.content.share.image=image;
 assert.equal((await post('/api/admin/save',draft,cookie)).status,200);
 assert.notEqual((await (await get('/api/site')).json()).content.title,'Rascunho Vercel');
 assert.equal((await get(image)).status,404);
 assert.equal((await post('/api/admin/publish',draft,cookie)).status,200);
 assert.equal((await (await get('/api/site')).json()).content.title,'Rascunho Vercel');
 assert.equal((await get(image)).status,200);
 assert.deepEqual(Buffer.from(await (await get('/share-image')).arrayBuffer()),bytes);
 assert.match(await (await get('/')).text(),/test-hurricanes\.vercel\.app/);
 assert.ok(!JSON.stringify(row.state).includes('data:image'));assert.equal(row.state.draft.themes[0].logo.$hurricanesAsset,name);
});
test('Vercel: estado fresco, conflito, descarte e logout',async()=>{
 row.state.published.content.title='Alterado fora da instância';
 assert.equal((await (await get('/api/site')).json()).content.title,'Alterado fora da instância');
 conflict=true;assert.equal((await post('/api/admin/save',draft,cookie)).status,409);conflict=false;
 assert.equal((await post('/api/admin/discard',{},cookie)).status,200);
 assert.equal((await (await get('/api/admin/draft',cookie)).json()).content.title,'Alterado fora da instância');
 assert.equal((await post('/api/admin/logout',{},cookie)).status,200);
 assert.equal((await get('/api/admin/draft',cookie)).status,401);
});
test('Vercel: limite de tentativas compartilhado',async()=>{
 for(let i=0;i<8;i++)assert.equal((await post('/api/login',{},'',origin,'other-ip')).status,401);
 assert.equal((await post('/api/login',{},'',origin,'other-ip')).status,429);
});
test.after(async()=>{globalThis.fetch=nativeFetch;await new Promise(r=>srv.close(r));});
