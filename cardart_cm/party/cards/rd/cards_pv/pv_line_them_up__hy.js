'use strict';
// Line Them Up. Stance RAISE (2/2: bow half raised, butt at the chest). Figure-left, wide; the Hookman Billman is
// secondary, deeper and smaller at the right.
// Chain: the Pursuivant (left) has loosed from the chest -> his bolt has gone through foe 1 (entry hole, cloth torn out
// at its back) and flies on along the same level line -> foe 2, which stood off the line, is being dragged into it by
// the Billman's bill: the hook's curve caught round its neck under the hood, the foe leaning hard toward him, its feet
// skidding (scuffed dust behind them) -> the bolt is a stride from its chest.
// 3D: foe 2 a half step deeper than foe 1 (a little smaller); the Billman a step deeper again, clear of foe 2's outline,
// hauling back on the haft with both fists (his own bill hidden: I draw the bill along the line his fists give).
// Anchors: aim() for him; the line from his measured muzzle level through foe 1's chest; the Billman's fists reached onto
// the haft line from foe 2's measured neck; the haft drawn through the MEASURED fists.
// Layers: floor -> Billman -> foe 2 (+ dust) -> bill (hook round the neck) -> foe 1 + holes -> bolt + trails -> him.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
hy.FOE_POSES.pv_dragged = { lean: -30, head: -28, stagger: true };
module.exports = () => {
  const C = hy.card('pv_line_them_up', { land: [640, 300] });
  P.inkDefs(C);
  S.floorFade(C, 460, { col: '#3e3226', op: 0.85, band: 90 });
  // the Billman, hauling, with his own bill hidden; fists onto a haft line that runs from foe 2's neck back past him
  const M2 = hy.foe(C, 'pv_dragged', { at: [690, 586], h: 400, measure: true });
  const neck = [M2.head[0] + 10, M2.head[1] + 62];
  const bo = { cls: 'billman_hookman', at: [1050, 372], scale: 0.5, mirror: true, hide: ['bill'] }, bb = { torso: 12, thigh_f: -26, shin_f: 20, thigh_n: 18, shin_n: 6 };
  const hd = [1, -0.34], hl = Math.hypot(hd[0], hd[1]), hu = [hd[0] / hl, hd[1] / hl], HP = t => [neck[0] + hu[0] * t, neck[1] + hu[1] * t];
  const bn = A.reach(C, bb, 'n', HP(190), bo, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const bf = A.reach(C, bn.pose, 'f', HP(120), bo, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const B = A.hero(C, bf.pose, bo); B.draw();
  // foe 2, dragged: leaning hard toward the hook, feet skidding, scuffed dust trailing back from them
  const F2 = hy.foe(C, 'pv_dragged', { at: [690, 586], h: 400 });
  P.puffs(C, [600, 586], 40, { n: 4, w: 46, op: 0.5, col: '#b8a890', shade: '#5a5040', drift: -0.6 });
  for (const dx of [0, 14]) C.raw(`<path d="M${590 + dx},${592 + dx * 0.2}L${650 + dx},${590}" stroke="#1a140e" stroke-width="2.4" opacity="0.6"/>`);
  // ---- the bill: a long ash haft through his fists, the head at foe 2's neck: a broad blade, a top spike, and the hook
  // on its back curled round the neck under the hood (its point showing on our side)
  const bfN = B.pts('hand_n'), bfF = B.pts('hand_f'), cN = A.cen(bfN), cF = A.cen(bfF);
  A.fbar(C, [HP(330), HP(160), HP(30)], [9, 9, 9], { pal: A.PAL.wood, t: 3, grain: 3, seed: 5 });
  { const n = [-hu[1], hu[0]], Q = (a, b) => [neck[0] + hu[0] * a + n[0] * b, neck[1] + hu[1] * a + n[1] * b];
    A.fbar(C, [Q(36, 0), Q(-6, 0)], 14, { pal: A.PAL.iron, t: 3 });   // socket
    // the blade rising back from the socket behind the hood (edge lit), the top spike beyond it
    C.raw(`<path d="M${[Q(6, 8), Q(34, 52), Q(30, 86), Q(16, 82), Q(6, 46), Q(-6, 10)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#8a9096" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${f(Q(6, 46)[0])},${f(Q(6, 46)[1])}L${f(Q(16, 82)[0])},${f(Q(16, 82)[1])}" stroke="#f0f4f6" stroke-width="2.4"/>`);
    A.fbar(C, [Q(-4, -12), Q(-40, -16)], [7, 2], { pal: A.PAL.steel, t: 0 });   // the top spike, forward along the haft
    // the hook: out of the socket, round the front of the throat, its point curled back up toward the Billman
    A.fbar(C, [Q(-2, 6), Q(-26, 8), Q(-50, 2), Q(-62, -12), Q(-54, -28), Q(-40, -28)], [12, 12, 11, 10, 8, 5], { pal: A.PAL.steel, t: 3, seed: 3 });
    C.raw(`<path d="M${f(Q(-30, 0)[0])},${f(Q(-30, 0)[1])}q-10,-4 -20,-12" stroke="#120c0a" stroke-width="5" fill="none" opacity="0.6"/>`); }
  // ---- foe 1, pierced: entry, torn exit; the bolt flying on toward foe 2's chest
  const s = 0.72, o = { at: [170, 370], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), tj = R0.J('torso');
  const Q = A.aim(C, {}, o, { butt: [tj[0] + 36 * s, tj[1] - 70 * s], deg: 0, ua: [-180, 180, 6], fa: [-160, 40, 6], bend: [-150, 5], wrist: [-180, 180] });
  const m = Q.B.boltTip, y = m[1], u = [1, 0];
  const F1 = hy.foe(C, 'recoil', { at: [470, 604], h: 460 });
  const ts = A.crossings(F1.outline, m, u), en = [m[0] + ts[0], y], ex = [m[0] + ts[ts.length - 1], y];
  P.blood(C, [en[0] + 6, en[1] + 2], 10, { runs: 1, run: 44, fleck: 0 });
  C.raw(`<ellipse cx="${f(en[0] + 4)}" cy="${f(y)}" rx="4.5" ry="7.5" fill="#0c0606" stroke="#5a2018" stroke-width="2"/>`);
  A.tear(C, ex, u, 26, { n: 5 });
  for (const [d, dy, r] of [[28, -8, 4], [52, 6, 3.2]]) P.bloodDrop(C, [ex[0] + d, y + dy], r);
  const ts2 = A.crossings(F2.outline, [ex[0], y], u), e2 = ts2.length ? ex[0] + ts2[0] : 760, tip = [e2 - 30, y], L = 1.9 * 101.28 * s;
  A.trailBack(C, [tip[0] - L + 6, y], u, Math.max(30, tip[0] - L - ex[0] - 6), { n: 3, spread: 6, op: 0.5 });
  A.bolt(C, tip, u, L, { w: 9, halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [en[0] - 4, y], u, 150, { n: 3, spread: 7, op: 0.4 });
  Q.R.put();
  A.log('pv_line_them_up', `d ${Q.d.toFixed(1)} bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} neck ${neck.map(Math.round)} cN ${cN.map(Math.round)} cF ${cF.map(Math.round)} e2 ${Math.round(e2)} y ${Math.round(y)}`);
  return C.svg();
};
