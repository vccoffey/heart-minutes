import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circuitStats, comingUp, COOL, LEAST, MOST, SIDE_LEAST, sideLeft, sideOf, startSide, undoKill } from '../circuit.js';
import { dealable, NEW_SETUP } from '../moves.js';
import { runCircuit, seeded } from './fake-body.js';

const real = dealable(NEW_SETUP);
const move = (id, role, more) => ({ id, name: id, role: [role], gear: '', type: id, ...more });
const few = [move('jump', 'up'), move('burpee', 'up'), move('lunge', 'hold'), move('squat', 'hold'), move('reach', 'down'), move('roll', 'down')];
const warm = (options) => runCircuit({ moves: few, ...options }).run(240, 100);
const resting = () => warm().run(270, 150); // an up, then a full hold

test('whole workouts reach the goal, and every card is 30 seconds to 2 minutes', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const { s } = runCircuit({ moves: real, seed }).run(3600);
    assert.equal(s.complete, true, `seed ${seed} never finished`);
    assert.ok(s.inZone >= s.goal);
    s.cards.forEach(c => assert.ok(c.end - c.start >= LEAST && c.end - c.start <= MOST, `${c.id} lasted ${c.end - c.start}`));
    s.cards.slice(1).forEach((c, i) => assert.notEqual(c.id, s.cards[i].id));
    assert.deepEqual([...new Set(s.cards.map(c => c.role))].sort(), ['down', 'hold', 'up']);
  }
});

test('4 minutes of warm-up, then up', () => {
  const run = runCircuit({ moves: few }).run(239, 100);
  assert.equal(run.card.role, 'down');
  assert.equal(run.run(1, 100).card.role, 'up');
});

test('reaching the middle of the zone deals a hold, but never before 30 seconds', () => {
  const run = warm().run(29, 150);
  assert.equal(run.card.role, 'up');
  run.run(1, 150);
  assert.equal(run.card.role, 'hold');
  assert.equal(run.s.cards.at(-2).how, 'heart');
});

test('an up carries on through the bottom of the zone, and says so once', () => {
  const run = warm().run(60, 149).run(5, 135).run(54, 149);
  assert.equal(run.card.role, 'up');
  assert.equal(run.events.filter(e => e === 'zone').length, 1);
  assert.equal(run.run(1, 149).card.role, 'hold');
  assert.equal(run.s.cards.at(-2).how, 'time');
});

test('an up that never reaches the zone is followed by another', () => {
  const run = warm().run(120, 130);
  assert.equal(run.card.role, 'up');
  assert.equal(run.s.cards.at(-2).how, 'time');
});

test('two full holds, then recovery', () => {
  const run = warm().run(30, 150).run(120, 150);
  assert.equal(run.card.role, 'hold');
  assert.equal(run.run(120, 150).card.role, 'down');
});

test('a hold ends early above the zone or below it', () => {
  assert.equal(warm().run(30, 150).run(30, 165).card.role, 'down');
  assert.equal(warm().run(30, 150).run(30, 135).card.role, 'up');
});

test('going above the zone eases you back to the middle of it, then holds', () => {
  const run = warm().run(30, 165);
  assert.deepEqual([run.s.phase, run.card.role, comingUp(run.s, 165).role], ['ease', 'down', 'hold']);
  assert.equal(run.run(40, 155).s.phase, 'ease');
  assert.equal(run.skip().s.phase, 'ease');
  assert.equal(run.run(30, 150).s.phase, 'hold');
});

test('easing off does not put off a recovery', () => {
  const run = warm().run(30, 150).run(120, 150).run(60, 150).run(1, 165);
  assert.equal(run.s.phase, 'ease');
  assert.equal(run.run(30, 150).s.phase, 'hold');
  assert.equal(run.run(58, 150).s.phase, 'hold');
  assert.equal(run.run(2, 150).s.phase, 'down');
});

test('two full cards above the zone lead to a full recovery', () => {
  const run = warm().run(30, 165).run(239, 165);
  assert.equal(run.s.phase, 'ease');
  assert.equal(run.run(1, 165).s.phase, 'down');
  assert.equal(run.run(30, 150).s.phase, 'down');
});

