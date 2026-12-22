'use strict';
// Numb. Wide, the figure small, one hand raised. Chain: the elementalist raises his hand with frost's sign over the palm
// -> a cold breath drifts out from it along the line -> it settles only on the foes with weapons raised to strike: the
// near foe's sword, held high, is rimed along its edges with icicles under its guard and its arm and hood crusted; the
// next foe's cleaver arm, raised to hack, are rimed the same -> the foe behind them with empty hands is untouched (2 Frost
// to every foe that means to attack).
// Anchors: the sword is pinned by its grip to the near foe's measured hand; rime follows the sword's own outline and the
// foes' measured arms and blades; the unarmed foe is left clean.
// Layers: far foes; sword; near foe; rime, snow and icicles on the two armed foes; hero; breath-fog at his sign.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_frost_the_swing', C = hy.card(id, { land: [560, 260], course: 'frost' });
  P.inkDefs(C);
  const F3 = hy.foe(C, 'stand', { at: [1046, 600], h: 380, back: true });
  const F2 = hy.foe(C, 'strike', { at: [900, 604], h: 420, back: true });   // its cleaver held straight up, clear of the near foe
  // the sword in the near foe's raised fist: grip in the fist, blade up and back over its hood
  const F1m = hy.foe(C, 'raise', { at: [640, 608], h: 480, weapon: 'none', measure: true });
  const sh = 210, rot = 214, M = K.meta(id), gripI = [762, 132];
  const off = P.objPt(id, [0, 0], sh, rot, gripI), sat = [F1m.hand[0] - off[0], F1m.hand[1] - off[1]], S = q => P.objPt(id, sat, sh, rot, q);
  EL.obj(C, id, { at: sat, h: sh, rot });
  const F1 = hy.foe(C, 'raise', { at: [640, 608], h: 480, weapon: 'none', hand: 'grip', gripDir: [S([200, 240])[0] - S(gripI)[0], S([200, 240])[1] - S(gripI)[1]] });
  const S2 = require('../surf');
  // ---- the result of the cold, on the surfaces. Everything is measured from the foes' returned points and the sword's
  // own outline: a raised arm is the line shoulder -> elbow -> hand with the foe's own arm half-widths; the cleaver is
  // the line hand -> blade with its back and cutting edge either side.
  const armEdges = (F, k) => { const P3 = [F.shoulder, F.elbow, F.hand], r = [28 * F.s, 23 * F.s, 18 * F.s], up = [], lo = [], mid = [];
    P3.forEach((q, i) => { const a = P3[Math.max(0, i - 1)], b = P3[Math.min(2, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; if (n[0] > 0) n = [-n[0], -n[1]];   // the side that faces the heroes and the sky
      up.push([q[0] + n[0] * r[i] * k, q[1] + n[1] * r[i] * k]); lo.push([q[0] - n[0] * r[i] * k, q[1] - n[1] * r[i] * k]); mid.push(q); }); return { up, lo, mid }; };
  // near foe: the sword rimed along its own outline, icicles under its guard; its arm glazed, snow lying along the
  // arm's upper side from elbow to fist, icicles under the forearm; its hood capped
  P.rimeOn(C, id, sat, sh, rot, 'left', 0.25, 1, 8);
  P.rimeOn(C, id, sat, sh, rot, 'bottom', 0, 0.8, 8);
  { const g0 = S([600, 120]), g1 = S([700, 230]), g2 = S([810, 330]); const lo = [g0, g1, g2].sort((p, q) => q[1] - p[1]); S2.iciclesOn(C, [lo[1], lo[0]], 34); }
  const A1 = armEdges(F1, 0.9); S2.frostLine(C, A1.mid, 34 * F1.s, { op: 0.5 }); S2.snowLedge(C, A1.up, 9); S2.iciclesOn(C, [A1.lo[1], A1.lo[2]].sort((p, q) => p[0] - q[0]), 22);
  P.frostFoe(C, F1, 11);
  // next foe: its raised arm and cleaver the same; the blade's back edge crusted, small icicles off its cutting edge
  const A2 = armEdges(F2, 0.9); S2.frostLine(C, A2.mid, 34 * F2.s, { op: 0.5 }); S2.snowLedge(C, A2.up, 7);
  { const h = F2.hand, bl = F2.blade, L = Math.hypot(bl[0] - h[0], bl[1] - h[1]), u = [(bl[0] - h[0]) / L, (bl[1] - h[1]) / L], n = [-u[1], u[0]], k = L / 110;   // the cleaver's own frame: 110 long, back at -7, edge at +40
    const back = [0.1, 0.5, 0.92].map(t => [h[0] + u[0] * L * t - n[0] * 7 * k, h[1] + u[1] * L * t - n[1] * 7 * k]), edge = [0.34, 0.66, 0.98].map(t => [h[0] + u[0] * L * t + n[0] * 39 * k, h[1] + u[1] * L * t + n[1] * 39 * k]);
    const hi = back.reduce((a, q) => a + q[1], 0) < edge.reduce((a, q) => a + q[1], 0) ? back : edge, low = hi === back ? edge : back;
    S2.frostLine(C, [0.2, 0.6, 0.95].map(t => [h[0] + u[0] * L * t + n[0] * 16 * k, h[1] + u[1] * L * t + n[1] * 16 * k]), 40 * k, { op: 0.45 });
    P.rime(C, hi, 7); S2.iciclesOn(C, low.slice().sort((p, q) => p[0] - q[0]), 20); }
  P.frostFoe(C, F2, 10);
  // the elementalist, small at the left, frost's sign over his raised palm, his breath and the sign's cold fogging there
  const R = EL.hero(C, { torso: 0, head: -8, upperarm_n: -70, forearm_n: 70, hand_n: 10, thigh_n: -34, shin_n: 40, thigh_f: 8 }, [150, 408], 0.72, { key: 'elementalist_frost', hide: [] });
  const sign = R.J('sign');
  EL.glow(C, sign, 70, 'frost', 0.9);
  P.ground(C, 170, 90, 600);
  R.put();
  P.puffs(C, [sign[0] + 16, sign[1] - 6], 96, { w: 30, n: 5, drift: 1.1, col: '#eef4f8', shade: '#7a8e9c', op: 0.6, curls: 0 });
  P.puffs(C, [R.J('head')[0] + 30, R.J('head')[1] - 20], 50, { w: 16, n: 3, drift: 1.2, col: '#eef4f8', shade: '#7a8e9c', op: 0.45, curls: 0 });
  return C.svg();
};
