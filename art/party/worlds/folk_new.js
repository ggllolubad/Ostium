// THE FOLK OF THE YARD (redrawn 2026-12-23 to art/process/GRADING.md; the old ones are worlds/folk_li.js): a novice with the
// yoke, a lay brother sweeping, a porter with a sack, a pilgrim in from the road, a crone at the well, a beggar inside the
// gate, a sister at prayer. Drawn facing right and mirrored by the game's import (flip), lit from the front and above; the
// bones, parents and canvas are the old rigs', because scripts/folk_figure.gd walks, sweeps, begs and coughs them.
// They are small on the screen, so each is one big shape first: the yoke's long bar, the broom's slant, the sack's lump, the hat
// and staff, the bent back and shawl, the held-out bowl, the heap of a kneeling woman. No two stand or are built alike.
'use strict';
const Q = require('./kit_brethren');
const S_ = require('./keeper_seated');
const { K, E, B, INK, P, T, T2, KK, V2, SK, cloth, face, neck, locks, crop, stubble, digit, plate, cord, feet, split, side, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, Fig, smooth, norm, limb, lp } = E;
const [W, H_] = K.TIERS.human;
const S0 = { pel: [300, 452], WB: [302, 432], N: [312, 262], HC: [334, 202], SN: [282, 290], SF: [350, 284], HF: [322, 462], HN: [276, 462], KF: [330, 606], KN: [266, 608], AF: [330, 756], AN: [262, 760] };
const fig = seed => new Fig(K.base(seed, { grimeY: null, light: [0.6, -0.8], keyTint: '#ffe2b8', shadowTint: '#201d28', rim: null }));

function skeleton(f, s, o) {
  f.joint('pelvis', s.pel).joint('torso', s.WB, 'pelvis').joint('head', s.N, 'torso').joint('skirt', s.WB, 'pelvis');
  f.joint('upperarm_f', s.SF, 'torso').joint('forearm_f', o.EF, 'upperarm_f').joint('hand_f', o.WF, o.handF || 'forearm_f');
  f.joint('upperarm_n', s.SN, 'torso').joint('forearm_n', o.EN, 'upperarm_n').joint('hand_n', o.WN, 'forearm_n');
  f.joint('thigh_f', s.HF, 'pelvis').joint('shin_f', s.KF, 'thigh_f').joint('foot_f', s.AF, 'shin_f');
  f.joint('thigh_n', s.HN, 'pelvis').joint('shin_n', s.KN, 'thigh_n').joint('foot_n', s.AN, 'shin_n');
  for (const [n, p, par] of o.extra || []) f.joint(n, p, par);
}
// one leg, hip to ankle, given to thigh and shin: hose with wrappings, or bare with its muscle; w its width at the thigh
function leg(f, sfx, H, Kn, A, w, col, o = {}) {
  const h = w / 2, far = sfx === '_f', c = far ? mix(col, '#120c10', 0.24) : col, d = V2.dye(c);
  const X = (t, k) => { const a = t <= 1 ? lerp(H, Kn, t) : lerp(Kn, A, t - 1), v = norm(t <= 1 ? sub(Kn, H) : sub(A, Kn)); return add(a, mul([v[1], -v[0]], k * h)); };   // k + : the front
  const poly = [X(0, -1.05), X(0.4, -1.02), X(0.8, -0.86), X(1.0, -0.8), X(1.14, -0.92), X(1.3, -1.04), X(1.5, -0.88), X(1.72, -0.58), X(1.9, -0.48), X(2.06, -0.5), X(2.06, 0.5), X(1.9, 0.42), X(1.7, 0.46), X(1.46, 0.6), X(1.24, 0.7), X(1.08, 0.82), X(0.96, 0.9), X(0.8, 0.88), X(0.4, 1.0), X(0, 1.05)];
  split(f, () => {
    f.part(poly, { fill: c, shadow: d.d, light: d.l, shade: 0.34, maxShade: 10, tex: T(f, o.bare ? 'mottle' : 'weave'), texOp: 0.4, inkHeavy: 3.4, hatch: !o.bare });
    clipDraw(f, smooth(poly, true), () => {
      V2.plane(f, [X(1.06, 0.7), X(1.3, 0.56), X(1.7, 0.36), X(1.7, 0.12), X(1.3, 0.1), X(1.1, 0.2)], d, 0.36);
      f.stroke([X(1.12, -0.4), X(1.34, -0.3), X(1.56, -0.4)], 3.4, d.dd, { op: 0.6 }); f.stroke([X(0.96, 0.9), X(1.03, 0.3), X(1.0, -0.3)], 3, d.dd, { op: 0.7 });
      if (o.bare) { f.stroke([X(1.1, 0.4), X(1.5, 0.3), X(1.9, 0.14)], 2, d.l, { op: 0.7 }); f.stroke([X(1.66, -0.3), X(1.86, -0.2), X(2.0, -0.26)], 2, d.dd, { op: 0.6 }); } else for (const t of [0.86, 1.1]) V2.fold(f, [X(t, -1), X(t + 0.05, 0), X(t - 0.02, 1)], 7, d, { grow: 0 });
      if (o.wrap) for (let i = 0; i < 8; i++) { const t = 1.2 + i * 0.1; f.line([X(t + 0.07, -1.2), X(t + 0.02, 0), X(t - 0.05, 1)], 2.8, INK, { op: 0.8 }); f.line([X(t + 0.05, -1.2), X(t, 0), X(t - 0.07, 1)], 1.3, o.wrap, { op: 0.8 }); }
      for (let i = 0; i < 26; i++) { const t = 1.4 + Math.pow(f.r(), 0.6) * 0.65, q = X(t, (f.r() - 0.5) * 2), r = 0.8 + f.r() * 2.6 * (t - 1.2); f.flat(ell(q, r * 1.2, r, f.r() * 3, 6), f.r() < 0.4 ? '#5e4e38' : '#2a1e12', { op: 0.75 }); }
    });
  }, [['thigh' + sfx, side(Kn, norm(sub(H, Kn)), h * 1.1)], ['shin' + sfx, side(Kn, norm(sub(A, Kn)), h * 1.1)]]);
}
// tunic or gown: one outline over a real trunk, belted, given to skirt and torso. o: hem, flare, b (breadth), lean, rag
function garb(f, s, col, o) {
  const hem = o.hem, fl = o.flare || 0, b = o.b || 0, n = s.N, y = v => (v <= 456 ? v : 456 + (v - 456) * (hem - 456) / 176), rg = i => (o.rag ? ((i * 37) % 23) - 8 : 0);
  const pts = [[n[0] - 8, n[1] - 4], [n[0] - 32, n[1] + 4], [258 - b, 280], [246 - b, 302], [244 - b, 340], [248 - b, 378], [250 - b * 0.7, 412], [250 - b * 0.7, 438], [246 - b * 0.7, 462], [240 - fl * 0.3 - b * 0.5, y(500)], [234 - fl * 0.7, y(560)], [230 - fl, y(618) + rg(1), 1],
    [246 - fl * 0.8, y(630) + rg(2), o.rag ? 1 : 0], [264 - fl * 0.4, y(626) + rg(3)], [284, y(634) + rg(4), o.rag ? 1 : 0], [304, y(628) + rg(5)], [324, y(635) + rg(6), o.rag ? 1 : 0], [346 + fl * 0.4, y(628) + rg(7)], [366 + fl * 0.8, y(633) + rg(8), o.rag ? 1 : 0], [382 + fl, y(620) + rg(9), 1],
    [378 + fl * 0.7, y(560)], [368 + fl * 0.3, y(500)], [360 + b * 0.3, 462], [358 + b * 0.4, 436], [364 + b * 0.6, 400], [370 + b * 0.7, 356], [370 + b * 0.7, 314], [360 + b * 0.5, 286], [344, 270], [n[0] + 18, n[1] - 2]];
  split(f, () => cloth(f, pts, col, { look: o.look }, h => {
    h.dark([[366 + b, 290], [384 + b, 320], [376, 430], [352, 440], [356, 370]], 0.34); h.lit([[268, 296], [296, 292], [304, 350], [286, 390], [266, 370]], 0.2);
    h.F([[266, 284], [288, 326], [322, 350]], 11, { op: 0.6, grow: 0 }); h.F([[356, 288], [352, 330], [330, 354]], 11, { op: 0.7, grow: 0 }); h.F([[254 - b, 330], [262, 384], [262, 430]], 11, { op: 0.75 });
    for (const [x, x1, l, w] of [[260, 254, 58, 8], [284, 280, 30, 6], [322, 312, 66, 9], [346, 340, 40, 7]]) { h.F([[x1, 436 - l], [(x + x1) / 2, 436 - l * 0.45], [x, 444]], w, { op: 0.8, open: 1 }); h.F([[x, 446], [x + (x - 304) * 0.06, 446 + l * 0.6], [x + (x - 304) * 0.14, 446 + l * 1.3]], w, { op: 0.8, grow: -0.6 }); }
    const F = (x0, x1, w, op) => h.F([[x0, y(470)], [(x0 + x1) / 2, y(540)], [x1, y(636)]], w, { open: 1, op }); F(258, 244 - fl * 0.6, 15, 1); F(280, 272 - fl * 0.2, 12, 0.7); F(334, 340 + fl * 0.3, 14, 0.9); F(356, 366 + fl * 0.7, 14, 1); F(306, 306, 10, 0.55);
    h.lit([[288, y(480)], [312, y(480)], [326, y(560)], [322, y(620)], [296, y(616)], [286, y(550)]], 0.2);
    if (!o.rag) h.hem([[236 - fl, y(612)], [248 - fl * 0.8, y(623)], [264, y(619)], [284, y(627)], [304, y(621)], [324, y(628)], [346, y(621)], [366 + fl * 0.7, y(626)], [378 + fl, y(614)]]);
    h.mud(228 - fl, 386 + fl, y(636) + 2, o.mud || 46, 46); if (o.inside) o.inside(h, y);
  }), [['skirt', side([302, 402], [0, 1])], ['torso', side(s.WB, [0, -1])]]);
  return y;
}
const strap = (f, pts, w, col, st) => { f.line(pts, w + 2.6, INK); f.line(pts, w, col); f.line(pts.map(q => add(q, [-w * 0.2, -w * 0.28])), 1.1, mix(col, '#f0d8b0', 0.45), { op: 0.6 }); if (st) f.stitches(pts, '#b8986a', 0.8); };
const patchAt = (f, c, a, w, h, col) => T2.patch(f, c, a, w, h, col);
function shaft(f, a, b, w, col) { const d = f.part(limb(a, b, w, w * 1.1, { steps: 8, p: [[0.3, 0.1, 0.06], [0.66, -0.08, 0.08]], q: [[0.44, 0.1, 0.06]] }), { fill: col, tex: T(f, 'wood'), texOp: 0.5, shade: 0.42, maxShade: 4, inkW: 1.4, inkHeavy: 2.8 }); f.line([lp(a, b, 0.03, -w * 0.18), lp(a, b, 0.5, -w * 0.22), lp(a, b, 0.97, -w * 0.18)], 1.4, mix(col, '#f4dcb0', 0.5), { op: 0.6 }); return d; }