test('recovery ends at 30 beats below the zone, or after two cards', () => {
  const run = resting;
  assert.equal(run().run(30, 110).card.role, 'up');
  assert.equal(run().run(120, 125).card.role, 'down');
  assert.equal(run().run(240, 125).card.role, 'up');
});

test('up is only dealt below the zone, even when time runs out', () => {
  const role = bpm => runCircuit({ moves: few }).run(240, bpm).card.role;
  assert.deepEqual([165, 150, 130].map(role), ['down', 'hold', 'up']);
  const recovered = bpm => resting().run(239, bpm);
  [[165, 'down'], [150, 'hold'], [130, 'up']].forEach(([bpm, want]) => {
    const run = recovered(bpm);
    assert.equal(comingUp(run.s, bpm).role, want);
    assert.equal(run.run(1, bpm).card.role, want);
  });
});

test('without a signal only easy moves are dealt, and no minutes count', () => {
  const run = warm().run(30, 150), before = run.s.inZone;
  run.run(600, null);
  assert.equal(run.card.role, 'down');
  assert.ok(run.s.inZone - before <= 5000);
  assert.equal(runCircuit({ moves: few }).run(240, null).card.role, 'down');
});

test('meeting the goal starts a 3-minute cool-down that finishes the workout', () => {
  const run = warm({ minutes: 1 }).run(60, 150);
  assert.ok(run.events.includes('goal'));
  run.run(30, 150);
  assert.equal(run.s.phase, 'cool');
  run.run(180, 100);
  assert.equal(run.events.at(-1), 'finished');
  assert.ok(run.s.cards.at(-1).end);
});

test('one-sided moves switch every 30 seconds and last at least a minute', () => {
  const run = runCircuit({ moves: few.map(m => ({ ...m, sides: true })) }).run(240, 100).run(29, 150);
  const { first } = run.card;
  assert.equal(sideOf(run.s), first);
  run.run(1, 150);
  assert.equal(sideOf(run.s), 1 - first);
  assert.equal(run.events.at(-1), 'side');
  assert.equal(run.run(29, 150).card.role, 'up');
  assert.equal(run.run(1, 150).card.role, 'hold');
});

const sided = few.map(m => ({ ...m, sides: true }));
const lasted = c => (c.end - c.start) / 1000;
test('a one-sided move due to end switches early and gives the second side the same time', () => {
  const after = seconds => runCircuit({ moves: sided }).run(240, 100).run(60 + seconds, 130);
  const early = after(14).run(1, 150);
  assert.deepEqual(early.events.slice(-2), ['side', 'zone']);
  early.run(20, 150);
  assert.ok(Math.abs(lasted(early.s.cards.at(-2)) - 88) <= 1);
  assert.equal(early.s.cards.at(-2).how, 'heart');
  const barely = after(2).run(30, 150);
  assert.equal(lasted(barely.s.cards.at(-2)), 60 + 2 * SIDE_LEAST / 1000);
  assert.equal(lasted(after(40).run(30, 150).s.cards.at(-2)), 120);
});

test('the countdown only shows a time that will hold', () => {
  const at = seconds => runCircuit({ moves: sided }).run(240, 100).run(seconds, 130);
  assert.deepEqual([at(10), at(40), at(70), at(100)].map(r => sideLeft(r.s)), [20000, 20000, null, 20000]);
  const ending = at(62).run(1, 150), left = sideLeft(ending.s), side = sideOf(ending.s);
  assert.ok(left > 0);
  assert.notEqual(sideOf(ending.run(left / 1000, 150).s), side);
});

test('a one-sided move that is ending still ends if your heart rate moves back', () => {
  const run = runCircuit({ moves: sided }).run(240, 100).run(70, 130).run(1, 150).run(15, 130);
  assert.deepEqual([run.s.cards.at(-2).role, run.s.cards.at(-2).how, run.card.role], ['up', 'heart', 'up']);
});

test('one-sided moves take turns at which side starts', () => {
  const { s } = runCircuit({ moves: real.map((m, i) => ({ ...m, sides: i % 2 === 0 })) }).run(3600);
  const firsts = s.cards.filter(c => c.sides).map(c => c.first);
  assert.ok(firsts.length > 4);
  assert.deepEqual(firsts, firsts.map((_, i) => i % 2));
  assert.equal(startSide(s), firsts.length % 2);
});

