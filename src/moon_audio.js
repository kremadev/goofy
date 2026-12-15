  // night crickets
  const crickets = (a, b, v = 0.035) => { for (let x = a + 0.1; x < b - 0.2; x += 0.32 + r() * 0.25) for (let j = 0; j < 3; j++) tone(at(x + j * 0.05), 4200 + r() * 300, 0.035, v, 'sine'); };
  crickets(0, st('orbit')); crickets(st('wolf'), st('flag'), 0.025); crickets(st('end'), T_FLASH, 0.03);
  // soft night pad
  [220, 277, 330].forEach(f => tone(at(0.1), f, 4.0, 0.025, 'triangle'));
  // poof: wobble, suck-in, pop, then silence ringing
  tone(at(POOF - 0.35), 300, 0.35, 0.1, 'sawtooth', 1400);
  noiseShot(at(POOF - 0.3), 0.3, 'bandpass', 2000, 1, 0.15, 0.25);
  thump(at(POOF), 0.9, 160, 40, 0.5); noiseShot(at(POOF), 0.5, 'highpass', 2500, 0.7, 0.4, 0.003);
  tone(at(POOF + 0.6), 1760, 2.2, 0.03, 'sine');
  // dark: deep drone
  { const n = src(brown, true), lp = biq('lowpass', 110), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.28, at(st('dark')), 0.4); g.gain.setTargetAtTime(0, at(st('stars') - 0.2), 0.1); n.start(at(st('dark'))); n.stop(at(st('stars') + 0.3)); }
  tone(at(st('dark') + 0.4), 98, 3.6, 0.06, 'triangle', 92);
  // stars: happy sparkle arpeggio
  [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(at(st('stars') + 1.4 + i * 0.09), f, 0.5, 0.06, 'triangle'));
  for (let i = 0; i < 10; i++) tone(at(st('stars') + 0.3 + r() * 3.8), 2000 + r() * 2000, 0.25, 0.025, 'sine');
  // space hum
  const hum = (a, b) => { const n = src(brown, true), lp = biq('lowpass', 150), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.2, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  hum(st('orbit'), st('tides')); hum(st('flag'), st('seasons'));
  // wobble: wah-wah vibrato that stops
  { const t0 = st('wobble'), o = ac.createOscillator(), lfo = ac.createOscillator(), lg = gain(40), g = gain(0.0001); o.type = 'triangle'; o.frequency.value = 220; lfo.frequency.value = 2.6 / 6.283 * 2; lfo.connect(lg); lg.connect(o.frequency); o.connect(g); g.connect(comp);
    g.gain.setValueAtTime(0.0001, at(t0)); g.gain.exponentialRampToValueAtTime(0.07, at(t0 + 0.3)); g.gain.setValueAtTime(0.07, at(t0 + 2.4)); g.gain.exponentialRampToValueAtTime(0.0001, at(t0 + 2.6));
    o.start(at(t0)); lfo.start(at(t0)); o.stop(at(t0 + 2.7)); lfo.stop(at(t0 + 2.7)); }
  tone(at(st('wobble') + 2.45), 660, 0.4, 0.08, 'sine', 330);
  // tides: gentle (small) waves + gulls
  { const n = src(brown, true), lp = biq('lowpass', 600), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); for (let x = st('tides'); x < st('eclipse'); x += 0.1) g.gain.setValueAtTime(0.08 + 0.05 * Math.sin((x - st('tides')) * 1.6), at(x)); g.gain.setValueAtTime(0, at(st('eclipse'))); n.start(at(st('tides'))); n.stop(at(st('eclipse') + 0.1)); }
  for (const o of [0.6, 2.9]) { tone(at(st('tides') + o), 1400, 0.25, 0.03, 'triangle', 1000); tone(at(st('tides') + o + 0.3), 1300, 0.3, 0.03, 'triangle', 900); }
  // eclipse: birds + clock ticking
  for (let tt = st('eclipse') + 0.2; tt < st('wolf') - 0.3; tt += 0.9 + r() * 0.5) bird(at(tt));
  for (let x = st('eclipse') + 0.3; x < st('wolf') - 0.2; x += 0.5) tone(at(x), x % 1 < 0.5 ? 1200 : 900, 0.03, 0.06, 'square');
  // wolf: weak howl, then sad trombone
  { const t0 = st('wolf') + 0.9, o = ac.createOscillator(), g = gain(0.0001); o.type = 'sine'; o.frequency.setValueAtTime(380, at(t0)); o.frequency.exponentialRampToValueAtTime(720, at(t0 + 0.5)); o.frequency.exponentialRampToValueAtTime(560, at(t0 + 1.2)); g.gain.setValueAtTime(0.0001, at(t0)); g.gain.exponentialRampToValueAtTime(0.12, at(t0 + 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, at(t0 + 1.3)); o.connect(g); g.connect(comp); o.start(at(t0)); o.stop(at(t0 + 1.4)); }
  [392, 370, 349, 311].forEach((f, i) => tone(at(st('wolf') + 2.6 + i * 0.35), f, i === 3 ? 0.8 : 0.3, 0.07, 'sawtooth'));
  // flag: little space 'boing'
  tone(at(st('flag') + 0.6), 300, 0.6, 0.06, 'sine', 600); tone(at(st('flag') + 2.4), 880, 0.2, 0.05, 'triangle');
  // tilt: creaky swings
  for (let i = 0; i < 6; i++) tone(at(st('tilt') + 1.0 + i * 0.55), 140 + (i % 2) * 60, 0.5, 0.06, 'sawtooth', i % 2 ? 110 : 230);
  // seasons: howling wind
  { const n = src(white, true), bp = biq('bandpass', 600, 1.5), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); const a0 = st('seasons'), b0 = st('end'); g.gain.setTargetAtTime(0.18, at(a0), 0.3); g.gain.setTargetAtTime(0, at(b0 - 0.2), 0.05); for (let x = a0; x < b0; x += 0.25) bp.frequency.setTargetAtTime(500 + 400 * Math.sin(x * 2.1) + 200 * Math.sin(x * 5.3), at(x), 0.15); n.start(at(a0)); n.stop(at(b0 + 0.2)); }
  // shouts
  for (const sh of SHOUTS) { if (!buf) break; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(0.95); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
  master.gain.setValueAtTime(0.85, at(T_FLASH - 0.01)); master.gain.setValueAtTime(0, at(T_FLASH)); master.gain.setValueAtTime(0.85, at(T_MORAL + 0.3));
  for (const f of [880, 1320]) tone(at(T_MORAL + 0.35), f, 1.8, 0.25);
}

