import {mkdir,writeFile} from 'node:fs/promises';
const dir='public/private/models';
await mkdir(dir,{recursive:true});
// Original untextured asymmetric tetrahedron, plus one looping rotation clip.
// CC0 fixture, not a production character.
const positions=[0,1,0,-0.8,-0.6,0.6,0.9,-0.6,0.4,0,-0.6,-0.8];
const indices=[0,2,1,0,3,2,0,1,3,1,2,3];
const times=[0,1,2];
const rotations=[0,0,0,1,0,1,0,0,0,0,0,-1];
const binary=Buffer.alloc(positions.length*4+indices.length*2+times.length*4+rotations.length*4);
let o=0;for(const x of positions){binary.writeFloatLE(x,o);o+=4;}for(const x of indices){binary.writeUInt16LE(x,o);o+=2;}for(const x of [...times,...rotations]){binary.writeFloatLE(x,o);o+=4;}
const doc={asset:{version:'2.0',generator:'AI Animation Studio CC0 fixture'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Demo',mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0},indices:1,material:0}]}],materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[0.9,0.42,0.12,1],metallicFactor:0,roughnessFactor:0.6}}],buffers:[{byteLength:binary.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:48,target:34962},{buffer:0,byteOffset:48,byteLength:24,target:34963},{buffer:0,byteOffset:72,byteLength:12},{buffer:0,byteOffset:84,byteLength:48}],accessors:[{bufferView:0,componentType:5126,count:4,type:'VEC3',min:[-0.8,-0.6,-0.8],max:[0.9,1,0.6]},{bufferView:1,componentType:5123,count:12,type:'SCALAR'},{bufferView:2,componentType:5126,count:3,type:'SCALAR',min:[0],max:[2]},{bufferView:3,componentType:5126,count:3,type:'VEC4'}],animations:[{name:'Rotate',samplers:[{input:2,output:3,interpolation:'LINEAR'}],channels:[{sampler:0,target:{node:0,path:'rotation'}}]}]};
const json=Buffer.from(JSON.stringify(doc));const padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
const glb=Buffer.alloc(28+padded.length+binary.length);glb.writeUInt32LE(0x46546c67,0);glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(padded.length,12);glb.writeUInt32LE(0x4e4f534a,16);padded.copy(glb,20);const p=20+padded.length;glb.writeUInt32LE(binary.length,p);glb.writeUInt32LE(0x004e4942,p+4);binary.copy(glb,p+8);
await writeFile(dir+'/demo.glb',glb);
doc.buffers[0].uri='data:application/octet-stream;base64,'+binary.toString('base64');
await writeFile(dir+'/demo.gltf',JSON.stringify(doc));

await import('./create-rigged-fixtures.mjs');
