import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,writeFile,mkdir,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {summarizeRecognition} from '../src/motion-lab/benchmark.mjs';
const executable=process.env.RHUBARB_PATH;
if(!executable)throw new Error('Set RHUBARB_PATH to the reviewed local executable');
const fixtures=JSON.parse(await readFile(new URL('../benchmarks/rhubarb/samples.json',import.meta.url),'utf8'));
const temp=await mkdtemp(join(tmpdir(),'studio-rhubarb-'));
const out=resolve('out/rhubarb-benchmark');
const hash=(b,alg='sha256')=>createHash(alg).update(b).digest('hex');
const run=(bin,args,timeout=60000)=>execFileSync(bin,args,{encoding:'utf8',timeout,maxBuffer:2*1024*1024,stdio:['ignore','pipe','pipe']});
try{
 await mkdir(out,{recursive:true});
 const results=[];
 for(const sample of fixtures){
  if(!/^[a-z0-9-]+$/.test(sample.id)||!['prs','ps'].includes(sample.language)||!sample.url.startsWith('https://upload.wikimedia.org/wikipedia/commons/'))throw new Error('Unapproved fixture');
  const source=join(temp,sample.id+'.ogg'),wav=join(temp,sample.id+'.wav'),json=join(temp,sample.id+'.json');
  run('curl',['--fail','--silent','--show-error','--proto','=https','--max-time','60','--retry','2','--max-filesize','1048576','--user-agent','AIAnimationStudioResearch/0.1 (public pronunciation benchmark; github.com/noorikhalil417-coder/AI-Animation-Studio)','--output',source,sample.url],75000);
  if((await stat(source)).size>1048576)throw new Error('Fixture too large');
  const raw=await readFile(source);
  if(sample.sha1&&hash(raw,'sha1')!==sample.sha1)throw new Error('Source hash mismatch: '+sample.id);
  run('ffmpeg',['-v','error','-nostdin','-i',source,'-map','0:a:0','-af','adelay=300:all=1,apad=pad_dur=0.3','-ac','1','-ar','16000','-c:a','pcm_s16le','-y',wav]);
  const durationSeconds=Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',wav]).trim());
  if(!Number.isFinite(durationSeconds)||durationSeconds<1||durationSeconds>10)throw new Error('Unexpected fixture duration');
  const normalizedHash=hash(await readFile(wav)),start=performance.now();
  run(executable,['-r','phonetic','-f','json','--extendedShapes','GHX','--threads','1','-o',json,wav],120000);
  const elapsedMs=Math.round(performance.now()-start);
  const document=JSON.parse(await readFile(json,'utf8'));
  const metrics=summarizeRecognition(document,{durationSeconds,language:sample.language});
  if(hash(await readFile(wav))!==normalizedHash||hash(await readFile(source))!==hash(raw))throw new Error('Audio was modified');
  if(metrics.cueCoveragePercent<98)throw new Error('Incomplete cue coverage: '+sample.id);
  const result={id:sample.id,language:sample.language,text:sample.text,source:sample.source,author:sample.author,license:sample.license,sourceSha256:hash(raw),normalizedSha256:normalizedHash,elapsedMs,realTimeFactor:Math.round(elapsedMs/durationSeconds)/1000,...metrics};
  results.push(result);
  console.log(JSON.stringify({...result,mouthCues:undefined}));
 }
 const languages=Object.fromEntries(['prs','ps'].map(language=>{const rows=results.filter(r=>r.language===language);return [language,{samples:rows.length,totalDurationMs:rows.reduce((s,r)=>s+r.durationMs,0),totalCues:rows.reduce((s,r)=>s+r.cueCount,0),knownPaddingOpenMs:rows.reduce((s,r)=>s+r.nonClosedInKnownPaddingMs,0),accuracyStatus:'not-measured'}];}));
 await writeFile(join(out,'report.json'),JSON.stringify({engine:'Rhubarb 1.14.0 phonetic',scope:'four isolated-word recordings; two per language; not a language-quality ranking',audioTransformation:'mono 16kHz PCM with 300ms silence on each side; source unchanged',languages,results},null,2));
}finally{await rm(temp,{recursive:true,force:true});}
