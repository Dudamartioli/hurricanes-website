import { session, login, logout } from '../services/auth.mjs';
import { json, body } from '../utils/http.mjs';

export function checkSession(req,res) {
  json(res,200,{authenticated:!!session(req)});
}
export async function loginAdmin(req,res) {
  const status = login(req,res,await body(req));
  if (status === 429) return json(res,429,{error:'Muitas tentativas. Aguarde 15 minutos.'});
  if (status === 401) return json(res,401,{error:'E-mail ou senha incorretos.'});
  json(res,200,{ok:true});
}
export function logoutAdmin(req,res) {
  logout(req,res);
  json(res,200,{ok:true});
}
