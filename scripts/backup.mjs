// Execute com o servidor parado. Não inclui .env nem código-fonte.
import {cp, mkdir, readFile, rm} from 'node:fs/promises';
import {resolve, relative, isAbsolute, sep, dirname} from 'node:path';
const source=resolve(process.env.DATA_DIR||'data');
const dest=resolve(process.argv[2]||'backups',`hurricanes-${new Date().toISOString().replace(/[:.]/g,'-')}`);
const rel=relative(source,dest);
if(!rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))throw Error('O backup precisa ficar fora da pasta de dados.');
await readFile(resolve(source,'site.json'));
await mkdir(dirname(dest),{recursive:true,mode:0o700});
await mkdir(dest,{mode:0o700});
try{await cp(source,resolve(dest,'data'),{recursive:true,errorOnExist:true,force:false});}catch(e){await rm(dest,{recursive:true,force:true});throw e;}
console.log('Backup criado em: '+dest);
