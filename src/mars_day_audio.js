  wind(0.1, st('sol'), 0.05, 300); pad(0.1, 4.2, [220, 277, 330]);
  slam(T_EVENT); boing(T_EVENT + 0.2, 200);
  hum(st('air'), st('cold'), 0.1, 200); for (let i = 0; i < 6; i++) tone(at(st('nosuit') + 0.4 + i * 0.5), 880, 0.2, 0.05, 'square');
  sadBone(st('cold') + 2.6); sparkle(st('noon') + 0.4);
  pad(st('sunset') + 0.1, 4.4, [196, 247, 294], 0.03); crickets(st('sol'), st('dust'), 0.02);
  wind(st('dust'), st('rad'), 0.24, 700);
  for (let x = st('rad') + 0.3; x < st('text') - 0.3; x += 0.05 + r() * 0.15) tone(at(x), 3000 + r() * 1500, 0.01, 0.04, 'square');
  for (let i = 0; i < 4; i++) tone(at(st('text') + 0.5 + i * 0.8), 1320, 0.15, 0.05, 'triangle');
  sadBone(st('end') + 2.4); pad(st('end') + 0.1, 4.2, [220, 277, 330]);
