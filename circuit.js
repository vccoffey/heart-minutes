import { GAP, ZONE, fallInMinute, peakOf } from './zone.js';

// See docs/circuit.md. Phases go warm, then waves of up, hold and down until the goal is met, then cool.
// Going above the zone adds an ease, back to the middle of it.
export const WARM = 240000, COOL = 180000;
export const LEAST = 30000, MOST = 120000; // how long a card lasts
export const SIDE = 30000, SIDE_LEAST = 10000; // switch sides this often, or sooner once the card is due to end
const RECOVERED = 30, SETTLED = 25; // beats below the zone
const LAG = 15000; // heart rate shows a move this much later

const LASTS = { warm: WARM, cool: COOL };
const roleIn = phase => phase === 'warm' || phase === 'cool' || phase === 'ease' ? 'down' : phase;
export const cardOf = s => s.cards[s.cards.length - 1];
export const middle = s => (s.lo + s.hi) / 2; // where an "up" and an ease end, so the "hold" after has room either way

export function newCircuit({ lo, minutes, now, reading, moves, random }) {
  const s = {
    mode: 'circuit', start: now, lo, hi: lo + ZONE, goal: minutes * 60000, inZone: 0, met: false,
    phase: 'warm', phaseMs: 0, cardMs: 0, run: 1, held: 0, tick: now, cards: [], types: {}, samples: [],
  };
  deal(s, now, reading, moves, random);
  return s;
}

// Move the workout on to now. reading is the latest one, or null without a signal. moves are the ones that can be dealt.
// Returns what happened: 'goal', 'card' (a new one), 'side' (switch), 'zone' (an "up" got there) or 'finished'.
export function step(s, now, reading, moves, random) {
  noticeSleep(s, now);
  if (s.away) return wake(s, now, reading, moves, random);
  const dt = now - s.tick, card = cardOf(s), side = sideOf(s), events = [], bpm = reading && reading.bpm;
  s.tick = now; s.phaseMs += dt; s.cardMs += dt;
  if (s.phase === 'hold') s.held += dt;
  if (reading && reading.bpm >= s.lo) s.inZone += dt;
  if (!s.met && s.inZone >= s.goal) { s.met = true; events.push('goal'); }
  const seenAgain = s.blind && bpm && suits(s, bpm);
  const kept = seenAgain && s.kept && s.kept.phase === seenAgain ? s.kept.id : null;
  if (bpm) { s.blind = false; s.kept = null; }
  const phaseOver = s.phaseMs >= LASTS[s.phase];
  const next = seenAgain && seenAgain !== 'down' ? [seenAgain, 'heart'] : card.sides && !phaseOver ? afterRound(s, dt, bpm) : (s.cardMs >= LEAST || phaseOver) && whatNext(s, bpm, s.cardMs >= MOST);
  if (next) {
    const [phase, how] = next;
    endCard(s, now, how);
    if (phase === 'finished') { s.complete = true; return [...events, 'finished']; }
    const blind = phase === 'down' && !bpm && !recoveryDue(s);
    if (phase !== s.phase) enterPhase(s, phase, blind); else { s.run++; s.blind = s.blind || blind; }
    deal(s, now, reading, moves, random, kept);
    events.push('card');
  } else {
    if (sideOf(s) !== side) events.push('side');
    if (s.phase === 'up' && bpm >= s.lo && !s.reached) { s.reached = true; events.push('zone'); }
  }
  return events;
}

// A one-sided card only ends with both sides even. Once it is due to end, the first side stops early and the second matches it.
function afterRound(s, dt, bpm) {
  s.turnMs += dt;
  if (s.cardMs >= LEAST && !s.ending) s.ending = whatNext(s, bpm, false)?.[1] || null;
  if (s.ending && s.turn % 2 === 0) s.turnLasts = Math.min(s.turnLasts, Math.max(SIDE_LEAST, s.turnMs));
  if (s.turnMs < s.turnLasts) return null;
  s.turnMs -= s.turnLasts; s.turn++;
  if (s.turn % 2) return null;
  s.turnLasts = SIDE;
  // Your heart rate may have moved back since the card was due to end.
  return whatNext(s, bpm, s.cardMs >= MOST) || (s.ending && [recoveryDue(s) && s.phase === 'hold' ? 'down' : suits(s, bpm), s.ending]);
}

