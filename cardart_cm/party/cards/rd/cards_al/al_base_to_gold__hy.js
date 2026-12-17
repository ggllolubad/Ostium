'use strict';
// Crucible. Chain: the foe cowers, soaked, its arms over its hood -> the alchemist, close on it, holds the crucible out at the full
// reach of his arm over its head and tips it -> the molten metal goes over the crucible's rim in a bright rope -> it
// strikes the wet hood: the water on the foe goes to lightning, forks of it running down the soaked cloak from where
// the metal lands (Deal 4; all Water on the target becomes Lightning).
// Anchors: the crucible sits in the rig's measured far fist; the rope starts at the low point of its traced mouth
// (trace/al__al_base_to_gold.json) and ends on the foe's measured crown; the forks start there and run to points of
// the foe's own outline.
// Layers: foe -> wet on it (clipped) -> the forks -> the rope of metal and its splash -> the alchemist -> crucible -> fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_base_to_gold', { land: [700, 260] });
  P.inkDefs(C);
  const F = hy.foe(C, 'cower', { at: [770, 612], h: 470 }), crown = [F.top[0] - 6, F.top[1] + 6];
  A.drench(C, F, [F.top[0], F.top[1]], 190, { runs: 6, drips: 2, film: 0.14 });
  const scale = 0.9, at = [330, 598 - 262 * scale], base = { torso: 6, head: 6, thigh_f: -14, shin_f: 10, thigh_n: 12 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const best = A.reach(C, base, 'f', [crown[0] - 150, crown[1] - 96], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 180, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, best.pose, o), fist = R.fist('f');
  const id = 'al_base_to_gold', H = A.hold(C, id, [380, 760], [350, 90], fist, 14, 96, { skip: true });
  const rim = A.tracedAt(id, 'mouth', H), lip = rim.reduce((b, q) => (q[0] + q[1] > b[0] + b[1] ? q : b));
  // the water on it gone to lightning: forks from where the metal lands, down the soaked cloak to its own outline
  for (const q of [F.front, F.outline[12], F.chest]) C.raw(A.FXR.bolt(C.r, [crown[0] + 6, crown[1] + 10], [q[0] + (q[0] < crown[0] ? 8 : -8), q[1]]));
  // the rope of metal: over the rim, falling, bright; it spatters where it lands
  C.glow(crown[0], crown[1], 64, '#ffd870', 0.5);
  A.stream(C, [lip, [lip[0] + 14, lip[1] + 10], [A.lerp2(lip, crown, 0.6)[0] + 10, A.lerp2(lip, crown, 0.6)[1]], crown], 15, 9, { thick: true, col: A.GOLD, lw: 2 });
  A.burst(C, crown, 58, { dir: -Math.PI / 2, spread: 3.2, n: 6, drops: 3, sag: 0.8, heart: 0.3, col: A.GOLD, shift: 1 });
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s);
  // the metal standing in the crucible's mouth, run to its low side, white-hot
  const cl = 'cg' + C.id_(); C.def(`<clipPath id="${cl}"><path d="${A.DL(rim, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cl})"><path d="${A.DL(rim, true)}" fill="#3a1c0c"/><path d="${A.DL(rim.map(q => A.lerp2(q, lip, 0.4)), true)}" fill="${A.GOLD.body}"/><path d="${A.DL(rim.map(q => A.lerp2(q, lip, 0.7)), true)}" fill="${A.GOLD.core}" opacity="0.85"/></g><path d="${A.DL(rim, true)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`);
  R.over(['hand_f']);
  A.foeEyes(C, F);
  return C.svg();
};
