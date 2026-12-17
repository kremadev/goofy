/* =====================  no surface tension  ===================== */
const pond = new THREE.Mesh(new THREE.CircleGeometry(3, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a86c8, roughness: 0.25 })); pond.position.set(0.8, 0.03, -2.4); props.add(pond);
const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.4).translate(0, 1.0, 0), M(0x8a5a2b)); table.position.set(0.3, 0, -0.9); props.add(table);
const drop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10), new THREE.MeshStandardMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.8, roughness: 0.1 })); props.add(drop);
const strider = new THREE.Group(); props.add(strider);
{ strider.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6).scale(2, 0.6, 0.8), M(0x333333))); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4), M(0x333333)); l.rotation.set(Math.PI / 2 - 0.2, 0, (i - 2.5) * 0.45); l.position.set((i % 3 - 1) * 0.15, -0.05, (i < 3 ? 1 : -1) * 0.3); strider.add(l); } }
const bubbles = Array.from({ length: 10 }, (_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2 + (i % 3) * 0.08, 16, 12), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.3 })); props.add(b); return b; });
const wand = new THREE.Group(); props.add(wand);
{ wand.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6).translate(0, -0.25, 0), M(0xe63946))); wand.add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 16), M(0xe63946))); }
const clip = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16).scale(1.8, 1, 1).rotateX(Math.PI / 2), M(0xaaaaaa)); props.add(clip);
const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.7, 20, 1, true).translate(0, 0.35, 0), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.3, side: THREE.DoubleSide })); props.add(glass);
const glassW = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.5, 20).translate(0, 0.25, 0), new THREE.MeshStandardMaterial({ color: 0x4ea8de, transparent: true, opacity: 0.6 })); props.add(glassW);
const towel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.5), M(0xff9f6b)); props.add(towel);
const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.6, roughness: 0.1 })); props.add(puddle);
const bigTree = new THREE.Group(); props.add(bigTree);
{ bigTree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 14, 8).translate(0, 7, 0), M(0x6b4a2b))); bigTree.add(new THREE.Mesh(new THREE.IcosahedronGeometry(4, 0).translate(0, 15, 0), M(0x3f8a43))); bigTree.position.set(3, 0, -8); }
const crops = new THREE.Group(); props.add(crops);
for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.6, 5).translate(0, 0.3, 0), M(0x52b788)); c.position.set(-5 + (i % 10) * 1.1, 0, -3 - Math.floor(i / 10) * 1.5); crops.add(c); }
const tub = new THREE.Mesh(new THREE.BoxGeometry(2, 0.6, 1).translate(0, 0.3, 0), M(0xf4f4f4)); props.add(tub);
const IN = (extra = {}) => ({ sky: 'day', skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, cam: [[0.6, 1.9, 4.3], [0.2, 1.2, -1]], ...extra });
const P = (extra = {}) => ({ sky: 'day', cam: 'level', ...extra });
const FX = {
  env: {
    normal: P({ hero: { pos: [-0.8, 1, 0.4], ry: 0.4, head: [0.3, 0.3, 0] }, friend: { pos: [-0.2, 1, -0.2], ry: 0.6, head: [0.3, 0.3, 0] } }),
    gone: P({ hero: { pos: [-0.8, 1, 0.4], ry: 0.4, pose: 'flail' }, friend: { pos: [-0.2, 1, -0.2], ry: 0.6, pose: 'flail' } }),
    drops: IN({ hero: { pos: [-1.0, 1, -0.4], ry: 0.6, head: [0.4, 0.3, 0] }, friend: { pos: [1.6, 1, -0.6], ry: -0.6, head: [0.4, -0.3, 0] } }),
    striders: P({ cam: [[1.2, 1.6, 3], [0.8, 0, -2.4]], hero: { vis: false }, friend: { vis: false } }),
    bubbles: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-1.4, 0, -0.1], [0, 0, 0.12]] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, head: [-0.2, 0, 0] } }),
    clip: IN({ hero: { pos: [-1.0, 1, -0.4], ry: 0.6, head: [0.4, 0.3, 0] }, friend: { pos: [1.6, 1, -0.6], ry: -0.6, head: [0.4, -0.3, 0] } }),
    towel: IN({ hero: { pos: [-1.0, 1, -0.4], ry: 0.6, head: [0.4, 0.3, 0] }, friend: { pos: [1.6, 1, -0.6], ry: -0.6, pose: 'cold' } }),
    lungs: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    ripples: P({ cam: [[1.2, 1.6, 3], [0.8, 0, -2.4]], hero: { vis: false }, friend: { vis: false } }),
    trees: P({ cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, head: [-0.5, 0.3, 0] }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, head: [-0.5, 0, 0] } }),
    soil: P({ ground: 0xa88a5a, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, head: [0.4, 0, 0] } }),
    farms: P({ ground: 0xa88a5a, cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, pose: 'cold' } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, cam: 'level', hero: { pos: [-0.6, 1, 0.4], ry: 0.4, pose: 'cold' }, friend: { pos: [1.2, 1, 0.2], ry: -0.4 } },
  },
  field: {
    normal: (t) => { pond.visible = strider.visible = true; strider.position.set(0.8 + Math.sin(t * 0.7), 0.08, -2.4 + Math.cos(t * 0.5) * 0.6); strider.rotation.y = t * 0.3; },
    gone: (t, ls) => { pond.visible = strider.visible = true; strider.position.set(0.8, ls > 0.9 ? Math.max(-0.4, 0.08 - (ls - 0.9) * 0.3) : 0.08, -2.4); },
    drops: (t, ls) => { table.visible = drop.visible = puddle.visible = true; const p = smooth((ls - 0.6) / 1.5); drop.position.set(0.2, 1.06 + 0.1 * (1 - p), -0.7); drop.scale.set(1 + p * 2, Math.max(0.05, 1 - p), 1 + p * 2); puddle.visible = false; },
    striders: (t, ls) => { pond.visible = strider.visible = true; strider.position.set(0.8, Math.max(-0.4, 0.08 - smooth((ls - 0.6) / 2) * 0.5), -2.4); strider.rotation.z = smooth((ls - 0.6) / 2) * 0.6; },
    bubbles: (t, ls) => { wand.visible = true; hero.head.getWorldPosition(tmp); wand.position.set(tmp.x + 0.15, tmp.y - 0.35, tmp.z + 0.5); bubbles.forEach((b, i) => { const p = (ls * 0.6 + i / 10) % 1; b.visible = p < 0.25; b.position.set(tmp.x + 0.3 + p * 3, tmp.y - 0.3 + p * 2, tmp.z + 0.4 - p); }); },
    clip: (t, ls) => { table.visible = glass.visible = glassW.visible = clip.visible = true; for (const o of [glass, glassW]) o.position.set(0.2, 1.05, -0.8); clip.position.set(0.2, ls < 1.2 ? 1.55 : Math.max(1.12, 1.55 - (ls - 1.2) * 0.4), -0.8); },
    towel: (t, ls) => { table.visible = towel.visible = puddle.visible = true; towel.position.set(0.0, 1.07, -0.7); puddle.position.set(0.6, 1.06, -0.7); puddle.scale.setScalar(1 + smooth(ls / 3) * 0.6); },
    ripples: (t, ls) => { pond.visible = true; },
    trees: () => { bigTree.visible = true; },
    soil: () => { crops.visible = true; crops.children.forEach(c => c.scale.y = 0.7); },
    farms: (t, ls) => { crops.visible = true; crops.children.forEach((c, i) => { c.scale.y = Math.max(0.15, 1 - smooth((ls - 0.3 - (i % 7) * 0.1) / 2.5) * 0.85); c.material = M(ls > 1.5 ? 0xb8a860 : 0x52b788); }); },
    end: () => { tub.visible = true; tub.position.set(1.8, 0, -1.6); },
  },
  space: {},
  bubbles: [
    ['h', 'he walks on water', 'normal', 0.8, 2.6], ['f', 'show off', 'normal', 2.8, 4.2],
    ['f', 'oh no buddy', 'gone', 2.6, 4.0],
    ['h', 'where is the drop', 'drops', 1.0, 2.6], ['f', 'its flat now', 'drops', 2.8, 4.2],
    ['h', 'no bubbles :(', 'bubbles', 1.5, 3.0], ['f', 'sad', 'bubbles', 3.1, 4.3],
    ['h', 'it sank', 'clip', 1.8, 3.2],
    ['h', 'towel??', 'towel', 1.0, 2.5], ['f', 'not soaking', 'towel', 2.7, 4.3],
    ['h', 'breathing is easy', 'lungs', 1.0, 2.7], ['f', 'one win', 'lungs', 2.9, 4.2],
    ['h', 'tree looks thirsty', 'trees', 1.0, 2.7],
    ['h', 'dry', 'soil', 0.9, 2.2],
    ['h', 'my salad', 'farms', 1.0, 2.6], ['f', 'nooo', 'farms', 2.8, 4.2],
    ['h', 'no bubbles', 'end', 1.0, 2.6], ['f', 'boring bath', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('skin: ON', W / 2, 440, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    gone: (t, ls, a) => { txt(ls > 0.9 ? 'skin: OFF' : 'skin: ON', W / 2, 440, 110, { weight: 900, color: ls > 0.9 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    ripples: (t, ls, a) => { txt('~ ~ ~  →  ___', W / 2, 440, 96, { weight: 900, color: '#9fd6ff', alpha: a }); },
    trees: (t, ls, a) => { txt('↑ water', W / 2, 440, 110, { weight: 900, color: '#9fd6ff', alpha: a * (0.4 + 0.6 * Math.abs(Math.sin(ls * 2))) }); },
  },
};
