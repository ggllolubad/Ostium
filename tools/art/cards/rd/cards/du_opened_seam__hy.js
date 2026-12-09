'use strict';
// Opened Seam (hybrid): a chalk line is already drawn on the foe's cloak across the shoulder; the bloodletter's lancet,
// held like a pen, runs along it and opens it. Blood wells up along the cut and runs down; the foe doubles over away
// from the blade, a hand going to the shoulder. The chalk line is the tell: the cut follows a mark made before.
const hy = require('../hy');
const P = require('../parts');
const { DK, smooth, capsule, Card } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('du_opened_seam', { land: [700, 270] });
  // the foe's own hand going to its shoulder: the arm drawn first, so only the elbow and hand stand out of its front
  const FO = { at: [650, 610], h: 570, flip: true }, M = hy.foe(C, 'doubled', Object.assign({ measure: true }, FO));
  const D = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1), el = [M.front[0] + 44, M.front[1] + 20], hd = [M.shoulder[0] + 16, M.shoulder[1] + 6];
  const arm = capsule([M.chest[0] + 10, M.chest[1] + 10], el, 20, 18) + capsule(el, hd, 18, 15) + smooth([[hd[0] - 18, hd[1] + 14], [hd[0] - 22, hd[1] - 10], [hd[0] - 4, hd[1] - 24], [hd[0] + 16, hd[1] - 16], [hd[0] + 18, hd[1] + 8]], true, 0.7);
  C.fill(arm, D, 1, `stroke="${C.pal[3]}" stroke-width="5" stroke-opacity="0.6" stroke-linejoin="round"`); C.fill(arm, D);
  const F = hy.foe(C, 'doubled', FO);
  // the chalk line runs over the shoulder down the slope of the back the foe has turned to the bloodletter; the point
  // has opened it from the hood end and comes on down toward him, so the cut lies behind the point and the chalk ahead
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const o = F.outline, b0 = o[10], b1 = o[12], bd = [b1[0] - b0[0], b1[1] - b0[1]], bl = Math.hypot(bd[0], bd[1]), bu = [bd[0] / bl, bd[1] / bl], inN = [bu[1] * 36, -bu[0] * 36];
  const s0 = [b0[0] + inN[0] + bu[0] * 4, b0[1] + inN[1] + bu[1] * 4], s1 = [b0[0] + inN[0] + bu[0] * (bl - 6), b0[1] + inN[1] + bu[1] * (bl - 6)], cut = lerp(s0, s1, 0.44);
  // the lancet held like a pen in the striped sleeve's hand: the arm alone, large, in from over the top left of the
  // frame, the forearm level over the back and the blade down from the fingers to the line
  const BL = 150, v = [0.3, 0.95], hand = [cut[0] - v[0] * BL, cut[1] - v[1] * BL];
  const pose = { torso: 0, upperarm_n: -2, forearm_n: -22, hand_n: 40 }, A = { scale: 2.5, only: ['upperarm_n', 'forearm_n', 'hand_n'] };
  const h0 = rigFig(new Card('x', { back: false }), 'duelist_bloodletter', pose, Object.assign({ at: [0, 0] }, A)).J('hand_n');
  const armAt = [hand[0] - h0[0], hand[1] - h0[1]];
  // the chalk ahead of the point: a rough pale stroke; behind it the cut, a dark gash with a red lip
  for (let i = 0; i < 5; i++) { const p = lerp(cut, s1, i / 5 + 0.04), q = lerp(cut, s1, (i + 0.84) / 5); C.line(`M${p[0]},${p[1] + (i % 2) * 2}L${q[0]},${q[1] - (i % 2) * 2}`, { w: 10, col: '#ece6d6', op: 0.92 }); }
  C.line(`M${s0[0]},${s0[1]}L${cut[0]},${cut[1]}`, { w: 15, col: '#1c0402' });
  C.line(`M${s0[0]},${s0[1] + 2}L${cut[0]},${cut[1]}`, { w: 7, col: '#c8261a' });
  // the blood wells along the cut in beads and runs down the cloak, one long run and a short one
  const run = (p, len, w, bend) => { const L = [], Rt = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = p[0] + bend * Math.sin(t * Math.PI * 1.2), y = p[1] + len * t, ww = w * (1 - 0.35 * t); L.push([x - ww, y]); Rt.unshift([x + ww, y]); }
    const e = [p[0] + bend * Math.sin(Math.PI * 1.2), p[1] + len], r = w * 1.2, d = smooth(L.concat([[e[0] - r, e[1] + r * 0.6], [e[0], e[1] + r * 1.5], [e[0] + r, e[1] + r * 0.6]]).concat(Rt), true, 0.5);
    C.fill(d, '#a8160e', 1, 'stroke="#140604" stroke-width="2.4" stroke-linejoin="round"'); C.raw(`<path d="M${e[0] - r * 0.3},${e[1] + r * 0.4}q-2,4 0,8" stroke="#ff9a80" stroke-width="2.5" fill="none" opacity="0.7"/>`); };
  run(lerp(s0, cut, 0.3), 116, 10, 5); run(lerp(s0, cut, 0.84), 48, 8, -3);
  for (const t of [0.06, 0.52, 0.96]) { const p = lerp(s0, cut, t); C.raw(`<ellipse cx="${p[0] + 1}" cy="${p[1] - 4}" rx="7" ry="5.5" fill="#c42418" stroke="#140604" stroke-width="2.2"/>`); }
  const R = rigFig(C, 'duelist_bloodletter', pose, Object.assign({ at: armAt, filter: 'url(#fig)' }, A));
  if (R.J('upperarm_n')[1] > -20) console.warn('  HY du_opened_seam: the arm\'s shoulder shows in the frame');
  // the lancet: a bone handle in the fingers, a short leaf of steel to the line
  const n = [-v[1], v[0]], at = k => [hand[0] + v[0] * k, hand[1] + v[1] * k], q = (k, w) => [at(k)[0] + n[0] * w, at(k)[1] + n[1] * w], pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
  C.cel(`M${pt([q(-44, -12), q(52, -13), q(52, 13), q(-44, 12)])}Z`, '#d8ccb0', { w: 4.5 });
  C.cel(`M${pt([q(52, -10), q(52 + (BL - 52) * 0.45, -19), cut, q(52 + (BL - 52) * 0.45, 7), q(52, 10)])}Z`, P.STEEL, { w: 4.5, light: `M${pt([q(52, -10), q(52 + (BL - 52) * 0.45, -19), cut, q(52, 0)])}Z` });
  return C.svg();
};
