/* =====================  a day on Mars  ===================== */
function addHelmet(p) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 })); p.head.add(h); const bp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.28), M(0xdddddd)); bp.position.set(0, 1.15, -0.34); p.g.add(bp); return [h, bp]; }
const helmets = [...addHelmet(hero), ...addHelmet(friend)];
const rocks = new THREE.Group(); props.add(rocks);
{ const r = rng(8); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + r() * 0.7, 0), M(0x8a3f2a)); m.position.set(r() * 60 - 30, 0.1, -3 - r() * 50); m.rotation.set(r() * 3, r() * 3, 0); rocks.add(m); } }
const rover = new THREE.Group(); props.add(rover);
{ rover.add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.6, 1.4).translate(0, 0.9, 0), M(0xdddddd))); for (const x of [-0.8, 0, 0.8]) for (const z of [-0.8, 0.8]) rover.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12).rotateX(Math.PI / 2).translate(x, 0.3, z), M(0x333333))); rover.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6).translate(0.7, 1.7, 0), M(0x999999))); rover.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.25).translate(0.7, 2.2, 0), M(0x333333))); rover.position.set(4, 0, -6); rover.rotation.y = -0.5; }
const dust = (() => { const n = 1200, r = rng(4), pos = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) s.push([r() * 30 - 15, r() * 8, r() * 20 - 18, 0.5 + r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xc9774f, size: 0.18, transparent: true, opacity: 0.8 })); m.frustumCulled = false; m.userData = { s, pos, g }; props.add(m); return m; })();
function dustUp(t) { const { s, pos, g } = dust.userData; for (let i = 0; i < s.length; i++) { const [x, y, z, sp] = s[i]; pos.set([((x + t * 9 * sp) % 30 + 30) % 30 - 15, y + Math.sin(t * 2 + i) * 0.3, z], i * 3); } g.attributes.position.needsUpdate = true; }
const thermo = new THREE.Group(); props.add(thermo);
{ thermo.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8).translate(0, 0.8, 0), M(0xffffff))); thermo.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), M(0xe63946))); thermo.position.set(2.2, 0.3, -1); }
const MARS = (extra = {}) => ({ sky: 'day', skyCol: 0xd8a27a, ground: 0xb5553a, trees: false, fog: [40, 400], cam: 'level', ...extra });
const SPACECAM = [[0, 0.3, 9], [0, 0, 0]];
const FX = {
  env: {
    land: MARS({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    jump: (ls) => MARS({ cam: 'wide', hero: { pos: [-0.6, 1 + Math.max(0, Math.sin(clamp((ls - 0.8) / 2.6) * Math.PI)) * 2.6, 0.2], ry: 0.4, pose: ls > 0.8 ? 'up' : 'stand' }, friend: { pos: [1.4, 1, -0.3], ry: -0.4, pose: 'flail' } }),
    air: MARS({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    nosuit: MARS({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    cold: MARS({ skyCol: 0x9a7a6a, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    noon: MARS({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    sun: MARS({ cam: 'sky', sunDisk: true }),
    sunset: { sky: 'day', skyCol: 0x4a5a78, ground: 0x7a3a2a, trees: false, fog: [40, 400], sunDisk: true, cam: 'sky' },
    sol: MARS({ sky: 'night', skyK: 0.6, lamp: 12, ground: 0x6a3020, mw: 0.5, hero: { pos: [-0.6, 1, 0.3], ry: 0.5, pose: 'sit' }, friend: { pos: [1.4, 1, -0.2], ry: -0.5, pose: 'sit' } }),
    dust: MARS({ sky: 'grey', skyCol: 0xa0603e, ground: 0x8a4a30, fog: [6, 60], hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    rad: MARS({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]] } }),
    text: { sp: { earth: { v: 'live', s: 0.45, pos: [-1.2, 1.4, 0] }, moon: { pos: [1.0, -0.1, 0], s: 0.38 }, cam: SPACECAM } },
    end: MARS({ sky: 'dusk', ground: 0x8a4a30, hero: { pos: [-0.6, 1, 0.3], ry: 0.5, pose: 'sit' }, friend: { pos: [1.4, 1, -0.2], ry: -0.5, pose: 'cold' } }),
  },
  field: {
    land: () => { rocks.visible = rover.visible = true; },
    jump: () => { rocks.visible = true; },
    air: () => { rocks.visible = rover.visible = true; },
    nosuit: () => { rocks.visible = true; },
    cold: () => { rocks.visible = thermo.visible = true; thermo.children[0].scale.y = 0.15; },
    noon: () => { rocks.visible = thermo.visible = true; thermo.children[0].scale.y = 0.7; },
    sun: () => { rocks.visible = true; sunCore.scale.setScalar(0.66); sunDisk.scale.setScalar(90 * 0.66); },
    sunset: () => { rocks.visible = true; sunCore.scale.setScalar(0.66); sunDisk.scale.setScalar(90 * 0.66); sunDisk.material.color.set(0x9fd6ff); },
    sol: () => { rocks.visible = true; },
    dust: (t) => { rocks.visible = dust.visible = true; dustUp(t); },
    rad: () => { rocks.visible = rover.visible = true; },
    end: () => { rocks.visible = rover.visible = true; },
  },
  space: { text: (t, ls) => { moonS.material.color?.set?.(0xff8a5a); } },
  bubbles: [
    ['h', 'i feel light', 'land', 0.8, 2.3], ['f', 'you look light', 'land', 2.5, 4.1],
    ['f', 'show off', 'jump', 2.9, 4.1],
    ['h', 'smells like nothing', 'air', 1.0, 2.7], ['f', 'its CO2', 'air', 2.9, 4.2],
    ['f', 'KEEP IT ON', 'nosuit', 0.8, 2.6], ['h', 'ok ok', 'nosuit', 2.8, 4.2],
    ['h', 'brrrrr', 'cold', 0.9, 2.4], ['f', 'warm on average', 'cold', 2.6, 4.2],
    ['h', 'beach day', 'noon', 0.9, 2.4], ['f', 'for 2 hours', 'noon', 2.6, 4.2],
    ['f', 'it shrank', 'sun', 1.0, 2.6],
    ['h', 'it is blue??', 'sunset', 1.0, 2.6],
    ['h', 'extra 39 min', 'sol', 0.9, 2.5], ['f', 'nap time', 'sol', 2.7, 4.2],
    ['h', 'i cant see', 'dust', 2.7, 4.2],
    ['h', 'i feel spicy', 'rad', 1.0, 2.6], ['f', 'thats radiation', 'rad', 2.8, 4.4],
    ['h', '2 years??', 'end', 1.0, 2.6], ['f', 'bring snacks', 'end', 2.9, 4.2],
  ],
  hud: {
    land: (t, ls, a) => { txt('70 kg  →  feels like 27 kg', W / 2, 440, 56, { weight: 900, color: '#ffd23f', alpha: a }); },
    air: (t, ls, a) => { txt('~600 Pa', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    cold: (t, ls, a) => { txt('−63 °C', W / 2, 440, 96, { weight: 900, color: '#9fd6ff', alpha: a }); },
    noon: (t, ls, a) => { txt('+20 °C', W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    sol: (t, ls, a) => { txt(`${String(Math.floor(lerp(0, 24.65, smooth(ls / 3.5)))).padStart(2, '0')}:${String(Math.floor((lerp(0, 24.65, smooth(ls / 3.5)) % 1) * 60)).padStart(2, '0')}`, W / 2, 440, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    rad: (t, ls, a) => { txt('☢ ~0.2 mSv / day', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
    text: (t, ls, a) => { txt('Earth', W / 2 - 230, 420, 52, { weight: 900, color: '#9fd6ff', alpha: a }); txt('Mars', W / 2 + 200, 960, 52, { weight: 900, color: '#ff9f6b', alpha: a }); txt('sending...', W / 2, 760, 60, { weight: 900, color: '#ffd23f', alpha: a * (0.5 + 0.5 * Math.sin(ls * 6)) }); },
    end: (t, ls, a) => { txt('next launch window: 26 months', W / 2, 440, 50, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
