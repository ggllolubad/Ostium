'use strict';
// Pyre Watch. VIGIL (new): night, close, the frame's foot cutting him at the hip.
// Chain: he leans forward off his pack on one forearm, awake, eyes on the dark -> his far fist holds a bolt by its tail ->
// one straight line down to its head, glowing in a deep bed of coals in the near corner -> the coals light his face and
// chest from below -> past them, at the edge of the dark, three pairs of eyes.
// 3D: he faces right; the coal bed is nearer to us than he is and lower. His near forearm lies on a rolled bed-pack in
// front of him, which also hides the hip and belt kit.
// Layers: night -> eyes -> pack edge -> him -> bed-roll -> near forearm on it -> bolt -> far fist -> coals -> flames -> light.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pyre_watch', { land: [880, 560] }), r = A.rng11(12);
  { const id = 'nt' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="860" cy="590" r="860"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.45" stop-color="#030508" stop-opacity="0.5"/><stop offset="1" stop-color="#020407" stop-opacity="0.92"/></radialGradient>`);
    S.floorFade(C, 440, { col: '#2c2119', op: 0.95, band: 120 }); C.raw(`<rect width="1120" height="612" fill="url(#${id})"/>`); }
  A.halo(C, [880, 580], 480, 0.6);
  for (const [x, y, k] of [[906, 206, 1.15], [1042, 262, 0.95], [796, 268, 0.75]]) { C.raw(`<ellipse cx="${x}" cy="${f(y + 14 * k)}" rx="${f(48 * k)}" ry="${f(60 * k)}" fill="#030303" opacity="0.75" filter="url(#soft2)"/>`); for (const dx of [-9, 10]) { A.halo(C, [x + dx * k, y], 15 * k, 0.6, '#ffcf80'); C.raw(`<ellipse cx="${f(x + dx * k)}" cy="${y}" rx="${f(4.6 * k)}" ry="${f(3.6 * k)}" fill="#ffd890"/>`); } }
  // ---- the pack at his back, cut by the left edge
  C.cel(K.smooth([[-30, 330], [40, 300], [130, 306], [182, 340], [196, 420], [200, 520], [190, 640], [-30, 640]], true, 0.7), '#6a5c44', { w: 4, tone: 0.35, hatch: 0.2, shadow: 'M-40,470Q90,490 220,430L220,650L-40,650Z', rough: false });
  for (const q of ['M-10,372Q80,346 176,378', 'M-10,392Q80,368 180,398']) C.raw(`<path d="${q}" stroke="#2c2418" stroke-width="5" fill="none" opacity="0.6"/>`);
  A.fbar(C, [[88, 298], [80, 380], [84, 470], [80, 640]], 20, { pal: { base: '#4a3020', dark: '#1c100a', lite: '#8a6448', edge: '#b08a68' }, t: 4 }); C.raw(`<rect x="64" y="424" width="34" height="28" rx="4" fill="none" stroke="${INK}" stroke-width="9"/><rect x="64" y="424" width="34" height="28" rx="4" fill="none" stroke="#9a8a68" stroke-width="5"/><path d="M80,424v28" stroke="#9a8a68" stroke-width="4"/>`);
  // ---- him
  const s = 1.42, base = { torso: 20, head: -17 }, o = { at: [330, 652], scale: s, rot: 0, free: true, skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] };
  const Qn = A.reach(C, base, 'n', [560, 560], Object.assign({ bend: [-120, 0] }, o)), Q = A.reach(C, Qn.pose, 'f', [700, 420], Object.assign({ bend: [-120, 10] }, o)), R = A.hero(C, Q.pose, o); R.put();
  // the coals' light from below on his face, the brim's underside and his chest
  const hj = R.J('head'), h = R.fist('f'), hn = R.fist('n');
  // ---- the rolled bed he leans on
  { const d = K.smooth([[150, 640], [156, 588], [190, 566], [300, 560], [430, 562], [560, 566], [640, 576], [668, 604], [664, 640]], true, 0.6); C.cel(d, '#6e6048', { w: 4, tone: 0.3, hatch: 0.18, rough: false }); C.raw('<path d="M176,590Q400,574 652,598M170,606Q400,592 660,612" stroke="#2c2418" stroke-width="3" fill="none" opacity="0.6"/>'); for (const x of [250, 600]) A.fbar(C, [[x, 562], [x - 5, 590], [x - 4, 640]], 16, { pal: { base: '#4a3020', dark: '#1c100a', lite: '#8a6448', edge: '#b08a68' }, t: 4 }); C.raw(`<ellipse cx="${f(hn[0] - 60)}" cy="574" rx="130" ry="10" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  R.over(['forearm_n', 'hand_n']);
  // ---- the bolt and the coals
  const tip = [h[0] + 196, 556], d = [tip[0] - h[0], tip[1] - h[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], bc = [tip[0] + 18, 588];
  A.halo(C, bc, 330, 0.9); A.coalBed(C, bc, 430, 78, { seed: 8, size: 25 });
  A.bolt(C, tip, u, l + 66, { w: 17, halo: 0 });
  { const n = [-u[1], u[0]], q = (a, b) => [tip[0] - u[0] * a + n[0] * b, tip[1] - u[1] * a + n[1] * b].map(f); A.halo(C, [tip[0] - u[0] * 24, tip[1] - u[1] * 24], 96, 1, '#ffb050'); C.raw(`<path d="M${q(76, -9)}L${q(46, -18)}L${q(0, 0)}L${q(46, 18)}L${q(76, 9)}Z" fill="#ff8a24"/><path d="M${q(54, -11)}L${q(4, 0)}L${q(54, 11)}Z" fill="#ffd070"/><path d="M${q(40, -5)}L${q(8, 0)}L${q(40, 5)}Z" fill="#fff4d0"/>`); }
  R.over(['hand_f']);
  A.coalBed(C, [bc[0] + 26, 606], 330, 26, { seed: 15, size: 23 });
  A.flames(C, [[-150, 26], [-120, 52], [-96, 34], [54, 70], [78, 104], [96, 58], [150, 40], [164, 62]].map(([dx, L]) => ({ b: [bc[0] + dx, 578 + Math.abs(dx) * 0.06], a: -90 + (r() - 0.5) * 26, L, w: 14 + L * 0.2, s: 9, ph: r() * 6 })), { core: 0.8 });
  { const id = 'ul' + C.id_(); C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="#ff9a44" stop-opacity="0.85"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>`); const fc = [hj[0] + 50 * s, hj[1] + 20 * s]; C.raw(`<g style="mix-blend-mode:soft-light"><ellipse cx="${f(fc[0])}" cy="${f(fc[1])}" rx="${f(90 * s)}" ry="${f(80 * s)}" fill="url(#${id})"/><ellipse cx="${f(fc[0])}" cy="${f(fc[1])}" rx="${f(90 * s)}" ry="${f(80 * s)}" fill="url(#${id})"/><ellipse cx="${f(fc[0] + 40)}" cy="${f(fc[1] + 170)}" rx="230" ry="150" fill="url(#${id})"/></g><ellipse cx="${f(fc[0])}" cy="${f(fc[1] + 10)}" rx="${f(56 * s)}" ry="${f(50 * s)}" fill="url(#${id})" opacity="0.28" style="mix-blend-mode:screen"/>`); }
  for (const [dx, dy, e] of [[10, -110, 2.4], [54, -180, 1.8], [-34, -210, 2], [96, -100, 1.6], [30, -300, 1.5]]) A.fleck(C, [bc[0] + dx, 570 + dy], e, [0.2, -1], 3);
  A.log('pv_pyre_watch', 'n ' + Qn.d.toFixed(1) + ' ' + hn.map(Math.round) + ' f ' + Q.d.toFixed(1) + ' ' + h.map(Math.round) + ' head ' + hj.map(Math.round) + ' ' + JSON.stringify(Q.pose));
  return C.svg();
};
