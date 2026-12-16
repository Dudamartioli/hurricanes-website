import { authRoutes } from './routes/authRoutes.mjs';
import { siteRoutes } from './routes/siteRoutes.mjs';
import { servePage } from './routes/pageRoutes.mjs';
import { withState } from './services/storage.mjs';
import { securityHeaders, verifyOrigin, requireAdmin } from './middlewares/security.mjs';
import { json } from './utils/http.mjs';

const routes = {...authRoutes, ...siteRoutes};
export async function handleRequest(req,res,routePath) {
  try {
    securityHeaders(res);
    const path = routePath ?? new URL(req.url,'http://localhost').pathname;
    // Reject unauthorized writes before accessing stored data.
    if (!verifyOrigin(req,res)) return;
    if (path.startsWith('/api/admin/') && !await requireAdmin(req,res)) return;
    const dispatch = async () => {
    if (await servePage(req,res,path)) return;
    const key = `${req.method} ${path}`;
    const handler = Object.hasOwn(routes,key) ? routes[key] : null;
    if (handler) return await handler(req,res);
    json(res,404,{error:'Não encontrado.'});
    };
    if (path === '/' || path === '/share-image' || path === '/api/site' || ['/api/admin/draft','/api/admin/save','/api/admin/publish','/api/admin/discard'].includes(path) || path.startsWith('/media/')) return await withState(dispatch);
    return await dispatch();
  } catch (e) {
    if (!e.status || e.status >= 500) console.error('Falha interna ao processar requisição.');
    if (!res.headersSent) json(res,e.status || 500,{error:e.status ? e.message : 'Erro interno.'});
    else res.end();
  }
}
