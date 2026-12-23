'use strict';
// Ironbark Rub (B+ pass 2026-12-22, third round). A camp in an oak wood at dusk, close; the fire is far back among the trees. The bulwark has laid a forearm on a tree stump; he rubs dark salve down it with his palm out of the
// stone pot standing by it -> behind his hand it has turned to plates of bark lapping down the whole forearm like armour. Layers: wood, far fire -> bulwark -> stump -> forearm -> bark, salve -> pot -> him -> his hands.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), AR = require('../parts_alr'), M4 = require('../parts_al4'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_ironbark_rub', { land: [560, 330] }), lit = '#ffc080', lp = A3.lerp; A3.oakCamp(C, { fire: null, gy: 330 });
  PV.halo(C, [470, 330], 190, 0.7, '#ff9a40');
  const ob = { cls: 'bulwark', at: [806, 486], scale: 1.32, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f'] }, B = A.fig(C, { torso: 4, head: 16 }, ob, { n: [532, 376] }), E = B.J('forearm_n'), H = B.J('hand_n'); PV.log('al_iron', `B dn ${B.dn} sh ${B.J('upperarm_n').map(Math.round)} el ${E.map(Math.round)} h ${H.map(Math.round)} box ${B.bbox('forearm_n').map(Math.round)}`); { const r0 = C.raw; C.raw = function (s) { return r0.call(C, String(s).split('#0c0a10').join('#3c342e')); }; K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit }); }
  const q = (t, o) => { const a = lp(E, H, t), u = [(H[1] - E[1]), -(H[0] - E[0])], l = Math.hypot(...u); return [a[0] + u[0] / l * o, a[1] + u[1] / l * o]; };
  const PT = [404, 436], F = q(0.74, -58), R = M4.man(C, { torso: 12, head: 18 }, { at: [164, 526], scale: 1.32, hide: ['flask'], fore: [1, 1.3], lit: { dx: 7, dy: 3, rim: lit } }, { f: { to: [F[0], F[1]], hand: 'open', front: true, elbow: -1, turn: -8, s: 27 }, n: { to: [PT[0] - 46, PT[1] - 20], hand: 'clasp', span: 1.9 } }); R.put();
  A3.treeStump(C, [560, 408], 132, 220); C.raw(`<ellipse cx="590" cy="406" rx="86" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>`); B.top(['upperarm_n', 'forearm_n', 'hand_n']);
  // the bark: one hide of long ridges down the whole forearm, elbow to wrist, lapping toward the gauntlet
  { const sh = B.J('upperarm_n'), S = lp(E, sh, 0.42), W = q(1.0, 0); const d0 = [E[0] - S[0], E[1] - S[1]], l0 = Math.hypot(...d0), u = [d0[0] / l0, d0[1] / l0], T0 = (x, o) => [S[0] + u[0] * x - u[1] * o, S[1] + u[1] * x + u[0] * o], jag = [[6, -76], [10, -56], [2, -46], [-10, -38], [-4, -28], [12, -20], [16, -12], [4, -2], [-8, 8], [-2, 18], [12, 26], [8, 36], [-4, 46], [6, 56], [10, 76]].map(e => T0(...e)), far = [T0(400, 300), T0(400, -300)];
    // it creeps up over the elbow's steel in tongues of unlike length, no cut end
    const jd = smooth(jag, false, 0.8); C.def(`<clipPath id="ibk"><path d="${jd}L${T0(60, 300).map(f)}L${far.map(p => p.map(f)).join('L')}L${T0(60, -300).map(f)}Z"/></clipPath>`); C.raw('<g clip-path="url(#ibk)">'); Y.barkHide(C, [S, lp(S, E, 0.55), lp(E, W, 0.02), lp(E, W, 0.5), W], [46, 50, 53, 47, 36], { seed: 12 }); C.raw('</g>'); C.def(`<clipPath id="ibl"><path d="M${T0(-60, -47).map(f)}L${T0(200, -47).map(f)}L${T0(200, 47).map(f)}L${T0(-60, 47).map(f)}Z"/></clipPath>`); C.raw(`<path d="${jd}" fill="none" stroke="${INK}" stroke-width="6" clip-path="url(#ibl)"/>`); } B.top(['hand_n']);
  // salve, pale and wet, where his palm has just gone
  { const SV = { body: '#c8b878', low: '#8c7c44', lite: '#fffbe0', deep: '#3a2c10', tear: 5, freq: 0.05, edge: 1.2, r: 5, gloss: 1.1 }; A3.wetMass(C, [A.ribD([q(0.2, -20), q(0.4, -10), q(0.62, 2), q(0.86, 4)], [4, 10, 15, 10], 30, 0.24, 4), A.ribD([q(0.5, 16), q(0.7, 20), q(0.9, 16)], [3, 7, 5], 24, 0.24, 7)], SV); }
  // the pot of salve, its mouth turned to us, full
  const J = A.lathe(C, PT, [[0, 34], [10, 44], [40, 47], [58, 40], [68, 46]], { e: 0.44, col: '#6e6a60', dark: '#1c1a16', lite: '#c8b490', w: 4.4, top: 'open', inside: '#1e1408', lx: 1 }); { const t = J.top, c = [t.c[0], t.c[1] + 5]; C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(t.rx * 0.84)}" ry="${f(t.ry * 0.78)}" fill="#c8b878" stroke="#5a4c22" stroke-width="2.6"/>`); Y.line(C, [[c[0] - 22, c[1] + 1], [c[0] - 6, c[1] - 9], [c[0] + 16, c[1] - 6], [c[0] + 12, c[1] + 5], [c[0] - 4, c[1] + 4]], 6, '#8c7c44', 0.8); Y.line(C, [[c[0] - 24, c[1] - 2], [c[0] - 8, c[1] - 12], [c[0] + 18, c[1] - 9]], 3, '#fffbe0', 0.9); }
  R.put({ arms: true });
  A2.zoom(C, 1.42, [560, 296], [560, 306]);
  return C.svg();
};
