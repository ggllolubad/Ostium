'use strict';
// Hartshorn. Chain: the alchemist (close, from the waist, facing left) holds a stag's antler by the beam above its burr
// in his far fist, out over the brazier -> with the lancet in his near fist he scrapes the beam's under side -> the pale shavings curl off the blade and
// fall into a small crucible standing in the brazier's coals -> the heated horn gives off its sharp white salts, rising
// out of the crucible's mouth: smelling salts in the making (A hero sheds 3 stress; Brew Smelling Salts).
// Anchors: the antler is drawn in its own frame with its grip point in the rig's measured far fist; the scrape point
// is a point of the antler's beam mapped to the card; the crucible is placed FROM that point (its traced mouth's centre
// straight under it, trace/al__al_base_to_gold.json) and the brazier from the crucible (its traced coals round the
// crucible's foot, trace/al__al_cauterize.json); the lancet runs from the near fist to the scrape point.
// Layers: brazier -> crucible -> the inside of its mouth and the shavings in it -> coals over the crucible's foot ->
// the alchemist -> antler -> far fist over it -> lancet -> near forearm and fist over it -> falling shavings -> the salts.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_hartshorn', { land: [520, 260] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null';
  // the alchemist from the waist up at the right, facing left
  const scale = 1.3, at = [800, 580], base = { torso: 4, head: -8 }, o = { at, scale, hide: ['flask'], mirror: true, hand: 'hand_n' };
  const bf = A.reach(C, base, 'f', [596, 360], Object.assign({ bend: [0, 165] }, o), { ua: [-180, 180, 5], fa: [-165, 165, 5] });
  const R1 = A.hero(C, bf.pose, o), ff = R1.fist('f');
  // the antler in his far fist, its beam laid out to the left over the crucible
  const ak = 1.05, aa = -66;
  const grip = [2, -16], rr = aa * Math.PI / 180, aAt = q => { const x = q[0] - grip[0], y = q[1] - grip[1]; return [ff[0] + (x * Math.cos(rr) - y * Math.sin(rr)) * ak, ff[1] + (x * Math.sin(rr) + y * Math.cos(rr)) * ak]; };
  const scrape = aAt([-6, -124]), bladeOn = aAt([-10, -112]);
  // the near fist below and to the right, the lancet's edge up against the beam's under side
  const bn = A.reach(C, bf.pose, 'n', [scrape[0] + 100, scrape[1] + 110], Object.assign({ bend: [0, 165] }, o), { ua: [-180, 180, 5], fa: [-165, 165, 5] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  // the crucible straight under the scrape, standing in the brazier's coals
  const cs = 0.115, mouthC = A.cen(A.traced('al_base_to_gold', 'mouth')), mouthAt = [scrape[0] - 6, scrape[1] + 150];
  const HC = { ip: mouthC, cp: mouthAt, a: 0, s: cs, at: A.at(mouthC, mouthAt, 0, cs) }, foot = HC.at([380, 1040]);
  const bs = 0.34, coalC = A.cen(A.traced('al_cauterize', 'coals')), coalAt = [foot[0] + 8, foot[1] - 6], HB = { at: A.at(coalC, coalAt, 0, bs) };
  P.ground(C, coalAt[0], 200, 640, 0.3);
  A.pin(C, 'al_cauterize', coalC, coalAt, 0, bs);
  C.glow(coalAt[0], coalAt[1] - 10, 150, '#ff9a40', 0.55);
  A.pin(C, 'al_base_to_gold', mouthC, mouthAt, 0, cs);
  // the crucible's mouth: its dark inside, the far wall catching the coals' light, a little heap of shavings in it
  const mouth = A.tracedAt('al_base_to_gold', 'mouth', HC), mc = A.cen(mouth), mys = mouth.map(q => q[1]), mh = Math.max(...mys) - Math.min(...mys);
  { const cid = 'cm' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${A.DL(mouth, true)}"/></clipPath>`);
    C.raw(`<path d="${A.DL(mouth, true)}" fill="#24160e"/><g clip-path="url(#${cid})"><path d="${A.DL(mouth.map(q => [q[0], q[1] + mh * 0.55]), true)}" fill="#6a4630" opacity="0.8"/><path d="${A.DL(mouth.map(q => [q[0], q[1] + mh * 0.75]), true)}" fill="#24160e"/></g><path d="${A.DL(mouth, true)}" fill="none" stroke="${INK}" stroke-width="2"/>`);
    for (let i = 0; i < 5; i++) A.shaving(C, [mc[0] - 18 + i * 9 + (C.r() - 0.5) * 4, mc[1] + 2 + (i % 2) * 3], C.r() * 360, 0.55 + C.r() * 0.2); }
  // coals heaped round the crucible's foot, in front of it
  const near = S.chainOf(A.tracedAt('al_cauterize', 'coals', HB), 'near').filter(q => Math.abs(q[0] - foot[0]) < 70);
  for (const q of near.filter((q, i) => i % 2 === 0)) S.ember(C, [q[0] + (C.r() - 0.5) * 8, q[1] - 10 - C.r() * 8], 7 + C.r() * 4, { glow: false });
  R.put();
  A.antler(C, ff, aa, ak, { grip });
  R.over(['hand_f']);
  A.hold(C, 'du_lancet', [215, 575], [806, 10], nf, A.ang(nf, bladeOn), Math.hypot(bladeOn[0] - nf[0], bladeOn[1] - nf[1]));
  R.over(['hand_n']);
  // shavings curling off the blade and falling, each its own size and turn, into the crucible's mouth
  const r = C.r;
  for (const [t, dx, k, a] of [[0.1, 4, 1.25, 20], [0.33, 14, 0.95, 160], [0.55, -2, 1.1, 260], [0.8, 10, 0.8, 90]]) A.shaving(C, [scrape[0] + (mc[0] - scrape[0]) * t + dx, scrape[1] + 14 + (mc[1] - 16 - scrape[1]) * t], a + r() * 40, k);
  // the salts going up off the heated horn: sharp white, rising out of the mouth and drawn off to the left, fraying
  S.smoke(C, [[mc[0] - 8, mc[1] - 8], [mc[0] - 30, mc[1] - 50], [mc[0] - 70, mc[1] - 96], [mc[0] - 130, mc[1] - 150], [mc[0] - 210, mc[1] - 210]], 30, { col: '#f4f3ee', shade: '#a6a49c', op: 0.9 });
  for (const [dx, k] of [[-10, 1], [4, 0.75]]) P.dry(C, [[mc[0] + dx, mc[1] - 10], [mc[0] + dx - 30 * k, mc[1] - 56 * k], [mc[0] + dx - 70 * k, mc[1] - 100 * k], [mc[0] + dx - 140 * k, mc[1] - 160 * k]], 3, '#ffffff', { dry: 0.8, body: false, op: 0.7, bristles: 2 });
  require('fs').appendFileSync(dbg, `hartshorn bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} scrape ${scrape.map(Math.round)} mouth ${mc.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
