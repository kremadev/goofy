  hum(0.1, st('fast'), 0.1, 200); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); { const n = src(white, true), bp = biq('bandpass', 400, 2), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.12, at(T_EVENT), 0.2); g.gain.setTargetAtTime(0, at(st('sun') - 0.2), 0.05); bp.frequency.setValueAtTime(300, at(T_EVENT)); bp.frequency.exponentialRampToValueAtTime(1500, at(st('sun'))); n.start(at(T_EVENT)); n.stop(at(st('sun'))); }
  for (let i = 0; i < 4; i++) { tone(at(st('sun') + 0.3 + i * 1.1), 660, 0.3, 0.03, 'triangle'); tone(at(st('sun') + 0.85 + i * 1.1), 330, 0.3, 0.03, 'triangle'); }
  boing(st('light') + 0.8, 250); wind(st('poles'), st('jump'), 0.12, 500); boing(st('jump') + 0.6, 200); boing(st('jump') + 2.4, 240);
  waves(st('oceans'), st('squash'), 0.25); hum(st('squash'), st('storms'), 0.18, 120);
  wind(st('storms'), st('meals'), 0.3, 700);
  for (let i = 0; i < 3; i++) tone(at(st('meals') + 0.3 + i * 1.4), 1320, 0.15, 0.05, 'triangle');
  tone(at(st('float') + 1.2), 300, 2.5, 0.05, 'sine', 900);
  for (let i = 0; i < 3; i++) tone(at(st('sleep') + 0.5 + i * 1.2), 880, 0.5, 0.05, 'square');
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
