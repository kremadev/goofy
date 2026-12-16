const TITLE = ['What if Earth lost', 'its air for 5 seconds?'];
const MORAL = 'Breathe. While you can.';
const DEFS = [
  ['normal', 'Air pushes on you with', '101 kPa', 'About 10 tonnes of air\non every square metre.', 4.4, 'field', 'g'],
  ['gone', 'Air:', 'GONE', 'All of it. Everywhere.\nFor 5 seconds.', 4.2, 'field', 'r'],
  ['silence', 'Sound', 'Silence', 'No air, nothing to carry sound.\nTotal quiet.', 4.4, 'field', 'y'],
  ['sky', 'The sky', 'Black', 'No air to scatter blue light.\nStars at noon.', 4.4, 'field', 'y'],
  ['ears', 'Your ears', 'POP', 'Air inside pushes out.\nEardrums could tear.', 4.4, 'field', 'r'],
  ['lungs', 'Your lungs', 'Breathe out!', 'Holding your breath here\ncan hurt your lungs badly.', 4.4, 'field', 'r'],
  ['spit', 'Your spit', 'Boils', 'At body heat, water boils\nbelow ~6 kPa. You are at 0.', 4.4, 'field', 'y'],
  ['skin', 'Do you explode?', 'No', 'You swell a bit.\nSkin is surprisingly strong.', 4.4, 'field', 'g'],
  ['planes', 'Every plane', 'Drops ~120 m', 'No air, no lift.\n5 seconds of free fall.', 4.6, 'field', 'r'],
  ['ocean', 'The oceans', 'Fizz', 'The top layer starts boiling.\nAt room temperature.', 4.4, 'field', 'y'],
  ['uv', 'Ozone layer', 'Gone too', 'Raw sunlight for 5 s.\nToo short to even tan.', 4.4, 'field', 'y'],
  ['back', 'Then the air', 'SLAMS back', 'From every side at once.\nMaybe the loudest clap ever.', 4.6, 'field', 'r'],
  ['end', 'After 5 seconds', 'Ow.', '...but you are alive.\nMostly.', 4.4, 'field', 'g'],
];
const SHOUT_DEFS = [['gone', 0.9, 1], ['back', 0.5, 1.15], ['end', 0.2, 0.62]];
