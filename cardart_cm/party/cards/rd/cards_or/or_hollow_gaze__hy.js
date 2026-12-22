'use strict';
// Hollow Gaze (or-b2 redraw, 2026-12-22). A cold hall of judgment. Close: she pinches her blindfold by its edge at the temple and lifts it -> violet light from the eye beneath -> what stood before her is hollow from hood to hem: robe, sleeves and hood still stand in a foe's shape, only cloth, lining and empty cuffs, its sword dropped on the flags.
// Anchor: the empty robe. Layers: hall -> sword, robe -> gaze -> her -> her hand.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_hollow_gaze', { land: [330, 300] }); N.judgmentHall(C);
  // its sword, dropped from the empty cuff
  C.raw('<ellipse cx="500" cy="590" rx="130" ry="9" fill="#000" opacity="0.6" filter="url(#soft)"/>'); W.sword(C, [408, 592], [628, 574], { w: 11 });
  N.emptyRobe(C, [300, 566], 0.96, { face: 1 });
  const ey = [752, 264], gl = '#a878ff'; for (const [a, b, o] of [[[250, 60], [250, 560], 0.24], [[300, 120], [290, 470], 0.26], [[330, 190], [330, 400], 0.34]]) C.raw(`<path d="${N.S([ey, a, b], 0.05)}" fill="${N.lg(C, [[0, '#e8d8ff', 1], [0.5, gl, 0.8], [1, gl, 0.1]], ey[0], 0, 230, 0)}" opacity="${o}" filter="url(#soft)"/>`);
  const o = { at: [946, 800], scale: 2.5, mirror: true, hide: ['hand_n'] }, R = O.orac(C, 'oracle', { torso: 6, head: 4 }, o, {}); K.lit(C, () => R.draw({ near: false }), { dx: 8, dy: 5, rim: '#d8ccff' });
  // under the lifted band: brow, socket, the eye alight
  const sk = N.S([[708, 250], [760, 226], [806, 212], [818, 246], [776, 268], [744, 288], [728, 298], [716, 280]], 0.5); X.body(C, sk, { col: '#6a5848', dark: '#1c120e', lite: '#d8c0ff', w: 4, r: 12, sh: [4, -5] });
  N.clip(C, sk, () => { C.raw(`<ellipse cx="${ey[0]}" cy="${ey[1]}" rx="34" ry="19" fill="#1c0f28" transform="rotate(-27 ${ey[0]} ${ey[1]})" filter="url(#soft)"/>`); }); C.raw(`<g transform="rotate(-24 ${ey[0]} ${ey[1]})"><path d="M${ey[0] - 25},${ey[1] + 1}Q${ey[0] - 4},${ey[1] - 17} ${ey[0] + 23},${ey[1] - 1}Q${ey[0]},${ey[1] + 13} ${ey[0] - 25},${ey[1] + 1}Z" fill="#f4ecff" stroke="#160a20" stroke-width="4"/><circle cx="${ey[0] - 6}" cy="${ey[1] - 1}" r="8.5" fill="#7a3cf0"/><circle cx="${ey[0] - 6}" cy="${ey[1] - 1}" r="3.6" fill="#ffffff"/></g>`); PV.halo(C, ey, 130, 0.9, gl); PV.halo(C, ey, 44, 0.9, '#f0e4ff');
  // the band pushed up off the eye, bunched toward her finger and thumb, its painted eye squeezed in the folds
  const bd = N.S([[686, 246], [702, 222], [744, 200], [800, 174], [830, 190], [834, 212], [804, 222], [768, 236], [738, 252], [718, 270], [698, 276], [684, 264]], 0.7); X.body(C, bd, { col: '#b8a684', dark: '#3a2c1e', lite: '#fff4d8', w: 6, r: 9, sh: [3, 6], inside: () => { for (const q of [[[704, 266], [740, 232], [800, 200]], [[700, 256], [736, 220], [806, 188]], [[712, 268], [752, 240], [826, 212]]]) { X.line(C, q, 4.6, '#4a3826', 0.75); X.line(C, q.map(e => [e[0], e[1] + 4]), 2, '#fff4d8', 0.5); } C.raw('<ellipse cx="766" cy="212" rx="19" ry="6" fill="none" stroke="#3c2a58" stroke-width="4" transform="rotate(-26 766 212)"/><ellipse cx="765" cy="212" rx="7" ry="5" fill="#3c2a58" transform="rotate(-26 765 212)"/>'); } });
  // finger and thumb at the temple, the arm coming up from below into them
  { const tp = [836, 204], a = +(process.env.HA || -104), k = 0.82, sd = +(process.env.SD || 1), mk = w => A3.gloveHand(C, w, a, k, { sk: '#a08c76', side: sd, fg: A3.PINCH }), t0 = mk([0, 0]).P(170, -38), w = [tp[0] - t0[0], tp[1] - t0[1]]; N.cuffHand(C, [w[0] + 108, w[1] + 340], [w[0] + 2, w[1] + 6], 50, () => mk(w).draw(), { t0: 0, past: 4 }); N.LOG('wrist ' + w.map(Math.round)); }
  return C.svg();
};
