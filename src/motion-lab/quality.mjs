import {validatePerformance} from './timeline.mjs';
const types=['closure','wide','rounded','rest'];
const shapes={A:'closure',D:'wide',E:'rounded',F:'rounded',X:'rest'};
const percentile=(xs,p)=>{if(!xs.length)return null;const a=[...xs].sort((a,b)=>a-b);return a[Math.max(0,Math.ceil(p*a.length)-1)];};
function checkedEvents(events,duration){
 if(!Array.isArray(events)||events.length>600)throw new Error('Expected at most 600 reference events');
 let previous=-1;
 return events.map(e=>{
  if(!e||!types.includes(e.type)||!Number.isFinite(e.time)||e.time<0||e.time>=duration||e.time<previous)throw new Error('Invalid or unsorted reference event');
  previous=e.time;return {type:e.type,time:e.time};
 });
}
export function predictedEvents(performance){
 const p=validatePerformance(performance),events=[];
 let prior=null,priorEnd=-1;
 for(const c of p.mouthCues){
  const type=shapes[c.shape]??null;
  if(type&&(type!==prior||Math.abs(c.start-priorEnd)>1e-8))events.push({type,time:c.start});
  prior=type;priorEnd=c.end;
 }
 return checkedEvents(events,p.durationSeconds);
}
// Per landmark type: ordered, one-to-one assignment, maximizing match count then
// minimizing absolute error. No reuse of a prediction. A wide matching window
// makes large errors visible while unmatched events remain explicit.
function match(reference,predicted,window){
 const n=reference.length,m=predicted.length,w=m+1,size=(n+1)*w;
 const count=new Uint16Array(size),cost=new Float64Array(size),choice=new Uint8Array(size);
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
  const k=i*w+j,u=k-w,l=k-1,d=u-1;
  let c=count[u],s=cost[u],a=1;
  if(count[l]>c||(count[l]===c&&cost[l]<s)){c=count[l];s=cost[l];a=2;}
  const err=Math.abs(reference[i-1].time-predicted[j-1].time);
  if(err<=window&&(count[d]+1>c||(count[d]+1===c&&cost[d]+err<=s))){c=count[d]+1;s=cost[d]+err;a=3;}
  count[k]=c;cost[k]=s;choice[k]=a;
 }
 const matches=[];let i=n,j=m;
 while(i>0&&j>0){const a=choice[i*w+j];if(a===3){matches.push({type:reference[i-1].type,referenceTime:reference[i-1].time,predictedTime:predicted[j-1].time,errorMs:Math.round((predicted[j-1].time-reference[i-1].time)*1000000)/1000});i--;j--;}else if(a===1)i--;else j--;}
 return matches.reverse();
}
export function evaluatePerformance(performance,reference,{windowMs=250}={}){
 const p=validatePerformance(performance);
 if(!reference||reference.language!==p.language||Math.abs(reference.durationSeconds-p.durationSeconds)>0.05||!Number.isFinite(reference.durationSeconds))throw new Error('Reference language or duration mismatch');
 if(typeof reference.reviewer!=='string'||!reference.reviewer.trim()||reference.reviewer.length>128||reference.reviewed!==true)throw new Error('Reviewed reference required');
 if(!Number.isFinite(windowMs)||windowMs<50||windowMs>500)throw new Error('Invalid matching window');
 const refs=checkedEvents(reference.events,p.durationSeconds),preds=predictedEvents(p);
 if(!refs.length)throw new Error('Empty reference');
 const matches=types.flatMap(type=>match(refs.filter(e=>e.type===type),preds.filter(e=>e.type===type),windowMs/1000));
 const errors=matches.map(e=>Math.abs(e.errorMs)),closureRefs=refs.filter(e=>e.type==='closure').length,closureMatches=matches.filter(e=>e.type==='closure').length;
 const recall=matches.length/refs.length,precision=preds.length?matches.length/preds.length:0,p95=percentile(errors,0.95);
 return {scope:'cue-onset landmarks, not rendered facial accuracy',referenceCount:refs.length,predictedCount:preds.length,matchedCount:matches.length,missedCount:refs.length-matches.length,falsePositiveCount:preds.length-matches.length,precision,recall,medianErrorMs:percentile(errors,0.5),p95ErrorMs:p95,closureRecall:closureRefs?closureMatches/closureRefs:null,within50ms:errors.filter(e=>e<=50).length,passesPilotThreshold:refs.length>=10&&closureRefs>=2&&recall>=0.9&&precision>=0.9&&p95!==null&&p95<=50&&closureMatches/closureRefs>=0.95,matches};
}
