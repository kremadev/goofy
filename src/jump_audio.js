  // crowd murmur (huge)
  { const n = src(brown, true), bp = biq('bandpass', 420, 0.6), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp);
    const segs = [[0, st('earth')], [st('land'), st('back')], [st('home'), st('end')]];
    for (const [a, b] of segs) { g.gain.setTargetAtTime(0.32, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.2), 0.05); }
    n.start(at(0)); n.stop(at(T_FLASH)); }
  for (let x = 0.2; x < st('earth') - 0.3; x += 0.05 + r() * 0.06) noiseShot(at(x), 0.06, 'bandpass', 400 + r() * 900, 5, 0.03, 0.01);
  for (let k = 0; k < 3; k++) tone(at(st('count') + k * 1.05), k === 2 ? 1320 : 880, 0.18, 0.12, 'square');
  // gather: rising whoosh as camera flies up
  { const fl = noiseShot(at(st('gather') + 0.2), 3.6, 'bandpass', 250, 0.8, 0.25, 1.6); fl.frequency.exponentialRampToValueAtTime(1600, at(st('gather') + 3.8)); }
  // jump: whoosh, then freeze-frame record scratch
  noiseShot(at(LAUNCH), 0.5, 'bandpass', 900, 1, 0.4, 0.02);
  { const tf = LAUNCH + PEAK_T * SLOW; tone(at(tf), 900, 0.25, 0.2, 'sawtooth', 200); }
  // space: hum + tiny 'pip'
  const hum = (a, b) => { const n = src(brown, true), lp = biq('lowpass', 150), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.2, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  hum(st('earth'), st('land')); hum(st('back'), st('home'));
  tone(at(st('earth') + 0.9), 2200, 0.05, 0.05, 'sine');
  // zoom: whoosh steps for each power of ten
  for (let e = 1; e <= 12; e++) { const x = st('zoom') + 0.2 + 3.4 * (e / 12); tone(at(x - 0.02), 300 + e * 70, 0.08, 0.05, 'triangle'); }
  { const fl = noiseShot(at(st('zoom') + 0.2), 3.4, 'bandpass', 200, 0.8, 0.25, 1.5); fl.frequency.exponentialRampToValueAtTime(3000, at(st('zoom') + 3.6)); }
  tone(at(st('zoom') + 3.75), 660, 0.4, 0.12, 'triangle'); tone(at(st('zoom') + 3.85), 990, 0.5, 0.1, 'triangle');
  // land: THUD
  { const h = st('land') + 0.45; thump(at(h), 1.0, 70, 22, 1.6); noiseShot(at(h), 1.6, 'lowpass', 900, 0.7, 0.8, 0.005, brown); for (let i = 0; i < 20; i++) noiseShot(at(h + 0.05 + r() * 1.2), 0.08, 'bandpass', 600 + r() * 1500, 2, 0.06, 0.005); }
  // back: sad trombone-ish
  [392, 370, 349, 311].forEach((f, i) => tone(at(st('back') + 0.9 + i * 0.4), f, i === 3 ? 0.9 : 0.35, 0.08, 'sawtooth'));
  // home: honking
  for (let x = st('home') + 0.2; x < st('phones') - 0.1; x += 0.15 + r() * 0.25) tone(at(x), 380 + r() * 260, 0.18 + r() * 0.2, 0.04, 'square');
  // phones: error beeps + static
  for (let i = 0; i < 6; i++) { tone(at(st('phones') + 0.8 + i * 0.55), 950, 0.12, 0.07, 'sine'); tone(at(st('phones') + 0.95 + i * 0.55), 620, 0.2, 0.07, 'sine'); }
  for (let x = st('phones') + 0.3; x < st('toilet') - 0.1; x += 0.09) noiseShot(at(x), 0.05, 'highpass', 4000, 0.7, 0.04, 0.002);
  // toilet: door latch + sigh
  thump(at(st('toilet') + 0.3), 0.2, 300, 120, 0.08); tone(at(st('toilet') + 3.0), 400, 0.8, 0.06, 'triangle', 200);
  // leave: jet flyover
  { const fl = noiseShot(at(st('leave')), 4.4, 'bandpass', 500, 0.6, 0.4, 1.8); fl.frequency.exponentialRampToValueAtTime(180, at(st('leave') + 4.4)); }
  // end: birds, calm
  for (let tt = st('end') + 0.3; tt < T_FLASH - 0.3; tt += 0.7 + r() * 0.5) bird(at(tt));
  // shouts
  for (const sh of SHOUTS) {
    if (!buf) break;
    const reps = sh.chorus ? Array.from({ length: 12 }, (_, i) => [i * 0.012 + r() * 0.03, 0.97 + r() * 0.08, 0.28 - i * 0.012]) : [[0, 1, 0.95]];
    for (const [d, rt, gv] of reps) { const s = src(buf); s.playbackRate.value = sh.rate * rt; const g = gain(gv); s.connect(g); g.connect(comp); s.start(at(sh.t + d)); s.stop(at(sh.end)); }
  }
  master.gain.setValueAtTime(0.85, at(T_FLASH - 0.01)); master.gain.setValueAtTime(0, at(T_FLASH)); master.gain.setValueAtTime(0.85, at(T_MORAL + 0.3));
  for (const f of [880, 1320]) tone(at(T_MORAL + 0.35), f, 1.8, 0.25);
}
