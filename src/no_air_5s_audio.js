  birds(0.2, st('gone') + 0.8); wind(0.1, st('gone') + 0.8, 0.08, 500); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT);
  tone(at(st('sky') + 0.4), 196, 3.6, 0.03, 'sine'); tone(at(st('sky') + 0.4), 294, 3.6, 0.02, 'sine');
  for (let i = 0; i < 3; i++) tone(at(st('ears') + 0.6 + i * 0.9), 3200, 0.5, 0.02, 'sine');
  for (let x = st('spit') + 0.5; x < st('skin') - 0.3; x += 0.09) noiseShot(at(x), 0.04, 'highpass', 5000, 1, 0.025, 0.003);
  boing(st('skin') + 2.9, 280);
  sadBone(st('planes') + 1.2);
  for (let x = st('ocean') + 0.3; x < st('uv') - 0.3; x += 0.06) noiseShot(at(x), 0.03, 'highpass', 4000, 1, 0.02, 0.002);
  sparkle(st('uv') + 0.4);
  { const x = st('back') + 0.5; thump(at(x), 1.2, 90, 25, 1.0); noiseShot(at(x), 1.4, 'lowpass', 1200, 0.7, 0.5, 0.002); wind(x + 0.3, st('end'), 0.12, 600); }
  birds(st('end'), T_FLASH - 0.5); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