test('fresh and late moves stay out of the warm-up', () => {
  const run = runCircuit({ moves: [...few.filter(m => !m.role.includes('down')), move('bottoms-up', 'down', { fresh: true }), move('windmill', 'down', { late: true })] });
  assert.equal(run.card.id, null);
  run.run(110, 80);
  assert.equal(comingUp(run.s, 80).id, null);
  run.run(129, 80);
  assert.ok(run.s.cards.every(c => c.id === null));
  assert.ok(run.run(1, 165).card.id);
});

test('skip and kill deal another card for the same role', () => {
  const run = warm(), first = run.card.id;
  run.skip();
  assert.equal(run.card.role, 'up');
  assert.notEqual(run.card.id, first);
  const second = run.card.id;
  run.skip('killed');
  assert.deepEqual(run.s.cards.slice(-3, -1).map(c => c.how), ['skipped', 'killed']);
  undoKill(run.s, second);
  assert.equal(run.s.cards.at(-2).how, 'skipped');
});

test('skipping or coming back without a signal deals an easy move', () => {
  assert.equal(warm().run(10, null).skip().card.role, 'down');
  assert.equal(warm().run(30, 150).run(10, null).skip('killed').card.role, 'down');
  assert.equal(warm().pause().card.role, 'down');
});

// pause() stops readings, so a long one also loses the signal.
test('skipping or coming back deals what suits your heart rate now', () => {
  const at = bpm => warm().run(10, bpm);
  [[170, 'down'], [150, 'hold'], [130, 'up']].forEach(([bpm, want]) => {
    assert.equal(at(bpm).skip().card.role, want);
    assert.equal(at(bpm).skip('killed').card.role, want);
    assert.equal(at(bpm).pause(1).card.role, want);
    assert.equal(warm().run(30, 150).run(10, bpm).skip().card.role, want);
  });
  const recovering = bpm => resting().run(10, bpm);
  assert.equal(recovering(125).skip().card.role, 'down');
  assert.equal(recovering(110).skip().card.role, 'up');
  assert.equal(recovering(110).pause(1).card.role, 'up');
});

// However the buttons are pressed and the heart behaves, a hard move never comes above the zone or without a signal.
test('an up is never dealt in the zone, above it, or without a signal', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const random = seeded(seed), run = runCircuit({ moves: real, seed });
    for (let i = 0; i < 80 && !run.s.complete; i++) {
      const before = run.s.cards.length, roll = random(), bpm = random() < 0.15 ? null : Math.round(90 + random() * 90);
      run.run(1 + Math.floor(random() * 50), bpm);
      if (roll < 0.3) run.skip(roll < 0.1 ? 'killed' : 'skipped'); else if (roll < 0.35) run.pause();
      run.s.cards.slice(before).filter(c => c.role === 'up').forEach(c => {
        const seen = run.s.samples.findLast(p => p.t <= c.start);
        assert.ok(seen.bpm < 140 && c.start - seen.t < 5000, `seed ${seed}: up at ${seen.bpm}, ${c.start - seen.t} ms old`);
      });
    }
  }
});

test('skipping or coming back after the goal starts the cool-down', () => {
  const met = () => warm({ minutes: 1 }).run(50, 150).skip().run(12, 150);
  assert.equal(met().s.phase, 'hold');
  assert.equal(met().skip().s.phase, 'cool');
  assert.equal(met().pause().s.phase, 'cool');
});

test('a move with no type takes its turn like the rest', () => {
  const run = runCircuit({ moves: [...few, move('mine', 'up', { type: '' }), move('sprint', 'up')] }).run(240, 100).run(960, 130);
  const ups = run.s.cards.filter(c => c.role === 'up' && c.end).map(c => c.id);
  assert.equal(ups.filter(id => id === 'mine').length, ups.length / 4);
});

test('fresh moves are only dealt 25 beats below the zone', () => {
  const moves = [...few.filter(m => !m.role.includes('up')), move('catch', 'up', { fresh: true })];
  assert.equal(runCircuit({ moves }).run(240, 116).card.id, null);
  assert.equal(runCircuit({ moves }).run(240, 115).card.id, 'catch');
});

