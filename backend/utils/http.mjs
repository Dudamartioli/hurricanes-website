export function json(res, status, body) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}

export async function body(req, limit=40_000_000) {
  const length = req.headers['content-length'];
  if (length !== undefined && Number(length) > limit) {
    req.resume();
    throw Object.assign(new Error('Arquivo ou conteúdo muito grande.'), {status:413});
  }
  // The serverless Node runtime may already have parsed the body.
  try {
    if (req.body !== undefined) {
      const raw=Buffer.isBuffer(req.body)?req.body:Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body));
      if(raw.length>limit)throw Object.assign(new Error('Arquivo ou conteúdo muito grande.'),{status:413});
      return JSON.parse(raw.toString('utf8'));
    }
  }catch(e){if(e.status)throw e;throw Object.assign(new Error('JSON inválido.'),{status:400});}
  let total = 0;
  const parts = [];
  for await (const part of req) {
    total += part.length;
    if (total > limit) throw Object.assign(new Error('Arquivo ou conteúdo muito grande.'), {status:413});
    parts.push(part);
  }
  try { return JSON.parse(Buffer.concat(parts)); }
  catch { throw Object.assign(new Error('JSON inválido.'), {status:400}); }
}
