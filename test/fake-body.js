import { GAP } from '../zone.js';
import { cardOf, finishEarly, newCircuit, redeal, resume, step } from '../circuit.js';

// Same numbers every run.
export function seeded(n) { return () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; }; }

// A circuit on made-up time, done by a body whose heart rate follows each card 15 seconds late.
// Pass bpm to run() to set the heart rate by hand, or null for no signal.
export function runCircuit({ moves, minutes = 9, seed = 1, pull = { up: 172, hold: 150, down: 92 } }) {
  let now = 1_000_000, bpm = 85, last = { t: now, bpm, ok: true };
  const random = seeded(seed), felt = [], s = newCircuit({ lo: 140, minutes, now, reading: last, moves, random }), events = [];
  const reading = () => last && now - last.t < GAP ? last : null;
  const run = {
    s, events,
    run(seconds, fixed) {
      for (let i = 0; i < seconds * 4 && !s.complete; i++) {
        now += 250;
        if (i % 4 === 0) {
          felt.push(pull[cardOf(s).role]);
          bpm += ((felt.length > 15 ? felt[felt.length - 16] : 85) - bpm) / 40;
          if (fixed !== undefined && fixed !== null) bpm = fixed;
          if (fixed !== null) { last = { t: now, bpm: Math.round(bpm), ok: true }; s.samples.push(last); }
        }
        events.push(...step(s, now, reading(), moves, random));
      }
      return run;
    },
    skip(how = 'skipped') { redeal(s, now, reading(), moves, how, random); return run; },
    pause(seconds = 60) { finishEarly(s, now); now += seconds * 1000; resume(s, now, reading(), moves, random); return run; },
    // press happens on waking, before the clock next ticks
    sleep(seconds, wakeAt, press) {
      now += seconds * 1000; last = wakeAt ? { t: now, bpm: wakeAt, ok: true } : null;
      if (press) press(run);
      events.push(...step(s, now, reading(), moves, random));
      return run;
    },
    finish() { finishEarly(s, now); return run; },
    get card() { return cardOf(s); },
  };
  return run;
}
