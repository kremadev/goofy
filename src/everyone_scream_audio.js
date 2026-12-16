  birds(0.2, st('scream')); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); { const x = T_EVENT; for (let i = 0; i < 6; i++) { const n = src(white, true), bp = biq('bandpass', 600 + i * 220, 3), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.05, at(x + 0.1), 0.1); g.gain.setTargetAtTime(0, at(st('one') - 0.3), 0.1); n.start(at(x)); n.stop(at(st('one'))); } }
  tone(at(st('one') + 0.4), 700, 2.6, 0.04, 'sawtooth', 650);
  { const n = src(white, true), bp = biq('bandpass', 2500, 0.8), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.06, at(st('power') + 0.3), 0.2); g.gain.setTargetAtTime(0, at(st('city') - 0.2), 0.05); n.start(at(st('power'))); n.stop(at(st('city'))); }
  hum(st('city'), st('why'), 0.14, 400); tone(at(st('city') + 2.8), 640, 1.0, 0.03, 'sawtooth', 600);
  for (let i = 0; i < 4; i++) tone(at(st('why') + 0.5 + i * 0.8), 700, 0.4, 0.05 / (i + 1), 'sawtooth');
  for (let x = st('tea') + 0.6; x < st('far') - 0.4; x += 0.1) noiseShot(at(x), 0.06, 'highpass', 3000, 1, 0.02, 0.004); tone(at(st('tea') + 3.4), 1800, 0.6, 0.04, 'sine');
  hum(st('far'), st('dogs'), 0.18);
  for (let x = st('dogs') + 0.3; x < st('quake') - 0.3; x += 0.28 + r() * 0.15) { tone(at(x), 500 + r() * 200, 0.08, 0.08, 'square', 300); noiseShot(at(x), 0.08, 'bandpass', 900, 2, 0.06, 0.003); }
  ticks(st('quake') + 0.3, st('quake') + 4.2, 0.2, 1700, 0.02);
  sadBone(st('throat') + 1.0);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