// The device slept, or the page did. The time away counts for nothing.
function noticeSleep(s, now) {
  if (Math.abs(now - s.tick) <= GAP) return; // a clock set back counts too
  s.away = { since: s.away ? s.away.since : s.tick, woke: now };
  s.tick = now;
}
// Give the strap a moment to report, then carry on with the same move if it still suits.
function wake(s, now, reading, moves, random) {
  s.tick = now;
  if (!reading && now - s.away.woke < GAP) return [];
  const { phase } = s, { id } = cardOf(s);
  endCard(s, now, 'away');
  recheck(s, reading);
  if (s.blind && s.phase !== phase) s.kept = { phase, id }; // for when the strap does report
  deal(s, now, reading, moves, random, s.phase === phase ? id : null);
  return ['card'];
}

// The one rule for what suits you right now. Nothing hard once the goal is met, without a signal, or above the zone.
const suits = (s, bpm) => s.met ? 'cool' : !bpm ? 'down' : bpm > s.hi ? s.phase === 'down' ? 'down' : 'ease' : bpm >= s.lo ? 'hold' : 'up';
const settledAt = (s, bpm) => !!bpm && bpm <= s.lo - SETTLED;
const recoveredAt = (s, bpm) => !!bpm && bpm <= s.lo - RECOVERED;

// You get a "down" after holding for two full cards' time, two full cards of easing that didn't work, or one "down".
const recoveryDue = s => s.phase === 'hold' ? s.held >= 2 * MOST : s.phase === 'ease' ? s.run >= 2 : s.phase === 'down' && s.run < 2;
// The phase after this card and what ended it, or null to stay on the card.
function whatNext(s, bpm, timeUp) {
  const { phase } = s, fit = suits(s, bpm);
  if (phase === 'cool') return s.phaseMs >= COOL ? ['finished', 'time'] : timeUp ? ['cool', 'time'] : null;
  if (phase === 'warm') return s.phaseMs >= WARM ? [fit, 'time'] : timeUp ? ['warm', 'time'] : null;
  if (s.met) return [fit, 'goal'];
  if (phase === 'hold' && recoveryDue(s) && fit !== 'up') return ['down', 'time'];
  if (phase === 'ease' ? bpm && bpm <= middle(s) : phase === 'down' ? recoveredAt(s, bpm) : phase === 'up' ? bpm >= middle(s) : bpm && fit !== phase) return [fit, 'heart'];
  if (!timeUp) return null;
  if (recoveryDue(s) && !(phase === 'ease' && fit === 'hold')) return ['down', 'time'];
  return [fit, 'time'];
}
// What should follow this card if it does its job: { role, id }, or null if the workout ends with it.
export function comingUp(s, bpm) {
  const goesTo = !bpm ? bpm : s.phase === 'up' ? Math.max(bpm, middle(s)) : s.phase === 'ease' ? Math.min(bpm, middle(s)) : s.phase === 'down' && (s.run < 2 || bpm < s.lo) ? Math.min(bpm, s.lo - RECOVERED) : bpm;
  const rest = Math.max(0, MOST - s.cardMs), held = s.held + (s.phase === 'hold' ? rest : 0);
  const [phase] = whatNext({ ...s, phaseMs: s.phaseMs + rest, held }, goesTo, true), role = roleIn(phase);
  return phase === 'finished' ? null : { role, id: planned(s, role, settledAt(s, goesTo)) };
}

