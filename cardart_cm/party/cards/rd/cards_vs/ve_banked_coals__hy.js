'use strict';
// Banked Coals (Vessel, Hearth). Chain: the Vessel stands still, eyes down, and holds in her two cupped hands a little
// heap of grey ash with live coals banked under it (what she holds: Block per stack) -> the coals show orange through
// the cracks in the ash and at its foot -> their glow lights her hands, her chin and the bands of her forearms, which
// burn dull orange as coals do under ash (Bank).
// Anchor: her near hand, palm up (the rig's hand frame). The far hand is solved to lie beside it a little further on,
// and the heap is laid ON the cupped hands: its base runs along the up-facing edge of the two hands (the top run of
// their drawn hull), so it sits in them and spills over their edge.
// Layers: her (both hands) -> the coals and the ash heap on the hands -> the near hand's fingertips again in front
// of the heap's foot -> the glow (light pools on the heap, under her chin) -> the dull lit bands.
// Camera: kit zoom 1.7 on her chest (close crop, chest up).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), Kit = require('../kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
module.exports = () => {
  const C = hy.card('ve_banked_coals', { land: [560, 300], course: 'fire' }); P.inkDefs(C); V.defs(C);
  C.zoom = { z: 1.7, c: [575, 235], to: [520, 300] };
  // palms up, seen edge on (the rig's palm view squashed), fingers a little curled: two hands held flat as a dish
  const cup = { view: 'palm', sq: 0.5, curls: [0.35, 0.4, 0.45, 0.5], spread: 0.0, thumb: [-0.3, 0.3], cdir: 1 };
  const o = { at: [560, 338], scale: 0.85, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands: { n: cup, f: cup } };
  const base = { torso: 3, head: 14 };
  const sh = V.probe(base, o).J('upperarm_n'), tN = [sh[0] + 120, sh[1] + 150];
  const bn = V.reachNat(base, o, 'n', tN, 0, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 40 });
  const bf = V.reachNat(bn.pose, o, 'f', [tN[0] + 24, tN[1] - 7], -4, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 40 });
  const pose = bf.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d, tN }));
  const R = V.draw(C, pose, o);
  // the hands' up-facing edge: the top run of the hull of both hands
  const h = V.hull(R.pts('hand_n').concat(R.pts('hand_f'))), c0 = h.reduce((s, p) => [s[0] + p[0] / h.length, s[1] + p[1] / h.length], [0, 0]);
  const upE = h.map((p, i) => { const q = h[(i + 1) % h.length], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(d[0], d[1]) || 1; let n = [d[1] / l, -d[0] / l]; if (((p[0] + q[0]) / 2 - c0[0]) * n[0] + ((p[1] + q[1]) / 2 - c0[1]) * n[1] < 0) n = [-n[0], -n[1]]; return n[1] < -0.5; });
  const topPts = h.filter((p, i) => upE[i] || upE[(i - 1 + h.length) % h.length]).sort((a, b) => a[0] - b[0]);
  const x0 = topPts[0][0] + 6, x1 = topPts[topPts.length - 1][0] - 4, yB = topPts.reduce((s, p) => s + p[1], 0) / topPts.length + 1;
  // the heap: live coals first, then the ash over them, thin, glowing in its cracks
  const r = Kit.rng(41);
  // two coals at the heap's foot, where the ash has slid off them, lie on the palm; the rest are under the ash
  for (const [u, rr, k] of [[0.08, 10, 2], [0.9, 9, 3]]) V.coal(C, [x0 + (x1 - x0) * u, yB - 6], rr, { seed: k });
  const M = V.ashMound(C, x0 + 4, x1 - 4, yB, 40, { pk: 0.5, seed: 6, hot: null, ridges: [0.45], cracks: 2, lumpy: 0.14, ex: 0.5 });
  for (const [u, d] of [[0.3, 30], [0.55, 18], [0.7, 34]]) V.glowSpeck(C, M.at(u, d), 2.4);
  // the coals' glow showing along the heap's foot, where the ash is thinnest
  for (const u of [0.08, 0.5, 0.9]) V.light(C, [x0 + (x1 - x0) * u, yB - 3], 14, S.EMBER_HOT, 0.4);
  // the glow: on the heap, on her hands and up under her chin
  V.light(C, [(x0 + x1) / 2, yB - 6], 30, S.EMBER_HOT, 0.12);
  const hb = R.bbox('head'); V.light(C, [hb[2] - 16, hb[3] - 6], 30, S.EMBER, 0.12);
  V.band(C, R, 'n', 'fire', { t: V.BAND_T.water, op: 0.5, glow: 0.4 }); V.band(C, R, 'f', 'fire', { t: V.BAND_T.water, op: 0.5, glow: 0.4 });
  if (DBG) { C.raw(`<path d="${V.D(topPts)}" stroke="#0ff" fill="none" stroke-width="1.5"/>`); C.raw(`<circle cx="${f(tN[0])}" cy="${f(tN[1])}" r="3" fill="#f0f"/>`); }
  return C.svg();
};
