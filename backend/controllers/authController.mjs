import {serverless} from '../config/env.mjs';
import { session, login, logout } from '../services/auth.mjs';
import { json, body } from '../utils/http.mjs';

export async function checkSession(req,res) {
  json(res,200,{authenticated:!!await session(req),...(serverless?{assetUploads:true}:{})});
}
export async function loginAdmin(req,res) {
  const status = await login(req,res,await body(req,8192));
  if (status === 429) { res.setHeader('Retry-After','900'); return json(res,429,{error:'Muitas tentativas ou serviço ocupado. Tente novamente mais tarde.'}); }
  if (status === 401) return json(res,401,{error:'E-mail ou senha incorretos.'});
  json(res,200,{ok:true});
}
export async function logoutAdmin(req,res) {
  await logout(req,res);
  json(res,200,{ok:true});
}
