import {open,mkdir,writeFile,readFile} from 'node:fs/promises';
import {basename} from 'node:path';
import {constants} from 'node:fs';
import {MAX_ASSET_BYTES,validateLicense} from '../src/studio/asset-preflight.mjs';
import {validateModel} from '../src/studio/model-policy.mjs';
const [source,rightsPath]=process.argv.slice(2);
if(!source||!rightsPath)throw new Error('Usage: npm run studio:import -- MODEL RIGHTS.json');
async function boundedRead(path,max){
 const f=await open(path,constants.O_RDONLY|constants.O_NONBLOCK|(constants.O_NOFOLLOW??0));
 try{const s=await f.stat();if(!s.isFile()||s.size<1||s.size>max)throw new Error('Invalid file size or type');const b=Buffer.alloc(s.size+1);let n=0;while(n<b.length){const r=await f.read(b,n,b.length-n,n);if(!r.bytesRead)break;n+=r.bytesRead;}if(n!==s.size)throw new Error('File changed during read');return b.subarray(0,n);}finally{await f.close();}
}
const bytes=await boundedRead(source,MAX_ASSET_BYTES);
const rights=validateLicense(JSON.parse((await boundedRead(rightsPath,64*1024)).toString('utf8')));
const asset=await validateModel(basename(source),bytes);
const path='private/models/'+asset.sha256+'.'+asset.format;
await mkdir('public/private/models',{recursive:true});
await mkdir('public/private/records',{recursive:true});
async function immutableWrite(path,data){try{await writeFile(path,data,{flag:'wx',mode:0o600});}catch(e){if(e.code!=='EEXIST')throw e;const previous=await readFile(path);if(!previous.equals(Buffer.from(data)))throw new Error('Existing file differs: '+path);}}
await immutableWrite('public/'+path,bytes);
await immutableWrite('public/private/records/'+asset.sha256+'.json',JSON.stringify({asset,rights},null,2));
console.log(JSON.stringify({modelFile:path,animationIndex:0}));
