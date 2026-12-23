'use strict';
// Common Table. Duelist, Billman and Alchemist eat at a long board in an orchard at evening; out of each one's place a stain of what ailed them runs down the cloth to the great bowl between his hands at the table's end.
// Anchor: the bowl. Layers: orchard -> the three -> cloth, plates, stains -> bowl -> him at the right, hands on it.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), BM = require('../parts_bm'), U = require('../parts_du2'), A3 = require('../parts_al3'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_common_table', { land: [820, 400] }); B.orchardEve(C, {}); const lit = '#ffe0a0', y0 = 390, y1 = 484, hide = ['flask', 'still', 'hose', 'pipe'];
  const D = BM.duel(C, { torso: 2, head: 4, cape: 2 }, { at: [170, 452], scale: 0.88 }, { n: [292, 292], f: [270, 384] }, { lit });
  const P = BM.man(C, { at: [388, 456], scale: 0.86, pose: { torso: 3, head: 0 }, n: [500, 318], f: [492, 384], noBill: true, lit, dx: 5 });
  const al = U.fit(C, 'alchemist', { torso: 6, head: 8 }, { at: [690, 456], scale: 0.88, mirror: true, hide }, { n: [590, 322], f: [600, 384] });
  D.put(); P.put(); const lt = fn => BM.litUp(C, fn, { dx: 5, dy: 4, rim: lit }); lt(() => al.draw());
  // what each holds: a cup, a piece of bread, an apple
  V.beaker(C, [298, 278], 10, 0.6, {}); lt(() => D.top(['hand_n']));
  B.hunk(C, [512, 300], 24, -30); P.over(['fist_n']);
  // an apple with a bite out of it, held low before his breast: thumb behind it, four gloved fingers round its front
  { const { capsule } = require('../kit'), c = [585, 304], z = 22, t = 0.75, Q = (u, v) => [c[0] + (u * Math.cos(t) - v * Math.sin(t)) * z, c[1] + (u * Math.sin(t) + v * Math.cos(t)) * z], G0 = '#4e382a', part = (d, x = '') => C.raw(`<path d="${d}" fill="${G0}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" ${x}/>`), ln = (q, c0, w, o = 1) => C.raw(`<path d="${K.smooth(q, false)}" stroke="${c0}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`);
    part(capsule([616, 322], [610, 305], 7, 6)); part(capsule([610, 305], [604, 286], 6, 4.6)); ln([[613, 314], [608, 300], [605, 287]], '#a8825e', 1.8, 0.8);
    const o = [[0, -0.82], [0.42, -1], [0.9, -0.62], [1, 0.1], [0.68, 0.86], [0.2, 1], [-0.2, 0.98], [-0.66, 0.86], [-0.94, 0.5], [-0.72, 0.36], [-0.5, 0.2], [-0.46, -0.04], [-0.56, -0.16], [-0.44, -0.36], [-0.5, -0.56], [-0.78, -0.72], [-0.48, -0.98]].map(e => Q(...e)); V.P(C, K.smooth(o, true, 0.8), V.grad(C, [[0, '#d8482c'], [0.6, '#b83020'], [1, '#7a1a14']], { x1: c[0] - z, x2: c[0] + z, y1: c[1] - z, y2: c[1] + z }), `stroke="${INK}" stroke-width="4.4"`);
    V.P(C, K.smooth([[-0.76, -0.7], [-0.5, -0.56], [-0.44, -0.36], [-0.56, -0.16], [-0.46, -0.04], [-0.5, 0.2], [-0.72, 0.36], [-0.9, 0.48], [-0.5, 0.5], [-0.2, 0.3], [-0.08, -0.06], [-0.16, -0.44], [-0.4, -0.72]].map(e => Q(...e)), true, 0.6), '#f8ecc4', 'stroke="#6a3a1c" stroke-width="1.8"'); const st = Q(0.02, -0.8), se = Q(0.1, -1.45); ln([st, M.lerp(st, se, 0.5), se], '#3a2414', 4); ln([Q(0.36, -0.66), Q(0.66, -0.44)], '#ffd8b8', 3);
    // back of the hand over the fist the rig made, then the fingers
    part(K.smooth([[622, 316], [608, 313], [597, 317], [592, 328], [593, 341], [602, 348], [616, 347], [624, 342]], true, 0.6)); [[599, 318, 571, 314], [597, 326, 567, 324], [597, 334, 569, 334], [599, 341, 575, 343]].forEach(([x0, y0, x1, y1], i) => { const m = [x0 + (x1 - x0) * 0.52, y0 + (y1 - y0) * 0.52 - 1.6]; part(capsule([x0, y0], m, 5.4, 5) ); part(capsule(m, [x1, y1], 5, 3.9)); C.raw(`<path d="${capsule([x0, y0], m, 4, 3.6)}" fill="${G0}"/>`); ln([[x0 - 2, y0 - 2.4], [m[0], m[1] - 2.4], [x1 + 2, y1 - 1.6]], '#a8825e', 1.6, 0.75); ln([[m[0] - 1, m[1] - 3], [m[0] - 0.4, m[1] + 3]], INK, 1.4, 0.7); void i; });
    ln([[619, 320], [612, 332], [615, 344]], '#a8825e', 1.6, 0.4); }
  const LT = { dx: 7, rim: '#ffe8b0' };
  const R = M.monk(C, { torso: 6, head: 12 }, { at: [962, 452], scale: 0.98, mirror: true, legs: null, lit: LT }, { n: { to: [898, 420], open: true, view: 'back', point: 170, bend: 1, drop: 34, len: 1.02, curls: [0.3, 0.35, 0.4, 0.5] }, f: { to: [806, 288], open: true, view: 'palm', point: -112, bend: 1, drop: 22, roll: 0.6, fold: [2, 3], spread: 0.04 } });
  // his raised arm, inked dark along its light side (it stands before a bright sky): whole behind him, then again where his own glow would wash it out
  const arm = () => { LT.rim = '#2a1810'; LT.dx = 4; V.bright(C, 0.94, () => R.wrap(R.parts.f.all, false)); LT.rim = '#ffe8b0'; LT.dx = 7; };
  arm(); V.bright(C, 1.12, () => R.draw({ near: false, far: false })); V.clipIn(C, 'M700,200H846L852,330L882,372V480H700Z', arm);
  // the far sleeve's open end: solid cloth, its own dark edge against the grass
  C.raw(`<path d="M806,341Q794,341 786,346Q783,356 787,368Q790,380 792,392H812L814,352Z" fill="#8a7c62"/><path d="M796,350Q797,370 803,392M790,352Q800,356 812,355" stroke="#4a3c2c" stroke-width="2.4" fill="none" opacity="0.8"/><path d="M810,340Q794,340 786,345Q782,356 787,368Q790,380 792,392" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  B.clothTable(C, 50, 1070, y0, y1, 34, 150);
  const bw = [836, 402], ST = [['#7a3010', '#2c0e04', '#ffa040'], ['#2c5020', '#0c1a08', '#b4ec58'], ['#1c4470', '#081828', '#b8ecff']], W0 = [9, 14, 9, 7, 8, 6, 7, 7];
  // what ailed them, lying in the cloth: shallow washes from each one's place toward the bowl
  { const SK = [['#a8481c', '#f08a34', '#fff0c0'], ['#4c7c24', '#a8d850', '#f4ffc8'], ['#2c6c9c', '#7cc8f0', '#f0fcff']];
  B.soak(C, [[640, 410], [672, 412], [706, 410]], [13, 9, 5, 2], SK[2], 7); B.soak(C, [[414, 422], [500, 430], [600, 428], [660, 436], [704, 430]], [21, 17, 11, 12, 8, 6, 2], SK[1], 5); B.soak(C, [[190, 442], [290, 456], [420, 452], [560, 464], [660, 462], [706, 452]], [24, 19, 13, 16, 11, 12, 8, 6, 2], SK[0], 3); }
  V.flagon(C, [100, 432], 0.72, 1); { A3.loaf(C, [326, 424], 40); }
  B.dish(C, [196, 428], 46, { fill: ([x, y]) => { for (const [dx, dy] of [[-16, -6], [14, -6], [0, -18]]) B.fruit(C, [x + dx, y + dy], 12, dx ? '#b8442c' : '#c88a34'); } }); B.dish(C, [420, 414], 44, { fill: ([x, y]) => { B.hunk(C, [x - 8, y - 6], 22, 10); } });
  B.bigBowl(C, [628, 398], 34, 24, { fill: ([x, y], a, b) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#a8702c"/><path d="M${x - 14},${y - 1}h12M${x + 4},${y + 2}h12" stroke="#f0d090" stroke-width="3"/>`), col: '#8a6440', dark: '#2c1a0c', lite: '#e0b080' });
  // the great bowl; out of the cloth the three rise in one soft bundle, bend over its lip and go down in it
  PV.halo(C, bw, 150, 0.5, '#ffe0a0'); B.bigBowl(C, bw, 80, 62, { fill: ([x, y], a, b) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#201612"/><path d="M${x + a * 0.2},${y + b * 0.62}q${a * 0.3},-1 ${a * 0.5},-${b * 0.4}" stroke="#ffe8b8" stroke-width="2.6" fill="none" opacity="0.7" stroke-linecap="round"/>`) });
  { const g = c0 => V.grad(C, [[0, c0], [0.35, c0], [0.75, '#ffe08a'], [1, '#fff4cc']], { x1: 690, x2: 830, y2: 0 }); [[[690, 412], [722, 402], [752, 384], [786, 382], [826, 400]], [[686, 432], [724, 416], [753, 388], [788, 384], [828, 401]], [[688, 458], [730, 434], [755, 393], [790, 386], [830, 402]]].forEach((q, i) => { const c0 = ['#6cbcec', '#98cc48', '#f08a34'][i], G0 = g(c0); C.raw(`<path d="${A.ribD(q, [2, 7, 9, 10, 3], 40, 0.2, i + 3)}" fill="${G0}" opacity="0.4" filter="url(#soft)"/><path d="${A.ribD(q, [0.5, 3.4, 4.2, 4.4, 1], 40, 0.4, i + 5)}" fill="${G0}"/><path d="${A.ribD(q.map(p => [p[0], p[1] - 1]), [0.2, 0.9, 1.6, 1.8, 0.4], 40, 0.5, i + 9)}" fill="#fffbe4"/>`); }); PV.halo(C, [826, 402], 60, 0.8, '#ffe08a'); }
  V.bright(C, 1.12, () => R.top('n'));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
