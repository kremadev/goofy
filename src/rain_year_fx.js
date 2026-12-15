/* =====================  rain for a year  ===================== */
const rain = makeRain(1500); field.add(rain);
const houses = new THREE.Group(); props.add(houses);
[[-9, -14, 0xe9d8a6, 0xb5483a], [10, -20, 0xcfe6f5, 0x6d597a], [-16, -30, 0xf2c6b4, 0x3d5a80], [18, -36, 0xe9d8a6, 0x2a9d8f], [-2, -48, 0xf6e6b4, 0xb5483a]].forEach(([x, z, w, r]) => { const h = makeHouse(w, r); h.position.set(x, 0, z); houses.add(h); });
const cars = new THREE.Group(); props.add(cars);
[[-4, -9, 0xd62828], [5, -12, 0x4ea8de], [-12, -17, 0xffd23f], [13, -10, 0x80ed99]].forEach(([x, z, c]) => { const m = makeCar(c); m.position.set(x, 0, z); m.rotation.y = x * 0.3; cars.add(m); });
const mountain = new THREE.Mesh(new THREE.ConeGeometry(90, 140, 7).translate(0, 70, 0), M(0x6d7a6b)); mountain.position.set(-70, 0, -190); props.add(mountain);
const raft = new THREE.Group(); props.add(raft);
{ raft.add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 2.4), M(0x9a6b3f))); const fl = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.17, 8, 16).rotateX(Math.PI / 2), M(0xff6b6b)); fl.position.set(1.0, 0.2, 0.6); raft.add(fl); }
const LV = { sky: [0, 0], start: [0, 0], puddle: [0, 0.24], cars: [0.24, 2], roofs: [2, 10], trees: [10, 30], boat: [30, 48], year: [48, 88], space: [88, 88], air: [88, 88], swim: [88, 88], sun: [88, 88], end: [88, 88] };
const DAY = { sky: [0, 0], start: [0, 0], puddle: [0, 1], cars: [1, 8], roofs: [8, 42], trees: [42, 125], boat: [125, 200], year: [200, 365], space: [365, 365], air: [365, 365], swim: [365, 365], sun: [366, 366], end: [366, 366] };
const lvlAt = (k, ls, d) => { const [a, b] = LV[k]; return lerp(a, b, smooth(ls / (d - 0.4))); };
const dayAt = (k, ls, d) => { const [a, b] = DAY[k]; return lerp(a, b, smooth(ls / (d - 0.4))); };
const rainy = k => !['sky', 'sun', 'end'].includes(k);
const envFor = (k, extra = {}) => ls => { const d = stage(k).dur, L = lvlAt(k, ls, d); return { sky: k === 'sky' ? 'day' : k === 'sun' ? 'day' : k === 'end' ? 'dusk' : 'grey', skyCol: 0x6f7f8f, ground: 'grass', trees: true, sea: L > 0.02 ? L : null, seaCol: 0x5b7f95, seaOp: 0.88, cam: L > 1 ? [[1.4, L + 1.7, 6.5], [0.3, L + 2.4, -8]] : [[1.4, 1.7, 6.5], [0.3, 2.4, -8]], hero: { pos: [0, L + 1.05, 0], ry: 0.3, pose: L > 0.3 ? 'float' : 'stand', head: [-0.15, 0.2, 0] }, friend: { pos: [1.4, L + 1.05, -0.2], ry: -0.4, pose: L > 0.3 ? 'float' : 'stand' }, ...extra }; };
const FX = {
  env: {
    sky: { sky: 'day', ground: 'grass', cam: 'sky', sunDisk: true, hero: {}, friend: {} },
    start: envFor('start'), puddle: envFor('puddle'), cars: envFor('cars'), roofs: envFor('roofs'), trees: envFor('trees'), boat: envFor('boat'), year: envFor('year'),
    space: { sp: { earth: { v: 'live', s: 1 }, sun: [2.8, [-6, 3, 6]], amb: [0x7f93c9, 0.5] } },
    air: envFor('air'), swim: envFor('swim'), sun: envFor('sun', { sky: 'day' }), end: envFor('end'),
  },
  field: {}, space: {},
  bubbles: [
    ['f', 'looks like rain', 'sky', 0.8, 2.3], ['h', 'just a drizzle', 'sky', 2.5, 4.1],
    ['h', 'my socks', 'puddle', 1.0, 2.6], ['f', 'i hate this', 'puddle', 2.8, 4.2],
    ['f', 'my car is a boat', 'cars', 0.8, 2.6], ['h', 'nice boat', 'cars', 2.8, 4.2],
    ['h', 'where is my house', 'roofs', 2.4, 4.2],
    ['f', 'fish in the trees', 'trees', 1.0, 2.8], ['h', 'hi fish', 'trees', 3.0, 4.3],
    ['f', 'we have a floatie', 'boat', 0.9, 2.7], ['h', 'thats a plan', 'boat', 2.9, 4.3],
    ['h', 'this is fine', 'year', 1.0, 2.6], ['f', 'we are so wet', 'year', 2.8, 4.4],
    ['f', 'ok the sky is empty', 'air', 1.0, 3.0],
    ['h', 'cannonball', 'swim', 1.0, 2.6], ['f', 'no lifeguard', 'swim', 2.8, 4.3],
    ['h', 'sunny!', 'sun', 0.8, 2.2], ['f', 'my socks tho', 'sun', 2.6, 4.2],
    ['h', 'still wet', 'end', 1.0, 2.8], ['f', 'forever wet', 'end', 3.0, 4.3],
  ],
  hud: {
    start: (t, ls, a) => { txt('rain rate', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: a }); },
    space: (t, ls, a) => { const g = smooth((ls - 0.8) / 2.2); txt('energy needed', W / 2, 405, 44, { weight: 800, color: '#eee', alpha: a }); txt((20 * g).toFixed(0) + 'x the Sun', W / 2, 495, 100, { weight: 900, color: '#ff6b6b', alpha: a }); },
    air: (t, ls, a) => { const g = smooth((ls - 0.6) / 3); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(140, 380, 800, 150, 28); ctx.fill(); ctx.fillStyle = '#9fd6ff'; ctx.fillRect(190, 450, 700 * (1 - g), 50); ctx.restore(); txt('water in the air', W / 2, 412, 38, { weight: 800, alpha: a }); },
  },
};
const _fieldBase = FX.field;
for (const k of Object.keys(LV)) {
  _fieldBase[k] = (t, ls, e) => {
    const L = e.sea || 0, show = rainy(k);
    houses.visible = ['start', 'puddle', 'cars', 'roofs', 'trees', 'sky', 'sun', 'end'].includes(k) && L < 11; cars.visible = (k === 'start' || k === 'puddle' || k === 'cars' || k === 'sky') && L < 3;
    mountain.visible = L > 20 || k === 'sky' && false; raft.visible = L > 0.3 && k !== 'sun' || k === 'sun'; raft.position.set(0.7, L + 0.05 + 0.04 * Math.sin(t * 2), -0.1);
    rain.visible = show; if (show) rainUpdate(rain, t, 0, L - 1);
    if (k === 'sun' || k === 'end') { rain.visible = false; }
  };
}
// the old guys sit on the raft; the water is deep so legs vanish into it
