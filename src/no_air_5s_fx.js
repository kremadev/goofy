/* =====================  no air for 5 s  ===================== */
const plane = new THREE.Group(); props.add(plane);
{ plane.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 12).rotateZ(Math.PI / 2), M(0xf2f2f2))); plane.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 7).translate(0, 0, 0), M(0xdddddd))); plane.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1).translate(-2.8, 0.7, 0), M(0xe63946))); plane.position.set(0, 14, -30); }
const birds = Array.from({ length: 5 }, (_, i) => { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.15).translate(-0.25, 0, 0), M(0x222222))); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.15).translate(0.25, 0, 0), M(0x222222))); props.add(b); return b; });
const fizz = (() => { const n = 600, r = rng(3), pos = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) s.push([r() * 20 - 10, r() * 14 - 16, r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 })); m.frustumCulled = false; m.userData = { s, pos, g }; props.add(m); return m; })();
function fizzUp(t) { const { s, pos, g } = fizz.userData; for (let i = 0; i < s.length; i++) { const [x, z, ph] = s[i], p = (t * 1.5 + ph) % 1; pos.set([x, 0.3 + p * 0.8, z], i * 3); } g.attributes.position.needsUpdate = true; }
const shock = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, fog: false })); props.add(shock);
const spitDrops = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), new THREE.MeshBasicMaterial({ color: 0xdff3ff })); props.add(m); return m; });
const VAC = (extra = {}) => ({ sky: 'dark', skyK: 0.85, lamp: 10, sunDisk: false, mw: 0.3, cam: 'level', ...extra });
const FX = {
  env: {
    normal: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
    gone: (ls) => (ls < 0.9 ? { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } } : VAC({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } })),
    silence: VAC({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, arms: [[-2.6, 0, -0.5], [-2.6, 0, 0.5]] } }),
    sky: VAC({ cam: 'sky', mw: 0.6, sunDisk: true }),
    ears: VAC({ hero: { pos: [-0.3, 1, 0.5], ry: 0.4, arms: [[-2.9, 0, -0.9], [-2.9, 0, 0.9]] }, friend: { pos: [1.1, 1, -0.3], ry: -0.4, arms: [[-2.9, 0, -0.9], [-2.9, 0, 0.9]] } }),
    lungs: VAC({ hero: { pos: [-0.3, 1, 0.5], ry: 0.4, pose: 'flail' }, friend: { pos: [1.1, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    spit: VAC({ cam: [[0.6, 2.1, 3.2], [-0.2, 1.9, 0]], hero: { pos: [-0.3, 0.2 + 0.8, 0], ry: 0.2, head: [0, 0, 0] }, friend: { pos: [1.6, 1, -0.8], ry: -0.4 } }),
    skin: VAC({ hero: { pos: [-0.3, 1, 0.5], ry: 0.4, pose: 'up' }, friend: { pos: [1.1, 1, -0.3], ry: -0.4 } }),
    planes: VAC({ cam: [[0, 3, 10], [0, 10, -30]], hero: { vis: false }, friend: { vis: false } }),
    ocean: VAC({ ground: 'none', sea: 0.3, trees: false, cam: [[0, 2.6, 8], [0, 0.6, -6]], hero: { vis: false }, friend: { vis: false } }),
    uv: VAC({ hero: { pos: [-0.3, 1, 0.5], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]], head: [-0.4, 0.3, 0] }, friend: { pos: [1.1, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    back: (ls) => (ls < 0.5 ? VAC({ hero: { pos: [-0.3, 1, 0.5], ry: 0.4 }, friend: { pos: [1.1, 1, -0.3], ry: -0.4 } }) : { sky: 'day', cam: 'level', hero: { pos: [-0.3, 1, 0.5], ry: 0.4, pose: 'flail' }, friend: { pos: [1.1, 1, -0.3], ry: -0.4, pose: 'flail' } }),
    end: { sky: 'dusk', cam: 'level', hero: { pos: [-0.6, 1, 0.3], ry: 0.5, pose: 'sit' }, friend: { pos: [1.4, 1, -0.2], ry: -0.5, pose: 'cold' } },
  },
  field: {
    normal: (t) => { birds.forEach((b, i) => { b.visible = true; b.position.set(-8 + ((t * 2 + i * 3) % 16), 6 + i * 0.4, -10); b.children.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * 0.5 * Math.sin(t * 12 + i)); }); },
    gone: (t, ls) => { birds.forEach((b, i) => { b.visible = true; const f = Math.max(0, ls - 0.9); b.position.set(-8 + ((st('gone') * 2 + i * 3) % 16) + f, 6 + i * 0.4 - 4.9 * f * f * 0.3, -10); }); },
    spit: (t, ls) => { hero.head.getWorldPosition(tmp); spitDrops.forEach((d, i) => { d.visible = true; const p = ((ls * 0.8 + i / 8) % 1); d.position.set(tmp.x + 0.15 + Math.sin(i * 2.4) * 0.15 * p, tmp.y - 0.05 + p * 0.5, tmp.z + 0.25 + Math.cos(i) * 0.1); d.scale.setScalar(1 + 2 * p); }); },
    planes: (t, ls) => { plane.visible = true; const f = Math.min(ls, 4.4); plane.position.set(-6 + f * 3, 16 - 0.5 * 9.81 * (f / 4.4 * 5) ** 2 * 0.06, -30); plane.rotation.z = -0.15 * f; },
    ocean: (t) => { fizz.visible = true; fizzUp(t); },
    back: (t, ls) => { if (ls < 0.5) return; shock.visible = true; const p = (ls - 0.5) * 6; shock.scale.setScalar(p); shock.position.set(0.4, 1.6, -0.5); shock.material.opacity = Math.max(0, 0.7 - (ls - 0.5) * 0.4); },
  },
  space: {},
  bubbles: [
    ['h', 'nice breeze', 'normal', 0.8, 2.3], ['f', 'love air', 'normal', 2.5, 4.1],
    ['h', '!!!', 'silence', 0.8, 2.3], ['f', '...', 'silence', 2.5, 4.1],
    ['h', 'my ears', 'ears', 1.0, 2.6], ['f', 'ow ow ow', 'ears', 2.8, 4.2],
    ['f', 'exhale!', 'lungs', 0.8, 2.3], ['h', 'hhhhhhh', 'lungs', 2.5, 4.1],
    ['h', 'my tongue tingles', 'spit', 1.0, 2.8],
    ['h', 'still in one piece', 'skin', 1.0, 2.7], ['f', 'nice', 'skin', 2.9, 4.2],
    ['f', 'sunscreen?', 'uv', 1.0, 2.5], ['h', '5 seconds bro', 'uv', 2.7, 4.2],
    ['h', 'that was loud', 'end', 1.0, 2.6], ['f', 'what?', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('10,300 kg / m²', W / 2, 440, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    gone: (t, ls, a) => { txt('0 kPa', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: smooth((ls - 0.9) / 0.2) }); },
    silence: (t, ls, a) => { txt('0 dB', W / 2, 440, 110, { weight: 900, color: '#9fd6ff', alpha: a }); },
    ears: (t, ls, a) => { txt('ear pressure: max', W / 2, 440, 64, { weight: 900, color: '#ff6b6b', alpha: a }); },
    spit: (t, ls, a) => { txt('boiling at 37 °C', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
    planes: (t, ls, a) => { txt('fall: ' + Math.round(122 * smooth(ls / 4.4)) + ' m', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    uv: (t, ls, a) => { txt('UV: lots', W / 2, 440, 96, { weight: 900, color: '#c77dff', alpha: a }); },
    back: (t, ls, a) => { if (ls > 0.5) txt('WHUMP', W / 2, 440, 130, { weight: 900, color: '#ffd23f', alpha: 1 - smooth((ls - 2.5) / 1) }); },
    end: (t, ls, a) => { txt('timer: 5.0 s', W / 2, 440, 84, { weight: 900, color: '#80ed99', alpha: a }); },
  },
};
