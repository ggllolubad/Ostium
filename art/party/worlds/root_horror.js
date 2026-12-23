// World XIV, the Root Horror, redrawn (2026-12-23). "The garden's roots grew a mouth." Not a tree: roots, black ones, come up
// out of the ground as thick as a man and wound round each other like the strands of a rope; at the top they part and curl
// back on themselves into a ring, and the ring is lined with thorns, row behind row, going down into the dark. Every
// strand can be followed from the soil to the lip. The eyes have opened in the knots of the bark, so each has bark
// for lids. Pastel buds come on it as if it were spring. It has the last thing it caught by the strap. Bones as before.
// Built facing right.
'use strict';
const { K, E, INK, T2, split, side, rnd, clipDraw, fadeIn, soft, glow, rib, rope, tidy, lens, strand, wildEye } = require('./kit_foe3');
const { unmade } = require('./unmade');
const D = require('./kit_flesh3');
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig } = E;
const W = 900, H = 1100, GY = 1070;

function rootHorror() {
  const f = new Fig(K.foeBase(1402, { groundY: GY, grimeY: null, shadowTint: '#1c1622' }));
  const T2P = [452, 672], HP = [590, 470], LP = [716, 352];
  f.joint('trunk_1', [420, 1000]).joint('trunk_2', T2P, 'trunk_1').joint('head', HP, 'trunk_2').joint('lips', LP, 'head').joint('arm_1', [536, 560], 'trunk_2').joint('arm_2', [452, 640], 'trunk_2').joint('arm_3', [420, 830], 'trunk_1').joint('arm_4', [560, 478], 'head');
  const d1 = E.norm([0.1, -1]), d2 = E.norm([0.62, -0.78]), cuts = [['trunk_1', side(T2P, mul(d1, -1), 120)], ['trunk_2', [side(T2P, d1, 120), side(HP, mul(d2, -1), 100)]], ['head', side(HP, d2, 100)]];
  const BK = { lid: '#4a3d40', lidD: '#141013', lidL: '#8f7f80' };
  const bud = (p, a, s, c) => { const e = add(p, rot([13 * s, 0], a)); f.line([p, e], 4.4 * s + 1.6, INK); f.line([p, e], 3.4 * s, '#5d5a42'); const q = frame(e, a, s); f.part(q([[-3, -5], [5, -8], [14, -5], [22, 0, 1], [14, 5], [5, 8], [-3, 5]]), { fill: c, shadow: mix(c, '#3a2a44', 0.6), light: mix(c, '#fff', 0.6), shade: 0.42, inkW: 1.6, inkHeavy: 2.8, cast: false, hatch: false }); f.stroke(q([[0, -2], [9, -3], [18, 0]]), 1.8 * s, mix(c, '#3a2a44', 0.6), { op: 0.8 }); f.part(q([[-6, -6], [2, -7], [8, -3], [3, 0], [8, 4], [2, 7], [-6, 6]]), { fill: '#6b7048', shadow: '#2c2f1e', light: '#a5a974', shade: 0.4, inkW: 1.4, inkHeavy: 2.2, cast: false, hatch: false }); };
  const PINK = '#c79aa4', LIL = '#a69abf', YEL = '#c9c084', thorn = (p, a, l, w, c = '#b3a488') => { const q = frame(p, a, 1); f.part(q([[-3, -w], [l * 0.45, -w * 0.6], [l, w * 0.3, 1], [l * 0.45, w * 0.62], [-3, w]]), { fill: c, shadow: mix(c, '#2a1c24', 0.62), light: mix(c, '#fff', 0.55), shade: 0.42, inkW: 1.7, inkHeavy: 3, cast: false, hatch: false }); };
  const prick = (R, n, l = 15) => { for (let i = 0; i < n; i++) { const u = rnd(f, 0.08, 0.92), s = i % 2 ? 1 : -1, q = R.at(u); thorn(R.on(u, s * 0.88), Math.atan2(q.n[1] * s, q.n[0] * s) + 0.5 * s * 0, l * rnd(f, 0.7, 1.2), 4.4, '#6d5d5c'); } };
  // an arm: a root that has learnt to feel about, forking to fine ends
  const arm = (bone, pts, hw, forks, buds) => { f.bone(bone); for (const [p, w] of forks.filter(k => k[2])) strand(f, p, w, { knots: 0 }); let R; fadeIn(f, pts[0], bone === 'arm_2' ? add(pts[0], [0, 76]) : lerp(pts[0], pts[1], 0.75), () => { R = strand(f, pts, hw, {}); }); for (const [p, w] of forks.filter(k => !k[2])) strand(f, p, w, { knots: 0 }); prick(R, 7); for (const [u, s, c] of buds) { const q = R.at(u); bud(R.on(u, s * 0.9), Math.atan2(q.n[1] * s, q.n[0] * s) + 0.4, 1, c); } return R; };

  // =========== the ground it broke: clods heaved up, thinning over the grass
  f.bone('root');
  const clod = (x, y, r) => { const p = [[-1, 0.3], [-0.8, -0.4], [-0.2, -0.8], [0.5, -0.66], [1, -0.1], [0.8, 0.5], [0, 0.66]].map(z => [x + z[0] * r * rnd(f, 0.85, 1.15), y + z[1] * r * 0.8]); f.part(p, { fill: '#3a2e2b', shadow: '#120e10', light: '#77655a', shade: 0.42, inkW: 1.9, inkHeavy: 3.4, cast: false, tex: 'mottle1402', texOp: 0.4 }); for (let i = 0; i < r / 4; i++) { const z = [x + rnd(f, -0.7, 0.7) * r, y + rnd(f, -0.4, 0.3) * r]; f.stroke([z, add(z, [5, 1])], 2.4, i % 2 ? '#120e10' : '#8f7a6a', { op: 0.75 }); } };
  { const hp = [[70, 1072, 1], [130, 1050], [210, 1022], [300, 1008], [420, 1004], [540, 1010], [650, 1026], [740, 1052], [812, 1072, 1], [700, 1080], [600, 1073, 1], [470, 1086], [340, 1074, 1], [200, 1082], [130, 1074, 1]]; f.part(hp, { fill: '#2f2624', shadow: '#0f0c0e', light: '#5d4d45', shade: 0.3, maxShade: 14, inkW: 0, cast: false, tex: 'mottle1402', texOp: 0.5 }); f.line(hp.slice(1, 8), 2.6, INK, { op: 0.7 }); }

  // =========== the far arms
  arm('arm_4', [[560, 490], [540, 380], [560, 270], [530, 170], [560, 86], [620, 50]], [27, 21, 17, 13, 8, 2], [[[[556, 272], [600, 230], [612, 176], [590, 140]], [9, 7, 5, 1.4], 1], [[[548, 100], [520, 60], [470, 44]], [6, 4, 1.2]]], [[0.42, 1, PINK], [0.62, -1, YEL], [0.8, 1, LIL]]);
  arm('arm_3', [[420, 850], [330, 800], [240, 780], [170, 700], [150, 590], [100, 520], [40, 530]], [33, 27, 22, 18, 14, 8, 2], [[[[162, 690], [110, 680], [60, 640], [50, 590]], [10, 8, 5, 1.4], 1], [[[146, 580], [176, 520], [160, 460]], [9, 6, 1.4]]], [[0.36, 1, YEL], [0.56, -1, PINK], [0.74, 1, PINK]]);

  // =========== the strands. Each starts in the soil and can be followed to the ring
  const RC = [700, 340], ra = -0.2, RX = 108, RY = 168, rp = (t, k = 1, dx = 0) => add(add(RC, [dx, 0]), rot([Math.cos(t) * RX * k, Math.sin(t) * RY * k], ra));
  const ST = [
    [[[250, 1060], [320, 960], [400, 840], [440, 720], [500, 600], [570, 480], [612, 330], [640, 220], [700, 176]], [44, 46, 44, 40, 38, 36, 32, 26, 16]],
    [[[620, 1060], [560, 980], [470, 900], [396, 800], [392, 690], [450, 570], [540, 460], [600, 400], [640, 440]], [40, 44, 46, 46, 44, 42, 38, 30, 14]],
    [[[330, 1066], [370, 980], [470, 880], [520, 770], [520, 650], [560, 560], [620, 520], [690, 520], [746, 480]], [42, 46, 46, 42, 38, 36, 32, 26, 14]],
    [[[520, 1066], [480, 990], [420, 910], [410, 800], [460, 690], [560, 610], [640, 540], [690, 506]], [38, 44, 48, 46, 44, 40, 33, 16]],
  ];
  let Rs = [];
  split(f, () => { f.r = E.rng(91); Rs = []; Rs.push(strand(f, ST[0][0], ST[0][1])); Rs.push(strand(f, ST[1][0], ST[1][1])); Rs.push(strand(f, ST[2][0], ST[2][1])); Rs.push(strand(f, ST[3][0], ST[3][1]));
    // thin ones laced through them, holding the rest together
    for (const [p, w] of [[[[360, 930], [440, 890], [510, 910], [560, 880]], [3, 14, 13, 3]], [[[380, 780], [450, 800], [530, 770], [560, 730]], [3, 13, 12, 3]], [[[400, 640], [470, 640], [540, 600], [580, 540]], [3, 13, 12, 3]], [[[486, 520], [560, 540], [620, 500], [634, 440]], [3, 12, 11, 3]]]) { f.stroke(p.map(z => add(z, [-4, 12])), w[1] * 2, '#08060a', { op: 0.6 }); strand(f, p, w, { col: '#443739', knots: 0 }); }
  }, cuts);
  // bones of small things, a gardener's strap, between the strands; the void's bite
  split(f, () => { unmade(f, [452, 850], 25, 29, 0.2); }, cuts.slice(0, 1));
  // the eyes, in the knots of the bark
  const EY = [['trunk_1', 3, 0.27, -0.1, 27, -0.5], ['trunk_1', 2, 0.2, 0.2, 17, -0.4], ['trunk_1', 0, 0.2, 0.1, 21, -0.7], ['trunk_2', 1, 0.6, 0.1, 25, -0.8], ['trunk_2', 3, 0.66, -0.2, 18, -0.5], ['trunk_2', 2, 0.5, 0.2, 15, -1.1], ['head', 0, 0.76, 0.1, 22, -1.0], ['head', 2, 0.78, 0.0, 16, -0.1], ['trunk_1', 1, 0.3, 0.2, 14, 0.5]];
  for (const [b, i, u, v, r, a] of EY) { f.bone(b); wildEye(f, Rs[i].on(u, v), r, a, Object.assign({ c: i % 2 ? '#8a7a3c' : '#8f6a86', k: r < 17 ? 0.7 : 1 }, BK)); }

  // =========== the mouth
  f.bone('head');
  { const out = ell(RC, RX * 1.02, RY * 1.02, ra, 30), mth = ell(RC, RX * 0.9, RY * 0.9, ra, 30); f.flat(out, '#120d12');
    f.part(mth, { fill: '#4a2c38', shadow: '#1a0d15', light: '#7a4c58', shade: 0.4, maxShade: 40, inkW: 2.4, inkHeavy: 4, cast: false });
    clipDraw(f, mth, () => { for (const [k, dx, c] of [[0.74, -9, '#331b27'], [0.54, -20, '#1f0f18'], [0.33, -30, '#080407']]) f.flat(Array.from({ length: 26 }, (_, i) => rp(i / 26 * 6.283, k * (1 + 0.04 * Math.sin(i * 2.7)), dx)), c); for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283; f.stroke([rp(t, 0.9), rp(t + 0.07, 0.66, -13), rp(t + 0.02, 0.44, -25)], 5, i % 2 ? '#1a0d15' : '#8a5a64', { op: 0.55 }); } });
    // rows of thorns, the inner ones shorter and darker, none in step with the row in front
    for (const [n, k, dx, l, w, c, o] of [[13, 0.5, -22, 27, 5, '#6d5c58', 0.2], [18, 0.68, -13, 42, 6.6, '#94846e', 0.5], [23, 0.9, 0, 60, 8.4, '#c2b492', 0]]) for (let i = 0; i < n; i++) { const t = (i + o) / n * 6.283 + rnd(f, -0.05, 0.05), p = rp(t, k, dx), q = rp(t + rnd(f, -0.14, 0.14), 0.1, -26); if (n === 23 && (i === 7 || i === 15)) continue; thorn(p, Math.atan2(q[1] - p[1], q[0] - p[0]), l * rnd(f, 0.72, 1.12), w, c); }
    f.stroke([rp(1.5, 0.8), add(rp(1.5, 0.8), [6, 40]), add(rp(1.5, 0.8), [2, 92])], 5, '#b9b0a0', { op: 0.75 }); f.stroke([rp(1.9, 0.82), add(rp(1.9, 0.82), [-2, 30]), add(rp(1.9, 0.82), [3, 60])], 4, '#b9b0a0', { op: 0.7 }); f.flat(ell(add(rp(1.5, 0.8), [2, 98]), 4, 7, 0, 8), '#b9b0a0', { stroke: INK, sw: 1.2 }); }
  // the ring itself: the ends of the strands curled round, each over the last
  f.bone('lips');
  for (const [t0, t1, w] of [[2.5, 4.6, 27], [4.2, 6.1, 25], [5.8, 7.6, 27], [7.3, 9.1, 26]]) { const p = Array.from({ length: 7 }, (_, i) => rp(t0 + (t1 - t0) * i / 6, 1.07 + 0.03 * Math.sin(i * 2 + t0))), h = [w * 0.6, w, w * 1.04, w, w * 0.92, w * 0.66, 5]; const R = strand(f, p, h, { col: '#3b3033' }); for (let i = 0; i < 3; i++) { const u = 0.2 + i * 0.26, q = R.at(u), s = E.len(sub(R.on(u, 1), RC)) > E.len(sub(R.on(u, -1), RC)) ? 1 : -1; thorn(R.on(u, s * 0.9), Math.atan2(q.n[1] * s, q.n[0] * s), rnd(f, 18, 30), 6, '#6d5d5c'); } if (t0 > 4) wildEye(f, R.on(0.42, 0), t0 > 7 ? 13 : 16, Math.atan2(R.at(0.42).d[1], R.at(0.42).d[0]), Object.assign({ c: '#8a7a3c', k: 0.8 }, BK)); bud(R.on(0.7, t0 > 5 ? 0.8 : -0.8), t0 + 1.2, 1.05, [PINK, YEL, LIL, PINK][Math.round(t0) % 4]); }

  // =========== the near arms, reaching
  { const R = arm('arm_1', [[530, 580], [600, 640], [690, 690], [780, 670], [840, 590], [880, 520]], [35, 30, 25, 20, 14, 7], [[[[836, 600], [880, 600], [920, 560], [916, 510]], [10, 8, 5, 1.4]], [[[872, 540], [866, 480], [890, 430], [870, 390]], [7, 6, 4, 1.2]], [[[850, 580], [820, 520], [836, 470]], [8, 5, 1.2]]], [[0.3, -1, LIL], [0.5, 1, YEL], [0.66, -1, PINK]]); wildEye(f, R.on(0.36, 0), 15, 0.3, Object.assign({ c: '#8f6a86', k: 0.8 }, BK)); }
  { const R = arm('arm_2', [[448, 660], [400, 760], [430, 850], [540, 900], [660, 890], [760, 830], [830, 850]], [36, 32, 29, 25, 20, 14, 7], [[[[756, 834], [800, 790], [856, 780], [880, 740]], [9, 7, 5, 1.3]], [[[820, 848], [862, 880], [858, 930], [820, 950]], [7, 6, 5, 1.3]]], [[0.34, -1, PINK], [0.5, 1, LIL], [0.7, -1, YEL]]);
    // what it had last: a gardener's satchel, swinging by the strap
    f.bone('arm_2'); const s = R.on(0.72, -0.9); const sp = [[-36, 90], [-22, 42], [-9, 0], [-3, -34], [4, -44], [11, -33], [15, 0], [26, 42], [24, 88]].map(z => add(s, z)); f.line(sp, 14, INK); f.line(sp, 9, '#7a5c42'); f.line(sp.map(z => add(z, [1.6, 0])), 2, '#bb966a', { dash: '6 5', op: 0.8 });
    const b = add(s, [-6, 84]), q = v => v.map(z => add(b, z)); f.part(q([[-42, 0], [38, -4], [46, 24], [40, 66], [-36, 72], [-48, 30]]), { fill: '#6b5038', shadow: '#26190f', light: '#a98659', shade: 0.4, inkW: 2.2, inkHeavy: 4.4, tex: 'mottle1402', texOp: 0.3 }); f.part(q([[-44, -3], [40, -7], [46, 22], [20, 40], [-6, 44], [-34, 38], [-48, 20]]), { fill: '#7d5e42', shadow: '#2f2014', light: '#bb966a', shade: 0.35, inkW: 2, inkHeavy: 3.6, cast: false }); f.line(q([[-40, 16], [-28, 32], [-4, 37], [18, 34], [40, 18]]), 1.8, '#d3b489', { dash: '5 4', op: 0.8 }); f.part(q([[-8, 34], [6, 33], [7, 52], [-7, 53]]), { fill: '#8d8a86', shadow: '#33323a', light: '#d5d3cc', shade: 0.4, inkW: 1.6, inkHeavy: 2.4, cast: false, hatch: false }); f.part(q([[-26, -4], [-30, -34], [-22, -40], [-16, -34], [-14, -4]]), { fill: '#6f8250', shadow: '#2c3720', light: '#a9ba80', shade: 0.4, inkW: 1.6, inkHeavy: 2.6, cast: false }); f.line(q([[-22, -40], [-23, -58]]), 3, '#6f8250'); }

  // =========== the feet of it: roots running out along the ground, clods and grass in front
  f.bone('root');
  for (const [p, w] of [[[[300, 1040], [220, 1040], [140, 1058], [70, 1050], [20, 1068]], [7, 24, 16, 9, 2]], [[[580, 1040], [660, 1040], [740, 1060], [820, 1050], [880, 1068]], [7, 22, 15, 9, 2]], [[[420, 1050], [440, 1070], [520, 1076], [600, 1070], [660, 1082]], [6, 19, 14, 9, 2]], [[[360, 1050], [330, 1076], [260, 1080], [200, 1074]], [6, 15, 9, 2]]]) strand(f, p, w, {});
  for (const [x, y, r] of [[250, 1062, 25], [310, 1050, 30], [392, 1068, 27], [470, 1058, 34], [548, 1070, 24], [622, 1056, 29], [696, 1070, 21], [176, 1072, 18], [120, 1078, 12], [764, 1078, 14], [430, 1084, 16]]) clod(x, y, r);
  for (let i = 0; i < 70; i++) { const x = i % 2 ? rnd(f, 40, 330) : rnd(f, 560, 860), l = rnd(f, 16, 46), b = rnd(f, -16, 16), y = rnd(f, 1064, 1084); f.stroke([[x, y], [x + b * 0.3, y - l * 0.6], [x + b, y - l]], 3.8, i % 3 ? '#4b4838' : '#8a8560'); }
  return tidy(f);
}
module.exports = { build: rootHorror, heroes: [{ key: 'root_horror', name: 'Root Horror', tier: 'large', w: W, h: H, flip: true, build: rootHorror }] };
