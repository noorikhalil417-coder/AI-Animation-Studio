import {LAB_DEMO,validatePerformance,performanceAt} from '../motion-lab/timeline.mjs';
export const EMOTIONS=Object.freeze(['neutral','joy','sadness','anger','fear','surprise']);
export const SPEECH_CHANNELS=Object.freeze(['jawOpen','mouthWide','mouthRound','lipClose','lipBite','tongueUp']);
const expressionKeys=['browRaise','browInnerUp','browLower','eyeWide','eyeSquint','cheekRaise','smile','frown'];
export const MORPH_CHANNELS=Object.freeze([...SPEECH_CHANNELS,...expressionKeys,'blink']);
const presets={
 neutral:[0,0,0,0,0,0,0,0],
 joy:[0.18,0,0,0,0.3,0.75,0.85,0],
 sadness:[0.08,0.72,0,0,0.12,0,0,0.7],
 anger:[0,0,0.78,0,0.4,0.12,0,0.42],
 fear:[0.52,0.64,0.1,0.75,0,0,0,0.24],
 surprise:[0.82,0.2,0,0.85,0,0,0,0]
};
const unit=x=>Number.isFinite(x)&&x>=0&&x<=1;
const signed=x=>Number.isFinite(x)&&x>=-1&&x<=1;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
function validateCues(list,duration,kind){
 if(!Array.isArray(list)||list.length>600)throw new Error('Invalid '+kind+' cues');
 let previous=0;
 return list.map(c=>{
  if(!c||!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<previous||c.end<=c.start||c.end>duration)throw new Error('Invalid or overlapping '+kind+' cue');
  previous=c.end;
  if(kind==='emotion'){
   if(!EMOTIONS.includes(c.emotion)||!unit(c.intensity))throw new Error('Invalid emotion or intensity');
   return {start:c.start,end:c.end,emotion:c.emotion,intensity:c.intensity};
  }
  if(!signed(c.x)||!signed(c.y))throw new Error('Invalid gaze target');
  return {start:c.start,end:c.end,x:c.x,y:c.y};
 });
}
export function validateFacialPerformance(input){
 const p=validatePerformance(input);
 return {...p,emotionCues:validateCues(input?.emotionCues??[],p.durationSeconds,'emotion'),gazeCues:validateCues(input?.gazeCues??[],p.durationSeconds,'gaze')};
}
function active(cues,t){
 let lo=0,hi=cues.length;
 while(lo<hi){const m=(lo+hi)>>1;if(cues[m].start<=t)lo=m+1;else hi=m;}
 const c=cues[lo-1];return c&&t<c.end?c:null;
}
function envelope(c,t,maxFade){
 const fade=Math.min(maxFade,(c.end-c.start)/3);
 return smooth(Math.min(t-c.start,c.end-t)/fade);
}
export function expressionAt(cues,t){
 const c=active(cues,t),strength=c?c.intensity*envelope(c,t,0.18):0;
 return Object.fromEntries(expressionKeys.map((k,i)=>[k,(c?presets[c.emotion][i]:0)*strength]));
}
export function gazeAt(cues,t){
 const c=active(cues,t);if(!c)return {x:0,y:0};
 const w=envelope(c,t,0.15);return {x:c.x*w,y:c.y*w};
}
export function facialAt(frame,fps,p){
 const m=performanceAt(frame,fps,p),t=frame/fps,e=expressionAt(p.emotionCues,t),gaze=gazeAt(p.gazeCues,t);
 // Preserve every speech channel exactly. Reduce mouth-corner expression during closure,
 // rounding and lip bite. Upper-face expression remains independent of speech.
 const oralGuard=1-Math.max(m.face.lipClose,m.face.mouthRound*0.8,m.face.lipBite*0.7);
 const weights={...m.face,...e,smile:e.smile*oralGuard,frown:e.frown*oralGuard,blink:clamp((1-m.eyes)/0.94)};
 const eyeOpen=Math.max(0.06,Math.min(1.35,m.eyes*(1+0.35*e.eyeWide-0.35*e.eyeSquint)));
 return {...m,weights,gaze,eyeOpen};
}
export const FACIAL_DEMO={...LAB_DEMO,emotionCues:[
 {start:0,end:1,emotion:'joy',intensity:0.9},
 {start:1,end:2,emotion:'sadness',intensity:0.85},
 {start:2,end:3,emotion:'anger',intensity:0.75},
 {start:3,end:4,emotion:'fear',intensity:0.8},
 {start:4,end:5,emotion:'surprise',intensity:0.9},
 {start:5,end:6,emotion:'neutral',intensity:1}
],gazeCues:[{start:1,end:2,x:-0.65,y:-0.3},{start:3,end:4,x:0.7,y:0.3}]};
