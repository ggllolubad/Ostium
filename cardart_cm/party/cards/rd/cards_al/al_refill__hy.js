'use strict';
// Refill. Chain: the alchemist holds the copper funnel by its neck, his fist closed round it where the bowl narrows to the spout, brimming with the steeped draught, its spout set in
// the mouth of the empty glass on the floor -> the draught runs down out of the spout in a thin stream inside the glass
// -> it rings out on the surface as the level climbs, bubbles rising: the flask is full again (Refill 1 flask).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_refill', { land: [700, 360] });
  P.inkDefs(C);
  // the glass on the floor, stood upright
  const gid = 'du_cupping_glass', gs = 0.3, ga = 8, gb = [700, 597], gbI = [300, 905], G = A.at(gbI, gb, ga, gs);
  const mouth = G([225, 40]);
  // the funnel, its spout down in the glass's mouth
  const fid = 'al_refill', fs = 0.21, tipI = [232, 1078], tip = [mouth[0] + 2, mouth[1] + 36], F = A.at(tipI, tip, 0, fs, true);
  const ring = F([238, 712]);   // the neck where the bowl narrows into the spout
  const at = [250, 640], scale = 1.55, base = { head: 18, torso: 14 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const best = A.reach(C, base, 'f', ring, o, { ua: [-60, 150, 3], fa: [-150, 60, 3] });
  const R = A.hero(C, best.pose, o);
  P.ground(C, gb[0], 130, 598, 0.5);
  R.put();
  // the glass behind the funnel's spout; inside it, the stream from the spout to the surface, rings and bubbles on it
  A.pin(C, gid, gbI, gb, ga, gs);
  const surf = G([250, 590]);
  // the label is on the outside of the glass: the stream and the rings pass behind it
  const lab = [[112, 528], [567, 417], [618, 648], [155, 755]].map(G), lc = 'lb' + C.id_();
  C.def(`<clipPath id="${lc}"><path clip-rule="evenodd" d="M-100,-100H1300V800H-100Z${poly(lab)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${lc})">`);
  // the draught running down inside the glass: a thin stream that necks under the spout and twists as it falls
  A.stream(C, [[tip[0], tip[1] - 2], [tip[0] + 1, tip[1] + (surf[1] - tip[1]) * 0.4], [tip[0] - 1, tip[1] + (surf[1] - tip[1]) * 0.75], [tip[0] + 1, surf[1] + 2]], 9, 5, { twists: 3, col: A.WINE, lw: 1.8 });
  A.inImg(C, gbI, gb, ga, gs, C2 => {
    // where it lands: the surface dimpled and thrown up in a small lip, one broken ripple running out, bubbles of uneven size
    C2.raw(`<path d="M196,590Q250,566 304,590" stroke="#f0c8c0" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/><path d="M120,604Q250,560 392,600" stroke="#f0c8c0" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.5" stroke-dasharray="70 46 40 60"/>`);
    for (const [x, y, r] of [[196, 668, 15], [318, 742, 8], [262, 800, 11], [150, 760, 5]]) C2.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#a83a40" fill-opacity="0.5" stroke="#f0b0a8" stroke-width="3.5" opacity="0.85"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#ffffff" opacity="0.9"/>`);
  });
  C.raw('</g>');
  // the funnel, and the draught standing in its bowl: its surface lies in the bowl's own traced mouth, lit along the far
  // rim, turning slowly down into the neck (one dark dimple off centre, a curl of light round it)
  A.pin(C, fid, tipI, tip, 0, fs, { flip: true });
  const FH = { at: F }, fm = A.tracedAt(fid, 'mouth', FH), fc = A.cen(fm), fcl = 'fm' + C.id_(), S2 = require('../surf');
  C.def(`<clipPath id="${fcl}"><path d="${A.DL(fm, true)}"/></clipPath>`);
  const lvl = fm.map(q => [q[0], fc[1] + (q[1] - fc[1]) * 0.8 + 3]), farE = S2.chainOf(lvl, 'far'), xs = fm.map(q => q[0]), fw = Math.max(...xs) - Math.min(...xs);
  C.raw(`<g clip-path="url(#${fcl})"><path d="${A.DL(lvl, true)}" fill="${A.WINE.body}" stroke="${INK}" stroke-width="1.8"/><path d="${A.DL(lvl.map(q => [fc[0] + (q[0] - fc[0]) * 0.9, q[1] + 5]), true)}" fill="${A.WINE.shade}" opacity="0.45"/>`
    + `<path d="${A.DL(farE.slice(2, -2).map(q => [q[0], q[1] + 4]))}" fill="none" stroke="${A.WINE.core}" stroke-width="2.6" stroke-linecap="round" opacity="0.8" stroke-dasharray="${f(fw * 0.3)} ${f(fw * 0.08)} ${f(fw * 0.1)} ${f(fw * 0.12)}"/>`
    + `<ellipse cx="${f(fc[0] + fw * 0.06)}" cy="${f(fc[1] + 5)}" rx="${f(fw * 0.07)}" ry="${f(fw * 0.02)}" fill="${A.WINE.shade}" opacity="0.9"/><path d="M${f(fc[0] - fw * 0.12)},${f(fc[1] + 8)}q${f(fw * 0.16)},${f(fw * 0.07)} ${f(fw * 0.32)},${f(-fw * 0.005)}" fill="none" stroke="${A.WINE.core}" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/></g>`);
  R.over(['hand_f']);
  return C.svg();
};
