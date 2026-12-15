  birds(0, st('start') + 0.5); pad(0.1, 4.2, [262, 330, 392]);
  rain(st('start') - 0.1, st('sun'), 0.07);
  slam(T_EVENT); // thunder
  for (const k of ['cars', 'trees', 'air']) { const x = st(k) + 1.0; thump(at(x), 0.7, 90, 30, 0.7); noiseShot(at(x), 0.5, 'lowpass', 700, 0.8, 0.25, 0.01); }
  ticks(st('puddle') + 0.3, st('cars') - 0.2, 0.12, 1800, 0.03);
  for (let x = st('cars'); x < st('year'); x += 0.9) { tone(at(x), 300 + r() * 100, 0.2, 0.04, 'sine', 600); }
  hum(st('cars'), st('space'), 0.12, 300);
  sadBone(st('roofs') + 3.0);
  boing(st('boat') + 3.2, 260);
  hum(st('space'), st('air'), 0.2); tone(at(st('space') + 2.8), 150, 1.4, 0.08, 'sawtooth', 600);
  ticks(st('air') + 0.5, st('swim') - 0.3, 0.2, 1500, 0.03);
  splash(st('swim') + 1.0); splash(st('swim') + 2.2); birds(st('swim'), st('sun'));
  birds(st('sun'), T_FLASH); sparkle(st('sun') + 0.4); pad(st('end') + 0.1, 4.2, [220, 262, 330]); crickets(st('end'), T_FLASH, 0.03);
