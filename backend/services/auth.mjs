import {takeAttempt,createSession,readSession,removeSession} from './cloudAuth.mjs';
import { randomBytes, scryptSync, scrypt, timingSafeEqual } from 'node:crypto';
import { email, password, production, serverless } from '../config/env.mjs';
import { str } from '../utils/validation.mjs';

const salt = randomBytes(32);
const hash = scryptSync(password, salt, 64);
const sessions = new Map();
const attempts = new Map();
let pending = 0;
const maxSessions = 32;
const maxTrackedAddresses = 4096;
const ttl = 8 * 60 * 60 * 1000;

function cookie(req) {
  return (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('hur_session='))?.slice(12) || '';
}
export async function session(req) {
  if(serverless)return readSession(cookie(req));
  const id = cookie(req);
  const s = sessions.get(id);
  if (s && s.until > Date.now()) return s;
  if (s) sessions.delete(id);
  return null;
}
function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `hur_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${production ? '; Secure' : ''}`);
}
export async function login(req, res, credentials) {
  const ip = req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  let a = attempts.get(ip);
  if (!a || a.until < now) a = {count:0, until:now + 15 * 60 * 1000};
  if(serverless){if(pending>=2 || !await takeAttempt(req))return 429;}
  else {
  if (a.count >= 8 || pending >= 2 || (!attempts.has(ip) && attempts.size >= maxTrackedAddresses)) return 429;
  a.count++;
  attempts.set(ip, a);
  }
  const candidate = str(credentials?.password, 512) ? credentials.password : '';
  let ok;
  pending++;
  try {
    const derived = await new Promise((resolve,reject)=>scrypt(candidate,salt,64,(err,key)=>err?reject(err):resolve(key)));
    ok = timingSafeEqual(derived, hash);
  } finally { pending--; }
  if (!ok || !str(credentials?.email,254) || credentials.email.trim().toLowerCase() !== email) return 401;
  if(serverless){const token=await createSession(cookie(req),ttl);setCookie(res,token,ttl/1000);return 200;}
  attempts.delete(ip);
  sessions.delete(cookie(req));
  const token = randomBytes(32).toString('hex');
  while (sessions.size >= maxSessions) sessions.delete(sessions.keys().next().value);
  sessions.set(token, {until: now + ttl});
  setCookie(res, token, ttl / 1000);
  return 200;
}
export async function logout(req, res) {
  if(serverless)await removeSession(cookie(req));
  sessions.delete(cookie(req));
  setCookie(res, '', 0);
}
if(!serverless)setInterval(() => {
  const now = Date.now();
  for (const [k,v] of sessions) if (v.until < now) sessions.delete(k);
  for (const [k,v] of attempts) if (v.until < now) attempts.delete(k);
}, 60000).unref();
