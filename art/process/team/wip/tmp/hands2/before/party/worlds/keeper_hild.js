// MOTHER HILD, THE SMITH (abbey keeper), drawn again 2026-12-22 to art/process/GRADING.md. Both of her pictures are this one
// body: the yard (lit by her forge door, the moon behind) and the smithy (mirrored, the bar laid to the anvil).
// Bible (01_company.md): fifties, short and very broad, 0.9; habit skirts kilted up through the belt over leather breeches,
// sleeves cut off, a scorched leather apron to the shins, iron-shod clogs; tongs and hammer; cropped grey hair standing in
// a static halo; a smoked plate pushed up on her brow; a chisel behind the ear; Storm Foundry burns, branched, up both arms.
// 3D: she faces screen-right with her breast turned to us, so we see her right side. Right (near) hand: the sledge's haft,
// its weight lying on the near shoulder, the head behind it. Left (far) arm reaches past her front with the tongs. Weight on
// both feet, far foot a little ahead. The scapular is tucked behind the apron's bib. Layers, back to front: hammer head, far
// arm and tongs, legs, back scapular, kilted skirt, trunk, apron, belt and tools, neck, head, near arm, haft, near fist.
// Bones and parents are those of the first drawing (dirAC2.js smith), so scripts/live_keeper.gd moves her unchanged.
'use strict';
const Q = require('./kit_keep2');
const { KK, V2, T2, K, E, B, INK, split, side, T, folds, on, plane, face, neck, fistFrame, fistBack, fistPalm, rope, belt, ropeEnd, ropeKnot, hide, wool, breath } = Q;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, Fig } = E;
const { clipTo } = T2;
const HAB = V2.dye('#75695a'), HABD = V2.dye('#5e5446'), SCAP = V2.dye('#2c2826', { l: '#5a544e' }), APR = '#5c3a22', BRE = '#4a3626', IRON = '#4a4c50';
const SK = { skin: '#bd8a69', shade: '#744a3c', light: '#edc9a2', warm: '#b05a40', cool: '#4e3f4c', lip: '#8a4c3e' };

