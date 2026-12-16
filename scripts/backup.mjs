// Execute com o servidor parado. Não inclui .env nem código-fonte.
import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {resolve, relative, isAbsolute, sep, dirname} from 'node:path';
const source=resolve(process.env.DATA_DIR||'data');
const dest=resolve(process.argv[2]||'backups',`hurricanes-${new Date().toISOString().replace(/[:.]/g,'-')}`);
const rel=relative(source,dest);
if(!rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))throw Error('O backup precisa ficar fora da pasta de dados.');
const remote=process.env.STORAGE_MODE==='supabase';
if(!remote)await readFile(resolve(source,'site.json'));
await mkdir(dirname(dest),{recursive:true,mode:0o700});
await mkdir(dest,{mode:0o700});
try{
 if(remote){
  const {createSupabase}=await import('../backend/services/supabase.mjs');
  const cloud=createSupabase(), db=await cloud.readState();
  if(!db)throw Error('Estado ausente na nuvem.');
  const target=resolve(dest,'data');await mkdir(resolve(target,'gallery'),{recursive:true,mode:0o700});
  const refs=new Set([db.draft,db.published].flatMap(s=>(s.content.gallery??[]).map(p=>p.image)));
  for(const ref of refs){const m=/^\/media\/gallery\/([a-f0-9]{64}\.(?:png|jpeg|webp))$/.exec(ref);if(!m)throw Error('Referência inválida.');const bytes=await cloud.getGallery(m[1]);if(!bytes)throw Error('Foto ausente na nuvem.');await writeFile(resolve(target,'gallery',m[1]),bytes,{mode:0o600});}
  await writeFile(resolve(target,'site.json'),JSON.stringify(db),{mode:0o600});
 }else await cp(source,resolve(dest,'data'),{recursive:true,errorOnExist:true,force:false});
}catch(e){await rm(dest,{recursive:true,force:true});throw e;}
console.log('Backup criado em: '+dest);
