  hum(0.1, st('stop'), 0.1, 200); pad(0.1, 4.2, [220, 277, 330]);
  slam(T_EVENT); tone(at(T_EVENT + 0.5), 900, 3.0, 0.05, 'sine', 150);
  hum(st('fall'), st('day18'), 0.18, 120); ticks(st('fall') + 0.3, st('fall') + 4.0, 0.22, 1300, 0.03);
  birds(st('day18'), st('day41')); wind(st('day41'), st('sun'), 0.1, 300);
  hum(st('sun'), st('moon'), 0.16, 300); for (let x = st('day57') + 0.3; x < st('moon') - 0.3; x += 0.08) noiseShot(at(x), 0.06, 'bandpass', 1500 + r() * 1000, 1, 0.03, 0.004);
  pad(st('moon') + 0.1, 4.0, [196, 247, 294], 0.03); tone(at(st('flee') + 0.5), 300, 2.5, 0.06, 'sawtooth', 900);
  hum(st('day64'), st('year'), 0.26, 90); sadBone(st('gone') + 2.2);
  sparkle(st('year') + 2.8); crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
