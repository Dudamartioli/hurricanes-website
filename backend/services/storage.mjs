import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { data } from '../config/env.mjs';
import { initial } from '../data/initial.mjs';

await mkdir(data, { recursive: true, mode: 0o700 });
const dbfile = resolve(data, 'site.json');
let db;
try {
  db = JSON.parse(await readFile(dbfile, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  db = { published: structuredClone(initial), draft: structuredClone(initial) };
  await writeFile(dbfile, JSON.stringify(db), { mode: 0o600 });
}
// Preserve existing buttons in old saved drafts and published pages.
for (const state of [db.draft, db.published]) {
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
let queue = Promise.resolve();
export const getDraft = () => db.draft;
export const getPublished = () => db.published;

export function saveDraft(draft, publish = false) {
  const job = queue.then(async () => {
    const next = { draft, published: publish ? structuredClone(draft) : db.published };
    await writeFile(dbfile + '.tmp', JSON.stringify(next), { mode: 0o600 });
    await rename(dbfile + '.tmp', dbfile);
    db = next;
  });
  queue = job.catch(() => {});
  return job;
}
