const TITLE = ['What if everyone on', 'Earth screamed at once?'];
const MORAL = 'Indoor voices, please.';
const DEFS = [
  ['calm', 'A normal day', '8 billion people', 'All quiet.\nMostly.', 4.4, 'field', 'g'],
  ['scream', 'Everyone, at once', 'AAAAAA', 'Every person on Earth.\nFull volume.', 4.2, 'field', 'r'],
  ['one', 'One scream', '~88 dB', 'Loud. Like a lawnmower\nright next to you.', 4.4, 'field', 'y'],
  ['power', 'Sound power of all of us', '~30 MW', 'About the same as\n20,000 hair dryers running.', 4.4, 'field', 'y'],
  ['city', 'In a big city', '~90 dB', 'Barely louder than\nyour neighbour alone.', 4.4, 'field', 'g'],
  ['why', 'Why so quiet?', 'Distance', 'Sound fades fast.\nYou mostly hear people nearby.', 4.4, 'field', 'y'],
  ['tea', 'All that sound energy', '~280 L of tea', 'For a 3 s scream. If you could\ncatch every bit of it.', 4.6, 'field', 'y'],
  ['far', 'Sound to the other side', '~16 hours', 'At 343 m/s. It fades out\nlong before it gets there.', 4.4, 'space', 'y'],
  ['space', 'From space', 'Silence', 'No air up there.\nNobody hears a thing.', 4.4, 'space', 'g'],
  ['dogs', 'Every dog on Earth', 'Barks back', 'Now it is\nreally loud.', 4.4, 'field', 'r'],
  ['quake', 'Earthquake sensors', 'Barely notice', 'Sound carries very little\nenergy into the ground.', 4.6, 'field', 'g'],
  ['throat', 'Your throat', 'Sore', 'Worth it?\nProbably not.', 4.2, 'field', 'r'],
  ['end', 'After 3 seconds', 'Silence', '...and 8 billion\nsore throats.', 4.4, 'field', 'g'],
];
const SHOUT_DEFS = [['scream', 0.9, 1], ['dogs', 1.0, 1.15], ['end', 0.2, 0.62]];
