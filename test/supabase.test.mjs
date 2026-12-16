import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createSupabase} from '../backend/services/supabase.mjs';
import {initial} from '../backend/data/initial.mjs';
const env={SUPABASE_URL:'https://test-project.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'sb_secret_fake_test',SUPABASE_BUCKET:'hurricanes-media'};
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII=';
function fixture(){
 let row=null, failed=false;const objects=new Map(), calls=[];
 const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json'}});
 const fake=async(url,opts)=>{
  assert.equal(opts.headers.apikey,env.SUPABASE_SERVICE_ROLE_KEY);
  const u=new URL(url);assert.equal(u.origin,env.SUPABASE_URL);calls.push({path:u.pathname,method:opts.method||'GET'});
  if(failed)return json({message:'secret not leaked'},503);
  if(u.pathname==='/storage/v1/bucket/hurricanes-media')return json({public:false});
  if(u.pathname==='/rest/v1/hurricanes_site_state'){
   if(opts.method==='POST'){if(row)return json({},409);row=JSON.parse(opts.body);return json([row],201);}
   if(opts.method==='PATCH'){if(!row)return json([]);row={...row,...JSON.parse(opts.body)};return json([row]);}
   return json(row?[{state:row.state}]:[]);
  }
  const path=u.pathname.replace('/object/authenticated/','/object/');
  if(opts.method==='POST'){objects.set(path,Buffer.from(opts.body));return json({},200);}
  assert.ok(u.pathname.includes('/object/authenticated/'));
  return objects.has(path)?new Response(objects.get(path)):json({},404);
 };
 return {client:()=>createSupabase(env,fake),objects,calls,state:()=>row?.state,fail:()=>failed=true};
}
test('Supabase: migração única, mídias privadas separadas e recuperação do estado',async()=>{
 const f=fixture(),cloud=f.client();await cloud.checkBucket();assert.equal(await cloud.readState(),null);
 const draft=structuredClone(initial), published=structuredClone(initial);
 draft.themes[0].logo=png;published.content.share={title:'Publicada',description:'Descrição',image:png};draft.content.title='Rascunho';
 const bytes=Buffer.from(png.split(',')[1],'base64'),name=createHash('sha256').update(bytes).digest('hex')+'.png';
 await cloud.putGallery(name,bytes);draft.content.gallery=[{image:'/media/gallery/'+name,caption:'Teste',year:'2025',day:'',zoom:150,x:20,y:70}];
 const db={draft,published};await cloud.writeState(db,true);
 assert.equal(f.objects.size,2);assert.ok(!JSON.stringify(f.state()).includes('data:image'));
 assert.deepEqual(await f.client().readState(),db);assert.deepEqual(await f.client().getGallery(name),bytes);
 await assert.rejects(cloud.writeState({draft:published,published},true),/Já existe/);assert.deepEqual(await cloud.readState(),db);
 draft.content.title='Editado';await cloud.writeState(db);assert.deepEqual(await f.client().readState(),db);
});
test('Supabase: falhas não viram estado vazio e credenciais não são expostas',async()=>{
 const f=fixture(),cloud=f.client();f.fail();
 await assert.rejects(cloud.readState(),{message:'Supabase retornou HTTP 503. Confira as configurações e os limites do projeto.'});
 await assert.rejects(cloud.writeState({draft:initial,published:initial},true),/HTTP 503/);
 assert.throws(()=>createSupabase({...env,SUPABASE_URL:'https://example.com'}),/Configure SUPABASE/);
});
