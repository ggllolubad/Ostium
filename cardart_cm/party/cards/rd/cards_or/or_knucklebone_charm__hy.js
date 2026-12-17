'use strict';
// Omen Stone (or_knucklebone_charm, Augur). Chain: the Augur -> ties a cord with a holed omen stone round the Duelist's
// held-out wrist, pulling the knot tight with both fists -> the stone hangs from his wrist (it will show where he is hit:
// Block, Ward).
// Anchor: the Duelist's near wrist (his near arm solved to lie level toward her; the wrist is the forearm's measured end):
// the cord's turns go round the forearm from its own drawn edges (O.windCol), the knot on the turns' upper side, the two
// ends run from the knot to her fists (each solved with O.reach to a point a little off the knot), the loop that carries
// the stone hangs plumb from the turns' lower side, and the stone (cut-out, patched, clipped to its traced body) hangs
// with its traced hole straight under the loop.
// Layers: sky -> floor -> shadows -> the Duelist (his near arm left for later) -> the Augur (arms left for later) -> her
// far arm -> the loop and the stone -> his near arm -> the turns -> the two ends -> her near arm, her far fist again.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_knucklebone_charm', C = hy.card(id, { land: [580, 300] }); P.inkDefs(C);
  O.flags(C, 420, { vp: [560, -300], lp: [580, 560], lr: 520, col: '#5e5652', lop: 0.42 });
  // ---- the Duelist, mirrored at right, his near forearm held out level to her
  const od = { cls: 'duelist', at: [900, 540], scale: 1.55, mirror: true, hide: ['dagger', 'rapier', 'upperarm_f', 'forearm_f', 'hand_f'] }, dBase = { torso: -4, head: 20 };
  const dr = O.reach(C, dBase, 'n', [640, 400], od, { score: R => { const a = R.J('forearm_n'), b = R.J('hand_n'), an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return Math.abs(Math.abs(an) - 172) * 1.5; } });
  const D = O.hero(C, dr.pose, od), el = D.J('forearm_n'), wr = D.J('hand_n'), fu = O.norm([wr[0] - el[0], wr[1] - el[1]]);
  // ---- where the cord goes: three turns near the wrist; knot on the upper side of the middle turn
  const Dm = O.hero(C, dr.pose, Object.assign({}, od, { hide: [...od.hide, 'upperarm_n', 'forearm_n', 'hand_n'] }));
  P.ground(C, 900, 260, 612, 0.45); P.ground(C, 380, 240, 612, 0.45);
  Dm.put();
  // ---- the Augur at left, leaning in, head bowed to the knot; both fists solved to the cord's two ends
  const oa = { cls: 'oracle_augur', at: [372, 556], scale: 1.55, hide: ['hourglass', 'robe_front', 'staff'] }, aBase = { torso: 8, head: 16 };
  // the knot (above the wrist) and the end points her fists hold: near end up and back toward her, far end low
  const probe = O.hero(new (require('../kit').Card)('x', { back: false }), dr.pose, od);
  const kc = [wr[0] - fu[0] * 22, wr[1] - fu[1] * 22], fn = [-fu[1], fu[0]], up = fn[1] < 0 ? fn : [-fn[0], -fn[1]];
  const half = 24, knot = [kc[0] + up[0] * (half + 4), kc[1] + up[1] * (half + 4)], loopTop = [kc[0] - up[0] * (half + 2), kc[1] - up[1] * (half + 2)];
  const tN = [knot[0] - 64, knot[1] - 30], tF = [knot[0] - 70, knot[1] + 64];
  const rn = O.reach(C, aBase, 'n', tN, oa), rf = O.reach(C, Object.assign({}, aBase, rn.pose), 'f', tF, oa);
  const pose = Object.assign({}, aBase, rn.pose, rf.pose), A = O.hero(C, pose, oa), qn = A.fist('n'), qf = A.fist('f');
  const Ab = O.hero(C, pose, Object.assign({}, oa, { hide: [...oa.hide, 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] })); Ab.put();
  A.over(['upperarm_f', 'forearm_f', 'hand_f'], true);
  // ---- the loop and the stone, hanging plumb under the turns
  const sid = 'or_knucklebone_charm', hc = O.traced(sid, 'hole'), hr = require(`${'/home/claude/cardart_cm'}/trace/or__${sid}.json`).holeR, ss = 0.27;
  const hang = [loopTop[0] + 2, loopTop[1] + 58], H = O.place(sid, [hc[0], hc[1] - hr * 0.55], hang, 0, ss);
  const CORD = { col: '#a8824e', dark: '#4a321a', lite: '#ecd4a0' };
  O.litG(C, () => O.thread(C, [[loopTop[0] - 8, loopTop[1] - 2], [loopTop[0] - 6, loopTop[1] + 24], [hang[0] - 3, hang[1] - 6], [hang[0] + 2, hang[1] + 4]], 4.2, CORD));
  O.drawLit(C, H, { clip: O.traced(sid, 'stone') });
  O.litG(C, () => O.thread(C, [[hang[0] + 2, hang[1] - 2], [hang[0] + 10, hang[1] - 22], [loopTop[0] + 8, loopTop[1] + 18], [loopTop[0] + 6, loopTop[1] - 2]], 4.2, CORD));
  // ---- his near arm, then the turns round it, then the knot and the two ends to her fists
  D.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  const turns = O.windCol(C, D, 'forearm_n', 'forearm_n', 'hand_n', { turns: 3, t0: 0.66, t1: 0.86, w: 4.6, col: CORD });
  O.litG(C, () => { O.thread(C, [knot, O.lerp(knot, qn, 0.5), qn], 4.2, CORD); O.thread(C, [knot, [knot[0] - 20, knot[1] + 30], O.lerp(knot, qf, 0.6), qf], 4.2, CORD);
    O.knuckle && C.raw(`<ellipse cx="${f(knot[0])}" cy="${f(knot[1])}" rx="8" ry="6.5" fill="${CORD.col}" stroke="#1a0606" stroke-width="2"/><path d="M${f(knot[0] - 5)},${f(knot[1] - 2)} q5,-5 10,0" fill="none" stroke="${CORD.lite}" stroke-width="1.6"/>`); });
  A.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ wr, el, knot, qn, qf, tN, tF, dn: rn.d, df: rf.d, turns: turns.map(t => t.c) }));
  return C.svg();
};
