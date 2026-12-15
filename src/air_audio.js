  // park ambience (+ thick-air hum)
  { const n = src(brown, true), lp = biq('lowpass', 500), g = gain(0.06); n.connect(lp); lp.connect(g); g.connect(comp); n.start(at(0)); n.stop(at(T_FLASH)); }
  { const n = src(brown, true), lp = biq('lowpass', 140), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.25, at(T_THICK), 0.3); g.gain.setTargetAtTime(0, at(T_NORM), 0.05); n.start(at(T_THICK)); n.stop(at(T_NORM + 0.5)); }
  for (let tt = 0.4; tt < T_THICK - 0.3; tt += 0.8 + r() * 0.5) bird(at(tt));
  for (let k = 0; k < 3; k++) tone(at(st('count') + k * 1.05), k === 2 ? 1320 : 880, 0.18, 0.12, 'square');
  // THICK: pressure whoomp + ear pop
  thump(at(T_THICK), 1.0, 60, 25, 1.2); { const fl = noiseShot(at(T_THICK), 1.2, 'lowpass', 600, 0.7, 0.5, 0.05, brown); fl.frequency.exponentialRampToValueAtTime(150, at(T_THICK + 1.2)); }
  tone(at(T_THICK + 0.9), 2400, 0.05, 0.08, 'sine', 900);
  // breathe: wobbly drunk synth
  { const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = gain(18), g = gain(0); o.type = 'triangle'; o.frequency.value = 330; lfo.frequency.value = 1.6; lfo.connect(lg); lg.connect(o.frequency); o.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.05, at(st('breathe')), 0.2); g.gain.setTargetAtTime(0, at(st('breeze')), 0.1); o.start(at(st('breathe'))); lfo.start(at(st('breathe'))); o.stop(at(st('breeze') + 0.5)); lfo.stop(at(st('breeze') + 0.5)); }
  // breeze: storm roar
  { const n = src(white, true), bp = biq('bandpass', 450, 0.5), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.45, at(st('breeze') + 0.3), 0.3); g.gain.setTargetAtTime(0, at(st('ball')), 0.08); n.start(at(st('breeze'))); n.stop(at(st('ball') + 0.3)); }
  for (let i = 0; i < 6; i++) noiseShot(at(st('breeze') + 0.6 + i * 0.6), 0.35, 'bandpass', 1300 + i * 250, 2, 0.1, 0.06);
  // ball: throw whoosh dying out + thud
  { const fl = noiseShot(at(st('ball') + 0.9), 1.0, 'bandpass', 1800, 1.5, 0.25, 0.02); fl.frequency.exponentialRampToValueAtTime(300, at(st('ball') + 1.9)); }
  thump(at(st('ball') + 0.9 + 1.25), 0.35, 180, 70, 0.15);
  // plane + car engines
  { const o = ac.createOscillator(), lp = biq('lowpass', 900), g = gain(0); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, at(st('plane'))); o.frequency.linearRampToValueAtTime(110, at(st('plane') + 4.6)); o.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.12, at(st('plane') + 0.3), 0.6); g.gain.setTargetAtTime(0, at(st('fire') - 0.2), 0.1); o.start(at(st('plane'))); o.stop(at(st('fire') + 0.3)); }
  { const n = src(brown, true), lp = biq('lowpass', 300), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.35, at(st('plane') + 0.5), 0.6); g.gain.setTargetAtTime(0, at(st('fire') - 0.2), 0.1); n.start(at(st('plane'))); n.stop(at(st('fire') + 0.3)); }
  // fire: whoomp + roar
  { const f0 = st('fire') + 0.6; thump(at(f0), 0.6, 120, 40, 0.5); const n = src(brown, true), lp = biq('lowpass', 900), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.6, at(f0), 0.08); g.gain.setTargetAtTime(0, at(st('sound') - 0.2), 0.1); n.start(at(f0)); n.stop(at(st('sound') + 0.3)); for (let x = f0; x < st('sound') - 0.2; x += 0.08 + r() * 0.1) noiseShot(at(x), 0.04, 'highpass', 2500, 0.7, 0.08, 0.002); }
  // sound: windows rattle + car alarm
  for (let x = st('sound') + 0.95; x < st('sound') + 2.2; x += 0.05) noiseShot(at(x), 0.05, 'bandpass', 3200, 4, 0.06, 0.003);
  for (let i = 0; i < 9; i++) tone(at(st('sound') + 1.5 + i * 0.3), i % 2 ? 900 : 700, 0.28, 0.05, 'square');
  for (let i = 0; i < 8; i++) noiseShot(at(st('sound') + 1.1 + i * 0.15), 0.08, 'bandpass', 900, 2, 0.06, 0.01);
  // wings: cardboard rustle
  for (let i = 0; i < 6; i++) noiseShot(at(st('wings') + 0.3 + i * 0.13), 0.08, 'bandpass', 1800, 1.5, 0.08, 0.005);
  for (let x = st('wings') + 1.8; x < st('wings') + 4.3; x += 0.7) noiseShot(at(x), 0.2, 'lowpass', 600, 0.7, 0.18, 0.03);
  // fly: flap thumps + rising whoosh + happy tune
  for (let x = st('fly') + 0.2; x < st('sky'); x += 2 * Math.PI / 13) noiseShot(at(x), 0.15, 'lowpass', 500, 0.7, 0.3, 0.02);
  { const fl = noiseShot(at(st('fly') + 0.4), 4.0, 'bandpass', 300, 0.8, 0.15, 1.5); fl.frequency.exponentialRampToValueAtTime(1200, at(st('fly') + 4.4)); }
  [523, 659, 784, 1046].forEach((f, i) => tone(at(st('fly') + 0.9 + i * 0.16), f, 0.35, 0.08, 'triangle'));
  // sky: gentle wind + slow flaps
  { const n = src(white, true), bp = biq('bandpass', 400, 0.6), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.12, at(st('sky')), 0.3); g.gain.setTargetAtTime(0, at(st('end')), 0.05); n.start(at(st('sky'))); n.stop(at(st('end') + 0.3)); }
  for (let x = st('sky') + 0.2; x < st('end'); x += 2 * Math.PI / 7) noiseShot(at(x), 0.2, 'lowpass', 450, 0.7, 0.2, 0.03);
  // end: air pops back, falling whistle, splash
  tone(at(T_NORM), 900, 0.6, 0.15, 'sine', 120); thump(at(T_NORM), 0.5, 200, 60, 0.3);
  tone(at(st('end') + 0.8), 1400, 1.5, 0.08, 'sine', 350);
  { const hit = st('end') + 0.75 + Math.sqrt((15 - 0.35) / 4.9); thump(at(hit), 0.9, 120, 40, 0.6); noiseShot(at(hit), 1.0, 'lowpass', 2500, 0.7, 0.7, 0.005); for (let i = 0; i < 6; i++) tone(at(hit + 0.7 + i * 0.12), 500 + i * 60, 0.08, 0.05, 'sine', 900); }
  // shouts
  for (const sh of SHOUTS) { if (!buf) break; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(sh.big ? 1.5 : 0.9); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
  master.gain.setValueAtTime(0.85, at(T_FLASH - 0.01)); master.gain.setValueAtTime(0, at(T_FLASH)); master.gain.setValueAtTime(0.85, at(T_MORAL + 0.3));
  for (const f of [880, 1320]) tone(at(T_MORAL + 0.35), f, 1.8, 0.25);
}
