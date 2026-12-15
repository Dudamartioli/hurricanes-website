import {renderAgenda,formatEventDate} from './agenda.js';
import {nextEvent,calendarActions} from './eventCalendar.js';
const icons={users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H7a2.5 2.5 0 1 1 2.5-2.5ZM12 8h5a2.5 2.5 0 1 0-2.5-2.5Z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>'};
export const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
function icon(name){const n=el('span','section-icon');n.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.star}</svg>`;return n}
function safeLink(url){try{return new URL(url).protocol==='https:'}catch{return false}}
function socialButton(label,url,kind){const a=el('a','site-button social-button '+kind);a.href=url;a.target='_blank';a.rel='noopener noreferrer';const glyph=el('span','social-icon');glyph.innerHTML=kind==='youtube'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/></svg>':kind==='instagram'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.7a9 9 0 0 1-13 8l-5 1 1.1-4.7A9 9 0 1 1 21 11.7Z"/><path d="M8 8c-.9.8.4 3.6 2.4 5.5s4.7 3 5.6 2l.9-1-2.5-1.6-1 1c-1.8-.8-3-2-3.7-3.7l.8-1-1.5-2.3Z"/></svg>';a.append(glyph,el('span','',label),el('span','social-arrow','↗'));return a}
export function footerLinks(c){
 const s=c.social??{instagram:true};
 return [['instagram','Instagram da turma',c.instagram],['whatsapp','WhatsApp da turma',s.whatsappUrl],['youtube','Canal no YouTube',s.youtubeUrl]].filter(([key,,url])=>s[key]===true&&safeLink(url));
}
function sponsorSection(config){if(!config?.visible)return null;const block=el('section','section sponsors-section');const top=el('div','sponsors-intro');top.append(icon('star'),el('h2','',config.title),el('p','section-body',config.message));if(config.buttonText?.trim()&&safeLink(config.whatsapp))top.append(socialButton(config.buttonText,config.whatsapp,'whatsapp'));block.append(top);if(config.items?.length){const logos=el('div','sponsor-logos');for(const p of config.items){if(!p.image)continue;const tile=el('figure','sponsor-logo');const img=el('img');img.src=p.image;img.alt=p.name?.trim()?'Logo de '+p.name:'Logo de patrocinador';img.loading='lazy';tile.append(img);logos.append(tile)}if(logos.children.length)block.append(logos)}return block}
function mark(){const n=el('span','brand-mark');n.innerHTML='<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 37c5-19 33-28 48-13 11 11 6 26-7 31-10 4-20-2-20-11 0-6 5-10 11-9M71 43C66 62 38 71 23 56 12 45 17 30 30 25c10-4 20 2 20 11 0 6-5 10-11 9"/><path d="m16 16 48 48M64 16 16 64" opacity=".18"/></g><circle cx="40" cy="40" r="3" fill="currentColor"/></svg>';return n}
// The gallery is historical content, independent of the currently active theme.
export const galleryYears=['2025','2026','2027','2028'];
export const galleryDays=[['filantropica','Filantrópica'],['recreativa','Recreativa'],['esportiva','Esportiva'],['cultural','Cultural']];
export const galleryCategory=day=>galleryDays.some(([key])=>key===day)?day:'outros';
export const galleryDayName=day=>galleryDays.find(([key])=>key===day)?.[1]||'Outros momentos';
export function filterGallery(photos,year='',day=''){
  const rank=(list,value)=>{const i=list.indexOf(value);return i<0?list.length:i};
  return photos.filter(p=>(!year||p.year===year)&&(!day||galleryCategory(p.day)===day)).sort((a,b)=>rank(galleryYears,a.year)-rank(galleryYears,b.year)||rank(galleryDays.map(([key])=>key),a.day)-rank(galleryDays.map(([key])=>key),b.day));
}
// Keep the visible year filters in sync with the photos in the current version.
export const availableGalleryYears=photos=>galleryYears.filter(y=>photos.some(p=>p.year===y));
export function galleryFraming(photo){
  const bounded=(v,min,max,fallback)=>Number.isInteger(v)?Math.max(min,Math.min(max,v)):fallback;
  return {zoom:bounded(photo.zoom,100,300,100),x:bounded(photo.x,0,100,50),y:bounded(photo.y,0,100,50)};
}
export function applyPhotoFraming(image,photo){
  const {zoom,x,y}=galleryFraming(photo);
  image.style.setProperty('--gallery-zoom',String(zoom/100));
  image.style.setProperty('--gallery-x',`${x}%`);
  image.style.setProperty('--gallery-y',`${y}%`);
}
// Same photo component and crop in the public gallery and admin editor.
export function galleryPhotoFrame(photo){
  const frame=el('div','gallery-photo-frame'),image=el('img');
  image.src=photo.image;image.alt=photo.caption||'Foto da turma';image.loading='lazy';image.decoding='async';
  applyPhotoFraming(image,photo);frame.append(image);return frame;
}
export function galleryPhotoWidth(viewport,count){
  const width=Math.max(0,Math.min(viewport,1020)-(viewport<=780?40:72));
  const gap=viewport<=500?10:14;
  const columns=viewport<=500?2:Math.max(1,Math.min(count,Math.floor((width+gap)/(200+gap))));
  return Math.max(0,(width-gap*(columns-1))/columns-2);
}
function photoGallery(photos){
  const g=el('section','photo-gallery');g.append(el('h2','','Nossas memórias'),el('p','gallery-description','Reviva a gincana e outros momentos especiais da nossa turma, de todos os anos.'));
  const filters=el('div','gallery-filters'),years=el('div','gallery-filter-row'),days=el('div','gallery-filter-row');
  const grid=el('div','photo-grid'),count=el('p','gallery-count');count.setAttribute('aria-live','polite');
  let year='',day='',limit=24;
  const more=el('button','gallery-filter-button gallery-load-more','Carregar mais fotos');more.type='button';more.onclick=()=>{limit+=24;renderPhotos();};
  function filterGroup(host,label,options,selected,onSelect){
    host.replaceChildren(el('span','gallery-filter-label',label));const buttons=el('div','gallery-filter-buttons');buttons.setAttribute('role','group');buttons.setAttribute('aria-label',label);
    for(const [value,name] of options){const b=el('button','gallery-filter-button',name);b.type='button';b.setAttribute('aria-pressed',String(value===selected));b.onclick=()=>{onSelect(value);limit=24;render();[...host.querySelectorAll('button')].find(x=>x.textContent===name)?.focus()};buttons.append(b)}host.append(buttons);
  }
  function render(){
    const availableYears=availableGalleryYears(photos);years.hidden=!availableYears.length;
    if(availableYears.length)filterGroup(years,'Ano',[['','Todos os anos'],...availableYears.map(y=>[y,y])],year,v=>year=v);
    filterGroup(days,'Categoria',[['','Todos os momentos'],...galleryDays.map(([key,name],i)=>[key,`${i+1} · ${name}`]),['outros','Outros momentos']],day,v=>day=v);
    renderPhotos();
  }
  function renderPhotos(){
    const visible=filterGallery(photos,year,day);grid.replaceChildren();more.hidden=visible.length<=limit;count.textContent=visible.length===1?'1 foto':`${Math.min(limit,visible.length)} de ${visible.length} fotos`;
    if(!visible.length){grid.append(el('p','gallery-empty','Ainda não há fotos para esta seleção.'));return}
    for(const photo of visible.slice(0,limit)){const f=el('figure','photo-card');f.append(galleryPhotoFrame(photo));const info=el('figcaption','photo-info');info.append(el('span','photo-category',`${photo.year||'Ano não definido'} · ${galleryDayName(photo.day)}`));if(photo.caption)info.append(el('span','photo-caption',photo.caption));f.append(info);grid.append(f)}
  }
  filters.append(years,days);g.append(filters,count,grid,more);render();return g;
}
function nextEventCard(event){
 const block=el('section','section next-event');
 block.append(el('p','next-event-label','PRÓXIMO EVENTO'));
 const row=el('div','next-event-row'),date=el('div','next-event-date');
 date.append(el('strong','',event.date.slice(-2)),el('span','',new Intl.DateTimeFormat('pt-BR',{month:'short',timeZone:'UTC'}).format(new Date(event.date+'T00:00:00Z')).replace('.','').toUpperCase()));
 const info=el('div','next-event-info');info.append(el('h2','',event.title),el('p','',formatEventDate(event.date)+(event.time?' · '+event.time:'')));if(event.location)info.append(el('p','','Local: '+event.location));row.append(date,info);block.append(row);if(event.description)block.append(el('p','section-body',event.description));
 block.append(calendarActions(event));const a=el('a','site-button','Ver agenda completa ↓');a.href='#agenda';block.append(a);return block;
}
export function renderSite(root,d){const t=d.themes.find(x=>x.id===d.activeTheme)||d.themes[0],c=d.content;root.replaceChildren();const texture=d.textures?.find(x=>x.id===t.effect&&x.image);root.dataset.effect=texture?'custom':(['web','air','none'].includes(t.effect)?t.effect:'none');root.style.setProperty('--texture-image',texture?`url("${texture.image}")`:'none');root.style.setProperty('--texture-size',texture?`${texture.size}px`:'240px');root.style.setProperty('--texture-opacity',texture?texture.opacity/100:0);root.dataset.font=t.font;root.style.setProperty('--accent',t.primary);root.style.setProperty('--base',t.background);root.style.setProperty('--ink',t.text);root.style.setProperty('--glow',t.glow/100);root.style.setProperty('--glass',t.opacity/100);root.style.setProperty('--photo',t.image?`url("${t.image}")`:'none');const bg=el('div','atmosphere');bg.setAttribute('aria-hidden','true');root.append(bg);const main=el('main','page');const nav=el('header','site-nav');nav.append(el('span','nav-brand','H / HURRICANES'),el('span','nav-year',t.year+' EDITION'));main.append(nav);const hero=el('section','hero');const logo=t.logo?el('img','brand-logo'):mark();if(t.logo){logo.src=t.logo;logo.alt='Logo da turma'}hero.append(logo,el('p','eyebrow',t.label),el('h1','hero-title',c.title),el('p','hero-sub',c.subtitle),el('p','hero-intro',c.intro),el('p','campus',c.campus));if(safeLink(c.instagram))hero.append(socialButton('Siga a turma no Instagram',c.instagram,'instagram'));main.append(hero);const upcoming=c.showNextEvent===false?null:nextEvent(c.events??[]);if(upcoming)main.append(nextEventCard(upcoming));if(c.notice)main.append(el('p','notice',c.notice));const sections=el('div','sections');c.sections.filter(s=>s.visible).forEach((s,i)=>{const article=el('section','section');const top=el('div','section-top');top.append(icon(s.icon),el('span','index',String(i+1).padStart(2,'0')+' /'));article.append(top,el('h2','',s.title),el('p','section-body',s.body));const buttons=(s.buttons??[{text:s.button,url:s.url}]).filter(b=>b.text?.trim()&&safeLink(b.url));if(buttons.length){const group=el('div','site-buttons');for(const b of buttons){const a=el('a','site-button',b.text);a.href=b.url;a.target='_blank';a.rel='noopener noreferrer';a.append(el('span','','↗'));group.append(a)}article.append(group)}sections.append(article)});main.append(sections);const agenda=renderAgenda(c.events??[]);agenda.id="agenda";main.append(agenda);if(c.gallery?.length)main.append(photoGallery(c.gallery));const sponsors=sponsorSection(c.sponsors);if(sponsors)main.append(sponsors);const foot=el('footer','site-footer');const socials=el('nav','footer-socials');socials.setAttribute('aria-label','Redes sociais da turma');for(const [kind,label,url] of footerLinks(c))socials.append(socialButton(label,url,kind));if(socials.children.length)foot.append(socials);foot.append(el('p','footer-name','HURRICANES'),el('p','','© '+t.year+' • '+c.campus));main.append(foot);root.append(main)}
