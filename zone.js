export const GAP = 5000; // a longer silence than this counts for nothing
// The warning band inside each end of a zone, in beats: raise it if arrows come too late.
// Set from a real recording: heart rate barely moved for 15 s after stopping, then fell up to 2 beats a second.
export const EDGE = 6;

export const ZONE = 20; // how wide a zone is, in beats

export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// Milliseconds spent at or above each rate. Each reading holds until the next one.
export function timeAbove(samples, rates) {
  const out = rates.map(() => 0);
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], dt = samples[i].t - a.t;
    if (!a.ok || dt > GAP) continue;
    rates.forEach((r, k) => { if (a.bpm >= r) out[k] += dt; });
  }
  return out;
}

// Where a heart rate sits in a zone: size runs 0 to 1 toward the end inside it, and with distance outside it.
export function place(bpm, lo, hi) {
  if (bpm < lo) return { at: 'low', dir: 1, beats: Math.ceil(lo - bpm), size: clamp(0.5 + (lo - bpm) / 60, 0.5, 1) };
  if (bpm > hi) return { at: 'high', dir: -1, beats: Math.ceil(bpm - hi), size: clamp(0.5 + (bpm - hi) / 30, 0.5, 1) };
  if (bpm < lo + EDGE) return { at: 'edge', dir: 1, size: (lo + EDGE - bpm) / EDGE };
  if (bpm > hi - EDGE) return { at: 'edge', dir: -1, size: (bpm - hi + EDGE) / EDGE };
  return { at: 'center', dir: 0, size: 0 };
}

// The biggest fall in heart rate over one minute.
export function fallInMinute(samples) {
  const ok = samples.filter(p => p.ok);
  let fall = 0, j = 0;
  ok.forEach(p => { while (j < ok.length && ok[j].t < p.t + 60000) j++; if (j < ok.length && ok[j].t < p.t + 65000) fall = Math.max(fall, p.bpm - ok[j].bpm); });
  return fall;
}
export const peakOf = samples => samples.reduce((m, p) => p.ok ? Math.max(m, p.bpm) : m, 0);
