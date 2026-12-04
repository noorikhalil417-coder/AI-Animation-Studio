import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizeRecognition} from '../src/motion-lab/benchmark.mjs';
const opts={durationSeconds:2,language:'prs'};
const doc=mouthCues=>({metadata:{duration:2},mouthCues});
test('summarizes known silence padding independently from accuracy',()=>{const r=summarizeRecognition(doc([{start:0,end:0.2,value:'X'},{start:0.2,end:1.9,value:'D'},{start:1.9,end:2,value:'A'}]),opts);assert.equal(r.nonClosedInKnownPaddingMs,300);assert.equal(r.cueCoveragePercent,100);assert.equal(r.distinctShapes,3);assert.equal(r.accuracyStatus,'not-measured-no-human-reference');});
test('closed shapes in padded silence are not counted as open',()=>{const r=summarizeRecognition(doc([{start:0,end:0.3,value:'A'},{start:0.3,end:1.7,value:'C'},{start:1.7,end:2,value:'X'}]),opts);assert.equal(r.nonClosedInKnownPaddingMs,0);});
test('gaps are reported, not silently counted as coverage',()=>{assert.equal(summarizeRecognition(doc([{start:0.5,end:1.5,value:'B'}]),opts).cueCoveragePercent,50);});
test('reject invalid cue labels, overlaps or padding',()=>{assert.throws(()=>summarizeRecognition(doc([{start:0,end:1,value:'Z'}]),opts));assert.throws(()=>summarizeRecognition(doc([{start:0,end:1,value:'B'},{start:0.5,end:2,value:'D'}]),opts));assert.throws(()=>summarizeRecognition(doc([{start:0,end:2,value:'X'}]),{...opts,leadingPad:2}));});
