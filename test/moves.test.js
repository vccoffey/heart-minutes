import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, GEAR, TYPES } from '../exercises.js';
import { addMove, allMoves, changedMoves, changeMove, dealable, heldBack, NEW_SETUP, playerFor, readSetup, switchMove } from '../moves.js';

test('the exercise list is sound', () => {
  assert.equal(new Set(EXERCISES.map(m => m.id)).size, EXERCISES.length);
  EXERCISES.forEach(m => {
    assert.ok(m.name && m.role.length && m.role.every(r => ['up', 'hold', 'down'].includes(r)), m.id);
    assert.ok(TYPES.includes(m.type) && (m.gear === '' || GEAR[m.gear]), m.id);
    assert.ok(!m.link || playerFor(m.link), m.id);
  });
});

test('only moves with checked gear that are switched on are dealt', () => {
  const ids = setup => dealable(setup).map(m => m.id);
  assert.ok(ids(NEW_SETUP).includes('burpees'));
  ['fast-rope', 'handstand', 'skater-jumps'].forEach(id => assert.ok(!ids(NEW_SETUP).includes(id), id));
  assert.ok(ids({ ...NEW_SETUP, gear: ['rope'] }).includes('fast-rope'));
  assert.ok(ids(switchMove(NEW_SETUP, 'handstand', true)).includes('handstand'));
  assert.ok(!ids(switchMove(NEW_SETUP, 'burpees', false)).includes('burpees'));
});

test('a fresh move that is only a hold says why it is never dealt', () => {
  const move = allMoves(NEW_SETUP).find(m => m.id === 'figure-8-catches');
  assert.match(heldBack(move), /settled/);
});

test('changes keep the id, and added moves get their own', () => {
  let setup = changeMove(NEW_SETUP, 'burpees', { name: 'Burpees, slow' });
  setup = addMove(setup, { name: 'Wall sit!', role: ['hold'] });
  const { id } = setup.added[0];
  assert.match(id, /^wall-sit-\w+$/);
  setup = changeMove(setup, id, { name: 'Wall sit, long' });
  assert.deepEqual(changedMoves(setup).map(m => m.name), ['Burpees, slow', 'Wall sit, long']);
  assert.ok(dealable(setup).some(m => m.id === id));
});

test('an edit keeps only what differs from the list', () => {
  const { id, on, ...same } = allMoves(NEW_SETUP).find(m => m.id === 'burpees');
  const form = { sides: false, fresh: false, ...same };
  assert.deepEqual(changeMove(NEW_SETUP, 'burpees', form).edits, {});
  const setup = changeMove(NEW_SETUP, 'burpees', { ...form, link: 'https://example.com' });
  assert.deepEqual(setup.edits, { burpees: { link: 'https://example.com' } });
  assert.deepEqual(changeMove(setup, 'burpees', form).edits, {});
});

test('a move you added gives way once the list has it', () => {
  const mine = { id: 'mine', name: 'Mine', role: ['up'], gear: '', type: '' };
  const setup = readSetup({ ...NEW_SETUP, added: [{ ...mine, id: 'burpees' }, mine] });
  assert.deepEqual(setup.added, [mine]);
  assert.equal(allMoves(setup).filter(m => m.id === 'burpees').length, 1);
});

test('an edit gives way once the list says the same', () => {
  const { name } = EXERCISES.find(m => m.id === 'burpees');
  const setup = readSetup({ ...NEW_SETUP, edits: { burpees: { name, link: 'https://example.com' }, gone: { name: 'Gone' } } });
  assert.deepEqual(setup.edits.burpees, { link: 'https://example.com' });
  assert.deepEqual(changedMoves(readSetup({ ...NEW_SETUP, edits: { burpees: { name } } })), []);
});

test('a rejected example stays hidden only until the list has another', () => {
  const link = s => allMoves(s).find(m => m.id === 'burpees').link, listed = link(NEW_SETUP);
  const setup = changeMove(NEW_SETUP, 'burpees', { link: '' });
  assert.equal(link(readSetup(setup)), '');
  assert.deepEqual(setup.edits, { burpees: { bad: listed } });
  assert.equal(link(changeMove(setup, 'burpees', { name: 'Slow burpees', link: '' })), '');
  assert.equal(link(changeMove(setup, 'burpees', { link: 'https://example.com' })), 'https://example.com');
  assert.equal(link(changeMove(setup, 'burpees', { link: listed })), listed);
  assert.equal(link(readSetup({ ...setup, edits: { burpees: { bad: 'https://example.com/old' } } })), listed);
  assert.ok(changedMoves(setup).every(m => m.link === '' && !('bad' in m)));
});

test('rejecting your own example brings back the one in the list', () => {
  const link = s => allMoves(s).find(m => m.id === 'burpees').link, listed = link(NEW_SETUP);
  const own = s => changeMove(s, 'burpees', { link: 'https://example.com' }), reject = s => changeMove(s, 'burpees', { link: '' });
  assert.equal(link(reject(own(NEW_SETUP))), listed);
  assert.equal(link(readSetup(reject(own(reject(NEW_SETUP))))), '');
});

test('a damaged setup falls back to a new one', () => {
  assert.equal(readSetup({ minutes: 'x' }), NEW_SETUP);
  assert.equal(readSetup(null).minutes, 9);
});

test('YouTube links play inside the app from their start time', () => {
  const start = link => { const p = playerFor(link); return p && [p.match(/embed\/([\w-]+)/)[1], p.match(/start=(\d+)/)[1]]; };
  assert.deepEqual(start('https://www.youtube.com/watch?v=pQ37y0kj2BM&t=56s'), ['pQ37y0kj2BM', '56']);
  assert.deepEqual(start('https://youtu.be/pQ37y0kj2BM?t=1m5s'), ['pQ37y0kj2BM', '65']);
  assert.deepEqual(start('https://youtube.com/shorts/pQ37y0kj2BM'), ['pQ37y0kj2BM', '0']);
  assert.equal(playerFor('https://example.com/watch?v=pQ37y0kj2BM'), null);
  assert.equal(playerFor('javascript:alert(1)'), null);
});
