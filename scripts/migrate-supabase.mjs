// Migração de uma só vez. Execute com o servidor parado e backup local pronto.
import {createSupabase} from '../backend/services/supabase.mjs';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const cloud=createSupabase();
await cloud.checkBucket();
if(await cloud.readState())throw new Error('Já existe um site na nuvem. Nenhum dado será sobrescrito.');
const path=resolve(process.env.DATA_DIR||'data','site.json');
await readFile(path); // nunca criar um site vazio por engano
process.env.STORAGE_MODE='local';
const {getDraft,getPublished}=await import('../backend/services/storage.mjs');
const {readGalleryImage,mediaPattern}=await import('../backend/services/galleryMedia.mjs');
const db={draft:getDraft(),published:getPublished()};
const refs=new Set([db.draft,db.published].flatMap(s=>(s.content.gallery??[]).map(p=>p.image)));
for(const ref of refs){
  const m=mediaPattern.exec(ref);if(!m)throw new Error('Referência de foto inválida.');
  const image=await readGalleryImage(ref);if(!image)throw new Error('Foto ausente no armazenamento local. Restaure o backup.');
  const {createHash}=await import('node:crypto');
  if(createHash('sha256').update(image.bytes).digest('hex')!==m[1])throw new Error('Foto local corrompida.');
  await cloud.putGallery(m[1]+'.'+m[2],image.bytes);
}
await cloud.writeState(db,true);
console.log(`Migração concluída: rascunho e publicação, ${refs.size} arquivos distintos da galeria. Dados locais preservados.`);
