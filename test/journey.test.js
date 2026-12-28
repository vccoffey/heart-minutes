import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runJourney } from './fake-heart.js';
import { climbed, cueFor, phaseOf, planJourney, roundStats, skip, step, totalInZone } from '../journey.js';

const seconds = ms => Math.round(ms / 1000);

test('a plan has a rest between rounds but not after the last', () => {
  assert.deepEqual(planJourney({ lo: 140, rounds: 2 }).stages.map(x => x.kind), ['warm', 'effort', 'rest', 'effort', 'cool']);
});

test('the warm-up ends after 5 minutes, with or without a signal', () => {
  assert.equal(phaseOf(runJourney().hold(100, 299).s), 'warm');
  assert.equal(phaseOf(runJourney().hold(100, 300).s), 'climb');
  assert.equal(phaseOf(runJourney().hold(null, 300).s), 'climb');
});

test('holding the zone for 3 minutes climbs the round, and going above it counts', () => {
  const run = runJourney().toClimb().hold(150, 90);
  assert.equal(phaseOf(run.s), 'hold');
  run.hold(175, 89);
  assert.equal(climbed(run.s), 0);
  run.hold(175, 1);
  assert.equal(climbed(run.s), 1);
  assert.equal(phaseOf(run.s), 'done');
  assert.deepEqual(run.events, ['stage', 'climbed']);
});

test('dropping below the zone pauses the hold without losing it', () => {
  const run = runJourney().toClimb().hold(150, 100).hold(130, 60).hold(150, 80);
  assert.equal(climbed(run.s), 1);
});

test('after a full hold, 4 seconds below the zone starts the rest', () => {
  const run = runJourney({ rounds: 2 }).toClimb().hold(150, 200).hold(130, 3);
  assert.equal(phaseOf(run.s), 'done');
  assert.equal(phaseOf(run.hold(130, 1).s), 'rest');
});

test('5 minutes below the zone moves on without climbing the round', () => {
  const run = runJourney({ rounds: 2 }).toClimb().hold(120, 300);
  assert.equal(phaseOf(run.s), 'rest');
  assert.equal(climbed(run.s), 0);
});

test('a lost signal pauses the hold', () => {
  const run = runJourney().toClimb().hold(150, 60).hold(null, 120);
  assert.ok(run.s.log[0].held <= 65000);
  assert.equal(phaseOf(run.s), 'hold');
});

test('slow timers lose no credit while readings keep arriving', () => {
  const { s } = runJourney().toClimb();
  for (let i = 1, t = s.tick; i <= 60; i++) step(s, t + i * 1000, { t: t + i * 1000, bpm: 150, ok: true });
  assert.equal(s.log[0].held, 60000);
});

test('time asleep counts for nothing in a hold, but the rest clock keeps running', () => {
  const wake = (s, bpm, ms) => step(s, s.tick + ms, { t: s.tick + ms, bpm, ok: true });
  const { s } = runJourney({ rounds: 2 }).toClimb().hold(150, 180);
  const before = { held: s.log[0].held, inZone: s.inZone };
  wake(s, 150, 600000);
  wake(s, 139, 6000);
  assert.deepEqual({ held: s.log[0].held, inZone: s.inZone }, before);
  assert.equal(phaseOf(s), 'done');
  skip(s, s.tick);
  wake(s, 100, 180000);
  assert.equal(phaseOf(s), 'climb');
});

test('time after skipping a round does not count toward it', () => {
  const { s } = runJourney({ rounds: 2 }).toClimb().hold(150, 170).skip().hold(150, 15).hold(110, 165);
  const [first, second] = roundStats(s);
  assert.equal(seconds(first.held), 170);
  assert.equal(first.full, false);
  assert.equal(climbed(s), 0);
  assert.equal(seconds(totalInZone(s)), 185);
  assert.equal(second.held, 0);
});

test('a round that never started has no stats', () => {
  assert.deepEqual(roundStats(runJourney({ rounds: 2 }).toClimb().hold(150, 10).s)[1], null);
});

test('round stats give the peak, time above the zone and the fall in a minute', () => {
  const [round] = roundStats(runJourney({ rounds: 2 }).toClimb().hold(150, 150).hold(170, 30).hold(120, 90).s);
  assert.equal(round.peak, 170);
  assert.equal(seconds(round.over), 30);
  assert.equal(round.drop, 50);
});

test('the last stage finishes the journey', () => {
  const run = runJourney().toClimb().skip().hold(100, 300);
  assert.equal(run.s.complete, true);
  assert.equal(run.events.at(-1), 'finished');
});

test('skipping leaves a gap in the path', () => {
  const run = runJourney().hold(100, 2).skip().hold(100, 1);
  assert.deepEqual(run.s.path.map(p => p && p[0]), [0, 0, null, 1]);
});

test('high is fine once holding, and low is fine once resting', () => {
  const run = runJourney({ rounds: 2 }).toClimb();
  assert.equal(cueFor(run.s, 100).at, 'low');
  run.hold(150, 60);
  assert.equal(cueFor(run.s, 180).at, 'center');
  assert.equal(cueFor(run.s, 135).at, 'low');
  run.skip();
  assert.equal(cueFor(run.s, 90).at, 'center');
  assert.equal(cueFor(run.s, 180).at, 'high');
});
