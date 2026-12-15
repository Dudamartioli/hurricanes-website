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
  if(path==='/share-image'){const {bytes,type}=shareImage();res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes);return true;}
  if (!Object.hasOwn(files,path)) return false;
  const f = files[path];
  let content = await readFile(resolve(root,'frontend',f));
  if(path==='/')content=content.toString('utf8').replace('<!-- SHARE_METADATA -->',()=>shareMetadata());
  if(path==='/admin/preview')content=content.toString('utf8').replace('<!-- SHARE_METADATA -->','<title>Rascunho | Hurricanes</title><meta name="robots" content="noindex,nofollow">');
  res.writeHead(200,{'Content-Type':types[f.split('.').pop()],'Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:content);
  return true;
}
