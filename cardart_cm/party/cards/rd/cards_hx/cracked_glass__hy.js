'use strict';
// Fracture (rebuilt 2026-12-23, HU). A great empty ballroom at night. The foe comes on with its cleaver up, and sees itself in the tall cheval glass between them -> she has hold of the frame with one hand and drives the knuckles of the other into the glass -> the pane cracks from her fist right across the reflected arm -> and the same cracks open across the real one.
// Anchor: her fist on the glass. Layers: room -> foe, its cracked arm -> her -> frame -> glass, reflection, cracks -> her fingers on the frame -> her striking arm.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), PV = require('../parts_pv'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Y = require('../parts_x2'), HR = require('../parts_hxr'), HV = require('../parts_hxv'), W = require('../parts_hxw'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('cracked_glass', { land: [470, 300] }), lit = '#ffe8c0'; P.inkDefs(C); W.ballroom(C);
  const id = 'cracked_glass', T = X.feats(id), s = 0.55, sx = 0.5, G = X.pinPlan(id, [348, 1074], [470, 604], 0, sx, { sy: s });
  // the foe, drawn the same way twice: here, and turned round in the glass. sh, el, wr its raised arm
  const sh = [868, 352], el = [778, 322], wr = [752, 196], foe = o => { const M = Y.foe(C, [[930, 606], [932, 500], [928, 404], [916, 318], [902, 268]], 0.98, -1, { L: [680, 160], lit, eyes: 'open', seed: 5, rimW: 3.8, head: -4, ...o }); M.arm([984, 356], [1032, 446], [1020, 516], 'fist', true); HR.cleaverArm(C, M, 0.98, sh, el, wr, -102, 1, 1); return M; };
  H.shade(C, 930, 604, 130); foe({});
  { const m = U.L2(el, wr, 0.42), u = [(wr[0] - el[0]) / 129, (wr[1] - el[1]) / 129], n = [-u[1], u[0]], q = [[-34, -30], [0, -31], [112, -23], [112, 23], [10, 27], [-10, 80], [-50, 90]].map(([a, b]) => [el[0] + u[0] * a + n[0] * b, el[1] + u[1] * a + n[1] * b]), cid = 'ca' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${X.D(q, true)}"/></clipPath>`); PV.halo(C, m, 70, 0.5, '#d0e4ff'); C.raw(`<g clip-path="url(#${cid})">`); W.glassStar(C, m, [[-158, 60], [-98, 78], [-50, 60], [6, 70], [52, 96], [98, 84], [150, 70]], { seed: 6, k: 1.2, core: 0.6, glow: '#a8c8ff' }); C.raw('</g>'); for (const [x, y, z, a] of [[-46, -30, 9, 20], [-62, 4, 7, 70], [-44, 36, 8, 130], [-78, -44, 5, 200], [-86, 26, 4, 260]]) { const c = [m[0] + x, m[1] + y], g = a * Math.PI / 180, V = (r, t) => [c[0] + Math.cos(g + t) * r, c[1] + Math.sin(g + t) * r]; C.raw(`<path d="${X.D([V(z * 1.5, 0), V(z * 0.8, 1.9), V(z, 3.9)], true)}" fill="#0f0c0e" stroke="#e8f2ff" stroke-width="2" stroke-linejoin="round"/>`); } }
  const sc = 1.22, hitp = [452, 300], o = { at: [172, 512], scale: sc, hide: ['pin', 'poppet', 'hand_f'] }, post = [372, 432], R = HV.fit(C, 'hexweaver', { torso: 6, head: -2 }, o, { n: [hitp[0] - 42, hitp[1] + 4], f: [post[0] - 34, post[1] + 2] }, {}); J.litClean(C, R, { dx: -6, dy: 4, rim: lit });
  const w = R.J('hand_f'); HR.gripBack(C, w, [post[0] - 10, post[1]], 0, 0.62);
  G.put(C); const glass = X.region(G, 'glass'), cid = X.glassBase(C, glass);
  C.raw(`<g clip-path="url(#${cid})"><g opacity="0.88"><g transform="translate(1040,72) scale(-0.68,0.68)">`); foe({ shadow: false, lit: '#c8d4dc' }); C.raw('</g></g>'); const xs = glass.map(q => q[0]), ys = glass.map(q => q[1]); C.raw(`<rect x="${f(Math.min(...xs))}" y="${f(Math.min(...ys))}" width="${f(Math.max(...xs) - Math.min(...xs))}" height="${f(Math.max(...ys) - Math.min(...ys))}" fill="#7c90a8" opacity="0.2"/></g>`);
  X.glassTop(C, glass, cid, { glintR: 0 }); C.raw(`<g clip-path="url(#${cid})">`); W.glassStar(C, hitp, [[-154, 110], [-112, 210], [-74, 250], [-45, 210], [-14, 150], [26, 150], [62, 190], [104, 170], [150, 90]], { seed: 4, k: 1.3 }); C.raw('</g>');
  HR.fingersOver(C, [post[0] - 10, post[1]], 0, 0.62); HR.wraps(C, w, U.ang(R.J('forearm_f'), w), 15, { n: 3 });
  R.top(['upperarm_n', 'forearm_n', 'hand_n']);
  return C.svg();
};
