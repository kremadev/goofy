/* =====================  timeline  ===================== */
// key, top, big, caption, seconds
const DEFS = [
  ['normal', 'A normal day', 'Air: normal', '1.2 kg in every cubic meter.\nYou never even notice it.', 4.0],
  ['count', 'Air gets 10× thicker in...', '3... 2... 1...', '', 3.3],
  ['thick', 'Air: 10× thicker', '12 kg per m³', 'Same air, 10× more packed in.\nPressure: 10 atmospheres.', 4.4],
  ['breathe', 'Breathing it', 'You feel drunk', 'Same pressure as diving 90 m deep.\nThe nitrogen makes you dizzy.', 4.6],
  ['breeze', 'A light breeze', 'Hits like a storm', 'Wind pushes 10× harder. 30 km/h\nfeels like 95 km/h.', 4.6],
  ['ball', 'Throwing a ball', '3× shorter', 'Way more drag. A throw that flies\n80 m now lands at about 25 m.', 4.4],
  ['plane', 'Planes', 'Car speed', 'Takeoff speed drops from about\n280 to 90 km/h.', 4.6],
  ['fire', 'Birthday candles', 'Flamethrowers', '10× more oxygen in every liter\nof air. Fire goes wild.', 4.4],
  ['sound', 'Your voice', 'Way louder', 'Thick air carries sound energy\nbetter. Everything gets louder.', 4.4],
  ['wings', 'Cardboard wings', 'Lift: ×10', 'Wings push on 10× more air.\nYou need 3× less power to fly.', 4.4],
  ['fly', 'Flap flap flap', 'YOU CAN FLY', "Humans can't fly by flapping in\nnormal air. In this air: maybe.", 4.6],
  ['sky', 'Skydivers', '63 km/h', 'Top falling speed drops from\n200 to 63 km/h. Chill.', 4.4],
  ['end', 'Air: back to normal', 'Uh oh', 'In normal air, cardboard wings\nare just decoration.', 4.8],
];
const STAGES = [];
{ let s = 0; for (const [key, top, big, label, d] of DEFS) { STAGES.push({ key, top, big, label, start: s, dur: d }); s += d; } }
const stage = k => STAGES.find(x => x.key === k);
const st = k => stage(k).start;
function stageIndex(t) { let i = 0; for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].start) i = k; return i; }
const stageAt = t => STAGES[stageIndex(t)];
const T_THICK = st('thick') + 0.3, T_NORM = st('end') + 0.5;
const T_FLASH = st('end') + stage('end').dur;
const T_MORAL = T_FLASH + 0.45;
const DUR = T_MORAL + 4.4;
const thk = t => t < T_THICK ? 0 : t < T_NORM ? smooth((t - T_THICK) / 0.4) : 0;
