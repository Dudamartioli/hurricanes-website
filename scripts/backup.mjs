// Backup local ou Supabase. Nunca grava na nuvem nem inclui .env.
import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {resolve, relative, isAbsolute, sep, dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createSupabase} from '../backend/services/supabase.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const galleryPattern = /^\/media\/gallery\/([a-f0-9]{64}\.(?:png|jpeg|webp))$/;
const assetPattern = /^\/media\/assets\/([a-f0-9]{64}\.(?:png|jpeg|webp))$/;
const inlinePattern = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const filePattern = /^(?:data\/site\.json|data\/(?:gallery|assets)\/[a-f0-9]{64}\.(?:png|jpeg|webp))$/;

// Verifica os arquivos gravados sem precisar de acesso ao Supabase.
export async function verifyBackup(folder) {
 const manifest = JSON.parse(await readFile(resolve(folder,'manifest.json'),'utf8'));
 if(manifest.format!==1 || !Array.isArray(manifest.files))throw Error('Manifesto inválido.');
 const seen=new Set();
 for(const file of manifest.files){
  if(!filePattern.test(file.path)||seen.has(file.path)||!Number.isSafeInteger(file.bytes)||file.bytes<0||!/^[a-f0-9]{64}$/.test(file.sha256))throw Error('Entrada inválida no manifesto.');
  seen.add(file.path);
  const bytes=await readFile(resolve(folder,file.path));
  if(bytes.length!==file.bytes||sha(bytes)!==file.sha256)throw Error('Arquivo ausente ou corrompido: '+file.path);
  if(file.path!=='data/site.json'&&file.path.split('/').pop().split('.')[0]!==file.sha256)throw Error('Nome da mídia não corresponde ao conteúdo.');
 }
 if(!seen.has('data/site.json'))throw Error('Estado ausente no manifesto.');
 const db=JSON.parse(await readFile(resolve(folder,'data/site.json'),'utf8'));
 if(!db?.draft?.content||!db?.published?.content)throw Error('Estado inválido no backup.');
 for(const state of [db.draft,db.published])for(const photo of state.content.gallery??[]){
  const m=galleryPattern.exec(photo.image);if(!m||!seen.has('data/gallery/'+m[1]))throw Error('Foto da galeria ausente no manifesto.');
 }
 function checkAssets(value){
  if(typeof value==='string'){
   if(assetPattern.test(value))throw Error('Referência de mídia não materializada no JSON.');
   const m=inlinePattern.exec(value);if(m&&!seen.has('data/assets/'+sha(Buffer.from(m[2],'base64'))+'.'+m[1]))throw Error('Mídia ausente no manifesto.');
  }else if(value&&typeof value==='object')for(const item of Object.values(value))checkAssets(item);
 }
 checkAssets(db);
 return {gallery:[...seen].filter(p=>p.startsWith('data/gallery/')).length,assets:[...seen].filter(p=>p.startsWith('data/assets/')).length,stateId:manifest.stateId};
}

export async function createBackup({env=process.env,output='backups',cloud,now=new Date()}={}){
 const source=resolve(env.DATA_DIR||'data');
 const dest=resolve(output,`hurricanes-${now.toISOString().replace(/[:.]/g,'-')}`);
 const rel=relative(source,dest);
 if(!rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))throw Error('O backup precisa ficar fora da pasta de dados.');
 const remote=env.STORAGE_MODE==='supabase';
 if(!remote)await readFile(resolve(source,'site.json'));
 await mkdir(dirname(dest),{recursive:true,mode:0o700});
 await mkdir(dest,{mode:0o700});
 try{
  if(!remote){
   await cp(source,resolve(dest,'data'),{recursive:true,errorOnExist:true,force:false});
   return {dest,remote:false};
  }
  cloud??=createSupabase(env);
  const snapshot=await cloud.readSnapshot(true);
  if(!snapshot?.db?.draft?.content||!snapshot?.db?.published?.content)throw Error('Estado ausente na nuvem.');
  const db=structuredClone(snapshot.db);
  const files=[];
  const saved=new Map();
  async function save(path,bytes){
   await mkdir(dirname(resolve(dest,path)),{recursive:true,mode:0o700});
   await writeFile(resolve(dest,path),bytes,{mode:0o600,flag:'wx'});
   files.push({path,bytes:bytes.length,sha256:sha(bytes)});
  }
  async function media(folder,name,load){
   const path='data/'+folder+'/'+name;
   if(!saved.has(path)){
    const bytes=await load();
    if(!bytes)throw Error('Mídia ausente na nuvem: '+folder+'/'+name);
    if(sha(bytes)!==name.split('.')[0])throw Error('Mídia corrompida: '+folder+'/'+name);
    await save(path,bytes);
    // Cache apenas a string para ativos; galeria não precisa manter bytes em memória.
    saved.set(path,folder==='assets'?`data:image/${name.split('.').pop()};base64,${Buffer.from(bytes).toString('base64')}`:true);
   }
   return saved.get(path);
  }
  for(const state of [db.draft,db.published])for(const photo of state.content.gallery??[]){
   const m=galleryPattern.exec(photo.image);
   if(!m)throw Error('Referência inválida na galeria.');
   await media('gallery',m[1],()=>cloud.getGallery(m[1]));
  }
  async function materialize(value){
   if(typeof value==='string'){
    const m=assetPattern.exec(value);
    if(m)return media('assets',m[1],()=>cloud.getAsset(m[1]));
    const inline=inlinePattern.exec(value);
    if(inline){const bytes=Buffer.from(inline[2],'base64');await media('assets',sha(bytes)+'.'+inline[1],()=>bytes);}
    return value;
   }
   if(Array.isArray(value)){const result=[];for(const item of value)result.push(await materialize(item));return result;}
   if(value&&typeof value==='object'){const entries=[];for(const [k,v] of Object.entries(value))entries.push([k,await materialize(v)]);return Object.fromEntries(entries);}
   return value;
  }
  // Mantém o JSON portátil: os ativos ficam embutidos E em arquivos separados.
  await save('data/site.json',Buffer.from(JSON.stringify(await materialize(db))));
  const manifest={format:1,createdAt:now.toISOString(),stateId:env.SUPABASE_STATE_ID||'site',snapshotVersion:snapshot.version??null,files};
  await writeFile(resolve(dest,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{mode:0o600,flag:'wx'});
  const summary=await verifyBackup(dest);
  return {dest,remote:true,...summary};
 }catch(e){await rm(dest,{recursive:true,force:true});throw e;}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  if(process.argv[2]==='--verify'){
   if(!process.argv[3])throw Error('Informe a pasta do backup.');
   const result=await verifyBackup(process.argv[3]);
   console.log(`Backup íntegro: estado ${result.stateId}, ${result.gallery} fotos da galeria, ${result.assets} outros arquivos de mídia.`);
  }else{
   const result=await createBackup({output:process.argv[2]||'backups'});
   if(result.remote)console.log(`Backup verificado: estado ${result.stateId}, ${result.gallery} fotos da galeria, ${result.assets} outros arquivos de mídia.`);
   console.log('Backup criado em: '+result.dest);
  }
 }catch(e){console.error('Backup não concluído: '+e.message);process.exitCode=1;}
}
