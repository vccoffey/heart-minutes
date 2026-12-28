import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circuitStats } from '../circuit.js';
import { upgrade } from '../record.js';
import { runCircuit } from './fake-body.js';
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

test('an old journey with no readings still loads', () => {
  const { base, ...plan } = planJourney({ lo: 140, rounds: 1 });
  const s = upgrade({ ...plan, mode: 'journey', at: 1, frac: 0, log: [{ held: 0, full: false }], path: [[0, 90], null], samples: [] });
  assert.deepEqual(roundStats(s), [null]);
});

test('time above the zone counts toward an old round, but does not change whether it was climbed', () => {
  const { base, ...plan } = planJourney({ lo: 140, rounds: 1 });
  const samples = Array.from({ length: 211 }, (_, i) => ({ t: 1000 + i * 1000, bpm: i < 120 ? 150 : 170, ok: true }));
  const s = upgrade({ ...plan, mode: 'journey', start: 0, at: 1, frac: 0.8, log: [{ held: 120000, full: false }], path: samples.map(p => [1.5, p.bpm]), samples });
  const [round] = roundStats(s);
  assert.equal(round.held, 210000);
  assert.equal(round.over, 90000);
  assert.equal(round.full, false);
  assert.equal(totalInZone(s), 210000);
});

test('an old rest with no signal does not give its round the time of later ones', () => {
  const { base, ...plan } = planJourney({ lo: 140, rounds: 2 });
  const minute = (from, bpm) => Array.from({ length: 61 }, (_, i) => ({ t: from + i * 1000, bpm, ok: true }));
  const first = minute(1000, 150), second = minute(400000, 170);
  const s = upgrade({
    ...plan, mode: 'journey', start: 0, at: 3, frac: 0.5, log: [{ held: 60000, full: false }, { held: 0, full: false }],
    path: [...first.map(p => [1.5, p.bpm]), ...second.map(p => [3.5, p.bpm])], samples: [...first, ...second],
  });
  const rounds = roundStats(s);
  assert.deepEqual(rounds.map(x => x.held), [60000, 60000]);
  assert.deepEqual(rounds.map(x => x.peak), [150, 170]);
  assert.equal(totalInZone(s), 120000);
});

test('poor contact in an old warm-up does not move the stages after it', () => {
  const { base, ...plan } = planJourney({ lo: 140, rounds: 1 });
  // [stage, bpm, seconds, contact]
  const parts = [[0, 100, 200, true], [0, 100, 100, false], [1, 150, 60, true], [1, 170, 120, true], [2, 150, 30, true]];
  const readings = parts.flatMap(([at, bpm, n, ok]) => Array.from({ length: n }, () => ({ at, bpm, ok }))).map((p, i) => ({ ...p, t: 1000 + i * 1000 }));
  const s = upgrade({
    ...plan, mode: 'journey', start: 0, at: 2, frac: 0.1, log: [{ held: 60000, full: false }],
    path: [[0, 100], ...readings.filter(p => p.ok).map(p => [p.at + 0.5, p.bpm])], samples: readings,
  });
  assert.deepEqual(s.times, [1000, 301000, 481000]);
  assert.equal(roundStats(s)[0].held, 179000);
  assert.equal(roundStats(s)[0].over, 119000);
});

test('a journey saved before the total was kept works it out from its readings', () => {
  const { s } = runJourney().toClimb().hold(150, 60);
  const { inZone, ...saved } = s;
  assert.ok(Math.abs(totalInZone(saved) - inZone) <= 1000);
});

test('a circuit cut off by the page closing gets an end for its last move', () => {
  const moves = [{ id: 'jump', name: 'Jump', role: ['up', 'down'], gear: '', type: '' }];
  const { s } = runCircuit({ moves }).run(240, 100).run(90, 130), saved = structuredClone(s), opened = upgrade(saved);
  assert.equal(circuitStats(opened).moves, 3);
  assert.deepEqual([opened.cards.at(-1).end, opened.cards.at(-1).how], [s.tick, 'finished']);
  assert.equal(saved.cards.at(-1).end, undefined);
  assert.equal(upgrade(opened), opened);
});
