'use strict';
// Sour Milk. Chain: the Hexweaver heaves her bowl of curdled milk at the foes' line (near fist on its rim, far fist
// under its foot, the bowl tipped mouth-first toward them) -> the milk leaves over the bowl's low lip as one slung
// body, curds and all -> it breaks over the hood of the middle foe (the target takes most) and its torn ends reach the
// foe on either side -> it lies on their hoods and runs down their cloaks: sour, green, Toxin on all three.
// Anchor: her near fist. The bowl's traced left rim end (trace/hx__sour_milk.json: rimL) is pinned ON that fist; the
// far fist is then solved to the bowl's traced foot; the milk starts at the low end of the traced milk face (pool) and
// ends on the middle foe's measured crown; each foe is drenched from its own crown inside its own outline.
// Layers: foes -> hero -> bowl -> near fist again over the rim -> milk in flight -> milk on the foes -> their eyes.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), AL = require('../parts_al'), CK = require('../../card_kit'), { hy, f, smooth } = K;
const MILK = { body: '#b9bd7c', core: '#f6f6d8', shade: '#5c6230', foam: '#eef0c8' };
module.exports = () => {
  const C = hy.card('sour_milk', { land: [640, 300] }); P.inkDefs(C);
  const sc = 1.08, o = { at: [204, 408], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const Fs = [hy.foe(C, 'stand', { at: [1044, 612], h: 400, back: true }), hy.foe(C, 'stand', { at: [928, 616], h: 384 }), hy.foe(C, 'stand', { at: [806, 618], h: 340 })];
  // her near fist, then the bowl from it, then her far fist to the bowl's foot
  const base = { torso: -16, head: -10, thigh_f: 24, shin_f: -24 };
  const near = X.reach(base, o, 'n', [372, 262], { sh: [-80, 30], el: [-60, 85] }), Fn = near.c;
  const id = 'sour_milk', T = X.feats(id), bs = 0.186, rot = 24;
  const bowl = X.pinPlan(id, [T.points.rimL[0] + 44, T.points.rimL[1] + 8], Fn, rot, bs);
  const foot = bowl.at([430, 950]);   // under the bowl's belly, short of its foot (the foot itself is beyond her reach)
  const far = X.reach(near.pose, o, 'f', foot, { sh: [0, 220], el: [-220, 60] }), pose = far.pose;
  X.draw(C, pose, o);
  bowl.put(C);
  // what is left in the bowl is the same pale sour milk that is in the air: the traced milk face, lit
  const poolC = X.region(bowl, 'pool'), pcx = X.centroid(poolC);
  C.raw(`<path d="${X.D(poolC, true)}" fill="#dcdea6" opacity="0.86"/><path d="${X.D(poolC.map(q => [pcx[0] + (q[0] - pcx[0]) * 0.8, pcx[1] + (q[1] - pcx[1]) * 0.8]).filter(q => q[1] < pcx[1] - 4))}" fill="none" stroke="${MILK.core}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>`);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the milk: from the low end of the traced milk face, slung up and over onto the middle foe's crown
  const pool = X.region(bowl, 'pool'), lip = pool.reduce((a, q) => (q[0] > a[0] ? q : a), pool[0]), Ft = Fs[1], land = [Ft.top[0] + 18, Ft.top[1] - 12];
  for (const F of [Fs[0], Fs[2]]) AL.drench(C, F, [F.top[0], F.top[1] + 4], 96, { col: MILK, runs: 3, drips: 1, film: 0.4 });
  AL.drench(C, Ft, [Ft.top[0], Ft.top[1] + 2], 170, { col: MILK, runs: 6, drips: 2, film: 0.55 });
  const sl = AL.slosh(C, AL.arc([lip[0] - 10, lip[1] - 4], land, 70, 7), 58, { col: MILK, start: 0.46, head: 0.5, fingers: 4, drops: 3, fan: 1.3, flen: 1.5, sag: 0.7, endT: 0.9 });
  // curds: soft lumps of uneven size carried in the milk and left on the hoods
  const curd = (p, r) => { const d = smooth(CK.blob(C.r, p, r, 8, 0.45, 0.9), true, 0.8); C.raw(`<path d="${d}" fill="#f2f0d2" stroke="#4a4e22" stroke-width="1.5"/><path d="${smooth(CK.blob(C.r, [p[0] + r * 0.2, p[1] + r * 0.3], r * 0.55, 6, 0.4, 0.9), true, 0.8)}" fill="#c6c68c" opacity="0.7"/>`); };
  const n = sl.Pp.length; for (const [t, dy, r] of [[0.3, -3, 5], [0.46, 6, 8], [0.58, -8, 6], [0.7, 4, 9.5], [0.8, -6, 6.5]]) { const q = sl.Pp[Math.round(t * (n - 1))]; curd([q[0], q[1] + dy], r); }
  for (const [F, dx, dy, r] of [[Ft, 20, 20, 7], [Ft, 34, 44, 5]]) AL.onFoe(C, F, () => curd([F.top[0] + dx, F.top[1] + dy], r));   // on the back of the target's hood, clear of its eyes
  for (const F of Fs) AL.foeEyes(C, F);
  if (process.env.HXDBG) console.warn('  HY sour_milk: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'Fn', Fn.map(Math.round), 'foot', foot.map(Math.round), 'lip', lip.map(Math.round), 'land', land.map(Math.round)].join(' '));
  return C.svg();
};
