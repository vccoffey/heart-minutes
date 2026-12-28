import { BASE, stageEnd, stageMs } from './journey.js';
import { timeAbove } from './zone.js';

export const newId = now => now + '-' + Math.random().toString(36).slice(2, 8);

// Bring a saved workout from any earlier version up to the current shape.
export function upgrade(s) {
  if (!s.mode) return { ...s, mode: 'buckets' };
  if (s.mode === 'circuit') return closeCard(s);
  if (s.mode !== 'journey' || s.times) return s;
  // Journeys from before the moving target stored their path as [stage + fraction, bpm].
  const out = { ...s, base: BASE, times: [] }, last = s.stages.length - 1;
  // It has a point for each reading with good contact, often after one from just before the start.
  const points = s.path.filter(Boolean), good = s.samples.filter(p => p.ok), early = Math.max(0, points.length - good.length);
  points.forEach(([x], i) => { out.times[Math.floor(x)] ??= good[Math.max(0, i - early)]?.t; });
  // They also left time above the zone out of the time held.
  out.log = s.log.map((x, r) => {
    const k = s.stages.findIndex(st => st.round === r + 1), from = out.times[k], to = stageEnd(out, k);
    const [above] = timeAbove(from ? s.samples.filter(p => p.t >= from && p.t < to) : [], [s.lo]);
    return { ...x, held: Math.max(x.held, above) };
  });
  out.path = s.path.map(p => { if (!p) return null; const at = Math.min(last, Math.floor(p[0])); return [at, (p[0] % 1) * stageMs(out, at), p[1]]; });
  out.u = (s.frac || 0) * stageMs(out, s.at);
  return out;
}

// If the page closed during a circuit, its last card was never ended.
function closeCard(s) {
  const card = s.cards.at(-1);
  return card.end ? s : { ...s, cards: [...s.cards.slice(0, -1), { ...card, end: s.away ? s.away.since : s.tick, how: 'finished' }] };
}
