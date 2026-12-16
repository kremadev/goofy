  wind(0.1, st('ride'), 0.06, 400); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); tone(at(T_EVENT + 0.3), 200, 3.0, 0.06, 'sawtooth', 500);
  hum(st('speed'), st('steel'), 0.12, 150); ticks(st('speed') + 0.3, st('speed') + 4.0, 0.15, 1300, 0.025);
  tone(at(st('space') + 2.0), 880, 0.4, 0.05, 'triangle');
  sparkle(st('geo') + 0.5); tone(at(st('ball') + 1.0), 523, 1.5, 0.04, 'sine');
  tone(at(st('higher') + 1.0), 300, 1.5, 0.07, 'sine', 1500); sparkle(st('view') + 1.0);
  { const x = st('steel') + 1.2; noiseShot(at(x), 0.25, 'highpass', 3000, 1, 0.3, 0.002); tone(at(x), 2400, 0.4, 0.1, 'square', 200); thump(at(st('steel') + 2.6), 0.6, 90, 40, 0.5); }
  for (let x = st('belts') + 0.3; x < st('snap') - 0.3; x += 0.05 + r() * 0.15) tone(at(x), 3000 + r() * 1500, 0.01, 0.04, 'square');
  { const x = st('snap') + 1.2; noiseShot(at(x), 0.3, 'highpass', 2500, 1, 0.3, 0.002); sadBone(x + 0.6); }
  [523, 659, 784, 659, 523, 659, 784, 1047].forEach((f, i) => tone(at(st('end') + 0.3 + i * 0.45), f, 0.4, 0.04, 'triangle'));