// ------------------------------------------------------------------ the novice with the yoke: a boy in a man's habit, kilted up through its cord
function novice() {
  const f = fig(1902), s = Object.assign({}, S0, { HC: [340, 212], N: [314, 266] }), sk = SK.ruddy, hb = V2.dye('#8d8674'), hd = V2.dye('#7a7362');
  const EN = [250, 352], WN = [226, 284], EF = [392, 346], WF = [404, 282], Y = [300, 262];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['yoke', Y, 'torso'], ['pail_n', [170, 300], 'yoke'], ['pail_f', [440, 296], 'yoke']] });
  const pail = (p, y, w, h) => {
    const X = (u, v) => [p[0] + u * w, y + v * h]; for (const u of [-0.42, 0.42]) { f.line([p, X(u, 0.02)], 4, INK); f.line([p, X(u, 0.02)], 2, '#a08a5c'); }
    f.flat([X(-0.5, 0), X(-0.3, -0.07), X(0, -0.09), X(0.3, -0.07), X(0.5, 0), X(0, 0.1)], '#2a1c12'); f.flat([X(-0.42, 0.01), X(0, -0.05), X(0.42, 0.01), X(0, 0.075)], '#5c7480'); f.line([X(-0.3, 0.0), X(-0.05, -0.02), X(0.2, 0.01)], 1.6, '#c4d8de', { op: 0.8 });
    const pts = [X(-0.5, 0), X(0, 0.1), [...X(0.5, 0), 1], X(0.46, 0.5), [...X(0.4, 1), 1], X(0, 1.08), [...X(-0.4, 1), 1], X(-0.46, 0.5)], d = f.part(pts, { fill: '#6e5236', tex: T(f, 'wood'), texOp: 0.5, shade: 0.4, maxShade: 11, inkHeavy: 3.4 });
    clipDraw(f, d, () => { for (const u of [-0.3, -0.12, 0.08, 0.26]) f.line([X(u, 0), X(u * 0.86, 1.1)], 1.3, '#2a1a10', { op: 0.8, straight: true }); for (const v of [0.22, 0.78]) { f.line([X(-0.55, v - 0.06), X(0, v + 0.04), X(0.55, v - 0.06)], 7.4, INK); f.line([X(-0.55, v - 0.06), X(0, v + 0.04), X(0.55, v - 0.06)], 4.8, '#54524e'); f.line([X(-0.3, v - 0.03), X(0, v + 0.01), X(0.3, v - 0.03)], 1.2, '#a8a498', { op: 0.7 }); } f.flat([X(0.06, 0.08), X(0.18, 0.06), X(0.2, 0.5), X(0.13, 0.7), X(0.08, 0.4)], '#a8c0c6', { op: 0.35 }); });
    for (const [u, v] of [[0.3, 1.2], [-0.1, 1.28], [0.12, 1.42]]) f.flat([X(u, v - 0.05), X(u + 0.02, v), X(u, v + 0.03), X(u - 0.02, v)], '#9ab4bc', { op: 0.8 });
  };
  f.bone('pail_f'); pail([440, 290], 520, 72, 78);
  T2.setSleeve(f, s.SF, EF, WF, [42, 40, 36, 38, 40], hd.c, ['upperarm_f', 'forearm_f'], split, side, { full: 0.6 });
  leg(f, '_f', s.HF, s.KF, s.AF, 38, mix(sk.skin, '#6a463c', 0.1), { bare: true }); leg(f, '_n', s.HN, s.KN, s.AN, 40, sk.skin, { bare: true });
  feet(f, [['_f', s.AF, 42], ['_n', s.AN, 44]], '#4a3828');
  garb(f, s, hb, { hem: 640, flare: 12, mud: 60, inside: (h, y) => { h.F([[250, 470], [290, 520], [350, 516]], 13, { grow: 0 }); h.F([[262, 520], [300, 556], [346, 548]], 11, { grow: 0, op: 0.8 }); } });
  // the cloth pulled up over the cord hangs in a bag round his hips
  f.bone('skirt'); cloth(f, [[248, 440], [300, 450], [358, 442], [368, 458], [364, 478], [346, 488], [324, 478], [300, 490], [276, 480], [256, 488], [240, 476], [238, 456]], hb, {}, h => { for (const [a, b] of [[262, 256], [288, 284], [318, 320], [344, 350]]) h.F([[a, 446], [(a + b) / 2, 464], [b, 484]], 9, { op: 0.85 }); });
  f.bone('torso'); cord(f, [[248, 434], [276, 441], [304, 443], [334, 441], [360, 434]], 5.4, '#a08c5e', { knot: [326, 442], tails: [[-2, -3, 70], [4, 5, 54]] });
  // the yoke: one hewn ash beam, hollowed for the neck, padded there with rag
  f.bone('yoke');
  { const bm = [[146, 286], [160, 276], [200, 268], [250, 260], [290, 262], [312, 266], [340, 262], [380, 262], [430, 272], [462, 284], [460, 296], [430, 290], [380, 281], [338, 281], [312, 284], [288, 281], [250, 279], [200, 286], [158, 298], [146, 296]], d = f.part(bm, { fill: '#94744a', tex: T(f, 'wood'), texOp: 0.5, shade: 0.4, maxShade: 6, inkHeavy: 3.4 }); clipDraw(f, d, () => { f.stroke([[154, 284], [220, 270], [284, 267]], 4, '#e0c490', { op: 0.6 }); f.stroke([[342, 267], [400, 268], [454, 284]], 4, '#e0c490', { op: 0.5 }); });
    cloth(f, [[268, 258], [290, 257], [312, 261], [340, 257], [356, 262], [354, 284], [336, 288], [312, 291], [288, 288], [268, 284]], V2.dye('#7e6e5a'), { look: { maxShade: 5 } }, h => { for (const x of [280, 296, 314, 330, 346]) h.F([[x + 4, 254], [x, 272], [x - 3, 292]], 6, { op: 0.9 }); });
    for (const x of [170, 440]) { f.line([[x - 5, 274], [x - 6, 290], [x, 300], [x + 6, 290], [x + 5, 274]], 5.4, INK); f.line([[x - 5, 274], [x - 6, 290], [x, 300], [x + 6, 290], [x + 5, 274]], 3, '#a08a5c'); } }
  f.bone('pail_n'); pail([170, 296], 528, 78, 84);
  T2.setSleeve(f, s.SN, EN, WN, [48, 46, 40, 42, 44], hb.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.7 });
  // hands up on the beam, holding it level; thin wrists out of wide cuffs
  f.bone('hand_n'); f.part(limb(add(WN, [6, 16]), WN, 20, 18, { steps: 4 }), { fill: sk.skin, shade: 0.4, inkW: 1.3, cast: false }); B.fist(f, add(WN, [-2, -9]), -Math.PI / 2, 21, sk.skin, { shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4 });
  f.bone('hand_f'); B.fist(f, add(WF, [2, -8]), -Math.PI / 2, 19, mix(sk.skin, '#6a463c', 0.1), { flip: true, shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4 });
  f.bone('head'); const H = 97, v = { tone: 'ruddy', lid: 0.3, gaunt: 0.02, age: 0.03, brow: -0.012, chin: -0.012, jaw: -0.01, nose: { l: -0.012, b: 0.006 }, mouth: 'press', browCol: '#6a4c2e', browW: 0.85, look: [0.6, 0.6] };
  neck(f, [314, 268], s.HC, H, 0.04, v, 32); const hf = face(f, s.HC, H, 0.04, v); crop(f, hf, '#7a5834', { n: 420, op: 0.62 }); Q.ear(f, hf, Object.assign({}, sk, v), 1.12);
  for (const [x, y] of [[0.16, 0.08], [0.2, 0.12], [0.1, 0.1], [0.26, 0.05]]) f.flat(hf(ell([x, y], 0.009, 0.007, 0, 5)), '#8a5236', { op: 0.6 });
  f.bone('torso'); cloth(f, V2.band([[284, 262], [294, 274], [312, 280], [332, 276], [344, 264]], [10, 15, 17, 14, 9]), hd, { look: { maxShade: 6, inkHeavy: 2.6 } }, h => h.C([[304, 270], [308, 280], [306, 288]], 1.8));
  return f;
}
// ------------------------------------------------------------------ the lay brother with the broom: old, hooded, bent to one side by forty years of it
function sweeper() {
  const f = fig(1901), s = Object.assign({}, S0, { HC: [352, 216], N: [320, 268], SN: [276, 298], SF: [350, 294] }), sk = SK.old, hb = V2.dye('#5c5342'), hd = V2.dye('#463f33');
  const EN = [270, 400], WN = [336, 440], EF = [396, 366], WF = [404, 344], top = [430, 290], bot = [262, 764];
  skeleton(f, s, { EN, WN, EF, WF, handF: 'broom', extra: [['broom', WN, 'hand_n']] });
  T2.setSleeve(f, s.SF, EF, [406, 350], [46, 44, 40, 42, 34], hd.c, ['upperarm_f', 'forearm_f'], split, side, { full: 0.5 });
  leg(f, '_f', s.HF, s.KF, s.AF, 40, '#4c443a', { wrap: '#8a7c62' }); leg(f, '_n', s.HN, s.KN, s.AN, 42, '#4c443a', { wrap: '#8a7c62' }); feet(f, [['_f', s.AF, 44], ['_n', s.AN, 46]], '#3a2c20');
  garb(f, s, hb, { hem: 676, flare: 16, b: 2, mud: 60 }); f.bone('skirt'); patchAt(f, [286, 590], -0.06, 34, 38, '#6e6656'); patchAt(f, [350, 640], 0.1, 26, 24, '#4a4650');
  f.bone('torso'); cord(f, [[248, 432], [276, 441], [304, 444], [334, 441], [359, 432]], 5.6, '#94804f', { knot: [322, 443], tails: [[-2, -4, 80], [5, 4, 62]] });
  f.bone('broom');
  const bb = lerp(top, bot, 0.76), d = norm(sub(bot, top)), n = [-d[1], d[0]], Z = (t, k) => add(lerp(bb, bot, t), mul(n, k));
  shaft(f, top, lerp(top, bot, 0.84), 10, '#a08258');
  // birch twigs, bound twice with withy, worn to a slant on the side he always leads with
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 17; i++) { const u = (i - 8) / 8, a = Z(0.0, u * 9), m = Z(0.4, u * 16 + (pass ? 2 : -2)), e0 = Z(0.98 + 0.09 * Math.sin(i * 2.7 + pass) - u * 0.07, u * 38 + (f.r() - 0.5) * 7), e = [e0[0], Math.min(787, e0[1])]; f.line([a, m, e], pass ? 3 : 4.4, pass ? (i % 3 ? '#7a5c38' : '#a8865a') : INK, { op: pass ? 1 : 0.95 }); if (pass && i % 2) f.line([lerp(a, m, 0.5), m, e], 1, '#d0b084', { op: 0.55 }); }
  for (const t of [0.1, 0.32]) { const w = t < 0.2 ? 13 : 17; for (const o2 of [-2.4, 2.4]) { const p = [add(Z(t, -w), mul(d, o2)), add(Z(t + 0.02, 0), mul(d, o2 + 2)), add(Z(t, w), mul(d, o2))]; f.line(p, 5, INK); f.line(p, 2.8, '#8c7a4e'); } }
  f.bone('hand_f'); B.grip(f, WF, EF, Math.atan2(top[1] - bot[1], top[0] - bot[0]), 22, mix(sk.skin, '#6a4a40', 0.14), { shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4, maxBend: 50, quiet: true });
  T2.setSleeve(f, s.SN, EN, WN, [56, 54, 46, 46, 34], hb.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.6 });
  f.bone('hand_n'); B.grip(f, add(WN, [12, 6]), EN, Math.atan2(top[1] - bot[1], top[0] - bot[0]), 24, sk.skin, { shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4, maxBend: 50, quiet: true });
  f.bone('head'); const H = 96, hA = 0.16, v = { tone: 'old', lid: 0.7, gaunt: 0.7, age: 1, brow: 0.008, chin: 0.014, nose: { l: 0.016, d: 0.02, b: 0.016 }, mouth: 'slack', browCol: '#b8b2a4', browW: 1.2, ear: false, look: [0.4, 1.2] }, hf = E.frame(s.HC, hA, H), k = H / 98;
  neck(f, s.N, s.HC, H, hA, v, 34);
  f.part(hf([[0.08, -0.62], [0.32, -0.56], [0.44, -0.36], [0.42, -0.12], [0.28, -0.24], [0.08, -0.42]]), { fill: hd.d, shade: 0.4, inkW: 1.5, inkHeavy: 2.4 }); face(f, s.HC, H, hA, v);
  locks(f, hf, [[-0.1, 0.16], [0.02, 0.28], [0.12, 0.3], [0.24, 0.34], [0.316, 0.34]], [[-0.08, 0.36], [0.04, 0.54], [0.14, 0.62], [0.28, 0.62], [0.36, 0.5]], 20, '#b4aea0', { k, w: 0.055, jit: 0.35 });
  S_.hood(f, hf, hb, k);
  return f;
}
// ------------------------------------------------------------------ the porter: a bull of a man under a sack of flour, head pushed forward by it
function porter() {
  const f = fig(1904), s = Object.assign({}, S0, { HC: [362, 224], N: [330, 270], SN: [272, 294], SF: [362, 290] }), sk = SK.brown, tu = V2.dye('#6e5c40'), jk = V2.dye('#59402a');
  const EN = [246, 214], WN = [310, 172], EF = [398, 384], WF = [386, 462], SKp = [262, 230];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['sack', SKp, 'torso']] });
  T2.bareArm(f, s.SF, EF, WF, [54, 52, 40, 44, 28], mix(sk.skin, '#3a201a', 0.16), ['upperarm_f', 'forearm_f'], split, side, { swell: true }); f.bone('upperarm_f'); T2.rolledSleeve(f, s.SF, EF, 58, 58, 0.6, mix(tu.c, '#120c10', 0.2), {});
  f.bone('hand_f'); B.fist(f, add(WF, [-1, 14]), Math.PI / 2, 22, mix(sk.skin, '#3a201a', 0.1), { shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4 });
  leg(f, '_f', s.HF, s.KF, s.AF, 48, '#544a3c', { wrap: '#9a8a6a' }); leg(f, '_n', s.HN, s.KN, s.AN, 50, '#544a3c', { wrap: '#9a8a6a' }); feet(f, [['_f', s.AF, 48], ['_n', s.AN, 50]], '#3c2c1e');
  garb(f, s, tu, { hem: 604, flare: 8, b: 12, mud: 30 });
  // a sleeveless jerkin of old hide, open down the front, flour in its creases
  split(f, () => cloth(f, [[318, 264], [280, 268], [250, 284], [236, 310], [236, 370], [242, 424], [240, 470], [234, 520], [234, 548, 1], [262, 556], [292, 550], [316, 556, 1], [318, 500], [316, 440], [326, 390], [336, 330], [336, 284]], jk, { look: { tex: T(f, 'mottle'), texOp: 0.45 } }, h => { h.F([[262, 292], [286, 340], [318, 370]], 11, { grow: 0, op: 0.7 }); h.F([[246, 330], [256, 390], [256, 440]], 11, { op: 0.8 }); h.F([[264, 460], [256, 510], [254, 556]], 12, { open: 1 }); h.F([[296, 456], [296, 510], [294, 556]], 11, { open: 1, op: 0.9 }); h.lit([[274, 300], [302, 300], [306, 360], [286, 380]], 0.24); h.hem([[330, 290], [329, 334], [319, 390], [309, 440], [311, 500], [309, 548]], 0.8); for (let i = 0; i < 26; i++) f.flat(ell([250 + f.r() * 70, 280 + f.r() * 90], 1 + f.r() * 3, 0.8 + f.r() * 1.6, f.r(), 6), '#d8ccb0', { op: 0.3 }); }), [['skirt', side([302, 402], [0, 1])], ['torso', side(s.WB, [0, -1])]]);
  f.bone('torso'); strap(f, [[240, 434], [276, 444], [310, 447], [342, 444], [368, 434]], 10, '#3e2a1c', true); f.part([[326, 436], [344, 434.6], [345, 458], [327, 459.4]].map(q => [...q, 1]), { fill: '#6e6a66', light: '#c0bab0', shade: 0.4, inkW: 1.4, inkHeavy: 2 }); f.flat([[331, 441], [339, 440.4], [339.6, 453], [331.6, 453.6]].map(q => [...q, 1]), '#241810');
  // the sack: a full hundredweight, sagging both ways over the shoulder, its neck tied off behind
  f.bone('sack');
  { const sc = V2.dye('#a5947094'.slice(0, 7), { d: '#6a5a3e', l: '#dccba6', dd: '#3e3222' }), pts = [[360, 196], [340, 170], [300, 152], [250, 146], [200, 154], [164, 176], [146, 208], [150, 244], [172, 272], [206, 288], [244, 292], [280, 284], [312, 280], [340, 268], [362, 250], [372, 222]];
    cloth(f, [[158, 222], [138, 214], [120, 200], [108, 206], [112, 220], [104, 232], [118, 238], [138, 240], [160, 246]], sc, { look: { maxShade: 6 } }, h => { h.F([[150, 228], [130, 222], [110, 212]], 6); h.F([[150, 236], [130, 234], [110, 230]], 6); });
    cloth(f, pts, sc, { look: { tex: T(f, 'weave'), texOp: 0.6, maxShade: 24, inkHeavy: 4 } }, h => { h.F([[156, 226], [196, 206], [250, 214]], 13, { op: 0.8 }); h.F([[158, 236], [200, 246], [244, 236]], 12, { op: 0.8 }); h.F([[156, 218], [180, 184], [216, 168]], 11, { op: 0.7 }); h.F([[362, 240], [320, 236], [282, 252]], 13, { op: 0.8 }); h.F([[240, 290], [262, 258], [310, 246]], 13, { op: 0.8, grow: 0 }); h.lit([[250, 156], [310, 164], [344, 188], [330, 204], [280, 190], [236, 184]], 0.4); for (let i = 0; i < 40; i++) f.flat(ell([170 + f.r() * 190, 240 + f.r() * 50], 1 + f.r() * 4, 1 + f.r() * 2, f.r(), 6), '#efe4c8', { op: 0.35 }); f.line([[214, 200], [214, 226], [226, 226], [226, 208], [220, 200], [214, 200]], 2.4, '#5a3a22', { op: 0.6 }); });
    strap(f, [[158, 210], [152, 228], [160, 246]], 4, '#7a6442'); }
  // the near arm up and round it, hand spread on its belly
  T2.bareArm(f, s.SN, EN, WN, [60, 58, 44, 46, 30], sk.skin, ['upperarm_n', 'forearm_n'], split, side, { swell: true }); f.bone('upperarm_n'); T2.rolledSleeve(f, s.SN, EN, 66, 62, 0.52, tu.c, {});
  f.bone('hand_n'); { const X = (x, y) => add(WN, rot([x, y], -0.12)); for (const [y, l, w] of [[-10, 0.9, 10], [-4, 1.05, 10.6], [3, 1, 10.4], [9, 0.82, 9.4]]) digit(f, [X(22, y), X(22 + 14 * l, y - 2), X(22 + 27 * l, y + 2), X(22 + 36 * l, y + 8)], w, w * 0.76, sk.skin, { nail: true }); plate(f, [X(-6, -13), X(8, -17), X(22, -15), X(29, -6), X(28, 6), X(20, 14), X(6, 14), X(-6, 12)], sk.skin, 0, 7, { shadow: sk.shade, inside: () => { V2.plane(f, [X(-2, -10), X(14, -13), X(24, -9), X(16, -2), X(0, -1)], V2.dye(sk.skin), 0.4); for (const l of [[[2, -6], [14, -8], [25, -8]], [[2, 1], [14, 0], [26, 0]], [[2, 7], [12, 7], [23, 7]]]) f.stroke(l.map(q => X(...q)), 1.7, sk.shade, { op: 0.8 }); } }); digit(f, [X(6, 10), X(16, 19), X(27, 22), X(36, 20)], 11, 8, sk.skin, { nail: true }); }
  f.bone('head'); const H = 98, hA = 0.2, v = { tone: 'brown', lid: 0.55, gaunt: 0.1, age: 0.5, brow: 0.014, jaw: 0.03, jowl: 0.6, chin: 0.004, nose: { l: 0.0, b: 0.036, h: -0.006 }, mouth: 'firm', browCol: '#201612', browW: 1.4, look: [0.8, 0.3] };
  neck(f, [332, 274], s.HC, H, hA, v, 54); const hf = face(f, s.HC, H, hA, v), k = 1; stubble(f, hf, '#241812', { n: 260, op: 0.6 });
  // a close felt cap, greased with years of sacks
  cloth(f, hf([[0.29, -0.33], [0.28, -0.48], [0.12, -0.6], [-0.12, -0.64], [-0.34, -0.56], [-0.49, -0.36], [-0.52, -0.12], [-0.46, 0.08], [-0.38, 0.12], [-0.34, -0.02], [-0.24, -0.14], [-0.08, -0.22], [0.12, -0.28]]), V2.dye('#4c4034'), { look: { tex: T(f, 'mottle'), texOp: 0.45, maxShade: 9 } }, h => { h.F(hf([[0.06, -0.62], [-0.1, -0.44], [-0.12, -0.24]]), 8); h.F(hf([[-0.24, -0.6], [-0.34, -0.36], [-0.36, -0.06]]), 9); h.hem(hf([[0.27, -0.36], [0.1, -0.33], [-0.1, -0.27], [-0.27, -0.18], [-0.38, -0.06], [-0.42, 0.06]]), 0.9); });
  f.bone('torso'); cloth(f, V2.band([[290, 270], [302, 284], [324, 292], [348, 286], [360, 272]], [12, 17, 19, 16, 10]), tu, { look: { maxShade: 7, inkHeavy: 2.8 } }, h => h.C([[314, 280], [318, 292], [316, 302]], 2));
  return f;
}
// ------------------------------------------------------------------ the pilgrim: hat, staff and gourd, a cloak the colour of the road
function pilgrim() {
  const f = fig(1903), s = Object.assign({}, S0, { HC: [340, 206], N: [314, 266] }), sk = SK.brown, cl = V2.dye('#5a5142'), tu = V2.dye('#80704f');
  const EN = [298, 384], WN = [372, 352], EF = [378, 376], WF = [386, 446], st0 = [396, 120], st1 = [368, 788];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['staff', WN, 'hand_n'], ['scrip', [258, 440], 'pelvis'], ['cloak', [300, 270], 'torso']] });
  f.bone('cloak'); cloth(f, [[300, 258], [262, 266], [236, 296], [220, 350], [208, 440], [196, 540], [184, 640], [178, 690, 1], [198, 700], [220, 692], [244, 702], [268, 694], [284, 700, 1], [290, 600], [292, 460], [306, 320]], cl, {}, h => { h.lit([[244, 304], [258, 300], [242, 390], [226, 500], [212, 600], [204, 600], [222, 440]], 0.26); h.F([[270, 280], [238, 400], [216, 560], [200, 698]], 16, { open: 1 }); h.F([[284, 300], [262, 440], [250, 580], [244, 700]], 15, { open: 1, op: 0.9 }); h.dark([[276, 330], [300, 320], [296, 700], [268, 700]], 0.4); h.hem([[184, 684], [199, 692], [220, 684], [244, 694], [268, 686], [282, 692]]); h.mud(180, 290, 700, 50, 34); });
  T2.setSleeve(f, s.SF, EF, WF, [44, 42, 36, 36, 26], mix(tu.c, '#120c10', 0.22), ['upperarm_f', 'forearm_f'], split, side, { full: 0.4 }); f.bone('hand_f'); B.fist(f, add(WF, [2, 13]), Math.PI / 2, 20, mix(sk.skin, '#3a201a', 0.12), { shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4 });
  leg(f, '_f', s.HF, s.KF, s.AF, 40, '#4e4436', { wrap: '#a08e6a' }); leg(f, '_n', s.HN, s.KN, s.AN, 42, '#4e4436', { wrap: '#a08e6a' }); feet(f, [['_f', s.AF, 45], ['_n', s.AN, 47]], '#46331f');
  garb(f, s, tu, { hem: 618, flare: 6, mud: 40 }); f.bone('torso'); strap(f, [[250, 432], [278, 441], [306, 444], [334, 441], [359, 432]], 8, '#46301f', true);
  f.bone('scrip'); { const ly = '#6a4a30', d = f.part([[226, 446], [292, 444], [300, 470], [300, 512], [290, 526], [262, 530], [232, 526], [222, 510], [221, 472]], { fill: ly, tex: T(f, 'mottle'), texOp: 0.5, shade: 0.4, maxShade: 12, inkHeavy: 3.6 }); cloth(f, [[222, 442], [294, 440], [300, 462], [292, 488], [262, 500], [232, 490], [220, 466]], V2.dye('#7c5838'), { look: { tex: T(f, 'mottle'), texOp: 0.5, maxShade: 7 } }, h => { h.hem([[226, 468], [236, 484], [262, 493], [288, 482], [294, 462]], 0.9); h.F([[250, 442], [246, 462], [250, 490]], 6, { op: 0.6 }); }); S_.shell(f, [262, 472], 12, 0.05); }
  f.bone('torso'); strap(f, [[352, 278], [330, 330], [292, 392], [252, 444]], 7, '#54391f', true);
  // the staff: shod with iron, a knop to stop the hand, a gourd tied under the crook
  f.bone('staff'); shaft(f, st0, st1, 10, '#94744a'); f.part([lp(st0, st1, 0.965, -6), lp(st0, st1, 0.965, 6), lp(st0, st1, 1, 3), lp(st0, st1, 1, -3)].map(q => [...q, 1]), { fill: '#54524e', shade: 0.4, inkW: 1.3, cast: false }); for (const t of [0.0, 0.09]) f.part(ell(lp(st0, st1, t), 9.5, 7.5, 0.1, 12), { fill: '#8a6a42', light: '#d8b880', shade: 0.42, inkW: 1.5, inkHeavy: 2.6, tex: T(f, 'wood'), texOp: 0.4 });
  { const g = lp(st0, st1, 0.12), X = (x, y) => add(g, [x + 14, y]); strap(f, [add(g, [0, -4]), add(g, [9, 4]), X(0, 14)], 2, '#a08a5c'); cloth(f, [X(-4, 12), X(4, 12), X(6, 22), X(12, 30), X(9, 40), X(17, 52), X(15, 72), X(0, 80), X(-15, 72), X(-17, 52), X(-9, 40), X(-12, 30), X(-6, 22)], V2.dye('#a0803e', { d: '#5e4218', l: '#e2c680' }), { look: { hatch: false, maxShade: 9 } }, h => { h.lit([X(3, 26), X(8, 32), X(5, 38), X(1, 34)], 0.5); h.lit([X(4, 50), X(12, 56), X(10, 68), X(3, 66)], 0.5); }); }
  T2.setSleeve(f, s.SN, EN, WN, [52, 50, 42, 42, 28], tu.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.5 });
  f.bone('hand_n'); B.grip(f, add(WN, [13, -4]), EN, Math.atan2(st0[1] - st1[1], st0[0] - st1[0]), 23, sk.skin, { shadow: sk.shade, tex: T(f, 'mottle'), texOp: 0.4, maxBend: 45, quiet: true });
  // the cloak's cape over the shoulders
  f.bone('torso'); cloth(f, [[330, 262], [300, 258], [268, 268], [244, 294], [236, 330], [246, 344], [266, 332], [290, 340], [314, 328], [340, 334], [362, 320], [378, 322], [376, 294], [360, 272]], cl, {}, h => { h.F([[290, 266], [264, 296], [254, 338]], 11, { open: 1 }); h.F([[306, 270], [296, 304], [290, 336]], 11, { open: 1, op: 0.9 }); h.F([[336, 268], [348, 296], [352, 326]], 11, { open: 1, op: 0.9 }); h.lit([[268, 282], [292, 272], [286, 300], [262, 326], [254, 316]], 0.28); h.hem([[248, 336], [266, 324], [290, 332], [314, 320], [340, 326], [362, 312]], 0.8); });
  f.bone('head'); const H = 96, hA = 0.02, v = { tone: 'brown', lid: 0.6, gaunt: 0.55, age: 0.7, brow: 0.01, chin: 0.006, nose: { l: 0.014, h: 0.014 }, mouth: 'firm', browCol: '#4a3a2c', look: [0.7, 0.3] };
  neck(f, s.N, s.HC, H, hA, v, 36); const hf = face(f, s.HC, H, hA, v), k = H / 98;
  locks(f, hf, [[-0.17, 0.08], [-0.08, 0.24], [0.04, 0.29], [0.16, 0.3], [0.25, 0.34], [0.318, 0.34]], [[-0.2, 0.34], [-0.06, 0.56], [0.08, 0.68], [0.2, 0.7], [0.3, 0.62], [0.37, 0.5]], 26, '#5e4c3a', { k, w: 0.05, jit: 0.3 }); locks(f, hf, [[0.2, 0.21], [0.26, 0.196], [0.33, 0.2]], [[0.13, 0.31], [0.22, 0.276], [0.36, 0.27]], 8, '#5a4836', { k, w: 0.045, jit: 0.2, ground: false });
  locks(f, hf, [[-0.06, -0.3], [-0.22, -0.32], [-0.38, -0.24], [-0.47, -0.1]], [[-0.12, 0.06], [-0.28, 0.22], [-0.42, 0.32], [-0.54, 0.3]], 16, '#54422f', { k, w: 0.055, jit: 0.3 }); Q.ear(f, hf, Object.assign({}, sk, v), k);
  const ft = V2.dye('#4a3e30'), fl = { look: { tex: T(f, 'mottle'), texOp: 0.4, maxShade: 7 } };
  cloth(f, hf([[-0.2, -0.36], [-0.44, -0.36], [-0.68, -0.26], [-0.88, -0.08], [-0.94, 0.06], [-0.84, 0.08], [-0.64, -0.02], [-0.42, -0.12], [-0.2, -0.2], [0.1, -0.26], [0.36, -0.29], [0.3, -0.4]]), V2.dye('#3e3428'), fl, h => h.F(hf([[-0.3, -0.26], [-0.56, -0.18], [-0.84, 0.0]]), 8, { grow: 0 }));
  cloth(f, hf([[-0.42, -0.26], [-0.43, -0.46], [-0.35, -0.65], [-0.18, -0.76], [0.0, -0.78], [0.18, -0.73], [0.29, -0.6], [0.33, -0.44], [0.33, -0.32], [0.1, -0.3], [-0.2, -0.24]]), ft, fl, h => { h.F(hf([[-0.28, -0.66], [-0.32, -0.46], [-0.24, -0.3]]), 9); h.lit(hf([[0.02, -0.7], [0.18, -0.66], [0.25, -0.54], [0.1, -0.56]]), 0.36); });
  cloth(f, hf([[-0.3, -0.24], [-0.14, -0.37], [0.04, -0.48], [0.22, -0.56], [0.4, -0.58], [0.5, -0.52], [0.5, -0.38], [0.4, -0.28], [0.2, -0.24], [-0.04, -0.21]]), ft, fl, h => { h.F(hf([[-0.2, -0.27], [0.08, -0.41], [0.42, -0.5]]), 7, { grow: 0, op: 0.8 }); h.lit(hf([[0.1, -0.46], [0.34, -0.54], [0.44, -0.47], [0.26, -0.41]]), 0.36); }); S_.shell(f, hf([[0.29, -0.4]])[0], 10, -0.2);
  return f;
}
// ------------------------------------------------------------------ the crone: folded nearly double over her stick, a shawl over head and back
function crone() {
  const f = fig(1905), s = Object.assign({}, S0, { HC: [380, 270], N: [340, 308], SN: [294, 326], SF: [356, 326] }), sk = SK.old, gn = V2.dye('#5c4a46'), sh = V2.dye('#75614e', { d: '#46362c', l: '#b8a086' });
  const EN = [306, 424], WN = [380, 436], EF = [388, 392], WF = [362, 420];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['stick', WN, 'hand_n']] });
  T2.setSleeve(f, s.SF, EF, WF, [40, 38, 34, 34, 26], gn.d, ['upperarm_f', 'forearm_f'], split, side, { full: 0.4 }); f.bone('hand_f'); B.fist(f, add(WF, [-8, 10]), 2.2, 16, mix(sk.skin, '#6a4a40', 0.14), { shadow: sk.shade });
  leg(f, '_f', s.HF, s.KF, s.AF, 34, '#4a4038'); leg(f, '_n', s.HN, s.KN, s.AN, 34, '#4a4038'); feet(f, [['_f', s.AF, 40], ['_n', s.AN, 42]], '#3e2f24');
  // the gown: a bent back, all the length behind; the belly and the apron before
  split(f, () => cloth(f, [[338, 300], [306, 300], [272, 318], [248, 350], [236, 392], [234, 432], [230, 480], [222, 560], [212, 650], [204, 724], [206, 744, 1], [226, 752], [250, 744], [276, 753], [302, 745], [328, 753], [354, 744], [374, 748, 1], [376, 690], [374, 610], [370, 540], [366, 480], [364, 440], [368, 396], [366, 340]], gn, {}, h => { for (const [a, b, w] of [[252, 228, 16], [272, 252, 13], [292, 278, 14], [350, 356, 14], [334, 334, 11]]) h.F([[a, 450], [(a + b) / 2, 580], [b, 750]], w, { open: 1, op: 0.95 }); h.lit([[262, 470], [276, 470], [262, 600], [244, 720], [234, 700], [248, 560]], 0.24); h.dark([[352, 340], [384, 360], [380, 470], [350, 470]], 0.4); h.mud(204, 378, 754, 60, 50); h.hem([[212, 738], [227, 744], [250, 736], [276, 745], [302, 737], [328, 745], [354, 736], [370, 740]]); }), [['skirt', side([302, 402], [0, 1])], ['torso', side(s.WB, [0, -1])]]);
  f.bone('skirt'); cloth(f, [[284, 440], [320, 448], [362, 442], [370, 520], [374, 600], [374, 676, 1], [354, 684], [332, 677], [310, 686], [292, 678, 1], [288, 600], [284, 520]], V2.dye('#94886c', { d: '#5e543e', l: '#cfc2a2', dd: '#3a3224' }), { look: { maxShade: 10 } }, h => { h.F([[304, 446], [308, 560], [306, 684]], 12, { open: 1 }); h.F([[332, 448], [338, 560], [336, 680]], 12, { open: 1, op: 0.9 }); h.F([[354, 446], [360, 560], [360, 680]], 10, { open: 1, op: 0.8 }); for (const [x, y, r] of [[318, 560, 7], [326, 572, 4], [346, 610, 5], [310, 620, 4]]) f.flat([[x - r, y], [x - r * 0.3, y - r * 0.7], [x + r, y - r * 0.2], [x + r * 0.6, y + r * 0.6], [x - r * 0.4, y + r * 0.8]], '#5a3a24', { op: 0.4 }); h.mud(286, 376, 684, 40, 24); h.hem([[298, 671], [310, 678], [332, 669], [354, 676], [370, 669]]); }); patchAt(f, [250, 620], 0.1, 30, 30, '#4c4854');
  f.bone('torso'); cord(f, [[236, 430], [266, 442], [300, 447], [336, 446], [366, 436]], 4.8, '#8c7850', {});
  f.bone('stick'); { const a = [396, 404], b = [410, 788]; shaft(f, add(a, [0, 4]), b, 9, '#86683f'); f.part([[372, 402], [384, 392], [400, 390], [412, 398], [412, 412], [402, 418], [390, 412], [378, 414], [370, 410]], { fill: '#7a5e3a', light: '#c8a878', shade: 0.4, inkW: 1.5, inkHeavy: 2.8, tex: T(f, 'wood'), texOp: 0.5 }); f.line([[380, 402], [394, 397], [406, 402]], 1.4, '#d8b888', { op: 0.6 }); }
  T2.setSleeve(f, s.SN, EN, WN, [48, 46, 40, 40, 30], gn.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.5 });
  f.bone('hand_n'); { const X = (x, y) => add([380, 412], [x, y]); f.part(limb(add(WN, [-2, 0]), X(6, 4), 18, 18, { steps: 4 }), { fill: sk.skin, shadow: sk.shade, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false }); for (const [y, l] of [[-9, 0.95], [-3, 1], [3, 0.96], [8, 0.8]]) digit(f, [X(13, y), X(13 + 11 * l, y - 1), X(13 + 18 * l, y + 5), X(13 + 16 * l, y + 11)], 8.6, 6.6, sk.skin, {}); plate(f, [X(-6, -6), X(4, -14), X(15, -13), X(20, -4), X(18, 7), X(8, 12), X(-4, 10)], sk.skin, 0, 6, { shadow: sk.shade, inside: () => { for (const l of [[[0, 0], [10, -7], [17, -8]], [[0, 4], [10, -1], [19, -1]], [[2, 8], [10, 5], [17, 5]]]) f.stroke(l.map(q => X(...q)), 1.5, sk.shade, { op: 0.8 }); f.line([X(2, 2), X(8, -3), X(13, 1)], 1.1, '#6a6a86', { op: 0.6 }); } }); }
  f.bone('head'); const H = 92, hA = 0.34, v = { tone: 'old', lid: 0.68, gaunt: 0.9, age: 1, brow: 0.0, chin: 0.04, chinL: -0.03, jaw: -0.01, nose: { l: 0.02, d: 0.03, h: 0.006 }, mouth: 'press', browCol: '#9a9488', browW: 0.8, ear: false, look: [0.8, -0.2] }, hf = E.frame(s.HC, hA, H), k = H / 98;
  neck(f, s.N, s.HC, H, hA, v, 32); f.part(hf([[0.06, -0.6], [0.28, -0.54], [0.4, -0.34], [0.38, -0.12], [0.26, -0.24], [0.06, -0.4]]), { fill: sh.d, shade: 0.4, inkW: 1.5, inkHeavy: 2.4 }); face(f, s.HC, H, hA, v);
  locks(f, hf, [[0.2, -0.46], [0.08, -0.48], [-0.06, -0.42]], [[0.18, -0.3], [0.08, -0.22], [-0.06, 0.02]], 9, '#b6b0a2', { k, w: 0.05, curl: 0.2, jit: 0.3 });
  // the shawl: over the head, down over the hump to the elbows, crossed on the breast, its fringe
  { const pts = [...hf([[0.22, -0.5], [0.08, -0.63], [-0.14, -0.69], [-0.4, -0.62]]), [316, 256], [280, 290], [250, 336], [236, 388], [238, 420, 1], [262, 412], [286, 420], [306, 404], [330, 408], [352, 392], [372, 384], [384, 366, 1], ...hf([[0.24, 0.72], [0.1, 0.6], [-0.03, 0.42], [-0.1, 0.18], [-0.12, -0.08], [-0.06, -0.3], [0.08, -0.43]])];
    for (const p of [[240, 418], [251, 415], [262, 411], [274, 415], [286, 419], [296, 411], [306, 403], [318, 405], [330, 407], [341, 399], [352, 391], [363, 387], [374, 381]]) { f.line([p, add(p, [-1, 7]), add(p, [-3 + f.r() * 4, 16 + f.r() * 4])], 3, INK); f.line([p, add(p, [-1, 7]), add(p, [-3 + f.r() * 4, 15 + f.r() * 4])], 1.5, sh.l); }
    cloth(f, pts, sh, { look: { maxShade: 16, inkHeavy: 4 } }, h => { h.lit([[296, 288], [330, 262], [346, 262], [320, 300], [290, 350], [270, 380], [262, 366], [276, 320]], 0.3); h.F([[366, 226], [330, 258], [290, 310], [258, 410]], 14, { open: 1 }); h.F([[352, 262], [326, 300], [306, 350], [290, 414]], 13, { open: 1 }); h.F([[356, 296], [346, 330], [340, 360], [332, 404]], 11, { open: 1, op: 0.9 }); h.F([[390, 350], [360, 360], [330, 350]], 9, { grow: 0, op: 0.8 }); for (const y of [0, 9]) f.line([[242 + y * 0.4, 400 - y], [262, 398 - y], [286, 406 - y], [306, 390 - y], [330, 394 - y], [352, 378 - y], [374, 368 - y]], 2, y ? '#7e3e2c' : '#8a7a62', { op: 0.75 }); });
    f.stroke(hf([[0.23, -0.51], [0.09, -0.44], [-0.05, -0.31], [-0.11, -0.08], [-0.09, 0.18], [-0.02, 0.42], [0.11, 0.6], [0.24, 0.72]]), 3.4, INK); }
  return f;
}
// ------------------------------------------------------------------ the beggar: rags tied on with string, one eye bound, one foot in sacking, the bowl held out
function beggar() {
  const f = fig(1906), s = Object.assign({}, S0, { HC: [346, 218], N: [316, 270], SN: [280, 300], SF: [348, 296] }), sk = SK.pale, rg = V2.dye('#6c5e48'), rd = V2.dye('#54493a');
  const EN = [312, 394], WN = [396, 384], EF = [366, 376], WF = [342, 418];
  skeleton(f, s, { EN, WN, EF, WF, extra: [['bowl', WN, 'hand_n']] });
  T2.setSleeve(f, s.SF, EF, WF, [38, 36, 32, 32, 26], rd.c, ['upperarm_f', 'forearm_f'], split, side, { full: 0.4 }); f.bone('hand_f'); B.fist(f, add(WF, [-10, 10]), 2.3, 17, mix(sk.skin, '#4a3028', 0.2), { shadow: sk.shade });
  leg(f, '_f', s.HF, s.KF, s.AF, 32, mix(sk.skin, '#4a3428', 0.24), { bare: true }); leg(f, '_n', s.HN, s.KN, s.AN, 34, mix(sk.skin, '#4a3428', 0.12), { bare: true });
  f.bone('foot_f'); B.bareFoot(f, s.AF, 1, 46, mix(sk.skin, '#4a3428', 0.34), { shadow: sk.shade, tex: T(f, 'mottle') });
  f.bone('foot_n'); cloth(f, [[244, 744], [282, 742], [288, 758], [306, 768], [322, 780], [322, 790, 1], [240, 790, 1], [236, 772]], V2.dye('#8a7a5c'), { look: { maxShade: 8 } }, h => { for (const l of [[[240, 758], [262, 766], [286, 756]], [[238, 776], [268, 778], [300, 766]], [[254, 744], [262, 768], [258, 790]], [[290, 762], [286, 778], [292, 790]]]) h.F(l, 6, { grow: 0 }); f.line([[238, 762], [264, 772], [296, 764]], 3, INK); f.line([[238, 762], [264, 772], [296, 764]], 1.5, '#b8a070'); h.mud(236, 324, 790, 22, 24); });
  // the sacking climbs the shin, bound on with string that bites
  f.bone('shin_n'); { const L = (t, k) => add(lerp(s.KN, s.AN, t), [k * 13, 0]); cloth(f, [L(0.58, -1.1), L(0.6, 0), L(0.57, 1.0), L(0.72, 1.15), L(0.9, 1.2), L(1.0, 1.5), L(1.02, -1.4), L(0.88, -1.2), L(0.72, -1.25)], V2.dye('#8a7a5c'), { look: { maxShade: 7 } }, h => { h.F([L(0.62, -1), L(0.7, 0), L(0.66, 1.1)], 6, { grow: 0 }); h.F([L(0.8, 1.2), L(0.86, 0), L(0.82, -1.2)], 6, { grow: 0 }); }); for (const t of [0.67, 0.79, 0.92]) { const p = [L(t, -1.25), L(t + 0.035, 0), L(t - 0.01, 1.2)]; f.line(p, 3.4, INK); f.line(p, 1.7, '#c0a878'); } }
  garb(f, s, rg, { hem: 640, flare: -2, b: -4, rag: true, mud: 90 });
  f.bone('torso'); for (const [x, y] of [[272, 330], [300, 372]]) { f.flat([[x, y], [x + 8, y - 4], [x + 14, y + 6], [x + 10, y + 20], [x + 4, y + 12]], '#2a1c16'); f.stroke([[x, y], [x + 4, y + 12], [x + 10, y + 20]], 2, INK); } f.line([[252, 432], [280, 441], [306, 444], [334, 441], [356, 433]], 7, INK); f.line([[252, 432], [280, 441], [306, 444], [334, 441], [356, 433]], 4, '#a8946a'); f.stroke([[300, 444], [296, 470], [302, 496]], 4, '#a8946a'); f.bone('skirt'); patchAt(f, [272, 548], 0.12, 38, 40, '#4c4a54'); patchAt(f, [342, 516], -0.1, 28, 30, '#7e5c40');
  T2.setSleeve(f, s.SN, EN, [382, 386], [46, 44, 38, 38, 32], rg.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.6 });
  f.bone('hand_n'); f.part(limb([374, 388], [402, 386], 19, 18, { steps: 4 }), { fill: mix(sk.skin, '#4a3428', 0.12), shadow: sk.shade, shade: 0.4, inkW: 1.4, inkHeavy: 2.6, cast: false });
  f.bone('bowl'); { const c = [434, 374], d = f.part([[402, 362], [408, 380], [420, 393], [436, 397], [452, 391], [464, 378], [468, 360]], { fill: '#6e4e30', tex: T(f, 'wood'), texOp: 0.5, shade: 0.42, maxShade: 9, inkHeavy: 3.2 }); f.part([[402, 362], [418, 355], [436, 353], [454, 354], [468, 360], [454, 367], [436, 369], [416, 367]], { fill: '#8a6844', shade: 0.2, inkW: 1.5, cast: false, hatch: false }); f.flat([[408, 361.5], [422, 357], [436, 356], [452, 357], [462, 360], [450, 364], [436, 365.4], [418, 364.6]], '#24160e'); for (const [x, y] of [[430, 362], [440, 360.6]]) f.part(ell([x, y], 4.4, 1.9, 0, 9), { fill: '#8a7a50', light: '#d0b878', shade: 0.3, inkW: 1, cast: false, hatch: false }); f.line([[452, 370], [448, 380], [452, 390]], 1.4, INK, { op: 0.7 }); }
  f.bone('hand_n'); { const X = (x, y) => add([404, 388], [x, y]), c = mix(sk.skin, '#4a3428', 0.12); for (const [y, l] of [[6, 1], [3, 1.06], [0, 0.98]]) digit(f, [X(12, y + 2), X(24, y + 6), X(24 + 12 * l, y + 2), X(24 + 21 * l, y - 6)], 9, 6.8, c, {}); plate(f, [X(-6, -9), X(6, -9), X(16, -3), X(22, 6), X(16, 12), X(4, 11), X(-6, 8)], c, 0, 6, { shadow: sk.shade }); digit(f, [X(3, -7), X(7, -17), X(12, -26), X(18, -31)], 10.4, 7.4, c, { nail: true }); }
  // a horse blanket round his shoulders, pinned with a thorn, more hole than wool along its foot
  f.bone('torso'); { const bl = V2.dye('#6a4e42'), pts = [[334, 270], [304, 266], [272, 276], [244, 302], [226, 344], [218, 392], [214, 440], [212, 480, 1], [224, 472], [230, 492, 1], [242, 470], [252, 486, 1], [260, 452], [270, 462, 1], [276, 420], [286, 384], [304, 356], [326, 344], [340, 352, 1], [352, 332], [366, 340, 1], [372, 312], [366, 288], [352, 274]];
    cloth(f, pts, bl, { look: { maxShade: 14, inkHeavy: 3.8 } }, h => { h.lit([[270, 286], [292, 278], [276, 320], [252, 370], [240, 420], [232, 420], [240, 350]], 0.3); h.F([[300, 272], [262, 320], [238, 400], [226, 480]], 14, { open: 1 }); h.F([[316, 274], [288, 320], [264, 380], [252, 470]], 13, { open: 1, op: 0.9 }); h.F([[330, 280], [320, 310], [308, 350]], 10, { open: 1, op: 0.9 }); h.F([[346, 282], [354, 306], [352, 336]], 9, { open: 1, op: 0.8 }); for (const y of [0, 10]) f.line([[222, 440 - y], [240, 436 - y], [258, 420 - y], [276, 384 - y], [298, 344 - y], [330, 330 - y], [366, 316 - y]], 2.2, y ? '#8a7a62' : '#3c3a48', { op: 0.75 }); f.flat([[250, 404], [258, 398], [262, 410], [256, 424], [249, 418]], '#2a1c18', { op: 0.9 }); });
    for (const [x, y] of [[212, 480], [230, 491], [252, 485], [270, 461], [340, 352], [366, 340]]) for (let i = -1; i < 2; i++) f.line([[x + i * 2, y - 2], [x + i * 4, y + 7 + f.r() * 5]], 1.3, bl.l, { op: 0.8 });
    f.line([[326, 300], [346, 294]], 4, INK); f.line([[326, 300], [346, 294]], 2, '#b8a47c'); }
  f.bone('head'); const H = 96, hA = 0.12, v = { tone: 'pale', lid: 0.98, gaunt: 1, age: 0.85, brow: 0.004, nose: { l: 0.01, h: 0.01, d: 0.01 }, mouth: 'slack', browCol: '#4a3c30', ear: false, noEye: true }, k = H / 98;
  neck(f, s.N, s.HC, H, hA, v, 32); const hf = face(f, s.HC, H, hA, v); stubble(f, hf, '#4a3c30', { k, n: 220, op: 0.55 });
  locks(f, hf, [[-0.12, 0.18], [0.0, 0.3], [0.12, 0.33], [0.24, 0.36], [0.31, 0.36]], [[-0.1, 0.4], [0.02, 0.56], [0.14, 0.66], [0.26, 0.64], [0.35, 0.54]], 17, '#5e4e3e', { k, w: 0.045, jit: 0.6, ground: false });
  // bald on top; the rest hangs in strings to his collar
  f.stroke(hf([[-0.2, -0.5], [-0.02, -0.52], [0.12, -0.48]]), 5, sk.light, { op: 0.4 });
  locks(f, hf, [[-0.04, -0.34], [-0.12, -0.4], [-0.24, -0.38], [-0.38, -0.3], [-0.46, -0.16]], [[-0.04, 0.2], [-0.14, 0.42], [-0.28, 0.56], [-0.42, 0.6], [-0.56, 0.48]], 22, '#54453a', { k, w: 0.05, jit: 0.5, curl: 0.12, cross: 0.12 });
  { const ln = '#b4a684', b1 = hf([[0.325, -0.14], [0.31, -0.03], [0.2, 0.02], [0.02, -0.02], [-0.2, -0.1], [-0.44, -0.2], [-0.45, -0.32], [-0.2, -0.24], [0.02, -0.16], [0.2, -0.16]]), d = f.part(b1, { fill: ln, shadow: '#7a6c4e', light: '#e6dabc', shade: 0.36, maxShade: 6, inkW: 1.5, inkHeavy: 2.8, tex: T(f, 'weave'), texOp: 0.5, hatch: false }); clipDraw(f, d, () => { for (const l of [[[0.3, -0.1], [0.06, -0.1], [-0.3, -0.22]], [[0.26, -0.03], [0.04, -0.06], [-0.2, -0.14]]]) f.stroke(hf(l), 2, '#7a6c4e', { op: 0.8 }); f.flat(hf([[0.08, -0.12], [0.18, -0.1], [0.16, -0.02], [0.06, -0.04]]), '#6e3a28', { op: 0.5 }); }); for (const e of [[-0.62, -0.06], [-0.58, 0.06]]) f.stroke(hf([[-0.44, -0.26], [-0.54, -0.2], e]), 5, '#a0926e'); }
  return f;
}
// ------------------------------------------------------------------ the sister at the stone: a heap of violet-black wool, a white-edged veil, beads
function kneeler() {
  const f = fig(1907), s = { pel: [300, 592], WB: [302, 572], N: [324, 412], HC: [354, 358], SN: [284, 440], SF: [352, 434], HF: [322, 602], HN: [280, 604], KF: [392, 744], KN: [372, 752], AF: [196, 764], AN: [168, 768] }, sk = SK.pale, gn = V2.dye('#4b4452', { l: '#8e849a' }), vl = V2.dye('#38333e', { d: '#1e1a22', l: '#837a8c', dd: '#110e14' }), ln = V2.dye('#b8ae98', { d: '#7a705c', l: '#e8dfc8' });
  const EN = [310, 536], WN = [382, 492], EF = [386, 524], WF = [394, 488];
  skeleton(f, s, { EN, WN, EF, WF });
  T2.setSleeve(f, s.SF, EF, WF, [42, 42, 40, 42, 40], gn.d, ['upperarm_f', 'forearm_f'], split, side, { full: 0.5 });
  for (const [sfx, Hp, Kn, A] of [['_f', s.HF, s.KF, s.AF], ['_n', s.HN, s.KN, s.AN]]) { f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 40, 34, { steps: 6 }), { fill: gn.d }); f.bone('shin' + sfx); f.part(limb(Kn, add(A, [20, 0]), 30, 24, { steps: 6 }), { fill: gn.dd }); f.bone('foot' + sfx); const c = sfx === '_f' ? '#2c2018' : '#3c2c20', X = (x, y) => add(A, [x, y]), d = f.part([X(12, -14), X(-10, -18), X(-28, -14), X(-36, 0), X(-32, 14), X(-24, 21), X(-12, 14), X(0, 6), X(14, 6)], { fill: c, shade: 0.4, tex: T(f, 'mottle'), texOp: 0.4, inkHeavy: 3 }); clipDraw(f, d, () => { f.stroke([X(-30, -10), X(-33, 4), X(-27, 18)], 5, mix(c, '#f0d8b0', 0.4), { op: 0.5 }); f.line([X(-24, -14), X(-26, 0), X(-20, 16)], 1.2, INK, { op: 0.7 }); }); }
  // the gown: narrow back, the thighs' long slope to the knees, the rest spread behind over her heels
  split(f, () => cloth(f, [[316, 406], [284, 416], [258, 442], [248, 484], [250, 530], [250, 568], [234, 600], [224, 638], [226, 676], [216, 706], [194, 726], [170, 742], [160, 762], [170, 778, 1], [204, 790], [250, 788], [300, 796], [350, 790], [396, 794], [420, 786, 1], [420, 756], [408, 718], [388, 676], [370, 630], [358, 590], [354, 566], [362, 520], [366, 470], [356, 430], [338, 408]], gn, { look: { maxShade: 22, inkHeavy: 4 } }, h => { h.lit([[330, 620], [352, 620], [384, 690], [404, 742], [400, 772], [370, 740], [344, 690]], 0.36); h.F([[262, 574], [244, 630], [240, 690], [206, 756]], 15, { open: 1 }); h.F([[284, 580], [268, 660], [262, 720], [240, 788]], 15, { open: 1, op: 0.9 }); h.F([[232, 650], [262, 690], [320, 704]], 13, { grow: 0, op: 0.7 }); h.F([[190, 740], [236, 744], [280, 736]], 10, { grow: 0, op: 0.7 }); h.F([[312, 584], [314, 670], [300, 740], [296, 794]], 17, { open: 1 }); h.F([[340, 590], [356, 680], [360, 750], [356, 792]], 14, { open: 1, op: 0.9 }); h.F([[262, 470], [268, 520], [266, 562]], 12, { op: 0.8 }); h.F([[340, 450], [336, 510], [326, 560]], 12, { op: 0.8 }); h.F([[200, 780], [260, 772], [320, 782]], 9, { grow: 0, op: 0.7 }); h.mud(160, 424, 796, 40, 60); h.hem([[172, 770], [206, 782], [250, 780], [300, 788], [350, 782], [396, 786]]); }), [['skirt', side([302, 542], [0, 1])], ['torso', side(s.WB, [0, -1])]]);
  f.bone('torso'); cord(f, [[250, 566], [276, 576], [304, 579], [332, 576], [356, 566]], 5, '#8c7c58', { knot: [300, 578], bone: 'torso', tails: [[-2, -6, 60], [4, 2, 76]] });
  T2.setSleeve(f, s.SN, EN, WN, [52, 52, 48, 50, 48], gn.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.7 });
  // hands palm to palm, the beads over them
  f.bone('hand_n'); { const X = (x, y) => add([398, 484], rot([x, y], -1.12)), c = sk.skin; f.part([[378, 480], [396, 474], [404, 492], [392, 506], [380, 504]], { fill: gn.dd, shade: 0.3, inkW: 1.4, cast: false }); for (const [y, l] of [[-7, 1], [-2, 1.05]]) digit(f, [X(14, y - 4), X(28, y - 6), X(41 * l, y - 5), X(52 * l, y - 3)], 7.6, 5.6, mix(c, '#6a463c', 0.2), {}); for (const [y, l, w] of [[9, 0.86, 7.6], [4.4, 0.98, 8.2], [-0.4, 1.02, 8.4], [-5, 0.96, 8]]) digit(f, [X(18, y), X(31 * l, y - 0.6), X(43 * l, y - 0.6), X(53 * l, y)], w, w * 0.72, c, { nail: true }); plate(f, [X(-10, -9), X(4, -11), X(16, -10), X(22, -5), X(23, 5), X(17, 12), X(4, 12), X(-10, 10)], c, 0, 7, { shadow: sk.shade, inside: () => { for (const l of [[[0, -4], [12, -5], [20, -5]], [[0, 1], [12, 0], [21, 0]], [[0, 6], [10, 6], [19, 6]]]) f.stroke(l.map(q => X(...q)), 1.4, sk.shade, { op: 0.75 }); } }); digit(f, [X(4, -9), X(14, -14), X(24, -15), X(33, -13)], 8.6, 6.4, c, {});
    const bd = [X(24, 10), [418, 482], [420, 506], [414, 530], [408, 552]]; f.line(bd, 1.4, '#2a1c14'); for (let i = 0; i < 11; i++) { const q = Q.at(Q.spline(bd), 0.06 + i * 0.09); f.part(ell(q, i % 5 === 4 ? 4 : 3, i % 5 === 4 ? 4 : 3, 0, 9), { fill: '#5a3a26', light: '#c09468', shade: 0.4, inkW: 1.1, cast: false, hatch: false }); } f.part([[406, 554], [410, 554], [410, 560], [415, 560], [415, 564], [410, 564], [410, 578], [406, 578], [406, 564], [401, 564], [401, 560], [406, 560]].map(q => [...q, 1]), { fill: '#7a7468', shade: 0.35, inkW: 1.1, cast: false, hatch: false }); }
  f.bone('head'); const H = 92, hA = 0.36, v = { tone: 'pale', lid: 1, gaunt: 0.35, age: 0.45, brow: -0.006, chin: -0.008, jaw: -0.008, nose: { l: -0.006 }, mouth: 'press', browCol: '#5a4a3c', browW: 0.7, ear: false }, hf = E.frame(s.HC, hA, H), k = H / 98;
  neck(f, s.N, s.HC, H, hA, v, 32); face(f, s.HC, H, hA, v);
  // wimple: linen over brow, cheek and throat; the veil over it to the shoulders
  cloth(f, [...hf([[0.27, -0.36], [0.2, -0.47], [0.0, -0.54], [-0.24, -0.5], [-0.4, -0.3], [-0.44, 0.0], [-0.4, 0.3], [-0.34, 0.6], [-0.2, 0.84], [0.06, 0.92], [0.24, 0.84], [0.28, 0.66], [0.2, 0.53], [0.08, 0.5], [-0.04, 0.38], [-0.1, 0.16], [-0.11, -0.06], [-0.06, -0.22], [0.1, -0.32]])], ln, { look: { maxShade: 7 } }, h => { h.F(hf([[-0.06, -0.16], [-0.16, 0.08], [-0.12, 0.4], [0.04, 0.6]]), 7); h.F(hf([[-0.1, 0.44], [0.0, 0.66], [0.2, 0.7]]), 8, { grow: 0 }); h.F(hf([[-0.2, 0.56], [-0.06, 0.78], [0.18, 0.82]]), 7, { grow: 0, op: 0.8 }); h.C(hf([[0.22, -0.42], [0.04, -0.4], [-0.08, -0.26]]), 1.8); });
  cloth(f, [...hf([[0.12, -0.52], [0.0, -0.61], [-0.2, -0.62], [-0.42, -0.5], [-0.56, -0.26], [-0.6, 0.04]]), [286, 396], [264, 426], [246, 464], [236, 506], [234, 536, 1], [254, 530], [274, 538], [290, 520], [302, 490], [314, 462], ...hf([[-0.24, 0.62], [-0.28, 0.3], [-0.29, 0.02], [-0.22, -0.2], [-0.08, -0.38]])], vl, { look: { maxShade: 12 } }, h => { h.lit([...hf([[-0.1, -0.54], [-0.26, -0.5], [-0.38, -0.3], [-0.42, 0.0], [-0.34, 0.0], [-0.26, -0.26]])], 0.36); h.F(hf([[0.02, -0.56], [-0.26, -0.4], [-0.44, -0.04], [-0.5, 0.36]]), 9); h.F([[306, 390], [280, 440], [256, 530]], 13, { open: 1 }); h.F([[312, 420], [296, 470], [278, 532]], 11, { open: 1, op: 0.9 }); h.hem([[240, 528], [255, 522], [273, 529], [284, 514], [295, 486]], 0.9); });
  return f;
}
const def = (key, name, build) => ({ key, name, tier: 'human', w: W, h: H_, flip: true, build });
module.exports = { heroes: [def('novice', 'A novice with the yoke', novice), def('sweeper', 'A lay brother sweeping', sweeper), def('porter', 'A porter with a sack', porter), def('pilgrim', 'A pilgrim from the road', pilgrim), def('crone', 'An old woman at the well', crone), def('beggar', 'A beggar inside the gate', beggar), def('kneeler', 'A sister at prayer', kneeler)] };
