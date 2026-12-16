import {serverless} from '../config/env.mjs';
import {uploadAsset} from '../services/assets.mjs';
import {storeGalleryImage} from '../services/galleryMedia.mjs';
import { getPublished, getDraft, saveDraft, discardDraft } from '../services/storage.mjs';
import { valid } from '../utils/validation.mjs';
import { json, body } from '../utils/http.mjs';

export function publicSite(req,res) {
  const {content,themes,activeTheme,textures=[]} = getPublished();
  const active=themes.find(t=>t.id===activeTheme);
  json(res,200,{content,themes:themes.filter(t => t.id === activeTheme),activeTheme,textures:textures.filter(t=>t.id===active?.effect)});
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

export async function discardSite(req,res) {
  json(res,200,await discardDraft());
}

export async function uploadGallery(req,res){const payload=await body(req,1_500_000);json(res,201,{image:await storeGalleryImage(payload?.image)});}

export async function uploadSiteAsset(req,res){if(!serverless)return json(res,404,{error:"Não encontrado."});const payload=await body(req,1_500_000);json(res,201,{image:await uploadAsset(payload?.image)});}
