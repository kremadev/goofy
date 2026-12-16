  birds(0.2, st('grow')); pad(0.1, 4.2, [262, 330, 392]); ticks(0.5, 4.0, 0.12, 4000, 0.015);
  slam(T_EVENT); tone(at(T_EVENT - 0.3), 200, 1.0, 0.06, 'sawtooth', 60);
  thump(at(st('mass') + 0.6), 0.5, 80, 40, 0.3); ticks(st('mass') + 0.4, st('mass') + 2.4, 0.08, 1400, 0.025);
  ticks(st('muscle') + 0.4, st('muscle') + 2.4, 0.16, 1000, 0.025); sadBone(st('ratio') + 2.2);
  for (let i = 0; i < 4; i++) tone(at(st('lift') + 0.5 + i * 0.8), 180, 0.5, 0.05, 'sawtooth', 120);
  { const x = st('legs') + 1.2; for (let i = 0; i < 6; i++) noiseShot(at(x + i * 0.12), 0.05, 'highpass', 2500, 1, 0.12, 0.002); thump(at(x + 0.9), 0.4, 90, 40, 0.35); }
  for (let i = 0; i < 5; i++) noiseShot(at(st('breathe') + 0.5 + i * 0.9), 0.4, 'bandpass', 700, 2, 0.06, 0.1);
  { const n = src(white, true), bp = biq('bandpass', 180, 6), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.25, at(st('old') + 0.2), 0.1); g.gain.setTargetAtTime(0, at(st('fall') - 0.2), 0.05); n.start(at(st('old'))); n.stop(at(st('fall'))); }
  tone(at(st('fall') + 0.8), 1500, 3.0, 0.03, 'sine', 900); boing(st('fall') + 3.3, 500);
  thump(at(st('bigfall') + 1.25), 0.9, 110, 30, 0.8); noiseShot(at(st('bigfall') + 1.25), 0.3, 'lowpass', 800, 0.8, 0.3, 0.003);
  for (let x = st('you') + 0.3; x < st('end') - 0.3; x += 0.16) thump(at(x), 0.12, 300, 150, 0.08);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
