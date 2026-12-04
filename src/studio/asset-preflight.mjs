import {createHash} from 'node:crypto';
import {TextDecoder} from 'node:util';
import {extname} from 'node:path';

export const MAX_ASSET_BYTES=50*1024*1024;
const JSON_CHUNK=0x4e4f534a, BIN_CHUNK=0x004e4942;
const decoder=new TextDecoder('utf-8',{fatal:true});
const fail=(msg)=>{throw new Error(msg);};
const object=(x)=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const embedded=/^data:(?:application\/(?:octet-stream|gltf-buffer)|image\/(?:png|jpeg|webp));base64,[A-Za-z0-9+/]+={0,2}$/;
function parseJson(bytes){
  const doc=JSON.parse(decoder.decode(bytes));
  if(!object(doc)||doc.asset?.version!=='2.0')fail('Only glTF 2.0 is supported');
  return doc;
}
function parseGlb(bytes){
  if(bytes.length<20||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)fail('Invalid GLB header');
  let offset=12, doc, binLength=0, chunks=0;
  while(offset<bytes.length){
    if(offset+8>bytes.length)fail('Truncated GLB chunk header');
    const size=bytes.readUInt32LE(offset),type=bytes.readUInt32LE(offset+4);
    offset+=8;
    if(size%4!==0||size>bytes.length-offset)fail('Invalid GLB chunk length');
    if(chunks===0&&type===JSON_CHUNK)doc=parseJson(bytes.subarray(offset,offset+size));
    else if(chunks===1&&type===BIN_CHUNK)binLength=size;
    else fail('Unsupported GLB chunk order or type');
    offset+=size;chunks++;
  }
  if(!doc)fail('Missing JSON chunk');
  return {doc,binLength};
}
function scan(doc){
  const stack=[{value:doc,depth:0}];let count=0;
  while(stack.length){
    const {value,depth}=stack.pop();
    if(++count>500000||depth>64)fail('Model metadata exceeds complexity limits');
    if(value===null||typeof value!=='object')continue;
    for(const [key,child] of Object.entries(value)){
      if(key==='uri'&&(typeof child!=='string'||!embedded.test(child)))fail('External or unsupported resource URI');
      if(child!==null&&typeof child==='object')stack.push({value:child,depth:depth+1});
    }
  }
  if(doc.extensionsRequired!==undefined&&(!Array.isArray(doc.extensionsRequired)||doc.extensionsRequired.length))fail('Required extensions are not yet supported');
}
function list(doc,key){
  const value=doc[key]??[];
  if(!Array.isArray(value)||!value.every(object))fail('Invalid '+key);
  return value;
}
export function inspectAsset(filename,bytes){
  if(typeof filename!=='string'||!Buffer.isBuffer(bytes))fail('Expected filename and Buffer');
  if(bytes.length===0||bytes.length>MAX_ASSET_BYTES)fail('Model exceeds size limits or is empty');
  const ext=extname(filename).toLowerCase();
  if(ext!=='.glb'&&ext!=='.gltf')fail('Expected GLB or GLTF');
  const {doc,binLength}=ext==='.glb'?parseGlb(bytes):{doc:parseJson(bytes),binLength:0};
  scan(doc);
  const buffers=list(doc,'buffers');
  for(const [i,b] of buffers.entries()){
    if(!Number.isSafeInteger(b.byteLength)||b.byteLength<1||b.byteLength>MAX_ASSET_BYTES)fail('Invalid buffer size');
    if(b.uri===undefined&&(ext!=='.glb'||i!==0||binLength<b.byteLength||binLength-b.byteLength>3))fail('Missing or inconsistent embedded buffer');
    if(b.uri!==undefined){
      if(!/^data:application\/(?:octet-stream|gltf-buffer);base64,/.test(b.uri))fail('Unsupported buffer URI');
      if(Buffer.from(b.uri.split(',')[1],'base64').length!==b.byteLength)fail('Embedded buffer size mismatch');
    }
  }
  if(binLength&&(buffers.length===0||buffers[0].uri!==undefined))fail('Unreferenced binary chunk');
  const meshes=list(doc,'meshes'),nodes=list(doc,'nodes'),skins=list(doc,'skins'),animations=list(doc,'animations');
  if(!meshes.length)fail('No mesh found');
  return {format:ext.slice(1),sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,meshes:meshes.length,nodes:nodes.length,skins:skins.length,animations:animations.map((a,i)=>typeof a.name==='string'?a.name.slice(0,120):'clip-'+i)};
}
// A policy gate, not independent legal proof. Evidence is verified by an operator.
export function validateLicense(record){
  if(!object(record)||!['CC0-1.0','CC-BY-4.0','OWNED','CUSTOM-COMMERCIAL'].includes(record.license))fail('Unapproved commercial license');
  for(const key of ['creator','source','evidence']){
    if(typeof record[key]!=='string'||!record[key].trim()||record[key].length>2048)fail('Missing or invalid '+key);
  }
  if(record.commercialUseConfirmed!==true)fail('Commercial rights require explicit confirmation');
  if(record.license==='CC-BY-4.0'&&(typeof record.attribution!=='string'||!record.attribution.trim()||record.attribution.length>2048))fail('Attribution required');
  return {license:record.license,creator:record.creator,source:record.source,evidence:record.evidence,commercialUseConfirmed:true,attribution:typeof record.attribution==='string'?record.attribution.slice(0,2048):''};
}
export function createCharacterRecord({id,name,filename,bytes,rights}){
  if(typeof id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id))fail('Invalid character ID');
  if(typeof name!=='string'||!name.trim()||name.length>120)fail('Invalid character name');
  return {schemaVersion:1,id,name:name.trim(),asset:inspectAsset(filename,bytes),rights:validateLicense(rights)};
}
