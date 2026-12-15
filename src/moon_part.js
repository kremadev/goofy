/* =====================  timeline  ===================== */
// key, top, big, caption, seconds, scene
const DEFS = [
  ['normal', 'A normal night', 'The Moon', 'What if it just...\ndisappeared?', 4.4, 'field'],
  ['poof', 'Suddenly', 'POOF', 'Not exploded. Not moved.\nJust... gone.', 4.2, 'field'],
  ['dark', 'First: the nights', '~100× darker', 'A full Moon is about 100× brighter\nthan the stars alone.', 4.4, 'field'],
  ['stars', 'Astronomers', 'Thrilled', 'No moonlight means perfectly\ndark skies. Best. Night. Ever.', 4.4, 'field'],
  ['orbit', 'From space', 'Still orbiting', "The Moon was just 1.2% of Earth's mass.\nOur trip around the Sun barely changes.", 4.6, 'space'],
  ['wobble', 'Earth stops wobbling', '4,700 km', "Earth and Moon circled a shared point\n4,700 km from Earth's center. Not anymore.", 4.6, 'space'],
  ['tides', 'Beach day', 'Tides: ⅓', 'Only the Sun makes tides now.\nThey shrink to about a third.', 4.6, 'field'],
  ['eclipse', 'Eclipse season', '0 eclipses', 'No Moon to block the Sun.\nNo solar eclipses. Ever again.', 4.4, 'field'],
  ['wolf', 'Werewolves', 'Unemployed', 'No full Moon. Ever.\nCareer over.', 4.2, 'field'],
  ['flag', 'Meanwhile', '6 flags', 'The flags astronauts left on the Moon?\nJust floating there now. Awkward.', 4.4, 'space'],
  ['tilt', "Earth's tilt", '23.4° → ???', 'The Moon kept our tilt steady.\nWithout it, it can drift wildly.', 4.6, 'space'],
  ['seasons', 'Millions of years later', 'Chaos seasons', 'Big tilt swings mean wild climate:\nice ages, scorching summers.', 4.4, 'field'],
  ['end', 'Tonight', 'Life goes on', 'Just darker, weirder,\nand with tiny tides.', 4.4, 'field'],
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
const POOF = st('poof') + 1.0;

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['poof', 1.15, 1], ['tilt', 1.5, 1.15], ['end', 0.2, 0.62],
].map(([k, off, rate], i) => ({ t: st(k) + off, key: k, i, rate, end: st(k) + stage(k).dur }));
const shoutLen = sh => Math.min(SHOUT_DUR / sh.rate, sh.end - sh.t);
function shoutAt(t) { for (let i = SHOUTS.length - 1; i >= 0; i--) { const sh = SHOUTS[i]; if (t >= sh.t) return t < sh.t + shoutLen(sh) ? sh : null; } return null; }
function shoutEnv(t) { const sh = shoutAt(t); if (!sh || !SHOUT_ENV || t > sh.t + shoutLen(sh)) return 0; return SHOUT_ENV[clamp(Math.floor((t - sh.t) * sh.rate * 100), 0, SHOUT_ENV.length - 1)] || 0; }
async function loadShout() {
  const bytes = Uint8Array.from(atob(SHOUT_B64), c => c.charCodeAt(0));
  const oc = new OfflineAudioContext(1, 1, 48000);
  SHOUT_BUF = await oc.decodeAudioData(bytes.buffer); SHOUT_DUR = SHOUT_BUF.duration;
  const d = SHOUT_BUF.getChannelData(0), w = Math.floor(SHOUT_BUF.sampleRate / 100);
  const env = []; let mx = 0;
  for (let i = 0; i < d.length; i += w) { let a = 0; for (let j = i; j < Math.min(i + w, d.length); j++) a += d[j] * d[j]; const r = Math.sqrt(a / w); env.push(r); mx = Math.max(mx, r); }
  SHOUT_ENV = env.map(v => Math.pow(v / mx, 0.6));
}
const shoutReady = loadShout();

