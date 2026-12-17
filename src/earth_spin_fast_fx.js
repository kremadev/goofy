/* =====================  Earth spins 10x faster  ===================== */
const wave = new THREE.Mesh(new THREE.BoxGeometry(60, 6, 2).translate(0, 3, 0), new THREE.MeshStandardMaterial({ color: 0x2f86c8, transparent: true, opacity: 0.85 })); props.add(wave);
const house = makeHouse(); props.add(house);
const swirl = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(4 + i * 3, 0.4, 6, 40, 4.5), new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.6, fog: false })); m.rotation.x = Math.PI / 2; props.add(m); return m; });
const plates = Array.from({ length: 3 }, (_, i) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), M(0xf4f4f4)); props.add(p); return p; });
const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.2).translate(0, 1.0, 0), M(0x8a5a2b)); props.add(table);
const snow = new THREE.Group(); props.add(snow);
const igloo = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xf4f8fc)); igloo.position.set(3, 0, -4); snow.add(igloo);
const fastSky = ls => { const p = (ls * 0.9) % 1; return p < 0.5 ? 'day' : 'night'; };
const SP = (spin, extra = {}) => ({ sp: { earth: { v: 'live', s: 1, spin }, cam: [[0, 0.3, 6.8], [0, -0.45, 0]], ...extra } });
const P = (extra = {}) => ({ sky: 'day', cam: 'level', ...extra });
const FX = {
  env: {
    normal: SP(0.25), fast: (ls) => SP(ls > 0.9 ? 2.5 : 0.25),
    sun: (ls) => ({ sky: fastSky(ls), skyK: 0.6, lamp: 8, mw: 0.3, sunDisk: fastSky(ls) === 'day', cam: 'sky', hero: { head: [-0.45, 0.3 + 0.6 * Math.sin(ls * 2), 0] }, friend: {} }),
    light: (ls) => P({ hero: { pos: [-0.6, 1 + Math.abs(Math.sin(ls * 2.5)) * 0.2, 0.2], ry: 0.4, pose: 'float' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    poles: P({ ground: 'snow', trees: false, hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    jump: (ls) => P({ cam: 'wide', hero: { pos: [-0.6, 1 + Math.max(0, Math.sin(clamp((ls - 0.6) / 1.6) * Math.PI)) * 0.8, 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [1.2, 1 + Math.max(0, Math.sin(clamp((ls - 2.4) / 1.6) * Math.PI)) * 0.8, -0.3], ry: -0.4, pose: 'up' } }),
    oceans: P({ ground: 'sand', cam: [[0, 4, 14], [0, 2, -10]], hero: { pos: [-0.6, 1, 4], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, 3.7], ry: -0.4, pose: 'flail' } }),
    squash: (ls) => SP(2.5, { earth: { v: 'live', s: 1, spin: 2.5 } }),
    storms: { sky: 'grey', trees: true, cam: [[0, 30, 40], [0, 0, -20]], hero: { vis: false }, friend: { vis: false } },
    meals: (ls) => P({ sky: fastSky(ls), skyK: 0.6, lamp: 10, hero: { pos: [-0.9, 1, 0.3], ry: 0.6, pose: 'sit' }, friend: { pos: [1.2, 1, -0.3], ry: -0.6, pose: 'sit' } }),
    float: (ls) => P({ hero: { pos: [-0.6, 1 + smooth((ls - 1.2) / 2) * 1.6, 0.2], ry: 0.4, pose: 'float' }, friend: { pos: [0.9, 1 + smooth((ls - 1.4) / 2) * 1.4, -0.3], ry: -0.4, pose: 'float' } }),
    sleep: (ls) => ({ sky: fastSky(ls), skyK: 0.6, lamp: 10, mw: 0.3, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'sit' } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'sky', hero: { pose: 'sit' }, friend: {} },
  },
  field: {
    poles: () => { snow.visible = true; },
    oceans: (t, ls) => { wave.visible = true; wave.position.set(0, -6 + smooth((ls - 0.4) / 3) * 6, lerp(-40, -12, smooth((ls - 0.4) / 3.5))); house.visible = true; house.position.set(5, 0, -6); },
    storms: (t) => { swirl.forEach((s, i) => { s.visible = true; s.position.set(0, 8 + i, -20); s.rotation.z = t * (1.5 - i * 0.2); }); },
    meals: (t, ls) => { table.visible = true; table.position.set(0.2, 0, -0.4); plates.forEach((p, i) => { p.visible = ls > i * 1.4; p.position.set(-0.5 + i * 0.5, 1.08, -0.4); }); },
  },
  space: {
    squash: (t, ls) => { earthPos.scale.set(1 + 0.15 * smooth(ls / 3), 1 - 0.1 * smooth(ls / 3), 1 + 0.15 * smooth(ls / 3)); },
  },
  bubbles: [
    ['h', 'was it sunset?', 'sun', 1.0, 2.6], ['f', 'and sunrise', 'sun', 2.8, 4.2],
    ['h', 'i feel floaty', 'light', 0.9, 2.5], ['f', 'nice', 'light', 2.7, 4.2],
    ['h', 'still heavy', 'poles', 1.0, 2.5], ['f', 'and cold', 'poles', 2.7, 4.2],
    ['h', 'whoa', 'oceans', 1.0, 2.4], ['f', 'RUN', 'oceans', 2.6, 4.3],
    ['h', 'breakfast', 'meals', 0.3, 1.5], ['f', 'lunch', 'meals', 1.6, 2.8], ['h', 'dinner', 'meals', 3.0, 4.2],
    ['h', 'bye ground', 'float', 2.0, 3.5],
    ['h', 'i am so tired', 'sleep', 1.0, 2.6], ['f', 'it is morning', 'sleep', 2.8, 4.2],
    ['f', 'good night', 'end', 1.0, 2.4], ['h', 'good morning', 'end', 2.8, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('1,670 km/h', W / 2, 430, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    fast: (t, ls, a) => { txt(ls > 0.9 ? '16,700 km/h' : '1,670 km/h', W / 2, 430, 96, { weight: 900, color: ls > 0.9 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    light: (t, ls, a) => { txt('70 kg → feels like 46 kg', W / 2, 440, 60, { weight: 900, color: '#ffd23f', alpha: a }); },
    poles: (t, ls, a) => { txt('70 kg → 70 kg', W / 2, 440, 72, { weight: 900, color: '#9fd6ff', alpha: a }); },
    float: (t, ls, a) => { txt('g_eff ≈ 0', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    sleep: (t, ls, a) => { const h = (ls * 24 / 2.4) % 24; txt(String(Math.floor(h)).padStart(2, '0') + ':00', W / 2, 440, 110, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
