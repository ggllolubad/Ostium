'use strict';
// Gall Ink. Leaning in, pouring one-handed. Chain: the elementalist tips the gall-ink jar forward by its neck, held in
// his fist -> sick-green ink pours from its mouth in one falling stream -> it lands on the iron
// plate the foe wears -> it runs down into the plate's seams and round its rivets, which bubble and fume where the ink
// eats the iron (Toxin, more for each Armor it has).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_gall_ink', C = hy.card(id, { land: [700, 300], course: 'toxin' });
  P.inkDefs(C);
  // the foe in its plate: the breastplate worn, its neck at the collar, along the line of its body
  const F = hy.foe(C, 'stand', { at: [840, 608], h: 500 });
  const hip = [840, 608 - 200 * F.s], axv = [hip[0] - F.collar[0], hip[1] - F.collar[1]], prot = Math.atan2(-axv[0], axv[1]) * 180 / Math.PI;
  const pip = [387, 60], pcp = [F.collar[0] - 2, F.collar[1] + 6], ps = Math.hypot(axv[0], axv[1]) * 1.05 / 980, PA = q => P.pinAt(pip, pcp, prot, ps, q);
  EL.pin(C, 'el_strip_the_plate', pip, pcp, prot, ps, { filter: 'url(#fig)' });
  // the hero, leaning in: the jar's neck in his far fist, its foot on his near palm, tipped toward the foe
  const pose = Object.assign({ torso: 8, head: 4, upperarm_f: -30, forearm_f: -10, thigh_n: -30, shin_n: 34, thigh_f: 24 }, EL.HANG);
  const R = EL.hero(C, pose, [250, 500], 1.0, { hide: ['sign', 'book'], hand: 'hand_f' });
  const g = R.grip(), nI = [462, 140], bI = [520, 840];
  // tipped forward by its neck: its mouth down toward the foe, its belly back under his arm
  const js = 0.18, ja = -170 - Math.atan2(bI[1] - nI[1], bI[0] - nI[0]) * 180 / Math.PI;
  const J = q => P.pinAt(nI, g, ja, js, q);
  P.ground(C, 300, 150, 600);
  R.put();
  EL.pin(C, id, nI, g, ja, js, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the pour: one stream from the mouth falling onto the plate's upper chest
  const m = J([465, 45]), hit = PA([290, 470]), arc = []; for (let i = 0; i <= 7; i++) { const t = i / 7; arc.push([m[0] + (hit[0] - m[0]) * t, m[1] + (hit[1] - m[1]) * t * t - Math.sin(Math.PI * t) * 40]); }
  EL.glow(C, hit, 90, 'toxin', 0.6);
  EL.liquid(C, arc, 26, 12, { body: '#7a9a2a', core: '#d8e88a', shade: '#2a3a08', drops: 3 });
  // the ink run down the plate: down the ridge and into the seams, rivets bubbling, fume rising off the bite
  for (const [a, b] of [[[290, 490], [300, 760]], [[360, 500], [420, 720]], [[220, 520], [170, 700]]]) EL.inkStroke(C, [PA(a), PA([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), PA(b)], 11, 'toxin', { drips: 1, gloss: true });
  for (const q of [[170, 700], [420, 720], [300, 800], [560, 560]]) { const p = PA(q); EL.glow(C, p, 26, 'toxin', 0.7);
    for (let i = 0; i < 4; i++) { const b = [p[0] + (C.r() - 0.5) * 18, p[1] + (C.r() - 0.5) * 12], r = 2.5 + C.r() * 3.5; C.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(r)}" fill="#c8d870" stroke="#1e2a08" stroke-width="1.4"/><circle cx="${f(b[0] - r * 0.3)}" cy="${f(b[1] - r * 0.3)}" r="${f(r * 0.3)}" fill="#ffffff" opacity="0.8"/>`); } }
  P.puffs(C, [hit[0] + 20, hit[1] - 10], 180, { w: 30, n: 5, drift: 0.4, col: '#d8dcb0', shade: '#4a5020', op: 0.6, curls: 0 });
  return C.svg();
};