// the burns of the Storm Foundry: lightning's own branching, healed pale and shining, running up the arm from the wrist
function fern(f, g, h, t0, t1, seed, k = 1) {
  const r = E.rng(seed), st = Math.sign(t1 - t0), runs = [], L = Math.abs(t1 - t0);
  const go = (t, u, a, len, w) => { const p = [[t, u]]; const n = Math.max(2, Math.round(len / L * 9)); for (let i = 0; i < n; i++) { t += st * len / n * Math.cos(a); u += Math.sin(a) * len / n * 3.2 + (r() - 0.5) * 0.1; if (Math.abs(u) > 0.96) break; p.push([t, u]); if (w > 1.05 && i && i < n - 1) { const sd = i % 2 ? 1 : -1; go(t, u, a + sd * (0.62 + r() * 0.3), len * (0.42 - 0.03 * i), w * 0.62); } } runs.push([p, w]); };
  go(t0, 0.1, (r() - 0.5) * 0.2, L, 2.1 * k);
  for (const [p, w] of runs) f.line(p.map(([t, u]) => g(t, u * h)), w + 1.5, '#7a3e34', { op: 0.55 });
  for (const [p, w] of runs) f.line(p.map(([t, u]) => g(t, u * h)), w, '#f0cdb8', { op: 0.95 });
}
// a sleeve hacked off above the elbow: gathers at the armhole seam, its raw end hanging in threads
function cutSleeve(f, S0, E0, w0, w1, t1, col, light) {
  const h0 = w0 / 2, h1 = w1 / 2, p = (t, x) => lp(S0, E0, t, x), rag = [], n = 9;
  for (let i = 1; i < n; i++) rag.push([...p(t1 + (i % 2 ? 0.05 : -0.035) * (0.5 + f.r()), h1 * (1 - 2 * i / n)), 1]);
  const cap = []; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; cap.push(add(S0, add(mul(sub(p(0, 1), p(0, 0)), -Math.cos(a) * h0), mul(norm(sub(S0, E0)), Math.sin(a) * h0 * 0.74)))); }
  const L1 = [p(0.02, h0), p(0.2, h1 * 1.04), p(0.4, h1 * 1.0), p(t1, h1)], R1 = [p(t1, -h1), p(0.4, -h1 * 1.0), p(0.2, -h1 * 1.06), p(0.02, -h0)], poly = [...L1, ...rag, ...R1, ...cap];
  const d = f.part(poly, wool(f, col, { inkW: 0, inkHeavy: 0, shade: 0.3, maxShade: 14 }));
  clipTo(f, d, () => {
    plane(f, [p(-0.2, h0 * -0.2 * light), p(-0.02, h0 * 0.6 * light), p(0.24, h1 * 0.62 * light), p(0.42, h1 * 0.4 * light), p(0.2, h1 * 0.02), p(0, -h0 * 0.1 * light)], col.l, 0.32);
    folds(f, col, [[[p(-0.2, h0 * 0.5), p(0.02, h0 * 0.44), p(0.3, h1 * 0.34)], 8, { op: 0.8 }], [[p(-0.26, 0), p(0.0, -h0 * 0.06), p(0.34, -h1 * 0.1)], 9, { op: 0.8 }], [[p(-0.16, -h0 * 0.6), p(0.06, -h0 * 0.52), p(0.36, -h1 * 0.5)], 8, { op: 0.8 }], [[p(0.5, h1 * 0.9), p(0.42, h1 * 0.2), p(0.46, -h1 * 0.6)], 8, { op: 0.7, grow: 0 }]]);
  });
  f.line(L1, light > 0 ? 1.8 : 3.4, INK); f.line(R1, light > 0 ? 3.4 : 1.8, INK); f.line([L1[3], ...rag, R1[0]], 2.4, INK);
  const sm = [p(0.02, h0), ...cap, p(0.02, -h0)]; if (light < 0) { f.line([R1[3], ...cap, L1[0]], 2.4, INK); f.line(cap.map(q => add(q, [1, 5])), 1, mix(col.c, '#e8d8b8', 0.5), { dash: '3 3', op: 0.7 }); }
  for (let i = 0; i < 7; i++) { const a = p(t1 + 0.01, h1 * (0.85 - i * 0.28)); f.line([a, add(a, [(f.r() - 0.5) * 6, 5 + f.r() * 6]), add(a, [(f.r() - 0.5) * 9, 9 + f.r() * 9])], 1.1, i % 2 ? col.l : col.c, { op: 0.95 }); }
}
// an iron-shod clog: a leather upper nailed to a thick wooden sole that turns up at the toe, iron on its rim
function clog(f, A, sfx, x) {
  const gy = f.o.groundY, X = (u, y, c) => c ? [A[0] + u * 0.84, gy - y * 0.86, 1] : [A[0] + u * 0.84, gy - y * 0.86];
  split(f, () => {
    f.part([X(-31, 0, 1), X(-34, 11), X(-33, 19), X(0, 21), X(34, 19), X(62, 25), X(77, 33), X(80, 27), X(72, 10), X(60, 0, 1), X(20, 0, 1), X(16, 7), X(6, 7), X(2, 0, 1)], hide(f, '#6a4c30', { tex: T(f, 'wood'), texOp: 0.45, maxShade: 8, inkHeavy: 3 }));
    const up = [X(-17, 58), X(-24, 40), X(-34, 27), X(-33, 18), X(0, 20), X(36, 18), X(62, 24), X(72, 34), X(62, 43), X(42, 49), X(26, 58), X(19, 70), X(-2, 73)];
    on(f, up, hide(f, x.col, { maxShade: 10, inkHeavy: 3.2 }), () => {
      const c = V2.dye(x.col); folds(f, c, [[[X(24, 56), X(16, 44), X(22, 32)], 6, { grow: 0 }], [[X(36, 48), X(29, 38), X(34, 27)], 6, { grow: 0 }], [[X(-14, 52), X(-4, 42), X(-12, 30)], 7, { grow: 0 }]]);
      plane(f, [X(34, 45), X(50, 41), X(64, 35), X(60, 30), X(42, 35)], c.l, 0.45); for (let i = 0; i < 9; i++) f.flat(ell(X(-28 + f.r() * 88, 20 + f.r() * 9), 2 + f.r() * 3, 1.4 + f.r(), 0, 6), '#8a7558', { op: 0.5 });
    });
    f.line([X(-33, 19), X(0, 21), X(35, 19), X(61, 25), X(74, 33)], 4.4, INK); f.line([X(-33, 19), X(0, 21), X(35, 19), X(61, 25), X(73, 32.4)], 2.2, '#77787a');   // the iron band that clamps the leather, nailed
    for (const [u, y] of [[-26, 19.4], [-6, 20.6], [14, 20.4], [34, 19], [52, 22.4], [66, 28.4]]) f.rivet(X(u, y), 1.7, '#9a9a96');
    f.line([X(-30, 1.8), X(1, 1.8)], 3.6, '#5c5d60', { straight: true }); f.line([X(21, 1.8), X(58, 1.8), X(71, 10)], 3.6, '#5c5d60');   // the shoe iron underneath
    f.line([X(24, 3.4), X(56, 3.4)], 1, '#a8a8a4', { op: 0.8, straight: true });
  }, [['shin' + sfx, side(A, [-0.45, -0.89], 22)], ['foot' + sfx, side(A, [0.45, 0.89], 22)]]);
}
// a leg: leather breeches buttoned below the knee, wool hose bound with a strap, one outline over the knee
function leg(f, sfx, H, Kn, A, c1, c2, wear) {
  f.bone('shin' + sfx);
  const q = (t, u) => lp(Kn, A, t, u), sh = [q(-0.08, 24), q(0.12, 26), q(0.32, 29), q(0.55, 24), q(0.8, 17), q(1.02, 16), q(1.02, -16), q(0.8, -17), q(0.5, -20), q(0.2, -22), q(-0.08, -23)], c = V2.dye(c2);
  on(f, sh, wool(f, c, { maxShade: 10 }), () => { folds(f, c, [[[q(0.24, -20), q(0.3, 0), q(0.24, 24)], 7, { grow: 0 }], [[q(0.48, 22), q(0.56, 2), q(0.5, -18)], 7, { grow: 0 }], [[q(0.72, -16), q(0.8, 2), q(0.74, 18)], 6, { grow: 0 }]]); plane(f, [q(0.1, -4), q(0.36, -4), q(0.62, -4), q(0.6, -12), q(0.34, -15), q(0.1, -14)], c.l, 0.3); });
  split(f, () => {
    const u = (t, x) => lp(H, Kn, t, x), th = [u(-0.05, 33), u(0.3, 34), u(0.6, 30), u(0.86, 26), u(1.0, 26), u(1.18, 27), u(1.24, 22), u(1.25, 0), u(1.24, -22), u(1.16, -26), u(1.0, -28), u(0.86, -26), u(0.6, -29), u(0.3, -33), u(-0.05, -33)], b = V2.dye(c1);
    on(f, th, hide(f, c1, { maxShade: 14 }), () => {
      plane(f, [u(0.1, -10), u(0.5, -9), u(0.84, -6), u(0.84, -20), u(0.5, -24), u(0.1, -26)], b.l, 0.26); plane(f, [u(0.92, -4), u(1.06, -2), u(1.1, -14), u(1.02, -22), u(0.92, -18)], b.l, 0.4);
      folds(f, b, [[[u(0.5, 32), u(0.66, 8), u(0.78, -20)], 8, { grow: 0 }], [[u(0.86, 26), u(0.9, 4), u(0.84, -24)], 9, { grow: 0 }], [[u(1.12, 26), u(1.1, 4), u(1.14, -22)], 7, { grow: 0 }], [[u(0.2, 30), u(0.4, 14), u(0.66, 10)], 8, {}]]);
      f.line([u(1.19, 27), u(1.2, 0), u(1.19, -27)], 1.6, INK, { op: 0.8 }); f.stitches([u(1.17, 26), u(1.18, 0), u(1.17, -26)], b.l, 0.9);
      if (wear) { f.scratches(u(1.0, -8), 12, 7, '#b8966c', 1, 0.6); }
    });
    if (wear) f.part(ell(u(1.21, 12), 3.4, 3.2, 0, 8), { fill: '#8a7a5a', shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false });
  }, [['thigh' + sfx, side(Kn, norm(sub(H, Kn)), 22)], ['shin' + sfx, side(Kn, norm(sub(Kn, H)), 22)]]);
}

