import React,{useEffect,useLayoutEffect,useState,useMemo} from 'react';
import {AbsoluteFill,staticFile,useCurrentFrame,useVideoConfig,useDelayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AnimationMixer,Box3,Vector3,LoadingManager} from 'three';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {modelPath,clipTime} from './model-path.mjs';
function dispose(scene){const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.skeleton)skeletons.add(o.skeleton);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);});geometries.forEach(g=>g.dispose());materials.forEach(m=>{for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose();});textures.forEach(t=>{t.dispose();if(typeof t.image?.close==='function')t.image.close();});skeletons.forEach(s=>s.dispose());}
function Model({gltf,animationIndex}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const scene=useMemo(()=>cloneSkeleton(gltf.scene),[gltf]);
 const {center,scale,mixer,clip,action}=useMemo(()=>{
  const box=new Box3().setFromObject(scene),center=box.getCenter(new Vector3()),size=box.getSize(new Vector3()),extent=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(extent)||extent<1e-8||!center.toArray().every(Number.isFinite))throw new Error('Invalid model bounds');
  const mixer=new AnimationMixer(scene),clip=gltf.animations[animationIndex];
  if(gltf.animations.length&&!clip)throw new Error('Animation index out of range');
  return {center,scale:2.7/extent,mixer,clip,action:clip?mixer.clipAction(clip):null};
 },[gltf,scene,animationIndex]);
 useLayoutEffect(()=>{if(action){action.reset().play();mixer.setTime(clipTime(frame,fps,clip.duration));}},[action,mixer,clip,frame,fps]);
 useEffect(()=>()=>{mixer.stopAllAction();mixer.uncacheRoot(scene);},[mixer,scene]);
 useEffect(()=>()=>{const skeletons=new Set();scene.traverse(o=>{if(o.skeleton)skeletons.add(o.skeleton);});skeletons.forEach(s=>s.dispose());},[scene]);
 return <group rotation={[0,clip?0:frame/fps*0.8,0]}><group scale={scale}><group position={[-center.x,-center.y,-center.z]}><primitive object={scene} dispose={null}/></group></group></group>;
}
function LoadedPreview({modelFile,animationIndex}){
 const {width,height}=useVideoConfig(),{delayRender,continueRender,cancelRender}=useDelayRender();
 const [handle]=useState(()=>delayRender('Load approved local model'));
 const [asset,setAsset]=useState(null);
 useEffect(()=>{
  let active=true,loaded=null;const controller=new AbortController();
  async function load(){
   const path=modelPath(modelFile),r=await fetch(staticFile(path),{signal:controller.signal});
   if(!r.ok)throw new Error('Model not available: '+r.status);
   const bytes=await r.arrayBuffer();
   if(bytes.byteLength===0||bytes.byteLength>50*1024*1024)throw new Error('Invalid model size');
   const expected=path.split('/').pop().split('.')[0];
   if(expected!=='demo'&&expected!=='rigged-demo'){
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
    if(hash!==expected)throw new Error('Model fingerprint mismatch');
   }
   const manager=new LoadingManager();
   manager.setURLModifier(url=>{if(/^data:(?:application\/(?:octet-stream|gltf-buffer)|image\/png);base64,/.test(url)||url.startsWith('blob:'+window.location.origin+'/'))return url;throw new Error('External loader resource blocked');});
   const gltf=await new GLTFLoader(manager).parseAsync(bytes,'');
   if(!active){dispose(gltf.scene);return;}
   loaded=gltf;setAsset(gltf);
  }
  load().catch(e=>{if(active)cancelRender(e);});
  return ()=>{active=false;controller.abort();if(loaded)dispose(loaded.scene);continueRender(handle);};
 },[modelFile,handle,continueRender,cancelRender]);
 useLayoutEffect(()=>{if(asset)continueRender(handle);},[asset,handle,continueRender]);
 return <AbsoluteFill style={{background:'#16242d'}}>{asset?<ThreeCanvas width={width} height={height} camera={{position:[0,0.4,6.6],fov:36}}><color attach="background" args={['#16242d']}/><ambientLight intensity={1.3}/><directionalLight position={[3,4,5]} color="#ffe1b3" intensity={3}/><directionalLight position={[-3,2,-2]} color="#a6d9ff" intensity={2}/><Model gltf={asset} animationIndex={animationIndex}/></ThreeCanvas>:null}</AbsoluteFill>;
}
export function ModelPreview({modelFile,animationIndex=0}){
 if(!Number.isInteger(animationIndex)||animationIndex<0)throw new Error('Invalid animation index');
 return <LoadedPreview key={modelPath(modelFile)} modelFile={modelFile} animationIndex={animationIndex}/>;
}
