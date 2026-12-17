'use strict';
// Hand of Glory. Chain: the Alchemist stands sick behind the Hexweaver, his face and hands blotched with violet sores
// -> her far fist on his shoulder draws them off him (the sores on him fade where her hand is) -> in her near fist she
// holds up the Hand of Glory, its four finger-candles burning violet with what she took -> the violet smoke rolls off
// the flames onto the foe, and the same sores bloom on its hood (Move every ailment off the other hero carrying the most
// onto the target; apply Hex). "You dropped this."
// Anchor: the Hand of Glory (rd/hx_obj/hand_it_back.png, hole filled; trace/hx__hand_it_back.json: outline, the
// stand's neck below the cuff, each candle flame's tip). Her near fist is solved onto the measured neck and drawn again
// over it; the flames are repainted violet on their measured tips; the void stroke (element_fx) starts at the flame tips
// and ends on the foe's measured shoulder (below its eyes). The ally (alchemist rig) stands behind her at the left; her far fist is solved onto his measured
// near shoulder (his upperarm_n joint). The sores are drawn on measured points of his rig (head, hands) and of the foe
// (head, chest), clipped to its outline.
// Layers: ally -> his sores (faded) -> foe -> its sores -> hero -> Hand of Glory -> her near fist again -> violet
// flames -> the void stroke to the foe.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), FX = require('../../element_fx'), { hy, f, smooth } = K, { rigFig } = require('../rig');
const ROT = '#7a3aa8';
// a sore: a raised violet blotch with a dark wet centre and a pale rim (op: how much of it is left)
function sore(C, p, r, op = 1) { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, k = 0.75 + 0.5 * C.r(); pts.push([p[0] + Math.cos(a) * r * k, p[1] + Math.sin(a) * r * k * 0.8]); }
  C.raw(`<g opacity="${op}"><path d="${smooth(pts, true, 0.8)}" fill="${ROT}" stroke="#1a0626" stroke-width="1.4"/><circle cx="${f(p[0] + r * 0.1)}" cy="${f(p[1] + r * 0.1)}" r="${f(r * 0.38)}" fill="#2a0a3a"/><path d="M${f(p[0] - r * 0.6)},${f(p[1] - r * 0.3)}Q${f(p[0])},${f(p[1] - r * 0.85)} ${f(p[0] + r * 0.6)},${f(p[1] - r * 0.35)}" fill="none" stroke="#d8b0f0" stroke-width="1.4" opacity="0.8"/></g>`); }
module.exports = () => {
  const C = hy.card('hand_it_back', { land: [760, 260] }); P.inkDefs(C);
  // the ally, sick and stooped, behind her at the left
  // the Hand of Glory, held up in her near fist by its stand
  const id = 'hand_it_back', T = X.feats(id), hs = 0.34, G = [560, 330], hg = X.pinPlan(id, T.points.neck, G, 6, hs);
  const sc = 1.3, o = { at: [380, 505], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 0, head: -6, thigh_n: -16, shin_n: 12, thigh_f: 18, shin_f: -4, hand_n: -30 };
  const near = X.reachPick(base, o, 'n', [G[0] - 6, G[1] + 6], R2 => -R2.J('forearm_n')[1], { sh: [-160, 40], el: [-40, 160], step: 4, tol: 6 });
  // her far arm hanging behind her
  const shf = X.probe(base, o).J('upperarm_f');
  const far = X.reach(near.pose, o, 'f', [shf[0] - 40, shf[1] + 250], { sh: [-40, 220], el: [-100, 60], step: 4 }), pose = far.pose;
  // the ally leans on her: his near fist solved onto the back of her near shoulder
  const Rh = X.probe(pose, o), sb = Rh.J('upperarm_n'), lean = [sb[0] - 26 * sc, sb[1] + 6];
  const oa = { at: [150, 488], scale: 1.12, rot: 0, hide: ['flask', 'bandage', 'still'] }, pa0 = { torso: 16, head: 26, upperarm_f: 20 };
  const ar = S.reach('alchemist', pa0, oa, '_n', lean, { sh: [-160, 60], el: [-60, 140], step: 5 }), pa = ar.pose;
  K.lit(C, () => rigFig(C, 'alchemist', pa, Object.assign({ filter: 'url(#fig)' }, oa)));
  const Ra = rigFig(X.blank(), 'alchemist', pa, oa), ah = Ra.J('head'), ahn = Ra.J('hand_n');
  for (const [p, r, op] of [[[ah[0] + 30, ah[1] - 40], 11, 0.45], [[ah[0] + 14, ah[1] - 18], 8, 0.35]]) sore(C, p, r, op);
  const F = hy.foe(C, 'recoil', { at: [905, 606], h: 480 });
  const cf = 'cf' + C.id_(); C.def(`<clipPath id="${cf}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cf})">`); for (const [dx, dy, r] of [[-34, 120, 13], [0, 150, 11], [-40, 190, 12], [-10, 230, 14], [-36, 270, 10]]) sore(C, [F.head[0] + dx, F.head[1] + dy], r, 1); C.raw('</g>');
  // her far arm reaching back to his shoulder
  X.draw(C, pose, o);
  K.lit(C, () => rigFig(C, 'alchemist', pa, Object.assign({}, oa, { only: ['hand_n'] })));
  hg.put(C);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the candle flames, burning violet now, on their measured tips; the smoke off them onto the foe
  const tips = T.points.flames.map(q => hg.at([q[0], q[1] + 24]));
  for (const t of tips) { C.glow(t[0], t[1] - 6, 34, '#b070ff', 0.8); C.raw(`<path d="M${f(t[0])},${f(t[1] - 26)}C${f(t[0] + 9)},${f(t[1] - 10)} ${f(t[0] + 10)},${f(t[1] + 6)} ${f(t[0])},${f(t[1] + 10)}C${f(t[0] - 10)},${f(t[1] + 6)} ${f(t[0] - 9)},${f(t[1] - 10)} ${f(t[0])},${f(t[1] - 26)}Z" fill="#9a5ae0" stroke="#3a1260" stroke-width="1.6"/><path d="M${f(t[0])},${f(t[1] - 14)}C${f(t[0] + 4)},${f(t[1] - 4)} ${f(t[0] + 4)},${f(t[1] + 4)} ${f(t[0])},${f(t[1] + 6)}C${f(t[0] - 4)},${f(t[1] + 4)} ${f(t[0] - 4)},${f(t[1] - 4)} ${f(t[0])},${f(t[1] - 14)}Z" fill="#f0e0ff"/>`); }
  const t0 = tips.reduce((a, q) => [a[0] + q[0] / tips.length, a[1] + q[1] / tips.length], [0, 0]), tgt = [F.shoulder[0] + 6, F.shoulder[1] + 30];
  // what the flames took off him, flung from them onto the foe: the game's own void stroke, from the flame tips to its hood
  S.smoke(C, [[t0[0] + 6, t0[1] - 26], [t0[0] + 110, t0[1] - 64], [(t0[0] + tgt[0]) / 2 + 50, t0[1] - 52], [tgt[0] - 40, tgt[1] - 20], tgt], 74, { col: '#9a6ac8', shade: '#3a1a4e', op: 0.7 });
  if (process.env.HXDBG) console.warn('  HY hand_it_back: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'lean', lean.map(Math.round), 'ally', ar.d.toFixed(1), 'tips', tips.map(q => q.map(Math.round).join(',')).join(' ')].join(' '));
  return C.svg();
};
