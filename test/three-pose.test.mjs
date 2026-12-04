import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEMO} from '../src/character/motion.mjs';
import {threePose} from '../src/three/pose.mjs';
test('3D pose is deterministic and independent of seek order',()=>{const p=threePose(96,60,DEMO.cues);threePose(300,60,DEMO.cues);assert.deepEqual(p,threePose(96,60,DEMO.cues));});
test('3D pose bounds across 60 seconds',()=>{for(let f=0;f<3600;f++){const p=threePose(f,60,DEMO.cues);assert.ok(Math.abs(p.headYaw)<=0.11&&Math.abs(p.headRoll)<=Math.PI/60+1e-12&&p.blink>=0.05&&p.blink<=1&&p.cameraZ>=7.8-1e-12&&p.cameraZ<=8.7&&p.armRoll>=0&&p.armRoll<1.1);assert.ok(Object.values(p).flat().every(Number.isFinite));}});
test('mouth shape changes and returns to rest',()=>{assert.notDeepEqual(threePose(48,60,DEMO.cues).mouth,threePose(0,60,DEMO.cues).mouth);assert.deepEqual(threePose(350,60,DEMO.cues).mouth,threePose(0,60,DEMO.cues).mouth);});
test('invalid input rejected',()=>assert.throws(()=>threePose(-1,60,[])));
