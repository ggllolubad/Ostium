'use strict';
// Silver Tongue. Chain: the Hexweaver plants her long silver spoon upright like a crozier, its violet glass bowl raised
// over the foes' line -> what the three foes have (their guard and their strength) comes off them as streams of silver
// light -> the streams pour into the glass in the bowl, which fills and glows; each foe is left hexed, a cord at its
// neck ("Everything you have looks better in my glass").
// Anchor: her measured near fist (X.reach to a point in front of her shoulder). The spoon's handle is laid through that
// fist (foot on the floor line, leaning a little toward the foes), so the grip is exact. Each stream runs from a foe's
// measured chest to the measured centre of the spoon's glass.
// Layers: foes -> their Hex cords -> hero -> spoon (handle, bowl, glass) -> near fist redrawn over the handle -> the three
// streams (their ends clipped to the glass's rim so they go INTO it) -> the glow in the glass.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('silver_tongue', { land: [640, 200] }); P.inkDefs(C);
  // the three foes in a row at the right, leaning toward the glass as it draws on them
  const F1 = hy.foe(C, 'pulled', { at: [690, 612], h: 390 }), F2 = hy.foe(C, 'pulled', { at: [845, 612], h: 430 }), F3 = hy.foe(C, 'recoil', { at: [985, 612], h: 385 });
  const foes = [F1, F2, F3];
  for (const F of foes) X.hexCord(C, F, { w: 6 });
  // her: upright at the left, chin up toward the bowl
  const sc = 1.12, o = { at: [262, 432], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -6, head: -10, thigh_n: -6, shin_n: 4, thigh_f: 10, shin_f: -2 };
  const R0 = X.probe(base, o), shN = R0.J('upperarm_n'), shF = R0.J('upperarm_f');
  const near = X.reach(base, o, 'n', [shN[0] + 150, shN[1] + 28], { sh: [-120, 60], el: [-90, 90], step: 4 });
  const far = X.reach(near.pose, o, 'f', [shF[0] + 8, shF[1] + 230], { sh: [-60, 120], el: [-60, 90], step: 4 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n');
  X.draw(C, pose, o);
  // the spoon through the fist: foot on the floor, leaning toward the foes
  const lean = 7 * Math.PI / 180, foot = [fn[0] - Math.tan(lean) * (598 - fn[1]), 598], L = 560, top = [foot[0] + Math.sin(lean) * L, foot[1] - Math.cos(lean) * L];
  P.ground(C, foot[0], 60, 600, 0.5);
  let S; X.lit(C, () => { S = X.spoon(C, foot, top, { w: 20, bw: 0.3, bl: 0.3, sq: 0.8 }); });
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the streams: off each foe's chest, rising and arcing into the glass
  const g = S.gc;
  const cols = [['#cfd8e8', '#ffffff', '#6a7890'], ['#e0e6f2', '#ffffff', '#7a88a0'], ['#cfd8e8', '#ffffff', '#6a7890']];
  // they gather into one river a little out from the bowl, which then pours into the glass
  const meet = [g[0] + 150, g[1] - 6];
  foes.forEach((F, i) => { const c = [F.chest[0] + F.facing * -28, F.chest[1] + 10], up = [c[0] - 30 + i * 6, c[1] - 70 - i * 10];
    const mid = [(up[0] + meet[0]) / 2 + 10, Math.min(up[1], meet[1]) - 30 + i * 18];
    X.motes(C, X.curve([c, up, mid, meet]), 18, 14, { col: cols[i][0], hot: cols[i][1], deep: cols[i][2], n: 90, ops: [0.22, 0.4, 0.7, 0.9] }); });
  X.motes(C, X.curve([meet, [(meet[0] + g[0]) / 2, meet[1] - 14], g]), 34, 20, { col: '#e4eaf4', hot: '#ffffff', deep: '#8a94a8', n: 80, ops: [0.25, 0.45, 0.75, 0.95] });
  // the glass fills: a swirl of light inside the bowl
  if (!C._hxsoft) { C._hxsoft = 1; C.def(`<filter id="hxsoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>`); }
  C.raw(`<g clip-path="url(#${S.gid})" style="mix-blend-mode:screen"><circle cx="${f(g[0])}" cy="${f(g[1])}" r="${f(S.BW * 0.7)}" fill="#e8d8ff" opacity="0.55" filter="url(#hxsoft)"/></g>`);
  X.glint(C, [g[0] - S.BW * 0.35, g[1] - S.BL * 0.2], 34, -30);
  if (process.env.HXDBG) console.warn('  HY silver_tongue: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fist ' + fn.map(Math.round) + ' glass ' + g.map(Math.round));
  return C.svg();
};
