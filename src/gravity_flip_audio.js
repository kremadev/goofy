  birds(0.2, st('flip')); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); tone(at(T_EVENT + 0.2), 200, 3.0, 0.06, 'sine', 900);
  wind(st('fall'), st('air'), 0.2, 700); wind(st('air'), st('ocean'), 0.14, 400);
  for (let x = st('ocean') + 0.2; x < st('back') - 0.3; x += 0.08) noiseShot(at(x), 0.05, 'bandpass', 2000 + r() * 1500, 1, 0.025, 0.003);
  tone(at(st('back') + 0.3), 600, 2.5, 0.05, 'sine', 200); pad(st('top') + 0.2, 4.0, [392, 494, 587], 0.03);
  wind(st('down'), st('rooted'), 0.26, 900); sadBone(st('down') + 2.8);
  for (let i = 0; i < 6; i++) thump(at(st('rain') + 0.8 + i * 0.55), 0.6, 110, 40, 0.4); tone(at(st('rain') + 2.5), 180, 0.8, 0.07, 'sawtooth', 140);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
