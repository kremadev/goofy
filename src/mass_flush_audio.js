  pad(0.1, 4.2, [262, 330, 392]); ticks(1.2, 4.0, 0.5, 1000, 0.04);
  slam(T_EVENT); { const x = T_EVENT; const n = src(white, true), bp = biq('bandpass', 800, 1), g = gain(0.0001); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setValueAtTime(0.0001, at(x)); g.gain.exponentialRampToValueAtTime(0.4, at(x + 0.6)); g.gain.exponentialRampToValueAtTime(0.0001, at(x + 3.0)); bp.frequency.setValueAtTime(900, at(x)); bp.frequency.exponentialRampToValueAtTime(300, at(x + 3.0)); n.start(at(x)); n.stop(at(x + 3.2)); }
  hum(st('litres'), st('pools'), 0.12, 400); ticks(st('litres') + 0.4, st('litres') + 3.0, 0.06, 1800, 0.025);
  sparkle(st('pools') + 0.3); hum(st('cube'), st('amazon'), 0.15, 120);
  { const n = src(brown, true), lp = biq('lowpass', 500), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.2, at(st('amazon')), 0.3); g.gain.setTargetAtTime(0, at(st('pipes') - 0.1), 0.05); n.start(at(st('amazon'))); n.stop(at(st('pipes') + 0.2)); }
  for (let i = 0; i < 5; i++) { const x = st('pipes') + 0.6 + i * 0.6; thump(at(x), 0.5, 100, 40, 0.3); splash(x + 0.05); }
  hum(st('space'), st('myth'), 0.2); tone(at(st('space') + 2.8), 523, 0.4, 0.06, 'triangle'); tone(at(st('space') + 3.1), 392, 0.7, 0.06, 'triangle');
  boing(st('myth') + 2.8, 250);
  for (let x = st('tap') + 0.3; x < st('tap') + 3.2; x += 0.07) noiseShot(at(x), 0.05, 'highpass', 4000, 1, 0.03 * (1 - (x - st('tap')) / 3.5), 0.003);
  for (let i = 0; i < 3; i++) tone(at(st('tap') + 3.0 + i * 0.4), 700, 0.1, 0.05, 'sine', 300);
  sadBone(st('tap') + 2.8);
  sparkle(st('fact') + 3.2); ticks(st('fact') + 0.5, st('fact') + 2.0, 0.08, 1700, 0.03);
  for (let x = st('plumber') + 0.3; x < st('end') - 0.3; x += 0.35) tone(at(x), 1500 + (r() * 400), 0.04, 0.05, 'square');
  for (let x = st('plumber') + 0.6; x < st('end') - 0.5; x += 0.8) thump(at(x), 0.2, 600, 400, 0.08);
  birds(st('end'), T_FLASH - 0.5); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