function draw(room) {
  const f = new Fig(KK.KB(55, room ? { light: [0.7, -0.55], keyTint: '#ffb060', shadowTint: '#241414', rim: '#ff9a50', rimDir: [1, -0.3], grimeY: 700 }
    : { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 700 }));
  const H = 94, HC = [322, 290], NB = [300, 352];
  const SN = [238, 380], EN = [206, 474], WN = [280, 432], GN = [298, 418];
  const SF = [368, 376], EF = [410, 452], WF = [448, 484], GF = [462, 494];
  const hh = [168, 290], hEnd = [336, 454], hA = Math.atan2(hh[1] - hEnd[1], hh[0] - hEnd[0]);
  const TP = [534, 509], tA = Math.atan2(TP[1] - GF[1], TP[0] - GF[0]);
  const WB = [298, 496], dW = [0, 1], AN = [232, 748], AF = [360, 744], KN = [226, 636], KF = [366, 630], PN = [258, 520], PF = [338, 518];

  f.joint('pelvis', [298, 512]).joint('torso', WB, 'pelvis').joint('head', [302, 346], 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [236, 366], 'torso').joint('apron', [336, 494], 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('tongs', GF, 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('hammer', GN, 'hand_n');
  f.joint('thigh_f', PF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', PN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');

  // ---- the sledge's head, behind the near shoulder: a forged block, its near side, the face that strikes, the top it wedges in
  f.bone('hammer');
  const HM = frame(hh, hA + Math.PI / 2, 1), ir = V2.dye(IRON);
  f.part(HM([[-40, -20, 1], [-34, -34, 1], [38, -34, 1], [46, -22, 1], [44, -17, 1], [-38, -16, 1]]), { fill: '#6a6d72', shade: 0.2, maxShade: 4, inkW: 1.5, inkHeavy: 2.2, tex: T(f, 'mottle'), texOp: 0.4, hatch: false });   // the end grain side, catching the sky
  on(f, HM([[-44, -14, 1], [-36, -21, 1], [30, -22, 1], [44, -26, 1], [52, -18], [54, 2], [50, 22, 1], [42, 27, 1], [30, 21, 1], [-36, 20, 1], [-45, 12, 1]]), { fill: IRON, shade: 0.34, maxShade: 11, tex: T(f, 'mottle'), texOp: 0.6, inkHeavy: 4 }, () => {
    plane(f, HM([[-40, -18], [30, -20], [30, -8], [-40, -6]]), '#8d9196', 0.42); plane(f, HM([[-46, 8], [32, 10], [32, 26], [-46, 26]]), '#15161a', 0.42);
    f.line(HM([[31, -22], [33, 0], [31, 21]]), 2, INK); f.line(HM([[34, -20], [36, 0], [34, 20]]), 1.2, '#b8bcc0', { op: 0.7 });
    for (const [x, y] of [[-22, -4], [-4, 6], [14, -6], [-30, 9]]) { f.stroke(HM([[x - 7, y], [x, y + 3], [x + 7, y]]), 2.4, '#1c1d20', { op: 0.7 }); f.line(HM([[x - 5, y + 4], [x + 5, y + 4.4]]), 1, '#9a9ea2', { op: 0.6 }); }
    f.scratches(HM([[42, 0]])[0], 12, 9, '#d8dadc', 1, hA);
  });
  f.flat(HM([[52, -10, 1], [56, -4], [51, 2, 1]]), '#0e0c0a');   // a chip gone from the face
  f.part(HM([[-10, -36, 1], [12, -36, 1], [10, -26, 1], [-8, -26, 1]]), hide(f, '#7a5a3a', { inkW: 1.2, inkHeavy: 1.8, cast: false, tex: T(f, 'wood') })); f.line(HM([[-4, -35], [5, -28]]), 2, '#8a8c8e', { straight: true });   // the haft's end, wedged with iron

  // ---- far arm: hacked sleeve, bare arm in one outline, wrist guard; the tongs run on through the fist
  f.bone('upperarm_f'); f.flat(limb(SF, EF, 52, 40), '#2a1a14', { op: 0.01 });
  T2.bareArm(f, SF, EF, WF, [58, 56, 46, 52, 36], mix(SK.skin, SK.shade, 0.16), ['upperarm_f', 'forearm_f'], split, side, { swell: true, after: ({ pv, h }) => fern(f, (t, u) => pv(t, u), h[3], 0.95, 0.05, 77) });
  f.bone('upperarm_f'); cutSleeve(f, add(SF, [-6, 8]), EF, 60, 60, 0.46, HABD, 1);
  f.bone('forearm_f');
  on(f, [lp(EF, WF, 0.6, 24), lp(EF, WF, 0.86, 21), lp(EF, WF, 1.04, 20), lp(EF, WF, 1.06, 0), lp(EF, WF, 1.04, -20), lp(EF, WF, 0.86, -22), lp(EF, WF, 0.6, -25), lp(EF, WF, 0.64, 0)], hide(f, '#46301f', { maxShade: 7 }), () => { plane(f, [lp(EF, WF, 0.66, -6), lp(EF, WF, 1.0, -5), lp(EF, WF, 1.0, -14), lp(EF, WF, 0.66, -18)], '#8a6442', 0.5); });
  for (const t of [0.72, 0.92]) { f.line([lp(EF, WF, t, 23), lp(EF, WF, t + 0.05, 0), lp(EF, WF, t, -23)], 4.4, INK); f.line([lp(EF, WF, t, 22), lp(EF, WF, t + 0.05, 0), lp(EF, WF, t, -22)], 2.4, '#7a5a38'); }
  // the tongs: two reins, the rivet, the jaws shut on the bar
  f.bone('tongs');
  const G = frame(TP, tA, 1), bar = (p, o) => f.part(G(p), Object.assign({ fill: '#3c3e42', shadow: '#121214', light: '#8a8e94', shade: 0.3, maxShade: 3, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false }, o));
  bar([[-104, -10], [-70, -8], [-30, -4], [-2, -5], [2, 1], [-30, 1], [-70, -3], [-104, -5]]); bar([[-108, 7], [-70, 6], [-30, 3], [0, -1], [4, 4], [-30, 8], [-70, 11], [-108, 12]]);
  // the bar in the fire's own colour: white-gold at its heart, red where the jaws and the air cool it
  KK.glow(f, G([[36, 2]])[0], 56, 34, '#ff8a2a', 0.42);
  on(f, G([[8, -7, 1], [40, -8, 1], [62, -6, 1], [66, 0], [62, 8, 1], [40, 9, 1], [8, 8, 1]]), { fill: '#d8602a', shadow: '#7a2412', light: '#ffb060', shade: 0.2, maxShade: 3, inkW: 1.5, inkHeavy: 2, cast: false, hatch: false, gritOp: 0.2 }, () => { f.flat(G([[24, -5], [44, -5], [60, -3], [60, 3], [44, 4], [24, 4]]), '#ffb84a'); f.flat(G([[34, -3.4], [48, -3.4], [57, -1.6], [56, 1.6], [46, 2], [34, 1.6]]), '#fff0b8'); f.flat(G([[4, -9], [17, -9], [15, 0], [18, 9], [4, 9]]), '#6a1e10', { op: 0.7 }); });
  for (const [x, y, r] of [[58, -16, 1.5], [48, -21, 1.1], [68, -12, 1.2], [63, -26, 0.9], [40, -14, 1]]) f.flat(ell(G([[x, y]])[0], r, r * 1.3, 0.5, 6), '#ffcf70'); f.flat(G([[26, 5], [34, 7], [44, 6], [40, 9], [28, 9]]), '#6a2412', { op: 0.6 });   // scale lifting off it
  bar([[-6, -5], [4, -9], [16, -12], [26, -10], [27, -6], [16, -7], [6, -3], [0, 2]]); bar([[-4, 2], [6, 5], [16, 9], [26, 8], [27, 13], [16, 14], [4, 11], [-6, 5]]);
  f.rivet(TP, 4, '#8a8c8e');
  f.bone('hand_f');
  { const M = fistFrame(GF, EF, -Math.PI / 2 + tA, 21, { inline: true }); fistPalm(f, M, mix(SK.skin, SK.shade, 0.08), SK.shade); }

  // ---- legs: the far one first
  leg(f, '_f', PF, KF, AF, mix(BRE, '#000', 0.18), '#544a3e', false); clog(f, AF, '_f', { col: '#33261b' });
  leg(f, '_n', PN, KN, AN, BRE, '#665a4a', true); clog(f, AN, '_n', { col: '#3c2c1e' });

  // ---- the scapular's back panel, short and blown a little
  f.bone('robe_back');
  on(f, [[262, 352], [232, 364], [206, 396], [190, 450], [180, 520], [172, 588], [178, 598, 1], [192, 590], [202, 600, 1], [214, 560], [222, 470], [240, 390]], wool(f, SCAP, { maxShade: 9 }), () => folds(f, SCAP, [[[[220, 392], [204, 470], [190, 596]], 11, { open: 1 }], [[[204, 420], [192, 500], [180, 590]], 8, { open: 1 }], [[[232, 400], [216, 480], [206, 594]], 9, { open: 1 }]]));

  // ---- the habit's skirt, kilted: caught up under the belt at the near front, so it hangs in swags and shows the leg
  const sk = [[222, 482], [212, 520], [202, 566], [198, 604], [204, 624, 1], [220, 628], [238, 616], [252, 618], [270, 602], [284, 592], [298, 604], [330, 632], [366, 642], [392, 640], [406, 634, 1], [404, 594], [396, 540], [386, 484]];
  f.bone('skirt');
  on(f, [[222, 600], [250, 590], [284, 574], [306, 600], [350, 630], [350, 560], [230, 560]], wool(f, V2.dye('#3a332c'), { cast: false }), () => { });   // its inside, seen under the lifted edge
  on(f, sk, wool(f, HAB, { maxShade: 22, inkHeavy: 3.8 }), () => {
    plane(f, [[226, 506], [248, 510], [250, 552], [236, 596], [216, 596], [214, 546]], HAB.l, 0.28); plane(f, [[380, 500], [410, 500], [412, 650], [388, 650], [392, 560]], '#120c10', 0.36);
    folds(f, HAB, [[[[288, 500], [262, 520], [232, 566], [212, 614]], 17, { grow: 0.5, open: 1 }], [[[292, 508], [274, 536], [256, 572], [242, 612]], 16, { grow: 0.5, open: 1 }], [[[296, 516], [288, 546], [278, 574], [272, 600]], 13, { grow: 0.4, open: 1 }], [[[240, 496], [226, 530], [208, 580]], 12, { grow: 0.4 }], [[[392, 520], [398, 580], [398, 636]], 11, { open: 1 }]]);
    f.flat([[196, 604], [240, 598], [284, 576], [300, 604], [200, 640]], '#2a1e14', { op: 0.22 });
  });
  f.line([[203, 617], [220, 621], [238, 609], [252, 611], [270, 595], [284, 585]], 1, HAB.dd, { op: 0.7, dash: '4 3' });
  f.part([[270, 494], [292, 488], [312, 492], [318, 506], [304, 520], [282, 522], [266, 512]], wool(f, HAB, { maxShade: 8 })); folds(f, HAB, [[[[276, 498], [290, 510], [286, 520]], 6, { grow: 0 }], [[[300, 492], [304, 504], [298, 518]], 6, { grow: 0 }]]);   // the bunch tucked through the belt

  // ---- trunk: heavy shoulders, a deep breast, no waist to speak of
  f.bone('torso');
  const tr = [[290, 340], [262, 346], [238, 356], [220, 376], [212, 410], [214, 450], [220, 486], [224, 502], [300, 508], [384, 502], [389, 478], [394, 456], [406, 432], [408, 404], [398, 376], [380, 358], [352, 346], [322, 340]];
  on(f, tr, wool(f, HAB, { maxShade: 22, inkHeavy: 3.6 }), () => {
    plane(f, [[256, 372], [288, 376], [300, 400], [292, 440], [264, 448], [248, 420]], HAB.l, 0.26); plane(f, [[390, 372], [402, 400], [398, 470], [388, 504], [380, 470], [386, 420]], '#120c10', 0.34); plane(f, [[212, 470], [300, 486], [390, 476], [390, 510], [212, 510]], '#120c10', 0.3);
    folds(f, HAB, [[[[250, 360], [270, 400], [300, 424]], 12, { grow: 0 }], [[[242, 400], [250, 446], [264, 494]], 12, { op: 0.8 }], [[[276, 440], [280, 470], [288, 500]], 9, { op: 0.8 }], [[[384, 380], [378, 402], [364, 416]], 10, { grow: 0 }]]);
  });
  // the scapular down the breast, going in behind the bib; the order's door sewn small on it
  on(f, [[300, 344], [354, 346], [366, 372], [368, 410], [308, 414], [300, 376]], wool(f, SCAP, { maxShade: 8, inkHeavy: 2.6 }), () => folds(f, SCAP, [[[[312, 352], [318, 380], [314, 412]], 7, {}], [[[352, 354], [352, 384], [358, 410]], 7, {}]]));

  // ---- the apron: one hide, bib to shins, stiff, scorched black at the foot, its edges curling
  f.bone('apron');
  const ap = [[314, 396, 1], [340, 401], [370, 389, 1], [384, 412], [387, 436], [380, 464], [388, 500], [398, 556], [408, 620], [412, 688, 1], [392, 700], [366, 696], [340, 704], [312, 698], [290, 700], [272, 690, 1], [278, 630], [284, 570], [288, 506], [298, 460], [308, 424]], ac = V2.dye(APR, { d: '#2c1a10', l: '#a87848', dd: '#1a0e08' });
  const curl = f.part([[272, 690], [264, 640], [272, 580], [282, 520], [290, 520], [284, 580], [282, 640], [284, 694]], hide(f, '#7a563a', { inkW: 1.3, inkHeavy: 1.8, maxShade: 4 }));   // its thickness turned to us along the near edge
  on(f, ap, hide(f, APR, { maxShade: 20, inkHeavy: 3.8, texOp: 0.6 }), () => {
    plane(f, [[322, 410, 1], [356, 406], [376, 420, 1], [374, 438], [350, 446], [322, 440, 1], [314, 424]], ac.l, 0.26); plane(f, [[300, 448], [330, 456], [366, 454], [384, 444], [380, 478], [300, 478]], '#1a0e08', 0.3); V2.fold(f, [[306, 440], [336, 452], [372, 450]], 8, ac, { grow: 0, op: 0.7 }); V2.fold(f, [[318, 408], [330, 428], [356, 442]], 7, ac, { grow: 0, op: 0.6 }); plane(f, [[352, 530, 1], [372, 546], [388, 596, 1], [384, 628], [366, 618, 1], [352, 580]], ac.l, 0.24);   // the breast, the far knee behind the hide
    folds(f, ac, [[[[300, 498], [322, 516], [340, 548]], 11, { grow: 0 }], [[[384, 496], [366, 514], [350, 540]], 11, { grow: 0 }], [[[318, 530], [312, 600], [306, 696]], 15, { open: 1 }], [[[344, 640], [338, 668], [336, 704]], 11, { open: 1 }], [[[390, 570], [396, 630], [398, 696]], 10, { open: 1 }], [[[312, 428], [330, 440], [336, 470]], 8, { op: 0.6 }]]);
    const bn = []; for (let x = 262; x <= 420; x += 12) bn.push([x, 662 + (f.r() - 0.5) * 20 + Math.abs(x - 330) * 0.12, 1]); f.flat([...bn, [424, 712, 1], [260, 712, 1]], '#0e0806', { op: 0.62 }); f.line(bn, 2, '#8a4a22', { op: 0.55 });   // burnt along the foot
    for (const [x, y, r] of [[330, 556, 5], [372, 520, 3], [300, 616, 6], [360, 662, 4], [322, 470, 3], [384, 612, 5], [346, 436, 2.4], [318, 640, 3], [356, 494, 2.4], [306, 556, 2.4]]) { const m = 0.62 * r, a0 = f.r() * 6; f.flat([0, 1, 2, 3, 4].map(k => add([x, y], rot([m * (0.7 + f.r() * 1.1), 0], a0 + k * 1.26))), '#120a06', { op: 0.85, k: 0.4 }); f.stroke([[-m * 1.6, m * 1.1], [0, m * 1.9], [m * 1.8, m * 0.8]].map(q => add([x, y], q)), 1.4, '#a87444', { op: 0.5 }); }   // spark burns, each with its hardened lip
    f.scratches([334, 590], 46, 14, '#c89a68', 1, 1.2); f.stroke([[296, 586], [308, 600], [330, 602]], 5, '#1a120c', { op: 0.5 }); f.stroke([[300, 594], [316, 610], [332, 610]], 4, '#1a120c', { op: 0.45 });   // where she wipes her hand
  });
  f.stitches([[318, 403], [340, 407], [367, 397], [379, 416], [382, 436], [375, 464], [384, 502]], '#b88e5c', 1);
  // the bib's strap goes over the shoulder by a buckle
  f.bone('torso');
  T2.hideBand(f, [[320, 404], [310, 380], [302, 352]], 8, { buckle: 0.35, col: '#4a301e' }); T2.hideBand(f, [[362, 396], [360, 374], [352, 350]], 7, { col: '#3e281a' });

  // ---- the belt: a cord wound twice over habit and apron, her keys, the lead badge, a rune chisel and the small tongs
  belt(f, [[220, 490], [248, 500], [288, 506], [330, 506], [364, 502], [387, 494]], 6, 221.5, 387.5); belt(f, [[221, 498], [250, 508], [290, 513], [330, 513], [366, 509], [387, 501]], 6, 221.5, 387.5);
  ropeKnot(f, [344, 509], 7); ropeEnd(f, [340, 514], -6, 62, 5); ropeEnd(f, [350, 514], 4, 46, 5);
  f.bone('torso');
  for (const [x, L, a, h] of [[262, 72, 0.06, '#6a4a2e'], [274, 58, -0.02, '#33363a']]) { const D = frame([x, 502], Math.PI / 2 + a, 1); f.part(D([[-8, -4.5, 1], [22, -4, 1], [22, 4, 1], [-8, 4.5, 1]]), hide(f, h, { inkW: 1.3, inkHeavy: 2, maxShade: 3 })); f.part(D([[22, -3, 1], [L - 10, -2.6, 1], [L, -4.6, 1], [L, 4.6, 1], [L - 10, 2.6, 1], [22, 3, 1]]), { fill: '#7c8086', shade: 0.35, maxShade: 3, inkW: 1.3, inkHeavy: 1.8, hatch: false }); f.line(D([[24, -1], [L - 6, -1]]), 1.1, '#d8dce0', { straight: true, op: 0.8 }); }   // two rune chisels through the cord
  KK.keyRing(f, [234, 502], 11, [[-0.26, 34, 4.4], [0.02, 40, 4.8], [0.26, 31, 4.2]], { drop: 20 });
  KK.badgeOn(f, [312, 512], [314, 536], 10);

  // ---- neck, head. The cap of hair first, then the face over it
  f.bone('head');
  neck(f, NB, [311, 318], 47, 39, SK);
  const hf0 = frame(HC, 0.05, H), hc = V2.dye('#8a847a', { d: '#3e3a36', l: '#d6d0c4', dd: '#24211f' });
  const hf = face(f, HC, H, 0.05, Object.assign({}, SK, { bare: false, iris: '#5a6a70', brow: '#6e675e', browGrey: '#c8c0b2', browW: 0.74, browLow: 0.006, frown: true, chin: [-0.012, -0.012], jaw: 0.02, jowl: 0.026, lash: true, cheekFull: true, nose: 'broken', lid: 0.024, sock: 0.42, bags: 0.6, mouth: -0.006, mouthW: 0.004, lips: 2, lipOut: 0.008, age: 2, blush: 0.62, look: [0.01, 0.006] }));
  // soot laid in the lines of the face and smeared by a forearm; the clean band where the plate sat; an old burn shining on the cheek
  hf.SF([[0.02, -0.2], [0.1, -0.3], [0.2, -0.36], [0.1, -0.4], [-0.08, -0.34], [-0.12, -0.18]], '#1a120e', 0.35); hf.SF([[-0.1, 0.1], [0.06, 0.2], [0.18, 0.36], [0.1, 0.42], [-0.08, 0.28]], '#1a120e', 0.4);
  f.stroke(hf([[-0.06, 0.05], [0.04, 0.115], [0.15, 0.125]]), 5, '#1c1410', { op: 0.42 }); f.stroke(hf([[-0.08, 0.09], [0.02, 0.15], [0.12, 0.165]]), 3.4, '#1c1410', { op: 0.38 });
  for (const [q, op] of [[[[-0.05, 0.17], [0.0, 0.185], [0.03, 0.165], [0.06, 0.2], [0.045, 0.235], [0.07, 0.265], [0.02, 0.262], [-0.01, 0.285], [-0.03, 0.24], [-0.06, 0.225]], 0.5], [[[-0.03, 0.185], [0.02, 0.2], [0.03, 0.23], [0.0, 0.25], [-0.035, 0.225]], 0.35]]) f.flat(hf(q), '#dfa88e', { op }); hf.LN([[-0.045, 0.185], [0.0, 0.198], [0.045, 0.19]], 1, '#ffe8d8', 0.55); hf.LN([[-0.03, 0.245], [0.01, 0.25], [0.05, 0.255]], 1, '#7a4030', 0.6); hf.LN([[-0.02, 0.215], [0.03, 0.222]], 0.9, '#7a4030', 0.45);   // an old burn, puckered
  // the hair: cropped by herself with shears, thick and coarse, and full of static: it stands off the skull all round, longest at
  // the crown, over the ear and down to the nape. A dark mass first, then lock over lock, each on its own line
  const c0 = [-0.09, -0.14], RR = (a, k) => add(c0, [Math.cos(a) * 0.44 * k, Math.sin(a) * 0.45 * k]), a0 = -0.86, a1 = -4.12;
  { const rnd = E.rng(23), out = [], n = 64; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, up = 0.1 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05)), q = RR(a + (rnd() - 0.5) * 0.05, i % 2 ? 1.02 + up * (0.5 + rnd() * 0.45) : 1.0 + up * 0.45); out.push([q[0], q[1], i % 2]); }
    const cap = [...out, [-0.35, 0.29], [-0.26, 0.22, 1], [-0.25, 0.08], [-0.2, -0.1, 1], [-0.13, -0.02, 1], [-0.1, -0.15], [-0.03, -0.24, 1], [0.05, -0.27], [0.13, -0.35, 1], [0.2, -0.36]];
    on(f, hf0(cap), { fill: '#6e685e', shadow: '#2e2a26', light: hc.l, shade: 0.34, maxShade: 12, inkW: 1.5, inkHeavy: 3, hatch: false }, () => {
      const lock = (a, k0, k1, w, col, bend) => { const A = hf0([RR(a, k0)])[0], M = hf0([RR(a + bend * 0.4, (k0 + k1) / 2)])[0], Z = hf0([RR(a + bend, k1)])[0], d = norm(sub(Z, A)), nn = [-d[1], d[0]]; f.flat([add(A, mul(nn, w * 0.35)), add(M, mul(nn, w * 0.5)), [...Z, 1], add(M, mul(nn, -w * 0.5)), add(A, mul(nn, -w * 0.35))], col); f.line([add(A, mul(nn, -w * 0.3)), add(M, mul(nn, -w * 0.46)), Z], 0.9, '#2a2622', { op: 0.75 }); };
      for (let ring = 0; ring < 4; ring++) for (let i = 0; i < 46; i++) { const a = a0 + (a1 - a0) * (i + (ring % 2) * 0.5 + (rnd() - 0.5) * 0.5) / 46, k0 = 0.92 - ring * 0.17; lock(a, k0, k0 + 0.27 + rnd() * 0.12, 4.6 + rnd() * 2.6, ['#8a847a', '#a8a298', '#c4beb2', '#75706a'][(i * 7 + ring * 3 + (rnd() * 2 | 0)) % 4], (rnd() - 0.5) * 0.16); }
      f.flat(hf0([[-0.6, -0.05], [-0.4, 0.02], [-0.2, 0.04], [-0.2, 0.34], [-0.6, 0.34]]), '#1c1816', { op: 0.42 });
    });
    for (let i = 0; i < 70; i++) { const t = (i + rnd()) / 70, a = a0 + (a1 - a0) * t, l = 1.1 + (0.12 + 0.18 * Math.sin(Math.PI * Math.min(1, t * 1.05))) * (0.4 + rnd() * 0.9), w = (rnd() - 0.5) * 0.1, z = (rnd() < 0.5 ? -1 : 1) * 0.026; f.line(hf0([RR(a, 0.98), RR(a + w + z, 1 + (l - 1) * 0.33), RR(a + w - z, 1 + (l - 1) * 0.66), RR(a + w + z * 0.6, l)]), 0.8 + rnd() * 0.5, i % 4 ? (i % 2 ? '#c4beb2' : '#8a847a') : '#5a5650', { op: 0.95 }); }
    for (const [a, l] of [[-1.5, 1.36], [-2.7, 1.38]]) { const p = hf0([RR(a, l)])[0], d = rot([1, 0], a + 0.05), n2 = [-d[1], d[0]], z = [p, add(p, add(mul(d, 3), mul(n2, 2.4))), add(p, add(mul(d, 5.5), mul(n2, -1))), add(p, add(mul(d, 10), mul(n2, 1.4)))]; f.line(z, 2.4, '#5a86b8', { straight: true, op: 0.55 }); f.line(z, 1, '#eef6ff', { straight: true }); }   // and it spits
  }
  // the smoked plate: a pane of dark mica in a leather mask, pushed up off the eyes onto the brow, its strap round the skull
  { const st = hf([[0.08, -0.36], [-0.12, -0.32], [-0.32, -0.23], [-0.5, -0.09]]); f.line(st, 8.4, INK); f.line(st, 5.4, '#4a3020'); f.line(st.map(q => add(q, [0.6, -1.6])), 1.2, '#a07a4e', { op: 0.8 });
    on(f, hf([[0.02, -0.4, 1], [0.12, -0.46], [0.27, -0.44, 1], [0.335, -0.36], [0.345, -0.27, 1], [0.24, -0.265], [0.1, -0.28], [0.03, -0.3, 1]]), hide(f, '#4e3424', { maxShade: 6, inkHeavy: 2.8 }), () => plane(f, hf([[0.05, -0.4], [0.2, -0.43], [0.3, -0.4], [0.18, -0.4]]), '#a07a4e', 0.5));
    f.part(hf([[0.09, -0.402, 1], [0.285, -0.4, 1], [0.318, -0.318, 1], [0.105, -0.322, 1]]), { fill: '#26302f', shadow: '#0c1010', light: '#7e9490', shade: 0.3, maxShade: 4, inkW: 1.3, inkHeavy: 1.6, cast: false, hatch: false }); f.flat(hf([[0.13, -0.395, 1], [0.18, -0.395, 1], [0.165, -0.33, 1], [0.12, -0.33, 1]]), '#8aa8a0', { op: 0.5 }); f.line(hf([[0.21, -0.394], [0.2, -0.33]]), 1.4, '#8aa8a0', { op: 0.4, straight: true });
    for (const q of [[0.055, -0.37], [0.06, -0.31], [0.322, -0.292], [0.306, -0.4]]) f.rivet(hf([q])[0], 1.7, '#a08a58'); }
  { const a = hf([[0.03, -0.17]])[0], b = hf([[-0.36, 0.0]])[0]; f.part([lp(a, b, 0.0, 1.4), lp(a, b, 0.2, 2.7), lp(a, b, 1, 2.8), lp(a, b, 1, -2.8), lp(a, b, 0.2, -2.7), lp(a, b, 0.0, -1.4)].map(q => [...q, 1]), { fill: '#84888e', shade: 0.35, maxShade: 3, inkW: 1.4, inkHeavy: 2, hatch: false }); f.line([lp(a, b, 0.05, 1), lp(a, b, 0.95, 1)], 1, '#e0e4e8', { straight: true, op: 0.8 }); hf.LN([[-0.142, -0.075], [-0.175, -0.108], [-0.225, -0.095]], 2.2); }
  { const rnd = E.rng(5); for (const [x, y, n] of [[-0.42, -0.15, 9], [-0.36, 0.0, 8]]) for (let i = 0; i < n; i++) { const o = [x + (rnd() - 0.5) * 0.12, y + (i / n - 0.5) * 0.2], a = Math.PI + (o[1] + 0.12) * -1.1 + (rnd() - 0.5) * 0.3, l = 0.14 + rnd() * 0.1, A = hf([[o[0] + 0.05, o[1]]])[0], Z = hf([add(o, [Math.cos(a) * l, Math.sin(a) * l])])[0], d = norm(sub(Z, A)), nn = [-d[1], d[0]], M = lerp(A, Z, 0.45); f.flat([add(A, mul(nn, 1)), add(M, mul(nn, 2.6)), [...Z, 1], add(M, mul(nn, -2.6)), add(A, mul(nn, -1))], ['#8a847a', '#a8a298', '#c4beb2'][i % 3]); f.line([add(M, mul(nn, -2.4)), Z], 0.9, '#2a2622', { op: 0.7 }); } }   // hair fallen over both their ends   // the marking chisel behind her ear
  // ---- the cowl's roll and a sweat rag round the neck, over the throat
  f.bone('torso');
  { const U = [[256, 350], [268, 364], [292, 374], [320, 374], [344, 362], [354, 346]], ws = [18, 24, 26, 26, 23, 16]; f.flat(V2.band(U.map(q => add(q, [2, 8])), ws), '#120c10', { op: 0.45 }); on(f, V2.band(U, ws), wool(f, HABD, { maxShade: 10, inkHeavy: 3 }), () => folds(f, HABD, [[[[258, 356], [280, 370], [310, 376]], 7, { grow: 0 }], [[[290, 362], [318, 366], [346, 352]], 7, { grow: 0 }]])); for (const [x, y, a] of [[272, 366, 1.0], [302, 374, 1.5], [332, 368, 2.0]]) V2.crease(f, [add([x, y], rot([-11, -2], a)), [x, y], add([x, y], rot([11, 3], a))], 2, 0.6); }

  // ---- near arm: bare from the hacked sleeve, folded up to the haft
  T2.bareArm(f, SN, EN, WN, [68, 66, 54, 62, 42], SK.skin, ['upperarm_n', 'forearm_n'], split, side, { swell: true, after: ({ pv, pu, h }) => { fern(f, (t, u) => pv(t, u), h[3], 0.98, 0.05, 41); fern(f, (t, u) => pu(1 - t, u), h[1], 0.05, 0.5, 97); } });
  f.bone('upperarm_n'); cutSleeve(f, SN, EN, 74, 74, 0.46, HAB, -1);
  // ---- the haft: ash, dark with hands, over the shoulder; the abbey's red thread bound on it
  f.bone('hammer');
  const hp = limb(hEnd, lp(hEnd, hh, 0.9), 15, 14, { steps: 8, p: [[0.02, 0.2, 0.05]], q: [[0.02, 0.2, 0.05]] });
  f.part(hp, hide(f, '#6a4a2c', { tex: T(f, 'wood'), texOp: 0.4, maxShade: 4, inkHeavy: 3 })); clipTo(f, hp, () => { f.line([lp(hEnd, hh, 0.03, 3.4), lp(hEnd, hh, 0.9, 3.4)], 2.4, '#b48a58', { op: 0.6, straight: true }); f.line([lp(hEnd, hh, 0.03, -5), lp(hEnd, hh, 0.9, -5)], 3, '#1a100a', { op: 0.45, straight: true }); f.line([lp(hEnd, hh, 0.12, 0), lp(hEnd, hh, 0.32, 0.6)], 11, '#1a100a', { op: 0.28, straight: true }); });
  for (let i = 0; i < 5; i++) { const t = 0.4 + i * 0.024; f.line([lp(hEnd, hh, t, -7.6), lp(hEnd, hh, t + 0.012, 0), lp(hEnd, hh, t + 0.004, 7.6)], 3.6, INK); f.line([lp(hEnd, hh, t, -7), lp(hEnd, hh, t + 0.012, 0), lp(hEnd, hh, t + 0.004, 7)], 2.2, i % 2 ? '#8a2a1c' : '#9e3626'); }
  f.bone('hand_n');
  { const M = fistFrame(GN, EN, hA, 25); fistBack(f, M, SK.skin, SK.shade); fern(f, (t, u) => M([-1.0 + t * 1.3, u]), 0.5, 0, 0.8, 13); }
  KK.glow(f, [540, 560], 60, 46, '#ff9a40', room ? 0.0 : 0.0001);
  if (!room) { f.bone('head'); breath(f, hf([[0.4, 0.27]])[0], [1, -0.08]); }
  return f;
}
module.exports = { draw, heroes: [{ key: 'hild', w: 600, h: 820, build: () => draw(false) }, { key: 'hild_room', w: 600, h: 820, flip: true, build: () => draw(true) }] };
