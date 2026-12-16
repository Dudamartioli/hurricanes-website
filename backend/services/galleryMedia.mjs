import {createHash, randomUUID} from 'node:crypto';
import {mkdir, readFile, writeFile, rename, unlink, stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createSupabase} from './supabase.mjs';
import {data,storageMode} from '../config/env.mjs';

const dir=resolve(data,'gallery');
export const cloud = storageMode==='supabase' ? createSupabase() : null;
if(!cloud)await mkdir(dir,{recursive:true,mode:0o700});
export const mediaPattern=/^\/media\/gallery\/([a-f0-9]{64})\.(png|jpeg|webp)$/;
const inline=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const error=(message,status=400)=>Object.assign(new Error(message),{status});
export function matchesType(b,t){return t==='png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):t==='jpeg'?b[0]===255&&b[1]===216&&b[2]===255:b.length>=12&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';}
export async function storeGalleryImage(value){
 const m=typeof value==='string'&&inline.exec(value);
 if(!m||value.length>1_400_000)throw error('Imagem inválida ou acima de 1 MB.');
 const bytes=Buffer.from(m[2],'base64');
 if(bytes.length>1_000_000||!matchesType(bytes,m[1]))throw error('Imagem inválida ou acima de 1 MB.');
 const name=createHash('sha256').update(bytes).digest('hex')+'.'+m[1];
 if(cloud){await cloud.putGallery(name,bytes);return '/media/gallery/'+name;}
 const dest=resolve(dir,name);const temp=dest+'.'+randomUUID()+'.tmp';
 try{await stat(dest);}catch(e){if(e.code!=='ENOENT')throw e;try{await writeFile(temp,bytes,{mode:0o600,flag:'wx'});await rename(temp,dest);}finally{await unlink(temp).catch(()=>{});}}
 return '/media/gallery/'+name;
}
export async function readGalleryImage(path){const m=mediaPattern.exec(path);if(!m)return null;if(cloud){const bytes=await cloud.getGallery(m[1]+'.'+m[2]);return bytes?{bytes,type:'image/'+m[2]}:null;}try{return {bytes:await readFile(resolve(dir,m[1]+'.'+m[2])),type:'image/'+m[2]};}catch(e){if(e.code==='ENOENT')return null;throw e;}}
export async function externalizeGallery(state){
 for(const photo of state.content.gallery??[]){
  if(mediaPattern.test(photo.image)){const m=mediaPattern.exec(photo.image);try{if(cloud){if(!await cloud.existsGallery(m[1]+'.'+m[2]))throw Object.assign(new Error('Imagem ausente'),{code:'ENOENT'});}else await stat(resolve(dir,m[1]+'.'+m[2]));}catch(e){if(e.code==='ENOENT')throw error('Uma foto não está disponível no armazenamento. Restaure o backup ou substitua a foto.');throw e;}}
  else photo.image=await storeGalleryImage(photo.image);
 }
 return state;
}
