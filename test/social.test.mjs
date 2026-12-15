import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../backend/data/initial.mjs';
import {valid} from '../backend/utils/validation.mjs';
import {footerLinks} from '../frontend/scripts/shared.js';
test('redes sociais: links, visibilidade e compatibilidade',()=>{
 const d=structuredClone(initial),c=d.content;
 c.instagram='https://www.instagram.com/example/';
 Object.assign(c.social,{youtube:true,whatsapp:true,youtubeUrl:'https://www.youtube.com/@example',whatsappUrl:'https://wa.me/5500000000000'});
 assert.ok(valid(d)); assert.deepEqual(footerLinks(c).map(x=>x[0]),['instagram','whatsapp','youtube']);
 c.social.instagram=false; assert.deepEqual(footerLinks(c).map(x=>x[0]),['whatsapp','youtube']);
 c.social.whatsappUrl=''; assert.deepEqual(footerLinks(c).map(x=>x[0]),['youtube']);
 for(const [key,value] of [['youtubeUrl','https://example.com'],['whatsappUrl','javascript:alert(1)'],['youtube','true']]){const bad=structuredClone(d);bad.content.social[key]=value;assert.equal(valid(bad),false)}
 delete c.social;assert.ok(valid(d));assert.deepEqual(footerLinks(c).map(x=>x[0]),['instagram']);
});
