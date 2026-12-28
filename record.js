import { BASE, stageMs } from './journey.js';

export const newId = now => now + '-' + Math.random().toString(36).slice(2, 8);

// Bring a saved workout from any earlier version up to the current shape.
export function upgrade(s) {
  if (!s.mode) return { ...s, mode: 'buckets' };
  if (s.mode !== 'journey' || s.times) return s;
  // Journeys from before the moving target stored their path as [stage + fraction, bpm].
  const out = { ...s, base: BASE, times: [] }, last = s.stages.length - 1;
  s.path.filter(Boolean).forEach(([x], i) => { out.times[Math.floor(x)] ??= s.samples[Math.min(i, s.samples.length - 1)].t; });
  out.path = s.path.map(p => { if (!p) return null; const at = Math.min(last, Math.floor(p[0])); return [at, (p[0] % 1) * stageMs(s, at), p[1]]; });
  out.u = (s.frac || 0) * stageMs(s, s.at);
  return out;
}
