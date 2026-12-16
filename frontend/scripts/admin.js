import {renderAgenda, eventCategories, initialAgendaDate, sortedEvents, formatEventDate} from './agenda.js';
import {el,galleryYears,galleryDays,galleryDayName,galleryCategory,filterGallery,galleryPhotoFrame,galleryFraming,applyPhotoFraming,galleryPhotoWidth} from './shared.js';
const $=id=>document.getElementById(id);let d, current=null, savedSnapshot="", assetUploads=false;
async function api(path,body){const r=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw Error(data.error||'Não foi possível continuar.');return data}
function status(msg){$('status').textContent=msg}
// Confirmações importantes usam o mesmo visual do painel; mensagens de status continuam discretas.
function confirmAction(title, description, action='Confirmar', kind='warning'){
 const dialog=$('admin-confirm');
 if(dialog.open)return Promise.resolve(false);
 const previousFocus=document.activeElement;
 $('confirm-title').textContent=title;
 $('confirm-description').textContent=description;
 $('confirm-action').textContent=action;
 $('confirm-icon-path').setAttribute('d',kind==='publish'?'M12 16V3 M7 8l5-5 5 5 M4 14v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6':'M12 3 2.8 19h18.4L12 3Z M12 9v4 M12 16h.01');
 dialog.returnValue='cancel';
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>{
   const accepted=dialog.returnValue==='confirm';
   if(previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
   resolve(accepted);
  },{once:true});
  dialog.showModal();
 });
}
function refresh(){}
function field(parent,label,obj,key,type='text',options=[]){const l=el('label','',label);let i;if(type==='textarea')i=el('textarea');else if(type==='select'){i=el('select');options.forEach(([value,name])=>{const opt=el('option','',name);opt.value=value;i.append(opt)})}else{i=el('input');i.type=type}if(type==='range'){i.min=0;i.max=key==='glow'?100:40}i.value=obj[key]??'';i.addEventListener('input',()=>{obj[key]=type==='range'?Number(i.value):i.value;refresh()});l.append(i);parent.append(l);return i}
function btn(parent,text,fn,cls=''){const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);parent.append(b);return b}
function card(title){const n=el('section','editor-card');n.append(el('h2','',title));$('editor').append(n);return n}
function uploadField(parent,label,max,onLoad){
 const l=el('label','upload-field',label),i=el('input','upload-input');i.type='file';i.accept='image/png,image/jpeg,image/webp';l.append(i,el('span','upload-hint',`PNG, JPG ou WebP • até ${max>=1000000?'1 MB':max/1000+' KB'}`));parent.append(l);
 i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>max||!['image/png','image/jpeg','image/webp'].includes(f.type)){i.value='';return status('Escolha uma imagem válida dentro do limite indicado.')}i.disabled=true;const r=new FileReader();r.onload=async()=>{try{const image=assetUploads?(await api('/api/admin/assets/upload',{image:r.result})).image:r.result;onLoad(image)}catch(e){status(e.message)}finally{i.disabled=false;i.value=''}};r.onerror=()=>{i.disabled=false;status('Não foi possível ler a imagem.')};r.readAsDataURL(f)};return i;
}
// Compress only gallery uploads; other upload fields retain their own limits.
function galleryUploadField(parent,label,onLoad){
 const l=el('label','upload-field',label),input=el('input','upload-input');input.type='file';input.accept='image/png,image/jpeg,image/webp';l.append(input,el('span','upload-hint','PNG, JPG ou WebP • até 20 MB de origem; compressão automática para até 500 KB'));parent.append(l);
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  if(file.size>20_000_000||!['image/png','image/jpeg','image/webp'].includes(file.type)){input.value='';return status('Escolha uma imagem válida de até 20 MB.');}
  input.disabled=true;const header=document.querySelector('.admin-head');const workspace=$('workspace');header.inert=true;workspace.inert=true;
  const objectURL=URL.createObjectURL(file);
  try{
   status('Otimizando e enviando a foto…');const image=new Image();image.src=objectURL;await image.decode();
   const canvas=document.createElement('canvas');let scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));let result;
   for(let pass=0;pass<8;pass++){
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    for(const quality of [.87,.75,.62,.48]){result=canvas.toDataURL('image/webp',quality);if(result.length<=666_600)break;}
    if(result.length<=666_600)break;scale*=.78;
   }
   if(!result||result.length>666_600)throw Error('Não foi possível comprimir a foto. Escolha uma imagem menor.');
   const stored=await api('/api/admin/gallery/upload',{image:result});onLoad(stored.image);
  }catch(e){status(e.message||'Não foi possível enviar a foto.');}finally{URL.revokeObjectURL(objectURL);header.inert=false;workspace.inert=false;input.disabled=false;input.value='';}
 };return input;
}
function fileField(parent,label,t,key,max=1000000){const group=el('div','upload-group');parent.append(group);uploadField(group,label,max,image=>{t[key]=image;draw();status('Imagem adicionada ao rascunho.')});if(t[key]){const preview=el('div','upload-preview-row'),im=el('img','file-preview');im.src=t[key];im.alt='Imagem atual';preview.append(im,el('span','hint','Imagem cadastrada'));btn(preview,'Remover imagem',()=>{t[key]='';if(key==='image'&&t.id?.startsWith('custom-'))for(const theme of d.themes)if(theme.effect===t.id)theme.effect='none';draw()});group.append(preview)}}
const builtinTextures=[['web','Teias abstratas (Aranha)'],['air','Linhas de aviação (Hurricanes)'],['none','Sem textura']];
let selectedTexture=null, newTexture=null;
function textureOptions(){return [...builtinTextures,...d.textures.filter(x=>x.image).map(x=>[x.id,x.name])]}
function drawTextures(t){
 const panel=card('02 / Texturas decorativas');panel.append(el('p','hint','Selecione uma textura na tabela para visualizar ou editar. As texturas originais são protegidas. As personalizadas permanecem na biblioteca até você excluí-las. Para excluir, retire a textura de todos os temas.'));
 const list=el('div','texture-list texture-library');panel.append(list);
 const editor=el('div','texture-editor texture-detail');list.append(editor);
 const tableBox=el('div','texture-table-box');list.append(tableBox);
 const heading=el('div','texture-library-heading');heading.append(el('h3','','Texturas cadastradas'));btn(heading,'+ Nova textura',async()=>{if(newTexture&&!await confirmAction('Descartar cadastro de textura?','Os dados desta nova textura ainda não foram salvos. As texturas da biblioteca serão preservadas.','Descartar cadastro'))return;if(d.textures.length>=8)return status('Limite de 8 texturas personalizadas.');newTexture={id:'custom-'+crypto.randomUUID(),name:'',image:'',size:240,opacity:25};selectedTexture=newTexture.id;draw();document.querySelector('.texture-detail input')?.focus()},'add-button');tableBox.append(heading);
 const table=el('table','texture-table'),thead=el('thead'),hr=el('tr');const th=el('th','','Nome da textura');th.scope='col';hr.append(th);thead.append(hr);table.append(thead);const tbody=el('tbody');table.append(tbody);tableBox.append(table);
 const entries=[...builtinTextures.map(([id,name])=>({id,name,builtin:true})),...d.textures];
 if(!entries.some(x=>x.id===selectedTexture)&&newTexture?.id!==selectedTexture)selectedTexture=t.effect;
 if(!selectedTexture)selectedTexture=t.effect;
 const texture=newTexture?.id===selectedTexture?newTexture:entries.find(x=>x.id===selectedTexture)||entries[0];
 const creating=texture===newTexture, builtin=!!texture.builtin;
 let selectedNameButton;
 for(const row of entries){const tr=el('tr',row.id===texture.id?'is-selected':'');const td=el('td');const b=btn(td,'',async()=>{if(newTexture&&!await confirmAction('Descartar cadastro de textura?','Os dados desta nova textura ainda não foram salvos. As texturas da biblioteca serão preservadas.','Descartar cadastro'))return;newTexture=null;selectedTexture=row.id;draw()},'texture-row-button');b.setAttribute('aria-pressed',String(row.id===texture.id));const name=el('span','texture-row-name',row.name||'Nova textura');b.append(name);if(row.id===texture.id)selectedNameButton=name;if(row.id===t.effect)b.append(el('span','texture-active','Em uso'));if(row.builtin)b.append(el('span','texture-lock','Original'));tr.append(td);tbody.append(tr)}
 const head=el('div','texture-detail-heading');head.append(el('h3','',creating?'Cadastrar textura':'Dados da textura'),el('span','hint',builtin?'Original • somente leitura':creating?'Novo cadastro':'Personalizada'));editor.append(head);
 const sample=el('div','texture-sample texture-large site');sample.dataset.effect=builtin?texture.id:'custom';sample.style.setProperty('--base',t.background);sample.style.setProperty('--accent',t.primary);sample.style.setProperty('--ink',t.text);sample.style.setProperty('--glow',t.glow/100);const bg=el('div','atmosphere');sample.append(bg);const sampleTitle=el('strong','texture-sample-title',texture.name||'Nova textura');sample.append(sampleTitle);editor.append(sample);
 const update=()=>{sample.style.setProperty('--texture-image',texture.image?`url("${texture.image}")`:'none');sample.style.setProperty('--texture-size',`${texture.size||240}px`);sample.style.setProperty('--texture-opacity',(texture.opacity??25)/100);sampleTitle.textContent=texture.name||'Nova textura';};update();
 const details=el('div','texture-detail-fields');editor.append(details);
 if(builtin){const name=field(details,'Nome da textura',texture,'name');name.disabled=true;details.append(el('p','hint',texture.id==='none'?'Fundo sem textura decorativa.':'Padrão original do sistema. Imagem, tamanho e opacidade são definidos pelo CSS; a iluminação e as cores acompanham o tema.'))}
 else {const name=field(details,'Nome da textura',texture,'name');name.maxLength=100;name.addEventListener('input',()=>{if(selectedNameButton)selectedNameButton.textContent=texture.name||'Nova textura';const option=Array.from($('texture-select').options).find(o=>o.value===texture.id);if(option)option.textContent=texture.name||'Nova textura';update()});
 const upload=el('div','upload-group');details.append(upload);uploadField(upload,'Imagem da textura',250000,image=>{texture.image=image;draw();status(creating?'Imagem pronta para cadastrar.':'Imagem atualizada no rascunho.')});if(texture.image){const row=el('div','upload-preview-row'),im=el('img','file-preview');im.src=texture.image;im.alt='Imagem da textura';row.append(im,el('span','hint','Imagem cadastrada • escolha outro arquivo para substituir'));upload.append(row)}
 for(const [label,key,min,max] of [['Tamanho do padrão','size',80,600],['Opacidade da textura (%)','opacity',0,100]]){const slider=field(details,label,texture,key,'range');slider.min=min;slider.max=max;slider.value=texture[key];const out=el('span','hint',String(texture[key])+(key==='size'?' px':'%'));slider.parentElement.append(out);slider.addEventListener('input',()=>{out.textContent=String(texture[key])+(key==='size'?' px':'%');update()})}}
 const actions=el('div','editor-actions');editor.append(actions);
 if(creating){btn(actions,'Cadastrar textura',()=>{if(!texture.name.trim()||!texture.image)return status('Informe o nome e escolha uma imagem para cadastrar.');if(d.textures.length>=8)return status('Limite de 8 texturas personalizadas.');d.textures.push(texture);newTexture=null;selectedTexture=texture.id;draw();status('Textura cadastrada no rascunho. Salve para manter as alterações.')},'action');btn(actions,'Cancelar cadastro',()=>{newTexture=null;selectedTexture=t.effect;draw()})}
 else{const use=btn(actions,t.effect===texture.id?'Em uso neste tema':'Usar neste tema',()=>{if(!builtin&&!texture.image)return status('Adicione uma imagem antes de usar a textura.');t.effect=texture.id;draw();status('Textura selecionada no rascunho.')},'action');use.disabled=t.effect===texture.id; if(!builtin){
 const linked=d.themes.filter(theme=>theme.effect===texture.id);
 const remove=btn(actions,'Excluir textura',async()=>{
  if(d.themes.some(theme=>theme.effect===texture.id))return status('Troque a textura nos temas que a utilizam antes de excluir.');
  if(!await confirmAction('Excluir textura?','A textura “'+texture.name+'” será removida da biblioteca do rascunho. O site publicado continuará intacto até uma nova publicação.','Excluir textura'))return;
  if(d.themes.some(theme=>theme.effect===texture.id))return status('Troque a textura nos temas que a utilizam antes de excluir.');
  d.textures=d.textures.filter(x=>x.id!==texture.id);selectedTexture=t.effect;draw();status('Textura excluída do rascunho. Salve ou publique para persistir.');
 },'danger-button');
 remove.disabled=linked.length>0;
 if(linked.length)actions.append(el('p','hint','Em uso nos temas: '+linked.map(theme=>theme.name+' — '+theme.year).join(', ')+'. Troque a textura nesses temas para liberar a exclusão.'));
 actions.append(el('span','hint','As edições são incluídas ao salvar o rascunho.'));
 }}
}
function drawSocial(c){
 const social=c.social??={instagram:true,youtube:false,whatsapp:false,youtubeUrl:'',whatsappUrl:''};
 const panel=card('Redes sociais / Rodapé');
 panel.append(el('p','hint','Escolha quais redes aparecem no rodapé. O link do Instagram também alimenta o botão da apresentação. O WhatsApp de patrocinadores continua separado. As alterações só ficam públicas após publicar.'));
 for(const [key,label,obj,urlKey,placeholder] of [
  ['instagram','Instagram',c,'instagram','https://www.instagram.com/...'],
  ['whatsapp','WhatsApp',social,'whatsappUrl','https://wa.me/55...'],
  ['youtube','YouTube',social,'youtubeUrl','https://www.youtube.com/@...']]){
  const block=el('div','section-editor');panel.append(block);block.append(el('h3','',label));
  field(block,'Endereço (HTTPS)',obj,urlKey,'url').placeholder=placeholder;
  const l=el('label','check','Mostrar no rodapé?');const select=el('select');for(const [v,txt] of [['yes','Sim'],['no','Não']]){const o=el('option','',txt);o.value=v;select.append(o)}select.value=social[key]?'yes':'no';select.onchange=()=>{social[key]=select.value==='yes';refresh()};l.append(select);block.append(l);
 }
}
function draw(){const host=$('editor');host.replaceChildren();$('dashboard').hidden=!!current;$('module').hidden=!current;$('admin-welcome').hidden=!!current;if(!current)return;const c=d.content,t=d.themes.find(x=>x.id===d.activeTheme);if(current==='theme'){const theme=card('01 / Identidade visual');const l=el('label','','Tema ativo no rascunho'),select=el('select');d.themes.forEach(x=>{const o=el('option','',x.name+' — '+x.year);o.value=x.id;select.append(o)});select.value=d.activeTheme;select.onchange=()=>{d.activeTheme=select.value;draw()};l.append(select);theme.append(l);const controls=el('div','editor-actions');theme.append(controls);btn(controls,'+ Novo tema',()=>{if(d.themes.length>=8)return status('Limite de 8 temas.');const n={...t,id:crypto.randomUUID(),name:'Novo tema',year:String(new Date().getFullYear()+1),label:'NOVA ERA',logo:'',image:''};d.themes.push(n);d.activeTheme=n.id;draw()});btn(controls,'Excluir tema',async()=>{if(d.themes.length===1)return status('Mantenha pelo menos um tema.');if(!await confirmAction('Excluir tema?','Este tema será removido do rascunho. O site publicado não será alterado até uma nova publicação.','Excluir tema'))return;d.themes=d.themes.filter(x=>x.id!==t.id);d.activeTheme=d.themes[0].id;draw()});field(theme,'Nome do tema',t,'name');field(theme,'Ano',t,'year');field(theme,'Legenda de edição',t,'label');const colors=el('div','field-grid');theme.append(colors);field(colors,'Destaque',t,'primary','color');field(colors,'Fundo',t,'background','color');field(colors,'Texto',t,'text','color');field(theme,'Fonte',t,'font','select',[['modern','Moderna'],['classic','Clássica'],['mono','Monoespaçada']]);const textureSelect=field(theme,'Textura decorativa',t,'effect','select',textureOptions());textureSelect.id='texture-select';textureSelect.addEventListener('change',()=>{if(!newTexture){selectedTexture=t.effect;draw()}});btn(theme,'Gerenciar texturas decorativas ↓',()=>document.querySelector('.texture-list').parentElement.scrollIntoView({behavior:'smooth',block:'start'}),'texture-jump');field(theme,'Intensidade da iluminação',t,'glow','range');field(theme,'Transparência: intensidade do vidro',t,'opacity','range');fileField(theme,'Logo ou foto da turma (até 1 MB)',t,'logo');fileField(theme,'Imagem de fundo integrada (até 1 MB)',t,'image');theme.append(el('p','hint','Use apenas imagens que vocês têm autorização para publicar. Os temas preservam a aparência; os textos são compartilhados.'));drawSocial(c);drawTextures(t);}
 if(current==='presentation'){const main=card('02 / Apresentação');[['Título','title'],['Subtítulo','subtitle'],['Introdução','intro','textarea'],['Instituição / campus','campus'],['Aviso (deixe vazio para ocultar)','notice','textarea']].forEach(([label,key,type])=>field(main,label,c,key,type));const check=el('label','check');const toggle=el('input');toggle.type='checkbox';toggle.checked=c.showNextEvent!==false;toggle.onchange=()=>{c.showNextEvent=toggle.checked;refresh()};check.append(toggle,document.createTextNode(' Exibir próximo evento na página inicial'));main.append(check);c.share??={title:'',description:'',image:''};const share=card('03 / Prévia de compartilhamento');share.append(el('p','hint','Personalize como o link aparece no WhatsApp e em outras redes. Campos vazios usam os dados publicados da apresentação e a logo do tema (ou uma imagem padrão).'));field(share,'Título do compartilhamento',c.share,'title').maxLength=150;field(share,'Descrição do compartilhamento',c.share,'description','textarea').maxLength=500;fileField(share,'Imagem de compartilhamento (ideal: 1200 × 630 px)',c.share,'image');}if(current==='sections')drawSections(c);if(current==='gallery')drawGallery(c);if(current==='sponsors')drawSponsors(c);if(current==='agenda')drawAgenda(c);refresh()}
