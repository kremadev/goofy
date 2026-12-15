/* =====================  oceans drained: stage config + props  ===================== */
const BED = -4, SHORE = -9;
const rr = rng(8);
const fishGroup = new THREE.Group(); props.add(fishGroup);
const fishList = [];
for (let i = 0; i < 26; i++) { const f = new THREE.Group(); f.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6).scale(1.6, 0.8, 0.5), M(i % 3 ? 0xff8a3d : 0x6fb3ff))); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 4), M(0xffd23f)); tl.rotation.z = Math.PI / 2; tl.position.x = -0.5; f.add(tl); f.position.set(rr() * 16 - 8, BED + 0.1, -12 - rr() * 36); fishGroup.add(f); fishList.push([f, rr() * 6, rr() * 3 + 5]); }
function makeBoat() {
  const b = new THREE.Group();
  b.add(new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 1.8), M(0x7a5230)));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4, 6).translate(0, 2.4, 0), M(0x5a3a20)); mast.rotation.z = 0.25; b.add(mast);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.2), new THREE.MeshStandardMaterial({ color: 0xe8e4d8, side: THREE.DoubleSide })); sail.position.set(0.6, 3.0, 0); b.add(sail);
  return b;
}
const wrecks = new THREE.Group(); props.add(wrecks);
[[6.5, BED + 0.3, -31, 0.3, 0.35], [-10, BED + 0.2, -44, -0.5, -0.25], [14, BED + 0.4, -52, 2.4, 0.4]].forEach(([x, y, z, ry, rz]) => { const b = makeBoat(); b.position.set(x, y, z); b.rotation.set(0, ry, rz); wrecks.add(b); });
{ const anchor = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 6, 12), M(0x333333)); anchor.position.set(-1.5, BED + 0.5, -26); wrecks.add(anchor); const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.2), M(0x3a2a20)); shoe.position.set(1.2, BED + 0.12, -21.5); wrecks.add(shoe); }
const hole = new THREE.Group(); props.add(hole);
{ const rim = new THREE.Mesh(new THREE.CircleGeometry(5.2, 40).rotateX(-Math.PI / 2), M(0x4a3b2a)); rim.position.y = BED + 0.02; hole.add(rim); const dk = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000 })); dk.position.y = BED + 0.04; hole.add(dk); hole.position.set(0, 0, -24); }
const umbrella = new THREE.Group(); props.add(umbrella);
{ umbrella.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6).translate(0, 1.2, 0), M(0xdddddd))); const top = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.6, 10).translate(0, 2.6, 0), M(0xe63946)); umbrella.add(top); umbrella.position.set(0.5, 0, -1.2); }
const dunes = new THREE.Group(); props.add(dunes);
{ const r = rng(44); for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + r() * 2.2, 0).scale(1.6, 0.55, 1.2), M(0xf2efe6)); d.position.set(r() * 40 - 20, 0.1, -6 - r() * 50); dunes.add(d); } }

