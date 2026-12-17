'use strict';
// Skipped Tooth. Chain: a great iron-hubbed gear turns in a pit in the floor, the clock of the round -> the Oracle,
// bent over a long iron bar wedged between its teeth, bears down on it with both fists -> one tooth snaps off and flies
// -> the gear, with a tooth gone, skips ahead (its wake runs on along its rim): everyone's time comes a beat early
// (every hero gains 1 Momentum).
// Anchor: the gear (trace/or__or_skipped_tooth.json: centre, tip and root radii, the chosen tooth's span, the outline
// with that tooth cut away at the root circle, and the tooth's own polygon; patched copy, trace/t_or_fix3.py). The bar's
// tip sits on the root circle in the gap the tooth left; the bar runs back from it toward her; both her fists are solved
// onto the bar (far fist near its end, near fist a little up it) with their grip axes along the bar (R.gripAxis), so her
// forearms stand square to it, pushing down. The broken tooth is the gear's own painting clipped to the tooth polygon,
// thrown up and out from the gap, turned.
// Layers: floor -> the pit (dark) -> the gear (clipped to its broken outline) -> the pit's near kerb over its foot ->
// the gear's wake -> the Oracle -> the bar -> her fists again over it -> the tooth flying, chips.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const id = 'or_skipped_tooth', F = O.feats(id), sc = 0.62;
  const C = hy.card(id, { land: [800, 240] }); P.inkDefs(C);
  O.flags(C, 380, { vp: [560, -300], lp: [520, 560], lr: 520, col: '#625c58', lop: 0.4 });
  const gc = [800, 540], H = O.place(id, F.points.centre, gc, 0, sc), rt = F.rt * sc, rr = F.rr * sc, tk = F.tk;
  const at = (deg, r) => [gc[0] + Math.cos(deg * Math.PI / 180) * r, gc[1] + Math.sin(deg * Math.PI / 180) * r];
  const ta = (tk[0] + tk[1]) / 2;
  // the pit: a dark slot in the flags the gear stands in, wider than the gear
  const py = 568; C.raw(`<path d="M${f(gc[0] - rt - 30)},${f(py - 14)}L${f(gc[0] + rt + 30)},${f(py - 14)}L${f(gc[0] + rt + 40)},${f(py + 60)}L${f(gc[0] - rt - 40)},${f(py + 60)}Z" fill="#0c0808" stroke="#1a1210" stroke-width="2"/>`);
  O.drawLit(C, H, { clip: F.regions.broken });
  // the kerb: the pit's near edge, a course of dressed stone over the gear's foot (lit top face, shaded front)
  C.raw(`<path d="M${f(gc[0] - rt - 50)},${f(py + 6)}L${f(gc[0] + rt + 50)},${f(py + 6)}L${f(gc[0] + rt + 56)},${f(py + 22)}L${f(gc[0] - rt - 56)},${f(py + 22)}Z" fill="#9a9284" stroke="#140c08" stroke-width="2.4"/><rect x="${f(gc[0] - rt - 56)}" y="${f(py + 22)}" width="${f(2 * rt + 112)}" height="40" fill="#4e4842" stroke="#140c08" stroke-width="2.4"/>`);
  for (let x = gc[0] - rt - 30; x < gc[0] + rt + 40; x += 70 + C.r() * 30) C.raw(`<path d="M${f(x)},${f(py + 22)}l0,40" stroke="#1a1210" stroke-width="2"/>`);
  // the skip: the wake along the teeth's tips, running on (clockwise) from the gap over the top
  { const trk = []; for (let d = ta + 10; d <= ta + 110; d += 6) trk.push(at(d, rt + 8)); O.wake(C, trk.reverse(), 26, '#e8d49a', { lines: 3, op: 0.5, lite: '#fff4d0' }); }
  // the bar: its tip on the root circle in the gap, running back down to the left toward her
  const tip = at(ta, rr + 2), dir = O.norm([-0.95, 0.3]), Lb = 330, end = [tip[0] + dir[0] * Lb, tip[1] + dir[1] * Lb];
  const gFp = O.lerp(tip, end, 0.92), gNp = O.lerp(tip, end, 0.74), axW = [-dir[0], -dir[1]];
  const o = { at: [250, 470], scale: 1.08, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 40, head: 8, hand_n: 0, hand_f: 0 };
  const al = (R, s) => { const a = R.gripAxis(s); return 120 * (1 - Math.abs(a[0] * axW[0] + a[1] * axW[1])); };
  let R, bf, bn; for (let it = 0; it < 4; it++) { bf = O.reach(C, base, 'f', gFp, o, { score: R => al(R, 'f') }); bn = O.reach(C, bf.pose, 'n', gNp, o, { score: R => al(R, 'n') }); R = O.hero(C, bn.pose, o); const q = R.fist('f'), qn = R.fist('n'); if (Math.hypot(q[0] - gFp[0], q[1] - gFp[1]) < 5 && Math.hypot(qn[0] - gNp[0], qn[1] - gNp[1]) < 6) break; o.at = [o.at[0] + ((gFp[0] - q[0]) + (gNp[0] - qn[0])) * 0.45, o.at[1] + ((gFp[1] - q[1]) + (gNp[1] - qn[1])) * 0.45]; }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_st.txt', JSON.stringify({ tip, end, gFp, gNp, fF: R.fist('f'), fN: R.fist('n'), axF: R.gripAxis('f'), axN: R.gripAxis('n'), at: o.at, head: R.bbox('head') }));
  P.ground(C, o.at[0] + 20, 150, 606, 0.5);
  R.put();
  // the bar: forged iron, square, a lit top edge, its tip flattened into a chisel in the gap
  { const n = [-dir[1], dir[0]], w = 6.5, a = [end[0] + dir[0] * 12, end[1] + dir[1] * 12], q = [[a[0] + n[0] * w, a[1] + n[1] * w], [tip[0] + n[0] * w * 0.5, tip[1] + n[1] * w * 0.5], [tip[0] - n[0] * w * 0.5, tip[1] - n[1] * w * 0.5], [a[0] - n[0] * w, a[1] - n[1] * w]];
    C.raw(`<path d="${O.D(q, true)}" fill="#3e3a38" stroke="#0c0806" stroke-width="2.4" stroke-linejoin="round"/><path d="${O.D([[a[0] - n[0] * 3, a[1] - n[1] * 3], [tip[0] - n[0] * 2, tip[1] - n[1] * 2]])}" stroke="#a8a29a" stroke-width="2" fill="none"/>`); }
  R.over(['hand_f', 'hand_n']);
  // the tooth: snapped off at its root, thrown up and out, turning; chips from the break; the bright broken stump left on the root
  { const tc = at(ta, (rt + rr) / 2), toI = F.points.tooth, cI = O.cen(F.regions.tooth), to = [tc[0] - 40, tc[1] - 150], Ht = O.place(id, cI, to, 64, sc * 1.45);
    O.drawLit(C, Ht, { clip: F.regions.tooth });
    const trk = []; for (let k = 0; k <= 6; k++) { const t = k / 6; trk.push([to[0] + (tc[0] - to[0]) * t + Math.sin(t * Math.PI) * 18, to[1] + (tc[1] - to[1]) * t]); }
    O.wake(C, trk.slice(1), 30, '#e8d49a', { lines: 2, op: 0.35, lite: '#fff4d0' });
    for (const [dx, dy, a2, k] of [[-30, -40, 30, 0.3], [10, -60, -20, 0.25], [-50, -10, 60, 0.22]]) P.chip(C, [tc[0] + dx, tc[1] + dy], a2, k, '#b09a5a');
    C.glow(tc[0], tc[1], 60, '#ffd890', 0.5);
    // the break: a raw, bright, jagged stump along the root circle across the tooth's span
    const d0 = tk[0] + 1, d1 = tk[1] - 1, top = [], bot = []; for (let k = 0; k <= 8; k++) { const d = d0 + (d1 - d0) * k / 8; top.push(at(d, rr + 9 + (C.r() - 0.5) * 3)); bot.push(at(d, rr - 2)); }
    C.raw(`<path d="${O.D(top.concat(bot.reverse()), true)}" fill="#c8a858" stroke="#1a1006" stroke-width="2.2" stroke-linejoin="round"/><path d="${O.D(top)}" fill="none" stroke="#fff0c0" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`); }
  C._R = R; return C.svg();
};
