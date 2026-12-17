'use strict';
// Weeping Sores. Chain: the foe, reeling, has an open cut in its flank, bleeding -> the Hexweaver leans in and
// sifts grave dirt out of her fist into it -> the dirt settles in the open cut -> the cut weeps green ("An open cut is an open door": Toxin, more for each Bleed).
// Anchor: the wound, on the foe's real front edge (X.foeSpan at its measured front point, a little inside). Her far
// fist is solved onto a point straight above the wound, and the dirt falls from that fist into it; her near fist is
// solved onto her belt pouch.
// Layers: foe -> the wound (gash, blood runs, green weeping) -> hero -> the dirt sifting -> dirt lying in the cut.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('weeping_sores', { land: [700, 260] }); P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [810, 612], h: 540 });
  const yw = F.front[1] + 92, sp = X.foeSpan(F, yw), w = [sp[0] + 40, yw];
  // the cut: a slanting gash, old blood run down from it, and green pus weeping over the blood
  X.bloodRun(C, [[w[0] + 4, w[1] + 20], [w[0] + 8, w[1] + 70], [w[0] + 4, w[1] + 120]], 13, 6);
  X.bloodRun(C, [[w[0] + 18, w[1] + 26], [w[0] + 22, w[1] + 60], [w[0] + 26, w[1] + 92]], 10, 5);
  X.gash(C, [[w[0] - 12, w[1] - 64], [w[0] + 2, w[1] - 6], [w[0] + 20, w[1] + 50]], 24);
  X.bloodRun(C, [[w[0] + 10, w[1] + 22], [w[0] + 14, w[1] + 54], [w[0] + 12, w[1] + 80]], 10, 5, { fill: '#5a7a1a', edge: '#1a2406', lite: '#c8f08a', glint: '#f0ffd0' });
  C.glow(w[0] + 6, w[1], 70, '#7ad04a', 0.45);
  // her: a step back from it; far arm out at shoulder height, the fist straight above the cut, the dirt sifting out of
  // the bottom of it; near fist at her belt pouch, where the dirt came from
  const sc = 1.3, o = { at: [410, 496], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 6, head: 6, thigh_n: -12, shin_n: 8, thigh_f: 14, shin_f: -4, hand_n: 0, hand_f: 30 };
  const far = X.reach(base, o, 'f', [w[0] - 18, w[1] - 150], { sh: [-160, 120], el: [-80, 100], step: 3 });
  const pv = X.probe(far.pose, o).J('pelvis');
  const near = X.reach(far.pose, o, 'n', [pv[0] + 60, pv[1] - 20], { sh: [-140, 140], el: [-100, 100], step: 3 }), pose = near.pose;
  X.draw(C, pose, o);
  const fF = X.fist(X.probe(pose, o), 'f');
  X.sift(C, [fF[0] + 6, fF[1] + 18], [w[0] - 2, w[1] - 30], { n: 140, spread: 0.18 });
  // the dirt ground into the cut: a dark crumbled smear over its upper lip
  const r = C.r; let s2 = ''; for (let i = 0; i < 26; i++) { const t = r(), p = [w[0] - 6 + 20 * t + (r() - 0.5) * 12, w[1] - 36 + 64 * t + (r() - 0.5) * 10]; s2 += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1.6 + r() * 2.6)}" fill="${r() < 0.3 ? '#8a6a46' : '#3a2818'}" stroke="#120a04" stroke-width="0.6"/>`; } C.raw(s2);
  if (process.env.HXDBG) console.warn('  HY weeping_sores: ' + ['near', near.d.toFixed(1), 'far', far.d.toFixed(1), 'w', w.map(Math.round), 'fF', fF.map(Math.round)].join(' '));
  return C.svg();
};
