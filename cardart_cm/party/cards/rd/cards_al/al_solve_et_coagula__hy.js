'use strict';
// Solve et Coagula (repair 2026-12-21). A ruined nave under the moon, one foe in the middle of it, being unmade and made at once: the side
// toward the Alchemist dissolves (the arm and the cloth run down in ropes into the wide brass bowl he kneels and holds out under it), the
// other side has already set hard: cracked slag with fire in the seams. (Strip every course, turn them to Fire.)
// 3D: side on; drawn with him at the left and turned over at the end, so he kneels at the right. Layers: nave -> him -> bowl's far rim -> foe,
// slag -> melting arm, ropes -> bowl -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), Z = require('../parts_al6'), Y = require('../parts_fxf'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('al_solve_et_coagula', { land: [420, 160] }), L = [380, 90], lit = '#c4d4e4';
  PV.nave(C, { moon: [300, 128], win: [[300, 170], [560, 130], [860, 150]], seed: 7, L: [360, 200] });
  // the foe: head thrown back, the set arm locked half raised, the other running away
  const F = { spine: [[668, 604], [662, 500], [664, 396], [672, 296], [664, 246]], k: 1.02, face: -1, head: -8, L, lit, eyes: 'wide', seed: 12, glow: 0.3, wind: 0.2, far: { el: [806, 330], wr: [846, 214], hand: 'open', sh: [728, 314] } }, M = PV.cloakAt(C, F);
  PV.halo(C, [760, 400], 300, 0.65, '#ff7a28'); C.raw('<ellipse cx="760" cy="596" rx="190" ry="24" fill="#ff8a30" opacity="0.28" filter="url(#soft)"/>');
  // him, kneeling, the bowl held out
  const bw = [438, 486], Bz = { col: '#a8803c', dark: '#241606', lite: '#f0d898', e: 0.3, lx: -1 }, prof = [[0, 34], [10, 38], [16, 30], [30, 74], [54, 104], [70, 112]], my = bw[1] - 30;
  // the bowl: whole first, with black stuff standing in it (a cold sheen on it, so that what falls in can be seen); its front wall again after the drops, so that they fall INTO it
  const bowl = front => { const id = 'bf' + C.id_(); if (front) { C.def(`<clipPath id="${id}"><path d="M${bw[0] - 125},${my}H${bw[0] - 112}A112,33 0 0 0 ${bw[0] + 112},${my}H${bw[0] + 125}V640H${bw[0] - 125}Z"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); } const b = A.lathe(C, [bw[0], bw[1] + 40], prof, Object.assign({ top: 'open', inside: '#0a090c' }, Bz)); A.seam(C, b, 58, { nr: 12, rr: 3.4, col: '#a8803c', lip: '#ffe8b0' }); if (front) { C.raw('</g>'); C.raw(`<path d="M${bw[0] - 110},${my}A110,32 0 0 0 ${bw[0] + 110},${my}" stroke="#ffe8b0" stroke-width="3.4" fill="none"/>`); return; }
    C.raw(`<ellipse cx="${bw[0]}" cy="${my + 5}" rx="98" ry="24" fill="${Z.lin(C, [bw[0] - 98, 0], [bw[0] + 98, 0], [[0, '#8a9aa8'], [0.4, '#4a5662'], [1, '#262c34']])}" stroke="#05060a" stroke-width="3"/>`); for (const [x, y, w] of [[-44, 2, 26], [6, 9, 22], [52, 0, 18]]) for (const k of [1, 0.55]) C.raw(`<ellipse cx="${bw[0] + x}" cy="${my + y}" rx="${w * k}" ry="${w * k * 0.26}" fill="none" stroke="${k < 1 ? '#e8f2fa' : '#0a0c10'}" stroke-width="2.4"/>`); };
  const M0 = M4.man(C, { torso: 12, head: -16, thigh_f: -78, shin_f: 82, thigh_n: 16, shin_n: 76 }, { at: [276, 470], scale: 1.04, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [bw[0] - 82, bw[1] + 22], hand: 'under', turn: 4 }, f: { to: [bw[0] - 34, bw[1] + 10], hand: 'none' } });
  C.raw('<ellipse cx="240" cy="590" rx="190" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/>'); M0.put(); bowl(false);
  // the foe; between its body and its mantle, the arm and flank that are running away: out of the shoulder, tapering, no hand left, only ropes
  C.def('<linearGradient id="fdm" gradientUnits="userSpaceOnUse" x1="586" y1="0" x2="622" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fdk" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="640"><rect width="1120" height="640" fill="url(#fdm)"/></mask>');
  const melt = () => { const o = { rim: lit, col: '#0c0b0e', mask: 'fdk' }, side = smooth([[690, 380], [606, 400], [582, 432], [574, 476], [586, 510], [566, 548], [580, 584], [690, 590]], true, 0.8), arm = smooth([[700, 282], [644, 300], [598, 326], [556, 356], [514, 384], [474, 398], [452, 412], [462, 428], [492, 426], [530, 416], [566, 416], [596, 440], [640, 462], [700, 460]], true, 0.85); PV.foeHand(C, [466, 408], [-0.62, 0.78], 0.86, { type: 'open', col: '#0c0b0e', rim: lit, op: 1 });
    A.meltRopes(C, [{ p: [590, 434], L: 92, w: 40, dx: -18 }, { p: [584, 520], L: 62, w: 38, dx: -20 }, { p: [604, 566], L: 30, w: 34, dx: -10 }, { p: [588, 480], L: 44, w: 26, dx: -26 }], Object.assign({ seed: 9, join: side }, o)); A.meltRopes(C, [{ p: [492, 420], L: 40, w: 24 }, { p: [526, 412], L: 34, w: 20 }, { p: [556, 410], L: 128, w: 32 }, { p: [590, 432], L: 60, w: 28, dx: -4 }], Object.assign({ seed: 4, join: arm }, o));
    C.raw(`<path d="${smooth([[650, 316], [600, 344], [556, 372], [506, 398], [474, 408]], false)}" stroke="#e8f2fa" stroke-width="3.4" fill="none" opacity="0.5" stroke-linecap="round"/><path d="${smooth([[650, 372], [600, 382], [550, 398]], false)}" stroke="#000" stroke-width="8" fill="none" opacity="0.7"/>`); for (const [x, y0, y1] of [[628, 470, 590], [650, 470, 600], [608, 480, 560]]) C.raw(`<path d="M${x},${y0}q-8,${(y1 - y0) / 2} 2,${y1 - y0}" stroke="#000" stroke-width="6" fill="none" opacity="0.8"/>`); };
  PV.cloak(C, Object.assign({ pre: melt }, F, { far: null }));
  for (const [x, y0, l, z] of [[404, 446, 9, 6], [426, 436, 13, 7.5], [450, 444, 8, 5.5], [472, 438, 11, 6.5]]) C.raw(`<path d="M${x - z * 0.3},${y0 - l}C${x - z * 0.4},${y0} ${x - z},${y0 + 2} ${x - z},${y0 + z}A${z},${z} 0 0 0 ${x + z},${y0 + z}C${x + z},${y0 + 2} ${x + z * 0.4},${y0} ${x + z * 0.3},${y0 - l}Z" fill="#08080b" stroke="${lit}" stroke-width="1.6"/><ellipse cx="${x - z * 0.35}" cy="${y0 + z * 0.8}" rx="${z * 0.22}" ry="${z * 0.4}" fill="#fff"/>`);
  bowl(true);
  // set hard: everything right of a wandering seam
  { const id = 'sg' + C.id_(), seam = [[672, 250], [688, 320], [664, 380], [694, 440], [668, 500], [690, 560], [676, 640]]; C.def(`<clipPath id="${id}"><path d="M${seam.map(p => p.join(',')).join('L')}L980,640L980,60L700,60Z"/></clipPath>`);
    // the set arm: solid grey plates, few wide cracks, the hand turned to stone with it
    { const W = [858, 222], u = [0.3, -0.954]; PV.foeHand(C, [W[0] + u[0] * 4, W[1] + u[1] * 4], u, 1.06, { type: 'open', col: '#1d1814', rim: '#d8a070', op: 1 }); Y.crack(C, [[842, 200], [856, 192], [868, 197], [882, 190]], '#ff9a3a', 0.72); Y.crack(C, [[866, 196], [868, 182], [874, 170], [875, 156]], '#ff9a3a', 0.55);
      Y.slagLimb(C, [[690, 306], [748, 336], [802, 334], [832, 296], W], [36, 37, 37, 30, 21], [[0.3, 0.05], [0.52, -0.05], [0.72, 0.05], [0.88, -0.03]], { long: [[0.31, 0.1, 0.5, -0.15]] }); }
    C.raw(`<g clip-path="url(#${id})">`); A.clipTo(C, M.outline, () => A.slagOn(C, [650, 260, 800, 620], { seed: 9, s: 44, from: [720, 430] })); C.raw('</g>');
    C.raw(`<path d="M${seam.slice(0, 6).map(p => p.join(',')).join('L')}" stroke="#ff9a3a" stroke-width="5" fill="none" opacity="0.75" filter="url(#soft)"/><path d="M${seam.slice(0, 6).map(p => p.join(',')).join('L')}" stroke="#ffd890" stroke-width="2.4" fill="none"/>`); PV.fleck(C, [820, 180], 4, [0.3, -1]); PV.fleck(C, [780, 236], 3, [0.4, -1]); PV.fleck(C, [866, 330], 3, [0.5, -1]); PV.fleck(C, [846, 430], 3.4, [0.4, -1]); }
  M0.put({ arms: 'n' }); PV.flipCard(C);
  return C.svg();
};
