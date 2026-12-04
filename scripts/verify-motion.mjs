import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const file=process.argv[2]??'out/motion-lab.mp4',probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',file],{encoding:'utf8'}));
const v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
assert.ok(v&&a);assert.equal(v.width,1080);assert.equal(v.height,1920);assert.equal(v.codec_name,'h264');assert.equal(Number(v.nb_read_frames),360);assert.equal(v.avg_frame_rate,'60/1');assert.equal(a.codec_name,'aac');assert.ok(Math.abs(Number(a.duration)-6)<0.15);
execFileSync('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'],{stdio:'inherit'});
const lines=execFileSync('ffmpeg',['-v','error','-i',file,'-an','-vf','fps=4,crop=1080:1400:0:100','-f','framemd5','-'],{encoding:'utf8'}).split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>l.split(',').at(-1).trim());assert.ok(new Set(lines).size>=8,'Frozen render');
console.log('Motion lab video and audio technical validation passed; semantic alignment not measured.');
