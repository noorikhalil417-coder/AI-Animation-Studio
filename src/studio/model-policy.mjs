import {inspectAsset,MAX_ASSET_BYTES} from './asset-preflight.mjs';
import validator from 'gltf-validator';
export async function validateModel(filename,bytes){
 const metadata=inspectAsset(filename,bytes);
 const raw=metadata.format==='glb'?bytes.subarray(20,20+bytes.readUInt32LE(12)):bytes;
 const doc=JSON.parse(raw.toString('utf8'));
 if((doc.extensionsUsed??[]).length||(doc.extensionsRequired??[]).length)throw new Error('Extensions are not supported in this preview');
 if((doc.images??[]).length||(doc.textures??[]).length)throw new Error('Texture images require the next isolated texture pipeline');
 const limit=(key,max)=>{if((doc[key]??[]).length>max)throw new Error('Too many '+key);};
 for(const [key,max] of Object.entries({nodes:512,meshes:128,skins:16,animations:32,accessors:1024,bufferViews:1024,buffers:16,materials:128}))limit(key,max);
 let count=0;
 for(const a of doc.accessors??[]){
  if(!Number.isSafeInteger(a.count)||a.count<1||a.count>300000)throw new Error('Accessor budget exceeded');
  count+=a.count;
 }
 if(count>2000000)throw new Error('Aggregate accessor budget exceeded');
 const primitives=(doc.meshes??[]).flatMap(m=>m.primitives??[]);
 if(primitives.length>256)throw new Error('Too many mesh primitives');
 if((doc.buffers??[]).reduce((sum,b)=>sum+b.byteLength,0)>MAX_ASSET_BYTES)throw new Error('Buffer budget exceeded');
 const report=await validator.validateBytes(new Uint8Array(bytes),{format:metadata.format,maxIssues:100,externalResourceFunction:async()=>{throw new Error('External resources prohibited');}});
 if(report.issues.numErrors!==0)throw new Error('glTF validation failed: '+report.issues.messages.filter(m=>m.severity===0).slice(0,5).map(m=>m.code).join(', '));
 return {...metadata,warnings:report.issues.numWarnings};
}
