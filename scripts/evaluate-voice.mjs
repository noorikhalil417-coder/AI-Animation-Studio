import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {evaluatePerformance} from '../src/motion-lab/quality.mjs';
const [propsPath,referencePath]=process.argv.slice(2);
if(!propsPath||!referencePath)throw new Error('Usage: npm run voice:evaluate -- props.json reference.json');
async function load(path){const s=await stat(path);if(!s.isFile()||s.size>1024*1024)throw new Error('Invalid input');return JSON.parse(await readFile(path,'utf8'));}
const props=await load(propsPath),reference=await load(referencePath);
if(!/^private\/[A-Za-z0-9_-]+\.(wav|mp3|m4a|aac)$/i.test(props.audioFile??''))throw new Error('Invalid audio path');
const source='public/'+props.audioFile,s=await stat(source);
if(!s.isFile()||s.size>32*1024*1024)throw new Error('Invalid audio');
const sha=createHash('sha256').update(await readFile(source)).digest('hex');
if(reference.audioSha256!==sha)throw new Error('Annotation audio fingerprint mismatch');
console.log(JSON.stringify({...evaluatePerformance(props,reference),audioSha256:sha},null,2));