test('with no move for a role the card is empty, with the same limits', () => {
  const run = runCircuit({ moves: [] }).run(3600);
  assert.equal(run.s.complete, true);
  assert.ok(run.s.cards.every(c => c.id === null && c.end - c.start >= LEAST && c.end - c.start <= MOST));
});

test('the types done least come first', () => {
  const run = runCircuit({ moves: [move('a', 'down'), move('b', 'down'), move('c', 'down')] }).run(240, null).run(360, null);
  assert.deepEqual(Object.values(run.s.types).sort(), [1, 2, 2]);
});

test('every card is of a type done least, counting the one before it', () => {
  const type = id => real.find(m => m.id === id).type;
  for (let seed = 1; seed <= 20; seed++) {
    const { s } = runCircuit({ moves: real, seed }).run(3600), counts = {};
    s.cards.forEach((c, i) => {
      const from = real.filter(m => m.role.includes(c.role) && !m.fresh && m.id !== s.cards[i - 1]?.id), least = Math.min(...from.map(m => counts[m.type] || 0));
      assert.equal(counts[type(c.id)] || 0, least, `seed ${seed}, card ${i}`);
      counts[type(c.id)] = (counts[type(c.id)] || 0) + 1;
    });
  }
});

test('the card shown as next is the one dealt', () => {
  const run = warm().run(20, 150), next = comingUp(run.s, 150);
  run.run(10, 150);
  assert.deepEqual([run.card.role, run.card.id], [next.role, next.id]);
});

test('a recovery card shows the move you get once recovered', () => {
  const moves = [...few.filter(m => !m.role.includes('up')), move('catch', 'up', { fresh: true }), move('jump', 'up', { type: 'later' })];
  const recovering = () => runCircuit({ moves }).run(240, 100).run(270, 150);
  [recovering().run(40, 120), recovering().run(150, 120)].forEach(run => {
    assert.equal(run.card.role, 'down');
    run.s.upcoming.up = { settled: 'catch', not: 'jump' };
    const next = comingUp(run.s, 120);
    assert.equal(run.run(60, 110).s.cards.findLast(c => c.role === 'up').id, next.id);
  });
});

test('time asleep counts for nothing', () => {
  const warming = runCircuit({ moves: few }).run(60, 100), at = warming.s.phaseMs;
  warming.sleep(300, 100);
  assert.deepEqual([warming.s.phase, warming.s.phaseMs, warming.card.role], ['warm', at, 'down']);
  const cooling = warm({ minutes: 1 }).run(100, 150);
  assert.equal(cooling.s.phase, 'cool');
  assert.ok(!cooling.sleep(600, 100).s.complete);
  const working = warm().run(20, 130), zone = working.s.inZone;
  assert.equal(working.sleep(600, 165).card.role, 'down');
  assert.equal(working.s.inZone, zone);
  assert.equal(warm().run(20, 130).sleep(600).run(6, null).card.role, 'down');
  [warming, cooling, working].forEach(({ s }) => s.cards.filter(c => c.end).forEach(c => assert.ok(c.end - c.start <= MOST)));
});

test('waking keeps your move if it still suits you', () => {
  const run = warm().run(20, 130), { id } = run.card;
  assert.equal(run.sleep(20).card.id, id); // no reading yet
  run.run(1, 130);
  assert.deepEqual([run.card.id, run.card.role, run.s.cards.at(-2).how], [id, 'up', 'away']);
  assert.equal(run.s.cards.at(-2).end - run.s.cards.at(-2).start, 20000);
});

test('a button pressed on waking deals one card and saves true times', () => {
  const run = warm().run(10, 130), count = run.s.cards.length;
  run.sleep(600, 130, r => r.skip()).run(5, 130);
  assert.equal(run.s.cards.length, count + 1);
  assert.equal(run.s.cards.at(-2).end - run.s.cards.at(-2).start, 10000);
  const done = warm().run(10, 130);
  done.sleep(600, 130, r => r.finish());
  const last = done.s.cards.find(c => c.how === 'finished');
  assert.equal(last.end - last.start, 10000);
});

