/* =====================  dig forever  ===================== */
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a120a })); hole.position.set(0.4, 0.02, -1.2); props.add(hole);
const pile = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.9, 10).translate(0, 0.45, 0), M(0x6b4f33)); pile.position.set(-1.8, 0, -1.8); props.add(pile);
const shovel = new THREE.Group(); props.add(shovel);
{ shovel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6).translate(0, 0.65, 0), M(0x8a5a2b))); shovel.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.04).translate(0, -0.15, 0), M(0x999999))); }
const clods = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), M(0x6b4f33)); props.add(m); return m; });
const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.4, 16).translate(0, 0.2, 0), M(0x777777)); pipe.position.set(0.3, 0, -1.5); props.add(pipe);
const pipeTop = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x050505 })); props.add(pipeTop);
const heatGlow = glowSprite(0xff5a1f, 3); props.add(heatGlow);
const zzz = glowSprite(0xffffff, 0.3); props.add(zzz);
// cross-section (space scene)
const CR = 2.0, cy = 0.55;
const xsec = new THREE.Group(); sprops.add(xsec);
const disc = (r, c, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: c })); m.position.z = z; xsec.add(m); return m; };
disc(CR, 0x8a6a45, 0); disc(CR * 0.94, 0xd9692b, 0.01); disc(CR * 3480 / 6371, 0xf2a93b, 0.02); disc(CR * 1220 / 6371, 0xfff1a8, 0.03);
xsec.position.set(0, cy, 0);
const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.01), new THREE.MeshBasicMaterial({ color: 0x111111 })); sprops.add(shaft);
const digger = glowSprite(0xffffff, 0.35); sprops.add(digger);
// depth (km) -> y on disc; crust drawn 6% thick so stretch the first 35 km
const depthY = d => { const f = d <= 35 ? (d / 35) * 0.06 : 0.06 + (d - 35) / (6371 - 35) * 0.94; return cy + CR - f * CR; };
function dig(d) { xsec.visible = shaft.visible = digger.visible = true; const y = depthY(d); digger.position.set(0, y, 0.1); shaft.scale.y = cy + CR - y + 0.001; shaft.position.set(0, (cy + CR + y) / 2, 0.08); }
const XCAM = { earth: { hide: true }, amb: [0xffffff, 1], cam: [[0, -0.31, 13.2], [0, -0.31, 0]] };
const yard = (extra = {}) => ({ sky: 'day', ground: 'grass', cam: 'level', ...extra });
const FX = {
  env: {
    start: yard({ hero: { pos: [-0.6, 1, 0.3], ry: 0.5 }, friend: { pos: [1.6, 1, -0.2], ry: -0.5 } }),
    go: yard({ hero: { pos: [-0.4, 1, 0.1], ry: 0.6, pose: 'flail' }, friend: { pos: [1.7, 1, -0.2], ry: -0.5, pose: 'up' } }),
    kola: yard({ ground: 'rock', trees: false, hero: { pos: [-0.8, 1, 0.3], ry: 0.5, head: [0.4, 0.3, 0] }, friend: { pos: [1.4, 1, -0.1], ry: -0.6, head: [0.4, -0.3, 0] } }),
    hot: yard({ ground: 'rock', trees: false, hero: { pos: [-0.8, 1, 0.3], ry: 0.5, pose: 'flail' }, friend: { pos: [1.4, 1, -0.1], ry: -0.6, pose: 'cold' } }),
    crust: { sp: { ...XCAM } }, press: { sp: { ...XCAM } }, mantle: { sp: { ...XCAM } }, outer: { sp: { ...XCAM } }, inner: { sp: { ...XCAM } }, centre: { sp: { ...XCAM } },
    time: yard({ sky: 'dusk', hero: { pos: [-0.4, 1, 0.1], ry: 0.6, pose: 'flail' }, friend: { pos: [1.7, 1, -0.2], ry: -0.5, pose: 'sit' } }),
    other: { sky: 'day', ground: 'none', sea: 0.75, trees: false, cam: 'level', hero: { pos: [-0.3, 1, 0.3], ry: 0.4, pose: 'flail' }, friend: { pos: [1.4, 1, -0.4], ry: -0.4, pose: 'float' } },
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'level', hero: { pos: [-0.6, 1, 0.3], ry: 0.5, pose: 'sit' }, friend: { pos: [1.4, 1, -0.2], ry: -0.5 } },
  },
  field: {
    start: () => { hole.visible = true; hole.scale.setScalar(0.25); shovel.visible = true; shovel.position.set(-0.1, 1.1, 0.5); shovel.rotation.set(0, 0, 0.3); },
    go: (t, ls) => { hole.visible = pile.visible = shovel.visible = true; hole.scale.setScalar(0.6); pile.scale.setScalar(0.4 + 0.3 * smooth(ls / 4)); shovel.position.set(0.1, 1.0 + 0.2 * Math.sin(t * 10), 0.4); shovel.rotation.set(0.4 * Math.sin(t * 10), 0, 0.5); clods.forEach((c, i) => { const p = ((t * 1.3 + i / 10) % 1); c.visible = true; c.position.set(lerp(0.4, -1.8, p), 0.2 + 2.6 * p * (1 - p) * 2, lerp(-1.2, -1.8, p)); }); },
    kola: () => { pipe.visible = pipeTop.visible = true; pipeTop.position.set(0.3, 0.41, -1.5); },
    hot: (t) => { pipe.visible = pipeTop.visible = heatGlow.visible = true; pipeTop.position.set(0.3, 0.41, -1.5); heatGlow.position.set(0.3, 0.9 + 0.1 * Math.sin(t * 7), -1.5); },
    time: (t) => { hole.visible = pile.visible = shovel.visible = true; hole.scale.setScalar(0.6); pile.scale.setScalar(0.8); shovel.position.set(0.1, 1.0 + 0.2 * Math.sin(t * 10), 0.4); shovel.rotation.set(0.4 * Math.sin(t * 10), 0, 0.5); },
    end: (t) => { hole.visible = shovel.visible = true; hole.scale.setScalar(0.35); shovel.position.set(-1.1, 0.1, 0.8); shovel.rotation.set(0, 0, 1.5); zzz.visible = true; zzz.position.set(-0.5, 2.3 + ((t * 0.5) % 1), 0.3); },
  },
  space: {
    crust: (t, ls) => dig(35 * smooth(ls / 3)),
    press: (t, ls) => dig(lerp(35, 100, smooth(ls / 3))),
    mantle: (t, ls) => dig(lerp(100, 2900, smooth(ls / 3.5))),
    outer: (t, ls) => dig(lerp(2900, 5150, smooth(ls / 3.5))),
    inner: (t, ls) => dig(lerp(5150, 6000, smooth(ls / 3.5))),
    centre: (t, ls) => dig(lerp(6000, 6371, smooth(ls / 2))),
  },
  bubbles: [
    ['h', 'see u in australia', 'start', 0.8, 2.6], ['f', 'thats not how', 'start', 2.8, 4.2],
    ['f', 'go go go', 'go', 2.6, 4.0],
    ['h', 'thats tiny', 'kola', 0.9, 2.5], ['f', '12 km tiny', 'kola', 2.7, 4.2],
    ['h', 'hot hot hot', 'hot', 0.9, 2.5], ['f', 'nope', 'hot', 2.8, 4.1],
    ['h', 'my back hurts', 'time', 0.9, 2.5], ['f', '729 years left', 'time', 2.7, 4.3],
    ['h', 'i made it', 'other', 0.9, 2.5], ['f', 'its wet here', 'other', 2.7, 4.3],
    ['h', 'zzz', 'end', 1.2, 2.8], ['f', 'legend', 'end', 3.0, 4.2],
  ],
  hud: {
    start: (t, ls, a) => { txt('depth: 0 km', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
    go: (t, ls, a) => { txt('depth: ' + (0.002 * smooth(ls / 4)).toFixed(3) + ' km', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
    kola: (t, ls, a) => { txt('drilled 1970-1989', W / 2, 440, 60, { weight: 900, color: '#9fd6ff', alpha: a }); },
    hot: (t, ls, a) => { txt('180 °C', W / 2, 440, 96, { weight: 900, color: '#ff6b6b', alpha: a }); },
    crust: (t, ls, a) => { txt('CRUST', W / 2, 400, 64, { weight: 900, color: '#d9b26f', alpha: a }); },
    press: (t, ls, a) => { txt('5 elephants / fingernail', W / 2, 400, 56, { weight: 900, color: '#ff6b6b', alpha: a }); },
    mantle: (t, ls, a) => { txt('MANTLE', W / 2, 400, 64, { weight: 900, color: '#ff9f6b', alpha: a }); },
    outer: (t, ls, a) => { txt('OUTER CORE', W / 2, 400, 64, { weight: 900, color: '#ffd23f', alpha: a }); },
    inner: (t, ls, a) => { txt('INNER CORE', W / 2, 400, 64, { weight: 900, color: '#fff1a8', alpha: a }); },
    centre: (t, ls, a) => { txt('you are here', W / 2, 400, 60, { weight: 900, color: '#80ed99', alpha: a }); },
    time: (t, ls, a) => { txt('year ' + Math.round(730 * smooth(ls / 3.5)), W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    other: (t, ls, a) => { txt('12,742 km later', W / 2, 440, 72, { weight: 900, color: '#9fd6ff', alpha: a }); },
    end: (t, ls, a) => { txt('depth: 0.0003 km', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
