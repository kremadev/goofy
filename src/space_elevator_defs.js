const TITLE = ['What if we built', 'an elevator to space?'];
const MORAL = 'Take the stairs.';
const DEFS = [
  ['base', 'Build an elevator', 'To space', 'A cable from the equator\nall the way up.', 4.4, 'field', 'g'],
  ['ride', 'Press the button', 'GOING UP', 'Top floor:\n35,786 km.', 4.2, 'field', 'r'],
  ['speed', 'At 200 km/h', '~7.5 days', 'to reach the top station.\nBring snacks.', 4.4, 'space', 'y'],
  ['space', 'After 30 minutes', '100 km', 'Officially in space.\nYou still feel ~97% of your weight.', 4.4, 'space', 'g'],
  ['weight', 'At 6,400 km up', '~24% weight', 'Gravity fades with distance.\nYou feel very light.', 4.4, 'space', 'g'],
  ['geo', 'Top station', '35,786 km', 'Geostationary orbit.\nYou feel weightless.', 4.4, 'space', 'y'],
  ['ball', 'Let go of a ball', 'It floats', 'Up here, the ball is\nalready in orbit.', 4.4, 'space', 'g'],
  ['higher', 'Let go at ~47,000 km', 'Flung away', 'Fast enough to escape Earth.\nFree ride to deep space.', 4.6, 'space', 'r'],
  ['view', 'Earth looks', '17° wide', 'About 33 full moons\nside by side.', 4.4, 'space', 'y'],
  ['steel', 'Use a steel cable?', 'Snaps', 'Steel cannot hold its own weight\nthat long. Needs super materials.', 4.6, 'field', 'r'],
  ['belts', 'Radiation belts', 'Days inside', 'The climb crawls through\nthe Van Allen belts. Needs shielding.', 4.4, 'space', 'r'],
  ['snap', 'If it ever snaps', 'Uh oh', 'The lower part falls and could\nwrap around the equator.', 4.4, 'space', 'r'],
  ['end', 'Meanwhile', 'Floor 2', '...the elevator music\nhas 7 days left.', 4.4, 'field', 'g'],
];
const SHOUT_DEFS = [['ride', 0.9, 1], ['higher', 1.3, 1.15], ['end', 0.2, 0.62]];
