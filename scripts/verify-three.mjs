import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const file='out/teacher3d.mp4';
const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',file],{encoding:'utf8'}));
const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio');
assert.ok(v&&a);assert.equal(v.codec_name,'h264');assert.equal(v.width,1080);assert.equal(v.height,1920);
const [n,d]=v.avg_frame_rate.split('/').map(Number);assert.equal(n/d,60);assert.equal(Number(v.nb_read_frames),360);assert.equal(a.codec_name,'aac');
execFileSync('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'],{stdio:'inherit'});
// Distinct decoded sampled frames (exclude title overlay) guard against frozen renders.
const hashes=execFileSync('ffmpeg',['-v','error','-i',file,'-an','-vf','fps=1,crop=1080:1400:0:100','-f','framemd5','-'],{encoding:'utf8'}).split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>l.split(',').at(-1).trim());
assert.ok(new Set(hashes).size>=4,'3D frames appear frozen');
console.log('Verified 3D output, full decode and distinct frame samples');
