const TITLE = ['What if the speed of', 'light was 50 km/h?'];
const MORAL = 'Light speed is not a suggestion.';
const DEFS = [
  ['normal', 'Light today', '300,000 km/s', 'Light could circle Earth\n~7.5 times in one second.', 4.4, 'field', 'g'],
  ['slow', 'Now it moves at', '50 km/h', 'Slower than a car\non the highway.', 4.4, 'field', 'r'],
  ['late', 'Your friend, 14 m away', '1 s late', 'You see him one second\nafter he waves.', 4.4, 'field', 'y'],
  ['mirror', 'Your mirror', '0.14 s lag', 'Your reflection is\nalways a bit behind.', 4.2, 'field', 'y'],
  ['limit', 'Speed limit', '50 km/h', 'Nothing can go faster.\nNot cars. Not you. Nothing.', 4.4, 'field', 'r'],
  ['jog', 'You jog at 15 km/h', 'Time: -5%', 'Moving clocks run slow.\nYour watch ticks ~5% slower.', 4.4, 'field', 'y'],
  ['bike', 'A bike at 40 km/h', '40% shorter', 'Fast things look squished.\nAnd its clock runs at 60%.', 4.6, 'field', 'r'],
  ['blue', 'Walk toward a lamp', '~10% bluer', 'The Doppler effect.\nWalking changes colours.', 4.4, 'field', 'y'],
  ['sun', 'Sunlight takes', '~340,000 years', 'to reach Earth.\nThe sky would go dark.', 4.6, 'space', 'r'],
  ['moon', 'Moonlight takes', '~320 days', 'The Moon you see\nis from last year.', 4.4, 'space', 'y'],
  ['call', 'Phone call to Munich', '~10 hours', 'From Berlin. Signals can only\ntravel at light speed.', 4.4, 'field', 'y'],
  ['atoms', 'Small problem', 'Atoms break?', 'Changing light speed changes\nchemistry too. We will ignore that.', 4.6, 'field', 'r'],
  ['end', 'Tonight', 'Slow vibes', '...and nobody gets\na speeding ticket.', 4.4, 'field', 'g'],
];
const SHOUT_DEFS = [['slow', 0.9, 1], ['bike', 1.6, 1.15], ['end', 0.2, 0.62]];