const FX = {
  env: {
    beach: { sky: 'day', ground: 'sand', trees: false, beachZ: SHORE, bedY: BED, sea: 0.02, cam: [[1.6, 1.6, 6], [0.3, 1.0, -16]], sunDisk: true, hero: { ry: 0.5, head: [-0.1, 0.3, 0] }, friend: { ry: 0.2 } },
    drain: ls => ({ sky: 'day', ground: 'sand', trees: false, beachZ: SHORE, bedY: BED, sea: lerp(0.02, BED + 0.02, smooth((ls - 1.0) / 2.4)), cam: [[1.6, 2.6, 6], [0.3, 0.2, -16]], sunDisk: true, hero: { ry: 0.5, head: [-0.1, 0.3, 0] }, friend: { ry: 0.2 } }),
    floor: { sky: 'day', ground: 'sand', trees: false, beachZ: SHORE, bedY: BED, bedCol: 0x9a8a62, cam: [[1.8, BED + 2.2, -13], [0.2, BED + 1.4, -34]], sunDisk: true, hero: { pos: [0, BED + 1, -19], ry: 3.4, head: [-0.1, 0, 0] }, friend: { pos: [1.5, BED + 1, -20], ry: 2.9 } },
    volume: { sky: 'day', ground: 'sand', trees: false, beachZ: SHORE, bedY: BED, bedCol: 0x9a8a62, cam: [[1.8, BED + 2.4, -13], [0.2, BED + 1.2, -34]], hero: { pos: [-0.3, BED + 1, -19], ry: 3.3, pose: 'float' }, friend: { pos: [1.7, BED + 1, -20], ry: 3.0, pose: 'float' } },
    space: { sp: { earth: { v: 'dry', s: 1 }, sun: [2.8, [-6, 3, 6]], amb: [0x7f93c9, 0.5] } },
    trench: { sky: 'day', ground: 'sand', trees: false, beachZ: SHORE, bedY: BED, bedCol: 0x9a8a62, cam: [[2.2, BED + 4.5, -10.5], [0, BED - 0.3, -23]], hero: { pos: [-1.7, BED + 1, -17], ry: 3.5, head: [0.4, 0, 0] }, friend: { pos: [1.9, BED + 1, -17.2], ry: 2.9, head: [0.4, 0, 0] } },
    heat: { sky: 'day', skyCol: 0xf0c27a, ground: 'desert', trees: false, cam: 'sky', hero: { pose: 'stand' } },
    rain: { sky: 'grey', skyCol: 0xc9a875, ground: 'desert', trees: false, cam: 'level' },
    salt: { sky: 'day', ground: 'salt', trees: false, cam: 'level', hero: { ry: 0.5 }, friend: { ry: -0.3 } },
    air: { sky: 'dusk', ground: 'desert', trees: false, cam: 'level', hero: { pose: 'flail' }, friend: { pose: 'stand', head: [0.3, 0, 0] } },
    refill: ls => ({ sp: { earth: { v: ls > 3.7 ? 'live' : 'dry', s: 1 }, sun: [2.8, [-6, 3, 6]], amb: [0x7f93c9, 0.5] } }),
    bright: { sky: 'day', ground: 'sand', trees: false, sunDisk: true, cam: 'level', hero: { pos: [-0.3, 0.55, 0], pose: 'sit', ry: 0.4, head: [-0.1, 0.2, 0] }, friend: { pos: [1.6, 0.55, -0.2], pose: 'sit', ry: -0.5 } },
    end: { sky: 'night', skyK: 0.8, lamp: 12, ground: 'sand', trees: false, moon: true, mw: 0.5, cam: 'sky', hero: { head: [-0.45, 0.3, 0] } },
  },
  field: {
    drain: (t, ls) => { fishGroup.visible = true; fishList.forEach(([f, ph, sp]) => { f.rotation.z = 0.6 * Math.sin(t * sp + ph); f.position.y = BED + 0.15 + 0.15 * Math.abs(Math.sin(t * sp * 0.7 + ph)); }); },
    floor: t => { fishGroup.visible = wrecks.visible = true; fishList.forEach(([f, ph, sp]) => { f.rotation.z = 0.6 * Math.sin(t * sp + ph); f.position.y = BED + 0.15 + 0.15 * Math.abs(Math.sin(t * sp * 0.7 + ph)); }); },
    volume: () => { wrecks.visible = true; },
    trench: () => { hole.visible = true; },
    salt: () => { dunes.visible = true; },
    bright: () => { umbrella.visible = true; },
    end: () => { fishGroup.visible = true; fishList.forEach(([f]) => { f.rotation.z = 0; }); },
  },
  space: {},
  bubbles: [
    ['f', 'nice water today', 'beach', 0.8, 2.3], ['h', 'it is just water', 'beach', 2.5, 4.1],
    ['h', 'where is it going', 'drain', 2.6, 4.1],
    ['f', 'found a ship', 'floor', 0.9, 2.4], ['h', 'found a shoe', 'floor', 2.6, 4.2],
    ['h', 'dont fall in', 'trench', 0.4, 1.5], ['f', 'it never ends', 'trench', 3.0, 4.5],
    ['h', 'so hot', 'heat', 1.0, 2.5], ['f', 'now so cold', 'heat', 2.7, 4.2],
    ['f', 'where is the rain', 'rain', 1.0, 2.8], ['h', 'dust only', 'rain', 3.0, 4.3],
    ['h', 'free seasoning', 'salt', 1.0, 2.7], ['f', 'too salty', 'salt', 2.9, 4.3],
    ['f', 'cant breathe good', 'air', 1.2, 3.0],
    ['h', 'biggest beach ever', 'bright', 0.8, 2.6], ['f', 'no water tho', 'bright', 2.8, 4.3],
    ['h', 'i miss the waves', 'end', 1.0, 2.8], ['f', 'me too', 'end', 3.0, 4.3],
  ],
  hud: {
    drain: (t, ls, a) => { const d = clamp((ls - 1.0) / 2.4); txt('sea level', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: smooth(ls / 0.3) }); txt('-' + (3.7 * smooth(d)).toFixed(1) + ' km', W / 2, 480, 100, { weight: 900, color: '#ff6b6b', alpha: smooth(ls / 0.3) }); },
    trench: (t, ls, a) => {
      const g = smooth((ls - 0.6) / 1.4), base = 700, k = 28; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(240, 360, 600, 380, 28); ctx.fill();
      ctx.fillStyle = '#bfc6d6'; ctx.fillRect(330, base - 8.85 * k * g, 140, 8.85 * k * g); ctx.fillStyle = '#ff6b6b'; ctx.fillRect(610, base - 10.93 * k * g, 140, 10.93 * k * g); ctx.restore();
      txt('Everest', 400, base + 34, 36, { weight: 800, alpha: a }); txt('Challenger Deep', 680, base + 34, 30, { weight: 800, color: '#ff6b6b', alpha: a });
    },
    heat: (t, ls, a) => { const g = smooth((ls - 0.6) / 1.2); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(190, 380, 700, 230, 28); ctx.fill(); ctx.fillStyle = '#4ea8de'; ctx.fillRect(250, 540 - 40, 160, 40); ctx.fillStyle = '#ff6b6b'; ctx.fillRect(590, 540 - 40 - 110 * g, 160, 40 + 110 * g); ctx.restore(); txt('temperature swing', W / 2, 412, 38, { weight: 800, alpha: a }); txt('with oceans', 330, 575, 32, { weight: 800, alpha: a }); txt('without', 670, 575, 32, { weight: 800, color: '#ff6b6b', alpha: a }); },
    salt: (t, ls, a) => { txt('salt layer', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: a }); txt(Math.round(152 * smooth((ls - 0.5) / 2.6)) + ' m', W / 2, 490, 100, { weight: 900, color: '#ffd23f', alpha: a }); },
    air: (t, ls, a) => { const g = smooth((ls - 0.6) / 2.4); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(140, 400, 800, 150, 28); ctx.fill(); ctx.fillStyle = '#80ed99'; ctx.fillRect(190, 470, 700 * lerp(1, 0.5, g), 50); ctx.restore(); txt('oxygen (rough idea)', W / 2, 432, 36, { weight: 800, alpha: a }); },
    refill: (t, ls, a) => { const y = Math.round(202000 * smooth((ls - 0.5) / 3.2)); txt('Amazon: 209,000 m³ every second', W / 2, 405, 40, { weight: 800, color: '#9fd6ff', alpha: a }); txt('year ' + y.toLocaleString('en-US'), W / 2, 490, 90, { weight: 900, color: '#ffd23f', alpha: a }); },
    volume: (t, ls, a) => { txt('≈ a cube 1,100 km wide', W / 2, 410, 52, { weight: 900, color: '#9fd6ff', alpha: a }); },
  },
};
