import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createBackup,verifyBackup} from '../scripts/backup.mjs';
const digest=b=>createHash('sha256').update(b).digest('hex');
const img=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII=','base64');
const name=digest(img)+'.png', dataUri='data:image/png;base64,'+img.toString('base64');
const other=Buffer.from('another asset'), otherName=digest(other)+'.webp';
function fixture(){
 const calls=[];
 const draft={themes:[{logo:'/media/assets/'+name}],textures:[{image:'/media/assets/'+otherName}],content:{gallery:[{image:'/media/gallery/'+name}],sponsors:{items:[{image:'/media/assets/'+name}]},share:{image:dataUri}}};
 const published={themes:[{logo:'/media/assets/'+name}],content:{gallery:[{image:'/media/gallery/'+name}]}};
 return {calls,cloud:{readSnapshot:async(refs)=>{assert.equal(refs,true);return {db:{draft,published},version:'2026-12-16'};},getGallery:async(n)=>{calls.push('gallery/'+n);return img;},getAsset:async(n)=>{calls.push('assets/'+n);return n===name?img:other;}}};
}
async function setup(t){const root=await mkdtemp(join(tmpdir(),'hurricanes-backup-'));t.after(()=>rm(root,{recursive:true,force:true}));return root;}
const env={STORAGE_MODE:'supabase',SUPABASE_STATE_ID:'site',SUPABASE_SERVICE_ROLE_KEY:'sb_secret_fake_test'};
test('Backup Supabase: rascunho, publicado, galeria e ativos, sem duplicar downloads',async t=>{
 const output=await setup(t),f=fixture();
 const result=await createBackup({env,output,cloud:f.cloud});
 assert.deepEqual(await verifyBackup(result.dest),{gallery:1,assets:2,stateId:'site'});
 assert.equal(f.calls.length,3);
 const db=JSON.parse(await readFile(join(result.dest,'data/site.json'),'utf8'));
 assert.equal(db.draft.themes[0].logo,dataUri);assert.equal(db.published.themes[0].logo,dataUri);
 assert.equal(db.draft.content.gallery[0].image,'/media/gallery/'+name);
 const manifest=await readFile(join(result.dest,'manifest.json'),'utf8');assert.ok(!manifest.includes(env.SUPABASE_SERVICE_ROLE_KEY));
 assert.deepEqual(await readFile(join(result.dest,'data/assets',otherName)),other);
});
test('Backup Supabase: arquivo ausente cancela e remove a cópia incompleta',async t=>{
 const output=await setup(t),f=fixture();f.cloud.getAsset=async()=>null;
 await assert.rejects(createBackup({env,output,cloud:f.cloud}),/Mídia ausente/);
 assert.deepEqual(await readdir(output),[]);
});
test('Backup Supabase: arquivo corrompido na origem é recusado',async t=>{
 const output=await setup(t),f=fixture();f.cloud.getGallery=async()=>Buffer.from('corrompido');
 await assert.rejects(createBackup({env,output,cloud:f.cloud}),/Mídia corrompida/);
 assert.deepEqual(await readdir(output),[]);
});
test('Backup Supabase: verificação detecta corrupção posterior',async t=>{
 const output=await setup(t),f=fixture(),result=await createBackup({env,output,cloud:f.cloud});
 await writeFile(join(result.dest,'data/assets',name),'corrompido');
 await assert.rejects(verifyBackup(result.dest),/corrompido/);
});
test('Backup local mantém a cópia de dados existente e rejeita destino dentro dela',async t=>{
 const root=await setup(t),data=join(root,'data');await mkdir(data);await writeFile(join(data,'site.json'),'{}');
 await assert.rejects(createBackup({env:{DATA_DIR:data},output:join(data,'backups')}),/fora da pasta/);
 const result=await createBackup({env:{DATA_DIR:data},output:join(root,'backup')});
 assert.equal(result.remote,false);assert.equal(await readFile(join(result.dest,'data/site.json'),'utf8'),'{}');
});
