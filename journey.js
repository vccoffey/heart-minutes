import { GAP, clamp, place, timeAbove } from './zone.js';

// The target is a moving band, ZONE beats wide, that follows the mountain. Times along it are in ms of plan.
export const ZONE = 20;
export const T = { warm: 300000, hold: 180000, stuck: 300000, rest: 180000, cool: 300000 };
export const BASE = -65; // where the band starts, in beats relative to the zone, when no heart rate is known
const EASED = 4000; // this long below the zone after a full hold means you are resting
const RISE = 0.5; // beats per second the band climbs before each hold
// Bottom of the band, in beats relative to the zone, at fractions of each stage.
const CURVE = {
  warm: base => [[0, base], [0.35, -40], [0.65, -40], [1, -30]], // up, level, up
  rest: () => [[0, 0], [0.06, 0], [0.43, -40], [1, -40]],
  cool: () => [[0, 0], [0.04, 0], [0.3, -45], [0.6, -50], [1, -60]],
};

const makeStages = n => [{ kind: 'warm' }, ...Array.from({ length: n }, (_, i) => [{ kind: 'effort', round: i + 1 }, { kind: 'rest', round: i + 1 }]).flat().slice(0, -1), { kind: 'cool' }];
export const planJourney = ({ lo, rounds }) => ({ lo, hi: lo + ZONE, base: BASE, rounds, stages: makeStages(rounds) });

export function newJourney({ lo, rounds, bpm, now }) {
  return {
    ...planJourney({ lo, rounds }), mode: 'journey', start: now,
    base: clamp(bpm - ZONE / 2 - lo, -85, -42), // start the band around your heart rate now, so you begin on the path
    at: 0, u: 0, low: 0, reached: false, on: 0, all: 0, inZone: 0, times: [now], tick: now,
    log: Array.from({ length: rounds }, () => ({ held: 0, full: false })), path: [], samples: [],
  };
}

const climbFrom = i => i === 1 ? -30 : -40;
export const climbMs = i => -climbFrom(i) / RISE * 1000;
const heldIn = (s, i) => { const x = s.log && s.stages[i].round && s.log[s.stages[i].round - 1]; return x ? x.held : 0; };
export const stageMs = (s, i) => s.stages[i].kind === 'effort' ? climbMs(i) + Math.max(T.hold, heldIn(s, i)) : T[s.stages[i].kind];
// Bottom of the band, u ms into stage i. In an effort, u is climbing time and then time held.
export function bandAt(s, i, u) {
  const kind = s.stages[i].kind;
  if (kind === 'effort') return s.lo + Math.min(0, climbFrom(i) + RISE * u / 1000);
  const c = CURVE[kind](s.base), f = clamp(u / T[kind], 0, 1), k = Math.max(1, c.findIndex(p => f <= p[0])), [a, b] = [c[k - 1], c[k]];
  return s.lo + a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]);
}

export function phaseOf(s) {
  const st = s.stages[s.at];
  if (st.kind !== 'effort') return st.kind;
  return s.log[st.round - 1].full ? 'done' : s.reached ? 'hold' : 'climb';
}
// What to tell you now. At the top, more is fine. Once you're resting, less is fine.
export function cueFor(s, bpm) {
  const lo = Math.round(bandAt(s, s.at, s.u)), z = place(bpm, lo, lo + ZONE), phase = phaseOf(s), free = { at: 'center', dir: 0, size: 0 };
  if (phase === 'done' || (phase === 'hold' && z.dir < 0) || ((phase === 'rest' || phase === 'cool') && (z.dir > 0 || z.at === 'edge'))) return free;
  return z;
}

// Move the journey on to now. reading is the latest one, or null without a signal.
// Returns what happened: 'climbed' (a full hold), 'stage' (the next one began) or 'finished'.
export function step(s, now, reading) {
  const dt = now - s.tick, seen = dt > GAP ? 0 : dt, st = s.stages[s.at], events = [];
  s.tick = now;
  if (reading) {
    const z = cueFor(s, reading.bpm);
    s.all += seen;
    if (z.at === 'center' || z.at === 'edge') s.on += seen;
    if (reading.bpm >= s.lo) s.inZone += seen;
  }
  if (st.kind === 'effort') {
    const log = s.log[st.round - 1];
    if (reading && reading.bpm >= s.lo) {
      s.reached = true; s.low = 0; log.held += seen; s.u = climbMs(s.at) + log.held;
      if (!log.full && log.held >= T.hold) { log.full = true; events.push('climbed'); }
    } else if (reading) {
      s.low += seen;
      if (!s.reached) s.u = Math.min(climbMs(s.at), s.u + seen);
      if (s.low >= (log.full ? EASED : T.stuck)) events.push(nextStage(s, now));
    }
  } else {
    s.u += dt;
    if (s.u >= T[st.kind]) events.push(nextStage(s, now));
  }
  if (reading && !s.complete && reading.t !== s.pathT) { s.pathT = reading.t; s.path.push([s.at, Math.round(s.u), reading.bpm]); }
  return events;
}
export function skip(s, now) {
  s.path.push(null);
  return [nextStage(s, now)];
}
function nextStage(s, now) {
  if (s.at === s.stages.length - 1) { s.complete = true; return 'finished'; }
  s.at++; s.u = s.low = 0; s.reached = false; s.tick = now; s.times[s.at] = now;
  return 'stage';
}

export const climbed = s => s.log.filter(x => x.full).length;

// When stage i ended: when a later one began. Old workouts lack a time for stages that had no signal.
export const stageEnd = (s, i) => s.times.slice(i + 1).find(Boolean) ?? Infinity;

// How each round went, or null if it never started. Time held is the time that earned the climb, so it stops with the
// round. Peak and drop run on until the next climb, because heart rate falls during the rest.
export function roundStats(s) {
  return s.log.map(({ held, full }, r) => {
    const k = s.stages.findIndex(st => st.kind === 'effort' && st.round === r + 1), from = s.times[k];
    if (!from) return null;
    const until = to => s.samples.filter(p => p.t >= from && p.t < to);
    const [over] = timeAbove(until(stageEnd(s, k)), [s.hi + 1]), ok = until(stageEnd(s, k + 1)).filter(p => p.ok);
    let drop = 0, j = 0;
    ok.forEach(p => { while (j < ok.length && ok[j].t < p.t + 60000) j++; if (j < ok.length && ok[j].t < p.t + 65000) drop = Math.max(drop, p.bpm - ok[j].bpm); });
    return { held, full, over: Math.min(over, held), drop, peak: ok.reduce((m, p) => Math.max(m, p.bpm), 0) };
  });
}
// Time at or above the zone over the whole workout, rests included.
export const totalInZone = s => s.inZone ?? Math.max(timeAbove(s.samples, [s.lo])[0], s.log.reduce((a, x) => a + x.held, 0));
