import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const serverless = process.env.VERCEL === '1' || process.env.HURRICANES_SERVERLESS === '1';
export const root = serverless ? process.cwd() : resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const data = resolve(process.env.DATA_DIR || resolve(root, 'data'));
export const storageMode = process.env.STORAGE_MODE || 'local';
export const production = serverless || process.env.NODE_ENV === 'production';
export const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
export const password = process.env.ADMIN_PASSWORD || '';
const rawOrigin = (process.env.PUBLIC_ORIGIN || '').trim();
function parseOrigin(value) {
  if (!value) return '';
  try {
    const u = new URL(value);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.pathname !== '/' || u.search || u.hash) return null;
    return u.origin;
  } catch { return null; }
}
export const origin = parseOrigin(rawOrigin);
export const port = Number(process.env.PORT || 3000);

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    password.length < 12 || password.length > 512 || password === 'SUBSTITUA_POR_UMA_SENHA_FORTE' ||
    origin === null || !Number.isInteger(port) || port < 1 || port > 65535 ||
    !['local','supabase'].includes(storageMode) ||
    (serverless && (storageMode !== 'supabase' || !/^[a-z0-9-]{1,64}$/.test(process.env.SUPABASE_STATE_ID || '') || !origin || !origin.startsWith('https://') || !/^[A-Za-z0-9_-]{43,128}$/.test(process.env.SESSION_SECRET || ''))) ||
    (production && (!origin || !origin.startsWith('https://') || (storageMode==='local' && !process.env.DATA_DIR)))) {
  console.error('Confira também SUPABASE_STATE_ID, SESSION_SECRET e STORAGE_MODE=supabase na Vercel. Defina ADMIN_EMAIL, ADMIN_PASSWORD (12 a 512 caracteres, sem senha de exemplo), PORT válida e, em produção, PUBLIC_ORIGIN HTTPS e DATA_DIR persistente no modo local (ou STORAGE_MODE=supabase).');
  if(serverless)throw new Error('Configuração de ambiente inválida. Confira as variáveis privadas.');
  process.exit(1);
}
