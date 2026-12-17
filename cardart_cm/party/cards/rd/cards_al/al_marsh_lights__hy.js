'use strict';
// Marsh Lights (al_marsh_lights). Chain: in the fen, the alchemist leans on his crook staff, a lantern hanging from its
// hook with its little door open -> out of it drift the marsh lights, pale cold green flames, one after another ->
// each settles on a sick foe standing in the black fen water and burns there on its hood, guttering (Apply Volatile
// Fire to every foe that has Toxin) -> their light lies in the water.
// Stance STAFF (new): full figure, standing; near arm hanging; far fist at the chest on the upright staff planted
// beside him.
// Anchors: the floor (the fen's edge) at y = 590; his feet measured onto it; the far fist is solved to a point ahead of
// his chest; the staff is drawn THROUGH the measured fist, its foot on the floor and its crook above his head; the
// lantern hangs plumb from the crook's measured hook; the wisps' paths start at the lantern's open door and end on
// each foe's measured crown, where its flame burns; the reflections lie in the pool under each flame.
// Layers: the fen pool -> reflections of the flames -> floor shadows -> the foes -> their sores -> the flames on their
// hoods -> foe eyes -> the alchemist -> the staff -> the lantern -> his far fist again -> the wisps in flight.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_marsh_lights', { land: [700, 200] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 590;
  // ---- the fen pool the foes stand in, and the foes
  const xs = [620, 800, 980], hs = [360, 390, 350];
  A.pool(C, [800, floorY + 8], 360, 22, { glow: '#8ae8b0', body: '#0e1a16', lit: '#3a5a4c' });
  const FS = xs.map((x, i) => hy.foe(C, i === 1 ? 'stand' : 'stand', { at: [x, floorY + 14], h: hs[i] }));
  // the reflections of the flames, broken by ripples
  FS.forEach(F => { const x = F.head[0]; C.raw(`<ellipse cx="${f(x)}" cy="${f(floorY + 12)}" rx="26" ry="6" fill="#a8ffcc" opacity="0.45" filter="${A.blurF(C, 3)}"/><path d="M${f(x - 20)},${f(floorY + 10)}h40M${f(x - 12)},${f(floorY + 16)}h26" stroke="#c8ffe0" stroke-width="2" opacity="0.7"/>`); });
  // their sickness: a swelling or two on each
  FS.forEach((F, i) => { const y = F.chest[1] + 20 + i * 10, a = A.frontAt(F, y), b = A.frontAt(F, y, true); A.bubo(C, [a.p[0] + (b.p[0] - a.p[0]) * 0.4, y], 14 + (i % 2) * 4, { ripe: 0.4, lx: -1 }); });
  // the flames burning on their hoods
  FS.forEach((F, i) => A.wispFire(C, [F.top[0] + 2, F.top[1] + 14], 42, 74 + i * 8));
  FS.forEach(F => A.foeEyes(C, F));
  // ---- the alchemist at the left, leaning on the staff
  const scale = 0.92, base = { head: 4, torso: 3 }, o0 = { scale, hide: ['flask'], hand: 'hand_f' };
  const R00 = A.hero(C, base, Object.assign({ at: [180, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [180, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), shf = R0.J('upperarm_f');
  const bn = A.reach(C, base, 'n', [hip[0] - 2, hip[1] + 44], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const bf = A.reach(C, bn.pose, 'f', [shf[0] + 92, shf[1] + 56], o, { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bf.pose, o), ff = R.fist('f');
  P.ground(C, hip[0] + 30, 210, floorY + 4, 0.55);
  R.put();
  // the staff: plumb through the fist, foot on the floor, crook above
  const foot = [ff[0] + 4, floorY + 2], topY = 96, sx = t => foot[0] + (ff[0] - foot[0]) * (foot[1] - t) / Math.max(1, foot[1] - ff[1]);
  const crk = [[sx(topY + 20), topY + 20], [sx(topY), topY - 4], [sx(topY) + 14, topY - 30], [sx(topY) + 40, topY - 36], [sx(topY) + 60, topY - 20], [sx(topY) + 62, topY + 2], [sx(topY) + 54, topY + 16]];
  A.tube(C, [foot, [sx((foot[1] + topY) / 2), (foot[1] + topY) / 2], [sx(topY + 20), topY + 20]], 12, 11, { col: '#6a4a2a', dark: '#1e1008', lite: '#b08a5a', spec: '#f0dcc0', w: 2.6, bands: 10 });
  A.tube(C, crk, 11, 9, { col: '#6a4a2a', dark: '#1e1008', lite: '#b08a5a', spec: '#f0dcc0', w: 2.6, bands: 10, cap: 'round' });
  // the lantern hangs plumb from the hook's end by its ring
  const hook = crk[crk.length - 1], ringC = [hook[0], hook[1] + 8], Lt = [hook[0], hook[1] + 12], lw = 48, lh = 68;   // the cap's tip sits in the ring
  C.raw(`<circle cx="${f(ringC[0])}" cy="${f(ringC[1])}" r="8" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="${f(ringC[0])}" cy="${f(ringC[1])}" r="8" fill="none" stroke="#7a7e84" stroke-width="2"/>`);
  { const x = Lt[0], y = Lt[1];
    C.raw(`<circle cx="${f(x)}" cy="${f(y + lh * 0.55)}" r="70" fill="#b8ffd8" opacity="0.3" filter="${A.blurF(C, 18)}"/>`);
    // cap: a cone with a rim; body: four panes in an iron frame, the near-right pane swung open as a door
    C.raw(`<path d="${poly([[x - lw * 0.6, y + 14], [x, y - 6], [x + lw * 0.6, y + 14]])}" fill="#3a3e44" stroke="${INK}" stroke-width="2.6"/><path d="M${f(x - lw * 0.62)},${f(y + 15)}h${f(lw * 1.24)}" stroke="${INK}" stroke-width="5"/><path d="M${f(x - 6)},${f(y + 2)}l8,4" stroke="#9aa0a6" stroke-width="2"/>`);
    const gl = 'lg' + C.id_(); C.def(`<radialGradient id="${gl}" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#c8ffe0"/><stop offset="1" stop-color="#4ab87c"/></radialGradient>`);
    C.raw(`<rect x="${f(x - lw / 2)}" y="${f(y + 16)}" width="${lw}" height="${lh - 22}" fill="url(#${gl})" stroke="${INK}" stroke-width="3"/><path d="M${f(x)},${f(y + 16)}v${lh - 22}" stroke="#2a2e34" stroke-width="3"/>`);
    A.wispFire(C, [x - 8, y + lh - 10], 14, 22);
    C.raw(`<path d="${poly([[x - lw * 0.56, y + lh - 6], [x + lw * 0.56, y + lh - 6], [x + lw * 0.4, y + lh + 4], [x - lw * 0.4, y + lh + 4]])}" fill="#3a3e44" stroke="${INK}" stroke-width="2.6"/>`);
    // the open door: the right-hand pane swung out toward the foes on its hinge
    C.raw(`<path d="${poly([[x + lw / 2, y + 16], [x + lw / 2 + 24, y + 22], [x + lw / 2 + 24, y + lh - 2], [x + lw / 2, y + lh - 6]])}" fill="#d8ffe8" fill-opacity="0.25" stroke="${INK}" stroke-width="2.6"/><path d="M${f(x + lw / 2 + 6)},${f(y + 24)}v${lh - 34}" stroke="#ffffff" stroke-width="1.6" opacity="0.6"/>`); }
  require('../rig').rigFig(C, 'alchemist', bf.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_f'] });
  // ---- the marsh lights drifting out of the door to the foes, one after another, small and wavering
  const door = [Lt[0] + lw / 2 + 26, Lt[1] + lh * 0.55];
  // (one still leaving the door, two strung out on their way at different heights and sizes, each with a faint wake)
  for (const [i, t, w2, h2, lift] of [[0, 0.18, 12, 20, 30], [1, 0.52, 18, 30, 90], [2, 0.38, 14, 24, 150]]) { const F = FS[i], end = [F.top[0], F.top[1] - 20], mid = [(door[0] + end[0]) / 2, Math.min(door[1], end[1]) - lift], Bz = tt => [(1 - tt) * (1 - tt) * door[0] + 2 * tt * (1 - tt) * mid[0] + tt * tt * end[0], (1 - tt) * (1 - tt) * door[1] + 2 * tt * (1 - tt) * mid[1] + tt * tt * end[1]];
    const q = Bz(t), wk = [0.02, 0.06, 0.1, 0.14].map(d => Bz(Math.max(0, t - d)));
    C.raw(`<path d="${smooth([...wk.reverse(), q], false, 0.8)}" stroke="#b8ffd8" stroke-width="4" fill="none" opacity="0.3" stroke-linecap="round" filter="${A.blurF(C, 2)}"/>`);
    A.wispFire(C, [q[0], q[1] + h2 * 0.45], w2, h2); }
  require('fs').appendFileSync(dbg, `marsh bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} ff ${ff.map(Math.round)} hook ${hook.map(Math.round)} tops ${FS.map(F => F.top.map(Math.round))}\n`);
  return C.svg();
};
