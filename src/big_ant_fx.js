/* =====================  1 m ant  ===================== */
function makeAnt(col = 0x3a1f14) {
  const g = new THREE.Group(), m = M(col), legs = [];
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10).scale(1.3, 1, 1).translate(-0.42, 0.42, 0), m));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8).scale(1.6, 1, 1).translate(0, 0.42, 0), m));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10).translate(0.32, 0.5, 0), m));
  for (const z of [-0.05, 0.05]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4).rotateZ(-0.6).translate(0.5, 0.72, z), m));
  for (let i = 0; i < 6; i++) { const side = i < 3 ? 1 : -1, x = -0.15 + (i % 3) * 0.15; const p = new THREE.Group(); p.position.set(x, 0.42, side * 0.05); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.5, 4).translate(0, -0.25, 0), m); leg.rotation.x = side * 0.8; p.add(leg); g.add(p); legs.push(p); }
  g.userData.legs = legs; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
const bigAnt = makeAnt(); bigAnt.scale.setScalar(1.6); props.add(bigAnt);
const tinyAnt = makeAnt(); tinyAnt.scale.setScalar(0.012); props.add(tinyAnt);
const crumb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.02), M(0xf4d58d)); props.add(crumb);
const lens = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 8, 24), M(0x333333)); props.add(lens);
const dfly = new THREE.Group(); props.add(dfly);
{ dfly.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.9, 8).rotateZ(Math.PI / 2), M(0x2a9d8f))); for (const x of [-0.08, 0.1]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.01, 0.7).translate(0, 0, s * 0.36), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.5 })); w.position.x = x; dfly.add(w); } dfly.scale.setScalar(1.0); }
const ferns = new THREE.Group(); props.add(ferns);
{ const r = rng(9); for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4 + r() * 3, 5).translate(0, 2.5, 0), M(0x2f6b2f)); f.position.set(r() * 16 - 8, 0, -4 - r() * 10); ferns.add(f); } }
const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.2).translate(0, 1.0, 0), M(0x8a5a2b)); props.add(table);
const barMass = (ctx2, a, f1, f2, l1, l2) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(140, 360, 800, 230, 28); ctx.fill(); ctx.fillStyle = '#ff6b6b'; ctx.fillRect(330, 395, 560 * f1, 60); ctx.fillStyle = '#80ed99'; ctx.fillRect(330, 495, 560 * f2, 60); ctx.restore(); txt(l1, 235, 425, 40, { weight: 900, alpha: a }); txt(l2, 235, 525, 40, { weight: 900, alpha: a }); };
function legsWalk(ant, t, k = 1) { ant.userData.legs.forEach((p, i) => p.rotation.z = k * 0.4 * Math.sin(t * 10 + i * 2)); }
const P = (extra = {}) => ({ sky: 'day', cam: [[0.9, 1.15, 4.6], [0.3, 0.6, -1.4]], ...extra });
const FX = {
  env: {
    ant: P({ cam: [[0.3, 0.6, 1.6], [0, 0.05, -0.6]], hero: { vis: false }, friend: { vis: false } }),
    grow: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4, pose: 'flail' }, friend: { pos: [1.5, 1, -0.6], ry: -0.4, pose: 'up' } }),
    mass: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4 }, friend: { pos: [1.5, 1, -0.6], ry: -0.4 } }),
    muscle: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4 }, friend: { pos: [1.5, 1, -0.6], ry: -0.4 } }),
    ratio: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4, head: [0.3, 0, 0] }, friend: { pos: [1.5, 1, -0.6], ry: -0.4 } }),
    lift: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4 }, friend: { pos: [1.5, 1, -0.6], ry: -0.4, pose: 'cold' } }),
    legs: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4, pose: 'cold' }, friend: { pos: [1.5, 1, -0.6], ry: -0.4 } }),
    breathe: P({ hero: { pos: [-1.0, 1, -0.4], ry: 0.4 }, friend: { pos: [1.5, 1, -0.6], ry: -0.4, pose: 'flail' } }),
    old: { sky: 'day', skyCol: 0xbfd8a8, ground: 0x4a6b2a, trees: false, fog: [20, 140], cam: 'level', hero: { pos: [-1.0, 1, -0.4], ry: 0.4, head: [-0.4, 0.3, 0] }, friend: { pos: [1.5, 1, -0.6], ry: -0.4, head: [-0.4, -0.3, 0], pose: 'cold' } },
    fall: (ls) => P({ cam: [[0.4, 1.3, 3.2], [0, 1.0, -1]], hero: { pos: [-0.7, 1, -0.2], ry: 0.5, arms: [[-1.4, 0, -0.3], [0, 0, 0.12]] }, friend: { pos: [1.4, 1, -0.6], ry: -0.4 } }),
    bigfall: P({ cam: [[0.9, 1.6, 6.5], [0.3, 1.2, -1.4]], hero: { pos: [-1.6, 1, 1.4], ry: 0.4, pose: 'cold' }, friend: { pos: [2.4, 1, 1.2], ry: -0.4, pose: 'flail' } }),
    you: (ls) => P({ hero: { pos: [lerp(-0.9, -4, smooth((ls - 0.6) / 2)), 1, lerp(0.6, 2, smooth((ls - 0.6) / 2))], ry: -1.2, pose: 'flail' }, friend: { pos: [lerp(1.6, 5, smooth((ls - 0.9) / 2)), 1, 0.3], ry: 1.6, pose: 'flail' } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    ant: (t, ls) => { tinyAnt.visible = crumb.visible = true; tinyAnt.scale.setScalar(0.08); tinyAnt.position.set(lerp(-0.6, 0.1, smooth(ls / 3)), 0, -0.6); legsWalk(tinyAnt, t); crumb.scale.setScalar(2.5); crumb.position.set(tinyAnt.position.x + 0.05, 0.08, -0.6); },
    grow: (t, ls) => { bigAnt.visible = true; bigAnt.scale.setScalar(lerp(0.02, 1.6, smooth((ls - 0.6) / 0.8))); bigAnt.position.set(0.4, 0, -1.4); bigAnt.rotation.y = -0.4; },
    mass: () => { bigAnt.visible = true; bigAnt.scale.setScalar(1.6); bigAnt.position.set(0.4, 0, -1.4); bigAnt.rotation.y = -0.4; },
    muscle: () => { bigAnt.visible = true; bigAnt.scale.setScalar(1.6); bigAnt.position.set(0.4, 0, -1.4); bigAnt.rotation.y = -0.4; },
    ratio: () => { bigAnt.visible = true; bigAnt.scale.setScalar(1.6); bigAnt.position.set(0.4, 0, -1.4); bigAnt.rotation.y = -0.4; },
    lift: (t) => { bigAnt.visible = true; bigAnt.scale.set(1.6, 1.6 * (0.85 + 0.03 * Math.sin(t * 6)), 1.6); bigAnt.position.set(0.4, 0, -1.4); bigAnt.rotation.y = -0.4; },
    legs: (t, ls) => { bigAnt.visible = true; bigAnt.scale.setScalar(1.6); const d = smooth((ls - 0.8) / 1.5); bigAnt.position.set(0.4, -0.45 * d, -1.4); bigAnt.rotation.set(0, -0.4, 0.1 * d); bigAnt.userData.legs.forEach((p, i) => p.rotation.z = d * (i % 2 ? 1.1 : -1.1)); },
    breathe: (t, ls) => { bigAnt.visible = true; bigAnt.scale.setScalar(1.6); bigAnt.position.set(0.4, -0.45, -1.4); bigAnt.rotation.set(0, -0.4, 0.1); bigAnt.children[0].scale.setScalar(1 + 0.06 * Math.sin(t * 7)); },
    old: (t) => { ferns.visible = dfly.visible = true; dfly.position.set(Math.sin(t * 0.8) * 1.5 + 0.3, 2.9 + 0.2 * Math.sin(t * 2), -1.5); dfly.rotation.y = Math.cos(t * 0.8) * 0.6; dfly.children.forEach((w, i) => { if (i) w.rotation.x = 0.4 * Math.sin(t * 40 + i); }); },
    fall: (t, ls) => { tinyAnt.visible = table.visible = true; table.position.set(0.3, 0, -0.9); tinyAnt.scale.setScalar(0.03); const f = Math.max(0, ls - 0.8); tinyAnt.position.set(0.1 + f * 0.05, Math.max(0, 1.9 - f * 0.55), -0.6); tinyAnt.rotation.z = f * 2; },
    bigfall: (t, ls) => { bigAnt.visible = true; bigAnt.scale.set(1.6, ls > 1.25 ? 0.35 : 1.6, ls > 1.25 ? 2.2 : 1.6); bigAnt.position.set(0.4, Math.max(0, 6 - 4.9 * Math.max(0, ls - 0.2) ** 2), -1.4); bigAnt.rotation.set(0, -0.4, 0); },
    you: (t) => { bigAnt.visible = true; bigAnt.scale.setScalar(1.6); bigAnt.position.set(0.4, -0.45, -1.4); bigAnt.rotation.set(0, -0.4, 0.1); },
    end: (t) => { tinyAnt.visible = true; tinyAnt.scale.setScalar(0.4); tinyAnt.position.set(0.5, 0, 1.4); legsWalk(tinyAnt, t); },
  },
  space: {},
  bubbles: [
    ['h', 'ANT!', 'grow', 2.4, 3.6], ['f', 'nope', 'grow', 2.8, 4.0],
    ['h', 'it is heavy', 'mass', 1.0, 2.6], ['f', '24 kg heavy', 'mass', 2.8, 4.2],
    ['f', 'only 40,000?', 'muscle', 1.0, 2.6], ['h', 'math is mean', 'muscle', 2.8, 4.3],
    ['h', 'so it is weak?', 'ratio', 1.0, 2.6], ['f', 'very weak', 'ratio', 2.8, 4.2],
    ['f', 'lift something', 'lift', 0.9, 2.5], ['h', 'it cant', 'lift', 2.7, 4.2],
    ['h', 'oh no its legs', 'legs', 1.5, 3.0], ['f', 'poor guy', 'legs', 3.1, 4.3],
    ['f', 'it is gasping', 'breathe', 1.0, 2.6], ['h', 'tubes too small', 'breathe', 2.8, 4.4],
    ['h', 'big dragonfly', 'old', 1.0, 2.6], ['f', 'nope nope', 'old', 2.8, 4.4],
    ['h', 'oops', 'fall', 0.6, 1.8], ['f', 'its fine', 'fall', 3.0, 4.3],
    ['h', 'RUN', 'you', 0.4, 1.8], ['f', 'RUN', 'you', 1.0, 2.4],
    ['h', 'tiny is good', 'end', 1.0, 2.6], ['f', 'very good', 'end', 2.9, 4.2],
  ],
  hud: {
    ant: (t, ls, a) => { txt('lifts 10-50x', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    grow: (t, ls, a) => { txt('x' + Math.round(lerp(1, 200, smooth((ls - 0.6) / 0.8))), W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    mass: (t, ls, a) => { txt('3 mg  →  ' + Math.round(24 * smooth((ls - 0.4) / 2)) + ' kg', W / 2, 440, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    muscle: (t, ls, a) => barMass(ctx, a, 1, 0.005 + 0.0 * ls, 'mass', 'muscle'),
    ratio: (t, ls, a) => barMass(ctx, a, 1, 0.005 * 1, 'mass', 'muscle'),
    breathe: (t, ls, a) => { txt('O₂ ...', W / 2, 440, 110, { weight: 900, color: '#9fd6ff', alpha: a * (0.5 + 0.5 * Math.sin(ls * 5)) }); },
    old: (t, ls, a) => { txt('~300 million years ago', W / 2, 440, 64, { weight: 900, color: '#ffd23f', alpha: a }); },
    fall: (t, ls, a) => { txt('top speed: ~6 km/h', W / 2, 440, 76, { weight: 900, color: '#80ed99', alpha: a }); },
  },
};
