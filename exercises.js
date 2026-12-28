// The moves Circuit deals from. Add a line to add a move.
//
// role   what it does to your heart rate: 'up' drives it up, 'hold' keeps it there, 'down' lets it fall. Can be several.
// gear   '' for none, or a key from GEAR
// type   the kind of movement, so a workout stays balanced
// sides  true if it works one side at a time
// fresh  true if it is only dealt once your heart rate has settled: overhead, over your face, or upside down
// slides true if it would push a rug around on a hard floor
// off    true if it stays out until you turn it on
// link   an example. YouTube links can start at a time: &t=56s
//
// Roles are first guesses. Real workouts should correct them.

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
  { name: 'Bouncing', role: ['up'], gear: '', type: 'jump', link: mixed(56) },
  { name: 'High knees', role: ['up'], gear: '', type: 'jump', link: yt('WofWmk-4qU4') },
  { name: 'Squat jumps', role: ['up'], gear: '', type: 'squat', link: yt('8Sl9h44XNJA') },
  { name: 'Jump patterns, straight up and down', role: ['up'], gear: '', type: 'jump', link: intense(696) },
  { name: 'Rolling get-ups', role: ['up', 'hold'], gear: '', type: 'squat', link: mixed(1420) },
  { name: 'Sprawls', role: ['up'], gear: '', type: 'push', link: mixed(640) },
  { name: 'Arching sprawls', role: ['up'], gear: '', type: 'push', link: primal(1083) },
  { name: 'Burpees', role: ['up'], gear: '', type: 'push', link: yt('XuRtKqvt8Ns') },
  { name: 'Get-up, tuck jump, sprawl', role: ['up'], gear: '', type: 'jump', link: intense(902) },
  { name: 'Rock-up switch lunge', role: ['up'], gear: '', type: 'squat', link: mixed(770) },
  { name: 'Mountain climbers', role: ['up'], gear: '', type: 'core', link: yt('hq_0YlyfqGM') },
  // These travel, so they wait for summer
  { name: 'Broad jump, crawl back', role: ['up'], gear: '', type: 'jump', slides: true, link: mixed(1095) },
  { name: 'Skater jumps', role: ['up'], gear: '', type: 'side to side', slides: true, link: yt('gI4_X1YHLwI') },
  { name: 'Lateral shuffle', role: ['up'], gear: '', type: 'side to side', slides: true, link: mixed(120) },
  { name: 'Frog jumps', role: ['up'], gear: '', type: 'squat', slides: true, link: yt('lgj0VM4gXjk') },
  { name: 'Side-traveling ape', role: ['up'], gear: '', type: 'side to side', slides: true, link: yt('iWyQACRxATU') },
  { name: 'Gorilla scrambles', role: ['up'], gear: '', type: 'side to side', slides: true, link: yt('pBcYG6HuDLA') },
  { name: 'Fast bear crawl', role: ['up'], gear: '', type: 'crawl', slides: true, link: yt('ZFWoniV_7t8') },
  { name: 'Crawl hop to squat', role: ['up'], gear: '', type: 'crawl', slides: true, link: primal(997) },
  { name: 'Front steps', role: ['up'], gear: '', type: 'crawl', slides: true, link: yt('OyIlgg3yPAI') },

  // ---------- No gear: hold ----------
  { name: 'Crawl out and kick through', role: ['hold'], gear: '', type: 'rotation', link: mixed(185) },
  { name: 'Foot-hand crawl', role: ['hold'], gear: '', type: 'crawl', link: mixed(380) },
  { name: 'Inverted crawl', role: ['hold'], gear: '', type: 'crawl', link: mixed(705) },
  { name: 'Squat walk', role: ['hold'], gear: '', type: 'squat', link: mixed(900) },
  { name: 'Pike push-ups', role: ['hold'], gear: '', type: 'push', link: mixed(965) },
  { name: 'Side sit switches', role: ['hold'], gear: '', type: 'rotation', link: mixed(1160) },
  { name: 'Lateral hip rolls', role: ['hold'], gear: '', type: 'side to side', link: mixed(835) },
  { name: 'V-ups', role: ['hold'], gear: '', type: 'core', link: mixed(1355) },
  { name: 'Single-leg squats', role: ['hold'], gear: '', type: 'squat', sides: true, link: primal(742) },
  { name: 'Cross squats', role: ['hold'], gear: '', type: 'squat', link: intense(626) },
  { name: 'Cossack squats', role: ['hold'], gear: '', type: 'side to side', link: yt('Zi_x6s6YXHo') },
  { name: 'Walking lunge with twist', role: ['hold'], gear: '', type: 'rotation', link: yt('ZdjbHDobyPc') },
  { name: 'Push-up to downward dog', role: ['hold'], gear: '', type: 'push', link: yt('-SvL90YGHYc') },
  { name: 'Inchworms', role: ['hold'], gear: '', type: 'core', link: yt('9UPNa7mbhqA') },
  { name: 'Squat to reach', role: ['hold'], gear: '', type: 'squat', link: yt('waq4C644Bsk') },

  // ---------- No gear: down ----------
  { name: 'Supine cross crawl', role: ['down'], gear: '', type: 'core', link: mixed(250) },
  { name: 'Side bridge kicks', role: ['down'], gear: '', type: 'side to side', sides: true, link: mixed(315) },
  { name: 'Cross-sit get-up', role: ['down'], gear: '', type: 'squat', link: mixed(445) },
  { name: 'Single-leg hinge and crossback', role: ['down'], gear: '', type: 'hinge', sides: true, link: mixed(511) },
  { name: 'Pass under, bridge reach', role: ['down'], gear: '', type: 'rotation', link: mixed(1225) },
  { name: 'Crawl pass-unders', role: ['down'], gear: '', type: 'rotation', link: primal(522) },
  { name: 'Side bend sit to split kneel', role: ['down'], gear: '', type: 'rotation', link: primal(27) },
  { name: 'Half-kneeling step-outs', role: ['down'], gear: '', type: 'balance', link: primal(92) },
  { name: 'Kneel to deep knee bend', role: ['down'], gear: '', type: 'squat', link: primal(167) },
  { name: 'Kneeling back reaches', role: ['down'], gear: '', type: 'rotation', link: primal(230) },
  { name: 'Single-leg balancing', role: ['down'], gear: '', type: 'balance', sides: true, link: primal(812) },
  { name: 'Long body rolls', role: ['down'], gear: '', type: 'core', link: primal(1176) },
  { name: 'Rotational rocking', role: ['down'], gear: '', type: 'core', link: primal(1252) },
  { name: 'Lateral shifts', role: ['down'], gear: '', type: 'side to side', link: primal(1483) },
  { name: 'Tripod get-up', role: ['down'], gear: '', type: 'balance', link: intense(764) },
  { name: 'Loaded beast rocks', role: ['down'], gear: '', type: 'crawl', link: yt('cpac24EojzE') },
  { name: 'Crab reach', role: ['down'], gear: '', type: 'rotation', link: yt('gOAvTKW8atM') },
  { name: 'Lizard crawl', role: ['down'], gear: '', type: 'crawl', link: yt('nSSiSyC_Krg') },
  { name: 'Scorpion reach', role: ['down'], gear: '', type: 'rotation', link: yt('U1l8Mf3-ig0') },
  { name: 'Deep squat hold', role: ['down'], gear: '', type: 'squat', link: yt('0wzrgyAurT8') },
  { name: '90/90 hip switches', role: ['down'], gear: '', type: 'rotation', link: yt('n1_ackKRYjE') },
  { name: 'Side plank reach', role: ['down'], gear: '', type: 'rotation', sides: true, link: yt('q4VW3TXjFNA') },
  { name: 'Bird dog', role: ['down'], gear: '', type: 'balance', link: yt('KA0ekfSePrQ') },

  // ---------- No gear: skills, out until you turn them on ----------
  { name: 'Backwards rolls', role: ['down'], gear: '', type: 'core', fresh: true, off: true, link: mixed(1030) },
  { name: 'Bridge push-ups', role: ['down'], gear: '', type: 'push', fresh: true, off: true, link: mixed(1290) },
  { name: 'Windmill spins', role: ['hold'], gear: '', type: 'rotation', fresh: true, off: true, link: mixed(1485) },
  { name: 'Handstand', role: ['down'], gear: '', type: 'balance', fresh: true, off: true, link: mixed(1550) },
  { name: 'Headstand', role: ['down'], gear: '', type: 'balance', fresh: true, off: true, link: mixed(1615) },

  // ---------- Jump rope ----------
  { name: 'Fast rope', role: ['up'], gear: 'rope', type: 'jump' },
  { name: 'High-knee rope', role: ['up'], gear: 'rope', type: 'jump' },
  { name: 'Easy rope', role: ['hold'], gear: 'rope', type: 'jump' },

  // ---------- Kettlebell ----------
  { name: 'Two-hand swing', role: ['up', 'hold'], gear: 'kettlebell', type: 'hinge', link: yt('1cVT3ee9mgU') },
  { name: 'One-arm swing', role: ['up', 'hold'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('BXrXhyudA80') },
  { name: 'Hand-to-hand swing', role: ['up', 'hold'], gear: 'kettlebell', type: 'hinge', link: yt('UtHA6eJMf3I') },
  { name: 'High pull', role: ['up'], gear: 'kettlebell', type: 'row', link: yt('m_6T7NpJj3s') },
  { name: 'Lateral swing', role: ['up'], gear: 'kettlebell', type: 'side to side', sides: true, link: yt('api9BRUZ9lM') },
  { name: 'Snatch', role: ['up'], gear: 'kettlebell', type: 'hinge', sides: true, fresh: true, link: yt('2Dco18Qq09o') },
  { name: 'Switch snatch', role: ['up'], gear: 'kettlebell', type: 'hinge', fresh: true, link: bell(1150) },
  { name: 'Kettlebell thruster', role: ['up'], gear: 'kettlebell', type: 'squat', sides: true, fresh: true, link: yt('n7jEYoIU9Zs') },
  { name: 'Clean', role: ['hold'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('MYpz7OykS7I') },
  { name: 'Clean and press', role: ['hold'], gear: 'kettlebell', type: 'push', sides: true, fresh: true, link: yt('SSxB3m5qRas') },
  { name: 'Goblet squat', role: ['hold'], gear: 'kettlebell', type: 'squat', link: yt('2iIKil6wK1E') },
  { name: 'Kettlebell Cossack squat', role: ['hold'], gear: 'kettlebell', type: 'side to side', link: yt('JUMdHm0VWBQ') },
  { name: 'One-arm kettlebell row', role: ['hold'], gear: 'kettlebell', type: 'row', sides: true, link: yt('tkPiy-pnO-4') },
  { name: 'Figure 8 catches', role: ['hold'], gear: 'kettlebell', type: 'rotation', link: bell(320) },
  { name: 'Figure-four get-ups', role: ['hold'], gear: 'kettlebell', type: 'squat', link: bell(1037) },
  { name: 'Kettlebell floor press', role: ['hold'], gear: 'kettlebell', type: 'push', sides: true, link: yt('P_ijh09h23s') },
  { name: 'Turkish get-up', role: ['down'], gear: 'kettlebell', type: 'core', sides: true, fresh: true, link: yt('jFK8FOiLa_M') },
  { name: 'Windmill', role: ['down'], gear: 'kettlebell', type: 'rotation', sides: true, fresh: true, link: yt('iaVo1yV28Gw') },
  { name: 'Half-kneeling windmill', role: ['down'], gear: 'kettlebell', type: 'rotation', sides: true, fresh: true, link: bell(638) },
  { name: 'Halos', role: ['down'], gear: 'kettlebell', type: 'rotation', link: bell(102) },
  { name: 'Around-the-body orbits', role: ['down'], gear: 'kettlebell', type: 'rotation', link: bell(190) },
  { name: 'Prying goblet squat', role: ['down'], gear: 'kettlebell', type: 'squat', link: yt('TcXOrjCAyPg') },
  { name: 'Kettlebell single-leg deadlift', role: ['down'], gear: 'kettlebell', type: 'hinge', sides: true, link: yt('ndK5rLa4S70') },
  { name: 'Arm bar', role: ['down'], gear: 'kettlebell', type: 'rotation', sides: true, fresh: true, link: yt('Ya0DCt11wGI') },
  { name: 'Bottoms-up hold', role: ['down'], gear: 'kettlebell', type: 'carry', sides: true, link: yt('bsMcnWIiaBE') },
  { name: 'Suitcase march in place', role: ['down'], gear: 'kettlebell', type: 'carry', sides: true, link: yt('14WDXsgIoL0') },

  // ---------- Dumbbells ----------
  { name: 'Dumbbell thrusters', role: ['up'], gear: 'dumbbells', type: 'squat', fresh: true },
  { name: 'Dumbbell rows', role: ['hold'], gear: 'dumbbells', type: 'row', sides: true },
  { name: 'Dumbbell press', role: ['hold'], gear: 'dumbbells', type: 'push', fresh: true },
  { name: 'Dumbbell side lunges', role: ['hold'], gear: 'dumbbells', type: 'side to side' },
  { name: 'Dumbbell single-leg deadlift', role: ['down'], gear: 'dumbbells', type: 'hinge', sides: true },

  // ---------- Bands ----------
  { name: 'Band rows', role: ['hold'], gear: 'bands', type: 'row' },
  { name: 'Band pull-aparts', role: ['hold'], gear: 'bands', type: 'row' },
  { name: 'Band press', role: ['hold'], gear: 'bands', type: 'push' },
  { name: 'Band anti-rotation hold', role: ['down'], gear: 'bands', type: 'rotation', sides: true },
  { name: 'Band side steps', role: ['down'], gear: 'bands', type: 'side to side' },

  // ---------- Pull-up bar ----------
  { name: 'Pull-ups', role: ['hold'], gear: 'bar', type: 'vertical pull' },
  { name: 'Dead hang', role: ['down'], gear: 'bar', type: 'vertical pull' },
  { name: 'Slow pull-up lowers', role: ['down'], gear: 'bar', type: 'vertical pull' },

  // ---------- Stairs or a step ----------
  { name: 'Fast climbs', role: ['up'], gear: 'step', type: 'jump' },
  { name: 'Step-ups', role: ['hold'], gear: 'step', type: 'squat' },
  { name: 'Slow step-downs', role: ['down'], gear: 'step', type: 'balance', sides: true },
];
