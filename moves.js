import { EXERCISES, SLIDING_OK } from './exercises.js';

// What someone has set up for Circuit on this device. Moves are kept as changes, so the list in exercises.js can grow.
export const NEW_SETUP = { minutes: 9, gear: [], on: {}, edits: {}, added: [] };

// The fields that differ from the list. bad is a listed link that was rejected, so a new one in the list still shows.
function ownChanges(id, { bad, ...fields }) {
  const listed = EXERCISES.find(m => m.id === id) || {}, same = (a, b) => JSON.stringify(a || '') === JSON.stringify(b || '');
  if ('link' in fields && (!fields.link || fields.link === listed.link)) bad = fields.link ? null : listed.link;
  if (!fields.link) delete fields.link;
  const mine = Object.fromEntries(Object.entries(fields).filter(([k, v]) => !same(v, listed[k])));
  return bad && bad === listed.link ? { ...mine, bad } : mine;
}
export function readSetup(saved) {
  const s = { ...NEW_SETUP, ...saved };
  if (!(Number.isFinite(s.minutes) && s.minutes >= 1 && s.minutes <= 60 && Array.isArray(s.gear) && Array.isArray(s.added) && s.on && s.edits)) return NEW_SETUP;
  // Once a change has been copied into exercises.js, the list takes over.
  const edits = Object.fromEntries(Object.entries(s.edits).map(([id, e]) => [id, ownChanges(id, e)]).filter(([, e]) => Object.keys(e).length));
  return { ...s, edits, added: s.added.filter(a => !EXERCISES.some(m => m.id === a.id)) };
}

export const allMoves = setup => [...EXERCISES.map(m => {
  const { bad, ...mine } = setup.edits[m.id] || {};
  return { ...m, ...(bad && { link: '' }), ...mine };
}), ...setup.added].map(m => ({ ...m, on: setup.on[m.id] ?? !m.off }));

// Why a move that is switched on still won't come up, or '' if it can.
export function heldBack(move) {
  if (move.slides && !SLIDING_OK) return 'needs a floor that grips';
  if (move.fresh && move.role.every(r => r === 'hold')) return 'needs a settled heart rate, so never in the zone';
  return '';
}
export const dealable = setup => allMoves(setup).filter(m => m.on && (!m.gear || setup.gear.includes(m.gear)) && !heldBack(m));

export const switchMove = (setup, id, on) => ({ ...setup, on: { ...setup.on, [id]: on } });
export function changeMove(setup, id, fields) {
  if (setup.added.some(m => m.id === id)) return { ...setup, added: setup.added.map(m => m.id === id ? { ...m, ...fields } : m) };
  // Keep only what differs, so later changes to the rest of the move still arrive.
  const { [id]: old = {}, ...edits } = setup.edits, next = { ...old, ...fields };
  if (old.link && !next.link) delete next.link; // back to the listed one
  const mine = ownChanges(id, next);
  return { ...setup, edits: Object.keys(mine).length ? { ...edits, [id]: mine } : edits };
}
export function addMove(setup, fields, random = Math.random) {
  const slug = fields.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'move';
  return { ...setup, added: [...setup.added, { gear: '', type: '', ...fields, id: `${slug}-${random().toString(36).slice(2, 7)}` }] };
}
// Whole moves, ready to copy into exercises.js.
export const changedMoves = setup => allMoves(setup).filter(m => setup.edits[m.id] || setup.added.some(a => a.id === m.id)).map(({ on, ...m }) => m);

// Where to play an example inside the app, or null if it can only open as a page.
export function playerFor(link) {
  let url;
  try { url = new URL(link); } catch (e) { return null; }
  const host = url.hostname.replace(/^(www|m)\./, ''), path = url.pathname.split('/').filter(Boolean);
  const id = host === 'youtu.be' ? path[0] : host === 'youtube.com' ? url.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(path[0]) ? path[1] : null) : null;
  if (!/^[\w-]{6,20}$/.test(id || '')) return null;
  const [, h = 0, m = 0, s = 0] = (url.searchParams.get('t') || url.searchParams.get('start') || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/) || [];
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&start=${h * 3600 + m * 60 + +s}`;
}
export const isLink = link => /^https?:\/\/\S+$/i.test(link);
