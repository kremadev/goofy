  // space hum
  const spaceHum = (a, b, v = 0.18) => { const n = src(brown, true), lp = biq('lowpass', 160), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(v, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  spaceHum(0, st('beach')); spaceHum(st('sunrise'), T_FLASH, 0.22);
  tone(at(0.2), 220, 3.5, 0.04, 'sine'); tone(at(0.2), 330, 3.5, 0.03, 'sine');
  // cube morph: grinding crunch rising
  { const c0 = st('cube') + 0.6; const fl = noiseShot(at(c0), 2.0, 'bandpass', 120, 0.8, 0.5, 0.6, brown); fl.frequency.exponentialRampToValueAtTime(700, at(c0 + 2.2)); for (let x = c0; x < c0 + 2; x += 0.09) noiseShot(at(x), 0.05, 'bandpass', 600 + r() * 900, 2, 0.08, 0.004); thump(at(c0 + 2.05), 0.7, 90, 30, 0.6); }
  // oceans: big sloshing whoosh
  { const o0 = st('oceans') + 0.4; const fl = noiseShot(at(o0), 2.6, 'lowpass', 300, 0.7, 0.45, 0.8, brown); fl.frequency.exponentialRampToValueAtTime(1200, at(o0 + 1.6)); }
  // air: soft rising pad
  tone(at(st('air') + 0.3), 440, 3.2, 0.05, 'triangle', 660);
  // gravity: arrows pop in
  for (let i = 0; i < 9; i++) tone(at(st('gravity') + 0.55 + i * 0.07), 700 + i * 60, 0.08, 0.06, 'square');
  // beach: waves + crowd chatter
  { const n = src(brown, true), lp = biq('lowpass', 700), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); for (let x = st('beach'); x < st('walk'); x += 0.1) g.gain.setValueAtTime(0.18 + 0.12 * Math.sin(x * 1.4), at(x)); g.gain.setValueAtTime(0, at(st('walk'))); n.start(at(st('beach'))); n.stop(at(st('walk') + 0.1)); }
  for (let x = st('beach') + 0.1; x < st('walk') - 0.2; x += 0.06 + r() * 0.08) noiseShot(at(x), 0.07, 'bandpass', 500 + r() * 700, 4, 0.04, 0.01);
  for (let tt = st('beach') + 0.3; tt < st('walk') - 0.3; tt += 1.0 + r() * 0.5) bird(at(tt));
  // walk: footsteps + panting; reveal sting
  for (let x = st('walk') + 0.1; x < st('thin'); x += Math.PI / 5) thump(at(x), 0.12, 140, 70, 0.1);
  tone(at(st('walk') + 1.3), 300, 1.0, 0.08, 'sawtooth', 160);
  for (let x = st('thin') + 0.2; x < st('edge') - 0.2; x += 0.55) { noiseShot(at(x), 0.25, 'bandpass', 1200, 1.2, 0.08, 0.05); noiseShot(at(x + 0.28), 0.2, 'bandpass', 800, 1.2, 0.05, 0.05); }
  { const n = src(white, true), bp = biq('bandpass', 500, 0.6), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setValueAtTime(0.12, at(st('thin'))); g.gain.linearRampToValueAtTime(0.0, at(st('edge') - 0.1)); n.start(at(st('thin'))); n.stop(at(st('edge'))); }
  // edge + corner: silence of space (heartbeat + suit breathing)
  for (let x = st('edge') + 0.3; x < st('sunrise') - 0.2; x += 0.85) { thump(at(x), 0.25, 60, 40, 0.15); thump(at(x + 0.22), 0.15, 55, 40, 0.15); }
  for (let x = st('edge') + 0.5; x < st('sunrise') - 0.3; x += 1.6) noiseShot(at(x), 0.6, 'bandpass', 900, 0.8, 0.05, 0.3);
  tone(at(st('corner') + 0.5), 180, 0.3, 0.2, 'sine', 90);
  [523, 659, 784].forEach((f, i) => tone(at(st('corner') + 1.5 + i * 0.15), f, 0.4, 0.06, 'triangle'));
  // sunrise: bright swell
  [262, 330, 392, 523].forEach((f, i) => tone(at(st('sunrise') + 1.6 + i * 0.05), f, 2.5, 0.05, 'triangle'));
  // collapse: rumble + cracks + booms
  { const c0 = st('collapse'); const n = src(brown, true), lp = biq('lowpass', 200), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(1.0, at(c0 + 0.4), 0.5); g.gain.setTargetAtTime(0.25, at(st('end') + 0.5), 1.0); g.gain.setTargetAtTime(0, at(T_FLASH - 0.2), 0.05); n.start(at(c0)); n.stop(at(T_FLASH)); for (let x = c0 + 0.5; x < st('end'); x += 0.12 + r() * 0.25) noiseShot(at(x), 0.08, 'highpass', 1500, 0.7, 0.15, 0.003); for (const o of [0.7, 1.6, 2.4, 3.3]) thump(at(c0 + o), 0.9, 80, 25, 0.9); }
  // end: lava bubbling
  for (let x = st('end') + 0.2; x < T_FLASH - 0.3; x += 0.15 + r() * 0.2) tone(at(x), 120 + r() * 80, 0.12, 0.08, 'sine', 300);
  // shouts
  for (const sh of SHOUTS) { if (!buf || sh.silent) continue; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(sh.rate > 1.3 ? 0.45 : 0.95); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
  master.gain.setValueAtTime(0.85, at(T_FLASH - 0.01)); master.gain.setValueAtTime(0, at(T_FLASH)); master.gain.setValueAtTime(0.85, at(T_MORAL + 0.3));
  for (const f of [880, 1320]) tone(at(T_MORAL + 0.35), f, 1.8, 0.25);
}