test('an easy move dealt for want of a signal gives way when it returns', () => {
  const dropped = () => warm().run(112, 130).run(10, null);
  assert.equal(dropped().card.role, 'down');
  assert.equal(dropped().run(1, 130).card.role, 'up');
  assert.equal(dropped().run(1, 150).card.role, 'hold');
  assert.equal(dropped().run(1, 170).run(20, 130).card.role, 'down');
  assert.equal(resting().run(10, 130).run(10, null).run(10, 130).card.role, 'down');
});

test('a recovery earned by two full holds stands, even if the signal drops', () => {
  const run = warm().run(30, 130).run(235, 150);
  assert.deepEqual([run.card.role, run.s.run], ['hold', 2]);
  run.run(20, null);
  assert.equal(run.card.role, 'down');
  assert.equal(run.run(60, 150).card.role, 'down');
  assert.equal(run.run(1, 110).card.role, 'up');
});

test('a long dropout during a recovery ends with the signal back', () => {
  const run = resting().run(600, null);
  assert.equal(run.card.role, 'down');
  assert.equal(run.run(1, 130).card.role, 'up');
});

test('a move you skip waits its turn like one you did', () => {
  const moves = [...few.filter(m => !m.role.includes('up')), ...['a', 'b', 'c', 'd'].map(t => move(t, 'up', { type: t }))];
  const run = runCircuit({ moves }).run(240, 100), seen = [run.card.id];
  for (let i = 0; i < 7; i++) seen.push(run.run(2, 130).skip().card.id);
  assert.equal(new Set(seen.slice(0, 4)).size, 4);
  assert.equal(new Set(seen.slice(4)).size, 4);
});

test('the warm-up and cool-down end on time, even with a new card', () => {
  const run = runCircuit({ moves: few, minutes: 1 }).run(230, 100).skip();
  assert.equal(run.run(9, 100).s.phase, 'warm');
  assert.equal(run.run(1, 100).card.role, 'up');
  run.run(90, 150);
  assert.equal(run.s.phase, 'cool');
  run.run((COOL - run.s.phaseMs) / 1000 - 5, 100).skip();
  assert.ok(!run.s.complete);
  assert.ok(run.run(5, 100).s.complete);
});

test('the summary counts only moves you did', () => {
  const run = runCircuit({ moves: few }).run(120, 100).skip().skip().skip('killed').run(40, 100);
  run.sleep(60, 100).run(35, 100).sleep(60, 100).run(10, 100).finish();
  assert.equal(circuitStats(run.s).moves, 2);
  assert.equal(circuitStats(runCircuit({ moves: few }).run(121, 100).finish().s).moves, 1);
  assert.equal(circuitStats(warm().run(110, 130).sleep(60, 165).run(5, 165).finish().s).moves, 3);
  assert.deepEqual(runCircuit({ moves: [] }).run(10, 100).skip().s.types, {});
  assert.equal(circuitStats(runCircuit({ moves: [] }).run(300, 100).finish().s).moves, 0);
});

test('waking keeps your move even if the strap is slow to report', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const run = runCircuit({ moves: real, seed }).run(240, 100).run(20, 130), { id } = run.card;
    run.sleep(60).run(8, null);
    assert.equal(run.card.role, 'down');
    assert.equal(run.run(1, 130).card.id, id);
  }
});

test('a clock set back an hour costs nothing', () => {
  const run = warm().run(20, 150), { inZone } = run.s;
  run.sleep(-3600, 150).run(1, 150);
  assert.ok(run.s.inZone >= inZone && run.s.phaseMs >= 0 && run.s.cardMs >= 0);
});

test('a fresh move is only shown as next while your heart rate is settled', () => {
  const run = runCircuit({ moves: [...few.filter(m => !m.role.includes('up')), move('catch', 'up', { fresh: true }), move('jump', 'up', { type: 'later' })] }).run(239, 100);
  run.s.upcoming.up = { settled: 'catch', not: 'jump' };
  assert.equal(comingUp(run.s, 115).id, 'catch');
  assert.equal(comingUp(run.s, 120).id, 'jump');
  assert.equal(run.run(1, 120).card.id, 'jump');
});

test('stats say which moves drove heart rate up', () => {
  const { s } = runCircuit({ moves: few }).run(3600), stats = circuitStats(s);
  assert.ok(['jump', 'burpee'].includes(stats.rises[0].id));
  assert.ok(stats.peak > 140 && stats.drop > 10 && stats.inZone >= s.goal);
});
