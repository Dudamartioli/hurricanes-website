// Node Function for Vercel; Render continues using backend/server.mjs.
export default async function handler(req,res){
 const url=new URL(req.url,'http://localhost');
 const queryPath=req.query?.__hur_path;
 const rewritten=url.searchParams.get('__hur_path')||(typeof queryPath==='string'?queryPath:null);
 const path=['/api/handler','/api/handler.mjs'].includes(url.pathname)?(rewritten||url.pathname):url.pathname;
 try {
  const {handleRequest}=await import('../backend/app.mjs');
  return await handleRequest(req,res,path);
 }catch{
  console.error('Não foi possível inicializar a aplicação. Confira as variáveis de ambiente.');
  if(!res.headersSent)res.writeHead(503,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify({error:'Serviço temporariamente indisponível.'}));
 }
}
