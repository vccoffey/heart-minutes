// The moves Circuit deals from. Add a line to add a move.
//
// id     permanent. Workouts are saved with it, so never change one or use it again. Rename a move by its name.
// role   what it does to your heart rate: 'up' drives it up, 'hold' keeps it there, 'down' lets it fall. Can be several.
// gear   '' for none, or a key from GEAR
// type   the kind of movement, so a workout stays balanced
// sides  true if it works one side at a time
// fresh  true if it is only dealt once your heart rate has settled, and never in the warm-up: release and catch, or bottoms-up overhead
// late   true if it stays out of the warm-up: a loaded move to do once you are warm
// slides true if it would push a rug around on a hard floor
// off    true if it stays out until you turn it on
// link   an example. YouTube links can start at a time: &t=56s
//
// Roles are first guesses. Saved workouts will correct them: see docs/circuit.md.

export const SLIDING_OK = false; // true in summer, or on a floor that grips

export const GEAR = {
  rope: 'Jump rope', kettlebell: 'Kettlebell', dumbbells: 'Dumbbells', bands: 'Bands', bar: 'Pull-up bar', step: 'Stairs or a step',
};

export const TYPES = ['hinge', 'squat', 'push', 'row', 'vertical pull', 'side to side', 'rotation', 'carry', 'balance', 'core', 'crawl', 'jump'];

const yt = (id, t) => `https://www.youtube.com/watch?v=${id}` + (t ? `&t=${t}s` : '');
// Kellen Milad, Strength + Flow Fitness
const mixed = t => yt('pQ37y0kj2BM', t); // 30-minute bodyweight workout
const primal = t => yt('IePbJlgDWV8', t); // 22 primal movements
const intense = t => yt('SDno-DVKLbA', t); // Intense primal movement workout
const bell = t => yt('Z65i4B67t8M', t); // 25-minute kettlebell workout

