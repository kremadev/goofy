/* =====================  Earth spins backwards  ===================== */
const sign = new THREE.Group(); props.add(sign);
{ sign.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8).translate(0, 1.2, 0), M(0x8a5a2b))); for (let i = 0; i < 2; i++) sign.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.06).translate(i ? -0.5 : 0.5, 2.1 - i * 0.5, 0), M(i ? 0xff6b6b : 0x80ed99))); sign.position.set(2.2, 0, -1.5); }
const dunes = new THREE.Group(); props.add(dunes);
{ const r = rng(2); for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(4 + r() * 4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1), M(0xd9b26f)); d.position.set(r() * 60 - 30, 0, -10 - r() * 40); dunes.add(d); } }
const palms = new THREE.Group(); props.add(palms);
{ const r = rng(5); for (let i = 0; i < 10; i++) { const p = new THREE.Group(); p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 4, 6).translate(0, 2, 0), M(0x8a5a2b))); p.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0).translate(0, 4.3, 0), M(0x3f8a43))); p.position.set(r() * 40 - 20, 0, -8 - r() * 30); palms.add(p); } }
const boat = new THREE.Group(); props.add(boat);
{ boat.add(new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 1.2).translate(0, 0.3, 0), M(0x8a5a2b))); boat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 6).translate(0, 2, 0), M(0x5a3a20))); const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })); sail.position.set(0.3, 2.1, 0); sail.rotation.y = Math.PI / 2; boat.add(sail); }
const toilet = makeToilet(); toilet.scale.setScalar(2); props.add(toilet);
const swirlS = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 40, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); sprops.add(swirlS);
const arrowS = (c) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.03, 6, 60, 2.2), new THREE.MeshBasicMaterial({ color: c }))); const h = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.25, 8), new THREE.MeshBasicMaterial({ color: c })); h.position.set(1.25 * Math.cos(2.2), 1.25 * Math.sin(2.2), 0); h.rotation.z = 2.2; g.add(h); g.rotation.x = Math.PI / 2 - 0.3; sprops.add(g); return g; };
const arrA = arrowS(0x80ed99), arrB = arrowS(0xff6b6b);
const current = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.03, 6, 40, 3), new THREE.MeshBasicMaterial({ color: 0xff6b6b })); sprops.add(current);
const SP = (spin, extra = {}) => ({ sp: { earth: { v: 'live', s: 1, spin }, cam: [[0, 0.3, 6.8], [0, -0.45, 0]], ...extra } });
const DUSK = (extra = {}) => ({ sky: 'dusk', sunDisk: true, cam: 'sky', ...extra });
const FX = {
  env: {
    normal: { sky: 'dusk', sunDisk: true, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
    flip: (ls) => SP(ls > 0.9 ? -0.6 : 0.6),
    sunrise: DUSK({ hero: { pose: 'flail' }, friend: { pose: 'cold' } }),
    day: SP(-0.25),
    sahara: { sky: 'day', ground: 0x9ab85e, trees: false, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
    europe: { sky: 'grey', ground: 'snow', trees: true, leaf: 0xdfe8ef, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } },
    deserts: { sky: 'day', ground: 'desert', trees: false, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } },
    winds: { sky: 'day', ground: 'none', sea: 0, trees: false, cam: [[2, 3, 9], [0, 1.2, -3]], hero: { pos: [-0.3, 1.6, -3], ry: 1.2, pose: 'flail' }, friend: { pos: [0.6, 1.6, -3.2], ry: 1.2, pose: 'cold' } },
    storms: SP(-0.25), currents: SP(-0.25),
    zones: { sky: 'dusk', sunDisk: true, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]], head: [0.2, 0.5, 0] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } },
    toilet: { sky: 'day', skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, cam: 'level', hero: { pos: [-0.6, 1, 0.3], ry: 0.4, head: [0.4, 0.3, 0] }, friend: { pos: [0.6, 1, -0.3], ry: 0.2, head: [0.4, 0, 0] } },
    end: DUSK({ hero: {}, friend: {} }),
  },
  field: {
    normal: () => { sign.visible = true; sign.children[1].material = M(0x80ed99); },
    sunrise: () => { sign.visible = true; },
    sahara: () => { palms.visible = dunes.visible = true; dunes.children.forEach(d => d.material = M(0xb8b060)); },
    deserts: () => { dunes.visible = true; dunes.children.forEach(d => d.material = M(0xd9b26f)); },
    winds: (t) => { boat.visible = true; boat.position.set(0, 0.1 + 0.1 * Math.sin(t * 2), -3); boat.rotation.set(0.1 * Math.sin(t * 1.3), 1.2, 0); boat.children[2].scale.x = -1; },
    toilet: () => { toilet.visible = true; toilet.position.set(1.5, 0, -1); toilet.rotation.y = -0.4; },
  },
  space: {
    flip: (t, ls) => { (ls > 0.9 ? arrB : arrA).visible = true; },
    day: () => { arrB.visible = true; },
    storms: (t) => { swirlS.visible = true; swirlS.position.set(-0.3, 0.3, 1.02); swirlS.rotation.z = t * 3; },
    currents: (t) => { current.visible = true; current.position.set(-0.6, 0.35, 0.8); current.rotation.set(0, 0, -t * 0.5); },
  },
  bubbles: [
    ['h', 'pretty sunset', 'normal', 0.8, 2.3], ['f', 'in the west', 'normal', 2.5, 4.1],
    ['h', 'wrong side!!', 'sunrise', 1.0, 2.6], ['f', 'my maps', 'sunrise', 2.8, 4.2],
    ['h', 'its green!', 'sahara', 1.0, 2.6], ['f', 'camels confused', 'sahara', 2.8, 4.3],
    ['h', 'brrrr', 'europe', 1.0, 2.5], ['f', 'thanks russia', 'europe', 2.7, 4.3],
    ['h', 'where did it rain', 'deserts', 1.0, 2.7], ['f', 'not here', 'deserts', 2.9, 4.4],
    ['h', 'wrong way!', 'winds', 1.0, 2.6],
    ['h', 'what time is it', 'zones', 2.4, 4.0],
    ['h', 'which way', 'toilet', 0.9, 2.4], ['f', 'any way', 'toilet', 2.6, 4.0],
    ['h', 'sunset in east', 'end', 1.0, 2.6], ['f', 'feels wrong', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('☀ rises: EAST', W / 2, 440, 84, { weight: 900, color: '#80ed99', alpha: a }); },
    sunrise: (t, ls, a) => { txt('☀ rises: WEST', W / 2, 440, 84, { weight: 900, color: '#ff6b6b', alpha: a }); },
    day: (t, ls, a) => { txt('-8 min per day', W / 2, 430, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    storms: (t, ls, a) => { txt('north: clockwise', W / 2, 430, 72, { weight: 900, color: '#ff6b6b', alpha: a }); },
    zones: (t, ls, a) => { txt('?? : ??', W / 2, 440, 110, { weight: 900, color: '#ffd23f', alpha: a * (0.6 + 0.4 * Math.sin(ls * 7)) }); },
  },
};
