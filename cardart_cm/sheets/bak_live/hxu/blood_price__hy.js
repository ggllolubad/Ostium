'use strict';
// Pricked Thumb (seen close). Chain: the Hexweaver brings her iron pin down, point first, into the thumb of her own
// other fist -> a bead of blood wells where the point stands, runs over the fist and gathers under it -> the drop falls
// into the mouth of the price jar that stands below, where every earlier drop lies dark in the bottom (Lose 1 HP: the
// price paid, a drop at a time).
// Anchor: her near fist (measured from the rig). The pin's point is put ON the top of that fist (the far fist is solved
// a pin's length above it and turned so the pin runs to that point); the jar is placed FROM the fist: the middle of
// its traced mouth (trace/hx__blood_price.json, line 'top') stands straight under the fist's underside.
// Layers: table slab -> jar -> the drop inside it -> the jar's far rim -> hero -> the
// bead, the run over the fist -> the falling drop -> fresh red in the old blood (clipped to the traced blood).
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('blood_price', { land: [640, 300] }); P.inkDefs(C);
  const sc = 1.56, o = { at: [240, 514], scale: sc, rot: 0, hide: ['poppet'] }, U = (x, y) => [o.at[0] + x * sc, o.at[1] + y * sc];   // U: rig units from her hips
  const base = { torso: -3, head: 4 };
  // her near fist held out in front of her chest, below her chin, so her face is clear above the arm
  const near = X.reach(base, o, 'n', U(172, -134), { sh: [-60, 30], el: [-60, 60] }), Fn = near.c;
  // the prick: the top of the near fist; the far fist a pin's length up the pin's line, out in front of her brow
  const W = [Fn[0] + 2, Fn[1] - 17 * sc], pd = X.norm([-0.12, 1]), Lp = 74 * sc - 3;
  const far = X.reach(near.pose, o, 'f', [W[0] - pd[0] * Lp, W[1] - pd[1] * Lp], { sh: [-20, 80], el: [-60, 60] });
  const Rp = X.probe(far.pose, o), t0 = Rp.tip('pin'), h0 = X.fist(Rp, 'f');
  const pose = Object.assign({}, far.pose, { hand_f: X.deg([W[0] - h0[0], W[1] - h0[1]]) - X.deg([t0[0] - h0[0], t0[1] - h0[1]]) });
  const R0 = X.probe(pose, o), tip = R0.tip('pin');
  // the jar, from the fist's underside
  const under = [Fn[0] + 5, Fn[1] + 20 * sc];
  const id = 'blood_price', T = X.feats(id), top = T.lines.top, tA = top[0], tB = top[top.length - 1], tm = [(tA[0] + tB[0]) / 2, (tA[1] + tB[1]) / 2];
  const js = 0.215, jar = X.pinPlan(id, tm, [under[0], under[1] + 32], -6, js), mouth = jar.at(tm);
  // the table it stands on: a stone slab, its top face under the jar's foot
  const foot = jar.at([340, 880]);
  require('../surf').slab(C, foot[0] - 250, foot[0] + 330, foot[1] - 40, foot[1] + 12, { inset: 40, col: '#5f5c63' });
  P.ground(C, foot[0] + 6, 96, foot[1] - 4, 0.5);
  jar.put(C);
  // a drop already inside, seen through the glass
  C.raw('<g opacity="0.72">'); P.bloodDrop(C, [mouth[0] + 1, mouth[1] + 58], 5.2); C.raw('</g>');
  // the jar's open mouth: its far rim, an ellipse on the traced top edge (the cut-out shows the mouth side-on only)
  const hw = Math.hypot(tB[0] - tA[0], tB[1] - tA[1]) / 2, ang = X.deg([tB[0] - tA[0], tB[1] - tA[1]]);
  X.inPin(C, jar, C2 => C2.raw(`<g transform="translate(${f(tm[0])},${f(tm[1])}) rotate(${f(ang)})"><path d="M${f(-hw)},0A${f(hw)},${f(hw * 0.2)} 0 0,1 ${f(hw)},0A${f(hw)},${f(hw * 0.06)} 0 0,0 ${f(-hw)},0Z" fill="#9fb3b2" fill-opacity="0.55" stroke="#140a06" stroke-width="13" stroke-linejoin="round"/><path d="M${f(-hw * 0.82)},${f(-hw * 0.1)}A${f(hw)},${f(hw * 0.2)} 0 0,1 ${f(hw * 0.3)},${f(-hw * 0.19)}" fill="none" stroke="#f2f6f4" stroke-width="7" stroke-linecap="round" opacity="0.8"/></g>`));
  X.draw(C, pose, o);
  // the bead where the point stands, the run over the side of the fist to its underside, the drop falling to the jar
  P.blood(C, [W[0] + 1, W[1] + 5], 7.5, { runs: 0, fleck: 0 });
  X.bloodRun(C, [[W[0] + 5, W[1] + 9], [Fn[0] + 15 * sc, Fn[1] - 6 * sc], [Fn[0] + 15 * sc, Fn[1] + 8 * sc], [under[0] + 6, under[1] - 2]], 6.5, 5.5);
  P.bloodDrop(C, [under[0] + 5, under[1] + 24], 6);
  // fresh red spreading in the old blood at the bottom, under the label
  const bl = X.region(jar, 'blood'), cb = 'jb' + C.id_(), bc = X.centroid(bl); C.def(`<clipPath id="${cb}"><path d="${X.D(bl, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cb})" opacity="0.8"><path d="M${f(bc[0] - 4)},${f(bc[1] - 34)}C${f(bc[0] + 10)},${f(bc[1] - 14)} ${f(bc[0] - 16)},${f(bc[1] - 6)} ${f(bc[0] - 4)},${f(bc[1] + 8)}C${f(bc[0] + 8)},${f(bc[1] + 16)} ${f(bc[0] + 22)},${f(bc[1] + 4)} ${f(bc[0] + 14)},${f(bc[1] - 8)}C${f(bc[0] + 8)},${f(bc[1] - 18)} ${f(bc[0] + 6)},${f(bc[1] - 28)} ${f(bc[0] - 4)},${f(bc[1] - 34)}Z" fill="#8e140c" stroke="#3a0604" stroke-width="1.2"/><path d="M${f(bc[0] - 2)},${f(bc[1] - 26)}Q${f(bc[0] + 4)},${f(bc[1] - 12)} ${f(bc[0] - 4)},${f(bc[1] - 2)}" fill="none" stroke="#d0503c" stroke-width="2" stroke-linecap="round" opacity="0.8"/></g>`);
  if (process.env.HXDBG) console.warn('  HY blood_price: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'Fn', Fn.map(Math.round), 'tip', tip.map(Math.round), 'W', W.map(Math.round), 'mouth', mouth.map(Math.round)].join(' '));
  return C.svg();
};
