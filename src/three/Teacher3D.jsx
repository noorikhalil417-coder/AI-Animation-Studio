import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame,useVideoConfig} from 'remotion';
import {threePose} from './pose.mjs';

const skin='#c98e65', tunic='#e5cdaa', vest='#644333', beard='#a5a29b', cap='#c0aa82';
function Ball({position,scale,color,rotation=[0,0,0]}){
 return <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={color} roughness={0.76}/></mesh>;
}
function Box({position,scale,color}){
 return <mesh position={position} scale={scale} castShadow receiveShadow><boxGeometry args={[1,1,1]}/><meshStandardMaterial color={color} roughness={0.85}/></mesh>;
}
function DetailedHand({side,hand}){
 const curl=hand.fingerCurl;
 return <group position={[0,-0.43,0.04]} rotation={[hand.wrist,0,0]}>
  <Ball position={[0,-0.08,0]} scale={[0.14,0.15,0.075]} color={skin}/>
  {[0,1,2,3].map(i=>{const bend=i===0?curl*(1-hand.point):curl;return <group key={i} position={[side*(0.092-i*0.058),-0.19,0]} rotation={[bend*1.25,0,0]}><Ball position={[0,-0.055,0]} scale={[0.028,0.071,0.028]} color={skin}/><group position={[0,-0.105,0]} rotation={[bend*0.8,0,0]}><Ball position={[0,-0.044,0]} scale={[0.025,0.057,0.025]} color={skin}/></group></group>;})}
  <group position={[side*0.13,-0.055,0]} rotation={[0,0,side*0.7]}><Ball position={[side*0.045,-0.04,0]} scale={[0.05,0.09,0.042]} color={skin}/></group>
 </group>;
}
function Arm({side,angle,hand}){
 if(hand)return <group position={[side*0.56,1.05,0]} rotation={[0,0,side*angle]}>
  <mesh position={[0,-0.25,0]} castShadow><capsuleGeometry args={[0.17,0.38,5,12]}/><meshStandardMaterial color={tunic}/></mesh>
  <group position={[0,-0.49,0]} rotation={[-hand.elbow,0,side*0.12]}><mesh position={[0,-0.2,0]} castShadow><capsuleGeometry args={[0.13,0.32,5,12]}/><meshStandardMaterial color={tunic}/></mesh><DetailedHand side={side} hand={hand}/></group>
 </group>;
 return <group position={[side*0.56,1.05,0]} rotation={[0,0,side*angle]}>
  <mesh position={[side*0.13,-0.43,0]} castShadow><capsuleGeometry args={[0.19,0.65,5,12]}/><meshStandardMaterial color={tunic}/></mesh>
  <Ball position={[side*0.13,-0.91,0.02]} scale={[0.16,0.23,0.14]} color={skin}/>
 </group>;
}
export function Teacher({pose}){
 const e=pose.expression??{},g=pose.gaze??{x:0,y:0};
 const browY=0.24+0.075*(e.browRaise??0)+0.04*(e.browInnerUp??0)-0.055*(e.browLower??0);
 const browAngle=0.1-0.55*(e.browInnerUp??0)+0.55*(e.browLower??0);
 return <group position={[0,pose.bodyY,0]}>
  {[-1,1].map(s=><group key={s}><Ball position={[s*0.25,-0.22,0]} scale={[0.22,0.71,0.23]} color={tunic}/><Ball position={[s*0.25,-0.85,0.12]} scale={[0.25,0.15,0.38]} color="#342828"/></group>)}
  <Arm side={-1} angle={0.15}/><Arm side={1} angle={pose.armRoll} hand={pose.hand}/>
  <Ball position={[0,0.73,0]} scale={[0.67,0.94,0.38]} color={tunic}/>
  {[-1,1].map(s=><Ball key={s} position={[s*0.29,0.73,0.29]} scale={[0.28,0.79,0.17]} color={vest}/>)}
  <Ball position={[0,1.61,0]} scale={[0.19,0.29,0.19]} color={skin}/>
  <group position={[0,2.1,0]} rotation={[0,pose.headYaw,pose.headRoll]}>
   <Ball position={[0,0,0]} scale={[0.57,0.67,0.5]} color={skin}/>
   {[-1,1].map(s=><group key={s}>
    <Ball position={[s*0.53,-0.02,0]} scale={[0.13,0.21,0.13]} color={skin}/>
    <group position={[s*0.22,0.08,0.43]} scale={[1,pose.blink,1]}>
     <Ball position={[0,0,0]} scale={[0.13,0.095,0.075]} color="#fff4e6"/>
     <Ball position={[0.05*g.x,0.027*g.y,0.063]} scale={[0.053,0.055,0.027]} color="#392a25"/>
    </group>
    <Ball position={[s*0.22,browY,0.43]} scale={[0.145,0.038,0.047]} color="#77716b" rotation={[0,0,s*browAngle]}/>
    {pose.expression?<Ball position={[s*0.36,-0.095+0.035*(e.cheekRaise??0),0.34]} scale={[0.14,0.075+0.025*(e.cheekRaise??0),0.11]} color={skin}/>:null}
    <Ball position={[s*0.19,-0.19,0.42]} scale={[0.23,0.11,0.11]} color={beard} rotation={[0,0,s*0.12]}/>
   </group>)}
   <Ball position={[0,-0.04,0.51]} scale={[0.105,0.17,0.15]} color={skin}/>
   <Ball position={[0,-0.39,0.20]} scale={[0.45,0.39,0.36]} color={beard}/>
   <Ball position={[0,-0.28,0.535]} scale={[pose.mouth[0],pose.mouth[1],0.035]} color="#592c29"/>
   {pose.expression?[-1,1].map(s=>{const smile=e.smile??0,frown=e.frown??0;return <Ball key={s} position={[s*(pose.mouth[0]+0.012),-0.28+0.065*(smile-frown),0.53]} rotation={[0,0,s*(smile-frown)*0.45]} scale={[0.015+0.045*Math.max(smile,frown),0.012,0.02]} color="#592c29"/>;}):null}
   {pose.face?.lipBite>0.3?<Ball position={[0,-0.25,0.565]} scale={[0.10,0.022,0.018]} color="#fff4e6"/>:null}
   {pose.face?.tongueUp>0.3?<Ball position={[0,-0.29,0.569]} scale={[0.045,0.021,0.016]} color="#c47270"/>:null}
   <mesh position={[0,0.49,0]} castShadow><cylinderGeometry args={[0.55,0.58,0.19,32]}/><meshStandardMaterial color={cap} roughness={1}/></mesh>
   <Ball position={[0,0.60,0]} scale={[0.52,0.15,0.48]} color={cap}/>
  </group>
 </group>;
}
export function Classroom(){
 return <>
  <color attach="background" args={['#20333b']}/>
  <ambientLight intensity={0.65}/>
  <directionalLight position={[3,6,5]} intensity={3} color="#ffe0ab" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={5} shadow-camera-bottom={-4} shadow-normalBias={0.035}/>
  <directionalLight position={[-4,3,-2]} intensity={1.4} color="#b4d7f0"/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.02,0]} receiveShadow><planeGeometry args={[40,40]}/><meshStandardMaterial color="#68503c" roughness={0.9}/></mesh>
  <Box position={[0,2,-2.5]} scale={[9,7,0.25]} color="#a28d6e"/>
  <Box position={[0,1.9,-2.31]} scale={[5.8,2.9,0.1]} color="#926b45"/>
  <Box position={[0,1.9,-2.22]} scale={[5.45,2.55,0.1]} color="#294b42"/>
  {[-2.8,2.8].map(x=><Box key={x} position={[x,0.3,-1.6]} scale={[0.65,1.5,0.65]} color="#79583b"/>)}
 </>;
}
export function Teacher3D({audioFile,cues}){
 const frame=useCurrentFrame(),{width,height,fps}=useVideoConfig(),p=threePose(frame,fps,cues);
 return <AbsoluteFill style={{background:'#20333b'}}>
 {audioFile?<Html5Audio src={staticFile(audioFile)}/>:null}
 <ThreeCanvas width={width} height={height} shadows camera={{fov:36,position:[0,1.0,8.7]}} gl={{antialias:true}}>
  <Classroom/>
  <group position={[p.cameraX,0,8.7-p.cameraZ]}><Teacher pose={p}/></group>
 </ThreeCanvas>
 <div style={{position:'absolute',bottom:62,left:0,right:0,textAlign:'center',color:'#f9e4c2',fontFamily:'Arial,sans-serif',fontSize:34,letterSpacing:3,textShadow:'0 2px 6px #000'}}>AI ANIMATION STUDIO · 3D PROTOTYPE</div>
 </AbsoluteFill>;
}
