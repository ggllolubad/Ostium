'use strict';
// Brew. Chain: the alchemist holds the long-handled posnet of hot pitch out in front of him by the end of its handle ->
// he tips it over its far rim -> the pitch goes over the lip in one heavy, slow rope that stretches thinner all the long
// way down -> into the mouth of an empty clay pot standing on an iron trivet on the floor, piling where it lands: a
// Fire Pot is being made (Brew a Fire Pot).
// Anchors: the pan hangs from the rig's measured far fist (handle end in the fist, the handle running on from it to the
// pan); the pour starts at the far end of the pan's traced pitch rim (trace/al__al_brew.json) and ends at the
// centre of the pot's traced mouth (trace/al__fl_firepot.json); the pot is placed FROM the lip (mouth straight under
// it, foot on the floor), and the trivet from the pot's foot.
// Layers: floor shadows -> trivet -> pot -> the dark of its mouth -> the rope of pitch -> the pot's near lip over it ->
// the alchemist -> the pan -> his fist over the handle end -> the pitch welling over the lip -> smoke.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brew', { land: [640, 330] });
  P.inkDefs(C);
  const scale = 0.86, at = [214, 598 - 262 * scale], base = { head: 12, torso: 5 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const bf = A.reach(C, base, 'f', [at[0] + 184, at[1] - 176], o, { ua: [-90, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o), fist = R.fist('f');
  // the pan: handle end in his fist, the handle running on ahead of it to the pan, the pan tipped over its far rim
  const id = 'al_brew', H = A.hold(C, id, [1440, 40], [456, 195], fist, 27, 250, { skip: true, flip: true });
  const rim = A.tracedAt(id, 'pitch', H), lip = rim.reduce((b, q) => (q[0] > b[0] ? q : b)), pc = A.cen(rim);   // the far end of the traced rim: the pouring lip, clear of the pan's body below it
  // the empty fire pot, placed from the lip: its mouth straight under it, its foot on the trivet on the floor
  const pid = 'fl_firepot', mI = A.cen(A.traced(pid, 'mouth')), floorY = 588, ps = 0.15, pm = [lip[0] + 8, floorY - ps * (1076 - mI[1])], drop = pm[1] - lip[1], Hp = { at: A.at(mI, pm, 0, ps) }, foot = Hp.at([436, 1076]);
  P.ground(C, foot[0], 96, 600, 0.5);
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  // the trivet: an iron ring on three splayed legs, the pot's foot sitting in the ring
  for (const [dx, sp] of [[-30, -12], [30, 12], [2, 3]]) C.cel(poly([[foot[0] + dx - 3.5, foot[1] - 8], [foot[0] + dx + 3.5, foot[1] - 8], [foot[0] + dx + sp + 3.5, 602], [foot[0] + dx + sp - 3.5, 602]]), '#3e4046', { w: 2.4, tone: 0.1, hatch: 0.2, rough: false });
  A.pin(C, pid, mI, pm, 0, ps);
  C.raw(`<path d="M${f(foot[0] - 36)},${f(foot[1] - 9)}Q${f(foot[0])},${f(foot[1] + 5)} ${f(foot[0] + 36)},${f(foot[1] - 9)}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${f(foot[0] - 36)},${f(foot[1] - 9)}Q${f(foot[0])},${f(foot[1] + 5)} ${f(foot[0] + 36)},${f(foot[1] - 9)}" fill="none" stroke="#5a5d64" stroke-width="4.5" stroke-linecap="round"/><path d="M${f(foot[0] - 30)},${f(foot[1] - 8)}Q${f(foot[0] - 8)},${f(foot[1] + 1)} ${f(foot[0] + 6)},${f(foot[1] + 1)}" fill="none" stroke="#c4c8ce" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>`);
  // inside the pot's mouth: dark, the first of the pitch lying in it
  const mouth = A.tracedAt(pid, 'mouth', Hp), mcl = 'pm' + C.id_(); C.def(`<clipPath id="${mcl}"><path d="${A.DL(mouth, true)}"/></clipPath>`);
  C.raw(`<path d="${A.DL(mouth, true)}" fill="#120a06" stroke="${INK}" stroke-width="2"/>`);
  const land = [pm[0] - 1, pm[1] + 4];
  C.raw(`<g clip-path="url(#${mcl})"><ellipse cx="${f(land[0])}" cy="${f(land[1] + 4)}" rx="15" ry="5" fill="${A.TAR.body}" stroke="${INK}" stroke-width="1.6"/><path d="M${f(land[0] - 11)},${f(land[1] + 3)}q10,-6 21,0" stroke="${A.TAR.core}" stroke-width="2" fill="none" opacity="0.8"/></g>`);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s, { flip: true });
  R.over(['hand_f']);
  // the rope of pitch: heavy at the lip, stretching thin over its long fall, swaying once, piling where it lands
  A.stream(C, [lip, [lip[0] + 6, lip[1] + 20], [lip[0] + 9, lip[1] + drop * 0.45], [lip[0] + 4, lip[1] + drop * 0.78], land], 20, 8, { thick: true, col: A.TAR, lw: 2.2 });
  const near = S.chainOf(mouth, 'near'); C.raw(`<path d="${A.DL(near)}" fill="none" stroke="#3a3432" stroke-width="5" stroke-linecap="round"/><path d="${A.DL(near.map(q => [q[0], q[1] + 2.5]))}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`);
  // the pitch gathered at the low side of the pan and welling over the lip, glossy
  const wcl = 'pw' + C.id_(); C.def(`<clipPath id="${wcl}"><path d="${A.DL(rim, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${wcl})"><path d="${A.DL(rim.map(q => A.lerp2(q, lip, 0.42)), true)}" fill="${A.TAR.body}"/><path d="${A.DL(S.chainOf(rim.map(q => A.lerp2(q, lip, 0.42)), 'far'))}" fill="none" stroke="${A.TAR.core}" stroke-width="3" stroke-linecap="round" opacity="0.75" stroke-dasharray="34 12 10 16"/></g>`);
  C.raw(`<path d="${smooth([[lip[0] - 22, lip[1] - 8], [lip[0] - 6, lip[1] - 11], [lip[0] + 8, lip[1] - 4], [lip[0] + 10, lip[1] + 9], [lip[0] - 2, lip[1] + 10], [lip[0] - 14, lip[1] + 2]], true, 0.8)}" fill="${A.TAR.body}" stroke="${INK}" stroke-width="2.2"/><path d="M${f(lip[0] - 14)},${f(lip[1] - 5)}q8,-5 16,0" stroke="${A.TAR.core}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  P.puffs(C, [pc[0] - 10, pc[1] - 16], 150, { w: 34, n: 6, drift: -0.25, col: '#8a8078', shade: '#2a2420', op: 0.42 });
  return C.svg();
};
