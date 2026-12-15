export function json(res, status, body) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}

export async function body(req) {
  let total = 0;
  const parts = [];
  for await (const part of req) {
    total += part.length;
    if (total > 40_000_000) throw Object.assign(new Error('Arquivo ou conteúdo muito grande.'), {status:413});
    parts.push(part);
  }
  try { return JSON.parse(Buffer.concat(parts)); }
  catch { throw Object.assign(new Error('JSON inválido.'), {status:400}); }
}
