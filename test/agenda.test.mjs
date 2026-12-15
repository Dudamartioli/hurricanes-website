import test from 'node:test';
import assert from 'node:assert/strict';
import {validEvents,valid} from '../backend/utils/validation.mjs';
import {initial} from '../backend/data/initial.mjs';
import {calendarDays,initialAgendaDate,sortedEvents,formatEventDate} from '../frontend/scripts/agenda.js';
const event={id:'futsal',date:'2027-11-20',title:'Campeonato de futsal',description:'Informações do campeonato',location:'Ginásio',time:'14:00',category:'esporte',url:''};
test('agenda valida datas, limites, categorias, links e identificadores',()=>{assert.ok(validEvents([event]));assert.ok(valid({...initial,content:{...initial.content,events:[event]}}));for(const change of [{date:'2024-12-31'},{date:'2029-01-01'},{date:'2027-02-29'},{date:'2027-11-31'},{time:'24:00'},{title:''},{category:'x'},{url:'javascript:alert(1)'}])assert.equal(validEvents([{...event,...change}]),false);assert.ok(validEvents([{...event,date:'2028-02-29',time:''}]));assert.equal(validEvents([event,event]),false)});
test('calendário respeita anos, meses e ano bissexto',()=>{assert.equal(calendarDays(2028,2).filter(Boolean).length,29);assert.equal(calendarDays(2027,2).filter(Boolean).length,28);assert.equal(calendarDays(2027,11)[0],null);assert.equal(calendarDays(2027,11)[1],'2027-11-01');assert.equal(initialAgendaDate(new Date(2024,5,1)),'2025-01-01');assert.equal(initialAgendaDate(new Date(2029,5,1)),'2028-12-31');assert.equal(formatEventDate(event.date),'20/11/2027');assert.deepEqual(sortedEvents([event,{...event,id:'early',time:'10:00'}]).map(x=>x.id),['early','futsal'])});
