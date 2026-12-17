'use strict';
// Anathema (bell_book_candle). Chain: a candle burns on a shut, clasped book at a hexed foe's feet -> the Hexweaver
// brings a long iron snuffer down over its flame with both fists on the pole -> the candle goes out, and its smoke
// rises and winds round the foe's neck like a noose (the curse made final: Doom). No bell.
// Anchor: the floor line and the foe's measured front. The book lies on the floor just in front of the foe; the
// candle stands on the book's measured top face; the snuffer's cone sits over the candle's measured wick; the pole
// runs from the cone's hinge up and back along a fixed slant, and her two fists are solved onto two points of it; the
// smoke starts under the cone's rim and ends at the foe's measured collar, wound round its neck (foeSpan at that height).
// Layers: foe -> book (back face, top, front with clasps) -> candle (wax pool, body, drips) -> the last of the flame
// under the cone -> smoke behind the foe's neck -> hero -> pole -> cone -> both fists redrawn on the pole -> smoke in
// front of the neck.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bell_book_candle', { land: [640, 420] }); P.inkDefs(C);
  const floor = 604;
  const Fo = hy.foe(C, 'stand', { at: [830, floor + 6], h: 480 }), k = Fo.s;
  X.hexCord(C, Fo, { w: 6 });
  // the book: shut, lying on the floor before the foe; seen a little from above: top face, front edge (spine side
  // away), page block on the right end, brass clasps over the front
  const bx = 640, bw = 170, bd = 54, bt = 36, by = floor - 4;   // centre x, width, depth (foreshortened), thickness, front-bottom y
  const fr = [[bx - bw / 2, by - bt], [bx + bw / 2, by - bt], [bx + bw / 2, by], [bx - bw / 2, by]];
  const top = [[bx - bw / 2 + 14, by - bt - bd * 0.55], [bx + bw / 2 + 14, by - bt - bd * 0.55], [bx + bw / 2, by - bt], [bx - bw / 2, by - bt]];
  const side = [[bx + bw / 2, by - bt], [bx + bw / 2 + 14, by - bt - bd * 0.55], [bx + bw / 2 + 14, by - bd * 0.55], [bx + bw / 2, by]];
  P.ground(C, bx + 6, bw + 40, floor + 2, 0.6);
  // seen from its fore-edge: the top board (dark leather, a tooled line round it), under it the page block (cream, its
  // leaves showing as fine lines), the bottom board; the end of the block on the right; two brass clasps over the
  // block from board to board
  const tb = 9, pb = [[bx - bw / 2 + 4, by - bt + tb], [bx + bw / 2 - 4, by - bt + tb], [bx + bw / 2 - 4, by - tb * 0.8], [bx - bw / 2 + 4, by - tb * 0.8]];
  X.lit(C, () => {
    C.raw(`<path d="${X.D(side, true)}" fill="#2a1e22" stroke="#120a08" stroke-width="2.4" stroke-linejoin="round"/>`);
    C.raw(`<path d="${X.D(fr, true)}" fill="#22181c" stroke="#120a08" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="${X.D(pb, true)}" fill="#e2d6b8" stroke="#3a2c20" stroke-width="1.6"/>`);
    for (let i = 1; i < 6; i++) { const y = pb[0][1] + (pb[3][1] - pb[0][1]) * i / 6; C.raw(`<path d="M${f(pb[0][0] + 2)},${f(y)}H${f(pb[1][0] - 2)}" stroke="#b4a482" stroke-width="1"/>`); }
    C.raw(`<path d="${X.D([pb[0], pb[1]])}" stroke="#7a6a52" stroke-width="2"/>`);
    C.raw(`<path d="${X.D(top, true)}" fill="#2a1e22" stroke="#120a08" stroke-width="2.4" stroke-linejoin="round"/><path d="${X.D([top[0], top[1]])}" stroke="#6a5560" stroke-width="2.4"/>`
      + `<path d="${X.D(top.map(q => X.lerp(q, X.centroid(top), 0.16)), true)}" fill="none" stroke="#8a6a3a" stroke-width="1.6" opacity="0.8"/>`);
    for (const t of [0.24, 0.76]) { const c = [bx - bw / 2 + bw * t, by - bt / 2];
      C.raw(`<rect x="${f(c[0] - 8)}" y="${f(by - bt - 2)}" width="16" height="${f(bt + 4)}" rx="3" fill="#a07a2a" stroke="#2a1a06" stroke-width="2"/><rect x="${f(c[0] - 6)}" y="${f(c[1] - 4)}" width="12" height="9" rx="2" fill="#d8b050" stroke="#2a1a06" stroke-width="1.4"/><path d="M${f(c[0] - 5)},${f(by - bt)}v${f(bt - 2)}" stroke="#f0d890" stroke-width="1.6" opacity="0.8"/>`); }
  });
  // the candle on the book's top face
  const cb = [bx - 8, by - bt - bd * 0.3], cw = 30, ch = 92, wick = [cb[0], cb[1] - ch];
  X.lit(C, () => {
    C.raw(`<ellipse cx="${f(cb[0])}" cy="${f(cb[1])}" rx="${f(cw * 0.95)}" ry="7" fill="#e8dcc0" stroke="#2a2016" stroke-width="2"/>`
      + `<path d="M${f(cb[0] - cw / 2)},${f(cb[1])}V${f(wick[1] + 6)}Q${f(cb[0])},${f(wick[1] - 2)} ${f(cb[0] + cw / 2)},${f(wick[1] + 6)}V${f(cb[1])}Z" fill="#e6d8b8" stroke="#2a2016" stroke-width="2.4"/>`
      + `<path d="M${f(cb[0] + cw / 2 - 6)},${f(wick[1] + 10)}V${f(cb[1] - 4)}" stroke="#b8a888" stroke-width="7" opacity="0.6"/><path d="M${f(cb[0] - cw / 2 + 5)},${f(wick[1] + 10)}V${f(cb[1] - 6)}" stroke="#fffaf0" stroke-width="3" opacity="0.8"/>`
      + `<path d="M${f(cb[0] - cw / 2)},${f(wick[1] + 14)}q-3,14 1,26q3,-6 1,-26Z" fill="#efe4c8" stroke="#2a2016" stroke-width="1.6"/><path d="M${f(cb[0] + cw / 2)},${f(wick[1] + 12)}q4,10 0,18q-3,-4 0,-18Z" fill="#efe4c8" stroke="#2a2016" stroke-width="1.6"/>`);
  });
  // the last of the flame, caught under the cone: a low orange tongue and its glow, going out
  C.glow(wick[0], wick[1] - 4, 50, '#f0a040', 0.6);
  C.raw(`<path d="M${f(wick[0] - 6)},${f(wick[1] + 2)}Q${f(wick[0] - 3)},${f(wick[1] - 12)} ${f(wick[0] + 2)},${f(wick[1] - 16)}Q${f(wick[0] + 6)},${f(wick[1] - 6)} ${f(wick[0] + 6)},${f(wick[1] + 2)}Z" fill="#e8902c" stroke="#3a1404" stroke-width="1.4"/><path d="M${f(wick[0])},${f(wick[1] + 2)}v-8" stroke="#1a1010" stroke-width="2.4"/>`);
  // the smoke: out from under the cone, up and round the foe's neck (the part behind the neck first)
  const cy = Fo.collar[1] + 6, sp = X.foeSpan(Fo, cy), coneBot = wick[1] - 6;
  const sm0 = [wick[0] + 26, coneBot - 6], rise = [[sm0[0] + 20, sm0[1] - 40], [sm0[0] - 6, sm0[1] - 110], [sp[0] + 10, cy + 40], [sp[0] - 8, cy + 6]];
  S.smoke(C, [sm0, ...rise], 34, { col: '#aaa2b2', shade: '#3a3440', op: 0.95 });
  // her: at the left, both fists on the snuffer's pole, bringing it down
  const hinge = [wick[0] - 4, wick[1] - 62], ang = 27 * Math.PI / 180, ud = [-Math.cos(ang), -Math.sin(ang)];
  const gN = [hinge[0] + ud[0] * 210, hinge[1] + ud[1] * 210], gF = [hinge[0] + ud[0] * 310, hinge[1] + ud[1] * 310], butt = [hinge[0] + ud[0] * 400, hinge[1] + ud[1] * 400];
  const sc = 1.2, o = { at: [300, 446], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 10, head: 10, thigh_n: -16, shin_n: 12, thigh_f: 14, shin_f: -4 };
  const near = X.reach(base, o, 'n', gN, { sh: [-160, 100], el: [-140, 140], step: 3 });
  const far = X.reach(near.pose, o, 'f', gF, { sh: [-160, 160], el: [-140, 140], step: 3 }), pose = far.pose;
  X.draw(C, pose, o);
  // the pole: dark iron, a lit upper edge, a ring at its butt
  X.lit(C, () => C.raw(`<path d="M${f(butt[0])},${f(butt[1])}L${f(hinge[0])},${f(hinge[1])}" stroke="#141216" stroke-width="12" stroke-linecap="round"/><path d="M${f(butt[0])},${f(butt[1])}L${f(hinge[0])},${f(hinge[1])}" stroke="#46444c" stroke-width="7" stroke-linecap="round"/><path d="M${f(butt[0] + 1)},${f(butt[1] - 2)}L${f(hinge[0] + 1)},${f(hinge[1] - 2)}" stroke="#a8a8b4" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`
    + `<circle cx="${f(butt[0])}" cy="${f(butt[1])}" r="9" fill="none" stroke="#141216" stroke-width="6"/><circle cx="${f(butt[0])}" cy="${f(butt[1])}" r="9" fill="none" stroke="#5a5862" stroke-width="3"/>`));
  // the cone: a tall narrow iron cone hung from the pole's end by a hinge, its mouth over the wick (not a bell: straight
  // sides to a point, a thin rolled rim), lit on its left side
  const cT = [hinge[0] + 6, hinge[1] + 4], cH = 64, cW = 46, cL = [wick[0] - cW / 2, coneBot], cR = [wick[0] + cW / 2, coneBot];
  X.lit(C, () => C.raw(`<path d="M${f(cT[0])},${f(cT[1])}L${f(cR[0])},${f(cR[1])}Q${f(wick[0])},${f(coneBot + 7)} ${f(cL[0])},${f(cL[1])}Z" fill="#2e2c34" stroke="#0c0a0e" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M${f(cT[0] - 1)},${f(cT[1] + 6)}L${f(cL[0] + 7)},${f(cL[1] - 3)}" stroke="#9a98a8" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`
    + `<path d="M${f(cL[0])},${f(cL[1])}Q${f(wick[0])},${f(coneBot + 7)} ${f(cR[0])},${f(cR[1])}" fill="none" stroke="#6a6874" stroke-width="3"/>`
    + `<circle cx="${f(hinge[0])}" cy="${f(hinge[1])}" r="6" fill="#46444c" stroke="#0c0a0e" stroke-width="2"/>`));
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  // the smoke wound round the front of the neck, its end thinning off the far side
  S.smoke(C, [[sp[0] - 8, cy + 6], [(sp[0] + sp[1]) / 2, cy + 16], [sp[1] + 8, cy + 2], [sp[1] + 30, cy - 18]], 28, { col: '#aaa2b2', shade: '#3a3440', op: 0.95 });
  if (process.env.HXDBG) console.warn('  HY bell_book_candle: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' hinge ' + hinge.map(Math.round) + ' collar ' + Fo.collar.map(Math.round) + ' span ' + sp.map(Math.round));
  return C.svg();
};
