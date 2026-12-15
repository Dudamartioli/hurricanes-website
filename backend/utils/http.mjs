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
