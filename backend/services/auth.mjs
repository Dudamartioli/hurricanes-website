import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { email, password, production } from '../config/env.mjs';
import { str } from '../utils/validation.mjs';

const salt = randomBytes(32);
const hash = scryptSync(password, salt, 64);
const sessions = new Map();
const attempts = new Map();
const ttl = 8 * 60 * 60 * 1000;

function cookie(req) {
  return (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('hur_session='))?.slice(12) || '';
}
export function session(req) {
  const id = cookie(req);
  const s = sessions.get(id);
  if (s && s.until > Date.now()) return s;
  if (s) sessions.delete(id);
  return null;
}
function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `hur_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${production ? '; Secure' : ''}`);
}
export function login(req, res, credentials) {
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let a = attempts.get(ip);
  if (!a || a.until < now) a = {count:0, until:now + 15 * 60 * 1000};
  if (a.count >= 8) return 429;
  a.count++;
  attempts.set(ip, a);
  const candidate = str(credentials?.password, 512) ? credentials.password : '';
  const ok = timingSafeEqual(scryptSync(candidate, salt, 64), hash);
  if (!ok || String(credentials?.email || '').trim().toLowerCase() !== email) return 401;
  attempts.delete(ip);
  sessions.delete(cookie(req));
  const token = randomBytes(32).toString('hex');
  sessions.set(token, {until: now + ttl});
  setCookie(res, token, ttl / 1000);
  return 200;
}
export function logout(req, res) {
  sessions.delete(cookie(req));
  setCookie(res, '', 0);
}
setInterval(() => {
  const now = Date.now();
  for (const [k,v] of sessions) if (v.until < now) sessions.delete(k);
  for (const [k,v] of attempts) if (v.until < now) attempts.delete(k);
}, 60000).unref();
