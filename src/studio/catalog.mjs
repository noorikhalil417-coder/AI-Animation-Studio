import {validateLicense} from './asset-preflight.mjs';
export function catalogEntry(record){
 const {asset,rights}=record??{};
 if(!asset||!['glb','gltf'].includes(asset.format)||!/^[a-f0-9]{64}$/.test(asset.sha256)||!Array.isArray(asset.animations))throw new Error('Invalid asset record');
 return {id:asset.sha256,modelFile:'private/models/'+asset.sha256+'.'+asset.format,animations:[...asset.animations],skins:asset.skins,images:asset.images??0,rights:validateLicense(rights)};
}
