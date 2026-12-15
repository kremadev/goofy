  // ---- shared sound helpers ----
  const hum = (a, b, v = 0.2, f = 150) => { const n = src(brown, true), lp = biq('lowpass', f), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(v, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  const wind = (a, b, v = 0.16, f0 = 500) => { const n = src(white, true), bp = biq('bandpass', f0, 1.5), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(v, at(a), 0.3); g.gain.setTargetAtTime(0, at(b - 0.2), 0.05); for (let x = a; x < b; x += 0.25) bp.frequency.setTargetAtTime(f0 + 0.8 * f0 * Math.sin(x * 2.1) * 0.5 + 200 * Math.sin(x * 5.3), at(x), 0.15); n.start(at(a)); n.stop(at(b + 0.2)); };
  const crickets = (a, b, v = 0.035) => { for (let x = a + 0.1; x < b - 0.2; x += 0.32 + r() * 0.25) for (let j = 0; j < 3; j++) tone(at(x + j * 0.05), 4200 + r() * 300, 0.035, v, 'sine'); };
  const birds = (a, b) => { for (let tt = a + 0.2; tt < b - 0.3; tt += 0.8 + r() * 0.6) bird(at(tt)); };
  const sparkle = t0 => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(at(t0 + i * 0.09), f, 0.5, 0.06, 'triangle')); };
  const sadBone = t0 => { [392, 370, 349, 311].forEach((f, i) => tone(at(t0 + i * 0.4), f, i === 3 ? 0.9 : 0.35, 0.07, 'sawtooth')); };
  const waves = (a, b, v = 0.1) => { const n = src(brown, true), lp = biq('lowpass', 600), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); for (let x = a; x < b; x += 0.1) g.gain.setValueAtTime(v + 0.05 * Math.sin((x - a) * 1.6), at(x)); g.gain.setValueAtTime(0, at(b)); n.start(at(a)); n.stop(at(b + 0.1)); };
  const rain = (a, b, v = 0.2) => { const n = src(white, true), hp = biq('highpass', 2500), g = gain(0); n.connect(hp); hp.connect(g); g.connect(comp); g.gain.setTargetAtTime(v, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  const pad = (t0, d, fs, v = 0.03) => fs.forEach(f => tone(at(t0), f, d, v, 'triangle'));
  const splash = t0 => { noiseShot(at(t0), 0.35, 'bandpass', 1500, 0.8, 0.2, 0.01); tone(at(t0), 400, 0.2, 0.08, 'sine', 120); };
  const boing = (t0, f = 300) => tone(at(t0), f, 0.6, 0.06, 'sine', f * 2);
  const ticks = (a, b, step = 0.25, f = 1500, v = 0.04) => { for (let x = a; x < b; x += step) tone(at(x), f, 0.025, v, 'square'); };
  const slam = t0 => { thump(at(t0), 1.0, 120, 28, 0.9); noiseShot(at(t0), 0.45, 'lowpass', 900, 0.8, 0.35, 0.003); tone(at(t0 + 0.4), 2200, 1.8, 0.02, 'sine'); };
