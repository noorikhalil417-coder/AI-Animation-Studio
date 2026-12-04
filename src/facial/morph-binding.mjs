import {MORPH_CHANNELS,SPEECH_CHANNELS} from './expression.mjs';
// Explicit per-mesh mapping; no guesses about arbitrary model target names.
// The caller owns animation tracks and must prevent competing writers.
export function bindMorphTargets(mesh,mapping,{required=MORPH_CHANNELS}={}){
 const dict=mesh?.morphTargetDictionary,influences=mesh?.morphTargetInfluences;
 if(!mesh?.isMesh||!dict||!Array.isArray(influences)||mesh.geometry?.morphTargetsRelative!==true)throw new Error('Expected mesh with relative morph targets');
 if(!mapping||typeof mapping!=='object'||Array.isArray(mapping))throw new Error('Invalid mapping');
 if(!Array.isArray(required)||required.some(k=>!MORPH_CHANNELS.includes(k)))throw new Error('Invalid required channels');
 for(const k of required)if(!Object.hasOwn(mapping,k))throw new Error('Missing channel '+k);
 const indices=new Set(),bindings=[];
 for(const [channel,name] of Object.entries(mapping)){
  if(!MORPH_CHANNELS.includes(channel)||typeof name!=='string'||!Object.hasOwn(dict,name))throw new Error('Unknown morph channel or target: '+channel);
  const i=dict[name];
  if(!Number.isInteger(i)||i<0||i>=influences.length||indices.has(i))throw new Error('Invalid or duplicate morph target');
  indices.add(i);bindings.push([channel,i]);
 }
 if(!bindings.length)throw new Error('Empty morph mapping');
 return Object.freeze({
  channels:Object.freeze(bindings.map(([k])=>k)),
  apply(weights){
   // Validate all inputs before changing a mesh (atomic failure).
   for(const [k] of bindings)if(!weights||!Object.hasOwn(weights,k)||!Number.isFinite(weights[k])||weights[k]<0||weights[k]>1)throw new Error('Invalid weight '+k);
   for(const [k,i] of bindings)influences[i]=weights[k];
  },
  reset(){for(const [,i] of bindings)influences[i]=0;}
 });
}
export {SPEECH_CHANNELS};
