import { origin, production } from '../config/env.mjs';
import { session } from '../services/auth.mjs';
import { json } from '../utils/http.mjs';

export function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  if (production) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}
export function verifyOrigin(req, res) {
  if (['GET','HEAD'].includes(req.method)) return true;
  const expected = origin || `http://${req.headers.host}`;
  if (req.headers.origin === expected && req.headers['content-type']?.startsWith('application/json')) return true;
  json(res,403,{error:'Origem não autorizada.'});
  return false;
}
export function requireAdmin(req,res) {
  if (session(req)) return true;
  json(res,401,{error:'Faça login para continuar.'});
  return false;
}
