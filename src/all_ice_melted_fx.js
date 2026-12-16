/* =====================  all ice melted  ===================== */
const tower = new THREE.Group(); props.add(tower);
{ tower.add(new THREE.Mesh(new THREE.BoxGeometry(12, 70, 12).translate(0, 35, 0), M(0xb8c4cc))); for (let i = 0; i < 23; i++) tower.add(new THREE.Mesh(new THREE.BoxGeometry(12.1, 0.8, 12.1).translate(0, 2 + i * 3, 0), M(0x4a6a8a))); tower.position.set(8, 0, -60); }
const glacier = new THREE.Group(); props.add(glacier);
{ const r = rng(6); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(4 + r() * 6, 2 + r() * 5, 4 + r() * 4), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: 0.4, flatShading: true })); m.position.set(-14 + i * 3.5, 1, -14 - r() * 6); m.rotation.y = r(); glacier.add(m); } }
const floe = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 2.4), new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.4 })); props.add(floe);
const city = new THREE.Group(); props.add(city);
{ const r = rng(3); for (let i = 0; i < 26; i++) { const h = 5 + r() * 35; const b = new THREE.Mesh(new THREE.BoxGeometry(5, h, 5).translate(0, h / 2, 0), M([0xc9b79c, 0xb8c4cc, 0xd8a48f, 0x9aa5b1][i % 4])); b.position.set(-40 + (i % 13) * 7, 0, -40 - Math.floor(i / 13) * 12); city.add(b); } }
const tvTower = new THREE.Group(); props.add(tvTower);
{ tvTower.add(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2, 200, 10).translate(0, 100, 0), M(0xcccccc))); tvTower.add(new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12).translate(0, 210, 0), M(0xbbbbbb))); tvTower.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 50, 6).translate(0, 245, 0), M(0xd62828))); tvTower.position.set(30, 0, -200); }
const bear = new THREE.Group(); props.add(bear);
{ const w = M(0xf4f1e8); bear.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.8).translate(0, 0.9, 0), w)); bear.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5).translate(1.0, 1.2, 0), w)); bear.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1).translate(1.3, 1.25, 0), M(0x111111))); for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) bear.add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.6, 0.25).translate(x, 0.3, z), w)); }
const bearFloe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 1.8), new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.4 })); props.add(bearFloe);
const house = makeHouse(); props.add(house);
const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 1.2, 20, 1, true).translate(0, 0.6, 0), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.3, side: THREE.DoubleSide })); props.add(glass);
const glassWater = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.43, 0.8, 20).translate(0, 0.4, 0), new THREE.MeshStandardMaterial({ color: 0x4ea8de, transparent: true, opacity: 0.6 })); props.add(glassWater);
const cube = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.85 })); props.add(cube);
const table = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 1.2).translate(0, 1.0, 0), M(0x8a5a2b)); props.add(table);
const SEA = (lv, extra = {}) => ({ sky: 'day', ground: 'grass', sea: lv, cam: 'level', ...extra });
const SC = [[0, 0.3, 6.8], [0, -0.45, 0]];
const FX = {
  env: {
    ice: { sp: { earth: { v: 'live', s: 1, tilt: 70 }, cam: SC } },
    melt: (ls) => ({ sky: 'day', ground: ls < 1 ? 'snow' : 0xaec8a0, trees: false, cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, pose: ls > 0.9 ? 'flail' : 'cold' }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, pose: ls > 1.1 ? 'flail' : 'cold' } }),
    rise: (ls) => SEA(lerp(-1, 2.2, smooth((ls - 0.3) / 3.6)), { ground: 'sand', trees: false, cam: [[1, 3.2, 9], [0, 1, -6]], hero: { pos: [-0.6, 1, 1.5], ry: 0.3, pose: ls > 2 ? 'flail' : 'stand' }, friend: { pos: [0.9, 1, 1.2], ry: -0.3, pose: ls > 2.3 ? 'up' : 'stand' } }),
    tall: (ls) => ({ sky: 'day', ground: 'grass', trees: false, sea: lerp(0, 70, smooth((ls - 0.3) / 3.6)), fog: [600, 3000], cam: [[-60, 150, 300], [8, 20, -60]], hero: { vis: false }, friend: { vis: false } }),
    float: { sky: 'day', ground: 0xdfe6ea, skyCol: 0xcfe8ef, trees: false, cam: [[0.5, 1.9, 4.2], [0.2, 1.4, -1]], hero: { pos: [-1.0, 1, -0.4], ry: 0.6, head: [0.4, 0.3, 0] }, friend: { pos: [1.5, 1, -0.6], ry: -0.6, head: [0.4, -0.3, 0] } },
    land: { sky: 'day', ground: 'snow', trees: false, cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, pose: 'cold' } },
    cities: (ls) => ({ sky: 'day', ground: 'road', trees: false, sea: lerp(-1, 22, smooth((ls - 0.3) / 3.6)), fog: [200, 800], cam: [[0, 20, 40], [0, 10, -50]], hero: { vis: false }, friend: { vis: false } }),
    berlin: (ls) => ({ sky: 'day', ground: 'road', trees: false, sea: lerp(-1, 70, smooth((ls - 0.3) / 3.8)), fog: [400, 1500], cam: [[0, 170, 220], [25, 80, -200]], hero: { vis: false }, friend: { vis: false } }),
    time: { sky: 'dusk', ground: 'snow', trees: false, cam: 'level', hero: { pos: [-0.6, 1, 0.3], ry: 0.5, pose: 'sit' }, friend: { pos: [1.4, 1, -0.2], ry: -0.5, pose: 'sit' } },
    salt: SEA(0.6, { ground: 'none', trees: false, cam: [[0.5, 2.2, 6], [0, 1, -6]], hero: { pos: [-0.4, 0.9, 0.5], ry: 0.4, pose: 'float' }, friend: { pos: [1.2, 0.9, -0.3], ry: -0.4, pose: 'float' } }),
    day: { sp: { earth: { v: 'live', s: 1, spin: 0.12 }, cam: SC } },
    bears: SEA(0.3, { ground: 'none', trees: false, cam: [[1.5, 2.2, 7], [0, 0.8, -3]], hero: { vis: false }, friend: { vis: false } }),
    end: SEA(0.35, { sky: 'night', skyK: 0.6, lamp: 12, ground: 'sand', beachZ: -2, cam: 'level', hero: { pos: [-0.6, 1, 0.8], ry: 0.5, pose: 'sit' }, friend: { pos: [1.2, 1, 0.5], ry: -0.5 } }),
  },
  field: {
    melt: (t, ls) => { glacier.visible = true; glacier.children.forEach((m, i) => m.scale.y = Math.max(0.05, 1 - smooth((ls - 0.9 - i * 0.12) / 2.2))); },
    rise: () => { house.visible = true; house.position.set(-5, 0, -3); house.scale.setScalar(0.7); },
    tall: () => { tower.visible = true; },
    float: (t, ls) => { table.visible = glass.visible = glassWater.visible = cube.visible = true; for (const o of [glass, glassWater]) o.position.set(0.2, 1.05, -0.8); cube.position.set(0.2, 1.05 + 0.78, -0.8); cube.scale.setScalar(Math.max(0.05, 1 - smooth(ls / 3.6))); cube.rotation.y = t; },
    land: () => { glacier.visible = true; glacier.children.forEach(m => m.scale.y = 1); },
    cities: () => { city.visible = true; },
    berlin: () => { city.visible = tvTower.visible = true; },
    time: () => { glacier.visible = true; glacier.children.forEach((m, i) => m.scale.y = 0.6 + 0.1 * (i % 3)); },
    bears: (t) => { bear.visible = bearFloe.visible = true; bearFloe.position.set(0, 0.3 + 0.05 * Math.sin(t * 2), -2); bear.position.set(-0.2, 0.55 + 0.05 * Math.sin(t * 2), -2); bear.rotation.y = 0.4; bearFloe.scale.set(0.6, 1, 0.7); },
    end: () => { house.visible = true; house.position.set(-4.5, 0, -1); house.scale.setScalar(0.6); },
  },
  space: {},
  bubbles: [
    ['f', 'uh oh', 'melt', 2.6, 4.0],
    ['h', 'my sandcastle', 'rise', 1.0, 2.6], ['f', 'my house', 'rise', 2.8, 4.3],
    ['h', 'it melted', 'float', 1.0, 2.6], ['f', 'same level', 'float', 2.8, 4.4],
    ['f', 'this one counts', 'land', 1.0, 2.7], ['h', 'cold feet', 'land', 2.9, 4.3],
    ['h', 'we can wait', 'time', 0.9, 2.5], ['f', 'not that long', 'time', 2.7, 4.3],
    ['f', 'tastes less salty', 'salt', 1.0, 2.7], ['h', 'gross', 'salt', 2.9, 4.3],
    ['h', 'sea view', 'end', 1.0, 2.6], ['f', 'in berlin', 'end', 2.9, 4.2],
  ],
  hud: {
    ice: (t, ls, a) => { txt('poles = the ice', W / 2, 430, 64, { weight: 900, color: '#9fd6ff', alpha: a }); },
    rise: (t, ls, a) => { txt('+' + Math.round(70 * smooth((ls - 0.3) / 3.6)) + ' m', W / 2, 440, 110, { weight: 900, color: '#9fd6ff', alpha: a }); },
    tall: (t, ls, a) => { txt('70 m', W / 2, 440, 110, { weight: 900, color: '#9fd6ff', alpha: a }); },
    land: (t, ls, a) => { txt('Antarctica + Greenland', W / 2, 440, 64, { weight: 900, color: '#ff6b6b', alpha: a }); },
    berlin: (t, ls, a) => { txt('TV tower: 368 m (survives)', W / 2, 440, 54, { weight: 900, color: '#ffd23f', alpha: a }); },
    time: (t, ls, a) => { txt('year ' + Math.round(5000 * smooth(ls / 3.5)), W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    salt: (t, ls, a) => { txt('35 g/L  →  ~34 g/L', W / 2, 440, 72, { weight: 900, color: '#9fd6ff', alpha: a }); },
    day: (t, ls, a) => { txt('24 h + a tiny bit', W / 2, 430, 64, { weight: 900, color: '#ffd23f', alpha: a }); },
    end: (t, ls, a) => { txt('Berlin Beach', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
  },
};
