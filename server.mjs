import http from 'node:http';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {initial} from './content.mjs';
const root=dirname(fileURLToPath(import.meta.url));
const data=resolve(process.env.DATA_DIR||resolve(root,'data'));
const production=process.env.NODE_ENV==='production';
const email=(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
const password=process.env.ADMIN_PASSWORD||'';
const origin=process.env.PUBLIC_ORIGIN||'';
if(!email||password.length<12||(production&&!origin.startsWith('https://'))){console.error('Defina ADMIN_EMAIL, ADMIN_PASSWORD (mín. 12 caracteres) e, em produção, PUBLIC_ORIGIN https://...');process.exit(1)}
const salt=randomBytes(32), hash=scryptSync(password,salt,64);
const sessions=new Map(), attempts=new Map();
const ttl=8*60*60*1000;
await mkdir(data,{recursive:true,mode:0o700});
const dbfile=resolve(data,'site.json');
let db; try{db=JSON.parse(await readFile(dbfile,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;db={published:structuredClone(initial),draft:structuredClone(initial)};await writeFile(dbfile,JSON.stringify(db),{mode:0o600})}
let queue=Promise.resolve();
function persist(next){const job=queue.then(async()=>{await writeFile(dbfile+'.tmp',JSON.stringify(next),{mode:0o600});await rename(dbfile+'.tmp',dbfile);db=next});queue=job.catch(()=>{});return job}
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
function cookie(req){return (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('hur_session='))?.slice(12)||''}
function session(req){const id=cookie(req),s=sessions.get(id);if(s&&s.until>Date.now())return s;if(s)sessions.delete(id);return null}
function setCookie(res,value,maxAge){res.setHeader('Set-Cookie',`hur_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${production?'; Secure':''}`)}
async function body(req){let total=0,parts=[];for await(const part of req){total+=part.length;if(total>10_000_000)throw Object.assign(new Error('Arquivo ou conteúdo muito grande.'),{status:413});parts.push(part)}try{return JSON.parse(Buffer.concat(parts))}catch{throw Object.assign(new Error('JSON inválido.'),{status:400})}}
const str=(x,max)=>typeof x==='string'&&x.length<=max;
const color=x=>typeof x==='string'&&/^#[\da-f]{6}$/i.test(x);
const link=x=>str(x,2000)&&(x===''||/^https:\/\//i.test(x)&&(()=>{try{const u=new URL(x);return !!u.hostname&&!u.username&&!u.password}catch{return false}})());
const img=x=>str(x,1_500_000)&&(x===''||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x));
function valid(d){return d&&Array.isArray(d.themes)&&d.themes.length>0&&d.themes.length<=8&&new Set(d.themes.map(t=>t.id)).size===d.themes.length&&d.themes.some(t=>t.id===d.activeTheme)&&d.themes.every(t=>t&&str(t.id,80)&&str(t.name,100)&&str(t.year,20)&&str(t.label,100)&&color(t.primary)&&color(t.background)&&color(t.text)&&['modern','classic','mono'].includes(t.font)&&['web','air','none'].includes(t.effect)&&Number.isInteger(t.glow)&&t.glow>=0&&t.glow<=100&&Number.isInteger(t.opacity)&&t.opacity>=0&&t.opacity<=40&&img(t.logo)&&img(t.image))&&d.content&&['title','subtitle','intro','campus','notice'].every(k=>str(d.content[k],2000))&&link(d.content.instagram)&&Array.isArray(d.content.sections)&&d.content.sections.length<=30&&new Set(d.content.sections.map(s=>s.id)).size===d.content.sections.length&&d.content.sections.every(s=>s&&str(s.id,80)&&['users','heart','gift','target','star','link'].includes(s.icon)&&str(s.title,200)&&str(s.body,5000)&&str(s.button,120)&&link(s.url)&&typeof s.visible==='boolean')}
const files={'/':'index.html','/admin':'admin.html','/admin/':'admin.html','/styles.css':'styles.css','/site.js':'site.js','/admin.js':'admin.js','/shared.js':'shared.js'};
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
const server=http.createServer(async(req,res)=>{try{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");if(production)res.setHeader('Strict-Transport-Security','max-age=31536000');
 const path=new URL(req.url,'http://localhost').pathname, method=req.method;
 if(method==='GET'&&files[path]){const f=files[path];res.writeHead(200,{'Content-Type':types[f.split('.').pop()],'Cache-Control':'no-store'});return res.end(await readFile(resolve(root,'public',f)))}
 if(method==='GET'&&path==='/api/site'){const {content,themes,activeTheme}=db.published;return json(res,200,{content,themes:themes.filter(t=>t.id===activeTheme),activeTheme})}
 if(method==='GET'&&path==='/api/session')return json(res,200,{authenticated:!!session(req)});
 if(!['GET','HEAD'].includes(method)){const expected=origin||`http://${req.headers.host}`;if(req.headers.origin!==expected||!req.headers['content-type']?.startsWith('application/json'))return json(res,403,{error:'Origem não autorizada.'})}
 if(method==='POST'&&path==='/api/login'){
 const ip=req.socket.remoteAddress||'unknown',now=Date.now();let a=attempts.get(ip);if(!a||a.until<now)a={count:0,until:now+15*60*1000};if(a.count>=8)return json(res,429,{error:'Muitas tentativas. Aguarde 15 minutos.'});a.count++;attempts.set(ip,a);
 const b=await body(req);const candidate=str(b?.password,512)?b.password:'';const ok=timingSafeEqual(scryptSync(candidate,salt,64),hash);if(!ok||String(b?.email||'').trim().toLowerCase()!==email)return json(res,401,{error:'E-mail ou senha incorretos.'});attempts.delete(ip);sessions.delete(cookie(req));const token=randomBytes(32).toString('hex');sessions.set(token,{until:now+ttl});setCookie(res,token,ttl/1000);return json(res,200,{ok:true})}
 if(!path.startsWith('/api/admin/'))return json(res,404,{error:'Não encontrado.'});if(!session(req))return json(res,401,{error:'Faça login para continuar.'});
 if(method==='GET'&&path==='/api/admin/draft')return json(res,200,db.draft);
 if(method==='POST'&&path==='/api/admin/logout'){sessions.delete(cookie(req));setCookie(res,'',0);return json(res,200,{ok:true})}
 if(method==='POST'&&['/api/admin/save','/api/admin/publish'].includes(path)){const d=await body(req);if(!valid(d))return json(res,400,{error:'Confira os campos, cores, links HTTPS e imagens.'});const publish=path.endsWith('/publish');await persist({draft:d,published:publish?structuredClone(d):db.published});return json(res,200,{ok:true})}
 return json(res,404,{error:'Não encontrado.'});
 }catch(e){console.error(e.message);if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Erro interno.'});else res.end()}});
setInterval(()=>{const now=Date.now();for(const [k,v] of sessions)if(v.until<now)sessions.delete(k);for(const [k,v] of attempts)if(v.until<now)attempts.delete(k)},60000).unref();
server.listen(Number(process.env.PORT||3000),()=>console.log(`Hurricanes: http://localhost:${process.env.PORT||3000}`));
