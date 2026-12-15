/* =====================  sneezing in space  ===================== */
const earthBack = new THREE.Mesh(earthGeo('live'), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); earthBack.scale.setScalar(70); earthBack.position.set(-75, 78, -380); props.add(earthBack);
function addHelmet(p) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 })); p.head.add(h); const bp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.28), M(0xdddddd)); bp.position.set(0, 1.15, -0.34); p.g.add(bp); return h; }
const helH = addHelmet(hero), helF = addHelmet(friend);
const station = new THREE.Group(); props.add(station);
{ station.add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6, 12).rotateZ(Math.PI / 2), M(0xcfcfcf))); for (const x of [-2.6, 2.6]) station.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.2, 1.6).translate(x, 0, 0), M(0x3a5a9a))); station.position.set(7, 5, -26); }
const sneezeP = (() => { const n = 900, r = rng(31), pos = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, sp = 0.15 + r() * 0.35, cone = r() * 0.5; s.push([Math.cos(a) * cone, Math.sin(a) * cone, sp, r()]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdff3ff, size: 5, sizeAttenuation: false, transparent: true, opacity: 0.95 })); m.frustumCulled = false; m.userData = { s, pos, g }; return m; })();
props.add(sneezeP);
// sneeze spray from mouth, in local space of hero, driven by time since start t0; frozen = true -> keep drifting + sparkle
function spray(t, t0, dirZ = 1, speedK = 1) { const { s, pos, g } = sneezeP.userData; hero.head.getWorldPosition(tmp); const o = tmp.clone(); const age = Math.max(0, t - t0); for (let i = 0; i < s.length; i++) { const [dx, dy, sp, ph] = s[i], d = age * sp * 7 * speedK * (0.4 + ph); pos.set([o.x + dx * d * 0.4 + 0.15, o.y - 0.1 + dy * d * 0.4, o.z + 0.3 + d * dirZ], i * 3); } g.attributes.position.needsUpdate = true; sneezeP.visible = age > 0; }
const goo = new THREE.Group(); props.add(goo);
{ const r = rng(2); for (let i = 0; i < 28; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.02 + r() * 0.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0xe6f4ff })); const a = r() * 6.28, e = r() * 0.8; b.position.set(Math.sin(a) * 0.3 * Math.cos(e), Math.sin(e) * 0.28, 0.2 + Math.cos(a) * 0.12 + 0.12); b.userData.d = r(); goo.add(b); } }
const wipe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.2), M(0xffffff)); props.add(wipe);
const SPACE = (extra = {}) => ({ sky: 'dark', skyK: 0.4, lamp: 10, ground: 'none', trees: false, mw: 0.55, cam: [[1.2, 1.3, 5.5], [0.2, 1.2, -6]], hero: { pos: [0, 1.4, 0], ry: 0.4, pose: 'float', head: [-0.1, 0.2, 0] }, friend: { pos: [1.5, 1.2, -0.5], ry: -0.5, pose: 'float' }, ...extra });
const FX = {
  env: {
    orbit: SPACE(), sneeze: SPACE(), speed: SPACE(), count: SPACE(), float: SPACE(), visor: SPACE({ cam: [[0.4, 1.7, 3.2], [0, 1.65, 0]], hero: { pos: [0, 0.2 + 1.2, 0], ry: 0, pose: 'float', head: [0, 0, 0] } }),
    recoil: SPACE(), nosuit: SPACE(), vacuum: SPACE(), freeze: SPACE(), bless: SPACE(), clean: SPACE({ cam: [[0.4, 1.7, 3.2], [0, 1.65, 0]], hero: { pos: [0, 1.2, 0], ry: 0, pose: 'float', head: [0, 0, 0] } }), end: SPACE(),
  },
  field: {},
  space: {},
  bubbles: [
    ['f', 'look at earth', 'orbit', 0.8, 2.3], ['h', 'i feel a sneeze', 'orbit', 2.5, 4.2],
    ['f', 'gross', 'sneeze', 2.8, 4.1], ['h', 'sorry', 'sneeze', 3.0, 4.2],
    ['f', 'that was fast', 'speed', 1.0, 2.6], ['h', 'my bad', 'speed', 2.8, 4.2],
    ['f', 'so many', 'count', 1.0, 2.5], ['h', 'tiny drops', 'count', 2.7, 4.2],
    ['f', 'they float', 'float', 1.0, 2.5], ['h', 'pretty gross', 'float', 2.7, 4.2],
    ['h', 'i cant see', 'visor', 1.5, 3.2], ['h', 'cant wipe it', 'visor', 3.3, 4.5],
    ['f', 'you moved', 'recoil', 1.0, 2.6], ['h', 'did not', 'recoil', 2.8, 4.2],
    ['f', 'dont take it off', 'nosuit', 0.6, 2.2],
    ['f', '...', 'vacuum', 1.2, 2.5], ['h', 'did you hear that', 'vacuum', 2.8, 4.3],
    ['h', 'its boiling', 'freeze', 1.0, 2.5], ['f', 'now frozen', 'freeze', 2.7, 4.2],
    ['f', 'bless you', 'bless', 0.8, 2.3], ['h', 'cant hear u', 'bless', 2.6, 4.2],
    ['f', 'wipe it', 'clean', 0.6, 2.0], ['h', 'thanks', 'clean', 3.0, 4.2],
    ['h', 'ah ah ah', 'end', 1.0, 2.6], ['f', 'not again', 'end', 2.9, 4.3],
  ],
  hud: {
    sneeze: (t, ls, a) => { if (ls < 1.4) txt('AH...', W / 2, 420, 90, { weight: 900, color: '#ffd23f', alpha: a * (0.5 + 0.5 * Math.sin(ls * 12)) }); },
    speed: (t, ls, a) => { const g = smooth((ls - 0.5) / 1.5); txt((20 * g).toFixed(0) + ' m/s', W / 2, 440, 100, { weight: 900, color: '#ffd23f', alpha: a }); },
    count: (t, ls, a) => { const g = smooth((ls - 0.5) / 1.8); txt(Math.round(40000 * g).toLocaleString('en-US'), W / 2, 440, 100, { weight: 900, color: '#9fd6ff', alpha: a }); },
    recoil: (t, ls, a) => { txt('0.1 mm/s', W / 2, 440, 100, { weight: 900, color: '#ffd23f', alpha: a }); },
    nosuit: (t, ls, a) => { const g = clamp((ls - 0.8) / 3.4); txt(Math.max(0, Math.round(15 * (1 - g))) + ' s', W / 2, 450, 130, { weight: 900, color: '#ff6b6b', alpha: a }); if (g > 0.3) { ctx.fillStyle = `rgba(0,0,0,${0.75 * smooth((g - 0.3) / 0.7)})`; ctx.fillRect(0, 0, W, H); } },
    vacuum: (t, ls, a) => { txt('sound: 0 dB', W / 2, 440, 90, { weight: 900, color: '#9fd6ff', alpha: a }); },
    freeze: (t, ls, a) => { txt(ls < 2.0 ? 'boiling...' : 'frozen!', W / 2, 440, 100, { weight: 900, color: ls < 2.0 ? '#ff6b6b' : '#9fd6ff', alpha: a }); },
  },
};
const _all = ['orbit', 'sneeze', 'speed', 'count', 'float', 'visor', 'recoil', 'nosuit', 'vacuum', 'freeze', 'bless', 'clean', 'end'];
for (const k of _all) {
  FX.field[k] = (t, ls, e) => {
    earthBack.visible = true; earthBack.rotation.y = t * 0.02; station.visible = true; station.rotation.z = 0.2 + t * 0.01;
    const drift = 0.05 * Math.sin(t * 0.8); hero.root.position.y += drift; friend.root.position.y -= drift * 0.8; friend.root.rotation.y += 0.05 * Math.sin(t * 0.5);
    helH.visible = k !== 'nosuit' && k !== 'freeze'; helF.visible = true; goo.visible = false; sneezeP.visible = false; wipe.visible = false;
    hero.root.rotation.y += 0.1 * Math.sin(t * 0.6);
    const Ts = st('sneeze') + 1.4;
    if (k === 'orbit') { hero.head.rotation.x = -0.2 - 0.1 * Math.sin(t * 6); }
    if (k === 'sneeze') { const a = ls < 1.4 ? 0 : smooth((ls - 1.4) / 0.15); hero.head.rotation.x = -0.4 * smooth(ls / 1.3) + 0.9 * a * (1 - smooth((ls - 1.7) / 0.6)); hero.root.position.x -= 0.15 * smooth((ls - 1.4) / 2.5); spray(t, Ts, 1, 0.7); sneezeP.visible = ls > 1.4; }
    if (k === 'speed') { spray(t, st('speed') + 0.2, 1, 1.4); }
    if (k === 'count') { spray(t, st('count') + 0.1, 1, 0.5); }
    if (k === 'float') { spray(t, st('float') - 3, 1, 0.12); }
    if (k === 'visor') { goo.visible = true; hero.head.getWorldPosition(tmp); goo.position.copy(tmp); goo.rotation.copy(hero.head.rotation); goo.children.forEach(b => b.visible = ls > 0.4 + b.userData.d * 1.8); }
    if (k === 'recoil') { hero.root.position.x += 0.35 * smooth(ls / 4); }
    if (k === 'nosuit') { hero.head.rotation.x = -0.2; hero.mouth.scale.set(1.5, 2.2, 0.45); hero.root.rotation.z = 0.15 * smooth((ls - 2) / 2); }
    if (k === 'freeze') { spray(t, st('freeze') + 0.2, 1, 0.5); sneezeP.material.color.set(ls < 2.0 ? 0xdff3ff : 0xffffff); sneezeP.material.size = ls < 2.0 ? 5 : 3; }
    if (k === 'bless') { hero.head.rotation.x = -0.1; friend.shR.rotation.set(0, 0, 2.4); }
    if (k === 'clean') { goo.visible = true; hero.head.getWorldPosition(tmp); goo.position.copy(tmp); goo.rotation.copy(hero.head.rotation); const w = smooth((ls - 0.8) / 2.6); goo.children.forEach(b => b.visible = b.userData.d > w); wipe.visible = true; wipe.position.set(tmp.x - 0.3 + 0.6 * w + 0.1 * Math.sin(ls * 9), tmp.y + 0.05 * Math.sin(ls * 7), tmp.z + 0.42); }
    if (k === 'end') { hero.head.rotation.x = -0.4 - 0.1 * Math.sin(t * 5); }
  };
}
