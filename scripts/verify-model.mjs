import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const file=process.argv[2]??'out/model.mp4';
const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_streams','-of','json',file],{encoding:'utf8'}));
const s=streams[0];assert.equal(s.codec_name,'h264');assert.equal(s.width,1080);assert.equal(s.height,1920);assert.equal(Number(s.nb_read_frames),120);const [n,d]=s.avg_frame_rate.split('/').map(Number);assert.equal(n/d,60);
execFileSync('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'],{stdio:'inherit'});
const lines=execFileSync('ffmpeg',['-v','error','-i',file,'-vf','fps=4','-f','framemd5','-'],{encoding:'utf8'}).split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>l.split(',').at(-1).trim());assert.ok(new Set(lines).size>=4,'Model frames are frozen');
