import {secondsToFrames} from '../timing.mjs';
export const SHAPES=Object.freeze(['A','B','C','D','E','F','G','H','X']);
// Rhubarb shape labels, NOT phoneme labels. Values are rig-independent artistic controls.
const mouths={A:[0,0.12,0,1,0,0],B:[0.1,0.55,0,0,0,0],C:[0.36,0.65,0,0,0,0],D:[0.92,0.35,0,0,0,0],E:[0.48,0.12,0.7,0,0,0],F:[0.22,0.08,1,0,0,0],G:[0.12,0.4,0,0,1,0],H:[0.35,0.4,0,0,0,1],X:[0.03,0.2,0,0,0,0]};
const keys=['jawOpen','mouthWide','mouthRound','lipClose','lipBite','tongueUp'];
const gestures={explain:[0.55,0.65,0.25,0.12],emphasis:[0.38,0.85,0.05,0.55],question:[0.65,0.7,0.4,0.22],point:[0.35,0.4,0.15,0.85]};
const rest=[0.1,0.18,0,0.35];
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function events(list,duration,kind){
 if(!Array.isArray(list)||list.length>10000)throw new TypeError('Invalid '+kind+' timeline');
 let end=0;
 return list.map(e=>{
  if(!e||!Number.isFinite(e.start)||!Number.isFinite(e.end)||e.start<end||e.end<=e.start||e.end>duration)throw new RangeError('Invalid or overlapping '+kind+' cue');
  end=e.end;
  if(kind==='mouth'){if(!SHAPES.includes(e.shape))throw new Error('Unknown mouth shape');return {start:e.start,end:e.end,shape:e.shape};}
  if(!Object.hasOwn(gestures,e.kind)||!Number.isFinite(e.strength)||e.strength<0||e.strength>1)throw new Error('Invalid gesture');
  return {start:e.start,end:e.end,kind:e.kind,strength:e.strength};
 });
}
export function validatePerformance(input){
 const {durationSeconds,audioFile='',language='prs',mouthCues=[],gestureCues=[]}=input??{};
 if(!Number.isFinite(durationSeconds)||durationSeconds<1||durationSeconds>60)throw new RangeError('Duration must be 1–60 seconds');
 if(!['prs','ps','en'].includes(language))throw new Error('Unsupported language tag');
 if(typeof audioFile!=='string'||(audioFile!==''&&!/^private\/[A-Za-z0-9_-]+\.(wav|mp3|m4a|aac)$/i.test(audioFile)))throw new Error('Only local approved audio is allowed');
 return {durationSeconds,durationInFrames:secondsToFrames(durationSeconds),audioFile,language,mouthCues:events(mouthCues,durationSeconds,'mouth'),gestureCues:events(gestureCues,durationSeconds,'gesture')};
}
function activeIndex(events,t){let lo=0,hi=events.length;while(lo<hi){const m=(lo+hi)>>1;if(events[m].start<=t)lo=m+1;else hi=m;}const i=lo-1;return i>=0&&t<events[i].end?i:-1;}
export function faceAt(cues,t){
 const i=activeIndex(cues,t);let v=mouths.X;
 if(i>=0){
  const c=cues[i],p=cues[i-1],n=cues[i+1];
  const ramp=Math.min(0.035,(c.end-c.start)/3);
  const from=p&&Math.abs(p.end-c.start)<1e-8?mouths[p.shape]:mouths.X;
  const to=n&&Math.abs(n.start-c.end)<1e-8?mouths[n.shape]:mouths.X;
  v=mouths[c.shape];
  // Anticipation and release are bounded; preserve a real closed-lip plateau for A.
  if(t-c.start<ramp)v=lerp(from,v,smooth((t-c.start)/ramp));
  else if((!n||n.start>c.end+1e-8)&&c.end-t<ramp)v=lerp(v,to,smooth(1-(c.end-t)/ramp));
 }
 return Object.fromEntries(keys.map((k,i)=>[k,v[i]]));
}
export function gestureAt(cues,t){
 const i=activeIndex(cues,t);
 if(i<0)return {shoulder:rest[0],elbow:rest[1],wrist:rest[2],fingerCurl:rest[3],point:0};
 const c=cues[i],u=(t-c.start)/(c.end-c.start),w=smooth(Math.min(u,1-u)*4)*c.strength;
 const a=lerp(rest,gestures[c.kind],w);
 return {shoulder:a[0],elbow:a[1],wrist:a[2],fingerCurl:a[3],point:c.kind==='point'?w:0};
}
export function performanceAt(frame,fps,performance){
 if(!Number.isInteger(frame)||frame<0||!Number.isFinite(fps)||fps<=0)throw new RangeError('Invalid frame');
 const t=frame/fps,face=faceAt(performance.mouthCues,t),hand=gestureAt(performance.gestureCues,t);
 const blinkCenter=[1.43,4.27,7.88,11.1,14.9,18.3,22.7,26.2,30.9,35,39.2,44,48,53.1,57.4];
 const blink=Math.max(0,...blinkCenter.map(b=>1-Math.abs(t-b)/0.11));
 return {face,hand,eyes:1-0.94*blink,headYaw:0.045*Math.sin(t*0.8),headRoll:0.035*Math.sin(t*0.6),breath:0.014*Math.sin(t*1.7)};
}
export const LAB_DEMO={durationSeconds:6,language:'prs',audioFile:'',mouthCues:[{start:0.45,end:0.8,shape:'A'},{start:0.8,end:1.2,shape:'D'},{start:1.2,end:1.6,shape:'F'},{start:1.6,end:1.9,shape:'G'},{start:2.5,end:2.9,shape:'B'},{start:2.9,end:3.3,shape:'H'},{start:3.3,end:3.8,shape:'E'},{start:4.2,end:4.55,shape:'A'},{start:4.55,end:5.1,shape:'C'}],gestureCues:[{start:0.45,end:2.0,kind:'explain',strength:0.85},{start:2.5,end:3.8,kind:'emphasis',strength:0.75},{start:4.15,end:5.5,kind:'point',strength:0.7}]};
