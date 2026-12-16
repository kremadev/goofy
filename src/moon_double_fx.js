/* =====================  moon twice as close  ===================== */
const orbitRing = (r, c) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.01, r + 0.01, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2 + 0.25; sprops.add(m); return m; };
const ringFar = orbitRing(1.8, 0x9fd6ff), ringNear = orbitRing(0.9, 0xffd23f), ringRoche = orbitRing(0.6, 0xff3b3b);
const bulge = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 20), new THREE.MeshBasicMaterial({ color: 0x3a86c8, transparent: true, opacity: 0.35 })); sprops.add(bulge);
const wolf = new THREE.Group(); props.add(wolf);
{ const g = M(0x555566); wolf.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.5).translate(0, 0.9, 0), g)); wolf.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.4).translate(0.7, 1.3, 0), g)); for (const z of [-0.18, 0.18]) wolf.add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4).translate(0.7, 1.6, z), g)); for (const x of [-0.45, 0.45]) for (const z of [-0.15, 0.15]) wolf.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.12).translate(x, 0.33, z), g)); wolf.position.set(1.9, 0, -4); wolf.rotation.y = -0.4; }
const board = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 2.0), M(0xffb703)); props.add(board);
const crack = new THREE.Mesh(new THREE.BoxGeometry(6, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: 0x2a1a0a })); props.add(crack);
const house = makeHouse(); props.add(house);
function bigMoon(s = 17, dark = false) { skyMoon.visible = true; skyMoon.scale.setScalar(s); skyMoon.position.copy(MOON_POS); moonMat.color.set(dark ? 0x07080d : 0xffffff); }
const NIGHT = (extra = {}) => ({ sky: 'night', skyK: 0.55, lamp: 10, mw: 0.3, cam: 'sky', moon: true, ...extra });
const BEACH = (sea, extra = {}) => ({ sky: 'day', ground: 'sand', beachZ: -3, sea, trees: false, cam: [[1, 2.2, 7.5], [0, 1, -6]], ...extra });
const SPC = [[0, 2.2, 8.5], [0, -0.6, 0]];
const FX = {
  env: {
    moon: { sp: { earth: { v: 'live', s: 0.42 }, moon: { pos: [1.8, 0, 0], s: 0.11 }, cam: SPC } },
    close: (ls) => ({ sp: { earth: { v: 'live', s: 0.42 }, moon: { pos: [lerp(1.8, 0.9, smooth((ls - 0.6) / 0.6)), 0, 0], s: 0.11 }, cam: SPC } }),
    size: NIGHT({ hero: {}, friend: {} }),
    bright: NIGHT({ skyK: 0.25, lamp: 4, hero: { pose: 'up' }, friend: {} }),
    tides: { sp: { earth: { v: 'live', s: 0.42 }, moon: { pos: [0.9, 0, 0], s: 0.11 }, cam: SPC } },
    coast: (ls) => BEACH(lerp(-0.5, 1.6, smooth((ls - 0.5) / 3.5)), { hero: { pos: [-0.6, 1, 1.5], ry: 0.3, pose: ls > 2 ? 'flail' : 'stand' }, friend: { pos: [0.9, 1, 1.2], ry: -0.3, pose: ls > 2.3 ? 'flail' : 'stand' } }),
    month: { sp: { earth: { v: 'live', s: 0.42 }, moon: { pos: [0.9, 0, 0], s: 0.11 }, cam: SPC } },
    eclipse: { sky: 'day', sunDisk: true, moon: true, moonDark: true, cam: 'sky', hero: {}, friend: {} },
    ground: { sky: 'day', ground: 'rock', trees: false, cam: 'level', hero: { pos: [-0.8, 1, 0.5], ry: 0.4, pose: 'flail' }, friend: { pos: [1.2, 1, 0], ry: -0.4, pose: 'cold' } },
    roche: { sp: { earth: { v: 'live', s: 0.42 }, moon: { pos: [0.9, 0, 0], s: 0.11 }, cam: SPC } },
    wolves: NIGHT({ cam: 'level', moon: false, hero: { pos: [-0.8, 1, 0.5], ry: 0.4, pose: 'cold' }, friend: { pos: [0.6, 1, 0.2], ry: -0.2 } }),
    surf: BEACH(0.4, { hero: { pos: [-0.4, 1.1, -5], ry: 1.2, pose: 'float' }, friend: { pos: [1.4, 1, 1.4], ry: -0.4, pose: 'up' } }),
    end: NIGHT({ hero: {}, friend: {} }),
  },
  field: {
    size: () => bigMoon(17), bright: () => bigMoon(17),
    coast: () => { house.visible = true; house.position.set(-4, 0, -1); house.scale.setScalar(0.6); },
    eclipse: () => { bigMoon(17, true); skyMoon.position.set(SUN_POS.x * 0.9, SUN_POS.y * 0.9, SUN_POS.z * 0.9); sunDisk.material.opacity = 0.9; },
    ground: (t) => { crack.visible = true; crack.position.set(0.2, 0.03, -1.5); crack.scale.x = 0.5 + 0.5 * Math.abs(Math.sin(t * 2)); cam.position.y += 0.03 * Math.sin(t * 30); },
    wolves: () => { wolf.visible = true; bigMoon(17); skyMoon.visible = false; },
    surf: (t) => { board.visible = true; board.position.set(-0.4, 0.45 + 0.1 * Math.sin(t * 3), -5); house.visible = true; house.position.set(-6, 0, 0.5); house.scale.setScalar(0.6); },
    end: () => bigMoon(17),
  },
  space: {
    moon: () => { ringFar.visible = true; },
    close: () => { ringFar.visible = ringNear.visible = true; },
    tides: (t, ls) => { ringNear.visible = bulge.visible = true; bulge.scale.set(0.44 + 0.1 * smooth(ls / 2), 0.42, 0.42); },
    month: (t) => { ringNear.visible = true; const a = t * 1.1; moonS.position.set(0.9 * Math.cos(a), 0.9 * Math.sin(a) * Math.sin(0.25), -0.9 * Math.sin(a) * Math.cos(0.25)); },
    roche: () => { ringNear.visible = ringRoche.visible = true; },
  },
  bubbles: [
    ['h', 'big moon', 'size', 0.8, 2.3], ['f', 'too big', 'size', 2.5, 4.1],
    ['h', 'i can read here', 'bright', 0.9, 2.6], ['f', 'nerd', 'bright', 2.8, 4.2],
    ['h', 'the sea is coming', 'coast', 1.0, 2.6], ['f', 'run', 'coast', 2.8, 4.4],
    ['h', 'it fits perfect', 'eclipse', 0.9, 2.6], ['f', 'extra dark', 'eclipse', 2.8, 4.2],
    ['f', 'the floor moved', 'ground', 1.0, 2.7], ['h', 'not me', 'ground', 2.9, 4.4],
    ['f', 'again??', 'wolves', 1.0, 2.5], ['h', 'poor guy', 'wolves', 2.7, 4.0],
    ['f', 'go go go', 'surf', 1.0, 2.6], ['h', 'cowabunga', 'surf', 2.8, 4.2],
    ['h', 'so pretty', 'end', 1.0, 2.6], ['f', 'so wet', 'end', 2.9, 4.2],
  ],
  hud: {
    moon: (t, ls, a) => { txt('Earth  ←→  Moon', W / 2, 430, 64, { weight: 900, color: '#9fd6ff', alpha: a }); },
    close: (t, ls, a) => { txt('½ distance', W / 2, 430, 84, { weight: 900, color: '#ffd23f', alpha: smooth((ls - 0.9) / 0.3) }); },
    tides: (t, ls, a) => { txt('pull ∝ 1 / distance³', W / 2, 430, 64, { weight: 900, color: '#ff6b6b', alpha: a }); },
    coast: (t, ls, a) => { txt('tide: ' + (lerp(2, 12, smooth((ls - 0.5) / 3.5))).toFixed(1) + ' m', W / 2, 430, 84, { weight: 900, color: '#9fd6ff', alpha: a }); },
    month: (t, ls, a) => { txt('27.3 days → 9.7 days', W / 2, 430, 64, { weight: 900, color: '#80ed99', alpha: a }); },
    roche: (t, ls, a) => { txt('red ring = Roche limit', W / 2, 430, 56, { weight: 900, color: '#ff6b6b', alpha: a }); },
    wolves: (t, ls, a) => { txt('AWOOOO', W / 2, 430, 110, { weight: 900, color: '#ffd23f', alpha: a * (0.6 + 0.4 * Math.sin(ls * 8)) }); },
  },
};
