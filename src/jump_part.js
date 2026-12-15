/* =====================  timeline  ===================== */
// key, top, big, caption, seconds, scene
const DEFS = [
  ['normal', 'A normal day', '8.2 billion people', 'What if every single one of them\njumped at the exact same time?', 4.0, 'crowd'],
  ['gather', 'Step 1: get everyone together', '65 km square', 'Packed tight, all 8.2 billion\nhumans fit in a square 65 km wide.', 4.6, 'crowd'],
  ['count', 'Everyone jumps in...', '3... 2... 1...', '', 3.3, 'crowd'],
  ['jump', 'Everyone jumps', 'JUMP!', 'All 8.2 billion people push\nthe Earth down at once.', 4.4, 'crowd'],
  ['earth', 'The Earth moves...', '0.00000000000003 m', 'About 3,000× smaller than an atom.\nEarth is 12 trillion times heavier.', 4.6, 'space'],
  ['zoom', 'Zoom in to see it', '×1,000,000,000,000', 'At a trillion times zoom, the\nmovement finally shows up: 3 cm.', 4.6, 'space'],
  ['land', 'Then everyone lands', 'THUD', 'About as much energy as half a\nkiloton of TNT. Mostly just noise.', 4.4, 'crowd'],
  ['back', 'And the Earth?', 'Net change: 0', 'It moves right back.\nNothing happened. At all.', 4.0, 'space'],
  ['home', 'Now everyone goes home', 'Uh oh', '8.2 billion people leave the\nsame spot. Biggest traffic jam ever.', 4.6, 'crowd'],
  ['phones', 'Everyone texts their mom', 'No signal', 'Every cell tower is overloaded.\nNobody can call a ride.', 4.4, 'crowd'],
  ['toilet', 'Bathroom break', '10× to the Moon', 'If 8.2 billion people line up for one\ntoilet, the line reaches the Moon 10×.', 4.4, 'crowd'],
  ['leave', 'Flying everyone home', '~2 years', 'All airlines together fly ~4.5 billion\npeople a year. Do the math.', 4.6, 'crowd'],
  ['end', 'Two years later', 'Home', "The Earth didn't notice a thing.\nYou did.", 4.4, 'crowd'],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d, scene] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d, scene }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const T_FLASH = st('end') + stage('end').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;