const wasDone = c => !!c.id && c.how !== 'skipped' && c.how !== 'killed' && c.end - c.start >= LEAST;
const kindOf = x => x.type || x.id; // a move with no type is a type of its own
function endCard(s, now, how) {
  const card = cardOf(s);
  if (card.end) return;
  card.end = s.away ? s.away.since : now; card.how = how;
  if (card.id && how === 'skipped' || wasDone(card)) s.types[kindOf(card)] = (s.types[kindOf(card)] || 0) + 1;
}
function deal(s, now, reading, moves, random = Math.random, keep = null) {
  s.away = null;
  const role = roleIn(s.phase), before = cardOf(s), last = before && before.id, settled = settledAt(s, reading && reading.bpm);
  const can = fits(s, moves, role, settled), move = can.find(m => m.id === keep) || can.find(m => s.upcoming && m.id === planned(s, role, settled) && m.id !== last) || draw(s, can, last, random);
  const sides = !!(move && move.sides);
  s.cards.push({ id: move ? move.id : null, role, start: now, type: move ? move.type : '', sides, ...(sides && { first: startSide(s) }) });
  s.cardMs = 0; s.turn = 0; s.turnMs = 0; s.turnLasts = SIDE; s.ending = null; s.reached = false;
  // Pick what follows now, so the card can show it. A fresh move has a stand-in, in case your heart rate hasn't settled.
  s.upcoming = Object.fromEntries(['up', 'hold', 'down'].map(r => {
    const pick = calm => draw(s, fits(s, moves, r, calm), cardOf(s).id, random), first = pick(true), other = first && first.fresh ? pick(false) : first;
    return [r, { settled: first ? first.id : null, not: other ? other.id : null }];
  }));
}
const planned = (s, role, settled) => s.upcoming[role][settled ? 'settled' : 'not'];
const tooSoon = (s, m, role) => s.phase === 'warm' && role === 'down' && (m.late || m.fresh);
const fits = (s, moves, role, settled) => moves.filter(m => m.role.includes(role) && (settled || !m.fresh) && !tooSoon(s, m, role));
// One of the moves of the type done least, and not the same move twice in a row if there is another.
function draw(s, moves, last, random) {
  const others = moves.filter(m => m.id !== last), from = others.length ? others : moves;
  const now = cardOf(s), doing = now && !now.end && now.id && kindOf(now); // counts as done by the time the next is dealt
  const done = m => (s.types[kindOf(m)] || 0) + (kindOf(m) === doing ? 1 : 0), least = Math.min(...from.map(done)), best = from.filter(m => done(m) === least);
  return best[Math.floor(random() * best.length)] || null;
}

// blind: only easy for want of a signal, so it needn't last once there is one.
function enterPhase(s, phase, blind = false) { s.phase = phase; s.phaseMs = 0; s.run = 1; s.blind = blind; if (phase !== 'hold' && phase !== 'ease') s.held = 0; }
// Before dealing out of turn, move to the phase that suits now.
function recheck(s, reading) {
  const bpm = reading && reading.bpm, stay = s.phase === 'warm' || s.phase === 'ease' && bpm > middle(s) || s.phase === 'down' && !recoveredAt(s, bpm) && !(s.blind && bpm);
  const phase = stay && !s.met ? s.phase : suits(s, bpm);
  if (phase !== s.phase) enterPhase(s, phase, phase === 'down' && !bpm);
}
// Deal another card out of turn. how is 'skipped' or 'killed'.
export function redeal(s, now, reading, moves, how, random) {
  noticeSleep(s, now);
  s.tick = now;
  endCard(s, now, how);
  recheck(s, reading);
  deal(s, now, reading, moves, random);
}
export function undoKill(s, id) {
  const card = s.cards.findLast(c => c.id === id && c.how === 'killed');
  if (card) card.how = 'skipped';
}
export function finishEarly(s, now) { noticeSleep(s, now); endCard(s, now, 'finished'); }
export function resume(s, now, reading, moves, random) { s.tick = now; recheck(s, reading); deal(s, now, reading, moves, random); }

// Sides are 0 for left and 1 for right. The next one-sided move starts on the other side from the last.
export const startSide = s => { const last = s.cards.findLast(c => c.sides); return last && !last.first ? 1 : 0; };
export const sideOf = s => cardOf(s).sides ? (cardOf(s).first + s.turn) % 2 : 0;
// Time until the switch, or null while your heart could still cut this side short.
export const sideLeft = s => s.turn && s.turn % 2 === 0 && !s.ending ? null : s.turnLasts - s.turnMs;

// How the workout went. rises has how far each "up" move drove heart rate up, on average, highest first.
export function circuitStats(s) {
  const byMove = new Map();
  s.cards.filter(c => c.id && c.role === 'up' && c.end - c.start >= LEAST).forEach(c => {
    const seen = s.samples.filter(p => p.ok && p.t >= c.start + LAG && p.t <= c.end + LAG);
    if (seen.length < 2) return;
    byMove.set(c.id, [...(byMove.get(c.id) || []), peakOf(seen) - seen[0].bpm]);
  });
  const rises = [...byMove].map(([id, list]) => ({ id, rise: Math.round(list.reduce((a, b) => a + b, 0) / list.length) })).filter(x => x.rise > 0).sort((a, b) => b.rise - a.rise);
  // A move dealt again on waking is still the one move.
  const moves = s.cards.filter((c, i, all) => wasDone(c) && !(i && all[i - 1].how === 'away' && all[i - 1].id === c.id && wasDone(all[i - 1]))).length;
  return { moves, inZone: s.inZone, peak: peakOf(s.samples), drop: fallInMinute(s.samples), rises };
}
