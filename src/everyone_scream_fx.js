/* =====================  everyone screams  ===================== */
const crowd = new THREE.Group(); props.add(crowd);
{ const r = rng(21); const cols = [0xff6b2c, 0x4ea8de, 0x80ed99, 0xffd23f, 0xc77dff, 0xe63946]; for (let i = 0; i < 90; i++) { const p = new THREE.Group(); p.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.25).translate(0, 0.9, 0), M(cols[i % 6]))); p.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3).translate(0, 1.5, 0), M([0xf1c27d, 0x8d5524, 0xc68642][i % 3]))); p.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.2).translate(0, 0.25, 0), M(0x333333))); p.position.set(r() * 30 - 15, 0, -4 - r() * 30); p.rotation.y = r() * 0.8 - 0.4 + Math.PI * 0.0; crowd.add(p); } }
const rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); props.add(m); return m; });
function soundRings(t, x, y, z, speed = 1.2) { rings.forEach((m, i) => { const p = ((t * speed + i / rings.length) % 1); m.visible = true; m.position.set(x, y, z); m.scale.setScalar(0.3 + p * 6); m.material.opacity = 0.6 * (1 - p); }); }
const city = new THREE.Group(); props.add(city);
{ const r = rng(5); for (let i = 0; i < 30; i++) { const h = 8 + r() * 30; const b = new THREE.Mesh(new THREE.BoxGeometry(6, h, 6).translate(0, h / 2, 0), M([0xc9b79c, 0xb8c4cc, 0xd8a48f, 0x9aa5b1][i % 4])); b.position.set(-45 + (i % 10) * 10, 0, -25 - Math.floor(i / 10) * 14); city.add(b); } }
const dryers = new THREE.Group(); props.add(dryers);
{ for (let i = 0; i < 40; i++) { const d = new THREE.Group(); d.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 10).rotateZ(Math.PI / 2), M(0xd62d7a))); d.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.1).translate(-0.1, -0.2, 0), M(0xd62d7a))); d.position.set(-4 + (i % 8) * 1.1, 0.5 + Math.floor(i / 8) * 0.6, -3); dryers.add(d); } }
const kettle = new THREE.Group(); props.add(kettle);
{ kettle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.6, 20).translate(0, 0.8, 0), M(0xc0c0c0))); kettle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.9, 8).rotateZ(-0.8).translate(1.25, 1.3, 0), M(0xc0c0c0))); kettle.add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 6, 16, Math.PI).translate(0, 1.6, 0), M(0x333333))); kettle.position.set(2.0, 0, -2.5); }
const steam = Array.from({ length: 6 }, () => { const s = glowSprite(0xffffff, 0.8); props.add(s); return s; });
const dogs = Array.from({ length: 6 }, (_, i) => { const d = new THREE.Group(), c = M([0x8a5a2b, 0xdddddd, 0x222222][i % 3]); d.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.3).translate(0, 0.55, 0), c)); d.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.28).translate(0.5, 0.8, 0), c)); for (const x of [-0.3, 0.3]) for (const z of [-0.1, 0.1]) d.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.1).translate(x, 0.2, z), c)); d.position.set(-4 + i * 1.6, 0, -2.5 - (i % 2) * 1.5); d.rotation.y = -1.3 + (i % 2) * 0.4; props.add(d); return d; });
const seismo = new THREE.Group(); props.add(seismo);
{ seismo.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.9).translate(0, 0.4, 0), M(0x555555))); seismo.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.6).translate(0, 0.83, 0), M(0xffffff))); seismo.position.set(1.5, 0.6, -1.2); }
const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.4).translate(0, 0.55, 0), M(0x8a5a2b)); table.position.set(1.5, 0, -1.2); props.add(table);
const earthWave = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.0, 96), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); sprops.add(earthWave);
const P = (extra = {}) => ({ sky: 'day', cam: 'wide', ...extra });
const SC = [[0, 0.3, 6.8], [0, -0.45, 0]];
const FX = {
  env: {
    calm: P({ hero: { pos: [-0.6, 1, 2.2], ry: 0.4 }, friend: { pos: [0.9, 1, 1.9], ry: -0.4 } }),
    scream: P({ hero: { pos: [-0.6, 1, 2.2], ry: 0.4, pose: 'up' }, friend: { pos: [0.9, 1, 1.9], ry: -0.4, pose: 'up', talk: true } }),
    one: P({ cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [1.2, 1, -0.3], ry: -0.4, arms: [[-2.9, 0, -0.9], [-2.9, 0, 0.9]] } }),
    power: P({ cam: 'level', hero: { pos: [-0.8, 1, 0.6], ry: 0.4 }, friend: { pos: [1.4, 1, 0.3], ry: -0.4, head: [0.3, 0, 0] } }),
    city: P({ ground: 'road', trees: false, fog: [100, 500], cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    why: P({ cam: 'high', hero: { pos: [0, 1, 0], ry: 0.4, pose: 'up' }, friend: { pos: [1.2, 1, -0.4], ry: -0.4 } }),
    tea: P({ cam: 'level', hero: { pos: [-0.8, 1, 0.4], ry: 0.4 }, friend: { pos: [0.4, 1, 0.1], ry: 0.2, pose: 'sit' } }),
    far: { sp: { earth: { v: 'live', s: 1 }, cam: SC } },
    space: { sp: { earth: { v: 'live', s: 1 }, cam: SC } },
    dogs: P({ cam: 'level', hero: { pos: [-0.6, 1, 0.8], ry: 0.4, arms: [[-2.9, 0, -0.9], [-2.9, 0, 0.9]] }, friend: { pos: [1.2, 1, 0.5], ry: -0.4, pose: 'flail' } }),
    quake: P({ sky: 'day', skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, cam: 'level', hero: { pos: [-0.8, 1, 0.4], ry: 0.6, head: [0.4, 0.3, 0] }, friend: { pos: [-0.1, 1, -0.6], ry: 0.6, head: [0.4, 0.3, 0] } }),
    throat: P({ cam: 'level', hero: { pos: [-0.4, 1, 0.4], ry: 0.4, arms: [[-2.3, 0, -0.1], [-2.3, 0, 0.1]], head: [0.3, 0, 0] }, friend: { pos: [1.2, 1, 0], ry: -0.4, pose: 'cold' } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    calm: () => { crowd.visible = true; },
    scream: (t, ls) => { crowd.visible = true; crowd.children.forEach((p, i) => p.position.y = ls > 0.9 ? Math.abs(Math.sin(t * 9 + i)) * 0.15 : 0); if (ls > 0.9) soundRings(t, 0.2, 2.2, 1.8, 1.6); },
    one: (t) => { hero.head.getWorldPosition(tmp); soundRings(t, tmp.x, tmp.y, tmp.z, 1.3); },
    power: (t) => { dryers.visible = true; dryers.children.forEach((d, i) => d.rotation.z = 0.05 * Math.sin(t * 40 + i)); },
    city: (t) => { city.visible = true; soundRings(t, 0.2, 2.2, -0.2, 1.2); },
    why: (t) => { crowd.visible = true; crowd.children.forEach(p => p.position.y = 0); hero.head.getWorldPosition(tmp); soundRings(t, tmp.x, tmp.y, tmp.z, 0.8); rings.forEach(m => m.rotation.x = Math.PI / 2); },
    tea: (t) => { kettle.visible = true; steam.forEach((s, i) => { s.visible = true; const p = (t * 0.5 + i / 6) % 1; s.position.set(3.0 + p * 0.6, 2.0 + p * 1.6, -2.5); s.material.opacity = 1 - p; }); },
    dogs: (t) => { dogs.forEach((d, i) => { d.visible = true; d.position.y = Math.abs(Math.sin(t * 8 + i)) * 0.15; }); soundRings(t, 0, 1.0, -2.5, 2.2); },
    quake: (t) => { seismo.visible = table.visible = true; },
  },
  space: {
    far: (t, ls) => { earthWave.visible = true; const p = smooth(ls / 4); earthWave.position.set(0, 0, 1.01); earthWave.scale.setScalar(Math.max(0.02, Math.sin(p * Math.PI * 0.999))); earthWave.material.opacity = 0.8 * (1 - p * 0.7); },
  },
  bubbles: [
    ['h', 'so peaceful', 'calm', 0.8, 2.3], ['f', 'one two three', 'calm', 2.5, 4.1],
    ['f', 'AAAAAA', 'scream', 2.6, 4.0],
    ['f', 'my ears', 'one', 1.0, 2.6], ['h', 'AAAA', 'one', 2.8, 4.2],
    ['h', 'nice hair', 'power', 1.0, 2.6], ['f', 'very dry', 'power', 2.8, 4.2],
    ['f', 'is that all?', 'city', 1.0, 2.6], ['h', 'AAAA', 'city', 2.8, 4.2],
    ['h', 'i want tea', 'tea', 1.0, 2.6], ['f', 'scream louder', 'tea', 2.8, 4.4],
    ['h', 'good doggies', 'dogs', 2.6, 4.2],
    ['h', 'nothing?', 'quake', 1.0, 2.6], ['f', 'a tiny wiggle', 'quake', 2.8, 4.4],
    ['h', 'ow', 'throat', 0.8, 2.0], ['f', 'tea time', 'throat', 2.4, 4.0],
    ['h', 'so quiet', 'end', 1.0, 2.6], ['f', 'finally', 'end', 2.9, 4.2],
  ],
  hud: {
    calm: (t, ls, a) => { txt('8,000,000,000', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    scream: (t, ls, a) => { if (ls > 0.9) txt('A'.repeat(4 + Math.floor((ls - 0.9) * 4)).slice(0, 14), W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    power: (t, ls, a) => { txt('8 billion x ~4 mW', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
    city: (t, ls, a) => { txt('you + neighbours', W / 2, 440, 72, { weight: 900, color: '#80ed99', alpha: a }); },
    why: (t, ls, a) => { txt('2x distance = ¼ loudness', W / 2, 440, 60, { weight: 900, color: '#ffd23f', alpha: a }); },
    far: (t, ls, a) => { txt('hour ' + Math.round(16 * smooth(ls / 4)), W / 2, 430, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    space: (t, ls, a) => { txt('0 dB', W / 2, 430, 110, { weight: 900, color: '#9fd6ff', alpha: a }); },
    dogs: (t, ls, a) => { txt('WOOF WOOF', W / 2, 440, 110, { weight: 900, color: '#ffd23f', alpha: a * (0.6 + 0.4 * Math.sin(ls * 9)) }); },
    quake: (t, ls, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(140, 360, 800, 200, 28); ctx.fill(); ctx.strokeStyle = '#80ed99'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 0; x <= 720; x += 6) { const tt = x / 720 * 4.6, amp = tt > 1 && tt < 3 ? 6 : 2; ctx.lineTo(180 + x, 460 + amp * Math.sin(x * 0.6 + ls * 8)); } ctx.stroke(); ctx.restore(); },
  },
};
