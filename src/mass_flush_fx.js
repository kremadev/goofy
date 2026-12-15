/* =====================  everyone flushes  ===================== */
function makeFountain(n, seed) { const r = rng(seed), pos = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) s.push([r() * 6.28, 0.3 + r() * 1.2, 0.5 + r() * 0.9, r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfe6ff, size: 0.09, transparent: true, opacity: 0.9 })); m.frustumCulled = false; m.userData = { s, pos, g }; return m; }
function fountainUpdate(m, t, ox, oy, oz, power = 1) { const { s, pos, g } = m.userData; for (let i = 0; i < s.length; i++) { const [a, hs, v, ph] = s[i], p = ((t * 0.9 + ph) % 1) * 1.4, vy = 6 * v * power; pos.set([ox + Math.cos(a) * hs * p * 1.6, oy + vy * p - 4.9 * p * p, oz + Math.sin(a) * hs * p * 1.6], i * 3); } g.attributes.position.needsUpdate = true; }
const toilets = new THREE.Group(); props.add(toilets);
const tl1 = makeToilet(); tl1.position.set(1.5, 0, -1.0); tl1.rotation.y = -0.4; tl1.scale.setScalar(2); toilets.add(tl1);
const tlRow = new THREE.Group(); props.add(tlRow);
for (let i = 0; i < 18; i++) { const t = makeToilet(); t.position.set(-6 + (i % 6) * 2.4, 0, -4 - Math.floor(i / 6) * 3.2); t.scale.setScalar(1.2); tlRow.add(t); }
const fount = makeFountain(700, 5); props.add(fount);
const fount2 = makeFountain(500, 6); props.add(fount2);
const pools = new THREE.Group(); props.add(pools);
{ const pm = new THREE.MeshStandardMaterial({ color: 0x4ea8de, roughness: 0.3 }); for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) { const p = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 1.3), pm); p.position.set(-15 + i * 2.5, 0.1, -3 - j * 1.6); pools.add(p); } }
const bigCube = new THREE.Mesh(new THREE.BoxGeometry(363, 363, 363).translate(0, 181.5, 0), new THREE.MeshStandardMaterial({ color: 0x4ea8de, transparent: true, opacity: 0.85, roughness: 0.2 })); bigCube.position.set(150, 0, -820); props.add(bigCube);
const eiffel = new THREE.Mesh(new THREE.ConeGeometry(50, 330, 4).translate(0, 165, 0), M(0x5a4a3a)); eiffel.rotation.y = Math.PI / 4; eiffel.position.set(-170, 0, -820); props.add(eiffel);
const river = new THREE.Mesh(new THREE.PlaneGeometry(60, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a8fc7, roughness: 0.3 })); river.position.set(0, 0.05, -10); props.add(river);
const foamStrips = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.y = 0.08; props.add(m); return m; });
const manholes = new THREE.Group(); props.add(manholes);
for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 16), M(0x333333)); m.position.set(-4 + i * 2.2, 0.06, -3 - (i % 2) * 2); manholes.add(m); }
const tapProp = new THREE.Group(); props.add(tapProp);
{ tapProp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8).translate(0, 1.1, 0), M(0xcccccc))); tapProp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8).rotateX(Math.PI / 2).translate(0, 1.42, 0.2), M(0xcccccc))); tapProp.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.9).translate(0, 0.8, 0), M(0xf4f4f4))); tapProp.position.set(0.45, 0, -0.9); }
const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), new THREE.MeshBasicMaterial({ color: 0x9fd6ff })); props.add(drip);
const wrench = new THREE.Group(); props.add(wrench); wrench.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), M(0xaaaaaa))); wrench.add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 10).translate(0, 0.38, 0), M(0xaaaaaa)));
const bath = (extra = {}) => ({ sky: 'day', skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, cam: 'level', ...extra });
const street = (extra = {}) => ({ sky: 'day', ground: 'road', trees: false, cam: 'level', ...extra });
const FX = {
  env: {
    toilet: bath({ hero: { pos: [-0.8, 1, 0], ry: 0.5 }, friend: { pos: [0.4, 1, -0.3], ry: -0.2 } }),
    flush: bath({ hero: { pos: [-0.5, 1, 0.3], ry: 0.5, pose: 'flail' }, friend: { pos: [1.0, 1, 0], ry: -0.4, pose: 'flail' } }),
    litres: bath({ hero: { pose: 'cold', ry: 0.3 }, friend: { pose: 'stand' } }),
    pools: { sky: 'day', ground: 'grass', trees: false, cam: [[0, 9, 8], [0, 0, -9]], hero: { vis: false }, friend: { vis: false } },
    cube: { sky: 'day', fog: [3000, 6000], ground: 'grass', trees: false, cam: [[0, 60, 40], [0, 150, -820]], hero: { vis: false }, friend: { vis: false } },
    amazon: { sky: 'day', ground: 'grass', trees: true, cam: [[1.5, 3.2, 9], [0, 0.6, -10]], hero: { pos: [-1, 1, 3], ry: 3.1, head: [0, 0, 0] }, friend: { pos: [0.6, 1, 3.2], ry: 3.3, head: [0, 0, 0] } },
    pipes: street({ hero: { pos: [-0.5, 1, 0.3], ry: 0.5, pose: 'flail' }, friend: { pos: [1.0, 1, 0], ry: -0.4, pose: 'flail' } }),
    space: { sp: { earth: { v: 'live', s: 1 }, sun: [2.8, [-6, 3, 6]], amb: [0x7f93c9, 0.5], cam: [[0, 0.3, 6.8], [0, -0.45, 0]] } },
    myth: bath({ hero: { pos: [0.4, 1, 0.8], ry: 0.7, head: [0.4, 0.3, 0] }, friend: { pos: [1.9, 1, 0.5], ry: -0.7, head: [0.3, -0.3, 0] } }),
    tap: bath({ hero: { pos: [-0.6, 1, 0.3], ry: 0.5, pose: 'cold', head: [0.3, 0.4, 0] }, friend: { pos: [1.5, 1, 0.1], ry: -0.5 } }),
    fact: bath({ hero: { pos: [0, 1, 0], ry: 0.5 }, friend: { pos: [1.2, 1, -0.3], ry: -0.3 } }),
    plumber: street({ hero: { pos: [0, 1, 0.8], ry: 0.3, pose: 'cold' }, friend: { pos: [1.3, 1, 0.4], ry: -0.5, pose: 'up' } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, ground: 'grass', trees: true, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    toilet: () => { toilets.visible = true; },
    flush: (t, ls) => { tlRow.visible = true; fount.visible = true; fountainUpdate(fount, t, -1, 0.4, -5, smooth((ls - 0.9) / 0.4)); },
    litres: (t, ls) => { toilets.visible = true; fount.visible = true; fountainUpdate(fount, t, 2.4, 0.6, -0.6, 0.5); },
    pools: () => { pools.visible = true; },
    cube: () => { bigCube.visible = eiffel.visible = true; },
    amazon: (t, ls) => { river.visible = true; foamStrips.forEach((m, i) => { m.visible = true; m.position.x = (((t * 6 + i * 4.3) % 56) - 28); m.position.z = -7.5 - (i % 3) * 1.8; }); },
    pipes: (t, ls) => { manholes.visible = true; manholes.children.forEach((m, i) => { const a = smooth((ls - 0.4 - i * 0.25) / 0.3); m.position.y = 0.06 + 1.2 * a * (0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i))); }); fount.visible = fount2.visible = true; fountainUpdate(fount, t, -1.8, 0.2, -3, smooth((ls - 0.5) / 0.4)); fountainUpdate(fount2, t, 2.6, 0.2, -5, smooth((ls - 0.9) / 0.4)); },
    myth: () => { toilets.visible = true; },
    tap: (t, ls) => { tapProp.visible = true; const f = 1 - smooth(ls / 3.2); drip.visible = f > 0.05; drip.scale.set(f, 1, f); drip.position.set(0.45, 1.1 - 0.15 * (1 - f), -0.7); },
    fact: () => { toilets.visible = true; },
    plumber: (t) => { wrench.visible = true; wrench.position.set(1.9, 1.5 + 0.1 * Math.sin(t * 8), 0.4); wrench.rotation.z = 0.5 * Math.sin(t * 8); },
  },
  space: {},
  bubbles: [
    ['f', 'one two three', 'toilet', 0.8, 2.3], ['h', 'flush on three', 'toilet', 2.5, 4.1],
    ['h', 'did it work', 'flush', 2.5, 4.0],
    ['f', 'thats a lot of l', 'litres', 1.0, 2.8], ['h', 'what is a litre', 'litres', 3.0, 4.3],
    ['h', 'i like pools', 'pools', 1.0, 2.5],
    ['f', 'rivers are cool', 'amazon', 1.0, 2.8], ['h', 'we are just a drop', 'amazon', 3.0, 4.4],
    ['h', 'the street is leaking', 'pipes', 2.5, 4.3],
    ['f', 'but which way', 'myth', 0.9, 2.5], ['h', 'any way', 'myth', 2.7, 4.2],
    ['h', 'my shower', 'tap', 0.9, 2.4], ['f', 'its a sad drip', 'tap', 2.6, 4.2],
    ['f', 'one quarter??', 'fact', 1.0, 2.7], ['h', 'we flush a lot', 'fact', 2.9, 4.3],
    ['f', 'so many calls', 'plumber', 0.9, 2.7], ['h', 'we are rich', 'plumber', 2.9, 4.3],
    ['h', 'i washed my hands', 'end', 1.0, 2.8], ['f', 'good', 'end', 3.0, 4.2],
  ],
  hud: {
    flush: (t, ls, a) => { const g = smooth((ls - 0.9) / 1.2); txt('flushes', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: smooth(ls / 0.3) }); txt(Math.round(8e9 * g).toLocaleString('en-US'), W / 2, 480, 84, { weight: 900, color: '#ffd23f', alpha: smooth(ls / 0.3) }); },
    litres: (t, ls, a) => { txt('8,000,000,000 x 6 L', W / 2, 410, 56, { weight: 900, color: '#9fd6ff', alpha: a }); },
    pools: (t, ls, a) => { txt('each block ≈ 80 pools', W / 2, 410, 52, { weight: 900, color: '#9fd6ff', alpha: a }); },
    cube: (t, ls, a) => { const p = toScreen(tmp.set(-170, 340, -820), cam); if (p) txt('Eiffel 330 m', clamp(p[0], 200, 880), 410, 44, { weight: 800, color: '#eee', alpha: a }); },
    amazon: (t, ls, a) => { txt('209,000 m³ per second', W / 2, 410, 54, { weight: 900, color: '#9fd6ff', alpha: a }); },
    space: (t, ls, a) => { txt('0.0000000034 %', W / 2, 410, 84, { weight: 900, color: '#80ed99', alpha: a }); txt('of the oceans', W / 2, 480, 44, { weight: 800, color: '#eee', alpha: a }); },
    myth: (t, ls, a) => { txt('N: clockwise   S: counter?', W / 2, 410, 48, { weight: 800, color: '#eee', alpha: a }); txt('MYTH', W / 2, 500, 110, { weight: 900, color: '#ff6b6b', alpha: smooth((ls - 1.0) / 0.3) }); },
    tap: (t, ls, a) => { const g = smooth(ls / 3.2); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(140, 380, 800, 150, 28); ctx.fill(); ctx.fillStyle = '#4ea8de'; ctx.fillRect(190, 450, 700 * (1 - g), 50); ctx.restore(); txt('water pressure', W / 2, 412, 38, { weight: 800, alpha: a }); },
    fact: (t, ls, a) => { const g = smooth((ls - 0.5) / 1.6); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(240, 380, 600, 170, 28); ctx.fill(); ctx.fillStyle = '#4ea8de'; ctx.fillRect(280, 460, 520 * 0.24 * g * 4, 50); ctx.restore(); txt('home water: toilets', W / 2, 412, 38, { weight: 800, alpha: a }); },
    plumber: (t, ls, a) => { txt('calls: ' + Math.round(8e6 * smooth((ls - 0.3) / 2.5)).toLocaleString('en-US'), W / 2, 440, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
