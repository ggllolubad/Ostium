'use strict';
// Volley. Wide. Chain: a rack on the tail of a cart holds his loaded crossbows ready, three left in it, broadside, prods
// across, each spanned with a bolt in it -> he has just fired one (his bow still at his cheek, loosed) and will drop it
// for the next -> three bolts already in the air in a spread toward the foes off the right edge, their trails at
// slightly different angles (X shots). Stance: RACK (turned to the rack, reaching for the next bow), not FIRE.
// The rack: two timber uprights and two cross-rails on the cart's tail-board, the bows lying across the rails with their
// stocks angled up (fewer, bigger bows: three, drawn by me with fbar forms so they read at 117 px).
// Layers: floor (fades) -> cart (wheel, tail-board) -> rack -> bows in it -> him -> bolts in the air and trails.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_volley', { land: [940, 200] });
  P.inkDefs(C);
  const floorY = 590; S.floorFade(C, 450, { col: '#3e3226', op: 0.85, band: 100 });
  // the cart's tail: a big spoked wheel and the tail-board
  { const wc = [170, 470], wr = 110; C.raw(`<circle cx="${wc[0]}" cy="${wc[1]}" r="${wr}" fill="none" stroke="${INK}" stroke-width="26"/><circle cx="${wc[0]}" cy="${wc[1]}" r="${wr}" fill="none" stroke="#6a4a30" stroke-width="18"/><circle cx="${wc[0]}" cy="${wc[1]}" r="${wr - 4}" fill="none" stroke="#a07a52" stroke-width="2" stroke-dasharray="40 30"/>`);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; A.fbar(C, [[wc[0] + Math.cos(a) * 22, wc[1] + Math.sin(a) * 22], [wc[0] + Math.cos(a) * (wr - 8), wc[1] + Math.sin(a) * (wr - 8)]], 12, { pal: A.PAL.wood, t: 3 }); }
    A.rivet(C, wc, 22, '#5a5048'); }
  A.fbar(C, [[30, 400], [420, 392]], 44, { pal: A.PAL.wood, t: 22, grain: 6, seed: 2 });
  // the rack: two uprights, two rails
  for (const x of [70, 360]) A.fbar(C, [[x, 392], [x + 6, 160]], 22, { pal: A.PAL.wood, t: 8, grain: 3, seed: x });
  for (const y of [180, 290]) A.fbar(C, [[50, y + 6], [392, y]], 18, { pal: A.PAL.wood, t: 6, grain: 3, seed: y });
  // three loaded crossbows across the rails, broadside: tiller angled up-right, prod across, string to the nut, a bolt
  const xbow = (butt, ang, L) => { const u = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)], n = [-u[1], u[0]], T = (a, b = 0) => [butt[0] + u[0] * a + n[0] * b, butt[1] + u[1] * a + n[1] * b];
    const pr = T(L * 0.86), span = 110, tA = T(L * 0.86 - 30, -span), tB = T(L * 0.86 - 30, span), nut = T(L * 0.55);
    for (const tp of [tA, tB]) C.raw(`<path d="M${f(tp[0])},${f(tp[1])}L${f(nut[0])},${f(nut[1])}" stroke="#2e2416" stroke-width="5.4"/><path d="M${f(tp[0])},${f(tp[1])}L${f(nut[0])},${f(nut[1])}" stroke="#cbbd98" stroke-width="3.4"/>`);
    A.fbar(C, [T(0), T(L * 0.5), T(L)], [26, 22, 20], { pal: A.PAL.wood, t: 8, grain: 3, seed: Math.round(butt[1]) });
    A.fbar(C, [tA, T(L * 0.86 - 8, -span * 0.5), pr, T(L * 0.86 - 8, span * 0.5), tB], [10, 13, 15, 13, 10], { pal: A.PAL.steel, t: 4 });
    A.bolt(C, T(L * 1.02, -3), u, L * 0.5, { w: 7, vane: '#e2d4ae' });
    C.raw(`<ellipse cx="${f(nut[0])}" cy="${f(nut[1])}" rx="7" ry="5" fill="#d2c6a8" stroke="${INK}" stroke-width="1.4"/>`); };
  xbow([80, 278], -58, 210); xbow([200, 284], -64, 210); xbow([318, 290], -70, 210);
  // him beside the cart: the bow he just fired dropped at his feet, turning to the rack, his near hand closing on the
  // stock of the next loaded bow (not another shot from the cheek: FIRE is used up)
  const s = 0.74, base = { torso: -6, head: -10 }, o = { at: [470, 400], scale: s, hide: ['crossbow'] };
  const grab = [350, 290];   // the stock of the rightmost bow in the rack
  const rn = A.reach(C, base, 'n', grab, Object.assign({ mirror: true }, o), { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rn.pose, Object.assign({ mirror: true }, o)); R.put();
  // the dropped bow on the floor at his feet, a bolt fallen beside it
  A.fbar(C, [[560, floorY - 6], [720, floorY + 8]], 20, { pal: A.PAL.wood, t: 6, grain: 3 });
  A.fbar(C, [[690, floorY - 36], [706, floorY + 2], [722, floorY + 38]], 10, { pal: A.PAL.steel, t: 3 });
  // three bolts in flight in a spread toward the foes off the right edge, far out
  const m = [700, 200];
  for (const [x, y, a] of [[1100, 120, -6], [1020, 210, -2], [1090, 300, 3]]) { const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], tp = [x, y];
    A.bolt(C, tp, u, 120, { w: 9, halo: 2.5, vane: '#e2d4ae' }); A.trailBack(C, [tp[0] - u[0] * 130, tp[1] - u[1] * 130], u, 200, { n: 3, spread: 6, op: 0.35 }); }
  A.log('pv_volley', `rn ${rn.d.toFixed(1)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
