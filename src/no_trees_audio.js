  birds(0.2, st('gone') + 0.8); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); for (let i = 0; i < 5; i++) noiseShot(at(T_EVENT + 0.1 + i * 0.07), 0.08, 'highpass', 3000, 1, 0.1, 0.002);
  sparkle(st('oxygen') + 2.8); hum(st('co2'), st('animals'), 0.12, 150); sadBone(st('animals') + 2.6);
  wind(st('rain'), st('slide'), 0.1, 300);
  { const n = src(brown, true), lp = biq('lowpass', 300), g = gain(0); n.connect(lp); lp.connect(g); g.connect(comp); g.gain.setTargetAtTime(0.35, at(st('slide') + 0.5), 0.3); g.gain.setTargetAtTime(0, at(st('heat') - 0.2), 0.05); n.start(at(st('slide'))); n.stop(at(st('heat'))); }
  hum(st('heat'), st('wind'), 0.1, 300); wind(st('wind'), st('fruit'), 0.3, 700);
  boing(st('fruit') + 2.6, 300); sadBone(st('paper') + 2.6);
  sparkle(st('regrow') + 3.0); crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
