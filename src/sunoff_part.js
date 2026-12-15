/* =====================  timeline  ===================== */
// key, top, big, caption, seconds, scene
const DEFS = [
  ['normal', 'A sunny day', 'The Sun', 'What if it just...\nturned off?', 4.4, 'field'],
  ['off', 'Right now', 'CLICK', 'A star-sized light switch.\nIts gravity stays on.', 4.2, 'space'],
  ['wait', 'On Earth...', '8 min 19 s', 'Sunlight takes about 8 min 19 s\nto reach us. Nobody knows yet.', 4.4, 'field'],
  ['dark', 'Then', 'LIGHTS OUT', 'No sunset. Just OFF.\nInstantly pitch black.', 4.2, 'field'],
  ['stars', 'Look up', 'Stars!', 'The Moon and planets go dark too.\nThey only reflect sunlight.', 4.4, 'field'],
  ['orbit', 'Meanwhile', 'Still orbiting', 'Gravity needs no light. Earth keeps\ncircling the dead Sun at 30 km/s.', 4.6, 'space'],
  ['week', 'First week', 'Below 0 °C', 'Average surface temperature falls\nbelow freezing in about a week.', 4.4, 'field'],
  ['plants', 'Plants', 'All dead', 'No light, no photosynthesis. But the\nair keeps its oxygen for ages.', 4.4, 'field'],
  ['year', 'After 1 year', '~ -100 °C', 'Oceans freeze on top, but deep\nwater stays liquid for ages.', 4.6, 'field'],
  ['vent', 'Survivors', '~0.03 %', "Earth's own inner heat is only ~0.03%\nof the sunlight we used to get.", 4.4, 'field'],
  ['cold', 'Long term', '≈ -240 °C', 'Only core heat is left.\nThe air itself could freeze.', 4.6, 'space'],
  ['plan', 'Plan B: leave', '75,000 yrs', 'Nearest star: 4.2 light-years away.\nAt Voyager speed (~17 km/s).', 4.6, 'space'],
  ['end', 'Tonight', 'Cold. Dark.', '...but wow,\nthe stars look amazing.', 4.4, 'field'],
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
const BLACK = st('dark') + 0.8;   // the moment the light stops arriving
const SWITCH = st('off') + 1.2;   // the moment the Sun is switched off

/* ---------- the shout clip ---------- */
const SHOUT_B64 = "__SHOUT_B64__";
let SHOUT_BUF = null, SHOUT_ENV = null, SHOUT_DUR = 1.33;
const SHOUTS = [
  ['dark', 0.85, 1], ['year', 1.4, 1.15], ['end', 0.2, 0.62],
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

