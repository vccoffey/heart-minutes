import { GAP } from '../zone.js';
import { newJourney, skip, step } from '../journey.js';

// Runs a journey on made-up time, the way the page does: a reading a second, a step every 250 ms.
export function runJourney({ lo = 140, rounds = 1 } = {}) {
  let now = 1_000_000, last = null;
  const s = newJourney({ lo, rounds, bpm: 80, now }), events = [];
  const run = {
    s, events,
    // bpm null means no signal
    hold(bpm, seconds) {
      for (let i = 0; i < seconds * 4 && !s.complete; i++) {
        now += 250;
        if (bpm && i % 4 === 0) { last = { t: now, bpm, ok: true }; s.samples.push(last); }
        events.push(...step(s, now, last && now - last.t < GAP ? last : null));
      }
      return run;
    },
    skip() { events.push(...skip(s, now)); return run; },
    toClimb() { return run.hold(100, 300); },
  };
  return run;
}
