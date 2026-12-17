/* =====================  no trees  ===================== */
const forest = new THREE.Group(); props.add(forest);
{ const r = rng(19); for (let i = 0; i < 70; i++) { const g = new THREE.Group(), h = 3 + r() * 4; g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 6).translate(0, h / 2, 0), M(0x6b4a2b))); g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.2, 0).translate(0, h + 1, 0), M(0x3f8a43))); g.position.set(r() * 50 - 25, 0, -5 - r() * 40); forest.add(g); } }
const stumps = new THREE.Group(); props.add(stumps);
forest.children.forEach(t => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.3, 8).translate(0, 0.15, 0), M(0x6b4a2b)); s.position.copy(t.position); stumps.add(s); });
const smog = Array.from({ length: 8 }, (_, i) => { const s = glowSprite(0x9a8a7a, 10); s.position.set(-20 + i * 6, 8 + (i % 3) * 2, -30); props.add(s); return s; });
const deer = new THREE.Group(); props.add(deer);
{ const c = M(0x9a6a3a); deer.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.4).translate(0, 1.0, 0), c)); deer.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3).translate(0.6, 1.5, 0), c)); for (const z of [-0.1, 0.1]) deer.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4).rotateZ(0.4).translate(0.7, 2.0, z), M(0x5a3a20))); for (const x of [-0.45, 0.45]) for (const z of [-0.12, 0.12]) deer.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1).translate(x, 0.38, z), c)); deer.position.set(1.8, 0, -1.8); deer.rotation.y = -0.6; }
const hill = new THREE.Mesh(new THREE.ConeGeometry(14, 10, 8).translate(0, 5, 0), M(0x8a6a45)); hill.position.set(-6, 0, -26); props.add(hill);
const mud = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), M(0x6b4f33)); props.add(m); return m; });
const city = new THREE.Group(); props.add(city);
{ const r = rng(5); for (let i = 0; i < 20; i++) { const h = 6 + r() * 20; const b = new THREE.Mesh(new THREE.BoxGeometry(5, h, 5).translate(0, h / 2, 0), M([0xc9b79c, 0xb8c4cc, 0xd8a48f][i % 3])); b.position.set(-30 + (i % 10) * 7, 0, -18 - Math.floor(i / 10) * 10); city.add(b); } }
const tp = new THREE.Group(); props.add(tp);
{ tp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.35, 16), M(0xffffff))); tp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 10), M(0xd9b26f))); }
const sprout = new THREE.Group(); props.add(sprout);
{ sprout.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 4).translate(0, 0.15, 0), M(0x3f8a43))); for (const s of [-1, 1]) sprout.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4).scale(1.5, 0.4, 1).translate(s * 0.1, 0.3, 0), M(0x52b788))); sprout.position.set(0.3, 0, 0.6); sprout.scale.setScalar(2); }
const banana = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 16, 2.2), M(0xffd23f)); props.add(banana);
const BARE = (extra = {}) => ({ sky: 'day', ground: 0x9a9a6a, trees: false, cam: 'level', ...extra });
const FX = {
  env: {
    normal: { sky: 'day', trees: true, cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4 }, friend: { pos: [0.9, 1, 1.7], ry: -0.4 } },
    gone: (ls) => ({ sky: 'day', trees: ls < 0.9, ground: ls < 0.9 ? 'grass' : 0x9a9a6a, cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, pose: ls > 0.9 ? 'flail' : 'stand' }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, pose: ls > 0.9 ? 'flail' : 'stand' } }),
    oxygen: BARE({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.3, 0, -0.1], [-2.3, 0, 0.1]] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    co2: BARE({ sky: 'grey', skyCol: 0xa89a8a, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    animals: BARE({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, head: [0, 0.4, 0] }, friend: { pos: [0.4, 1, -0.6], ry: 0.2 } }),
    rain: BARE({ ground: 'desert', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'sit' } }),
    slide: BARE({ cam: [[0, 4, 12], [-3, 4, -20]], hero: { pos: [1.5, 1, 4], ry: 0.4, pose: 'flail' }, friend: { pos: [3, 1, 3.6], ry: -0.4, pose: 'flail' } }),
    heat: BARE({ ground: 'road', sunDisk: true, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'sit' } }),
    wind: BARE({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    fruit: BARE({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    paper: BARE({ skyCol: 0xcfe8ef, ground: 0xdfe6ea, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } }),
    regrow: BARE({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, head: [0.4, 0.3, 0] }, friend: { pos: [1.2, 1, -0.3], ry: -0.4, head: [0.4, 0, 0] } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, ground: 0x6a6a4a, trees: false, cam: 'level', hero: { pos: [-0.6, 1, 0.6], ry: 0.4, pose: 'sit', head: [0.4, 0, 0] }, friend: { pos: [1.2, 1, 0.3], ry: -0.5, pose: 'sit', head: [0.4, 0, 0] } },
  },
  field: {
    normal: () => { forest.visible = true; },
    gone: (t, ls) => { forest.visible = ls < 0.9; stumps.visible = ls >= 0.9; },
    oxygen: () => { stumps.visible = true; }, co2: () => { stumps.visible = true; smog.forEach(s => s.visible = true); },
    animals: (t) => { stumps.visible = deer.visible = true; deer.position.x = 1.8 + Math.sin(t) * 0.3; },
    rain: () => { stumps.visible = true; },
    slide: (t, ls) => { hill.visible = true; mud.forEach((m, i) => { m.visible = true; const p = clamp((ls - 0.5 - i * 0.08) / 3); m.position.set(-6 + Math.sin(i * 3) * 4 + p * 6, Math.max(0.3, 8 - p * 9), -22 + p * 20); }); },
    heat: () => { city.visible = true; }, wind: () => { stumps.visible = true; },
    fruit: (t) => { stumps.visible = banana.visible = true; hero.head.getWorldPosition(tmp); banana.position.set(tmp.x - 0.35, tmp.y + 0.3, tmp.z + 0.2); banana.rotation.z = 0.5; },
    paper: (t) => { tp.visible = true; hero.head.getWorldPosition(tmp); tp.position.set(tmp.x - 0.35, tmp.y + 0.35, tmp.z + 0.2); tp.rotation.z = Math.sin(t * 3) * 0.2; },
    regrow: (t, ls) => { stumps.visible = sprout.visible = true; sprout.scale.setScalar(1 + smooth(ls / 3) * 2); },
    end: () => { sprout.visible = true; sprout.scale.setScalar(2.5); },
  },
  space: {},
  bubbles: [
    ['h', 'so green', 'normal', 0.8, 2.3], ['f', 'love trees', 'normal', 2.5, 4.1],
    ['f', 'where did they go', 'gone', 2.4, 4.0],
    ['h', 'can i breathe?', 'oxygen', 0.9, 2.6], ['f', 'yes, calm down', 'oxygen', 2.8, 4.4],
    ['h', 'air feels heavy', 'co2', 1.0, 2.6], ['f', 'thats CO2', 'co2', 2.8, 4.2],
    ['h', 'where will he live', 'animals', 1.0, 2.7], ['f', 'with us?', 'animals', 2.9, 4.3],
    ['h', 'its so dry', 'rain', 1.0, 2.6],
    ['h', 'MUD', 'slide', 1.0, 2.4], ['f', 'RUN', 'slide', 2.6, 4.2],
    ['h', 'so hot', 'heat', 1.0, 2.5], ['f', 'no shade', 'heat', 2.7, 4.2],
    ['h', 'hold on', 'wind', 1.0, 2.5],
    ['h', 'banana!', 'fruit', 0.8, 2.2], ['f', 'not a tree!', 'fruit', 2.4, 3.8],
    ['h', 'the last roll', 'paper', 0.9, 2.5], ['f', 'give it', 'paper', 2.7, 4.2],
    ['h', 'grow buddy', 'regrow', 1.0, 2.6], ['f', 'slowly', 'regrow', 2.8, 4.2],
    ['h', 'good night tree', 'end', 1.0, 2.6], ['f', 'grow fast', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('3,000,000,000,000', W / 2, 440, 84, { weight: 900, color: '#80ed99', alpha: a }); },
    gone: (t, ls, a) => { txt(ls > 0.9 ? '0' : '3,000,000,000,000', W / 2, 440, ls > 0.9 ? 130 : 84, { weight: 900, color: ls > 0.9 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    oxygen: (t, ls, a) => { txt('O₂: 21% (for now)', W / 2, 440, 76, { weight: 900, color: '#80ed99', alpha: a }); },
    co2: (t, ls, a) => { txt('CO₂ ↑', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    animals: (t, ls, a) => { txt('80%', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    heat: (t, ls, a) => { txt('+ several °C', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    paper: (t, ls, a) => { txt('1 roll = 1 gold bar', W / 2, 440, 76, { weight: 900, color: '#ffd23f', alpha: a }); },
    regrow: (t, ls, a) => { txt('year ' + Math.round(100 * smooth(ls / 3.5)), W / 2, 440, 110, { weight: 900, color: '#80ed99', alpha: a }); },
  },
};
