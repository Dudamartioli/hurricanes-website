import http from 'node:http';
import { port } from './config/env.mjs';
import { authRoutes } from './routes/authRoutes.mjs';
import { siteRoutes } from './routes/siteRoutes.mjs';
import { servePage } from './routes/pageRoutes.mjs';
import { securityHeaders, verifyOrigin, requireAdmin } from './middlewares/security.mjs';
import { json } from './utils/http.mjs';

const routes = {...authRoutes, ...siteRoutes};
const server = http.createServer({requestTimeout: 60000, headersTimeout: 15000, maxHeaderSize: 16384}, async (req,res) => {
  try {
    securityHeaders(res);
    const path = new URL(req.url,'http://localhost').pathname;
    if (await servePage(req,res,path)) return;
    if (!verifyOrigin(req,res)) return;
    if (path.startsWith('/api/admin/') && !requireAdmin(req,res)) return;
    const key = `${req.method} ${path}`;
    const handler = Object.hasOwn(routes,key) ? routes[key] : null;
    if (handler) return await handler(req,res);
    json(res,404,{error:'Não encontrado.'});
  } catch (e) {
    if (!e.status || e.status >= 500) console.error('Falha interna ao processar requisição.');
    if (!res.headersSent) json(res,e.status || 500,{error:e.status ? e.message : 'Erro interno.'});
    else res.end();
  }
});
server.listen(port, () => console.log(`Hurricanes: http://localhost:${port}`));
