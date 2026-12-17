  birds(0.2, st('gone')); pad(0.1, 4.2, [262, 330, 392]);
  slam(T_EVENT); sparkle(T_EVENT + 0.3);
  tone(at(st('rain') + 0.5), 600, 0.15, 0.04, 'sine'); sadBone(st('rain') + 2.6);
  hum(st('sun'), st('night'), 0.1, 300); crickets(st('night'), st('overall'), 0.03); wind(st('night'), st('overall'), 0.08, 400);
  hum(st('overall'), st('snow'), 0.16); pad(st('snow') + 0.1, 4.2, [330, 415, 494], 0.025); sadBone(st('snow') + 2.6);
  birds(st('fog'), st('sunset')); pad(st('sunset') + 0.1, 4.2, [220, 277, 330], 0.025);
  hum(st('pilots'), st('rivers'), 0.1, 500); wind(st('rivers'), st('water'), 0.08, 300);
  for (let i = 0; i < 3; i++) tone(at(st('water') + 0.5 + i * 0.7), 300, 0.15, 0.05, 'sine', 200);
  crickets(st('end'), T_FLASH - 0.4); pad(st('end') + 0.1, 4.2, [262, 330, 392]);
