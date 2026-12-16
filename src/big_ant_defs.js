const TITLE = ['What if an ant was', '1 metre tall?'];
const MORAL = 'Small is a superpower.';
const DEFS = [
  ['ant', 'A normal ant', '~5 mm', 'It can lift around 10-50x\nits own body weight.', 4.4, 'field', 'g'],
  ['grow', 'Scale it up', '1 m tall', '200x bigger in every direction.\nSuper-ant?', 4.2, 'field', 'r'],
  ['mass', 'Its mass', 'x 8,000,000', '200 x 200 x 200.\n~3 mg becomes ~24 kg.', 4.4, 'field', 'y'],
  ['muscle', 'Its muscle strength', 'x 40,000', 'Strength grows with area,\nonly 200 x 200.', 4.4, 'field', 'y'],
  ['ratio', 'Strength per kg', '÷ 200', 'Weight grew way faster\nthan muscle.', 4.4, 'field', 'r'],
  ['lift', 'Super-strength?', 'Gone', 'It can barely hold\nits own body up.', 4.4, 'field', 'r'],
  ['legs', 'Thin ant legs', 'Buckle', 'Built for 3 mg.\nNot for 24 kg.', 4.4, 'field', 'r'],
  ['breathe', 'Breathing', 'Fails', 'Ants breathe through tiny tubes.\nThat only works when you are small.', 4.6, 'field', 'r'],
  ['old', 'Long ago', 'Giant bugs', 'Dragonflies with ~70 cm wings,\nwhen air had ~30-35% oxygen.', 4.6, 'field', 'y'],
  ['fall', 'Drop a tiny ant', 'Fine', 'Air resistance slows it down.\nFrom any height.', 4.4, 'field', 'g'],
  ['bigfall', 'Drop the 1 m ant', 'Splat', 'Big things fall hard.\nThe square-cube law strikes again.', 4.4, 'field', 'r'],
  ['you', 'Your reaction', 'NOPE', 'Even though it can\nbarely breathe. Still nope.', 4.2, 'field', 'r'],
  ['end', 'Tonight', 'Tiny ants', '...lifting 50x their weight\nlike it is nothing.', 4.4, 'field', 'g'],
];
const SHOUT_DEFS = [['grow', 0.9, 1], ['bigfall', 0.9, 1.15], ['end', 0.2, 0.62]];
