import {mkdir,writeFile} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
// Original CC0 integration fixture: textured two-joint articulated panel, not a human.
function crc32(buf){let c=0xffffffff;for(const byte of buf){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),b=Buffer.alloc(data.length+12);b.writeUInt32BE(data.length);t.copy(b,4);data.copy(b,8);b.writeUInt32BE(crc32(Buffer.concat([t,data])),8+data.length);return b;}
const h=Buffer.alloc(13);h.writeUInt32BE(2,0);h.writeUInt32BE(2,4);h[8]=8;h[9]=2;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(Buffer.from([0,240,140,30,30,90,200,0,30,200,100,240,200,40]))),chunk('IEND',Buffer.alloc(0))]);
const parts=[],views=[],accessors=[];let offset=0;
function add(bytes,target){const pad=(4-offset%4)%4;if(pad){parts.push(Buffer.alloc(pad));offset+=pad;}const index=views.length;views.push({buffer:0,byteOffset:offset,byteLength:bytes.length,...(target?{target}:{})});parts.push(bytes);offset+=bytes.length;return index;}
function acc(values,componentType,type,count,opts={},target){const size=componentType===5126?4:componentType===5123?2:1,b=Buffer.alloc(values.length*size);values.forEach((v,i)=>{if(componentType===5126)b.writeFloatLE(v,i*size);else if(componentType===5123)b.writeUInt16LE(v,i*size);else b.writeUInt8(v,i);});const i=accessors.length;accessors.push({bufferView:add(b,target),componentType,type,count,...opts});return i;}
const pos=acc([-0.6,0,0,0.6,0,0,-0.6,0.7,0,0.6,0.7,0,-0.6,1.4,0,0.6,1.4,0],5126,'VEC3',6,{min:[-0.6,0,0],max:[0.6,1.4,0]},34962);
const normal=acc(Array.from({length:6},()=>[0,0,1]).flat(),5126,'VEC3',6,{},34962);
const uv=acc([0,0,1,0,0,0.5,1,0.5,0,1,1,1],5126,'VEC2',6,{},34962);
const joints=acc([0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,0,0,1,0,0,0],5121,'VEC4',6,{},34962);
const weights=acc([1,0,0,0,1,0,0,0,0.5,0.5,0,0,0.5,0.5,0,0,1,0,0,0,1,0,0,0],5126,'VEC4',6,{},34962);
const indices=acc([0,1,2,2,1,3,2,3,4,4,3,5],5123,'SCALAR',12,{},34963);
const ident=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],inv=[...ident];inv[13]=-0.7;
const ibm=acc([...ident,...inv],5126,'MAT4',2);
const times=acc([0,0.5,1,1.5,2],5126,'SCALAR',5,{min:[0],max:[2]});
const q=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
const rotations=acc([0,0.8,0,-0.8,0].flatMap(q),5126,'VEC4',5);
const imageView=add(png);const pad=(4-offset%4)%4;if(pad)parts.push(Buffer.alloc(pad));
const binary=Buffer.concat(parts);
const doc={asset:{version:'2.0',generator:'AI Animation Studio CC0 rig fixture'},scene:0,scenes:[{nodes:[0,2]}],nodes:[{name:'RootBone',children:[1]},{name:'UpperBone',translation:[0,0.7,0]},{name:'Panel',mesh:0,skin:0}],skins:[{inverseBindMatrices:ibm,skeleton:0,joints:[0,1]}],meshes:[{primitives:[{attributes:{POSITION:pos,NORMAL:normal,TEXCOORD_0:uv,JOINTS_0:joints,WEIGHTS_0:weights},indices,material:0}]}],materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:0.8}}],textures:[{source:0}],images:[{bufferView:imageView,mimeType:'image/png'}],buffers:[{byteLength:binary.length}],bufferViews:views,accessors,animations:[{name:'Bend',samplers:[{input:times,output:rotations,interpolation:'LINEAR'}],channels:[{sampler:0,target:{node:1,path:'rotation'}}]}]};
const json=Buffer.from(JSON.stringify(doc)),padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
const glb=Buffer.alloc(28+padded.length+binary.length);glb.writeUInt32LE(0x46546c67,0);glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(padded.length,12);glb.writeUInt32LE(0x4e4f534a,16);padded.copy(glb,20);const p=20+padded.length;glb.writeUInt32LE(binary.length,p);glb.writeUInt32LE(0x004e4942,p+4);binary.copy(glb,p+8);
await mkdir('public/private/models',{recursive:true});await writeFile('public/private/models/rigged-demo.glb',glb);
doc.buffers[0].uri='data:application/octet-stream;base64,'+binary.toString('base64');doc.images=[{uri:'data:image/png;base64,'+png.toString('base64')}];
await writeFile('public/private/models/rigged-demo.gltf',JSON.stringify(doc));
