  pad(0.1, 4.2, [262, 330, 392]); birds(0.2, st('slow'));
  slam(T_EVENT); { const x = T_EVENT; tone(at(x + 0.2), 900, 3.0, 0.08, 'sine', 120); }
  ticks(st('late') + 0.6, st('late') + 1.6, 0.1, 1800, 0.03); boing(st('late') + 1.6, 260);
  tone(at(st('mirror') + 0.8), 660, 0.3, 0.05, 'triangle'); tone(at(st('mirror') + 0.94), 660, 0.3, 0.04, 'triangle');
  { const n = src(brown, true), lp = biq('lowpass', 400), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.18, at(st('limit')), 0.3); g.gain.setTargetAtTime(0, at(st('jog') - 0.2), 0.05); n.start(at(st('limit'))); n.stop(at(st('jog') + 0.1)); }
  ticks(st('jog') + 0.3, st('jog') + 4.0, 0.52, 1500, 0.04);
  for (let i = 0; i < 6; i++) tone(at(st('bike') + 0.3 + i * 0.12), 1200, 0.05, 0.05, 'square');
  hum(st('blue'), st('sun'), 0.1, 300); sparkle(st('blue') + 2.8);
  hum(st('sun'), st('moon'), 0.2); sadBone(st('sun') + 2.4);
  pad(st('moon') + 0.1, 4.0, [220, 277, 330], 0.025);
  for (let x = st('call') + 0.5; x < st('atoms') - 0.4; x += 1.0) { tone(at(x), 440, 0.4, 0.04, 'sine'); tone(at(x), 480, 0.4, 0.04, 'sine'); }
  for (let i = 0; i < 8; i++) tone(at(st('atoms') + 0.4 + i * 0.25), 300 + r() * 900, 0.12, 0.04, 'square');
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
