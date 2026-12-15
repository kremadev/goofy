/* =====================  Earth twice as big  ===================== */
const earthSmall = new THREE.Mesh(earthGeo('live'), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })); sprops.add(earthSmall);
const spRocket = makeRocket(0xe63946, 0.22); sprops.add(spRocket);
const hoop = new THREE.Group(); props.add(hoop);
{ hoop.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.05, 8).translate(0, 1.52, 0), M(0x888888))); const bb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.08).translate(0, 3.3, 0.35), M(0xffffff)); hoop.add(bb); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.025, 6, 16).rotateX(Math.PI / 2).translate(0, 3.05, 0.65), M(0xff6b2c)); hoop.add(ring); hoop.position.set(2.2, 0, -2.2); }
const scaleProp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.9).translate(0, 0.06, 0), M(0xdddddd)); props.add(scaleProp);
const rkts = new THREE.Group(); props.add(rkts);
{ const a = makeRocket(0xe63946, 1.0); a.position.set(-3.2, 0, -4); rkts.add(a); const b = makeRocket(0x2a9d8f, 3.4); b.position.set(4.2, 0, -8); rkts.add(b); }
const mts = new THREE.Group(); props.add(mts);
{ const a = new THREE.Mesh(new THREE.ConeGeometry(7, 17.7, 6).translate(0, 8.85, 0), M(0x8a8f99)); a.position.set(-8, 0, -28); mts.add(a); const b = new THREE.Mesh(new THREE.ConeGeometry(7, 8.85, 6).translate(0, 4.4, 0), M(0xcfd6e0)); b.position.set(9, 0, -28); mts.add(b); const sn = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.5, 6).translate(0, 16, 0), M(0xffffff)); sn.position.set(-8, 0, -28); mts.add(sn); }
const bird = new THREE.Group(); props.add(bird);
{ bird.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6).scale(1.4, 1, 1), M(0x4a4a8a))); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.55).translate(0, 0, s * 0.3), M(0x6a6ab0)); w.userData.s = s; bird.add(w); } }
const bell = new THREE.Group(); props.add(bell);
{ bell.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6).rotateZ(Math.PI / 2), M(0x333333))); for (const x of [-0.6, 0.6]) bell.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 12).translate(x, 0, 0), M(0x222222))); }
const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 16, 8).scale(1, 0.12, 1), M(0x5aa04e)); props.add(hill);
const spaceEnv = (extra = {}) => ({ sp: { earth: { v: 'live', s: 2, pos: [1.6, 2.0, 0] }, sun: [2.8, [-6, 3, 6]], amb: [0x7f93c9, 0.5], cam: [[0, 0, 18], [0, 0, 0]] }, ...extra });
const HC = { talk: true };
const FX = {
  env: {
    intro: spaceEnv(), mass: spaceEnv(), area: spaceEnv(),
    gravity: { sky: 'day', cam: 'level', sunDisk: false, hero: { pos: [0, 0.62, 0], pose: 'flail', ry: 0.2 }, friend: { pos: [1.2, 0.55, -0.4], pose: 'flail', ry: -0.5 } },
    weight: { sky: 'day', cam: 'level', hero: { pos: [-0.2, 1.12, 0], ry: 0.2, pose: 'stand' }, friend: { pos: [1.5, 0.8, -0.4], ry: -0.4, pose: 'cold' } },
    jump: { sky: 'day', cam: 'level', trees: false, hero: { ry: 0.6, pose: 'up' }, friend: { ry: -0.4, head: [-0.3, 0.2, 0], pose: 'cold' } },
    horizon: { sky: 'day', cam: [[1.2, 2.4, 6.0], [0.3, 2.1, -20]], sunDisk: true, hero: { ry: 0.3, pose: 'stand', head: [-0.1, 0.3, 0], arms: [[-1.5, 0, 0.3], [0, 0, 0.1]] }, friend: { pose: 'stand' } },
    rocket: { sky: 'day', cam: 'wide', trees: false, hero: { pos: [-1.0, 1, 3], ry: 3.2, head: [-0.5, 0, 0] }, friend: { pos: [0.4, 1, 3], ry: 3.3, head: [-0.5, 0, 0] } },
    escape: { sp: { earth: { v: 'live', s: 1.6, pos: [0, 0.9, 0] }, sun: [2.8, [-6, 3, 6]], amb: [0x7f93c9, 0.5], cam: [[0, 0, 14], [0, 0, 0]] } },
    mount: { sky: 'day', cam: [[2.0, 2.6, 10], [0, 7, -28]], trees: false, ground: 'rock', hero: { pos: [-0.5, 1, 1], ry: 3.3, head: [-0.5, 0, 0] }, friend: { pos: [1.0, 1, 1], ry: 3.0, head: [-0.5, 0, 0] } },
    fly: { sky: 'day', cam: 'sky', hero: { ry: 0.9 }, friend: { ry: 0.5 } },
    gym: { sky: 'day', cam: 'level', trees: false, hero: { pose: 'up', ry: 0.2 }, friend: { pose: 'cold', ry: -0.5 } },
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'level', hero: { pose: 'sit', pos: [0, 0.55, 0], head: [0.3, 0.2, 0] }, friend: { pose: 'sit', pos: [1.3, 0.55, -0.2], head: [0.3, -0.2, 0] } },
  },
  field: {
    gravity: (t, ls) => { const a = smooth((ls - 0.9) / 0.4); hero.root.scale.set(1 + 0.2 * a, 1 - 0.25 * a, 1 + 0.2 * a); friend.root.scale.set(1 + 0.2 * a, 1 - 0.25 * a, 1 + 0.2 * a); },
    weight: (t, ls) => { scaleProp.visible = true; scaleProp.position.set(-0.2, 0, 0); hero.root.scale.set(1.12, 0.85, 1.12); friend.root.scale.set(1, 1, 1); },
    jump: (t, ls) => { hoop.visible = true; const ph = (t * 1.6) % 1, j = 0.25 * Math.sin(Math.PI * Math.min(1, ph / 0.55)) * (ph < 0.55 ? 1 : 0); hero.root.position.y = 1 + j; hero.root.scale.set(1, 1, 1); },
    horizon: () => { hero.root.scale.set(1, 1, 1); },
    rocket: () => { rkts.visible = true; },
    mount: () => { mts.visible = true; },
    fly: (t, ls) => { bird.visible = true; const p = ls * 0.6; bird.position.set(-1.5 + ls * 0.6, 5.6 - 4.0 * smooth(ls / 3.6), -3); bird.rotation.z = -0.5; bird.children.forEach(w => { if (w.userData.s) w.rotation.x = w.userData.s * 0.9 * Math.sin(t * 22); }); },
    gym: (t) => { bell.visible = true; bell.position.set(0, 2.1 + 0.12 * Math.sin(t * 4), 0.1); },
  },
  space: {
    intro: () => { earthSmall.visible = true; earthSmall.position.set(-2.1, 2.0, 0); earthSmall.scale.setScalar(1); earthSmall.rotation.y = 1.0; },
    mass: () => { earthSmall.visible = true; earthSmall.position.set(-2.1, 2.0, 0); earthSmall.scale.setScalar(1); },
    area: () => { earthSmall.visible = true; earthSmall.position.set(-2.1, 2.0, 0); earthSmall.scale.setScalar(1); },
    escape: (t, ls) => { spRocket.visible = true; const a = ls / 4.4, h = 3.3 + 0.85 * Math.sin(Math.PI * clamp(a)) ** 0.6; spRocket.position.set(0, h - 0.45 * clamp(a - 0.7) * 3, 0); spRocket.rotation.z = a > 0.6 ? Math.PI * clamp((a - 0.6) / 0.3) : 0; },
  },
  bubbles: [
    ['f', 'so heavy', 'gravity', 2.5, 4.0], ['h', 'my knees', 'gravity', 2.6, 4.1],
    ['h', 'i gained 70 kg', 'weight', 0.8, 2.5], ['f', 'its muscle', 'weight', 2.7, 4.2],
    ['h', 'trying my best', 'jump', 0.8, 2.6], ['f', 'ur a hobbit', 'jump', 2.8, 4.4],
    ['h', 'i see far', 'horizon', 1.0, 2.6], ['f', 'i see a tree', 'horizon', 2.8, 4.3],
    ['f', 'that rocket is huge', 'rocket', 0.5, 1.6], ['h', 'we need a bigger one', 'rocket', 2.9, 4.5],
    ['h', 'where is everest', 'mount', 1.0, 2.8], ['f', 'half of it', 'mount', 3.0, 4.3],
    ['f', 'ouch', 'fly', 2.6, 3.8], ['h', 'rip bird', 'fly', 3.0, 4.3],
    ['h', 'free gains', 'gym', 1.0, 2.6], ['f', 'i cant lift this', 'gym', 2.8, 4.3],
    ['h', 'so sleepy', 'end', 1.0, 2.6], ['f', 'zzz', 'end', 3.0, 4.3],
  ],
  hud: {
    intro: (t, ls, a) => { const p1 = toScreen(tmp.set(-2.1, 2.0, 0), camS), p2 = toScreen(tmp.set(1.6, 2.0, 0), camS); if (p1) txt('Earth', p1[0], p1[1] + 190, 44, { weight: 800, color: '#9fd6ff', alpha: a }); if (p2) txt('Big Earth', p2[0], p2[1] + 300, 44, { weight: 800, color: '#ffd23f', alpha: a }); },
    gravity: (t, ls, a) => { const g = smooth((ls - 1) / 0.6); txt('gravity', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: smooth(ls / 0.3) }); txt((9.8 * (1 + g)).toFixed(1) + ' m/s²', W / 2, 485, 100, { weight: 900, color: '#ff6b6b', alpha: smooth(ls / 0.3) }); },
    weight: (t, ls, a) => { const g = smooth((ls - 1.0) / 1.4), kg = Math.round(70 * (1 + g)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(300, 380, 480, 200, 28); ctx.fill(); ctx.restore(); txt(kg + ' kg', W / 2, 480, 130, { weight: 900, color: kg > 100 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    jump: (t, ls, a) => { txt('your jump', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: a }); txt('50 cm → 25 cm', W / 2, 485, 90, { weight: 900, color: '#ff6b6b', alpha: a }); },
    horizon: (t, ls, a) => { const g = smooth((ls - 0.8) / 2); txt('horizon', W / 2, 400, 44, { weight: 800, color: '#eee', alpha: a }); txt((4.7 + 1.9 * g).toFixed(1) + ' km', W / 2, 485, 100, { weight: 900, color: '#80ed99', alpha: a }); },
    mass: (t, ls, a) => { const p = toScreen(tmp.set(1.6, 2.0, 0), camS); if (!p) return; const g = smooth((ls - 0.6) / 1.2); ctx.save(); ctx.globalAlpha = a * g; for (let i = 0; i < 8; i++) { const x = p[0] + ((i & 1) - 0.5) * 120 + ((i & 4) ? 30 : 0), y = p[1] + (((i >> 1) & 1) - 0.5) * 120 + ((i & 4) ? -30 : 0); ctx.fillStyle = '#4ea8de'; ctx.beginPath(); ctx.arc(x, y, 52, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); } ctx.restore(); txt('= 8 old Earths', p[0], p[1] + 310, 44, { weight: 900, color: '#ffd23f', alpha: a * g }); },
    area: (t, ls, a) => { const p = toScreen(tmp.set(1.6, 2.0, 0), camS); if (p) txt('4x the land', p[0], p[1] + 300, 48, { weight: 900, color: '#80ed99', alpha: a }); const q = toScreen(tmp.set(-2.1, 2.0, 0), camS); if (q) txt('1x', q[0], q[1] + 190, 48, { weight: 900, color: '#9fd6ff', alpha: a }); },
    rocket: (t, ls, a) => { txt('~10x bigger rockets', W / 2, 405, 52, { weight: 900, color: '#ffd23f', alpha: a }); },
    escape: (t, ls, a) => { const g = smooth((ls - 0.4) / 1.2); txt('escape speed', W / 2, 395, 40, { weight: 800, color: '#eee', alpha: a }); txt((11.2 + 11.2 * g).toFixed(1) + ' km/s', W / 2, 475, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    mount: (t, ls, a) => { txt('Everest 8.8 km → ~4.4 km', W / 2, 410, 52, { weight: 900, color: '#ffd23f', alpha: a }); },
    gym: (t, ls, a) => { txt('gains: +∞', W / 2, 420, 90, { weight: 900, color: '#80ed99', alpha: a }); },
  },
};
for (const k of ['intro', 'mass', 'area']) FX.field[k] = FX.field[k] || (() => { });
// reset person scale on stages without their own handler
for (const d of DEFS) if (d[5] === 'field' && !FX.field[d[0]]) FX.field[d[0]] = () => { hero.root.scale.set(1, 1, 1); friend.root.scale.set(1, 1, 1); };
for (const k of ['rocket', 'mount', 'fly', 'gym']) { const f = FX.field[k]; FX.field[k] = (t, ls, e) => { hero.root.scale.set(1, 1, 1); friend.root.scale.set(1, 1, 1); f(t, ls, e); }; }
