import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Vector3} from 'three';
import {bindMorphTargets} from '../src/facial/morph-binding.mjs';
import {MORPH_CHANNELS,FACIAL_DEMO,validateFacialPerformance,facialAt} from '../src/facial/expression.mjs';
function fixture(){
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));g.morphTargetsRelative=true;
 const names=[...MORPH_CHANNELS,'other'];g.morphAttributes.position=names.map((n,i)=>{const a=new Float32BufferAttribute([i===0?1:0,0,0,0,0,0,0,0,0],3);a.name=n;return a;});
 const m=new Mesh(g,new MeshBasicMaterial());return {m,map:Object.fromEntries(MORPH_CHANNELS.map(k=>[k,k]))};
}
test('real Three.js mesh binds every named channel and changes actual vertex',()=>{const {m,map}=fixture(),b=bindMorphTargets(m,map);const p=validateFacialPerformance(FACIAL_DEMO),w=facialAt(60,60,p).weights;b.apply(w);assert.equal(m.morphTargetInfluences[m.morphTargetDictionary.jawOpen],w.jawOpen);assert.ok(Math.abs(m.getVertexPosition(0,new Vector3()).x-w.jawOpen)<1e-6);b.reset();assert.equal(m.getVertexPosition(0,new Vector3()).x,0);});
test('invalid weights are atomic and unrelated morphs are untouched',()=>{const {m,map}=fixture(),b=bindMorphTargets(m,map),w=Object.fromEntries(MORPH_CHANNELS.map(k=>[k,0.4]));m.morphTargetInfluences[m.morphTargetDictionary.other]=0.7;b.apply(w);const before=m.morphTargetInfluences.slice();assert.throws(()=>b.apply({...w,blink:NaN}));assert.deepEqual(m.morphTargetInfluences,before);b.reset();assert.equal(m.morphTargetInfluences[m.morphTargetDictionary.other],0.7);});
test('reject missing, duplicate and absolute morph bindings',()=>{const {m,map}=fixture();assert.throws(()=>bindMorphTargets(m,{...map,blink:'jawOpen'}));assert.throws(()=>bindMorphTargets(m,{jawOpen:'jawOpen'}));assert.throws(()=>bindMorphTargets(m,{...map,blink:'not-found'}));m.geometry.morphTargetsRelative=false;assert.throws(()=>bindMorphTargets(m,map));});
