import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectAsset,validateLicense,createCharacterRecord,MAX_ASSET_BYTES} from '../src/studio/asset-preflight.mjs';
const json=(extras={})=>Buffer.from(JSON.stringify({asset:{version:'2.0'},meshes:[{}],...extras}));
function glb(doc,bin=Buffer.alloc(0)){
 const raw=Buffer.from(JSON.stringify(doc));const padded=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)]);
 const b=Buffer.alloc(20+padded.length+(bin.length?8+bin.length:0));b.writeUInt32LE(0x46546c67,0);b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(padded.length,12);b.writeUInt32LE(0x4e4f534a,16);padded.copy(b,20);
 if(bin.length){const p=20+padded.length;b.writeUInt32LE(bin.length,p);b.writeUInt32LE(0x004e4942,p+4);bin.copy(b,p+8);}return b;
}
const rights={license:'CC0-1.0',creator:'Studio test',source:'local fixture',evidence:'fixture declaration',commercialUseConfirmed:true};
test('self-contained JSON metadata and stable SHA',()=>{const b=json({animations:[{name:'Idle'}]});const a=inspectAsset('teacher.gltf',b);assert.equal(a.meshes,1);assert.deepEqual(a.animations,['Idle']);assert.equal(a.sha256,inspectAsset('renamed.gltf',b).sha256);assert.match(a.sha256,/^[a-f0-9]{64}$/);});
test('GLB binary header and embedded buffer',()=>{const b=glb({asset:{version:'2.0'},meshes:[{}],buffers:[{byteLength:3}]},Buffer.alloc(4));assert.equal(inspectAsset('teacher.glb',b).format,'glb');});
test('reject broken headers, lengths and version',()=>{const b=glb({asset:{version:'2.0'},meshes:[{}]});b.writeUInt32LE(1,8);assert.throws(()=>inspectAsset('a.glb',b));assert.throws(()=>inspectAsset('a.gltf',json({asset:{version:'1.0'}})));assert.throws(()=>inspectAsset('a.glb',Buffer.alloc(20)));});
test('reject external, relative and nested resource URIs',()=>{for(const uri of ['https://x/a.bin','../a.bin','file:///etc/passwd','//x/a','%2e%2e/a','data:text/html;base64,YQ=='])assert.throws(()=>inspectAsset('a.gltf',json({images:[{uri}]})));assert.throws(()=>inspectAsset('a.gltf',json({extensions:{test:{uri:'http://127.0.0.1/'}}})));});
test('allow embedded buffer but reject mismatched size',()=>{const uri='data:application/octet-stream;base64,YWJj';assert.equal(inspectAsset('a.gltf',json({buffers:[{uri,byteLength:3}]})).meshes,1);assert.throws(()=>inspectAsset('a.gltf',json({buffers:[{uri,byteLength:4}]})));});
test('reject empty, oversized and unsupported assets',()=>{assert.throws(()=>inspectAsset('a.obj',json()));assert.throws(()=>inspectAsset('a.gltf',Buffer.alloc(0)));assert.throws(()=>inspectAsset('a.glb',Buffer.alloc(MAX_ASSET_BYTES+1)));assert.throws(()=>inspectAsset('a.gltf',json({meshes:[]})));});
test('reject unsupported required extension',()=>assert.throws(()=>inspectAsset('a.gltf',json({extensionsRequired:['KHR_draco_mesh_compression']}))));
test('commercial approval and attribution are explicit',()=>{assert.equal(validateLicense(rights).license,'CC0-1.0');for(const r of [{...rights,license:'CC-BY-NC-4.0'},{...rights,commercialUseConfirmed:false},{...rights,evidence:''},{...rights,license:'CC-BY-4.0'}])assert.throws(()=>validateLicense(r));assert.equal(validateLicense({...rights,license:'CC-BY-4.0',attribution:'Artist / CC BY 4.0'}).attribution,'Artist / CC BY 4.0');});
test('character record includes content fingerprint and provenance',()=>{const c=createCharacterRecord({id:'teacher-01',name:'Teacher',filename:'a.gltf',bytes:json(),rights});assert.equal(c.schemaVersion,1);assert.equal(c.asset.meshes,1);assert.equal(c.rights.creator,'Studio test');assert.throws(()=>createCharacterRecord({id:'../bad',name:'Bad',filename:'a.gltf',bytes:json(),rights}));});
