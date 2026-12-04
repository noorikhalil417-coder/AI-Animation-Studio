import {execFileSync} from 'node:child_process';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fromRhubarb} from '../src/motion-lab/rhubarb.mjs';
const [audioFile,alignmentFile,language='prs',gestureFile]=process.argv.slice(2);
if(!/^private\/[A-Za-z0-9_-]+\.(wav|mp3|m4a|aac)$/i.test(audioFile??'')||!alignmentFile)throw new Error('Usage: npm run voice:prepare -- private/voice.wav cues.json prs [gestures.json]');
const path='public/'+audioFile;
async function boundedRead(path,max){const s=await stat(path);if(!s.isFile()||s.size<1||s.size>max)throw new Error('Invalid input size');const b=await readFile(path);if(b.length>max)throw new Error('Input exceeds limit');return b;}
const audio=await boundedRead(path,32*1024*1024);
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=duration:format=duration','-of','json',path],{encoding:'utf8',timeout:15000}));
if(!probe.streams?.length)throw new Error('Audio stream missing');
const durationSeconds=Number(probe.streams[0].duration??probe.format?.duration);
const document=JSON.parse((await boundedRead(alignmentFile,1024*1024)).toString('utf8'));
const gestureCues=gestureFile?JSON.parse((await boundedRead(gestureFile,1024*1024)).toString('utf8')):[];
const props=fromRhubarb(document,{durationSeconds,audioFile,language,gestureCues});
const sha=createHash('sha256').update(audio).digest('hex');
console.error('Source audio SHA-256: '+sha+' (source is read-only; rendered audio may be encoded)');
console.log(JSON.stringify(props,null,2));
