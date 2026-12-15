// Civil dates and times of the turma are in Campo Mourão, Paraná.
export const eventZone='America/Sao_Paulo';
export function localEventClock(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:eventZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 return {date:`${parts.year}-${parts.month}-${parts.day}`,time:`${parts.hour}:${parts.minute}`};
}
export function nextEvent(events,now=new Date()){
 const {date,time}=localEventClock(now);
 return [...events].filter(e=>e.date>date||(e.date===date&&(!e.time||e.time>=time))).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'23:59').localeCompare(b.time||'23:59')||a.title.localeCompare(b.title,'pt-BR'))[0]??null;
}
function dates(event){
 const start=event.date.replaceAll('-','');
 if(!event.time){const end=new Date(event.date+'T00:00:00Z');end.setUTCDate(end.getUTCDate()+1);return {start,end:end.toISOString().slice(0,10).replaceAll('-',''),allDay:true};}
 // Brazil uses UTC-03 throughout the supported period under current rules.
 const d=new Date(`${event.date}T${event.time}:00-03:00`);
 const compact=x=>x.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 return {start:compact(d),end:compact(new Date(d.getTime()+3600000)),allDay:false};
}
function details(e){return [e.description,e.url].filter(Boolean).join('\n\n');}
export function googleCalendarUrl(e){const d=dates(e);return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:e.title,dates:`${d.start}/${d.end}`,details:details(e),location:e.location||'',ctz:eventZone});}
export function outlookCalendarUrl(e){const d=dates(e);const iso=s=>d.allDay?`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}`:`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}T${s.slice(9,11)}:${s.slice(11,13)}:${s.slice(13,15)}Z`;return 'https://outlook.live.com/calendar/0/deeplink/compose?'+new URLSearchParams({path:'/calendar/action/compose',rru:'addevent',subject:e.title,startdt:iso(d.start),enddt:iso(d.end),allday:String(d.allDay),body:details(e),location:e.location||''});}
const escapeIcs=s=>String(s??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function fold(line){let output='',length=0;const enc=new TextEncoder();for(const char of line){const n=enc.encode(char).length;if(length+n>75){output+='\r\n ';length=1;}output+=char;length+=n;}return output;}
export function calendarFile(e,now=new Date()){
 const d=dates(e),kind=d.allDay?';VALUE=DATE':'';
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hurricanes//Agenda da turma//PT-BR','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${encodeURIComponent(e.id)}@hurricanes.local`,`DTSTAMP:${stamp}`,`DTSTART${kind}:${d.start}`,`DTEND${kind}:${d.end}`,`SUMMARY:${escapeIcs(e.title)}`,`DESCRIPTION:${escapeIcs(details(e))}`,`LOCATION:${escapeIcs(e.location)}`,'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Lembrete do evento Hurricanes','END:VALARM','END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
export function calendarActions(event){
 const host=document.createElement('details');host.className='event-reminder';
 const summary=document.createElement('summary');summary.className='site-button';summary.textContent='Quero ser lembrado';host.append(summary);
 const links=document.createElement('div');links.className='event-calendar-links';
 for(const [name,url] of [['Google Agenda',googleCalendarUrl(event)],['Outlook',outlookCalendarUrl(event)]]){const a=document.createElement('a');a.className='site-button';a.textContent=name+' ↗';a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}
 const download=document.createElement('button');download.type='button';download.className='site-button';download.textContent='Calendário do iPhone / Outros (.ics)';download.onclick=()=>{const url=URL.createObjectURL(new Blob([calendarFile(event)],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='hurricanes-evento.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};links.append(download);host.append(links);
 const note=document.createElement('p');note.className='event-calendar-note';note.textContent='Salve o evento no seu calendário e configure o lembrete. Alterações posteriores não são sincronizadas.'+(event.time?' Duração estimada: 1 hora (ajustável).':' Evento sem horário: dia inteiro.');host.append(note);return host;
}
