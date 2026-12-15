  hum(0, st('sneeze') + 1.3, 0.14, 120); pad(0.2, 4.0, [147, 220, 262], 0.03); sparkle(1.2);
  // build-up "ah ah" then ACHOO (shout), spray hiss
  for (const o of [0.5, 0.95]) tone(at(st('sneeze') + o), 520, 0.28, 0.08, 'triangle', 380);
  noiseShot(at(T_EVENT), 0.9, 'bandpass', 3000, 0.8, 0.22, 0.02);
  hum(st('speed'), st('count'), 0.14, 120); ticks(st('speed') + 0.5, st('speed') + 2.2, 0.07, 2000, 0.025);
  ticks(st('count') + 0.5, st('count') + 2.4, 0.05, 2400, 0.02);
  hum(st('float'), st('visor'), 0.16, 200); for (let i = 0; i < 8; i++) tone(at(st('float') + 0.4 + i * 0.45), 700 + r() * 700, 0.3, 0.035, 'sine');
  for (let i = 0; i < 6; i++) tone(at(st('visor') + 0.8 + i * 0.4), 200 + r() * 80, 0.15, 0.06, 'sine', 120);
  sadBone(st('visor') + 3.0);
  hum(st('recoil'), st('nosuit'), 0.14); tone(at(st('recoil') + 0.6), 90, 3.2, 0.04, 'sine', 95);
  for (let x = st('nosuit') + 0.5; x < st('vacuum') - 0.5; x += 0.55 - 0.1 * (x - st('nosuit')) / 4) { thump(at(x), 0.22, 80, 40, 0.18); }
  tone(at(st('nosuit') + 3.5), 1000, 1.0, 0.05, 'sine', 100);
  // vacuum: everything mutes
  master.gain.setValueAtTime(0.85, at(st('vacuum') - 0.01)); master.gain.setValueAtTime(0, at(st('vacuum') + 0.3)); master.gain.setValueAtTime(0.85, at(st('vacuum') + 3.3));
  tone(at(st('vacuum') + 3.5), 440, 0.5, 0.05, 'triangle');
  hum(st('freeze'), st('bless'), 0.14); for (let x = st('freeze') + 0.3; x < st('freeze') + 2.0; x += 0.05) noiseShot(at(x), 0.04, 'bandpass', 1500 + r() * 2000, 2, 0.04, 0.003);
  for (let i = 0; i < 8; i++) tone(at(st('freeze') + 2.1 + i * 0.1), 2000 + i * 300, 0.2, 0.04, 'sine');
  pad(st('bless') + 0.1, 4.2, [262, 330, 392]); sparkle(st('bless') + 1.0);
  for (let x = st('clean') + 0.8; x < st('clean') + 3.3; x += 0.15) noiseShot(at(x), 0.07, 'bandpass', 2500, 1, 0.05, 0.005);
  sparkle(st('clean') + 3.3);
  pad(st('end') + 0.1, 4.2, [220, 262, 330]); for (const o of [1.2, 1.7]) tone(at(st('end') + o), 520, 0.28, 0.08, 'triangle', 380);
