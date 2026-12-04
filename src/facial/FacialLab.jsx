import React,{useMemo} from 'react';
import {AbsoluteFill,Html5Audio,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Teacher,Classroom} from '../three/Teacher3D.jsx';
import {validateFacialPerformance,facialAt} from './expression.mjs';
export function FacialLab(props){
 const frame=useCurrentFrame(),{width,height,fps}=useVideoConfig();
 const p=useMemo(()=>validateFacialPerformance(props),[props.durationSeconds,props.audioFile,props.language,props.mouthCues,props.gestureCues,props.emotionCues,props.gazeCues]);
 const m=facialAt(frame,fps,p),f=m.weights;
 const mouth=[0.11+0.12*f.mouthWide-0.045*f.mouthRound,Math.max(0.012,0.022+0.13*f.jawOpen-0.02*f.lipClose)];
 const pose={bodyY:m.breath,headYaw:m.headYaw,headRoll:m.headRoll,blink:m.eyeOpen,mouth,armRoll:m.hand.shoulder,hand:m.hand,face:m.face,expression:f,gaze:m.gaze};
 return <AbsoluteFill style={{background:'#20333b'}}>
 {p.audioFile?<Html5Audio src={staticFile(p.audioFile)}/>:null}
 <ThreeCanvas width={width} height={height} shadows camera={{fov:36,position:[0,1.98,4.6]}} gl={{antialias:true}}><Classroom/><Teacher pose={pose}/></ThreeCanvas>
 <div style={{position:'absolute',bottom:62,left:0,right:0,textAlign:'center',color:'#f9e4c2',fontFamily:'Arial',fontSize:35}}>FACIAL EXPRESSION LAB · PROTOTYPE</div>
 </AbsoluteFill>;
}
