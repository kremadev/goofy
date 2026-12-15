/* =====================  timeline  ===================== */
// key, top, big, caption, seconds, scene
const DEFS = [
  ['normal', 'A normal day', 'Earth: round', "Gravity pulls everything into a ball.\nThat's why planets are round.", 4.0, 'space'],
  ['cube', 'Earth turns into a cube', '10,270 km wide', 'Same mass, same volume.\nJust... cubed.', 4.6, 'space'],
  ['oceans', 'The oceans', 'Six round seas', 'Water slides to the middle of each\nface. Roughly 100 km deep.', 4.6, 'space'],
  ['air', 'The air', 'Same thing', 'Air pools over the seas too.\nThe edges get no air at all.', 4.4, 'space'],
  ['gravity', 'Gravity', 'Tilted', 'Only the middle of each face is level.\nAt the edges it tilts 45°.', 4.4, 'space'],
  ['beach', 'Where you live now', 'A thin beach ring', "Breathable land: a ring a few dozen\nkm wide. About 1% of today's land.", 4.6, 'ground'],
  ['walk', 'Walk away from the sea', 'Uphill. Forever.', 'The ground looks flat, but gravity\npulls you back toward the sea.', 4.6, 'ground'],
  ['thin', 'Keep walking', 'No air', 'Walking inland is like climbing\na giant mountain. Air runs out.', 4.4, 'ground'],
  ['edge', 'The edge', '45° roof', 'A ridge about 1,450 km up.\nBasically in space.', 4.8, 'ground'],
  ['corner', 'The corner', '2,400 km up', 'Gravity: only 0.65 g.\nBest view on the planet.', 4.4, 'ground'],
  ['sunrise', 'Sunrise', 'All at once', 'Each face is flat, so the whole\nface gets sunrise at the same time.', 4.4, 'space'],
  ['collapse', 'Then gravity wins', 'Crunch', "Rock can't hold up 2,400 km\nmountains. The corners collapse.", 4.6, 'space'],
  ['end', 'Back to a ball', 'Earth: round', 'Hot, angry, and round again.\nPlanets are round for a reason.', 4.2, 'space'],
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
