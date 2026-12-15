import {calendarActions} from './eventCalendar.js';
// Calendar is independent of annual visual themes. Dates are local civil dates.
export const eventCategories={evento:'Evento',esporte:'Esporte',gincana:'Gincana',academico:'Acadêmico',outro:'Outros'};
export const agendaYears=[2025,2026,2027,2028];
const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const pad=n=>String(n).padStart(2,'0');
export const dateKey=(year,month,day)=>`${year}-${pad(month)}-${pad(day)}`;
export function initialAgendaDate(now=new Date()){if(now.getFullYear()<2025)return '2025-01-01';if(now.getFullYear()>2028)return '2028-12-31';return dateKey(now.getFullYear(),now.getMonth()+1,now.getDate())}
export const sortedEvents=events=>[...events].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time)||a.title.localeCompare(b.title,'pt-BR'));
export const formatEventDate=date=>date.split('-').reverse().join('/');
export function calendarDays(year,month){const offset=new Date(Date.UTC(year,month-1,1)).getUTCDay(),total=new Date(Date.UTC(year,month,0)).getUTCDate();return [...Array(offset).fill(null),...Array.from({length:total},(_,i)=>dateKey(year,month,i+1))]}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
function button(text,fn,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=fn;return b}
export function renderAgenda(events,{date=initialAgendaDate(),onDate,onEvent}={}){
 const section=el('section','agenda-section');
 section.append(el('h2','','Agenda da turma'),el('p','agenda-intro','Confira os eventos, campeonatos e momentos da Hurricanes de 2025 a 2028.'));
 const layout=el('div','agenda-layout'),calendar=el('div','agenda-calendar'),details=el('div','agenda-details');layout.append(calendar,details);section.append(layout);
 let year=Number(date.slice(0,4)),month=Number(date.slice(5,7)),selected='';
 const controls=el('div','agenda-navigation');const previous=button('‹',()=>shift(-1),'agenda-arrow'),next=button('›',()=>shift(1),'agenda-arrow');previous.setAttribute('aria-label','Mês anterior');next.setAttribute('aria-label','Próximo mês');
 const monthSelect=el('select','agenda-select'),yearSelect=el('select','agenda-select');monthSelect.setAttribute('aria-label','Mês');yearSelect.setAttribute('aria-label','Ano');for(let i=0;i<12;i++){const opt=el('option','',months[i]);opt.value=String(i+1);monthSelect.append(opt)}for(const y of agendaYears){const opt=el('option','',String(y));opt.value=String(y);yearSelect.append(opt)}
 controls.append(previous,monthSelect,yearSelect,next);calendar.append(controls);const weekdays=el('div','agenda-weekdays');for(const name of ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'])weekdays.append(el('span','',name));calendar.append(weekdays);const grid=el('div','agenda-days');calendar.append(grid);const legend=el('p','agenda-legend','● Dia com evento');calendar.append(legend);
 function shift(delta){const index=(year-2025)*12+month-1+delta;if(index<0||index>=48)return;year=2025+Math.floor(index/12);month=index%12+1;selected='';render()}
 monthSelect.onchange=()=>{month=Number(monthSelect.value);selected='';render()};yearSelect.onchange=()=>{year=Number(yearSelect.value);selected='';render()};
 function render(){monthSelect.value=String(month);yearSelect.value=String(year);previous.disabled=year===2025&&month===1;next.disabled=year===2028&&month===12;const prefix=`${year}-${pad(month)}`;const monthly=sortedEvents(events.filter(e=>e.date.startsWith(prefix+'-')));grid.replaceChildren();for(const key of calendarDays(year,month)){if(!key){grid.append(el('span','agenda-blank'));continue}const count=monthly.filter(e=>e.date===key).length;const day=button(String(Number(key.slice(-2))),()=>{selected=key;render();grid.querySelector(`[data-date="${key}"]`)?.focus();onDate?.(key)},'agenda-day'+(count?' has-event':'')+(selected===key?' is-selected':''));day.dataset.date=key;day.setAttribute('aria-pressed',String(selected===key));day.setAttribute('aria-label',`${formatEventDate(key)} — ${count} evento(s)`);if(count)day.append(el('span','agenda-dot'));grid.append(day)}
 details.replaceChildren(el('h3','',selected?`Eventos de ${formatEventDate(selected)}`:`Eventos de ${months[month-1]} de ${year}`));if(selected)details.append(button('Ver todos os eventos do mês',()=>{selected='';render()},'agenda-all'));
 const visible=selected?monthly.filter(e=>e.date===selected):monthly;if(!visible.length)details.append(el('p','agenda-empty','Nenhum evento cadastrado para este período.'));for(const e of visible){const item=el('article','agenda-event');item.append(el('p','agenda-event-meta',`${formatEventDate(e.date)}${e.time?' · '+e.time:''} · ${eventCategories[e.category]||'Evento'}`),el('h4','',e.title));if(e.location)item.append(el('p','agenda-event-location','Local: '+e.location));if(e.description)item.append(el('p','agenda-event-description',e.description));if(e.url){try{const u=new URL(e.url);if(u.protocol==='https:'){const a=el('a','site-button','Mais informações ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';item.append(a)}}catch{}}if(onEvent)item.append(button('Alterar evento',()=>onEvent(e),'agenda-all'));else item.append(calendarActions(e));details.append(item)}
 }
 render();return section;
}
