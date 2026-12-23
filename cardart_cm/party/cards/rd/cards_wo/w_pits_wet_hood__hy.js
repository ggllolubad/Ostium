'use strict';
// Wet Hood (WA, 2026-12-23). By the winding cage of the pits, a water butt under the rock drip. The Oracle's hood has caught fire -> the Billman has pulled a sack out of the butt and claps it down over the burning hood, a corner in each fist -> under the wet sacking the flames are pinched out sideways, white steam bursts from its hem, water runs down.
// Close. Anchor: the crown of her hood. Layers: rock, cage, butt -> him and his far arm -> her -> fire -> steam behind -> sack -> his far fist, his near arm -> steam in front.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), BM = require('../parts_bm'), Q = require('../parts_or4'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_pits_wet_hood', { land: [430, 220] }), L = [430, 200];
  G.pits(C, { L, far: null, gy: 470, seed: 12, yel: 0.2, R: 900 }); G.cage(C, [880, 130, 1066, 500]); G.pitLamp(C, [806, 150], 62, 60);
  A5.staveTub(C, [122, 596], 104, 214, { fn: (C2, t) => 0 }); C.raw('<ellipse cx="122" cy="390" rx="90" ry="19" fill="#5a98a8" stroke="#0a0605" stroke-width="4"/><ellipse cx="112" cy="386" rx="52" ry="8" fill="none" stroke="#e0f8ff" stroke-width="3" opacity="0.8"/><ellipse cx="124" cy="390" rx="76" ry="14" fill="none" stroke="#c0e8f0" stroke-width="2" opacity="0.6"/>');
  const dy = -56, q = (x, y) => [x, y + dy], S = Q.seer(C, { at: [330, 724], scale: 1.44, torso: 4, head: 2 }, { n: { to: [500, 590], hand: 'open' }, f: { to: [540, 540], hand: 'open' } });
  const f1 = [430, 300], f2 = [516, 338], b = BM.bill(C, f1, f2, { k: 1.3 });
  const P = BM.man(C, { at: q(800, 606), scale: 1.34, mirror: true, pose: { torso: 16, head: 10 }, feet: { n: [880, 900], f: [720, 900] }, bill: b, n: f2, f: f1, noBill: true, gripA: { n: 124, f: 124 }, lit: '#ffe0b0', dx: -5 }); P.put();
  G.steamCloud(C, [[[300, 340], [220, 400], [170, 340], [200, 240], [150, 170], [210, 90], [280, 130], [270, 220], [330, 280]], [[340, 310], [350, 230], [320, 150], [400, 70], [480, 20], [530, 90], [470, 170], [450, 250], [430, 310]]], { seed: 7, thin: 0.42, op: 0.92, tear: 64, blur: 2.2 });
  S.draw();
  A2.tornFire(C, [A2.tongue([232, 560], 190, 100, 30, -50, 2), A2.tongue([226, 510], 208, 130, 34, -44, 3), A2.tongue([240, 440], 220, 120, 30, -36, 4), A2.tongue([270, 372], 232, 96, 24, -24, 7)], [], { seed: 5, warp: 26, r: [5, 11, 19], eat: 0.3, glow: 0.9 });
  const top = PV.curve([[430, 292], [396, 282], [344, 280], [290, 308], [250, 366], [224, 440], [206, 520], [214, 586]], 60), hem = PV.curve([[522, 352], [480, 370], [432, 366], [384, 384], [356, 440], [332, 510], [318, 566], [292, 622]], 60);
  const at = (c, u) => { const x = u * 60, i = Math.min(59, Math.floor(x)); return G.lerp(c[i], c[i + 1], x - i); };
  G.drape(C, (u, v) => { const a = v * Math.PI / 2, t = at(top, u), h = at(hem, u), k = 1 - Math.cos(a), g = 0.55 * k + 0.45 * v; let x = t[0] + (h[0] - t[0]) * g, y = t[1] + (h[1] - t[1]) * g; const back = Math.min(1, Math.max(0, (u - 0.25) / 0.4));
    let z = 90 * Math.sin(a) + G.fanFolds(f2, x, y, { n: 19, full: 90, h: 9 * v * (1 - back * 0.7), a0: 0.3 }) + G.fanFolds(f1, x, y, { n: 17, full: 90, h: 20 * (1 - v) * (1 - back * 0.7), a0: 1.2 }) + back * 15 * Math.sin(v * 15 + Math.sin(u * 5) * 1.4) + 5 * Math.sin(u * 21 + v * 4); return [x + z * 0.1, y + (z - 90 * Math.sin(a)) * 0.35, z]; },
    { nu: 130, nv: 80, cols: ['#120e0a', '#2e261c', '#4e4434', '#766852', '#b0a083'], L: [-0.45, -0.7, 0.55], weave: 0.24, ink: 5.5, wet: (u, v) => (Math.sin(u * 11 + 1 + Math.sin(v * 7) * 1.5) * Math.sin(v * 6 + u * 9) > 0.15 ? 1.1 : 0) + (v > 0.86 + 0.06 * Math.sin(u * 23) ? 0.9 : 0), lines: [[[[0.02, 0.86], [0.16, 0.74], [0.34, 0.6]], 9], [[[0.02, 0.7], [0.14, 0.46], [0.3, 0.3]], 8], [[[0.02, 0.2], [0.14, 0.24], [0.3, 0.14]], 7], [[[0.98, 0.3], [0.7, 0.32], [0.42, 0.36]], 9], [[[0.98, 0.7], [0.72, 0.7], [0.48, 0.62]], 9]] });
  for (const [u, l, w] of [[0.6, 66, 4.6], [0.7, 30, 3.6], [0.82, 40, 4]]) G.dripRun(C, at(hem, u), l, w);
  // the hem between his fists is rolled over his fingers; past each fist a corner hangs loose
  G.clothRoll(C, [[428, 304], [450, 312], [474, 322], [498, 336], [520, 346]], [6, 10, 11, 10, 6], null, { col: '#7a6a52', dark: '#1c150d', lite: '#c0b090' });
  G.looseCorner(C, [436, 284], 0.86); P.over(['fist_f', 'arm_n']); G.looseCorner(C, [522, 322], 0.92); P.over(['fist_n']);
  return C.svg(); };
