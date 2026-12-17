  birds(0.2, st('flip')); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); tone(at(T_EVENT + 0.2), 900, 2.4, 0.05, 'sine', 150);
  sadBone(st('sunrise') + 2.6); hum(st('day'), st('sahara'), 0.15); ticks(st('day') + 0.4, st('day') + 3.6, 0.3, 1300, 0.03);
  birds(st('sahara'), st('europe')); sparkle(st('sahara') + 0.6); wind(st('europe'), st('deserts'), 0.18, 500);
  wind(st('deserts'), st('winds'), 0.1, 300); waves(st('winds'), st('storms'), 0.16); wind(st('winds'), st('storms'), 0.12, 700);
  wind(st('storms'), st('currents'), 0.2, 600); hum(st('currents'), st('zones'), 0.15, 150);
  for (let i = 0; i < 8; i++) tone(at(st('zones') + 0.3 + i * 0.45), 600 + (i % 3) * 200, 0.12, 0.04, 'square');
  boing(st('toilet') + 2.6, 280);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
