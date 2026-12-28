import { test } from 'node:test';
import assert from 'node:assert/strict';
import { place, timeAbove } from '../zone.js';

test('hard time counts toward every rate at or below it', () => {
  const samples = [100, 120, 140, 90].map((bpm, i) => ({ t: i * 1000, bpm, ok: true }));
  assert.deepEqual(timeAbove(samples, [100, 120, 140]), [3000, 2000, 1000]);
});

test('gaps over 5 seconds and poor contact count for nothing', () => {
  const samples = [{ t: 0, bpm: 120, ok: true }, { t: 5001, bpm: 120, ok: false }, { t: 6001, bpm: 120, ok: true }, { t: 7001, bpm: 120, ok: true }];
  assert.deepEqual(timeAbove(samples, [100]), [1000]);
});

test('place says which way to go and how far', () => {
  const at = bpm => { const { at, dir, beats } = place(bpm, 140, 160); return [at, dir, beats]; };
  assert.deepEqual(at(130), ['low', 1, 10]);
  assert.deepEqual(at(142), ['edge', 1, undefined]);
  assert.deepEqual(at(150), ['center', 0, undefined]);
  assert.deepEqual(at(158), ['edge', -1, undefined]);
  assert.deepEqual(at(170), ['high', -1, 10]);
});
