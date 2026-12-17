/* =====================  Earth stops orbiting  ===================== */
const orbit = new THREE.Mesh(new THREE.RingGeometry(3.49, 3.51, 128), new THREE.MeshBasicMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide })); orbit.rotation.x = -Math.PI / 2 + 0.35; sprops.add(orbit);
const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), new THREE.MeshBasicMaterial({ color: 0xffd23f })); sprops.add(arrow);
const steam = Array.from({ length: 10 }, () => { const s = glowSprite(0xffffff, 3); props.add(s); return s; });
const rocket = makeRocket(0xe63946, 0.12); sprops.add(rocket);
const umbrella = new THREE.Group(); props.add(umbrella);
{ umbrella.add(new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 10, 1, true).translate(0, 2.6, 0), new THREE.MeshStandardMaterial({ color: 0xe63946, side: THREE.DoubleSide }))); umbrella.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6).translate(0, 1.3, 0), M(0x333333))); umbrella.position.set(0.3, 0, -0.6); }
// space layout: Sun on the left, Earth on the right; distance d in AU -> x
const SUNX = -2.4, toX = d => SUNX + d * 4.2;
const SP = (d, extra = {}) => ({ sp: { earth: { v: 'live', s: 0.28, pos: [toX(d), 0, 0] }, sunBall: { pos: [SUNX, 0, 0], r: 0.45, glow: 1 }, sun: [3, [-6, 0, 2]], cam: [[0, 1.2, 8.5], [0, -0.4, 0]], ...extra } });
const dAt = day => { const tt = clamp(day / 64.6); return Math.max(0.0047, 1 - Math.pow(tt, 1.9) * 0.995); };
const HOT = (k, extra = {}) => ({ sky: 'day', skyCol: [0x8ecbff, 0xffd59a, 0xffa860, 0xff8040][k], ground: [0x6fb85e, 0xb8a860, 0xa87a40, 0x8a5a30][k], sunDisk: true, cam: 'level', ...extra });
const FX = {
  env: {
    normal: SP(1), stop: SP(1), fall: (ls) => SP(lerp(1, 0.75, smooth(ls / 4))),
    day18: HOT(1, { hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    day41: HOT(2, { hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'sit' } }),
    sun: HOT(2, { cam: 'sky', hero: {}, friend: {} }),
    day57: HOT(3, { trees: false, hero: { pos: [-0.3, 1, 0.4], ry: 0.4, pose: 'flail' }, friend: { pos: [1.1, 1, -0.2], ry: -0.4, pose: 'flail' } }),
    moon: (ls) => SP(0.6, { moon: { pos: [toX(0.6) + 0.55 * Math.cos(ls * 1.5), 0.15 * Math.sin(ls * 1.5), -0.55 * Math.sin(ls * 1.5)], s: 0.08 } }),
    flee: SP(0.5), day64: (ls) => ({ sp: { earth: { v: 'dry', s: 0.28, pos: [0.9, -0.3, 0] }, sunBall: { pos: [-2.0, 0, 0], r: 2.4, glow: 1 }, sun: [3, [-6, 0, 2]], cam: [[0, 1.2, 8.5], [0, -0.4, 0]] } }),
    gone: (ls) => ({ sp: { earth: { v: 'dry', s: 0.28 * (1 - smooth((ls - 1) / 2)), pos: [lerp(0.9, 0.3, smooth(ls / 2)), -0.3, 0], hide: ls > 3 }, sunBall: { pos: [-2.0, 0, 0], r: 2.4, glow: 1 }, sun: [3, [-6, 0, 2]], cam: [[0, 1.2, 8.5], [0, -0.4, 0]] } }),
    year: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'sit' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
  },
  field: {
    day18: () => { sunCore.scale.setScalar(1.05); },
    day41: () => { sunCore.scale.setScalar(1.4); umbrella.visible = true; },
    sun: () => { sunCore.scale.setScalar(2.6); sunDisk.scale.setScalar(90 * 2.2); },
    day57: (t) => { sunCore.scale.setScalar(2.6); sunDisk.scale.setScalar(90 * 2.2); steam.forEach((s, i) => { s.visible = true; const p = (t * 0.3 + i / 10) % 1; s.position.set(-12 + i * 2.6, p * 8, -10 - (i % 3) * 3); s.material.opacity = 0.8 * (1 - p); }); },
    year: () => { sunCore.scale.setScalar(1); },
  },
  space: {
    normal: (t) => { orbit.visible = arrow.visible = true; orbit.position.set(SUNX, 0, 0); arrow.position.set(toX(1), 0.45, 0); arrow.rotation.set(0, 0, Math.PI); arrow.rotation.x = Math.PI / 2; },
    stop: (t, ls) => { orbit.visible = true; orbit.position.set(SUNX, 0, 0); if (ls > 0.9) { arrow.visible = true; arrow.position.set(toX(1) - 0.45, 0, 0); arrow.rotation.set(0, 0, Math.PI / 2); } },
    fall: () => { orbit.visible = true; orbit.position.set(SUNX, 0, 0); },
    flee: (t, ls) => { rocket.visible = true; rocket.position.set(toX(0.5) + 0.25, 0.15 + ls * 0.3, 0); rocket.rotation.z = -0.2; },
  },
  bubbles: [
    ['h', 'warm', 'day18', 1.0, 2.5], ['f', 'too warm', 'day18', 2.7, 4.2],
    ['h', 'its 50 degrees', 'day41', 1.0, 2.6], ['f', 'umbrella time', 'day41', 2.8, 4.2],
    ['h', 'big sun', 'sun', 1.0, 2.5], ['f', 'too big', 'sun', 2.7, 4.2],
    ['h', 'it was 65 days', 'year', 1.0, 2.6], ['f', 'short year', 'year', 2.8, 4.2],
    ['f', 'just in case', 'end', 1.0, 2.6], ['h', 'smart', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('Sun', W / 2 - 300, 430, 56, { weight: 900, color: '#ffd23f', alpha: a }); txt('Earth', W / 2 + 290, 430, 56, { weight: 900, color: '#9fd6ff', alpha: a }); },
    fall: (t, ls, a) => { txt('day ' + Math.round(lerp(0, 18, smooth(ls / 4))), W / 2, 430, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    day18: (t, ls, a) => { txt('☀ x1.11', W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    day41: (t, ls, a) => { txt('☀ x2', W / 2, 440, 110, { weight: 900, color: '#ff9f6b', alpha: a }); },
    day57: (t, ls, a) => { txt('☀ x7', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
    moon: (t, ls, a) => { txt('still together', W / 2, 430, 72, { weight: 900, color: '#9fd6ff', alpha: a }); },
    flee: (t, ls, a) => { txt('need: +30 km/s sideways', W / 2, 430, 60, { weight: 900, color: '#ffd23f', alpha: a }); },
    gone: (t, ls, a) => { txt('Earth mass = 0.0003% of the Sun', W / 2, 430, 48, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
