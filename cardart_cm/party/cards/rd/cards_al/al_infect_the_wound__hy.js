'use strict';
// Foul Basin. Chain: the alchemist heaves the basin of foul green water in both hands, tipping it over its far rim ->
// the water leaves it in one thick green body -> it lands square on the open, bleeding gash in the foe's chest ->
// the foulness goes into the wound: the blood running from it runs green (Apply 1 Toxin, plus 1 per Bleed).
// Anchors: the basin is held by its cloth-draped rim in the rig's measured near fist, its far rim in the measured far
// fist; the water starts at the low end of the basin's traced water (trace/al__al_infect_the_wound.json) and ends on
// the gash; the gash is placed from the foe's own front outline; all that lies on the foe is clipped to the foe.
// Layers: foe -> gash and its runs (clipped) -> eyes -> the alchemist -> basin -> both fists over its rims -> the thrown
// water -> its burst on the gash -> green runs below it.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
const FOUL = { body: '#7d9632', core: '#eef4b8', shade: '#34420f', foam: '#c3d184' };
module.exports = () => {
  const C = hy.card('al_infect_the_wound', { land: [760, 300] });
  P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [900, 612], h: 480 }), hit = A.lerp2(F.shoulder, F.front, 0.5), fr = F.outline.slice(0, 5).slice().sort((p, q) => p[1] - q[1]), frontAt = y => { for (let i = 0; i < fr.length - 1; i++) if (y >= fr[i][1] && y <= fr[i + 1][1]) return fr[i][0] + (fr[i + 1][0] - fr[i][0]) * (y - fr[i][1]) / (fr[i + 1][1] - fr[i][1]); return y < fr[0][1] ? fr[0][0] : fr[fr.length - 1][0]; };
  // the gash: a long open cut slanting across the chest, a hand inside the foe's front edge, bleeding in three runs
  const gc = [frontAt(hit[1]) + 46, hit[1] + 6], gu = [Math.cos(1.0), Math.sin(1.0)], gn = [-gu[1], gu[0]], G = (t, s) => [gc[0] + gu[0] * t + gn[0] * s, gc[1] + gu[1] * t + gn[1] * s];
  A.onFoe(C, F, () => {
    for (const [t, len, w] of [[30, 150, 4.2], [8, 96, 3.2], [-14, 190, 3.6]]) A.run(C, G(t, 3), len, w, A.WINE);
    C.raw(`<path d="${smooth([G(-46, 0), G(-18, -9), G(16, -10), G(48, 0), G(16, 9), G(-18, 8)], true, 0.8)}" fill="#7a100a" stroke="#1c0403" stroke-width="2.4"/><path d="${smooth([G(-34, 0), G(-10, -4), G(14, -4), G(36, 0), G(12, 3), G(-10, 3)], true, 0.8)}" fill="#2a0504"/><path d="${smooth([G(-30, -6), G(-6, -11), G(22, -10)], false, 0.8)}" stroke="#f08070" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  });
  A.foeEyes(C, F);
  // the alchemist from the thighs up, leaning into the heave
  const scale = 1.08, at = [214, 470], base = { torso: 12, head: 2 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const bn = A.reach(C, base, 'n', [at[0] + 96, at[1] - 110], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R1 = A.hero(C, bn.pose, o), nf = R1.fist('n');
  const id = 'al_infect_the_wound', H = A.hold(C, id, [1170, 440], [30, 440], nf, 15, 300, { skip: true, flip: true });
  const bf = A.reach(C, bn.pose, 'f', H.at([640, 100]), o, { ua: [-90, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s, { flip: true });
  R.over(['hand_n', 'hand_f']);
  // the water: it gathers at the low end of the basin, goes over the rim in one body and lands on the gash
  const water = A.tracedAt(id, 'water', H), low = water.reduce((b, q) => (q[0] > b[0] ? q : b)), lip = H.at([34, 452]);
  const wcl = 'fb' + C.id_(); C.def(`<clipPath id="${wcl}"><path d="${A.DL(water, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${wcl})"><path d="${A.DL(water.map(q => A.lerp2(q, low, 0.3)), true)}" fill="${FOUL.body}" opacity="0.9"/><path d="${A.DL(water.map(q => A.lerp2(q, low, 0.3)).slice(0, 10))}" fill="none" stroke="${FOUL.core}" stroke-width="2.6" opacity="0.7" stroke-linecap="round"/></g>`);
  const land = G(0, -4), gap = land[0] - lip[0];
  A.slosh(C, [A.lerp2(low, lip, 0.4), lip, [lip[0] + gap * 0.3, lip[1] - 34], [lip[0] + gap * 0.62, lip[1] - 30 + (land[1] - lip[1]) * 0.4], [lip[0] + gap * 0.9, lip[1] + (land[1] - lip[1]) * 0.86], land], 92, { head: 0.66, fingers: 0, drops: 0, start: 0.22, tear: 2, endT: 1, col: FOUL });
  A.burst(C, land, 70, { dir: -2.2, spread: 3.2, n: 6, drops: 3, heart: 0.26, sag: 0.6, col: FOUL });
  A.onFoe(C, F, () => { for (const [t, len, w] of [[20, 120, 4], [-4, 170, 3.4]]) A.run(C, G(t, 12), len, w, FOUL); });
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `basin reach n ${bn.d.toFixed(1)} f ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} lip ${lip.map(Math.round)} land ${land.map(Math.round)}\n`);
  return C.svg();
};
