import {createHmac,randomBytes} from 'node:crypto';
import {cloud} from './galleryMedia.mjs';
import {origin,password} from '../config/env.mjs';
const scope=()=>createHmac('sha256',process.env.SESSION_SECRET).update(origin).digest('hex');
const digest=(kind,value)=>createHmac('sha256',process.env.SESSION_SECRET).update(kind+'\0'+scope()+'\0'+password+'\0'+value).digest('hex');
const rpc=async(name,args)=>(await cloud.request('/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(args)})).json();
export async function takeAttempt(req){
 // Vercel's proxy supplies x-vercel-forwarded-for; when absent, use one shared limit.
 const ip=(typeof req.headers['x-vercel-forwarded-for']==='string'?req.headers['x-vercel-forwarded-for'].split(',')[0].trim():'unknown').slice(0,128);
 return await rpc('hurricanes_take_login_attempt',{p_scope:scope(),p_address:digest('ip',ip)})===true;
}
export async function createSession(old,ttl){
 const token=randomBytes(32).toString('hex');
 const saved=await rpc('hurricanes_create_session',{p_scope:scope(),p_token:digest('session',token),p_old:/^[a-f0-9]{64}$/.test(old)?digest('session',old):'',p_seconds:ttl/1000});
 if(saved!==true)throw Object.assign(new Error('Não foi possível criar a sessão.'),{status:503});
 return token;
}
export async function readSession(token){
 if(!/^[a-f0-9]{64}$/.test(token))return null;
 return await rpc('hurricanes_check_session',{p_scope:scope(),p_token:digest('session',token)})===true?{authenticated:true}:null;
}
export async function removeSession(token){if(/^[a-f0-9]{64}$/.test(token))await rpc('hurricanes_revoke_session',{p_scope:scope(),p_token:digest('session',token)});}
