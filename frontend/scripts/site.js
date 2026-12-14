import {renderSite} from './shared.js';
const root=document.getElementById('site');try{const r=await fetch('/api/site');if(!r.ok)throw Error();renderSite(root,await r.json())}catch{root.textContent='Não foi possível carregar o site. Atualize a página.'}
