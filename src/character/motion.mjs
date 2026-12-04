import {secondsToFrames} from '../timing.mjs';
export const SHAPES = Object.freeze(['rest','A','E','O','M']);
export const DEMO = Object.freeze({
  durationSeconds:6, audioFile:'',
  cues:Object.freeze([
    {start:0.4,end:0.7,shape:'M'},{start:0.7,end:1.0,shape:'A'},
    {start:1.0,end:1.3,shape:'E'},{start:1.3,end:1.65,shape:'O'},
    {start:2.0,end:2.4,shape:'A'},{start:2.4,end:2.7,shape:'M'},
    {start:2.7,end:3.1,shape:'E'},{start:3.1,end:3.5,shape:'O'},
    {start:4.0,end:4.4,shape:'A'},{start:4.4,end:4.7,shape:'E'},
    {start:4.7,end:5.0,shape:'M'}
  ])
});
export function validateInput(input) {
  const {durationSeconds,audioFile='',cues=[]}=input;
  if (!Number.isFinite(durationSeconds)||durationSeconds<1||durationSeconds>60) throw new RangeError('Duration must be 1–60 seconds');
  if (typeof audioFile!=='string'||(audioFile!==''&&!/^private\/[A-Za-z0-9_-]+\.(mp3|wav|m4a|aac)$/i.test(audioFile))) throw new Error('Use an audio filename under public/private/');
  if (!Array.isArray(cues)||cues.length>10000) throw new TypeError('Invalid cue list');
  let previousEnd=0;
  for(const cue of cues){
    if (!cue||!Number.isFinite(cue.start)||!Number.isFinite(cue.end)||cue.start<previousEnd||cue.end<=cue.start||cue.end>durationSeconds||!SHAPES.includes(cue.shape)) throw new RangeError('Invalid, overlapping or unsorted cue');
    previousEnd=cue.end;
  }
  return {durationSeconds,audioFile,cues,durationInFrames:secondsToFrames(durationSeconds)};
}
export function mouthAt(cues,t) {
  let lo=0, hi=cues.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(cues[mid].start<=t)lo=mid+1;else hi=mid;}
  const cue=cues[lo-1];
  return cue&&t<cue.end?cue.shape:'rest';
}
export function poseAt(frame,fps,cues){
  if(!Number.isInteger(frame)||frame<0||!Number.isFinite(fps)||fps<=0)throw new RangeError('Invalid frame or fps');
  const t=frame/fps;
  const phase=t%3.8;
  const blink=Math.max(0,1-Math.abs(phase-1.6)/0.105);
  const wave=Math.pow(Math.max(0,Math.sin(t*1.35)),2);
  return {head:3*Math.sin(t*1.9),body:4*Math.sin(t*2.1),arm:-8-42*wave,eyes:1-0.94*blink,mouth:mouthAt(cues,t),camera:1+0.025*(1-Math.cos(t*0.7))};
}
