import {assetPattern} from '../utils/validation.mjs';
import {publicAssets,readAsset} from '../services/assets.mjs';
import {serverless} from '../config/env.mjs';
import {mediaPattern,readGalleryImage} from '../services/galleryMedia.mjs';
import {getPublished} from '../services/storage.mjs';
import {session} from '../services/auth.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { root } from '../config/env.mjs';
import { shareMetadata, shareImage } from '../services/share.mjs';

const files = {
  '/': 'index.html',
  '/admin': 'admin.html',
  '/admin/': 'admin.html',
  '/admin/preview': 'index.html',
  '/css/styles.css': 'css/styles.css',
  '/css/admin.css': 'css/admin.css',
  '/scripts/site.js': 'scripts/site.js',
  '/scripts/admin.js': 'scripts/admin.js',
  '/scripts/shared.js': 'scripts/shared.js',
  '/scripts/agenda.js': 'scripts/agenda.js',
  '/scripts/eventCalendar.js': 'scripts/eventCalendar.js',
};
const types = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
export async function servePage(req,res,path) {
  if (!['GET','HEAD'].includes(req.method)) return false;
  if(serverless&&assetPattern.test(path)){
    const visible=publicAssets(getPublished()).includes(path);
    const image=(visible||await session(req))?await readAsset(path):null;
    if(!image){res.writeHead(404,{'Cache-Control':'no-store'});res.end();return true;}
    res.writeHead(200,{'Content-Type':image.type,'Content-Length':image.bytes.length,'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:image.bytes);return true;
  }
  if(mediaPattern.test(path)){
    const visible=getPublished().content.gallery.some(p=>p.image===path);
    const image=(visible||await session(req))?await readGalleryImage(path):null;
    if(!image){res.writeHead(404,{'Cache-Control':'no-store'});res.end();return true;}
    res.writeHead(200,{'Content-Type':image.type,'Content-Length':image.bytes.length,'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:image.bytes);return true;
  }
  if(path==='/admin/preview' && !await session(req)){res.writeHead(303,{'Location':'/admin','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'});res.end();return true;}
  if(path==='/admin'||path==='/admin/'||path==='/admin/preview')res.setHeader('X-Robots-Tag','noindex, nofollow');
  if(path==='/share-image'){const {bytes,type}=await shareImage();res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes);return true;}
  if (!Object.hasOwn(files,path)) return false;
  const f = files[path];
  let content = await readFile(resolve(root,'frontend',f));
  if(path==='/')content=content.toString('utf8').replace('<!-- SHARE_METADATA -->',()=>shareMetadata());
  if(path==='/admin/preview')content=content.toString('utf8').replace('<!-- SHARE_METADATA -->','<title>Rascunho | Hurricanes</title><meta name="robots" content="noindex,nofollow">');
  res.writeHead(200,{'Content-Type':types[f.split('.').pop()],'Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:content);
  return true;
}
