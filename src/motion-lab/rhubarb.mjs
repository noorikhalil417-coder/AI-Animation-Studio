import {validatePerformance} from './timeline.mjs';
// Adapter accepts actual Rhubarb JSON schema; it does not infer phonemes or gestures.
export function fromRhubarb(document,{durationSeconds,audioFile,language,gestureCues=[]}){
 if(!document||!Array.isArray(document.mouthCues)||document.mouthCues.length===0)throw new Error('Missing Rhubarb mouthCues');
 if(!Number.isFinite(document.metadata?.duration)||Math.abs(document.metadata.duration-durationSeconds)>0.05)throw new Error('Rhubarb audio duration mismatch');
 const mouthCues=document.mouthCues.map(c=>{
  if(!c||!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.end>durationSeconds+0.02)throw new Error('Invalid Rhubarb cue');
  return {start:c.start,end:Math.min(c.end,durationSeconds),shape:c.value};
 });
 const p=validatePerformance({durationSeconds,audioFile,language,mouthCues,gestureCues});
 return {durationSeconds:p.durationSeconds,audioFile:p.audioFile,language:p.language,mouthCues:p.mouthCues,gestureCues:p.gestureCues};
}
