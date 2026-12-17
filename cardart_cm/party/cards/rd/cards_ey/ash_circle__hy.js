'use strict';
// Ash Circle (exhaust set, Hexweaver). Redo 2 (director: the ring read as a metal hoop).
// Chain: the ash of what has burnt, carried in a clay bowl in her far hand -> the Hexweaver stoops and lets it run in a
// thin stream from her near fist, walking it round a foe -> it lies on the floor as a heaped, broken ring of grey ash
// round the foe's feet, all but closed, the stream landing on its open end -> inside the ring the Hex mark on the foe
// (the knotted cord at its throat) chars black and smokes (Hex that grows with the exhausted pile).
// Anchor: the foe's foot line (measured from the foe's own outline: its lowest points). The ring is an ellipse on the
// floor centred on the middle of that line, wider than it on both sides; its far half is drawn before the foe, its near
// half after. Its open end is a measured point of the ring; her near fist is solved to a point straight above it, and
// the stream runs from the fist's underside down to that point.
// Layers: floor -> the ring's far half -> foe -> its charring cord -> the ring's near half -> hero -> the bowl -> her
// far fist again over its rim -> the stream of ash and the fresh heap where it lands.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), Y = require('../parts_ey'), X = Y.HX, S = Y.S, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ash_circle', { land: [760, 330] }); P.inkDefs(C); Y.defs(C);
  Y.floor(C, 452);
  // the foe, measured first: its foot line is the ring's centre line
  const fo = { at: [812, 528], h: 400 }, M = hy.foe(C, 'stand', Object.assign({ measure: true }, fo)), ys = M.outline.map(q => q[1]), ymax = Math.max(...ys), base = M.outline.filter(q => q[1] > ymax - 4).map(q => q[0]);
  const fc = [(Math.min(...base) + Math.max(...base)) / 2, ymax], half = (Math.max(...base) - Math.min(...base)) / 2, rx = half + 132, ry = rx * 0.23;
  // the ring runs from its open end (front left, where the ash is landing now) round the front, the right, the back,
  // and on to its start, leaving a gap at the left
  const a0 = Math.PI * 0.84, a1 = a0 + Math.PI * 1.84;
  const RG = Y.ashRing(C, fc, rx, ry, a0, a1, { w: 24, h: 20, gaps: [[0.36, 0.385], [0.7, 0.722]], seed: 5, specks: 8 });
  const end = RG.at(a0 + 0.03);
  // her: stooped at the open end, the near fist straight above it, the far fist at her waist with the bowl
  const sc = 0.9, o = { at: [430, 392], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const base0 = { torso: 42, head: 6, thigh_n: -16, shin_n: 26, thigh_f: 4, shin_f: 16 };
  const near = X.reach(base0, o, 'n', [end[0] - 2, end[1] - 104], { sh: [-60, 120], el: [-90, 90] }), Fn = near.c;
  const far = X.reach(near.pose, o, 'f', [Fn[0] - 96, Fn[1] - 54], { sh: [-40, 200], el: [-140, 140] }), Ff = far.c, pose = far.pose;
  RG.draw('back');
  const F = hy.foe(C, 'stand', fo);
  Y.charCord(C, F, { w: 10, smokeUp: 100 });
  RG.draw('front');
  { const P0 = X.probe(pose, o), fa = P0.J('foot_n'), fb = P0.J('foot_f'); C.raw(`<ellipse cx="${f((fa[0] + fb[0]) / 2 + 10)}" cy="${f(Math.max(fa[1], fb[1]) + 14)}" rx="90" ry="13" fill="#08060a" opacity="0.55" filter="url(#eyb6)"/>`); }
  X.draw(C, pose, o);
  // the bowl of ash hanging from her far fist by its rim
  const bw = 56, rim = [Ff[0] + 8, Ff[1] + 12];
  { const bd = `M${f(rim[0] - bw / 2)},${f(rim[1])}C${f(rim[0] - bw / 2)},${f(rim[1] + 30)} ${f(rim[0] - bw * 0.24)},${f(rim[1] + 40)} ${f(rim[0])},${f(rim[1] + 40)}C${f(rim[0] + bw * 0.24)},${f(rim[1] + 40)} ${f(rim[0] + bw / 2)},${f(rim[1] + 30)} ${f(rim[0] + bw / 2)},${f(rim[1])}Z`;
    X.lit(C, () => { C.cel(bd, '#8a6a4c', { w: 3.4, shadow: `M${f(rim[0] + 4)},${f(rim[1])}L${f(rim[0] + bw / 2)},${f(rim[1])}C${f(rim[0] + bw / 2)},${f(rim[1] + 30)} ${f(rim[0] + bw * 0.24)},${f(rim[1] + 40)} ${f(rim[0])},${f(rim[1] + 40)}Z`, sh: 'rgba(20,10,4,0.5)', hatch: 0.25, tone: 0.2 });
      C.raw(`<ellipse cx="${f(rim[0])}" cy="${f(rim[1])}" rx="${f(bw / 2)}" ry="8" fill="#2a1c14" stroke="#140a06" stroke-width="2.4"/>`);
      C.raw(Y.ashStamp(C, [rim[0] - 2, rim[1] + 3], bw * 0.44, 15, { k: 0.25, grain: 110 }));
      C.raw(`<path d="M${f(rim[0] - bw / 2)},${f(rim[1])}C${f(rim[0] - bw * 0.3)},${f(rim[1] + 9)} ${f(rim[0] + bw * 0.3)},${f(rim[1] + 9)} ${f(rim[0] + bw / 2)},${f(rim[1])}" fill="none" stroke="#c8a880" stroke-width="2" opacity="0.7"/>`); }); }
  X.draw(C, pose, o, { only: ['hand_f'] });
  // the stream: out of the bottom of her near fist, a thin run of loose ash falling straight to the ring's open end;
  // the fresh little heap where it lands
  const fb = [Fn[0] + 4, Fn[1] + 16];
  Y.powder(C, [fb[0] - 4, fb[1]], [fb[0] + 4, fb[1]], end[1] - 6, { drift: (end[0] - fb[0]), n: 3, w: 6, seed: 8, cloud: 0.5 });
  C.raw(Y.ashStamp(C, [end[0] + 4, end[1] + 3], 30, 20, { k: RG.k, grain: 160 }));
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: Math.round(near.d), far: Math.round(far.d), Fn, Ff, fc, rx, feet: [X.probe(pose, o).J('foot_n'), X.probe(pose, o).J('foot_f')] })); for (const q of [end, Fn, Ff, fc]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
