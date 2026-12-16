import {createHash} from 'node:crypto';
import {cloud,matchesType} from './galleryMedia.mjs';
import {assetPattern} from '../utils/validation.mjs';
const invalid=()=>Object.assign(new Error('Imagem inválida, ausente ou acima do limite.'),{status:400});
const inline=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
export async function uploadAsset(image){
 const m=typeof image==='string'&&inline.exec(image);
 if(!m||image.length>1_400_000)throw invalid();
 const bytes=Buffer.from(m[2],'base64');
 if(bytes.length>1_000_000||!matchesType(bytes,m[1]))throw invalid();
 const name=createHash('sha256').update(bytes).digest('hex')+'.'+m[1];
 await cloud.putAsset(name,bytes);
 return '/media/assets/'+name;
}
export async function readAsset(path){
 const m=assetPattern.exec(path);if(!m)return null;
 const bytes=await cloud.getAsset(m[1]);
 return bytes?{bytes,type:'image/'+m[1].split('.').pop()}:null;
}
export function publicAssets(state){
 const theme=state.themes.find(t=>t.id===state.activeTheme);
 return [theme?.logo,theme?.image,state.content.share?.image,...(state.content.sponsors?.items??[]).map(p=>p.image),...(state.textures??[]).filter(t=>t.id===theme?.effect).map(t=>t.image)];
}
export async function normalizeAssets(state){
 const fields=[];
 for(const t of state.themes)fields.push([t,'logo',1_000_000],[t,'image',1_000_000]);
 for(const t of state.textures??[])fields.push([t,'image',250_000]);
 for(const p of state.content.sponsors?.items??[])fields.push([p,'image',150_000]);
 if(state.content.share)fields.push([state.content.share,'image',1_000_000]);
 const cache=new Map();
 for(const [obj,key,max] of fields){
  if(!obj[key])continue;
  if(!assetPattern.test(obj[key]))obj[key]=await uploadAsset(obj[key]);
  if(!cache.has(obj[key]))cache.set(obj[key],await readAsset(obj[key]));
  const asset=cache.get(obj[key]);
  if(!asset||asset.bytes.length>max||!matchesType(asset.bytes,asset.type.slice(6)))throw invalid();
 }
}
