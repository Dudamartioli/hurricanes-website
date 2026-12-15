import test from 'node:test';
import assert from 'node:assert/strict';
import {filterGallery,galleryYears,galleryDays} from '../frontend/scripts/shared.js';
test('filtros combinados, ordenação dos dias e fotos antigas',()=>{
 const photos=[{year:'2026',day:'esportiva',caption:'A'},{year:'2025',day:'cultural',caption:'B'},{year:'2025',day:'filantropica',caption:'C'},{year:'2025',day:'recreativa',caption:'D'},{year:'2025',day:'esportiva',caption:'E'},{year:'2025',day:'esportiva',caption:'F'},{caption:'Antiga'},{year:'2028',day:'cultural',caption:'G'}];
 assert.deepEqual(galleryYears,['2025','2026','2027','2028']);
 assert.deepEqual(galleryDays.map(([key])=>key),['filantropica','recreativa','esportiva','cultural']);
 const names=xs=>xs.map(p=>p.caption);
 assert.deepEqual(names(filterGallery(photos)),['C','D','E','F','B','A','G','Antiga']);
 assert.deepEqual(names(filterGallery(photos,'2025')),['C','D','E','F','B']);
 assert.deepEqual(names(filterGallery(photos,'2025','esportiva')),['E','F']);
 assert.deepEqual(names(filterGallery(photos,'','cultural')),['B','G']);
 assert.deepEqual(filterGallery(photos,'2027'),[]);
 assert.equal(photos[0].caption,'A');
});
