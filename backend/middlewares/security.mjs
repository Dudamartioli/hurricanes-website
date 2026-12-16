import { origin, production, port } from '../config/env.mjs';
import { session } from '../services/auth.mjs';
import { json } from '../utils/http.mjs';

export function securityHeaders(res) {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  if (production) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}
export function verifyOrigin(req, res) {
  if (['GET','HEAD'].includes(req.method)) return true;
  const allowed = origin ? [origin] : [`http://localhost:${port}`, `http://127.0.0.1:${port}`, `http://[::1]:${port}`];
  const type = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (allowed.includes(req.headers.origin) && type === 'application/json' && req.headers['sec-fetch-site'] !== 'cross-site') return true;
  json(res,403,{error:'Origem não autorizada.'});
  return false;
}
export async function requireAdmin(req,res) {
  if (await session(req)) return true;
  json(res,401,{error:'Faça login para continuar.'});
  return false;
}