export const EXERCISES = [
  // ---------- No gear: up ----------
  { id: 'bouncing', name: 'Bouncing', role: ['up'], gear: '', type: 'jump', link: mixed(56) },
  { id: 'high-knees', name: 'High knees', role: ['up'], gear: '', type: 'jump', link: yt('WofWmk-4qU4') },
  { id: 'squat-jumps', name: 'Squat jumps', role: ['up'], gear: '', type: 'squat', link: yt('8Sl9h44XNJA') },
  { id: 'jump-patterns', name: 'Jump patterns, straight up and down', role: ['up'], gear: '', type: 'jump', link: intense(696) },
  { id: 'rolling-get-ups', name: 'Rolling get-ups', role: ['up', 'hold'], gear: '', type: 'squat', link: mixed(1420) },
  { id: 'sprawls', name: 'Sprawls', role: ['up'], gear: '', type: 'push', link: mixed(640) },
  { id: 'arching-sprawls', name: 'Arching sprawls', role: ['up'], gear: '', type: 'push', link: primal(1083) },
  { id: 'burpees', name: 'Burpees', role: ['up'], gear: '', type: 'push', link: yt('XuRtKqvt8Ns') },
  { id: 'get-up-tuck-jump-sprawl', name: 'Get-up, tuck jump, sprawl', role: ['up'], gear: '', type: 'jump', link: intense(902) },
  { id: 'rock-up-switch-lunge', name: 'Rock-up switch lunge', role: ['up'], gear: '', type: 'squat', link: mixed(770) },
  { id: 'mountain-climbers', name: 'Mountain climbers', role: ['up'], gear: '', type: 'core', link: yt('hq_0YlyfqGM') },
  // These travel, so they wait for summer
  { id: 'broad-jump-crawl-back', name: 'Broad jump, crawl back', role: ['up'], gear: '', type: 'jump', slides: true, link: mixed(1095) },
  { id: 'skater-jumps', name: 'Skater jumps', role: ['up'], gear: '', type: 'side to side', slides: true, link: yt('gI4_X1YHLwI') },
  { id: 'lateral-shuffle', name: 'Lateral shuffle', role: ['up'], gear: '', type: 'side to side', slides: true, link: mixed(120) },
  { id: 'frog-jumps', name: 'Frog jumps', role: ['up'], gear: '', type: 'squat', slides: true, link: yt('lgj0VM4gXjk') },
  { id: 'side-traveling-ape', name: 'Side-traveling ape', role: ['up'], gear: '', type: 'side to side', slides: true, link: yt('iWyQACRxATU') },
  { id: 'gorilla-scrambles', name: 'Gorilla scrambles', role: ['up'], gear: '', type: 'side to side', slides: true, link: yt('pBcYG6HuDLA') },
  { id: 'fast-bear-crawl', name: 'Fast bear crawl', role: ['up'], gear: '', type: 'crawl', slides: true, link: yt('ZFWoniV_7t8') },
  { id: 'crawl-hop-to-squat', name: 'Crawl hop to squat', role: ['up'], gear: '', type: 'crawl', slides: true, link: primal(997) },
  { id: 'front-steps', name: 'Front steps', role: ['up'], gear: '', type: 'crawl', slides: true, link: yt('OyIlgg3yPAI') },

  // ---------- No gear: hold ----------
  { id: 'crawl-out-and-kick-through', name: 'Crawl out and kick through', role: ['hold'], gear: '', type: 'rotation', link: mixed(185) },
  { id: 'foot-hand-crawl', name: 'Foot-hand crawl', role: ['hold'], gear: '', type: 'crawl', link: mixed(380) },
  { id: 'inverted-crawl', name: 'Inverted crawl', role: ['hold'], gear: '', type: 'crawl', link: mixed(705) },
  { id: 'squat-walk', name: 'Squat walk', role: ['hold'], gear: '', type: 'squat', link: mixed(900) },
  { id: 'pike-push-ups', name: 'Pike push-ups', role: ['hold'], gear: '', type: 'push', link: mixed(965) },
  { id: 'side-sit-switches', name: 'Side sit switches', role: ['hold'], gear: '', type: 'rotation', link: mixed(1160) },
  { id: 'lateral-hip-rolls', name: 'Lateral hip rolls', role: ['hold'], gear: '', type: 'side to side', link: mixed(835) },
  { id: 'v-ups', name: 'V-ups', role: ['hold'], gear: '', type: 'core', link: mixed(1355) },
  { id: 'single-leg-squats', name: 'Single-leg squats', role: ['hold'], gear: '', type: 'squat', sides: true, link: primal(742) },
  { id: 'cross-squats', name: 'Cross squats', role: ['hold'], gear: '', type: 'squat', link: intense(626) },
  { id: 'cossack-squats', name: 'Cossack squats', role: ['hold'], gear: '', type: 'side to side', link: yt('Zi_x6s6YXHo') },
  { id: 'walking-lunge-with-twist', name: 'Walking lunge with twist', role: ['hold'], gear: '', type: 'rotation', link: yt('ZdjbHDobyPc') },
  { id: 'push-up-to-downward-dog', name: 'Push-up to downward dog', role: ['hold'], gear: '', type: 'push', link: yt('-SvL90YGHYc') },
  { id: 'inchworms', name: 'Inchworms', role: ['hold'], gear: '', type: 'core', link: yt('9UPNa7mbhqA') },
  { id: 'squat-to-reach', name: 'Squat to reach', role: ['hold'], gear: '', type: 'squat', link: yt('waq4C644Bsk') },

  // ---------- No gear: down ----------
  { id: 'supine-cross-crawl', name: 'Supine cross crawl (bicycles)', role: ['down'], gear: '', type: 'core', link: mixed(250) },
  { id: 'side-bridge-kicks', name: 'Side bridge kicks', role: ['down'], gear: '', type: 'side to side', sides: true, link: mixed(315) },
  { id: 'cross-sit-get-up', name: 'Cross-sit get-up', role: ['down'], gear: '', type: 'squat', link: mixed(445) },
  { id: 'single-leg-hinge-and-crossback', name: 'Single-leg hinge and crossback', role: ['down'], gear: '', type: 'hinge', sides: true, link: mixed(511) },
  { id: 'pass-under-bridge-reach', name: 'Pass under, bridge reach', role: ['down'], gear: '', type: 'rotation', link: mixed(1225) },
  { id: 'crawl-pass-unders', name: 'Crawl pass-unders', role: ['down'], gear: '', type: 'rotation', link: primal(522) },
  { id: 'side-bend-sit-to-split-kneel', name: 'Side bend sit to split kneel', role: ['down'], gear: '', type: 'rotation', link: primal(27) },
  { id: 'half-kneeling-step-outs', name: 'Half-kneeling step-outs', role: ['down'], gear: '', type: 'balance', link: primal(92) },
  { id: 'kneel-to-deep-knee-bend', name: 'Kneel to deep knee bend', role: ['down'], gear: '', type: 'squat', link: primal(167) },
  { id: 'kneeling-back-reaches', name: 'Kneeling back reaches', role: ['down'], gear: '', type: 'rotation', link: primal(230) },
  { id: 'single-leg-balancing', name: 'Single-leg balancing', role: ['down'], gear: '', type: 'balance', sides: true, link: primal(812) },
  { id: 'long-body-rolls', name: 'Long body rolls', role: ['down'], gear: '', type: 'core', link: primal(1176) },
  { id: 'rotational-rocking', name: 'Rotational rocking', role: ['down'], gear: '', type: 'core', link: primal(1252) },
  { id: 'lateral-shifts', name: 'Lateral shifts', role: ['down'], gear: '', type: 'side to side', link: primal(1483) },
  { id: 'tripod-get-up', name: 'Tripod get-up', role: ['down'], gear: '', type: 'balance', link: intense(764) },
  { id: 'loaded-beast-rocks', name: 'Loaded beast rocks', role: ['down'], gear: '', type: 'crawl', link: yt('cpac24EojzE') },
  { id: 'crab-reach', name: 'Crab reach', role: ['down'], gear: '', type: 'rotation', link: yt('gOAvTKW8atM') },
  { id: 'lizard-crawl', name: 'Lizard crawl', role: ['down'], gear: '', type: 'crawl', link: yt('nSSiSyC_Krg') },
  { id: 'scorpion-reach', name: 'Scorpion reach', role: ['down'], gear: '', type: 'rotation', link: yt('U1l8Mf3-ig0') },
  { id: 'deep-squat-hold', name: 'Deep squat hold', role: ['down'], gear: '', type: 'squat', link: yt('0wzrgyAurT8') },
  { id: '90-90-hip-switches', name: '90/90 hip switches', role: ['down'], gear: '', type: 'rotation', link: yt('n1_ackKRYjE') },
  { id: 'side-plank-reach', name: 'Side plank reach', role: ['down'], gear: '', type: 'rotation', sides: true, link: yt('q4VW3TXjFNA') },
  { id: 'bird-dog', name: 'Bird dog', role: ['down'], gear: '', type: 'balance', link: yt('KA0ekfSePrQ') },

  // ---------- No gear: skills, out until you turn them on ----------
  { id: 'backwards-rolls', name: 'Backwards rolls', role: ['down'], gear: '', type: 'core', off: true, link: mixed(1030) },
  { id: 'bridge-push-ups', name: 'Bridge push-ups', role: ['down'], gear: '', type: 'push', off: true, link: mixed(1290) },
  { id: 'windmill-spins', name: 'Windmill spins', role: ['hold'], gear: '', type: 'rotation', off: true, link: mixed(1485) },
  { id: 'handstand', name: 'Handstand', role: ['down'], gear: '', type: 'balance', off: true, link: mixed(1550) },
  { id: 'headstand', name: 'Headstand', role: ['down'], gear: '', type: 'balance', off: true, link: mixed(1615) },

  // ---------- Jump rope ----------
  { id: 'fast-rope', name: 'Fast rope', role: ['up'], gear: 'rope', type: 'jump', link: yt('54tq-D0lCFw') },
  { id: 'high-knee-rope', name: 'High-knee rope', role: ['up'], gear: 'rope', type: 'jump', link: yt('bAGA6CRS7Cw') },
  { id: 'easy-rope', name: 'Easy rope', role: ['hold'], gear: 'rope', type: 'jump', link: yt('ZY0jYFiExZ4') },

  // ---------- Kettlebell ----------
  { id: 'two-hand-swing', name: 'Two-hand swing', role: ['up', 'hold'], gear: 'kettlebell', type: 'hinge', link: yt('1cVT3ee9mgU') },
  { id: 'one-arm-swing', name: 'One-arm swing', role: ['up', 'hold'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('BXrXhyudA80') },
  { id: 'hand-to-hand-swing', name: 'Hand-to-hand swing', role: ['up', 'hold'], gear: 'kettlebell', type: 'hinge', link: yt('UtHA6eJMf3I') },
  { id: 'high-pull', name: 'One-arm high pull', role: ['up'], gear: 'kettlebell', type: 'row', sides: true, link: yt('m_6T7NpJj3s') },
  { id: 'two-hand-high-pull', name: 'Two-hand high pull', role: ['up'], gear: 'kettlebell', type: 'row', link: yt('LHkeRKJD-8M') },
  { id: 'lateral-swing', name: 'Lateral swing', role: ['up'], gear: 'kettlebell', type: 'side to side', sides: true, link: yt('api9BRUZ9lM') },
  { id: 'snatch', name: 'Snatch', role: ['up'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('2Dco18Qq09o') },
  { id: 'switch-snatch', name: 'Switch snatch', role: ['up'], gear: 'kettlebell', type: 'hinge', fresh: true, link: bell(1150) },
  { id: 'kettlebell-thruster', name: 'Kettlebell thruster', role: ['up'], gear: 'kettlebell', type: 'squat', sides: true, link: yt('n7jEYoIU9Zs') },
  { id: 'clean', name: 'Clean', role: ['hold'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('MYpz7OykS7I') },
  { id: 'clean-and-press', name: 'Clean and press', role: ['hold'], gear: 'kettlebell', type: 'push', sides: true, link: yt('SSxB3m5qRas') },
  { id: 'goblet-squat', name: 'Goblet squat', role: ['hold'], gear: 'kettlebell', type: 'squat', link: yt('2iIKil6wK1E') },
  { id: 'kettlebell-cossack-squat', name: 'Kettlebell Cossack squat', role: ['hold'], gear: 'kettlebell', type: 'side to side', link: yt('JUMdHm0VWBQ') },
  { id: 'one-arm-kettlebell-row', name: 'One-arm kettlebell row', role: ['hold'], gear: 'kettlebell', type: 'row', sides: true, link: yt('tkPiy-pnO-4') },
  { id: 'figure-8-catches', name: 'Figure 8 catches', role: ['hold'], gear: 'kettlebell', type: 'rotation', fresh: true, link: bell(320) },
  { id: 'figure-four-get-ups', name: 'Figure-four get-ups', role: ['hold'], gear: 'kettlebell', type: 'squat', link: bell(1037) },
  { id: 'kettlebell-floor-press', name: 'Kettlebell floor press', role: ['hold'], gear: 'kettlebell', type: 'push', sides: true, link: yt('P_ijh09h23s') },
  { id: 'turkish-get-up', name: 'Turkish get-up', role: ['down'], gear: 'kettlebell', type: 'core', sides: true, link: yt('jFK8FOiLa_M') },
  { id: 'windmill', name: 'Windmill', role: ['down'], gear: 'kettlebell', type: 'rotation', sides: true, late: true, link: yt('iaVo1yV28Gw') },
  { id: 'half-kneeling-windmill', name: 'Half-kneeling windmill', role: ['down'], gear: 'kettlebell', type: 'rotation', sides: true, late: true, link: bell(638) },
  { id: 'halos', name: 'Halos', role: ['down'], gear: 'kettlebell', type: 'rotation', link: bell(102) },
  { id: 'around-the-body-orbits', name: 'Around-the-body orbits', role: ['down'], gear: 'kettlebell', type: 'rotation', link: bell(190) },
  { id: 'prying-goblet-squat', name: 'Prying goblet squat', role: ['down'], gear: 'kettlebell', type: 'squat', link: yt('TcXOrjCAyPg') },
  { id: 'kettlebell-single-leg-deadlift', name: 'Kettlebell single-leg deadlift', role: ['down'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('ndK5rLa4S70') },
  { id: 'arm-bar', name: 'Arm bar', role: ['down'], gear: 'kettlebell', type: 'rotation', sides: true, link: yt('Ya0DCt11wGI') },
  { id: 'bottoms-up-hold', name: 'Bottoms-up hold', role: ['down'], gear: 'kettlebell', type: 'carry', sides: true, fresh: true, link: yt('bsMcnWIiaBE') },
  { id: 'suitcase-march-in-place', name: 'Suitcase march in place', role: ['down'], gear: 'kettlebell', type: 'carry', sides: true, link: yt('14WDXsgIoL0') },

  // ---------- Dumbbells ----------
  { id: 'dumbbell-thrusters', name: 'Dumbbell thrusters', role: ['up'], gear: 'dumbbells', type: 'squat' },
  { id: 'dumbbell-rows', name: 'Dumbbell rows', role: ['hold'], gear: 'dumbbells', type: 'row', sides: true },
  { id: 'dumbbell-press', name: 'Dumbbell press', role: ['hold'], gear: 'dumbbells', type: 'push' },
  { id: 'dumbbell-side-lunges', name: 'Dumbbell side lunges', role: ['hold'], gear: 'dumbbells', type: 'side to side' },
  { id: 'dumbbell-single-leg-deadlift', name: 'Dumbbell single-leg deadlift', role: ['down'], gear: 'dumbbells', type: 'hinge', sides: true },

  // ---------- Bands ----------
  { id: 'band-rows', name: 'Band rows', role: ['hold'], gear: 'bands', type: 'row' },
  { id: 'band-pull-aparts', name: 'Band pull-aparts', role: ['hold'], gear: 'bands', type: 'row' },
  { id: 'band-press', name: 'Band press', role: ['hold'], gear: 'bands', type: 'push' },
  { id: 'band-anti-rotation-hold', name: 'Band anti-rotation hold', role: ['down'], gear: 'bands', type: 'rotation', sides: true },
  { id: 'band-side-steps', name: 'Band side steps', role: ['down'], gear: 'bands', type: 'side to side' },

  // ---------- Pull-up bar ----------
  { id: 'pull-ups', name: 'Pull-ups', role: ['hold'], gear: 'bar', type: 'vertical pull', link: yt('9yVGh3XbJ34') },
  { id: 'dead-hang', name: 'Dead hang', role: ['down'], gear: 'bar', type: 'vertical pull', link: yt('0Bx_Ap7-EwU') },
  { id: 'slow-pull-up-lowers', name: 'Slow pull-up lowers', role: ['down'], gear: 'bar', type: 'vertical pull', link: yt('IXBHLLl3hbg') },

  // ---------- Stairs or a step ----------
  { id: 'fast-climbs', name: 'Fast stair climbs', role: ['up'], gear: 'step', type: 'jump', link: yt('VZ4nmBYycow') },
  { id: 'step-ups', name: 'Step-ups', role: ['hold'], gear: 'step', type: 'squat', link: yt('evtDc-LSdtM') },
  { id: 'slow-step-downs', name: 'Slow step-downs', role: ['down'], gear: 'step', type: 'balance', sides: true, link: yt('SZXOPRVP1Oc') },
];
