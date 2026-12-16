import {createHash} from 'node:crypto';

const inline = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const assetName = /^[a-f0-9]{64}\.(png|jpeg|webp)$/;
const galleryPath = /^\/media\/gallery\/([a-f0-9]{64}\.(?:png|jpeg|webp))$/;
const failure = message => Object.assign(new Error(message), {status:503});
export function createSupabase(env=process.env, fetcher=fetch) {
  const url = (env.SUPABASE_URL||'').trim().replace(/\/$/,'');
  const key = (env.SUPABASE_SERVICE_ROLE_KEY||'').trim();
  const bucket = env.SUPABASE_BUCKET || 'hurricanes-media';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !/^sb_secret_[A-Za-z0-9_-]+$/.test(key) || !/^[a-z0-9-]+$/.test(bucket)) {
    throw failure('Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (sb_secret_) e SUPABASE_BUCKET no ambiente privado.');
  }
  const known = new Set();
  const assetPath = /^\/media\/assets\/([a-f0-9]{64}\.(?:png|jpeg|webp))$/;
  const table = '/rest/v1/hurricanes_site_state';
  const stateId = env.SUPABASE_STATE_ID || 'site';
  if (!/^[a-z0-9-]{1,64}$/.test(stateId)) throw failure('Identificador de estado inválido.');
  const filter = '?id=eq.'+stateId;
  const objectPath = (folder,name) => {
    if (!['gallery','assets'].includes(folder) || !assetName.test(name)) throw failure('Referência de imagem inválida.');
    return `/storage/v1/object/${bucket}/${folder}/${name}`;
  };
  async function request(path, opts={}, allowed=[]) {
    let response;
    try {
      response = await fetcher(url+path, {...opts,redirect:'error',signal:AbortSignal.timeout(25000),headers:{apikey:key,...opts.headers}});
    } catch { throw failure('Não foi possível conectar ao Supabase.'); }
    if (!response.ok && !allowed.includes(response.status)) {
      throw failure(`Supabase retornou HTTP ${response.status}. Confira as configurações e os limites do projeto.`);
    }
    return response;
  }
  async function put(folder,name,bytes) {
    const path = objectPath(folder,name);
    if (known.has(path)) return;
    await request(path,{method:'POST',headers:{'Content-Type':'image/'+name.split('.').pop(),'x-upsert':'true'},body:bytes});
    known.add(path);
  }
  async function get(folder,name) {
    const path=objectPath(folder,name);
    const r=await request(path.replace('/object/','/object/authenticated/'),{},[404]);
    if(r.status===404)return null;
    const bytes=Buffer.from(await r.arrayBuffer());
    if(createHash('sha256').update(bytes).digest('hex')!==name.split('.')[0])throw failure('Imagem na nuvem não corresponde ao arquivo original.');
    known.add(path);
    return bytes;
  }
  async function encode(value) {
    if(typeof value==='string') {
      const ref=assetPath.exec(value);
      if(ref)return {$hurricanesAsset:ref[1]};
      const m=inline.exec(value);
      if(!m)return value;
      const bytes=Buffer.from(m[2],'base64');
      const name=createHash('sha256').update(bytes).digest('hex')+'.'+m[1];
      await put('assets',name,bytes);
      return {$hurricanesAsset:name};
    }
    if(Array.isArray(value)){const result=[];for(const item of value)result.push(await encode(item));return result;}
    if(value && typeof value==='object'){const result=[];for(const [k,v] of Object.entries(value))result.push([k,await encode(v)]);return Object.fromEntries(result);}
    return value;
  }
  async function decode(value, cache, references=false) {
    if(value && typeof value==='object' && Object.hasOwn(value,'$hurricanesAsset')) {
      const name=value.$hurricanesAsset;
      if(!assetName.test(name))throw failure('Referência de imagem inválida no banco.');
      if(references)return '/media/assets/'+name;
      if(!cache.has(name)) {
        const bytes=await get('assets',name);
        if(!bytes)throw failure('Uma imagem do site não está disponível na nuvem.');
        cache.set(name,`data:image/${name.split('.').pop()};base64,${bytes.toString('base64')}`);
      }
      return cache.get(name);
    }
    if(Array.isArray(value)){const result=[];for(const item of value)result.push(await decode(item,cache,references));return result;}
    if(value && typeof value==='object'){const result=[];for(const [k,v] of Object.entries(value))result.push([k,await decode(v,cache,references)]);return Object.fromEntries(result);}
    return value;
  }
  async function existsGallery(name) {
    if(known.has(objectPath('gallery',name)))return true;
    return (await get('gallery',name))!==null;
  }
  async function readSnapshot(references=false) {
    const rows=await (await request(table+filter+'&select=state,updated_at')).json();
    if(!Array.isArray(rows)||rows.length>1)throw failure('Resposta inesperada do banco.');
    if(!rows.length)return null;
    const db=await decode(rows[0].state,new Map(),references);
    if(!db?.draft?.content||!db?.published?.content)throw failure('Estado da nuvem inválido.');
    // These references originate from the persisted state, not from the client.
    for(const state of [db.draft,db.published])for(const photo of state.content.gallery??[]){const match=galleryPath.exec(photo.image);if(match)known.add(objectPath('gallery',match[1]));}
    return {db,version:rows[0].updated_at};
  }
  async function readState(){return (await readSnapshot())?.db ?? null;}
  async function writeState(db,insert=false,expectedVersion) {
    const state=await encode(db);
    const row={state,updated_at:new Date().toISOString()};
    const condition=expectedVersion===undefined?'':'&updated_at=eq.'+encodeURIComponent(expectedVersion);
    const r=await request(insert?table:table+filter+condition,{method:insert?'POST':'PATCH',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(insert?{id:stateId,...row}:row)},insert?[409]:[]);
    if(r.status===409)throw failure('Já existe um site na nuvem. Migração cancelada para evitar sobrescrita.');
    const rows=await r.json();if(Array.isArray(rows)&&rows.length===0&&expectedVersion!==undefined)throw Object.assign(new Error('O site foi alterado em outra sessão. Reabra o painel antes de salvar.'),{status:409});
    if(!Array.isArray(rows)||rows.length!==1)throw failure('O banco não confirmou o salvamento.');
  }
  async function checkBucket(){
    const info=await (await request(`/storage/v1/bucket/${bucket}`)).json();
    if(info.public!==false)throw failure('O bucket de mídia precisa ser privado. Confira o Storage.');
  }
  return {checkBucket,readState,readSnapshot,writeState,putAsset:(name,bytes)=>put('assets',name,bytes),getAsset:name=>get('assets',name),request,putGallery:(name,bytes)=>put('gallery',name,bytes),getGallery:name=>get('gallery',name),existsGallery};
}
