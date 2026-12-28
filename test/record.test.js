import { test } from 'node:test';
import assert from 'node:assert/strict';
import { upgrade } from '../record.js';
import { climbMs, planJourney, roundStats, T, totalInZone } from '../journey.js';
import { runJourney } from './fake-heart.js';

test('a workout with no type is a bucket workout', () => {
  assert.equal(upgrade({ id: 'a', goals: [], samples: [] }).mode, 'buckets');
});

test('current journeys pass through unchanged', () => {
  const { s } = runJourney().hold(100, 5);
  assert.equal(upgrade(s), s);
});

test('a journey from before the moving target gets the current shape', () => {
  const { base, ...plan } = planJourney({ lo: 140, rounds: 1 });
  const old = {
    ...plan, hi: 155, mode: 'journey', start: 0, at: 1, frac: 0.5, log: [{ held: 63000, peak: 150, full: false }],
    path: [[0, 90], [0.5, 100], null, [1.3, 150]],
    samples: [90, 100, 150].map((bpm, i) => ({ t: 1000 + i * 1000, bpm, ok: true })),
  };
  const s = upgrade(old), effort = climbMs(1) + T.hold;
  assert.deepEqual(s.path.map(p => p && p.map(Math.round)), [[0, 0, 90], [0, T.warm / 2, 100], null, [1, Math.round(effort * 0.3), 150]]);
  assert.deepEqual(s.times, [1000, 3000]);
  assert.equal(s.u, effort / 2);
  assert.equal(s.hi, 155);
  assert.equal(roundStats(s)[0].held, 63000);
  assert.equal(totalInZone(s), 63000);
});

test('a journey saved before the total was kept works it out from its readings', () => {
  const { s } = runJourney().toClimb().hold(150, 60);
  const { inZone, ...saved } = s;
  assert.ok(Math.abs(totalInZone(saved) - inZone) <= 1000);
});
