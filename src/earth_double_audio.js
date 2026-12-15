  hum(0, st('gravity'), 0.18); pad(0.1, 4.2, [262, 330, 392]); tone(at(1.4), 440, 1.2, 0.05, 'sine', 880);
  slam(T_EVENT); tone(at(T_EVENT + 0.3), 140, 1.0, 0.1, 'sawtooth', 50);
  for (let i = 0; i < 4; i++) thump(at(st('weight') + 0.8 + i * 0.6), 0.3, 90, 40, 0.25);
  ticks(st('weight') + 1.0, st('weight') + 2.5, 0.07, 1700, 0.03);
  hum(st('mass'), st('jump'), 0.2);
  for (let i = 0; i < 6; i++) { const x = st('jump') + 0.4 + i * 0.62; tone(at(x), 300, 0.25, 0.06, 'sine', 600); thump(at(x + 0.28), 0.2, 80, 40, 0.15); }
  sadBone(st('jump') + 3.0);
  wind(st('horizon'), st('area'), 0.08); birds(st('horizon'), st('area')); sparkle(st('horizon') + 3.0);
  hum(st('area'), st('rocket'), 0.18);
  { const x = st('rocket') + 1.2; noiseShot(at(x), 1.8, 'lowpass', 600, 0.8, 0.25, 0.3); }
  boing(st('rocket') + 3.4, 200);
  hum(st('escape'), st('mount'), 0.2); { const x = st('escape') + 0.5; noiseShot(at(x), 2.2, 'bandpass', 800, 0.7, 0.2, 0.2); } tone(at(st('escape') + 3.3), 800, 0.8, 0.06, 'sine', 120);
  for (let i = 0; i < 3; i++) thump(at(st('mount') + 0.6 + i * 1.0), 0.35, 70, 30, 0.4);
  tone(at(st('fly') + 0.6), 1200, 3.0, 0.05, 'sine', 300); thump(at(st('fly') + 3.7), 0.4, 90, 40, 0.3);
  for (let i = 0; i < 4; i++) { const x = st('gym') + 0.8 + i * 0.9; tone(at(x), 220, 0.4, 0.07, 'sawtooth', 330); }
  sparkle(st('gym') + 3.0);
  wind(st('end'), T_FLASH, 0.06); crickets(st('end'), T_FLASH, 0.03); pad(st('end') + 0.1, 4.2, [220, 262, 330]);
