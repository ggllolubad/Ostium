'use strict';
// Read the Bones. Chain: the Oracle bends over her casting cloth -> she opens her fist low over it and lets the
// knucklebones fall -> they drop and come to rest among the old bones laid out on the cloth (the card's own: skull,
// ribs, long bones) -> across the table the foe she has chosen already has its cleaver up: the cast tells her the blow
// before it falls (Omen; more if it means to attack).
// Anchor: her fist (rig, solved to hang over the cloth's near-left corner). The knucklebones fall straight down from
// its underside onto the cloth's own quad. The cloth lies in the table top's perspective; the old bones lie on it
// with a contact shadow under their traced lower edges (trace/or__or_read_the_bones.json).
// Layers: foe (behind the table) -> table -> cloth -> shadows, old bones, landed knucklebones -> the Oracle -> the
// falling knucklebones.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_read_the_bones', { land: [640, 300] }); P.inkDefs(C);
  const id = 'or_read_the_bones', F = O.feats(id);
  const yF = 344, yN = 646, x0 = 300, x1 = 1260, ins = 80;
  hy.foe(C, 'raise', { at: [985, 612], h: 456 });
  S.slab(C, x0, x1, yF, yN, { inset: ins });
  // the cloth, in the table top's own perspective (u along the table, v from its far edge to its near edge)
  const TQ = (u, v) => O.lerp(O.lerp([x0 + ins, yF], [x1 - ins, yF], u), O.lerp([x0, yN], [x1, yN], u), v);
  const CL = O.cloth(C, [TQ(0.1, 0.1), TQ(0.74, 0.1), TQ(0.74, 0.86), TQ(0.1, 0.86)]);
  // the old bones on it
  const H = O.place(id, [640, 420], CL.Q(0.56, 0.5), -5, 0.34);
  for (const k of Object.keys(F.lines)) { const u = F.lines[k].map(q => H.at(q)); C.raw(`<path d="${O.D(u.map(q => [q[0] + 3, q[1] + 5]))}" fill="none" stroke="#120406" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" filter="url(#soft)"/>`); }
  O.drawPin(C, H);
  // her fist over the cloth's near-left; the bones already cast lie under it
  const drop = CL.Q(0.12, 0.6), o = { at: [258, 452], scale: 1.2, hide: ['hourglass', 'upperarm_f', 'forearm_f', 'hand_f', 'robe_front'], hand: 'hand_n' }, base = { torso: 26, head: 16, hand_n: 20 };
  const b = O.reach(C, base, 'n', [drop[0], drop[1] - 118], o), R = O.hero(C, b.pose, o), hb = R.bbox('hand_n'), fx = (hb[0] + hb[2]) / 2, fy = hb[3] - 4;
  const land = [[fx - 34, drop[1] + 14, 24, 1.05], [fx + 30, drop[1] - 16, -62, 0.95], [fx + 4, drop[1] + 40, 100, 1]];
  for (const [x, y, a, k] of land) { C.raw(`<ellipse cx="${f(x + 2)}" cy="${f(y + 7 * k)}" rx="${f(15 * k)}" ry="${f(4.5 * k)}" fill="#120406" opacity="0.55"/>`); O.knuckle(C, [x, y], a, k); }
  P.ground(C, 270, 150, 650, 0.35);
  R.put();
  const n = 3; for (let i = 0; i < n; i++) { const t = (i + 0.6) / (n + 0.4), y = fy + 10 + (drop[1] - 34 - fy) * t; O.knuckle(C, [fx + [-7, 9, -3][i], y], [70, -30, 150][i], 0.9 + 0.08 * i, { fall: 16 + 10 * i }); }
  C._R = R; return C.svg();
};
