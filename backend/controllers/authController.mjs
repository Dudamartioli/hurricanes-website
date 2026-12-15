import { session, login, logout } from '../services/auth.mjs';
import { json, body } from '../utils/http.mjs';

export function checkSession(req,res) {
  json(res,200,{authenticated:!!session(req)});
}
export async function loginAdmin(req,res) {
  const status = await login(req,res,await body(req,8192));
  if (status === 429) { res.setHeader('Retry-After','900'); return json(res,429,{error:'Muitas tentativas ou serviço ocupado. Tente novamente mais tarde.'}); }
  if (status === 401) return json(res,401,{error:'E-mail ou senha incorretos.'});
  json(res,200,{ok:true});
}
export function logoutAdmin(req,res) {
  logout(req,res);
  json(res,200,{ok:true});
}
