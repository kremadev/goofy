/* =====================  space elevator  ===================== */
const cableF = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1200, 6).translate(0, 600, 0), new THREE.MeshBasicMaterial({ color: 0x222222, fog: false })); cableF.position.set(1.5, 0, -6); props.add(cableF);
const baseSt = new THREE.Group(); props.add(baseSt);
{ baseSt.add(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 1.2, 12).translate(0, 0.6, 0), M(0xcccccc))); baseSt.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 1.4).translate(0, 2.4, 0), M(0xe63946))); baseSt.position.set(1.5, 0, -6); }
const car = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), M(0xffd23f)); props.add(car);
const brokenTop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 10, 6).translate(0, 5, 0), new THREE.MeshBasicMaterial({ color: 0x777777 })); props.add(brokenTop);
const musicNote = Array.from({ length: 3 }, () => { const s = glowSprite(0xffd23f, 0.35); props.add(s); return s; });
// space: earth sideways (tilt 90) so the equator is at the top; cable goes up
const ER = 0.6, EY = -2.6, kmToY = km => EY + ER * (6371 + km) / 6371;
const cable = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1, 0.025), new THREE.MeshBasicMaterial({ color: 0xdddddd })); sprops.add(cable);
const climber = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), new THREE.MeshBasicMaterial({ color: 0xffd23f })); sprops.add(climber);
const station = new THREE.Group(); sprops.add(station);
{ station.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.3), new THREE.MeshBasicMaterial({ color: 0xcccccc }))); for (const x of [-0.45, 0.45]) station.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, 0.22).translate(x, 0, 0), new THREE.MeshBasicMaterial({ color: 0x3a5a9a }))); }
const ballS = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff6b2c })); sprops.add(ballS);
const belt = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.35, 12, 48), new THREE.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: 0.25 })); sprops.add(belt);
const fallCable = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.02, 0.012, 6, 96, 1), new THREE.MeshBasicMaterial({ color: 0xdddddd })); sprops.add(fallCable);
function showCable(topKm = 100000) { cable.visible = true; const y0 = EY + ER, y1 = kmToY(topKm); cable.scale.y = y1 - y0; cable.position.set(0, (y0 + y1) / 2, 0); }
function climbTo(km) { climber.visible = true; climber.position.set(0, kmToY(km), 0.05); }
const SP = (extra = {}) => ({ sp: { earth: { v: 'live', s: ER, pos: [0, EY, 0], tilt: 90, spin: 0.15 }, cam: [[0, 0.2, 9.5], [0, 0.2, 0]], ...extra } });
const FX = {
  env: {
    base: { sky: 'day', ground: 'sand', cam: [[0, 1.6, 9], [1, 6, -6]], hero: { pos: [-1.2, 1, 1.5], ry: 0.4, head: [-0.5, 0.3, 0] }, friend: { pos: [0.2, 1, 1.2], ry: 0.1, head: [-0.5, 0, 0] } },
    ride: { sky: 'day', ground: 'sand', cam: [[0, 1.6, 9], [1, 6, -6]], hero: { pos: [-1.2, 1, 1.5], ry: 0.4, pose: 'up' }, friend: { pos: [0.2, 1, 1.2], ry: 0.1, pose: 'flail' } },
    speed: SP(), space: SP(), weight: SP(), geo: SP(), ball: SP(), higher: SP(),
    view: { sp: { earth: { v: 'live', s: 1, tilt: 23.4 }, cam: [[0, 0, 6.6], [0, 0, 0]] } },
    steel: { sky: 'day', ground: 'sand', cam: [[0, 1.6, 9], [1, 5, -6]], hero: { pos: [-1.2, 1, 1.5], ry: 0.4, pose: 'flail' }, friend: { pos: [0.2, 1, 1.2], ry: 0.1, pose: 'cold' } },
    belts: SP(), snap: SP(),
    end: { sky: 'dusk', ground: 'sand', cam: [[0, 1.6, 9], [1, 3.5, -6]], hero: { pos: [-1.2, 1, 1.5], ry: 0.4, pose: 'sit' }, friend: { pos: [0.2, 1, 1.2], ry: 0.1, pose: 'cold' } },
  },
  field: {
    base: () => { cableF.visible = baseSt.visible = true; },
    ride: (t, ls) => { cableF.visible = baseSt.visible = car.visible = true; car.position.set(1.5, 4.3 + Math.max(0, ls - 0.9) ** 2 * 1.4, -6); },
    steel: (t, ls) => { baseSt.visible = brokenTop.visible = true; brokenTop.position.set(1.5, Math.max(3.6, 3.6 + 12 - 4.9 * Math.max(0, ls - 1.2) ** 2 * 2), -6); brokenTop.rotation.z = Math.max(0, ls - 1.2) * 0.4; },
    end: (t, ls) => { cableF.visible = baseSt.visible = car.visible = true; car.position.set(1.5, 8, -6); musicNote.forEach((s, i) => { s.visible = true; s.position.set(1.0 + i * 0.5, 9 + ((t * 0.7 + i / 3) % 1) * 2, -5.5); }); },
  },
  space: {
    speed: (t, ls) => { showCable(); climbTo(35786 * smooth(ls / 4.2)); },
    space: (t, ls) => { showCable(); climbTo(100 * smooth(ls / 2)); },
    weight: (t, ls) => { showCable(); climbTo(6400 * smooth(ls / 2.5)); },
    geo: (t, ls) => { showCable(); climbTo(35786); station.visible = true; station.position.set(0, kmToY(35786), 0.05); },
    ball: (t, ls) => { showCable(); station.visible = true; station.position.set(0, kmToY(35786), 0.05); ballS.visible = true; ballS.position.set(0.3, kmToY(35786) + 0.02 * Math.sin(t * 2), 0.1); },
    higher: (t, ls) => { showCable(); station.visible = true; station.position.set(0, kmToY(35786), 0.05); ballS.visible = true; const f = Math.max(0, ls - 1.0); ballS.position.set(0.1 + f * f * 0.5 + f * 0.3, kmToY(47000) + f * 0.25, 0.1); climbTo(47000); },
    belts: (t, ls) => { showCable(); belt.visible = true; belt.position.set(0, EY, 0); belt.rotation.set(0, 0, 0); climbTo(lerp(1000, 20000, smooth(ls / 4))); },
    snap: (t, ls) => { const y0 = kmToY(35786); if (ls < 1.2) showCable(); else { showCable(35786); cable.scale.y *= Math.max(0.02, 1 - smooth((ls - 1.2) / 2.5)); cable.position.y = EY + ER + cable.scale.y / 2; fallCable.visible = true; fallCable.position.set(0, EY, 0.0); fallCable.rotation.set(0, 0, Math.PI / 2 - smooth((ls - 1.2) / 2.5) * 1.4); fallCable.geometry.parameters; } station.visible = true; station.position.set(0, y0 + (ls > 1.2 ? (ls - 1.2) * 0.1 : 0), 0.05); },
  },
  bubbles: [
    ['h', 'nice', 'base', 0.8, 2.3], ['f', 'where is the top', 'base', 2.5, 4.1],
    ['f', 'wait for me', 'ride', 2.6, 4.0],
    ['h', 'boing', 'steel', 2.0, 3.2], ['f', 'well', 'steel', 3.3, 4.4],
    ['f', 'is it moving', 'end', 1.0, 2.6], ['h', 'yes. slowly.', 'end', 2.9, 4.2],
  ],
  hud: {
    base: (t, ls, a) => { txt('length: ~100,000 km', W / 2, 440, 64, { weight: 900, color: '#ffd23f', alpha: a }); },
    speed: (t, ls, a) => { txt('day ' + (7.5 * smooth(ls / 4.2)).toFixed(1), W / 2, 430, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    space: (t, ls, a) => { txt('97%', W / 2, 430, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    weight: (t, ls, a) => { txt(Math.round(lerp(97, 24, smooth(ls / 2.5))) + '%', W / 2, 430, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    geo: (t, ls, a) => { txt('0%', W / 2, 430, 110, { weight: 900, color: '#80ed99', alpha: a }); },
    higher: (t, ls, a) => { txt('bye ball', W / 2, 430, 96, { weight: 900, color: '#ff6b6b', alpha: smooth((ls - 1.2) / 0.3) }); },
    view: (t, ls, a) => { txt('the whole planet, at once', W / 2, 430, 60, { weight: 900, color: '#9fd6ff', alpha: a }); },
    steel: (t, ls, a) => { txt('steel: snaps', W / 2, 440, 84, { weight: 900, color: '#ff6b6b', alpha: a }); },
    belts: (t, ls, a) => { txt('☢ shielding on', W / 2, 430, 84, { weight: 900, color: '#c77dff', alpha: a }); },
    end: (t, ls, a) => { txt('ETA: 7 days 11 h', W / 2, 440, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
  },
};
