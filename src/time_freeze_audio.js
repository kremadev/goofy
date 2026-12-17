  birds(0.2, st('freeze') + 0.8); { const n = src(brown, true), lp = biq('lowpass', 400), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.14, at(0.1), 0.3); g.gain.setValueAtTime(0, at(st('freeze') + 0.9)); n.start(at(0)); n.stop(at(st('freeze') + 1)); }
  slam(T_EVENT); tone(at(T_EVENT), 1800, 0.6, 0.05, 'sine', 300);
  thump(at(st('walk') + 1.0), 0.3, 160, 80, 0.3); thump(at(st('walk') + 2.2), 0.3, 160, 80, 0.3);
  for (let i = 0; i < 3; i++) tone(at(st('breathe') + 0.8 + i * 1.0), 220, 0.3, 0.03, 'sawtooth');
  tone(at(st('rain') + 0.6), 1568, 1.8, 0.02, 'triangle'); tone(at(st('rain') + 1.6), 2093, 1.8, 0.02, 'triangle');
  thump(at(st('ball') + 1.1), 0.2, 400, 200, 0.2);
  thump(at(st('friend') + 1.4), 0.2, 600, 300, 0.2); tone(at(st('friend') + 1.5), 700, 0.2, 0.05, 'square');
  { const x = restartT; noiseShot(at(x), 1.2, 'bandpass', 900, 0.7, 0.4, 0.02); birds(x + 0.3, st('end')); }
  boing(st('confused') + 2.6, 300);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
