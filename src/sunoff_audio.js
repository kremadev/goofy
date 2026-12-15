  // sunny day: birds + warm chord
  for (let tt = 0.3; tt < st('off') - 0.3; tt += 0.8 + r() * 0.5) bird(at(tt));
  [262, 330, 392].forEach(f => tone(at(0.1), f, 4.2, 0.03, 'triangle'));
  // click: switch + power-down sweep
  thump(at(SWITCH), 0.5, 140, 50, 0.3); tone(at(SWITCH - 0.02), 2400, 0.04, 0.12, 'square');
  tone(at(SWITCH + 0.05), 900, 1.4, 0.09, 'sawtooth', 40);
  noiseShot(at(SWITCH + 0.05), 1.2, 'lowpass', 1500, 1, 0.12, 0.05);
  // light travelling: soft rising shimmer
  for (let i = 0; i < 12; i++) tone(at(SWITCH + 0.3 + i * 0.2), 700 + i * 90, 0.18, 0.025, 'sine');
  // wait: summer ambience + countdown ticks
  { const n = src(brown, true), lp = biq('lowpass', 500), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.1, at(st('wait')), 0.2); g.gain.setTargetAtTime(0, at(BLACK - 0.05), 0.02); n.start(at(st('wait'))); n.stop(at(BLACK + 0.2)); }
  for (let tt = st('wait') + 0.3; tt < BLACK - 0.2; tt += 0.9 + r() * 0.5) bird(at(tt));
  for (let x = st('wait') + 0.5; x < st('dark'); x += 0.25) tone(at(x), 1500, 0.025, 0.04, 'square');
  // blackout: slam, then deep silence ringing
  thump(at(BLACK), 1.1, 120, 28, 0.9); noiseShot(at(BLACK), 0.45, 'lowpass', 900, 0.8, 0.35, 0.003);
  tone(at(BLACK + 0.4), 2200, 2.0, 0.02, 'sine');
  { const n = src(brown, true), lp = biq('lowpass', 100), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.3, at(BLACK + 0.1), 0.4); g.gain.setTargetAtTime(0, at(st('stars') - 0.1), 0.1); n.start(at(BLACK)); n.stop(at(st('stars') + 0.3)); }
  // stars: sparkle arpeggio
  [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(at(st('stars') + 1.2 + i * 0.09), f, 0.5, 0.06, 'triangle'));
  for (let i = 0; i < 12; i++) tone(at(st('stars') + 0.3 + r() * 3.8), 2000 + r() * 2200, 0.25, 0.025, 'sine');
  // orbit: space hum + slow pulse
  const hum = (a, b, v = 0.2) => { const n = src(brown, true), lp = biq('lowpass', 150), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(v, at(a), 0.2); g.gain.setTargetAtTime(0, at(b - 0.15), 0.05); n.start(at(a)); n.stop(at(b + 0.2)); };
  hum(st('off'), st('wait')); hum(st('orbit'), st('week')); hum(st('cold'), st('end'), 0.25);
  for (let x = st('orbit') + 0.4; x < st('week') - 0.3; x += 1.1) thump(at(x), 0.12, 70, 45, 0.3);
  // week: cold wind + chattering teeth
  const wind = (a, b, v = 0.16) => { const n = src(white, true), bp = biq('bandpass', 600, 1.5), g = gain(0); n.connect(bp); bp.connect(g); g.connect(comp); g.gain.setTargetAtTime(v, at(a), 0.3); g.gain.setTargetAtTime(0, at(b - 0.2), 0.05); for (let x = a; x < b; x += 0.25) bp.frequency.setTargetAtTime(500 + 400 * Math.sin(x * 2.1) + 200 * Math.sin(x * 5.3), at(x), 0.15); n.start(at(a)); n.stop(at(b + 0.2)); };
  wind(st('week'), st('vent')); wind(st('end'), T_FLASH, 0.12);
  for (let x = st('week') + 0.6; x < st('week') + 3.6; x += 0.07) tone(at(x), 1800 + r() * 200, 0.02, 0.025, 'square');
  // plants: sad trombone
  [392, 370, 349, 311].forEach((f, i) => tone(at(st('plants') + 2.0 + i * 0.4), f, i === 3 ? 0.9 : 0.35, 0.07, 'sawtooth'));
  // year: ice creaks + plop
  for (let i = 0; i < 5; i++) tone(at(st('year') + 0.5 + i * 0.8), 300 + (i % 2) * 120, 0.6, 0.05, 'sawtooth', 90);
  tone(at(st('year') + 3.3), 500, 0.12, 0.08, 'sine', 180); noiseShot(at(st('year') + 3.3), 0.15, 'bandpass', 1200, 1, 0.1, 0.005);
  // vent: bubbling crackle + hopeful tone
  hum(st('vent'), st('cold'), 0.22);
  for (let x = st('vent') + 0.2; x < st('cold') - 0.2; x += 0.08 + r() * 0.12) noiseShot(at(x), 0.05, 'bandpass', 1000 + r() * 2500, 2, 0.06, 0.003);
  [392, 494, 587].forEach((f, i) => tone(at(st('vent') + 2.2 + i * 0.25), f, 0.9, 0.05, 'triangle'));
  // cold: eerie high singing
  tone(at(st('cold') + 0.3), 880, 4.0, 0.025, 'sine', 870); tone(at(st('cold') + 0.3), 1320, 4.0, 0.015, 'sine', 1300);
  // plan: sonar pings + counter ticks
  for (let x = st('plan') + 0.4; x < st('end') - 0.3; x += 1.0) tone(at(x), 1100, 0.5, 0.05, 'sine');
  for (let x = st('plan') + 0.9; x < st('plan') + 4.0; x += 0.06) tone(at(x), 2200, 0.015, 0.02, 'square');
  // end: quiet minor pad
  [220, 262, 330].forEach(f => tone(at(st('end') + 0.1), f, 4.2, 0.03, 'triangle'));
  // shouts
  for (const sh of SHOUTS) { if (!buf) break; const s = src(buf); s.playbackRate.value = sh.rate; const g = gain(0.95); s.connect(g); g.connect(comp); s.start(at(sh.t)); s.stop(at(sh.end)); }
  master.gain.setValueAtTime(0.85, at(T_FLASH - 0.01)); master.gain.setValueAtTime(0, at(T_FLASH)); master.gain.setValueAtTime(0.85, at(T_MORAL + 0.3));
  for (const f of [880, 1320]) tone(at(T_MORAL + 0.35), f, 1.8, 0.25);
}
