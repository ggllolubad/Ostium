'use strict';
// Garden Simple. Chain: the alchemist holds a tied bunch of sage from the garden by its bound stems and steeps it, leaf end
// down, in a bowl of hot water standing on the stone -> the green goes out of the leaves into the water round them ->
// the steam of it rises past his face: one herb, one use, a simple (heals 2, gains 2 Block, sheds 2 stress).
// Anchors: the bunch hangs from the rig's measured far fist (its twine in the fist); the bowl is placed FROM the
// bunch, so its leaf end is under the water; the water lies in the bowl's own traced mouth (trace/du_drain_the_bowl.json)
// and the leaves are hidden below the bowl's traced near rim; the stone is placed from the bowl's foot.
// Layers: stone -> bowl -> water in its traced mouth -> the bunch (clipped at the near rim) -> the green in the water
// and a ripple round the stems -> steam -> the alchemist -> his fist over the twine.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
const KK = require('../../card_kit');
module.exports = () => {
  const C = hy.card('fl_simple', { land: [640, 330] });
  P.inkDefs(C);
  const scale = 0.88, at = [392, 598 - 262 * scale], base = { head: 16, torso: 12 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_f');
  const best = A.reach(C, base, 'f', [sh[0] + 150, sh[1] + 86], o, { ua: [-60, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, best.pose, o), fist = R.fist('f');
  // the bunch, hung leaf end down from the fist
  const ha = 84, hk = 1.0, hlen = 150, tipB = [fist[0] + Math.cos(ha * Math.PI / 180) * hlen * hk, fist[1] + Math.sin(ha * Math.PI / 180) * hlen * hk];
  // the bowl, placed from the bunch: its water a hand above the bunch's leaf tips
  const bid = 'du_drain_the_bowl', bs = 0.142, fI = A.cen(A.traced(bid, 'fill')), wc = [tipB[0] - 4, tipB[1] - 34], HW = { at: A.at(fI, wc, 0, bs) }, water = A.tracedAt(bid, 'fill', HW), foot = HW.at([1160, 800]);
  S.slab(C, foot[0] - 250, foot[0] + 330, foot[1] - 46, foot[1] + 22, { inset: 46 });
  P.ground(C, foot[0], 120, foot[1] - 2, 0.5);
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  A.pin(C, bid, fI, wc, 0, bs);
  // the water, in the bowl's own mouth: clear and dark, lit along the far side
  const wcl = 'sw' + C.id_(), far = S.chainOf(water, 'far'), near = S.chainOf(water, 'near'), xs = water.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ww = x1 - x0;
  C.def(`<clipPath id="${wcl}"><path d="${A.DL(water, true)}"/></clipPath><clipPath id="${wcl}n"><path d="${A.DL([...near, [x1 + 300, near[near.length - 1][1]], [x1 + 300, -200], [x0 - 300, -200], [x0 - 300, near[0][1]]], true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${wcl})"><path d="${A.DL(water, true)}" fill="#4f706c"/><path d="${A.DL(far.map(q => [q[0], q[1] + 7]))}" fill="none" stroke="#b9d2cc" stroke-width="8" opacity="0.55"/>`);
  // the green going out of the leaves into the water, thickest round the bunch
  const sf = 'sg' + C.id_(); C.def(`<filter id="${sf}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`);
  for (const [dx, dy, r, col, op] of [[0, 0, 0.2, '#35601f', 0.95], [-0.2, 0.02, 0.2, '#5a8a2c', 0.6], [0.22, 0.03, 0.18, '#48782a', 0.6], [0.36, -0.01, 0.12, '#5a8a2c', 0.35]]) C.raw(`<path d="${KK.pathD(KK.blob(C.r, [wc[0] + dx * ww, wc[1] + 4 + dy * ww], r * ww, 10, 0.5, 0.3), true)}" fill="${col}" opacity="${op}" filter="url(#${sf})"/>`);
  C.raw('</g>');
  // the bunch, its leaf end under the water: nothing of it shows below the bowl's near rim
  C.raw(`<g clip-path="url(#${wcl}n)">`); A.herbBunch(C, fist, ha, hk, { len: hlen }); C.raw('</g>');
  // the water closing over the leaves, and the ripple round the stems where they go in
  C.raw(`<g clip-path="url(#${wcl})"><path d="${A.DL(water, true)}" fill="#3f6a3a" opacity="0.5"/><ellipse cx="${f(wc[0] + 2)}" cy="${f(wc[1] + 1)}" rx="${f(ww * 0.2)}" ry="${f(ww * 0.05)}" fill="none" stroke="#dfeee6" stroke-width="2.2" opacity="0.85" stroke-dasharray="${f(ww * 0.22)} ${f(ww * 0.07)} ${f(ww * 0.1)} ${f(ww * 0.09)}"/><path d="${A.DL(far.slice(3, 10).map(q => [q[0], q[1] + 12]))}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.5"/></g>`);
  // steam off the hot water, rising and drifting back past him
  P.puffs(C, [wc[0] - ww * 0.2, wc[1] - 12], 220, { w: 36, n: 7, drift: -0.22, op: 0.62 });
  P.puffs(C, [wc[0] + ww * 0.24, wc[1] - 10], 160, { w: 30, n: 5, drift: 0.12, op: 0.5 });
  R.put();
  R.over(['hand_f']);
  return C.svg();
};
