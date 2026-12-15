import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { root } from '../config/env.mjs';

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
};
const types = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
export async function servePage(req,res,path) {
  if (req.method !== 'GET' || !Object.hasOwn(files,path)) return false;
  const f = files[path];
  const content = await readFile(resolve(root,'frontend',f));
  res.writeHead(200,{'Content-Type':types[f.split('.').pop()],'Cache-Control':'no-store'});
  res.end(content);
  return true;
}
