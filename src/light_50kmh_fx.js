/* =====================  slow light  ===================== */
const pulse = glowSprite(0xfff3b0, 1.6); props.add(pulse);
const pulse2 = glowSprite(0x9fd6ff, 1.2); props.add(pulse2);
const lampPost = new THREE.Group(); props.add(lampPost);
{ lampPost.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8).translate(0, 1.6, 0), M(0x333333))); lampPost.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10).translate(0, 3.3, 0), new THREE.MeshBasicMaterial({ color: 0xfff1a8 }))); lampPost.position.set(-3, 0, -6); }
const mirrorP = new THREE.Group(); props.add(mirrorP);
{ mirrorP.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.08).translate(0, 1.3, 0), new THREE.MeshStandardMaterial({ color: 0xcfe8f5, roughness: 0.05, metalness: 0.6 }))); mirrorP.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.05).translate(0, 1.3, -0.05), M(0x6b4a2b))); mirrorP.position.set(2.4, 0, -1.2); mirrorP.rotation.y = -0.6; }
const car = makeCar(0xd62828); props.add(car);
const bike = new THREE.Group(); props.add(bike);
{ for (const x of [-0.6, 0.6]) bike.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 20).translate(x, 0.4, 0), M(0x222222))); bike.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.08).translate(0, 0.75, 0), M(0x2a9d8f))); bike.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.3).translate(0, 1.4, 0), M(0xffb703))); bike.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8).translate(0.05, 2.05, 0), M(0xf1c27d))); }
const phone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.02), M(0x111111)); props.add(phone);
const atomG = new THREE.Group(); props.add(atomG);
{ atomG.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), M(0xe63946))); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.02, 6, 40), M(0x9fd6ff)); r.rotation.set(i * 1.05, i * 0.6, 0); atomG.add(r); } atomG.position.set(0.6, 3.2, -1.5); }
const shooting = Array.from({ length: 3 }, (_, i) => { const s = glowSprite(0xffffff, 0.7); props.add(s); return s; });
const sunCam = [[0, 0.3, 6.8], [0, -0.45, 0]];
const FX = {
  env: {
    normal: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4 }, friend: { pos: [0.8, 1, -0.3], ry: -0.4 } },
    slow: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'flail' }, friend: { pos: [0.8, 1, -0.3], ry: -0.4, pose: 'flail' } },
    late: (ls) => ({ sky: 'day', cam: [[0, 2.4, 10], [0, 1.4, -3]], hero: { pos: [-2.1, 1, -2], ry: 1.2, pose: ls > 0.6 && ls < 2.0 ? 'up' : 'stand' }, friend: { pos: [2.1, 1, -2.4], ry: -1.3, pose: ls > 1.6 && ls < 3.0 ? 'up' : 'stand' } }),
    mirror: { sky: 'day', skyCol: 0xcfe8ef, ground: 0xdfe6ea, trees: false, cam: 'level', hero: { pos: [0.6, 1, 0.6], ry: 2.4, head: [0, 0, 0] }, friend: { pos: [-0.8, 1, -0.2], ry: 0.4 } },
    limit: { sky: 'day', ground: 'road', trees: false, cam: [[1.5, 2.2, 8], [0, 1, -3]], hero: { pos: [-2, 1, 1.5], ry: 0.6 }, friend: { pos: [-0.8, 1, 1.8], ry: 0.2, pose: 'cold' } },
    jog: { sky: 'day', cam: 'wide', hero: { pos: [0, 1, 0], ry: 1.57, pose: 'flail' }, friend: { pos: [2.2, 1, -1.5], ry: -0.6 } },
    bike: { sky: 'day', ground: 'road', trees: false, cam: [[1.5, 2.2, 8], [0, 1, -3]], hero: { pos: [-2.6, 1, 1.8], ry: 0.6, pose: 'cold' }, friend: { pos: [-1.4, 1, 2.0], ry: 0.2 } },
    blue: (ls) => ({ sky: 'dusk', cam: 'level', hero: { pos: [lerp(1.2, -1.4, smooth(ls / 4)), 1, lerp(1, -3, smooth(ls / 4))], ry: Math.PI + 0.6, pose: 'flail' }, friend: { pos: [1.6, 1, 0.4], ry: -0.4 } }),
    sun: (ls) => ({ sp: { earth: { v: 'live', s: 1 }, sun: [2.8 * (1 - smooth((ls - 1.5) / 2.5)) + 0.15, [-6, 3, 6]], amb: [0x7f93c9, 0.35], cam: [[0, 0.3, 6.8], [0, -0.45, 0]] } }),
    moon: { sp: { earth: { v: 'live', s: 0.9, pos: [-0.7, -1.0, 0] }, moon: { pos: [1.2, 0.5, -1], s: 0.3 }, cam: [[0, 0.3, 7.5], [0, 0, 0]] } },
    call: { sky: 'day', cam: 'level', hero: { pos: [-0.2, 1, 0.4], ry: 0.4, arms: [[-2.6, 0, -0.2], [0, 0, 0.12]] }, friend: { pos: [1.3, 1, -0.2], ry: -0.4, pose: 'sit' } },
    atoms: { sky: 'day', cam: 'level', hero: { pos: [-0.6, 1, 0.2], ry: 0.4, pose: 'cold', head: [-0.5, 0.2, 0] }, friend: { pos: [1.4, 1, -0.3], ry: -0.4, head: [-0.5, 0, 0] } },
    end: { sky: 'night', skyK: 0.7, lamp: 12, mw: 0.4, cam: 'sky', hero: {}, friend: {} },
  },
  field: {
    normal: (t) => { pulse.visible = true; pulse.position.set(((t * 60) % 40) - 20, 2.2, -4); },
    slow: (t, ls) => { pulse.visible = true; pulse.position.set(lerp(-6, 4, smooth(ls / 4.2)), 2.2, -4); },
    late: (t, ls) => { pulse.visible = true; const p = ((ls - 0.6) % 1.6) / 1.0; pulse.position.set(lerp(-1.8, 1.8, clamp(p)), 2.6, -2.2); pulse.material.opacity = ls > 0.6 && p < 1 ? 1 : 0; },
    mirror: () => { mirrorP.visible = true; },
    limit: (t, ls) => { car.visible = true; car.position.set(lerp(-4.5, 4.5, (ls / 4.4)), 0, -2.5); car.rotation.y = 0; },
    jog: () => {},
    bike: (t, ls) => { bike.visible = true; bike.position.set(lerp(-3.5, 3.5, ls / 4.6), 0, -1.5); bike.scale.set(0.6, 1, 1); },
    blue: () => { lampPost.visible = true; },
    call: () => { phone.visible = true; hero.hand?.getWorldPosition?.(tmp); phone.position.set(-0.25, 2.35, 0.55); },
    atoms: (t) => { atomG.visible = true; atomG.rotation.set(t * 0.7, t * 1.3, Math.sin(t * 9) * 0.3); atomG.children.forEach((c, i) => { if (i) c.scale.setScalar(1 + 0.12 * Math.sin(t * 13 + i)); }); },
    end: (t) => { shooting.forEach((s, i) => { s.visible = true; s.position.set(-20 + ((t * 2 + i * 9) % 40), 14 + i * 3, -30); }); },
  },
  space: {},
  bubbles: [
    ['h', 'light is fast', 'normal', 0.8, 2.3], ['f', 'very fast', 'normal', 2.5, 4.1],
    ['f', 'i can see it move', 'slow', 2.3, 4.2],
    ['h', 'hi', 'late', 0.4, 1.4], ['f', '...hi?', 'late', 2.0, 3.2], ['h', 'rude', 'late', 3.3, 4.3],
    ['h', 'copy me', 'mirror', 0.8, 2.3], ['f', 'it is you', 'mirror', 2.5, 4.0],
    ['f', 'cars cant pass it', 'limit', 1.0, 2.7], ['h', 'police love it', 'limit', 2.9, 4.3],
    ['h', 'im time traveling', 'jog', 0.9, 2.6], ['f', 'by 5%', 'jog', 2.8, 4.2],
    ['f', 'he got flat', 'bike', 2.9, 4.4],
    ['h', 'it turned blue', 'blue', 1.0, 2.6], ['f', 'walk back', 'blue', 2.8, 4.2],
    ['h', 'hello??', 'call', 0.8, 2.3], ['f', 'wait 10 hours', 'call', 2.5, 4.2],
    ['f', 'uh oh', 'atoms', 0.8, 2.0], ['h', 'shh dont tell', 'atoms', 2.6, 4.3],
    ['h', 'nice and slow', 'end', 1.0, 2.6], ['f', 'zero tickets', 'end', 2.9, 4.2],
  ],
  hud: {
    normal: (t, ls, a) => { txt('Earth laps per second', W / 2, 410, 44, { weight: 800, color: '#eee', alpha: a }); txt((7.5 * smooth((ls - 0.5) / 2)).toFixed(1), W / 2, 500, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    slow: (t, ls, a) => { txt('13.9 m/s', W / 2, 440, 96, { weight: 900, color: '#ffd23f', alpha: a }); },
    late: (t, ls, a) => { txt('delay ' + (smooth((ls - 0.6) / 1.0) * 1.0).toFixed(2) + ' s', W / 2, 440, 84, { weight: 900, color: '#ffd23f', alpha: a }); },
    mirror: (t, ls, a) => { txt('2 m there and back', W / 2, 440, 56, { weight: 900, color: '#9fd6ff', alpha: a }); },
    limit: (t, ls, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d62828'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(W / 2, 470, 95, 0, 6.29); ctx.fill(); ctx.stroke(); ctx.restore(); txt('50', W / 2, 470, 96, { weight: 900, color: '#111', stroke: false, alpha: a }); },
    jog: (t, ls, a) => { txt('your clock x0.954', W / 2, 440, 64, { weight: 900, color: '#ffd23f', alpha: a }); },
    bike: (t, ls, a) => { txt('80% of light speed', W / 2, 440, 64, { weight: 900, color: '#ff6b6b', alpha: a }); },
    blue: (t, ls, a) => { const g = smooth(ls / 3); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = `rgb(${Math.round(lerp(255, 150, g))},${Math.round(lerp(220, 200, g))},${Math.round(lerp(120, 255, g))})`; ctx.beginPath(); ctx.arc(W / 2, 460, 70, 0, 6.29); ctx.fill(); ctx.restore(); },
    sun: (t, ls, a) => { txt('sky goes dark', W / 2, 430, 64, { weight: 900, color: '#ff6b6b', alpha: smooth((ls - 2) / 0.5) }); },
    moon: (t, ls, a) => { txt('384,000 km at 50 km/h', W / 2, 430, 56, { weight: 900, color: '#9fd6ff', alpha: a }); },
    call: (t, ls, a) => { txt('ringing... ' + Math.floor(ls * 2) + ' h', W / 2, 440, 72, { weight: 900, color: '#ffd23f', alpha: a }); },
    atoms: (t, ls, a) => { txt('chemistry.exe has stopped', W / 2, 440, 54, { weight: 900, color: '#ff6b6b', alpha: a }); },
  },
};
