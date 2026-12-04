import {execFileSync} from 'node:child_process';
import {open,mkdtemp,readFile,rm,realpath} from 'node:fs/promises';
import {constants} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {fromRhubarb} from '../src/motion-lab/rhubarb.mjs';
const [audioFile,language='prs',gestureFile]=process.argv.slice(2);
if(!/^private\/[A-Za-z0-9_-]+\.(wav|mp3|m4a|aac)$/i.test(audioFile??'')||!['prs','ps','en'].includes(language))throw new Error('Usage: npm run voice:auto -- private/voice.wav prs [gestures.json]');
const executable=process.env.RHUBARB_PATH;if(!executable)throw new Error('Set RHUBARB_PATH to a trusted local Rhubarb 1.14.0 executable');
const hash=b=>createHash('sha256').update(b).digest('hex');
const run=(bin,args,timeout=30000)=>execFileSync(bin,args,{encoding:'utf8',timeout,maxBuffer:2*1024*1024,stdio:['ignore','pipe','pipe']});
async function boundedRead(path,max){
 const f=await open(path,constants.O_RDONLY|constants.O_NONBLOCK|(constants.O_NOFOLLOW??0));
 try{const s=await f.stat();if(!s.isFile()||s.size<1||s.size>max)throw new Error('Invalid input size');const b=Buffer.alloc(s.size+1);let n=0;while(n<b.length){const r=await f.read(b,n,b.length-n,n);if(!r.bytesRead)break;n+=r.bytesRead;}if(n!==s.size)throw new Error('Input changed during read');return b.subarray(0,n);}finally{await f.close();}
}
const source=resolve('public',audioFile),root=await realpath('public/private');
if(dirname(await realpath(source))!==root)throw new Error('Audio must remain inside private workspace');
const original=await boundedRead(source,32*1024*1024),sourceSha256=hash(original);
const temp=await mkdtemp(join(tmpdir(),'studio-auto-voice-'));
try{
 const {writeFile}=await import('node:fs/promises'),snapshot=join(temp,'source.'+audioFile.split('.').at(-1)),wav=join(temp,'normalized.wav'),json=join(temp,'cues.json');
 await writeFile(snapshot,original,{mode:0o600});
 const probe=JSON.parse(run('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=duration:format=duration','-of','json',snapshot]));
 if(!probe.streams?.length)throw new Error('Audio missing');
 const duration=Number(probe.streams[0].duration??probe.format?.duration);
 if(!Number.isFinite(duration)||duration<1||duration>60)throw new Error('Audio duration must be 1–60 seconds');
 run('ffmpeg',['-v','error','-nostdin','-protocol_whitelist','file,pipe','-i',snapshot,'-map','0:a:0','-vn','-sn','-dn','-t','60.1','-ac','1','-ar','16000','-c:a','pcm_s16le','-y',wav]);
 const normalizedDuration=Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',wav]).trim());
 if(!Number.isFinite(normalizedDuration)||Math.abs(duration-normalizedDuration)>0.05)throw new Error('Source and decoded durations differ; review audio format before alignment');
 run(executable,['-r','phonetic','-f','json','--extendedShapes','GHX','--threads','1','-o',json,wav],120000);
 const document=JSON.parse((await boundedRead(json,1024*1024)).toString('utf8'));
 const gestureCues=gestureFile?JSON.parse((await boundedRead(gestureFile,1024*1024)).toString('utf8')):[];
 const props=fromRhubarb(document,{durationSeconds:duration,audioFile,language,gestureCues});
 if(hash(await boundedRead(source,32*1024*1024))!==sourceSha256)throw new Error('Original audio changed');
 console.error('Source SHA-256: '+sourceSha256+'; original unchanged. Recognition quality requires review.');
 console.log(JSON.stringify(props,null,2));
}finally{await rm(temp,{recursive:true,force:true});}
