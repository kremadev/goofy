/* =====================  air 10x thinner  ===================== */
const plane = new THREE.Group(); props.add(plane);
{ plane.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 12).rotateZ(Math.PI / 2), M(0xf2f2f2))); plane.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 7), M(0xdddddd))); plane.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1).translate(-2.8, 0.7, 0), M(0xe63946))); }
const bird = new THREE.Group(); props.add(bird);
{ bird.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8).scale(1.4, 1, 1).translate(0, 0.35, 0), M(0x555555))); bird.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6).translate(0.35, 0.6, 0), M(0x555555))); bird.add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 6).rotateZ(-Math.PI / 2).translate(0.53, 0.6, 0), M(0xffb703))); for (const z of [-0.08, 0.08]) bird.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 4).translate(0, 0.12, z), M(0xffb703))); bird.position.set(1.8, 0, -0.8); }
const bag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.15), M(0xffd23f)); props.add(bag);
const crumbs = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.01), M(0xe9c46a)); props.add(m); return m; });
const pot = new THREE.Group(); props.add(pot);
{ pot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 0.5, 16).translate(0, 1.1, 0), M(0x777777))); pot.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.8).translate(0, 0.42, 0), M(0xddddcc))); pot.position.set(1.2, 0, -0.8); }
const bubblesB = Array.from({ length: 8 }, () => { const s = glowSprite(0xffffff, 0.3); props.add(s); return s; });
const meteor = glowSprite(0xffb347, 2.5); props.add(meteor);
const tail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.6, fog: false })); props.add(tail);
const crater = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a2a1a })); props.add(crater);
const umbrella = new THREE.Group(); props.add(umbrella);
{ umbrella.add(new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.3, 10, 1, true).translate(0, 2.6, 0), new THREE.MeshStandardMaterial({ color: 0x4ea8de, side: THREE.DoubleSide }))); umbrella.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6).translate(0, 1.9, 0), M(0x333333))); }
const tanks = [hero, friend].map(p => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.7, 10), M(0x2a9d8f)); t.position.set(0, 1.2, -0.3); p.g.add(t); return t; });
const THIN = (extra = {}) => ({ sky: 'day', skyCol: 0x3a5a9a, cam: 'level', ...extra });
const FX = {
  env: {
    normal: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
    thin: (ls) => (ls < 0.9 ? { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } } : THIN({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } })),
    breathe: THIN({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'sit' } }),
    boil: THIN({ hero: { pos: [-0.6, 1, 0.2], ry: 0.6, head: [0.3, 0.3, 0] }, friend: { pos: [0.4, 1, -0.9], ry: 0.6, head: [0.3, 0.3, 0] } }),
    sky: { sky: 'dark', skyK: 0.35, lamp: 4, mw: 0.5, sunDisk: true, cam: 'sky', hero: {}, friend: {} },
    sound: THIN({ hero: { pos: [-1.6, 1, 0.2], ry: 0.6, pose: 'up' }, friend: { pos: [1.6, 1, -0.6], ry: -0.6, arms: [[-2.9, 0, -0.9], [-2.9, 0, 0.9]] } }),
    planes: THIN({ cam: [[0, 2, 10], [0, 8, -30]], hero: { vis: false }, friend: { vis: false } }),
    birds: THIN({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.4, 1, -0.6], ry: 0.2, head: [0.4, 0.4, 0] } }),
    wind: THIN({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    bag: THIN({ cam: [[0.4, 1.8, 3.8], [0, 1.4, -1]], hero: { pos: [-0.8, 1, -0.4], ry: 0.4, head: [0.3, 0.3, 0] }, friend: { pos: [1.2, 1, -0.8], ry: -0.4 } }),
    meteor: THIN({ cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, pose: 'cold' } }),
    pasta: THIN({ hero: { pos: [-0.6, 1, 0.2], ry: 0.6, head: [0.3, 0.3, 0] }, friend: { pos: [0.4, 1, -0.9], ry: 0.6, pose: 'cold' } }),
    end: { sky: 'night', skyK: 0.8, lamp: 12, mw: 0.6, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    breathe: () => {}, sky: () => { sunCore.scale.setScalar(0.8); },
    boil: (t) => { pot.visible = true; bubblesB.forEach((s, i) => { s.visible = true; const p = (t * 0.7 + i / 8) % 1; s.position.set(1.2 + Math.sin(i * 2) * 0.2, 1.4 + p * 0.9, -0.8); s.material.opacity = 1 - p; }); },
    planes: (t, ls) => { plane.visible = true; plane.position.set(lerp(-20, 20, ls / 4.4), 10, -30); },
    birds: (t) => { bird.visible = true; bird.position.set(1.8 - ((t * 0.4) % 1) * 0.5, Math.abs(Math.sin(t * 6)) * 0.05, -0.8); },
    wind: (t) => { umbrella.visible = true; umbrella.position.set(0.9, 0, -0.3); umbrella.rotation.z = 0.1 * Math.sin(t * 3); },
    bag: (t, ls) => { const s = 1 + 0.8 * smooth((ls - 0.2) / 0.9); const popped = ls > 1.1; bag.visible = !popped; bag.position.set(0.2, 1.55, -0.6); bag.scale.set(s, 1 + 0.3 * (s - 1), s * 2.5); crumbs.forEach((c, i) => { c.visible = popped; const f = ls - 1.1; c.position.set(0.2 + Math.cos(i) * f * 1.2, 1.55 + Math.sin(i * 1.7) * f - 2 * f * f, -0.6 + Math.sin(i) * f * 0.5); }); },
    meteor: (t, ls) => { const p = clamp((ls - 0.5) / 1.4); meteor.visible = tail.visible = p < 1; meteor.position.set(lerp(-25, 3, p), lerp(30, 0, p), -14); tail.position.copy(meteor.position).add(tmp.set(-1.5, 2, 0)); tail.lookAt(-25, 30, -14); crater.visible = p >= 1; crater.position.set(3, 0.03, -14); },
    pasta: () => { pot.visible = true; },
    end: () => { tanks.forEach(t => t.visible = true); },
  },
  space: {},
  bubbles: [
    ['h', 'deep breath', 'normal', 0.8, 2.3], ['f', 'ahhh', 'normal', 2.5, 4.1],
    ['h', 'i feel dizzy', 'breathe', 0.9, 2.5], ['f', 'zzz', 'breathe', 2.7, 4.2],
    ['h', 'it boils', 'boil', 0.9, 2.5], ['f', 'its lukewarm', 'boil', 2.7, 4.2],
    ['h', 'HELLO', 'sound', 0.8, 2.4], ['f', 'what?', 'sound', 2.6, 4.2],
    ['f', 'fly buddy', 'birds', 0.9, 2.5], ['h', 'he walks', 'birds', 2.7, 4.2],
    ['f', 'nice breeze', 'wind', 1.0, 2.6], ['h', 'it is a storm', 'wind', 2.8, 4.2],
    ['h', 'my crisps', 'bag', 2.0, 3.4],
    ['f', 'duck', 'meteor', 1.0, 2.2], ['h', 'too late', 'meteor', 2.6, 4.4],
    ['h', 'crunchy pasta', 'pasta', 0.9, 2.6], ['f', 'yum?', 'pasta', 2.8, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('101 kPa', W / 2, 440, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    thin: (t, ls, a) => { txt(Math.round(lerp(101, 10, smooth((ls - 0.9) / 0.5))) + ' kPa', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    breathe: (t, ls, a) => { txt('O₂: ' + Math.max(0, Math.round(10 - ls * 2.2)) + ' s', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    boil: (t, ls, a) => { txt('46 °C', W / 2, 440, 110, { weight: 900, color: '#ffd23f', alpha: a }); },
    sound: (t, ls, a) => { txt('volume: low', W / 2, 440, 96, { weight: 900, color: '#9fd6ff', alpha: a }); },
    planes: (t, ls, a) => { txt('250 km/h → ~800 km/h', W / 2, 440, 64, { weight: 900, color: '#ffd23f', alpha: a }); },
    wind: (t, ls, a) => { txt('feels like 32 km/h', W / 2, 440, 76, { weight: 900, color: '#80ed99', alpha: a }); },
  },
};
