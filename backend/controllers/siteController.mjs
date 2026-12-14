import { getPublished, getDraft, saveDraft } from '../services/storage.mjs';
import { valid } from '../utils/validation.mjs';
import { json, body } from '../utils/http.mjs';

export function publicSite(req,res) {
  const {content,themes,activeTheme} = getPublished();
  json(res,200,{content,themes:themes.filter(t => t.id === activeTheme),activeTheme});
}
export function draftSite(req,res) {
  json(res,200,getDraft());
}
async function update(req,res,publish) {
  const d = await body(req);
  if (!valid(d)) return json(res,400,{error:'Confira os campos, cores, links HTTPS e imagens.'});
  await saveDraft(d,publish);
  json(res,200,{ok:true});
}
export const saveSite = (req,res) => update(req,res,false);
export const publishSite = (req,res) => update(req,res,true);
