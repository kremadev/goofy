  birds(0.2, st('gone')); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); splash(T_EVENT + 0.4);
  tone(at(st('drops') + 0.8), 700, 0.6, 0.05, 'sine', 200);
  splash(st('striders') + 1.4); sadBone(st('striders') + 2.4);
  for (let i = 0; i < 4; i++) noiseShot(at(st('bubbles') + 0.8 + i * 0.6), 0.03, 'highpass', 4000, 1, 0.05, 0.002);
  tone(at(st('clip') + 1.2), 1600, 0.6, 0.04, 'sine', 400); sadBone(st('towel') + 2.6);
  sparkle(st('lungs') + 1.0); waves(st('ripples'), st('trees'), 0.08);
  wind(st('trees'), st('soil'), 0.08, 300); wind(st('soil'), st('end'), 0.1, 250); sadBone(st('farms') + 2.4);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