// Biblioteca de seções: a ordem da tabela é a ordem de exibição no site.
let selectedSectionId=null, editingSection=false;
function drawSections(c){
 const panel=card('03 / Seções e botões');
 const heading=el('div','sections-library-heading');
 heading.append(el('p','hint','Selecione uma seção na tabela para consultar seus textos e botões abaixo. As alterações só ficam públicas após publicar.'));
 const add=btn(heading,'+ Adicionar seção',()=>{
  if(c.sections.length>=30)return status('Limite de 30 seções.');
  const section={id:crypto.randomUUID(),icon:'star',title:'Nova seção',body:'',buttons:[],visible:true};
  c.sections.push(section);select(section,true);status('Seção adicionada ao rascunho.');
  detail.querySelector('input[type=text]')?.focus({preventScroll:true});
 },'action');panel.append(heading);
 const wrap=el('div','agenda-table-wrap sections-table-wrap'),table=el('table','agenda-table sections-table'),head=el('thead'),hr=el('tr');
 for(const label of ['Ordem','Seção','Visibilidade','Botões','Ações']){const th=el('th','',label);th.scope='col';hr.append(th)}
 head.append(hr);const tbody=el('tbody');table.append(head,tbody);wrap.append(table);panel.append(wrap);
 const detail=el('section','sections-detail');panel.append(detail);
 const icons=[['users','Pessoas'],['heart','Coração'],['gift','Doação'],['target','Alvo'],['star','Estrela'],['link','Link']];
 for(const section of c.sections){section.buttons??=(section.button||section.url?[{text:section.button||'',url:section.url||''}]:[]);delete section.button;delete section.url;}
 if(!c.sections.some(s=>s.id===selectedSectionId)){selectedSectionId=null;editingSection=false;}
 function select(section,edit=false){selectedSectionId=section.id;editingSection=edit;renderRows();renderDetail();detail.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
 async function remove(section){
  if(!await confirmAction('Excluir seção?','A seção e seus botões serão removidos do rascunho. O site publicado permanecerá intacto.','Excluir seção'))return;
  const i=c.sections.indexOf(section);if(i<0)return;c.sections.splice(i,1);if(selectedSectionId===section.id){selectedSectionId=null;editingSection=false;}renderRows();renderDetail();refresh();status('Seção removida do rascunho.');
 }
 function renderRows(){
  tbody.replaceChildren();add.disabled=c.sections.length>=30;
  if(!c.sections.length){const row=el('tr'),cell=el('td','sections-empty','Nenhuma seção cadastrada.');cell.colSpan=5;row.append(cell);tbody.append(row);return;}
  c.sections.forEach((section,index)=>{
   const active=section.id===selectedSectionId,row=el('tr',active?'is-selected':'');
   const name=el('td','sections-row-name'),choose=btn(name,section.title.trim()||'Sem título',()=>select(section),'sections-row-select');choose.setAttribute('aria-pressed',String(active));
   const visibility=el('td');visibility.append(el('span',section.visible?'sections-state is-visible':'sections-state',section.visible?'Visível':'Oculta'));
   const actions=el('td','agenda-row-actions sections-row-actions');btn(actions,'Alterar',()=>select(section,true));btn(actions,'Excluir',()=>remove(section),'danger-button');
   row.append(el('td','',String(index+1).padStart(2,'0')),name,visibility,el('td','',String(section.buttons.length)),actions);
   row.addEventListener('click',e=>{if(!e.target.closest('button'))select(section)});tbody.append(row);
  });
 }
 function renderDetail(){
  detail.replaceChildren();const section=c.sections.find(s=>s.id===selectedSectionId);detail.hidden=!section;if(!section)return;
  const index=c.sections.indexOf(section);const heading=el('div','sections-detail-heading');const title=el('h3','',`${editingSection?'Alterar seção':'Dados da seção'} ${String(index+1).padStart(2,'0')} — ${section.title.trim()||'Sem título'}`);heading.append(title);btn(heading,'Fechar',()=>{selectedSectionId=null;editingSection=false;renderRows();renderDetail()});detail.append(heading);
  const content=el('div','sections-detail-content');detail.append(content);
  if(!editingSection){
   content.append(el('p','hint',`${section.visible?'Visível no site':'Oculta no site'} · Ícone: ${icons.find(([key])=>key===section.icon)?.[1]||section.icon}`));
   content.append(el('p','sections-body-preview',section.body||'Sem texto cadastrado.'));
   const links=el('div','sections-links-preview');links.append(el('h4','','Botões da seção'));
   if(!section.buttons.length)links.append(el('p','hint','Nenhum botão cadastrado.'));
   section.buttons.forEach((b,i)=>{const item=el('div','sections-link-preview');item.append(el('strong','',b.text||`Botão ${i+1} sem texto`),el('span','hint',b.url||'Sem endereço'));links.append(item)});
   content.append(links);btn(content,'Alterar seção',()=>select(section,true),'action sections-edit-button');return;
  }
  const check=el('label','check sections-visible-check'),toggle=el('input');toggle.type='checkbox';toggle.checked=section.visible;toggle.onchange=()=>{section.visible=toggle.checked;renderRows();refresh()};check.append(toggle,document.createTextNode(' Visível no site'));content.append(check);
  const titleField=field(content,'Título',section,'title');titleField.maxLength=200;titleField.addEventListener('input',()=>{title.textContent=`Alterar seção ${String(c.sections.indexOf(section)+1).padStart(2,'0')} — ${section.title.trim()||'Sem título'}`;renderRows()});
  field(content,'Texto',section,'body','textarea').maxLength=5000;field(content,'Ícone',section,'icon','select',icons);
  const links=el('div','button-editor-list sections-button-list');content.append(links);
  function drawButtons(){
   links.replaceChildren(el('h4','','Botões da seção'));
   if(!section.buttons.length)links.append(el('p','hint','Nenhum botão cadastrado.'));
   section.buttons.forEach((b,i)=>{const group=el('div','button-editor'),head=el('div','button-editor-head');head.append(el('span','','Botão '+(i+1)));btn(head,'Remover botão',()=>{section.buttons.splice(i,1);drawButtons();renderRows();refresh()});group.append(head);field(group,'Texto do botão',b,'text').maxLength=120;field(group,'Endereço do botão (HTTPS)',b,'url');links.append(group)});
   btn(links,'+ Adicionar botão',()=>{section.buttons.push({text:'',url:''});drawButtons();renderRows();refresh();links.querySelector('.button-editor:last-of-type input')?.focus()},'add-button');
  }
  drawButtons();const actions=el('div','editor-actions sections-detail-actions');content.append(actions);
  function move(offset){const i=c.sections.indexOf(section),j=i+offset;if(j<0||j>=c.sections.length)return;[c.sections[i],c.sections[j]]=[c.sections[j],c.sections[i]];renderRows();renderDetail();refresh();}
  btn(actions,'↑ Subir',()=>move(-1)).disabled=index===0;btn(actions,'↓ Descer',()=>move(1)).disabled=index===c.sections.length-1;
  btn(actions,'Concluir alteração',()=>{editingSection=false;renderRows();renderDetail();status('Seção atualizada no rascunho. Salve ou publique para persistir.');},'action');
 }
 renderRows();renderDetail();
}
function drawAgenda(c){
 c.events??=[];
 const calendar=card('01 / Calendário de eventos');
 const editor=card('02 / Dados do evento'), list=card('03 / Eventos cadastrados');
 let active=null;
 const showForm=(event=null,date=initialAgendaDate())=>{
  active=event?.id??null; const draft=event?{...event}:{id:crypto.randomUUID(),date,title:'',time:'',location:'',description:'',category:'evento',url:''};
  editor.replaceChildren(el('h2','',event?'02 / Alterar evento':'02 / Cadastrar evento'));
  const form=el('form','agenda-form');editor.append(form);
  const title=field(form,'Nome do evento',draft,'title');title.required=true;title.maxLength=160;
  const fields=el('div','agenda-form-row');form.append(fields);
  const dt=field(fields,'Data',draft,'date');dt.min='2025-01-01';dt.max='2028-12-31';dt.required=true;
  field(fields,'Horário (opcional)',draft,'time');field(fields,'Categoria',draft,'category','select',Object.entries(eventCategories));
  field(form,'Local (opcional)',draft,'location').maxLength=200;
  field(form,'Informações do evento',draft,'description','textarea').maxLength=3000;
  field(form,'Link de informações (HTTPS, opcional)',draft,'url');
  const actions=el('div','editor-actions');form.append(actions);const submit=el('button','action',event?'Alterar evento':'Cadastrar evento');submit.type='submit';actions.append(submit);
  btn(actions,'Novo / Limpar',()=>showForm(null,draft.date));
  form.onsubmit=e=>{e.preventDefault();if(!draft.title.trim())return status('Informe o nome do evento.');if(draft.url&&!/^https:\/\//i.test(draft.url))return status('Use um endereço HTTPS.');if(!active&&c.events.length>=200)return status('Limite de 200 eventos.');const index=c.events.findIndex(x=>x.id===active);if(index>=0)c.events[index]={...draft};else c.events.push({...draft});status('Evento atualizado no rascunho. Salve ou publique para persistir.');renderCalendar(draft.date);renderList();showForm(null,draft.date)};
 };
 const renderCalendar=(date=initialAgendaDate())=>{calendar.replaceChildren(el('h2','','01 / Calendário de eventos'));calendar.append(renderAgenda(c.events,{date,onDate:date=>{showForm(null,date);},onEvent:event=>showForm(event)}));};
 const renderList=()=>{list.replaceChildren(el('h2','','03 / Eventos cadastrados'));if(!c.events.length){list.append(el('p','hint','Nenhum evento cadastrado.'));return;}const wrap=el('div','agenda-table-wrap'),table=el('table','agenda-table'),head=el('thead'),tr=el('tr');for(const label of ['Data','Evento','Categoria','Ações'])tr.append(el('th','',label));head.append(tr);table.append(head);const tbody=el('tbody');for(const event of sortedEvents(c.events)){const row=el('tr');row.append(el('td','',formatEventDate(event.date)),el('td','',event.title),el('td','',eventCategories[event.category]));const actions=el('td','agenda-row-actions');btn(actions,'Alterar',()=>{showForm(event);editor.scrollIntoView({behavior:'smooth',block:'start'})});btn(actions,'Excluir',async()=>{if(!await confirmAction('Excluir evento?','O evento será removido da agenda do rascunho. A alteração só ficará pública depois da publicação.','Excluir evento'))return;c.events=c.events.filter(x=>x.id!==event.id);renderCalendar(event.date);renderList();if(active===event.id)showForm(null,event.date);status('Evento removido do rascunho.')});row.append(actions);tbody.append(row)}table.append(tbody);wrap.append(table);list.append(wrap)};
 showForm();renderCalendar();renderList();
}
async function open(){d=await api('/api/admin/draft');$('login').hidden=true;$('workspace').before($('status'));document.body.classList.remove('is-locked');$('workspace').hidden=false;$('logout').hidden=false;d.content.gallery??=[];d.content.events??=[];d.textures??=[];savedSnapshot=JSON.stringify(d);dashboard();draw()}
$('login-form').onsubmit=async e=>{e.preventDefault();try{const f=new FormData(e.target);await api('/api/login',{email:f.get('email'),password:f.get('password')});e.target.reset();await open();status('Acesso autorizado.')}catch(e){status(e.message)}};
$('save').onclick=async()=>{if(newTexture)return status('Conclua ou cancele o cadastro da textura antes de salvar.');try{await api('/api/admin/save',d);savedSnapshot=JSON.stringify(d);status('Rascunho salvo. O site público não mudou.')}catch(e){status(e.message)}};
$('publish').onclick=async()=>{if(newTexture)return status('Conclua ou cancele o cadastro da textura antes de publicar.');if(!await confirmAction('Publicar site?','Todas as alterações do rascunho ficarão disponíveis para os visitantes do site.','Publicar site','publish'))return;try{await api('/api/admin/publish',d);savedSnapshot=JSON.stringify(d);status('Site publicado com sucesso.')}catch(e){status(e.message)}};
$('discard').onclick=async()=>{
 if(!await confirmAction('Descartar rascunho?','As alterações não publicadas serão descartadas e a versão publicada será restaurada. As novas texturas salvas e não excluídas serão preservadas. Texturas presentes na versão publicada serão restauradas.','Descartar rascunho'))return;
 const workspace=$('workspace'),header=document.querySelector('.admin-head');
 workspace.inert=true;header.inert=true;
 try{
  d=await api('/api/admin/discard',{});
  savedSnapshot=JSON.stringify(d);newTexture=null;selectedTexture=null;selectedSectionId=null;editingSection=false;
  current=null;dashboard();draw();window.scrollTo(0,0);
  status('Rascunho descartado. A versão publicada foi restaurada e o site público não mudou.');
 }catch(e){status(e.message)}finally{workspace.inert=false;header.inert=false}
};
$('logout').onclick=async()=>{try{await api('/api/admin/logout',{});location.reload()}catch(e){status(e.message)}};
function dashboard(){const host=$('dashboard');host.replaceChildren(el('h2','dashboard-heading','Gerenciamento do site'));for(const [key,icon,title,desc] of [['theme','◈','Identidade visual','Temas, cores, logo e fundo'],['presentation','✎','Apresentação','Título, introdução e informações'],['sections','☷','Seções e botões','Organize conteúdos e links'],['gallery','▧','Galeria de fotos','Memórias e fotos da turma'],['sponsors','◇','Patrocinadores','Logos, convite e contato pelo WhatsApp'],['agenda','▦','Agenda de eventos','Calendário e eventos da turma']]){const b=btn(host,'',()=>{current=key;draw();window.scrollTo(0,0)},'dashboard-card');b.append(el('span','dashboard-icon',icon),el('strong','',title),el('span','hint',desc),el('span','dashboard-cta','Gerenciar →'))}}
const galleryYearOptions=galleryYears.map(y=>[y,y]);
const galleryDayOptions=galleryDays.map(([key,name],i)=>[key,`${i+1}º dia — ${name}`]);
let galleryFilter={year:'',day:''},galleryNew={year:'',day:'',caption:''},selectedPhoto=null,editingPhoto=false,galleryPage=0;
const galleryPageSize=20;
function updateGalleryPreviewSizes(){
  for(const frame of document.querySelectorAll('.gallery-editor-preview')){
    frame.style.setProperty('--gallery-preview-width',`${galleryPhotoWidth(document.documentElement.clientWidth,Number(frame.dataset.photoCount))}px`);
  }
}
window.addEventListener('resize',updateGalleryPreviewSizes);
function photoFramingEditor(parent,photo,count){
  const wrapper=el('div','gallery-framing-editor');wrapper.append(el('h4','','Enquadramento da foto'));
  const frame=galleryPhotoFrame(photo);frame.classList.add('gallery-editor-preview');frame.dataset.photoCount=String(count);
  frame.style.setProperty('--gallery-preview-width',`${galleryPhotoWidth(document.documentElement.clientWidth,count)}px`);
  const image=frame.querySelector('img');image.loading='eager';wrapper.append(frame);
  wrapper.append(el('p','hint','Prévia 4:3, com o mesmo recorte do site, ajustada ao espaço disponível.'));
  const controls=el('div','gallery-framing-controls');wrapper.append(controls);
  const sliders=[];
  for(const [key,title,min,max,step] of [['zoom','Zoom da imagem',100,300,5],['x','Posição horizontal (esquerda ↔ direita)',0,100,1],['y','Posição vertical (cima ↔ baixo)',0,100,1]]){
    const label=el('label','gallery-framing-label');const line=el('span','gallery-framing-line');const value=el('output','',`${galleryFraming(photo)[key]}%`);line.append(el('span','',title),value);
    const input=el('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=galleryFraming(photo)[key];
    input.oninput=()=>{photo[key]=Number(input.value);value.textContent=`${input.value}%`;applyPhotoFraming(image,photo);refresh()};
    label.append(line,input);controls.append(label);sliders.push({key,input,value});
  }
  btn(wrapper,'Restaurar enquadramento',()=>{Object.assign(photo,{zoom:100,x:50,y:50});for(const {key,input,value} of sliders){input.value=photo[key];value.textContent=`${photo[key]}%`}applyPhotoFraming(image,photo);refresh()},'gallery-reset-framing');
  wrapper.append(el('p','hint','Para mover uma foto sem sobra nas bordas, aumente o zoom primeiro. A imagem original permanece intacta.'));
  parent.append(wrapper);
}
function drawGallery(c){
  c.gallery??=[];
  const add=card('04 / Adicionar foto');add.append(el('p','hint','Escolha o ano da foto. O dia da gincana é opcional: use Outros momentos para aulas, apresentações, medalhas e demais memórias. As fotos são compartilhadas entre todos os temas visuais. Use apenas imagens autorizadas.'));
  const fields=el('div','field-grid');add.append(fields);
  const year=field(fields,'Ano da foto',galleryNew,'year','select',[['','Selecione o ano'],...galleryYearOptions]);
  field(fields,'Categoria (dia da gincana opcional)',galleryNew,'day','select',[['','Outros momentos'],...galleryDayOptions]);
  field(add,'Legenda (opcional)',galleryNew,'caption').maxLength=200;
  const upload=galleryUploadField(add,'Adicionar foto',image=>{
    if(!galleryYears.includes(galleryNew.year))return status('Selecione o ano antes de adicionar a foto.');
    selectedPhoto={image,...galleryNew,zoom:100,x:50,y:50};c.gallery.push(selectedPhoto);editingPhoto=false;
    if(galleryFilter.year&&galleryFilter.year!==galleryNew.year)galleryFilter.year=galleryNew.year;
    if(galleryFilter.day&&galleryFilter.day!==galleryCategory(galleryNew.day))galleryFilter.day=galleryCategory(galleryNew.day);
    galleryPage=Math.max(0,Math.floor(filterGallery(c.gallery,galleryFilter.year,galleryFilter.day).indexOf(selectedPhoto)/galleryPageSize));galleryNew={...galleryNew,caption:''};draw();status('Foto adicionada ao rascunho.');
  });
  function updateUpload(){upload.disabled=!galleryYears.includes(galleryNew.year)}
  year.addEventListener('change',updateUpload);updateUpload();
  add.append(el('p','hint',`${c.gallery.length} fotos cadastradas · compressão automática para até 500 KB por foto. Escolha o ano para liberar o upload. O dia da gincana é opcional.`));
  const g=card('Fotos cadastradas');const filters=el('div','field-grid gallery-admin-filters');g.append(filters);
  field(filters,'Filtrar por ano',galleryFilter,'year','select',[['','Todos os anos'],...galleryYearOptions]).addEventListener('change',()=>{galleryPage=0;draw()});
  field(filters,'Filtrar por categoria',galleryFilter,'day','select',[['','Todos os momentos'],...galleryDayOptions,['outros','Outros momentos']]).addEventListener('change',()=>{galleryPage=0;draw()});
  const visible=filterGallery(c.gallery,galleryFilter.year,galleryFilter.day);
  const pages=Math.max(1,Math.ceil(visible.length/galleryPageSize));galleryPage=Math.min(galleryPage,pages-1);
  g.append(el('p','hint',`${visible.length} de ${c.gallery.length} fotos exibidas. Fotos sem dia da gincana aparecem em Outros momentos; fotos antigas sem ano podem ser classificadas abaixo.`));
  const layout=el('div','gallery-library');g.append(el('p','hint','Clique em uma foto para visualizar a prévia abaixo da tabela ou em Alterar para editar seu enquadramento.'),layout);
  const list=el('div','gallery-table-panel');const detail=el('section','gallery-detail');layout.append(list,detail);
  if(!visible.includes(selectedPhoto)){selectedPhoto=null;editingPhoto=false;}
  const wrap=el('div','agenda-table-wrap gallery-table-wrap');list.append(wrap);
  const table=el('table','agenda-table gallery-table'),head=el('thead'),hr=el('tr');
  for(const label of ['Foto / Legenda','Ano','Categoria','Ações']){const th=el('th','',label);th.scope='col';hr.append(th)}head.append(hr);table.append(head);
  const tbody=el('tbody');table.append(tbody);wrap.append(table);
  const pagination=el('div','gallery-pagination');list.append(pagination);
  function changePage(offset){galleryPage+=offset;selectedPhoto=null;editingPhoto=false;draw();}
  btn(pagination,'← Anterior',()=>changePage(-1)).disabled=galleryPage===0;
  pagination.append(el('span','hint',`Página ${galleryPage+1} de ${pages}`));
  btn(pagination,'Próxima →',()=>changePage(1)).disabled=galleryPage>=pages-1;
  function selectPhoto(photo,edit=false){const wasEditing=editingPhoto;selectedPhoto=photo;editingPhoto=edit;if(wasEditing){draw()}else{renderRows();renderDetail()}document.querySelector('.gallery-detail')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
  async function removePhoto(photo){
    if(!await confirmAction('Excluir foto?','A foto será removida da galeria do rascunho. O site publicado só mudará após a publicação.','Excluir foto'))return;
    const i=c.gallery.indexOf(photo);if(i<0)return;c.gallery.splice(i,1);if(selectedPhoto===photo){selectedPhoto=null;editingPhoto=false;}draw();status('Foto removida do rascunho.');
  }
  function renderRows(){
    tbody.replaceChildren();
    if(!visible.length){const row=el('tr'),cell=el('td','gallery-admin-empty','Nenhuma foto encontrada para esses filtros.');cell.colSpan=4;row.append(cell);tbody.append(row);return;}
    for(const photo of visible.slice(galleryPage*galleryPageSize,(galleryPage+1)*galleryPageSize)){
      const row=el('tr',photo===selectedPhoto?'is-selected':'');const name=el('td','gallery-row-name');
      const choose=btn(name,photo.caption?.trim()||`Foto ${c.gallery.indexOf(photo)+1}`,()=>selectPhoto(photo),'gallery-row-select');choose.setAttribute('aria-pressed',String(photo===selectedPhoto));choose.title=photo.caption||'Visualizar foto';
      row.append(name,el('td','',photo.year||'Não definido'),el('td','',galleryDayName(photo.day)));
      const actions=el('td','agenda-row-actions gallery-row-actions');btn(actions,'Alterar',()=>selectPhoto(photo,true));btn(actions,'Excluir',()=>removePhoto(photo),'danger-button');row.append(actions);
      row.addEventListener('click',e=>{if(!e.target.closest('button'))selectPhoto(photo)});tbody.append(row);
    }
  }
  function renderDetail(){
    detail.replaceChildren(el('h3','',editingPhoto?'Alterar foto':'Prévia da foto'));
    const photo=selectedPhoto;
    detail.hidden=!photo;
    if(!photo)return;
    if(!editingPhoto){
      const frame=galleryPhotoFrame(photo);frame.classList.add('gallery-editor-preview');frame.dataset.photoCount=String(visible.length);frame.style.setProperty('--gallery-preview-width',`${galleryPhotoWidth(document.documentElement.clientWidth,visible.length)}px`);frame.querySelector('img').loading='eager';detail.append(frame);
      detail.append(el('p','gallery-preview-caption',photo.caption||'Sem legenda'),el('p','hint',`${photo.year||'Ano não definido'} · ${galleryDayName(photo.day)} · Prévia 4:3`));
      btn(detail,'Alterar foto',()=>selectPhoto(photo,true),'action gallery-detail-edit');return;
    }
    photoFramingEditor(detail,photo,visible.length);
    field(detail,'Legenda',photo,'caption').maxLength=200;
    field(detail,'Ano da foto',photo,'year','select',[['','Ano não definido'],...galleryYearOptions]);
    field(detail,'Categoria (dia da gincana opcional)',photo,'day','select',[['','Outros momentos'],...galleryDayOptions]);
    galleryUploadField(detail,'Substituir foto',image=>{if(!c.gallery.includes(photo))return;Object.assign(photo,{image,zoom:100,x:50,y:50});if(selectedPhoto===photo&&editingPhoto)renderDetail();status('Foto atualizada no rascunho.')});
    const actions=el('div','editor-actions');detail.append(actions);
    const peers=()=>c.gallery.filter(p=>(p.year||'')===(photo.year||'')&&galleryCategory(p.day)===galleryCategory(photo.day));
    function move(offset){const group=peers(),other=group[group.indexOf(photo)+offset];if(other){const i=c.gallery.indexOf(photo),j=c.gallery.indexOf(other);[c.gallery[i],c.gallery[j]]=[other,photo];draw()}}
    btn(actions,'↑ Subir',()=>move(-1)).disabled=peers().indexOf(photo)===0;
    btn(actions,'↓ Descer',()=>move(1)).disabled=peers().indexOf(photo)===peers().length-1;
    btn(actions,'Concluir alteração',()=>{editingPhoto=false;draw();status('Foto atualizada no rascunho. Salve ou publique para persistir.')},'action');
    detail.append(el('p','hint','As alterações são feitas no rascunho. Use Salvar rascunho ou Publicar site para persistir.'));
  }
  renderRows();renderDetail();
}

function drawSponsors(c){
 const config=c.sponsors;
 const panel=card('05 / Patrocinadores');
 panel.append(el('p','hint','O bloco ocupa a largura das duas colunas no site. Configure o convite e o link oficial de WhatsApp da turma. As alterações só ficam públicas após a publicação.'));
 const label=el('label','check','Exibir patrocinadores no site');const check=el('input');check.type='checkbox';check.checked=config.visible;check.onchange=()=>{config.visible=check.checked};label.prepend(check);panel.append(label);
 field(panel,'Título da área',config,'title').maxLength=200;
 field(panel,'Texto do convite',config,'message','textarea').maxLength=2000;
 field(panel,'Texto do botão',config,'buttonText').maxLength=120;
 field(panel,'Link oficial do WhatsApp (HTTPS)',config,'whatsapp').placeholder='https://wa.me/...';
 panel.append(el('p','hint','O botão só aparece quando o endereço estiver configurado. Utilize um contato autorizado para representar a turma.'));
 const list=card('Logos dos patrocinadores');list.append(el('p','hint','Cadastre até 12 logos de até 150 KB. Não é necessário informar o nome da empresa. As logos aparecem abaixo do convite.'));
 const grid=el('div','sponsor-editor-grid');list.append(grid);
 config.items.forEach((p,i)=>{
  const item=el('div','section-editor section-block');const head=el('div','section-heading');head.append(el('h3','','Patrocinador '+String(i+1).padStart(2,'0')));item.append(head);
  if(p.image){const im=el('img','sponsor-editor-logo');im.src=p.image;im.alt=p.name||'Logo da empresa';item.append(im)}
  uploadField(item,p.image?'Substituir logo':'Escolher logo',150000,image=>{p.image=image;draw();status('Logo adicionada ao rascunho.')});
  const actions=el('div','editor-actions');item.append(actions);
  btn(actions,'↑ Subir',()=>{if(i>0){[config.items[i-1],config.items[i]]=[p,config.items[i-1]];draw()}}).disabled=i===0;
  btn(actions,'↓ Descer',()=>{if(i<config.items.length-1){[config.items[i+1],config.items[i]]=[p,config.items[i+1]];draw()}}).disabled=i===config.items.length-1;
  btn(actions,'Remover',async()=>{if(await confirmAction('Remover patrocinador?','A logo será removida do rascunho. O site publicado só mudará após a publicação.','Remover patrocinador')){config.items.splice(i,1);draw()}},'danger-button');grid.append(item);
 });
 if(config.items.length<12)uploadField(list,'+ Adicionar logo de patrocinador',150000,image=>{config.items.push({image});draw();status('Logo adicionada ao rascunho.')});else list.append(el('p','hint','Limite de 12 patrocinadores atingido.'));
}
$('back').onclick=async()=>{if(newTexture&&!await confirmAction('Descartar cadastro de textura?','Os dados desta nova textura ainda não foram salvos. As texturas da biblioteca serão preservadas.','Descartar cadastro'))return;newTexture=null;current=null;draw();window.scrollTo(0,0)};
$('view-site').onclick=async e=>{if(!d)return;e.preventDefault();if(newTexture)return status('Conclua ou cancele o cadastro da textura antes de ver o site.');try{if(JSON.stringify(d)!==savedSnapshot){await api('/api/admin/save',d);savedSnapshot=JSON.stringify(d)}location.href='/?admin=1'}catch(e){status(e.message)}};
$('view-draft').onclick=async e=>{e.preventDefault();if(!d)return;if(newTexture)return status('Conclua ou cancele o cadastro da textura antes de ver o rascunho.');try{await api('/api/admin/save',d);savedSnapshot=JSON.stringify(d);location.href='/admin/preview'}catch(e){status(e.message)}};
window.addEventListener('beforeunload',e=>{if(d&&(newTexture||JSON.stringify(d)!==savedSnapshot)){e.preventDefault();e.returnValue=''}});
try{const s=await api('/api/session');assetUploads=!!s.assetUploads;if(s.authenticated)await open();else $('login').hidden=false}catch(e){status(e.message);$('login').hidden=false}
