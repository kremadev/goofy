  // beach: waves + gulls + warm pad
  waves(0, st('drain') + 1.3, 0.1); for (const o of [0.6, 2.9]) { tone(at(o), 1400, 0.25, 0.03, 'triangle', 1000); tone(at(o + 0.3), 1300, 0.3, 0.03, 'triangle', 900); }
  pad(0.1, 4.2, [262, 330, 392]);
  // drain: big sucking whoosh, then flopping
  { const n = src(white, true), bp = biq('bandpass', 400, 1), g = gain(0.0001); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setValueAtTime(0.0001, at(st('drain') + 0.9)); g.gain.exponentialRampToValueAtTime(0.35, at(st('drain') + 2.0)); g.gain.exponentialRampToValueAtTime(0.0001, at(st('drain') + 3.6)); bp.frequency.setValueAtTime(300, at(st('drain') + 0.9)); bp.frequency.exponentialRampToValueAtTime(2500, at(st('drain') + 3.4)); n.start(at(st('drain') + 0.9)); n.stop(at(st('drain') + 3.8)); }
  slam(T_EVENT);
  for (let x = st('drain') + 2.8; x < st('volume'); x += 0.12 + r() * 0.2) noiseShot(at(x), 0.06, 'bandpass', 700 + r() * 600, 2, 0.08, 0.004);
  // floor: spooky pad + bubbles
  pad(st('floor') + 0.1, 4.2, [147, 175, 220], 0.03); for (let x = st('floor') + 0.4; x < st('trench'); x += 0.7 + r() * 0.7) tone(at(x), 500 + r() * 400, 0.12, 0.04, 'sine', 900);
  [392, 370, 349].forEach((f, i) => tone(at(st('floor') + 3.0 + i * 0.3), f, 0.3, 0.05, 'triangle'));
  // volume: counter ticks
  ticks(st('volume') + 0.4, st('space') - 0.3, 0.1, 1800, 0.03);
  // space: hum + sad ping
  hum(st('space'), st('trench')); tone(at(st('space') + 1.0), 660, 1.2, 0.05, 'sine', 330);
  // trench: deep drone + falling object
  hum(st('trench'), st('heat'), 0.3, 90); tone(at(st('trench') + 3.2), 900, 1.2, 0.05, 'sine', 120);
  // heat: hot wind + dry crackle
  wind(st('heat'), st('salt'), 0.12, 900); hum(st('heat'), st('rain'), 0.1, 300);
  // rain: nothing... just wind + tumbleweed bonk
  tone(at(st('rain') + 2.4), 220, 0.1, 0.07, 'square', 110); tone(at(st('rain') + 2.8), 220, 0.1, 0.07, 'square', 110);
  // salt: crunchy steps
  for (let x = st('salt') + 0.3; x < st('air') - 0.4; x += 0.5) noiseShot(at(x), 0.07, 'bandpass', 3000, 1.5, 0.08, 0.004);
  sparkle(st('salt') + 3.2);
  // air: gasping heartbeat
  for (let x = st('air') + 0.4; x < st('refill') - 0.4; x += 0.55) { thump(at(x), 0.2, 80, 40, 0.18); thump(at(x + 0.17), 0.14, 80, 40, 0.15); }
  sadBone(st('air') + 3.0);
  // refill: sonar + ticking years, then a tiny splash
  for (let x = st('refill') + 0.4; x < st('bright') - 0.3; x += 1.0) tone(at(x), 1100, 0.5, 0.05, 'sine'); ticks(st('refill') + 0.5, st('refill') + 3.7, 0.06, 2200, 0.02); hum(st('refill'), st('bright'), 0.15);
  splash(st('refill') + 3.8);
  // bright: beach party vibes
  birds(st('bright'), st('end')); [523, 659, 784].forEach((f, i) => tone(at(st('bright') + 0.2 + i * 0.25), f, 0.4, 0.05, 'triangle'));
  // end: night wind + crickets
  wind(st('end'), T_FLASH, 0.1); crickets(st('end'), T_FLASH, 0.03); pad(st('end') + 0.1, 4.2, [220, 262, 330]);
