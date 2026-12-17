/* =====================  gravity flips  ===================== */
const cars = [makeCar(0xd62828), makeCar(0x2a9d8f), makeCar(0xffb703)]; cars.forEach(c => props.add(c));
const house = makeHouse(); props.add(house);
const cow = new THREE.Group(); props.add(cow);
{ const w = M(0xffffff), b = M(0x222222); cow.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.7).translate(0, 1.0, 0), w)); cow.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5).translate(1.0, 1.3, 0), w)); cow.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.72).translate(-0.3, 1.1, 0), b)); for (const x of [-0.6, 0.6]) for (const z of [-0.25, 0.25]) cow.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.18).translate(x, 0.3, z), w)); }
const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 10), M(0xe63946)); props.add(cup);
const drops = (() => { const n = 700, r = rng(13), pos = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) s.push([r() * 30 - 15, r() * 20 - 22, r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9fd6ff, size: 0.15, transparent: true, opacity: 0.9 })); m.frustumCulled = false; m.userData = { s, pos, g }; props.add(m); return m; })();
function dropsUp(t, dir = 1) { const { s, pos, g } = drops.userData; for (let i = 0; i < s.length; i++) { const [x, z, ph] = s[i], p = (t * 0.8 + ph) % 1; pos.set([x, dir > 0 ? 0.3 + p * 12 : 12 - p * 12, z], i * 3); } g.attributes.position.needsUpdate = true; }
const clouds = Array.from({ length: 6 }, (_, i) => { const c = glowSprite(0xffffff, 8); c.position.set(-20 + i * 8, 14 + (i % 3) * 3, -30); props.add(c); return c; });
const speedLines = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.5, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, fog: false })); props.add(m); return m; });
function lines(t, cy, dir = -1) { speedLines.forEach((m, i) => { m.visible = true; const x = ((i * 1.37) % 6) - 3, z = -1 - (i % 5) * 0.8, ph = (t * 3 + i * 0.13) % 1; m.position.set(x, cy + dir * (ph * 8 - 4), z); }); }
const UP = (y, extra = {}) => ({ hero: { pos: [-0.6, y, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, y + 0.3, -0.3], ry: -0.4, pose: 'flail' }, ...extra });
const camAt = (y, d = 6) => [[1, y + 0.6, d], [0.2, y + 0.4, -6]];
const FX = {
  env: {
    normal: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } },
    flip: (ls) => { const y = 1 + (ls > 0.9 ? 0.5 * 2 * (ls - 0.9) ** 2 : 0); return { sky: 'day', cam: 'level', ...UP(y, ls < 0.9 ? { hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } } : {}) }; },
    fall: (ls) => { const y = 3 + ls * 2.5; return { sky: 'day', cam: camAt(y), ...UP(y) }; },
    sec5: { sky: 'day', fog: [200, 1500], cam: [[1.5, 122.6, 9], [0, 121.7, -4]], ...UP(122) },
    sec10: { sky: 'day', fog: [600, 3000], cam: [[1.5, 490.6, 9], [0, 489.7, -4]], ...UP(490) },
    air: { sky: 'grey', skyCol: 0x9fb8d6, cam: 'wide', hero: { pos: [-0.6, 3, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 4, -0.3], ry: -0.4, pose: 'flail' } },
    ocean: { sky: 'day', ground: 'none', sea: 0, trees: false, cam: [[0, 4, 12], [0, 5, -6]], hero: { vis: false }, friend: { vis: false } },
    back: { sky: 'day', fog: [800, 4000], cam: [[1.5, 700.6, 9], [0, 699.7, -4]], ...UP(700) },
    top: { sky: 'day', skyCol: 0x6fa8e8, fog: [1000, 4000], cam: [[1.5, 980.6, 9], [0, 979.7, -4]], hero: { pos: [-0.6, 980, 0.2], ry: 0.4, pose: 'float' }, friend: { pos: [0.9, 980.3, -0.3], ry: -0.4, pose: 'float' } },
    down: (ls) => { const y = 500 - ls * 60; return { sky: 'day', fog: [300, 2000], cam: [[1, y + 0.6, 6], [0.2, y - 2, -6]], ...UP(y) }; },
    rooted: { sky: 'day', cam: 'wide', hero: { vis: false }, friend: { vis: false } },
    rain: { sky: 'day', cam: 'wide', hero: { pos: [-0.6, 1, 2], ry: 0.4, pose: 'cold' }, friend: { pos: [0.9, 1, 1.7], ry: -0.4, pose: 'up' } },
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'sky', hero: { pose: 'sit' }, friend: {} },
  },
  field: {
    normal: (t) => { cars[0].visible = cup.visible = true; cars[0].position.set(4, 0, -4); cup.position.set(-0.2, 0.1, 0.9); },
    flip: (t, ls) => { cars[0].visible = cup.visible = true; const f = Math.max(0, ls - 0.9); cars[0].position.set(4, f * f * 1.2, -4); cars[0].rotation.z = f * 0.3; cup.position.set(-0.2, 0.1 + f * f * 2, 0.9); },
    fall: (t, ls) => { lines(t, 3 + ls * 2.5, -1); },
    sec5: (t) => { lines(t, 122, -1); }, sec10: (t) => { lines(t, 490, -1); },
    air: (t) => { clouds.forEach((c, i) => { c.visible = true; c.position.y = 14 + (i % 3) * 3 + ((t * 2) % 10); }); house.visible = true; house.position.set(-5, 0, -6); },
    ocean: (t) => { drops.visible = true; dropsUp(t, 1); },
    back: (t) => { lines(t, 700, -0.4); },
    down: (t, ls) => { lines(t, 500 - ls * 60, 1); },
    rooted: () => { house.visible = true; house.position.set(0, 0, -6); },
    rain: (t, ls) => { [...cars, cow].forEach((c, i) => { c.visible = true; const p = ((ls * 0.6 + i * 0.27) % 1.2); c.position.set(-5 + i * 3.4, Math.max(0, 14 - p * 16), -6 - (i % 2) * 2); c.rotation.set(p * 2, p, p * 1.5); }); house.visible = true; house.position.set(6, 0, -10); },
    end: () => { house.visible = true; house.position.set(-5, 0, -8); },
  },
  space: {},
  bubbles: [
    ['h', 'nice day', 'normal', 0.8, 2.3], ['f', 'too normal', 'normal', 2.5, 4.1],
    ['f', 'WHY UP', 'flip', 2.6, 4.0],
    ['h', 'i am a bird', 'fall', 1.0, 2.6], ['f', 'you are not', 'fall', 2.8, 4.2],
    ['f', 'my ears', 'sec5', 1.0, 2.6], ['h', 'my lunch', 'sec5', 2.8, 4.2],
    ['h', 'cant breathe much', 'air', 1.0, 2.7], ['f', 'air is leaving', 'air', 2.9, 4.3],
    ['h', 'pretty', 'top', 1.0, 2.4], ['f', 'uh oh', 'top', 2.7, 4.2],
    ['h', 'AAAAA', 'down', 0.6, 2.2], ['f', 'parachute??', 'down', 2.5, 4.2],
    ['h', 'cow', 'rain', 2.4, 3.4], ['f', 'COW', 'rain', 3.4, 4.3],
    ['h', 'never again', 'end', 1.0, 2.6], ['f', 'velcro', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('g ↓', W / 2, 440, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    flip: (t, ls, a) => { txt(ls > 0.9 ? 'g ↑' : 'g ↓', W / 2, 440, 110, { weight: 900, color: ls > 0.9 ? '#ff6b6b' : '#80ed99', alpha: a }); },
    fall: (t, ls, a) => { txt('altitude ' + Math.round(0.5 * 9.81 * Math.min(ls, 4) ** 2) + ' m', W / 2, 440, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    sec5: (t, ls, a) => { txt('t = 5 s', W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    sec10: (t, ls, a) => { txt('t = 10 s', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    back: (t, ls, a) => { txt('g ↓ again', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    top: (t, ls, a) => { txt('speed: 0', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    down: (t, ls, a) => { txt(Math.round(lerp(0, 200, smooth(ls / 3))) + ' km/h', W / 2, 440, 110, { weight: 900, color: '#ff6b6b', alpha: a }); },
  },
};
