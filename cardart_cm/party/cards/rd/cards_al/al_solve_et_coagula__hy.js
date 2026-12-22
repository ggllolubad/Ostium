'use strict';
// Solve et Coagula (repair 2026-12-21). A ruined nave under the moon, one foe in the middle of it, being unmade and made at once: the side
// toward the Alchemist dissolves (the arm and the cloth run down in ropes into the wide brass bowl he kneels and holds out under it), the
// other side has already set hard: cracked slag with fire in the seams. (Strip every course, turn them to Fire.)
// 3D: side on; drawn with him at the left and turned over at the end, so he kneels at the right. Layers: nave -> him -> bowl's far rim -> foe,
// slag -> melting arm, ropes -> bowl -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('al_solve_et_coagula', { land: [420, 160] }), L = [380, 90], lit = '#c4d4e4';
  PV.nave(C, { moon: [300, 128], win: [[300, 170], [560, 130], [860, 150]], seed: 7, L: [360, 200] });
  // the foe: head thrown back, the set arm locked half raised, the other running away
  const F = { spine: [[668, 604], [662, 500], [664, 396], [672, 296], [664, 246]], k: 1.02, face: -1, head: -8, L, lit, eyes: 'wide', seed: 12, glow: 0.3, wind: 0.2, far: { el: [806, 330], wr: [846, 214], hand: 'open', sh: [728, 314] } }, M = PV.cloakAt(C, F);
  PV.halo(C, [760, 400], 300, 0.65, '#ff7a28'); C.raw('<ellipse cx="760" cy="596" rx="190" ry="24" fill="#ff8a30" opacity="0.28" filter="url(#soft)"/>');
  PV.cloak(C, F);
  // set hard: everything right of a wandering seam
  { const id = 'sg' + C.id_(), seam = [[672, 250], [688, 320], [664, 380], [694, 440], [668, 500], [690, 560], [676, 640]]; C.def(`<clipPath id="${id}"><path d="M${seam.map(p => p.join(',')).join('L')}L980,640L980,150L760,150Z"/></clipPath>`);
    C.raw(`<g clip-path="url(#${id})">`); A.clipTo(C, M.outline, () => A.slagOn(C, [650, 260, 800, 620], { seed: 9, s: 44, from: [720, 430] })); C.raw('</g>');
    A.clipTo(C, [[742, 292], [772, 300], [812, 312], [832, 260], [842, 214], [872, 222], [866, 280], [836, 352], [800, 366], [740, 352]], () => A.slagOn(C, [720, 200, 880, 380], { seed: 4, s: 34, from: [740, 330] })); 
    C.raw(`<path d="M${seam.slice(0, 6).map(p => p.join(',')).join('L')}" stroke="#ff9a3a" stroke-width="5" fill="none" opacity="0.75" filter="url(#soft)"/><path d="M${seam.slice(0, 6).map(p => p.join(',')).join('L')}" stroke="#ffd890" stroke-width="2.4" fill="none"/>`); PV.fleck(C, [820, 180], 4, [0.3, -1]); PV.fleck(C, [780, 236], 3, [0.4, -1]); PV.fleck(C, [866, 330], 3, [0.5, -1]); PV.fleck(C, [846, 430], 3.4, [0.4, -1]); }
  // him, kneeling, the bowl held out
  const bw = [438, 486], o = { at: [272, 470], scale: 1.04, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 12, head: -16, thigh_f: -78, shin_f: 82, thigh_n: 16, shin_n: 76 }, o, { n: [bw[0] - 104, bw[1] - 14], f: [bw[0] - 30, bw[1] + 4] });
   C.raw('<ellipse cx="240" cy="590" rx="190" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/>'); K.lit(C, () => R.draw());
  const B = { col: '#a8803c', dark: '#241606', lite: '#f0d898', e: 0.26, lx: -1 }, prof = [[0, 34], [10, 38], [16, 30], [30, 74], [54, 104], [70, 112]];
  // the arm that is running away: its sleeve still a sleeve at the shoulder, then only ropes
  const arm = smooth([[612, 306], [560, 322], [500, 318], [440, 330], [398, 352], [404, 372], [440, 366], [462, 384], [490, 362], [520, 380], [548, 366], [580, 396], [622, 402], [640, 350]], true, 0.8);
  const side = smooth([[640, 372], [600, 392], [574, 424], [566, 462], [578, 496], [558, 530], [572, 566], [610, 588], [644, 580], [644, 372]], true, 0.8);
  A.meltRopes(C, [{ p: [582, 440], L: 104, w: 44, dx: -22 }, { p: [574, 530], L: 58, w: 40, dx: -20 }, { p: [604, 560], L: 34, w: 40, dx: -6 }, { p: [590, 408], L: 62, w: 34, dx: -30 }], { rim: lit, col: '#0c0b0e', seed: 9, join: side });
  A.meltRopes(C, [{ p: [410, 344], L: 112, w: 40, dx: -4 }, { p: [446, 340], L: 134, w: 48 }, { p: [492, 344], L: 100, w: 44, dx: 4 }, { p: [534, 346], L: 158, w: 44, dx: 2 }, { p: [576, 366], L: 92, w: 40 }], { rim: lit, col: '#0c0b0e', seed: 4, join: arm });
  C.raw('<g filter="url(#soft)"><ellipse cx="626" cy="350" rx="42" ry="60" fill="#0c0b0e"/><rect x="612" y="384" width="44" height="204" fill="#0c0b0e"/></g>'); for (const [x, y0, y1] of [[628, 420, 590], [640, 330, 600], [606, 450, 560]]) C.raw(`<path d="M${x},${y0}q-8,${(y1 - y0) / 2} 2,${y1 - y0}" stroke="#000" stroke-width="6" fill="none" opacity="0.8"/><path d="M${x + 5},${y0}q-8,${(y1 - y0) / 2} 2,${y1 - y0}" stroke="${lit}" stroke-width="1.8" fill="none" opacity="0.35"/>`);
  C.raw(`<path d="${smooth([[600, 322], [550, 336], [500, 332], [440, 344]], false)}" stroke="#e8f2fa" stroke-width="4" fill="none" opacity="0.5" stroke-linecap="round"/><path d="${smooth([[606, 352], [570, 356], [520, 346]], false)}" stroke="#000" stroke-width="7" fill="none" opacity="0.7"/>`);
  C.raw(`<path d="${smooth([[540, 594], [580, 582], [640, 586], [668, 600], [630, 612], [560, 610]], true, 0.9)}" fill="#0b0a0d" stroke="${lit}" stroke-width="2.4" stroke-opacity="0.6"/><path d="M566,596q30,-8 62,-2" stroke="#eef6fa" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>`);
  // the bowl, black stuff standing in it
  const b = A.lathe(C, [bw[0], bw[1] + 40], prof, Object.assign({ top: 'open', inside: '#0a090c' }, B)); C.raw(`<path d="M${bw[0] - 70},${bw[1] - 22}q60,-14 120,-4" stroke="#c8d8e4" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round"/>`); A.seam(C, b, 58, { nr: 12, rr: 3.4, col: '#a8803c', lip: '#ffe8b0' });
  A.meltRopes(C, [{ p: [446, 340], L: 132, w: 48 }, { p: [492, 344], L: 122, w: 44, dx: 2 }], { rim: lit, col: '#0c0b0e', seed: 14, drops: false, join: arm });
  for (const [x, y] of [[440, 474], [486, 470]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="22" ry="5" fill="none" stroke="#c8d8e4" stroke-width="2" opacity="0.6"/>`);
  R.top(['hand_n']); PV.flipCard(C);
  return C.svg();
};
