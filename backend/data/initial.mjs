export const defaultShare={title:'',description:'',image:''};
export const defaultSocial = {instagram:true, youtube:false, whatsapp:false, youtubeUrl:"", whatsappUrl:""};
export const defaultSponsors = {visible:true,title:'Nossos patrocinadores',message:'Quer ver o nome da sua empresa aqui também? Torne-se um dos nossos patrocinadores.',buttonText:'Seja um patrocinador',whatsapp:'',items:[]};
export const initial = {
 activeTheme:'black-widows', themes:[
 {id:'black-widows',name:'Black Widows',year:'2026',label:'02 / ERA BLACK WIDOWS',primary:'#ef3e54',background:'#0c0b10',text:'#f6f2f4',font:'modern',effect:'web',glow:65,opacity:12,logo:'',image:''},
 {id:'aviation',name:'Hurricanes',year:'2025',label:'01 / ERA AVIAÇÃO',primary:'#a78bfa',background:'#100c1e',text:'#f7f3ff',font:'modern',effect:'air',glow:65,opacity:12,logo:'',image:''}],
 content:{title:'HURRICANES',subtitle:'Uma turma. Muitas histórias.',intro:'Conheça a nossa turma, nossas iniciativas e como fizemos a diferença na gincana.',campus:'UTFPR • Campus Campo Mourão',instagram:'',social:structuredClone(defaultSocial),showNextEvent:true,share:structuredClone(defaultShare),events:[],sponsors:structuredClone(defaultSponsors),notice:'Arquivo da gincana 2026. Novas campanhas serão divulgadas aqui.',sections:[
 {id:'about',icon:'users',title:'Quem somos?',body:'Somos o 2º ano do Curso Técnico Integrado em Informática para a Internet da UTFPR – Campus Campo Mourão. Na gincana de 2026, o tema foi “Desenhos Animados: Se você pode sonhar, você pode realizar!” e escolhemos o preto para nos representar.',buttons:[],visible:true},
 {id:'blood',icon:'heart',title:'Doação de sangue e medula',body:'Durante a gincana de 2026, a equipe incentivou a doação de sangue e o cadastro de doadores de medula. Para informações atuais, consulte os canais oficiais do Hemonúcleo de Campo Mourão.',buttons:[{text:'Hemonúcleo',url:''}],visible:true},
 {id:'donations',icon:'gift',title:'Doações',body:'Alimentos, cabelos e lacres fizeram parte das iniciativas divulgadas pela equipe. Acompanhe nossos canais oficiais para saber quando houver novas arrecadações.',buttons:[{text:'Entre em contato',url:''}],visible:true},
 {id:'destination',icon:'target',title:'Para onde foram destinadas as doações?',body:'A campanha de alimentos de 2026 previa destinar as arrecadações ao Mesa Brasil do Sesc, programa que combate a fome e o desperdício de alimentos e distribui doações a entidades sociais e famílias em situação de vulnerabilidade.',buttons:[],visible:true}
 ]}}
