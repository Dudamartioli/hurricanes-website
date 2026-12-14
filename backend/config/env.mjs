import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const data = resolve(process.env.DATA_DIR || resolve(root, 'data'));
export const production = process.env.NODE_ENV === 'production';
export const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
export const password = process.env.ADMIN_PASSWORD || '';
export const origin = process.env.PUBLIC_ORIGIN || '';
export const port = Number(process.env.PORT || 3000);

if (!email || password.length < 12 || (production && !origin.startsWith('https://'))) {
  console.error('Defina ADMIN_EMAIL, ADMIN_PASSWORD (mín. 12 caracteres) e, em produção, PUBLIC_ORIGIN https://...');
  process.exit(1);
}
