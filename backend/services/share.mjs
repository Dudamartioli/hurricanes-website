import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {assetPattern} from '../utils/validation.mjs';
import {readAsset} from './assets.mjs';
import {root,origin,port} from '../config/env.mjs';
import {getPublished} from './storage.mjs';
const fallback=await readFile(resolve(root,'frontend/assets/share-default.png'));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function publicBase(){try{const u=new URL(origin);if(['https:','http:'].includes(u.protocol))return u.origin;}catch{}return `http://localhost:${port}`;}
function shareRaw(state){
 const theme=state.themes.find(t=>t.id===state.activeTheme);
 return state.content.share?.image||theme?.logo||'';
}
function inlineShareImage(state){
 const raw=shareRaw(state);
 const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(raw);
 const bytes=match?Buffer.from(match[2],'base64'):fallback;
 return {bytes,type:match?'image/'+match[1]:'image/png',version:createHash('sha256').update(bytes).digest('hex').slice(0,16)};
}
export async function shareImage(state=getPublished()){
 const raw=shareRaw(state);
 if(assetPattern.test(raw)){
  const asset=await readAsset(raw);
  if(asset)return {...asset,version:assetPattern.exec(raw)[1].slice(0,16)};
 }
 return inlineShareImage(state);
}
export function shareMetadata(state=getPublished()){
 const c=state.content,share=c.share??{},base=publicBase(),ref=assetPattern.exec(shareRaw(state)),image=ref?{type:'image/'+ref[1].split('.').pop(),version:ref[1].slice(0,16)}:inlineShareImage(state);
 const title=(share.title?.trim()||`${c.title||'Hurricanes'} | Site oficial da turma`).slice(0,150);
 const description=(share.description?.trim()||c.intro?.trim()||'Conheça nossa turma, nossos eventos e conquistas.').slice(0,500);
 const url=base+'/',imageUrl=base+'/share-image?v='+image.version;
 const meta=(key,value,attr='property')=>`<meta ${attr}="${key}" content="${escape(value)}">`;
 return [`<title>${escape(title)}</title>`,meta('description',description,'name'),`<link rel="canonical" href="${escape(url)}">`,meta('og:type','website'),meta('og:locale','pt_BR'),meta('og:site_name','Hurricanes'),meta('og:title',title),meta('og:description',description),meta('og:url',url),meta('og:image',imageUrl),meta('og:image:type',image.type),meta('og:image:alt','Imagem de apresentação da turma'),meta('twitter:card','summary_large_image','name'),meta('twitter:title',title,'name'),meta('twitter:description',description,'name'),meta('twitter:image',imageUrl,'name')].join('\n');
}
