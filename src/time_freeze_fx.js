/* =====================  time freezes  ===================== */
const cars = [makeCar(0xd62828), makeCar(0x2a9d8f)]; cars.forEach(c => props.add(c));
const flock = Array.from({ length: 5 }, () => { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.15).translate(-0.25, 0, 0), M(0x222222))); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.15).translate(0.25, 0, 0), M(0x222222))); props.add(b); return b; });
const rainP = (() => { const n = 500, r = rng(41), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([r() * 14 - 7, 0.3 + r() * 8, -r() * 10 + 1], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9fd6ff, size: 0.09, transparent: true, opacity: 0.9 })); props.add(m); return m; })();
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), M(0xe63946)); props.add(ball);
const wallFx = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide })); props.add(wallFx);
const freezeT = st('freeze') + 0.9, restartT = st('restart') + 0.5;
const frozen = t => t >= freezeT && t < restartT;
const tt = t => frozen(t) ? freezeT : (t >= restartT ? t - (restartT - freezeT) : t);
function street(t) { const T = tt(t); cars.forEach((c, i) => { c.visible = true; c.position.set(((T * 6 + i * 11) % 24) - 12, 0, -4 - i * 2.5); c.rotation.y = 0; }); flock.forEach((b, i) => { b.visible = true; b.position.set(((T * 2 + i * 3) % 16) - 8, 5 + i * 0.4, -8); b.children.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * 0.5 * Math.sin(T * 12 + i)); }); }
const ST = (extra = {}) => ({ sky: 'day', ground: 'road', trees: true, cam: 'level', ...extra });
const STILL = { hero: { pos: [-0.6, 1, 0.4], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } };
const FX = {
  env: {
    normal: ST({ hero: { pos: [-0.6, 1, 0.4], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'flail' } }),
    freeze: (ls) => ST({ skyCol: ls > 0.9 ? 0xb8c8d8 : undefined, hero: { pos: [-0.6, 1, 0.4], ry: 0.4, pose: ls > 0.9 ? 'flail' : 'stand' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'up' } }),
    walk: ST({ skyCol: 0xb8c8d8, hero: { pos: [-0.3, 1, 0.4], ry: 0.4, arms: [[-1.5, 0, -0.3], [-1.5, 0, 0.3]] }, friend: STILL.friend }),
    breathe: ST({ skyCol: 0xb8c8d8, hero: { pos: [-0.3, 1, 0.4], ry: 0.4, arms: [[-2.3, 0, -0.1], [-2.3, 0, 0.1]] }, friend: STILL.friend }),
    see: { sky: 'dark', skyK: 1, lamp: 0, ground: 0x000000, trees: false, cam: 'level', mw: 0, hero: { vis: false }, friend: { vis: false } },
    hear: ST({ skyCol: 0xb8c8d8, hero: { pos: [-0.3, 1, 0.4], ry: 0.4, arms: [[-2.9, 0, -0.9], [-2.9, 0, 0.9]] }, friend: STILL.friend }),
    rain: { sky: 'grey', ground: 'road', trees: true, cam: 'level', hero: { pos: [-0.3, 1, 0.4], ry: 0.4, head: [-0.3, 0.3, 0] }, friend: STILL.friend },
    ball: ST({ skyCol: 0xb8c8d8, hero: { pos: [-0.6, 1, 0.4], ry: 0.9, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]] }, friend: STILL.friend }),
    friend: ST({ skyCol: 0xb8c8d8, hero: { pos: [0.1, 1, 0.1], ry: 0.6, arms: [[-1.5, 0, -0.1], [0, 0, 0.12]] }, friend: STILL.friend }),
    hold: ST({ skyCol: 0xb8c8d8, hero: { pos: [-0.3, 1, 0.4], ry: 0.4, pose: 'cold' }, friend: STILL.friend }),
    restart: (ls) => ST({ skyCol: ls < 0.5 ? 0xb8c8d8 : undefined, hero: { pos: [-0.3, ls < 0.5 ? 1 : 0.35, 0.4], ry: 0.4, pose: ls < 0.5 ? 'cold' : 'sit' }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: ls < 0.5 ? 'up' : 'stand' } }),
    confused: ST({ hero: { pos: [-0.3, 0.35, 0.4], ry: 0.4, pose: 'sit' }, friend: { pos: [0.9, 1, -0.3], ry: -0.8, head: [0.4, 0.4, 0.2] } }),
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    normal: street, freeze: street, walk: (t, ls) => { street(t); wallFx.visible = true; wallFx.position.set(0.2, 1.5, -0.4); wallFx.rotation.y = 0.4; wallFx.material.opacity = 0.1 + 0.08 * Math.sin(ls * 6); },
    breathe: street, hear: street, hold: street, friend: street,
    rain: (t) => { street(t); rainP.visible = true; },
    ball: (t, ls) => { street(t); ball.visible = true; const p = clamp((ls - 0.8) / 0.3); ball.position.set(lerp(-0.2, 0.3, p), lerp(1.9, 2.0, p), lerp(0.6, 0.0, p)); },
    restart: street, confused: street,
  },
  space: {},
  bubbles: [
    ['h', 'busy day', 'normal', 0.8, 2.3], ['f', 'wheee', 'normal', 2.5, 4.1],
    ['h', 'hello??', 'freeze', 2.6, 4.0],
    ['h', 'its like a wall', 'walk', 1.0, 2.7],
    ['h', 'mmmph', 'breathe', 1.0, 2.5],
    ['h', 'ARE YOU OK', 'hear', 0.9, 2.6],
    ['h', 'so pretty?', 'rain', 1.0, 2.6],
    ['h', 'it stopped', 'ball', 1.8, 3.4],
    ['h', 'ow my finger', 'friend', 1.5, 3.2],
    ['h', 'hrrrk', 'hold', 1.4, 3.0],
    ['f', 'you ok?', 'confused', 0.8, 2.3], ['h', '*gasp*', 'confused', 2.5, 4.1],
    ['h', 'i love time', 'end', 1.0, 2.6], ['f', 'weirdo', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('▶ PLAY', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    freeze: (t, ls, a) => { txt(ls > 0.9 ? '❚❚ PAUSE' : '▶ PLAY', W / 2, 440, 96, { weight: 900, color: ls > 0.9 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    see: (t, ls, a) => { txt('( you are here )', W / 2, 800, 52, { weight: 800, color: '#555', alpha: a }); },
    hold: (t, ls, a) => { txt('breath: ' + Math.max(0, 90 - Math.round(ls * 20)) + ' s', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    restart: (t, ls, a) => { txt(ls < 0.5 ? '❚❚ PAUSE' : '▶ PLAY', W / 2, 440, 96, { weight: 900, color: ls < 0.5 ? '#ff6b6b' : '#80ed99', alpha: a }); },
  },
};
