import { externalizeGallery, cloud } from './galleryMedia.mjs';
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { data } from '../config/env.mjs';
import { initial, defaultSponsors, defaultSocial, defaultShare } from '../data/initial.mjs';

if(!cloud)await mkdir(data, { recursive: true, mode: 0o700 });
const dbfile = resolve(data, 'site.json');
let db;
if(cloud){
  await cloud.checkBucket();
  db=await cloud.readState();
  if(!db)throw new Error('Nenhum estado na nuvem. Execute npm run migrate:supabase antes de iniciar.');
} else try {
  db = JSON.parse(await readFile(dbfile, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  db = { published: structuredClone(initial), draft: structuredClone(initial) };
  await writeFile(dbfile, JSON.stringify(db), { mode: 0o600 });
}
// Preserve existing buttons in old saved drafts and published pages.
for (const state of [db.draft, db.published]) {
  state.content.gallery ??= [];
  state.content.events ??= [];
  state.content.showNextEvent ??= true;
  state.content.share ??= structuredClone(defaultShare);
  state.content.social ??= structuredClone(defaultSocial);
  for (const photo of state.content.gallery) {
    photo.year ??= '';
    photo.day ??= '';
  }
  state.content.sponsors ??= structuredClone(defaultSponsors);
  state.textures ??= [];
  for (const section of state.content.sections) {
    if (!Array.isArray(section.buttons)) {
      section.buttons = section.button || section.url
        ? [{ text: section.button || '', url: section.url || '' }]
        : [];
    }
    delete section.button;
    delete section.url;
  }
}
// Migrate old inline images before replacing the original JSON. The backup
// is created outside the public frontend; the original remains intact on failure.
if (!cloud && [db.draft,db.published].some(s=>s.content.gallery.some(p=>p.image.startsWith('data:')))) {
  const original = await readFile(dbfile);
  await writeFile(dbfile+'.pre-gallery-migration.bak',original,{mode:0o600,flag:'wx'}).catch(e=>{if(e.code!=='EEXIST')throw e;});
  for(const state of [db.draft,db.published]) await externalizeGallery(state);
  await writeFile(dbfile+'.tmp',JSON.stringify(db),{mode:0o600});
  await rename(dbfile+'.tmp',dbfile);
}
async function persist(next){
  if(cloud) return cloud.writeState(next);
  await writeFile(dbfile + '.tmp', JSON.stringify(next), { mode: 0o600 });
  await rename(dbfile + '.tmp', dbfile);
}
let queue = Promise.resolve();
export const getDraft = () => db.draft;
export const getPublished = () => db.published;

export function saveDraft(draft, publish = false) {
  const job = queue.then(async () => {
    // Custom entries can be removed from the draft. Theme references are validated
    // before saving; original patterns live in CSS, not in the custom library.
    if ((db.draft.textures ?? []).some(old => old.image && (draft.textures ?? []).some(t => t.id === old.id && !t.image))) {
      throw Object.assign(new Error('Substitua a imagem ou exclua a textura personalizada inteira.'), {status:409});
    }
    await externalizeGallery(draft);
    const next = { draft, published: publish ? structuredClone(draft) : db.published };
    await persist(next);
    db = next;
  });
  queue = job.catch(() => {});
  return job;
}

// Restore the published state while retaining newly saved library entries.
export function discardDraft() {
  const job = queue.then(async () => {
    const draft = structuredClone(db.published);
    const known = new Set(draft.textures.map(t => t.id));
    for (const texture of db.draft.textures) {
      if (!known.has(texture.id)) draft.textures.push(structuredClone(texture));
    }
    const next = { draft, published: db.published };
    await persist(next);
    db = next;
    return structuredClone(draft);
  });
  queue = job.catch(() => {});
  return job;
}
