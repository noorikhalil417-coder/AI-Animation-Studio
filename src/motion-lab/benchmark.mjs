import {fromRhubarb} from './rhubarb.mjs';
const ms=x=>Math.round(x*1000);
const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
export function summarizeRecognition(document,{durationSeconds,language,leadingPad=0.3,trailingPad=0.3}){
 if(!Number.isFinite(leadingPad)||!Number.isFinite(trailingPad)||leadingPad<0||trailingPad<0||leadingPad+trailingPad>=durationSeconds)throw new RangeError('Invalid silence padding');
 const {mouthCues}=fromRhubarb(document,{durationSeconds,language,audioFile:'private/benchmark.wav'});
 const counts={},shapeSeconds={};let coverage=0,nonRestPad=0;
 for(const {start,end,shape} of mouthCues){
  counts[shape]=(counts[shape]??0)+1;
  shapeSeconds[shape]=(shapeSeconds[shape]??0)+(end-start);
  coverage+=end-start;
  if(shape!=='X'&&shape!=='A')nonRestPad+=overlap(start,end,0,leadingPad)+overlap(start,end,durationSeconds-trailingPad,durationSeconds);
 }
 return {durationMs:ms(durationSeconds),cueCount:mouthCues.length,cueCoveragePercent:Math.round(coverage/durationSeconds*10000)/100,shapeCounts:counts,shapeDurationsMs:Object.fromEntries(Object.entries(shapeSeconds).map(([k,v])=>[k,ms(v)])),nonClosedInKnownPaddingMs:ms(nonRestPad),distinctShapes:Object.keys(counts).length,accuracyStatus:'not-measured-no-human-reference',mouthCues};
}
