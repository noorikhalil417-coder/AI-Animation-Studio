import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VIDEO, secondsToFrames} from '../src/timing.mjs';
test('vertical 60 fps smoke composition', () => {
  assert.deepEqual(VIDEO, {width:1080,height:1920,fps:60,smokeFrames:180});
  assert.equal(secondsToFrames(3), VIDEO.smokeFrames);
});
test('34.56 seconds rounds to nearest frame', () => {
  assert.equal(secondsToFrames(34.56), 2074);
  assert.ok(Math.abs(2074 / 60 - 34.56) <= 0.5 / 60);
});
test('reject invalid durations', () => {
  for (const x of [0, -1, NaN, Infinity, 0.00001, 1e20]) assert.throws(() => secondsToFrames(x), RangeError);
});
test('reject invalid frame rates', () => {
  for (const x of [0, -1, 29.97, NaN]) assert.throws(() => secondsToFrames(1, x), RangeError);
});
