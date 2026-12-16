/* =====================  half gravity  ===================== */
const scale = new THREE.Group(); props.add(scale);
{ scale.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.9).translate(0, 0.06, 0), M(0xeeeeee))); scale.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.2).translate(0, 0.13, 0.25), M(0x222222))); scale.position.set(-0.6, 0, 0.2); }
const hoop = new THREE.Group(); props.add(hoop);
{ hoop.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8).translate(0, 1.7, 0), M(0x555555))); hoop.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.06).translate(0, 3.5, 0.1), M(0xffffff))); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 20).rotateX(Math.PI / 2).translate(0, 3.05, 0.45), M(0xff6b2c)); hoop.add(rim); hoop.position.set(1.8, 0, -2.5); hoop.rotation.y = -0.4; }
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), M(0xe76f2b)); props.add(ball);
const tower = new THREE.Mesh(new THREE.BoxGeometry(2, 10, 2).translate(0, 5, 0), M(0x9a8f80)); tower.position.set(-3, 0, -4); props.add(tower);
const mountain = new THREE.Mesh(new THREE.ConeGeometry(30, 40, 6).translate(0, 20, 0), M(0x8a8a9a)); mountain.position.set(10, 0, -80); props.add(mountain);
const snowcap = new THREE.Mesh(new THREE.ConeGeometry(10, 13.3, 6).translate(0, 33.4, 0), M(0xffffff)); snowcap.position.copy(mountain.position); props.add(snowcap);
const pot = new THREE.Group(); props.add(pot);
{ pot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 0.5, 16).translate(0, 1.1, 0), M(0x777777))); pot.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.8).translate(0, 0.42, 0), M(0xddddcc))); pot.position.set(1.2, 0, -0.8); }
const steam = Array.from({ length: 6 }, () => { const s = glowSprite(0xffffff, 0.5); props.add(s); return s; });
const sats = Array.from({ length: 6 }, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0xdddddd }))); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.06), new THREE.MeshBasicMaterial({ color: 0x3a5a9a }))); sprops.add(g); return g; });
const trail = new THREE.Mesh(new THREE.RingGeometry(1.29, 1.31, 96), new THREE.MeshBasicMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide })); trail.rotation.x = -Math.PI / 2 + 0.3; sprops.add(trail);
const hopY = (ls, t0, h, T) => { const p = (ls - t0) / T; return p > 0 && p < 1 ? 4 * h * p * (1 - p) : 0; };
const P = (extra = {}) => ({ sky: 'day', cam: 'level', ...extra });
const SC = [[0, 1.6, 7], [0, -0.3, 0]];
const FX = {
  env: {
    normal: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.9, 1, -0.3], ry: -0.4 } }),
    half: (ls) => P({ hero: { pos: [-0.6, 1 + hopY(ls, 1.0, 0.25, 1.2), 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.9, 1 + hopY(ls, 1.3, 0.25, 1.2), -0.3], ry: -0.4, pose: 'flail' } }),
    weight: P({ cam: [[0.8, 1.5, 6], [-0.2, 1.4, -2]], hero: { pos: [-0.6, 1.12, 0.2], ry: 0.4, head: [0.5, 0, 0] }, friend: { pos: [1.0, 1, -0.4], ry: -0.4 } }),
    jump: (ls) => P({ cam: 'wide', hero: { pos: [-1, 1 + hopY(ls, 0.6, 1.0, 1.8), 0.2], ry: 0.4, pose: 'up' }, friend: { pos: [1.4, 1 + hopY(ls, 2.4, 0.5, 1.3), -0.3], ry: -0.4, pose: 'up' } }),
    hang: (ls) => P({ cam: 'wide', hero: { pos: [-0.6, 1 + hopY(ls, 0.3, 1.0, 3.6), 0.2], ry: 0.4, pose: 'float' }, friend: { pos: [1.4, 1, -0.3], ry: -0.4, head: [-0.4, 0, 0] } }),
    dunk: (ls) => P({ ground: 'road', trees: true, cam: 'wide', hero: { pos: [lerp(-1, 1.2, smooth(ls / 2)), 1 + hopY(ls, 1.0, 1.4, 2.2), lerp(0.5, -1.6, smooth(ls / 2))], ry: 2.6, pose: 'up' }, friend: { pos: [-1.5, 1, 0.6], ry: 0.4, pose: ls > 2.5 ? 'up' : 'stand' } }),
    fall: (ls) => P({ cam: [[3, 4, 19], [-0.5, 7.5, -4]], hero: { pos: [-1.4, ls < 0.8 ? 11 : Math.max(1, 11 - 0.5 * 4.9 * (ls - 0.8) ** 2), -3.6], ry: 0.6, pose: ls < 0.8 ? 'stand' : 'flail' }, friend: { pos: [1.5, 1, -1], ry: -0.6, pose: 'cold' } }),
    air: P({ cam: 'sky', hero: { pose: 'cold' }, friend: {} }),
    boil: P({ hero: { pos: [-0.6, 1, 0.2], ry: 0.6, head: [0.3, 0.3, 0] }, friend: { pos: [0.4, 1, -0.9], ry: 0.6, head: [0.3, 0.3, 0] } }),
    moon: { sp: { earth: { v: 'live', s: 0.5 }, moon: { pos: [1.3, 0, 0], s: 0.13 }, cam: SC } },
    gps: { sp: { earth: { v: 'live', s: 0.5 }, cam: SC } },
    lost: P({ sky: 'dusk', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, arms: [[-2.6, 0, -0.3], [0, 0, 0.12]], head: [0.2, 0.5, 0] }, friend: { pos: [0.9, 1, -0.3], ry: -0.4, pose: 'cold' } }),
    end: (ls) => ({ sky: 'night', skyK: 0.75, lamp: 12, mw: 0.5, cam: 'sky', hero: { pos: [0, 1 + hopY(ls % 2.2, 0.2, 0.6, 1.6), 0] }, friend: { pos: [1.15, 1 + hopY((ls + 1.1) % 2.2, 0.2, 0.6, 1.6), -0.4] } }),
  },
  field: {
    weight: () => { scale.visible = true; },
    dunk: (t, ls) => { hoop.visible = ball.visible = true; hero.head.getWorldPosition(tmp); if (ls < 2.2) ball.position.set(tmp.x + 0.3, tmp.y + 0.4, tmp.z); else ball.position.set(1.6, Math.max(0.15, 3.0 - 4.9 * (ls - 2.2) ** 2), -2.1); },
    fall: () => { tower.visible = true; },
    air: () => { mountain.visible = snowcap.visible = true; },
    boil: (t) => { pot.visible = true; steam.forEach((s, i) => { s.visible = true; const p = (t * 0.6 + i / 6) % 1; s.position.set(1.2 + Math.sin(i * 2 + t) * 0.15, 1.4 + p * 1.2, -0.8); s.material.opacity = 1 - p; }); },
  },
  space: {
    moon: (t, ls) => { trail.visible = true; const a = 0.6 * Math.min(ls, 1.3); const esc = Math.max(0, ls - 1.3); const r = 1.3 + esc * esc * 0.35 + esc * 0.4; const ang = a + Math.atan(esc * 0.6); moonS.position.set(r * Math.cos(ang), r * Math.sin(ang) * Math.sin(0.3), -r * Math.sin(ang) * Math.cos(0.3)); },
    gps: (t, ls) => { sats.forEach((s, i) => { s.visible = true; const a0 = i * 1.05 + t * 0.5, esc = Math.max(0, ls - 0.8), r = 0.75 + esc * esc * 0.3 + esc * 0.25; s.position.set(r * Math.cos(a0), (i % 2 ? 0.25 : -0.25) * r, -r * Math.sin(a0)); s.rotation.y = t + i; }); },
  },
  bubbles: [
    ['h', 'normal day', 'normal', 0.8, 2.3], ['f', 'boring', 'normal', 2.5, 4.1],
    ['f', 'whoa', 'half', 2.6, 4.0],
    ['h', 'i lost weight!', 'weight', 0.8, 2.4], ['f', 'not your mass', 'weight', 2.6, 4.2],
    ['f', 'show off', 'jump', 2.9, 4.2],
    ['h', 'wheeee', 'hang', 0.9, 3.2], ['f', 'come down', 'hang', 3.3, 4.3],
    ['f', 'nba here we go', 'dunk', 2.8, 4.3],
    ['f', 'u ok?', 'fall', 3.0, 4.3],
    ['h', 'hard to breathe', 'air', 1.0, 2.7], ['f', 'mountain mode', 'air', 2.9, 4.4],
    ['h', 'its boiling', 'boil', 0.9, 2.5], ['f', 'its warm soup', 'boil', 2.7, 4.2],
    ['h', 'where are we', 'lost', 0.9, 2.5], ['f', 'no idea', 'lost', 2.7, 4.2],
    ['f', 'where is moon', 'end', 1.0, 2.6], ['h', 'bye moon', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('g = 9.8', W / 2, 440, 96, { weight: 900, color: '#80ed99', alpha: a }); },
    half: (t, ls, a) => { txt('g = ' + lerp(9.8, 4.9, smooth((ls - 0.9) / 0.4)).toFixed(1), W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    weight: (t, ls, a) => { txt(Math.round(lerp(70, 35, smooth((ls - 0.5) / 1.5))) + ' kg', W / 2, 440, 110, { weight: 900, color: '#ffd23f', alpha: a }); },
    jump: (t, ls, a) => { txt('0.5 m  →  1.0 m', W / 2, 440, 84, { weight: 900, color: '#80ed99', alpha: a }); },
    hang: (t, ls, a) => { txt('air time: ' + Math.max(0, Math.min(ls - 0.3, 3.6) * 0.25).toFixed(2) + ' s', W / 2, 440, 76, { weight: 900, color: '#ffd23f', alpha: a }); },
    fall: (t, ls, a) => { txt('impact: 9.9 m/s', W / 2, 440, 76, { weight: 900, color: '#ffd23f', alpha: a }); },
    air: (t, ls, a) => { txt('~50 kPa', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    moon: (t, ls, a) => { txt('1.02 km/s = escape speed', W / 2, 430, 56, { weight: 900, color: '#ff6b6b', alpha: a }); },
    gps: (t, ls, a) => { txt('GPS: no signal', W / 2, 430, 76, { weight: 900, color: '#ff6b6b', alpha: a }); },
    lost: (t, ls, a) => { txt('recalculating...', W / 2, 440, 76, { weight: 900, color: '#ffd23f', alpha: a * (0.6 + 0.4 * Math.sin(ls * 5)) }); },
  },
};
