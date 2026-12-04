import {readdir,readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {catalogEntry} from '../src/studio/catalog.mjs';
import {MAX_ASSET_BYTES} from '../src/studio/asset-preflight.mjs';
const dir='public/private/records';
let files;try{files=await readdir(dir,{withFileTypes:true});}catch(e){if(e.code==='ENOENT'){console.log('[]');process.exit(0);}throw e;}
const entries=[];
for(const f of files.sort((a,b)=>a.name.localeCompare(b.name))){
 if(!f.isFile()||!/^[a-f0-9]{64}\.json$/.test(f.name))continue;
 const path=dir+'/'+f.name;if((await stat(path)).size>64*1024)throw new Error('Record exceeds budget');
 const entry=catalogEntry(JSON.parse(await readFile(path,'utf8')));
 if(f.name!==entry.id+'.json')throw new Error('Record fingerprint mismatch');
 const model='public/'+entry.modelFile;if((await stat(model)).size>MAX_ASSET_BYTES)throw new Error('Model exceeds budget');
 const hash=createHash('sha256').update(await readFile(model)).digest('hex');
 if(hash!==entry.id)throw new Error('Model fingerprint mismatch');
 entries.push(entry);
}
console.log(JSON.stringify(entries,null,2));
