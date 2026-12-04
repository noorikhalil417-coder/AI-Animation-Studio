const signature=Buffer.from([137,80,78,71,13,10,26,10]);
export const MAX_TEXTURE_BYTES=8*1024*1024;
export const MAX_TEXTURE_PIXELS=16*1024*1024;
export function pngInfo(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<33||bytes.length>MAX_TEXTURE_BYTES||!bytes.subarray(0,8).equals(signature)||bytes.readUInt32BE(8)!==13||bytes.toString('ascii',12,16)!=='IHDR')throw new Error('Invalid PNG header or size');
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
 if(width<1||height<1||width>2048||height>2048)throw new Error('PNG dimensions exceed budget');
 // Only 8-bit RGB/RGBA, non-interlaced, in this limited preview.
 if(bytes[24]!==8||![2,6].includes(bytes[25])||bytes[26]!==0||bytes[27]!==0||bytes[28]!==0)throw new Error('Unsupported PNG format');
 let p=8,seenData=false,ended=false;
 while(p+12<=bytes.length){
  const n=bytes.readUInt32BE(p),type=bytes.toString('ascii',p+4,p+8);
  if(n>bytes.length-p-12)throw new Error('Truncated PNG chunk');
  if(!['IHDR','IDAT','IEND','sRGB','gAMA','cHRM','pHYs','sBIT'].includes(type))throw new Error('Unsupported PNG chunk');
  if(type==='IHDR'&&p!==8)throw new Error('Duplicate PNG header');
  if(type==='IDAT')seenData=true;
  p+=n+12;
  if(type==='IEND'){if(n!==0||p!==bytes.length)throw new Error('Invalid PNG end');ended=true;break;}
 }
 if(!seenData||!ended)throw new Error('Incomplete PNG');
 return {width,height,pixels:width*height};
}
function decode(uri,prefix){
 if(typeof uri!=='string'||!uri.startsWith(prefix))throw new Error('Unsupported embedded URI');
 const text=uri.slice(prefix.length),b=Buffer.from(text,'base64');
 if(b.toString('base64')!==text)throw new Error('Non-canonical base64');
 return b;
}
export function checkTextures(doc,bin){
 const images=doc.images??[],textures=doc.textures??[];
 if(!Array.isArray(images)||!Array.isArray(textures)||images.length>16||textures.length>32)throw new Error('Texture count exceeds budget');
 let pixels=0,totalBytes=0;
 for(const image of images){
  if(!image||typeof image!=='object')throw new Error('Invalid image');
  let bytes;
  if(image.uri!==undefined){
   if(image.bufferView!==undefined)throw new Error('Ambiguous image source');
   bytes=decode(image.uri,'data:image/png;base64,');
  }else{
   if(image.mimeType!=='image/png'||!Number.isInteger(image.bufferView))throw new Error('Only embedded PNG textures are supported');
   const view=doc.bufferViews?.[image.bufferView],buffer=doc.buffers?.[view?.buffer];
   if(!view||!buffer||!Number.isInteger(view.byteLength)||view.byteLength<1||view.byteLength>MAX_TEXTURE_BYTES)throw new Error('Invalid image buffer view');
   const start=view.byteOffset??0;
   if(!Number.isSafeInteger(start)||start<0||start+view.byteLength>buffer.byteLength)throw new Error('Invalid image range');
   const source=buffer.uri===undefined?bin:decode(buffer.uri,buffer.uri.startsWith('data:application/gltf-buffer;')?'data:application/gltf-buffer;base64,':'data:application/octet-stream;base64,');
   if(!source||start+view.byteLength>source.length)throw new Error('Missing image bytes');
   bytes=source.subarray(start,start+view.byteLength);
  }
  pixels+=pngInfo(bytes).pixels;totalBytes+=bytes.length;
  if(pixels>MAX_TEXTURE_PIXELS||totalBytes>32*1024*1024)throw new Error('Aggregate texture budget exceeded');
 }
 return {images:images.length,texturePixels:pixels};
}
