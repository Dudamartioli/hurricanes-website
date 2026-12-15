import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, writeFile, readdir, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {initial} from '../backend/data/initial.mjs';
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII=';
const other='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q==';
test('migra galeria, aceita 120 fotos, restringe rascunhos e persiste após reinício',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'hur-media-'));let child;
 const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));const base=`http://localhost:${port}`;
 async function start(){child=spawn(process.execPath,['backend/server.mjs'],{env:{...process.env,NODE_ENV:'test',PORT:String(port),PUBLIC_ORIGIN:base,DATA_DIR:dir,ADMIN_EMAIL:'test@example.com',ADMIN_PASSWORD:'Test-pass-12345'},stdio:['ignore','pipe','pipe']});await new Promise((r,j)=>{child.stdout.once('data',r);child.once('exit',c=>j(Error('exit '+c)));child.stderr.once('data',b=>j(Error(String(b))))});}
 async function stop(){if(child&&child.exitCode===null){const exit=new Promise(r=>child.once('exit',r));child.kill();await exit;}child=null;}
 const get=(p,cookie)=>fetch(base+p,{headers:cookie?{cookie}:{}});
 const post=(p,b,cookie)=>fetch(base+p,{method:'POST',headers:{'content-type':'application/json',origin:base,...(cookie?{cookie}:{})},body:JSON.stringify(b)});
 async function login(){return (await post('/api/login',{email:'test@example.com',password:'Test-pass-12345'})).headers.get('set-cookie').split(';')[0];}
 try{
  const draft=structuredClone(initial),published=structuredClone(initial);const p={image,caption:'Legado',year:'2025',day:'cultural',zoom:175,x:20,y:80};draft.content.gallery=[p];published.content.gallery=[p];await writeFile(join(dir,'site.json'),JSON.stringify({draft,published}));
  await start();let cookie=await login();const migrated=await (await get('/api/admin/draft',cookie)).json();const ref=migrated.content.gallery[0].image;assert.match(ref,/^\/media\/gallery\//);assert.deepEqual({...migrated.content.gallery[0],image},p);assert.equal((await get(ref)).status,200);assert.equal((await readFile(join(dir,'site.json'),'utf8')).includes('data:image'),false);assert.ok((await readFile(join(dir,'site.json.pre-gallery-migration.bak'),'utf8')).includes(image));assert.equal((await readdir(join(dir,'gallery'))).length,1);
  assert.equal((await post('/api/admin/gallery/upload',{image:other})).status,401);assert.equal((await post('/api/admin/gallery/upload',{image:'data:image/png;base64,AAAA'},cookie)).status,400);
  const upload=await post('/api/admin/gallery/upload',{image:other},cookie);assert.equal(upload.status,201);const privateRef=(await upload.json()).image;assert.equal((await get(privateRef)).status,404);assert.equal((await get(privateRef,cookie)).status,200);
  migrated.content.gallery=Array.from({length:120},(_,i)=>({...p,image:i===119?privateRef:ref,caption:`Foto ${i}`}));
  const invalid=structuredClone(migrated);invalid.content.gallery[0].image='/media/gallery/'+'a'.repeat(64)+'.png';assert.equal((await post('/api/admin/save',invalid,cookie)).status,400);
  assert.equal((await post('/api/admin/save',migrated,cookie)).status,200);assert.equal((await get(privateRef)).status,404);assert.equal((await post('/api/admin/publish',migrated,cookie)).status,200);assert.equal((await get(privateRef)).status,200);
  await stop();await start();cookie=await login();assert.equal((await (await get('/api/site')).json()).content.gallery.length,120);assert.equal((await get(privateRef)).status,200);const latest=await (await get('/api/admin/draft',cookie)).json();latest.content.gallery.pop();await post('/api/admin/publish',latest,cookie);assert.equal((await get(privateRef)).status,404);
 }finally{await stop();await rm(dir,{recursive:true,force:true});}
});
