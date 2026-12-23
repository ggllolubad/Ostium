// Proportion study (2026-12-16): the existing heroes rebuilt on the Billman's measured method, each at his or her own
// height and build. Costume is blocked in, not finished: this sheet is for judging bodies, heights and the size of the
// things they carry. One scale for everyone: 3.84 px per cm (the Billman, 175 cm, 7 heads of 96 px).
//
// Canon per figure: n heads tall; below the chin (n - 1 heads) is split in real-anatomy ratios
//   chin-shoulder 0.40 : shoulder-hip 2.20 : thigh 1.90 : shin 1.70 : ankle-sole 0.30   (sum 6.5)
//   upper arm 1.55, forearm to centre of fist 1.45 (same units)
// so a taller or shorter, larger- or smaller-headed person keeps believable segment ratios. Widths (in that figure's
// head heights, seen 35 deg off profile) carry sex, age and build. Limbs are placed by two-bone IK from those lengths.
'use strict';
const K = require('../kit');
const { E, B, G, INK } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const PXCM = 3.84, GY = 790;

function ik(A, T, l1, l2, pick) {
  const d = Math.min(E.len(sub(T, A)), (l1 + l2) * 0.999), u = E.norm(sub(T, A));
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return pick(add(A, mul(rot(u, a), l1)), add(A, mul(rot(u, -a), l1)));
}
const fwd = (a, b) => (a[0] > b[0] ? a : b), back = (a, b) => (a[0] < b[0] ? a : b), low = (a, b) => (a[1] > b[1] ? a : b);

function person(sp) {
  const f = new Fig(K.base(sp.seed || 1301));
  const h = sp.cm * PXCM / sp.n, HH = h / 1.055, u = (sp.n - 1) * h / 6.5;
  const L = { chin: 0.4 * u, torso: 2.2 * u, thigh: 1.9 * u, shin: 1.7 * u, ank: 0.3 * u, ua: 1.55 * u, fa: 1.45 * u };
  const W = x => x * h, X0 = sp.x0 || 300;
  // legs: hip joints, feet, knees by IK
  const AY = GY - L.ank, hipHalf = W(sp.hip) * 0.14;
  const AN = [X0 - W(sp.stanceBack ?? 0.4), AY], AF = [X0 + W(sp.stanceFwd ?? 0.35), AY];
  const reachY = (hx, ax) => Math.sqrt(Math.max(0, (0.99 * (L.thigh + L.shin)) ** 2 - (hx - ax) ** 2));
  const py = AY - Math.min(reachY(X0 - hipHalf, AN[0]), reachY(X0 + hipHalf, AF[0]));
  const Pv = [X0, py], HN = [X0 - hipHalf, py], HF = [X0 + hipHalf, py - 2];
  const KN = ik(HN, AN, L.thigh, L.shin, fwd), KF = ik(HF, AF, L.thigh, L.shin, fwd);
  // spine, with lean and (for age) a rounded upper back
  const lean = (sp.lean || 0) * Math.PI / 180, N = add(Pv, [Math.sin(lean) * L.torso, -Math.cos(lean) * L.torso]);
  const C = add(lerp(N, Pv, 0.5), [-(sp.stoop || 0) * h * 0.5, 0]);
  const S = B.spine(N, C, Pv, h);
  // neck tilts forward 15 deg (more with a stoop); chin sits L.chin above the shoulder line along it
  const na = (15 + (sp.stoop || 0) * 40) * Math.PI / 180, nd = [Math.sin(na), -Math.cos(na)];
  const chin = add(N, mul(nd, L.chin));
  const HC = add(chin, [-0.08 * HH, -0.5 * HH]);
  const sh = W(sp.sh) * 0.21, SN = add(N, [-sh, 0.08 * h]), SF = add(N, [sh * 0.95, 0.05 * h]);
  const ctx = { f, h, HH, L, S, N, Pv, HC, SN, SF, HN, HF, KN, KF, AN, AF, W };
  const T = sp.hands(ctx);                                     // { WN, WF, pickN, pickF }
  const EN = ik(SN, T.WN, L.ua, L.fa, T.pickN || back), EF = ik(SF, T.WF, L.ua, L.fa, T.pickF || low);
  Object.assign(ctx, { WN: T.WN, WF: T.WF, EN, EF });
  const col = sp.col;
  // ---- layers
  if (sp.behind) sp.behind(ctx);
  const arm = (Sx, Ex, Wx, c, w) => {
    f.part(limb(Sx, Ex, W(0.44 * w), W(0.36 * w), { p: [[0.4, 0.14, 0.2]] }), { fill: c, tex: 'weave1301', texOp: 0.45 });
    f.part(limb(Ex, Wx, W(0.37 * w), W(0.28 * w), { q: [[0.3, 0.14, 0.2]] }), { fill: c, tex: 'weave1301', texOp: 0.45 });
  };
  const leg = (Hx, Kx, Ax, c, foot) => {
    f.part(limb(Hx, Kx, W(0.6 * sp.limb), W(0.4 * sp.limb), { q: [[0.3, 0.16, 0.2]] }), { fill: c, tex: 'weave1301', texOp: 0.45 });
    f.part(limb(Kx, Ax, W(0.41 * sp.limb), W(0.26 * sp.limb), { p: [[0.25, 0.25, 0.16]] }), { fill: c, tex: 'weave1301', texOp: 0.45 });
    if (foot === 'bare') B.bareFoot(f, Ax, 1, W(0.55), sp.skin); else B.boot(f, Ax, 1, W(0.56), foot, { tex: 'mottle1301', knee: lerp(Kx, Ax, 0.55), kneeW: W(0.38 * sp.limb) });
  };
  if (!sp.farArmFront) arm(SF, EF, T.WF, mix(col.sleeve, '#000', 0.18), sp.limb);
  leg(HF, KF, AF, mix(col.leg, '#000', 0.15), sp.foot);
  leg(HN, KN, AN, col.leg, sp.foot);
  // torso: silhouette widths (head units) -> profile [v, back, front]
  const prof = [[-0.08, 0.3, 0.24], [0.04, sp.sh * 0.45, sp.sh * 0.38], [0.25, sp.ch * 0.46, sp.ch * 0.54], [0.55, sp.waist * 0.46, sp.waist * 0.54], [0.85, sp.hip * 0.5, sp.hip * 0.5], [1.04, sp.hip * 0.5, sp.hip * 0.48]];
  f.part(S.shape(prof), { fill: col.body, tex: 'weave1301', texOp: 0.5, shade: 0.42 });
  if (sp.chestDetail) sp.chestDetail(ctx);
  // skirt / robe / tabard: from the hips to sp.hem (fraction of hip->ankle), flaring
  if (sp.hem) {
    const hemY = lerp(Pv, [Pv[0], AY], sp.hem)[1], fl = W(sp.flare || 0.3);
    const lft = Math.min(AN[0], KN[0]) - fl * 0.4, rgt = Math.max(AF[0], KF[0]) + fl * 0.4;
    const hemL = Math.min(S.at(-sp.hip * 0.52, 0.85)[0] - fl, lerp([lft, 0], [lft, 0], 0)[0] + (sp.hem > 0.7 ? 0 : 20));
    const hemR = Math.max(S.at(sp.hip * 0.52, 0.85)[0] + fl, sp.hem > 0.7 ? rgt : 0);
    const rb = [S.at(-sp.waist * 0.5, 0.6), S.at(sp.waist * 0.56, 0.6), S.at(sp.hip * 0.52, 0.9), [hemR, hemY - 6], [lerp([hemL, 0], [hemR, 0], 0.75)[0], hemY + 4], [lerp([hemL, 0], [hemR, 0], 0.45)[0], hemY - 2], [lerp([hemL, 0], [hemR, 0], 0.2)[0], hemY + 5], [hemL, hemY - 4], S.at(-sp.hip * 0.52, 0.9)];
    f.part(rb, { fill: col.robe || col.body, tex: 'weave1301', texOp: 0.5, shade: 0.42 });
    for (let i = 1; i < 4; i++) f.line([S.at(-sp.hip * 0.4 + i * sp.hip * 0.25, 0.92), [hemL + (hemR - hemL) * i / 4 + (i - 2) * 6, hemY - 2]], 1.1, mix(col.robe || col.body, '#000', 0.45), { op: 0.6 });
    f.flat([[hemL, hemY - 26], [hemR, hemY - 30], [hemR, hemY - 6], [hemL, hemY - 4]], '#3b2a1a', { op: 0.3 });
  }
  if (sp.belt) f.part([S.at(-sp.waist * 0.5, 0.6), S.at(sp.waist * 0.56, 0.6), S.at(sp.waist * 0.56, 0.66), S.at(-sp.waist * 0.5, 0.67)], { fill: sp.belt, shade: 0.4 });
  // neck and head
  const NB = S.at(0.04, -0.02), NT = add(HC, [-0.02 * HH, 0.34 * HH]);
  f.part(limb(NB, NT, W(sp.neckW || 0.42), W((sp.neckW || 0.42) * 0.88)), { fill: mix(sp.skin, '#000', 0.08), shade: 0.5 });
  if (sp.collar) sp.collar(ctx);
  const hF = B.head(f, HC, HH, 0.04 + (sp.stoop || 0) * 0.3, Object.assign({ skin: sp.skin, faceShade: 0.8 }, sp.face));
  ctx.hF = hF;
  if (sp.headgear) sp.headgear(ctx);
  if (sp.props) sp.props(ctx);
  if (sp.farArmFront) arm(SF, EF, T.WF, mix(col.sleeve, '#000', 0.1), sp.limb);
  if (sp.farHand !== false) (sp.farHand || ((c) => B.grip(f, T.WF, EF, T.angF ?? -Math.PI / 2, W(0.22), sp.handCol || sp.skin, { maxBend: 70, quiet: true })))(ctx);
  arm(SN, EN, T.WN, col.sleeve, sp.limb);
  if (sp.nearHand) sp.nearHand(ctx); else B.hand(f, T.WN, Math.atan2(T.WN[1] - EN[1], T.WN[0] - EN[0]), W(0.22), sp.handCol || sp.skin);
  if (sp.front) sp.front(ctx);
  return f;
}

// --------------------------------------------------------------------------------------------- the cast
const SKIN = '#c29175', SKIN_PALE = '#cfae94', SKIN_OLD = '#b9917a';
const cast = [
  { key: 'bulwark', label: 'Bulwark  190 cm  7.3 heads  heavy', cm: 190, n: 7.3, sh: 2.2, ch: 1.95, waist: 1.7, hip: 1.75, limb: 1.2, skin: SKIN, seed: 1311,
    col: { body: '#8d939a', sleeve: '#7d838a', leg: '#7d838a' }, foot: '#5a5f66', hem: 0.3, flare: 0.25, belt: '#3d2a1c', stanceBack: 0.55, stanceFwd: 0.45,
    face: { beard: 'stubble', mouth: 'grim' },
    hands: c => ({ WN: add(c.Pv, [c.W(0.2), c.W(0.05)]), WF: add(c.SF, [c.W(0.9), c.W(0.7)]) }),
    headgear: c => { // great helm over the whole head
      const F = frame(c.HC, 0.02, c.HH);
      c.f.part(F([[-0.44, -0.6], [0.44, -0.6], [0.5, -0.4], [0.5, 0.5], [0.3, 0.62], [-0.44, 0.62], [-0.5, 0.0]]), { fill: '#8d939a', shade: 0.5, k: 0.85 });
      c.f.flat(F([[0.08, -0.12], [0.5, -0.12], [0.5, -0.05], [0.08, -0.05]]), '#111');
      c.f.line(F([[0.32, -0.55], [0.32, 0.6]]), 2, INK, { op: 0.6 });
      for (let i = 0; i < 4; i++) c.f.flat(F(ell([0.18 + (i % 2) * 0.08, 0.2 + Math.floor(i / 2) * 0.08], 0.018, 0.018, 0, 6)), '#111');
    },
    props: c => { // the door: 160 x 52 cm, carried on the left arm in front
      const w = 52 * PXCM, ht = 160 * PXCM, x = c.WF[0] - w * 0.3, y = GY - ht - 6;
      c.f.part([[x, y, 1], [x + w, y + 4, 1], [x + w, GY - 4, 1], [x, GY - 2, 1]], { fill: '#6a4a2c', tex: 'wood1311', texOp: 0.7, shade: 0.4 });
      for (let i = 1; i < 4; i++) c.f.line([[x + w * i / 4, y + 2], [x + w * i / 4, GY - 4]], 1.2, INK, { op: 0.6 });
      for (const t of [0.15, 0.5, 0.85]) c.f.part([[x - 6, y + ht * t], [x + w + 6, y + ht * t + 2], [x + w + 6, y + ht * t + 14], [x - 6, y + ht * t + 12]], { fill: '#2e2a26', shade: 0.4 });
    }, farArmFront: false, farHand: false, handCol: '#7d838a' },
  { key: 'duelist', label: 'Duelist  180 cm  7.4 heads  lean', cm: 180, n: 7.4, sh: 1.85, ch: 1.6, waist: 1.25, hip: 1.45, limb: 0.92, skin: SKIN, seed: 1312,
    col: { body: '#3c332c', sleeve: '#3c332c', leg: '#2e2622' }, foot: '#3b2b1f', belt: '#8a2a20', stanceBack: 0.7, stanceFwd: 0.7,
    face: { beard: 'short', beardCol: '#2a1d14', hairCol: '#1e1510', mouth: 'smirk', hair: [[-0.36, -0.42], [-0.1, -0.56], [0.2, -0.5], [0.1, -0.4], [-0.2, -0.36], [-0.4, -0.1], [-0.42, 0.1], [-0.3, -0.05]] },
    hands: c => ({ WN: add(c.SN, [c.W(-0.3), c.W(1.9)]), WF: add(c.SF, [c.W(2.2), c.W(0.9)]), pickF: low, angF: -0.4 }),
    behind: c => { c.f.part([add(c.SN, [-10, -6]), add(c.SN, [20, -10]), add(c.Pv, [-c.W(0.3), c.W(1.4)]), add(c.Pv, [-c.W(1.3), c.W(1.25)])], { fill: '#2a1f1e', tex: 'weave1312', texOp: 0.4, shade: 0.4 }); },
    farArmFront: true,
    farHand: c => { // rapier: 100 cm blade
      const d = E.norm([1, 0.42]), bl = 100 * PXCM;
      c.f.line([c.WF, add(c.WF, mul(d, bl))], 2.4, '#b9bec4', { straight: true });
      c.f.line([add(c.WF, mul(d, -16)), c.WF], 4, '#2a1d14', { straight: true });
      c.f.line([add(c.WF, rot([0, -14], 0.4)), add(c.WF, rot([0, 14], 0.4))], 2.4, '#9a9a96', { straight: true });
      B.grip(c.f, c.WF, c.EF, Math.atan2(d[1], d[0]), c.W(0.21), '#2b2119', { maxBend: 70, quiet: true });
    } },
  { key: 'elementalist', label: 'Elementalist  172 cm  7 heads', cm: 172, n: 7, sh: 1.8, ch: 1.6, waist: 1.35, hip: 1.55, limb: 1.0, skin: SKIN, seed: 1313,
    col: { body: '#7a6f5a', sleeve: '#7a6f5a', leg: '#4a3a2a', robe: '#7a6f5a' }, foot: '#3b2b1f', hem: 0.93, flare: 0.5, belt: '#6a5a40', lean: 6,
    face: { beard: 'stubble', mouth: 'set', squint: 0.4 },
    hands: c => ({ WN: add(c.Pv, [c.W(0.0), c.W(0.25)]), WF: add(c.SF, [c.W(0.75), c.W(0.35)]) }),
    headgear: c => { const F = frame(c.HC, 0.04, c.HH); c.f.part(F([[-0.55, 0.1], [-0.5, -0.45], [-0.1, -0.66], [0.3, -0.6], [0.48, -0.36], [0.38, -0.3], [0.1, -0.46], [-0.24, -0.3], [-0.3, 0.2], [-0.2, 0.6], [-0.5, 0.7]]), { fill: '#6e6450', tex: 'weave1313', texOp: 0.5, shade: 0.45 }); },
    props: c => { const p = add(c.WF, [6, -26]); c.f.part([add(p, [-14, -18]), add(p, [14, -18]), add(p, [14, 18]), add(p, [-14, 18])], { fill: '#6a2a1e', shade: 0.4 }); c.f.part([add(p, [0, -30]), add(p, [8, -44]), add(p, [-2, -62]), add(p, [-8, -40])], { fill: '#f0a040', shade: 0.2, cast: false }); } },
  { key: 'alchemist', label: 'Alchemist  172 cm  6.9 heads  stocky', cm: 172, n: 6.9, sh: 2.0, ch: 1.85, waist: 1.6, hip: 1.65, limb: 1.1, skin: SKIN, seed: 1314,
    col: { body: '#b3ab98', sleeve: '#b3ab98', leg: '#4a3828', robe: '#6a5034' }, foot: '#3b2b1f', hem: 0.62, flare: 0.25, belt: '#3d2a1c',
    face: { beard: 'stubble', mouth: 'grim', hairCol: '#2b2018' },
    hands: c => ({ WN: add(c.Pv, [c.W(0.25), c.W(0.25)]), WF: add(c.SF, [c.W(0.55), c.W(-1.1)]), pickF: fwd }),
    behind: c => { const p = add(c.SN, [-c.W(0.55), c.W(0.2)]); c.f.part(limb(p, add(p, [0, c.W(1.6)]), c.W(0.7), c.W(0.7), { steps: 6 }), { fill: '#8a5a38', tex: 'mottle1314', texOp: 0.5, shade: 0.45 }); },
    headgear: c => { const F = frame(c.HC, 0.04, c.HH); c.f.part(F([[-0.45, -0.2], [-0.4, -0.5], [-0.1, -0.64], [0.25, -0.58], [0.42, -0.36], [0.44, -0.22]]), { fill: '#4a3a2c', shade: 0.45, tex: 'mottle1314', texOp: 0.4 }); },
    props: c => { c.f.part(ell(add(c.WF, [0, -c.W(0.32)]), c.W(0.2), c.W(0.24), 0, 14), { fill: '#7fc04a', shade: 0.3, cast: false }); c.f.part([add(c.WF, [-4, -c.W(0.52)]), add(c.WF, [4, -c.W(0.52)]), add(c.WF, [4, -c.W(0.4)]), add(c.WF, [-4, -c.W(0.4)])], { fill: '#9ab', shade: 0.3 }); } },
  { key: 'oracle', label: 'Oracle  166 cm  7.1 heads  woman', cm: 166, n: 7.1, sh: 1.62, ch: 1.5, waist: 1.15, hip: 1.7, limb: 0.88, skin: SKIN_PALE, neckW: 0.36, seed: 1315,
    col: { body: '#3a3150', sleeve: '#3a3150', leg: '#2a2438', robe: '#3a3150' }, foot: 'bare', hem: 0.97, flare: 0.55, belt: '#7a6a4a',
    face: { jaw: 0.9, chin: -0.02, nose: 0.88, lips: true, mouth: 'set', blind: true, browW: 0.032 },
    hands: c => ({ WN: add(c.Pv, [c.W(0.15), c.W(0.2)]), WF: add(c.SF, [c.W(0.6), c.W(0.1)]), pickF: low }),
    headgear: c => { const F = frame(c.HC, 0.04, c.HH); c.f.part(F([[-0.6, 0.2], [-0.56, -0.45], [-0.15, -0.7], [0.3, -0.64], [0.5, -0.36], [0.4, -0.3], [0.1, -0.5], [-0.24, -0.34], [-0.3, 0.2], [-0.2, 0.62], [-0.56, 0.72]]), { fill: '#2e2742', tex: 'weave1315', texOp: 0.5, shade: 0.45 }); c.f.part(F([[0.02, -0.16], [0.4, -0.14], [0.4, -0.02], [0.02, -0.04]]), { fill: '#d8ceb4', shade: 0.4, inkW: 1 }); },
    props: c => { const p = add(c.WF, [0, -c.W(0.36)]); c.f.part([add(p, [-9, -16]), add(p, [9, -16]), add(p, [0, 0]), add(p, [9, 16]), add(p, [-9, 16]), add(p, [0, 0])], { fill: '#d8c48a', shade: 0.3 }); } },
  { key: 'hexweaver', label: 'Hexweaver  155 cm  6.6 heads  old woman, stooped', cm: 155, n: 6.6, sh: 1.6, ch: 1.5, waist: 1.35, hip: 1.65, limb: 0.85, skin: SKIN_OLD, neckW: 0.34, stoop: 0.6, lean: 14, seed: 1316,
    col: { body: '#3e4a34', sleeve: '#3e4a34', leg: '#3a3228', robe: '#3e4a34' }, foot: 'bare', hem: 0.72, flare: 0.35, belt: '#5a4430',
    face: { jaw: 0.95, nose: 1.08, hook: 0.6, mouth: 'smirk', age: true, gaunt: true, hairCol: '#5a5048', hair: [[-0.4, -0.4], [-0.1, -0.56], [0.22, -0.48], [0.1, -0.38], [-0.2, -0.34], [-0.42, 0.0], [-0.5, 0.35], [-0.36, 0.3]] },
    hands: c => ({ WN: add(c.Pv, [c.W(0.1), c.W(0.4)]), WF: add(c.SF, [c.W(0.7), c.W(0.0)]), pickF: low }),
    behind: c => { for (let i = 0; i < 3; i++) { const p = add(c.SN, [-c.W(0.35) + i * 9, -c.W(0.25) - i * 4]); c.f.part([p, add(p, [7, 0]), add(p, [7, -26]), add(p, [0, -26])], { fill: '#d8cfb4', shade: 0.4 }); c.f.flat(ell(add(p, [3.5, -32]), 4, 7, 0, 8), '#f0a040'); } },
    props: c => { const p = add(c.WF, [2, -c.W(0.3)]); c.f.part(ell(p, 7, 9, 0, 10), { fill: '#b0905a', shade: 0.4 }); c.f.part(limb(add(p, [0, 6]), add(p, [0, 24]), 12, 10), { fill: '#b0905a', shade: 0.4 }); } },
  { key: 'vessel', label: 'Vessel  183 cm  7.4 heads  gaunt', cm: 183, n: 7.4, sh: 1.8, ch: 1.5, waist: 1.15, hip: 1.4, limb: 0.82, skin: SKIN_PALE, neckW: 0.36, seed: 1317,
    col: { body: '#b9ad94', sleeve: '#b9ad94', leg: '#9a8f78', robe: '#b9ad94' }, foot: 'bare', hem: 0.98, flare: 0.3, stanceBack: 0.2, stanceFwd: 0.2,
    face: { gaunt: true, mouth: 'set', squint: 0.2, hairCol: '#000', noEar: false },
    hands: c => ({ WN: add(c.SN, [-c.W(0.45), c.W(1.85)]), WF: add(c.SF, [c.W(0.75), c.W(1.6)]), pickF: back }),
    behind: c => { const F = frame(c.HC, 0, c.HH); const cs = ['#8a6a3a', '#3a6a7a', '#7a3a2a', '#6a7a3a', '#5a4a6a']; for (let i = 0; i < 10; i++) { const a0 = i * 0.628, a1 = a0 + 0.5; c.f.line(F([[Math.cos(a0) * 0.7, Math.sin(a0) * 0.7], [Math.cos((a0 + a1) / 2) * 0.7, Math.sin((a0 + a1) / 2) * 0.7], [Math.cos(a1) * 0.7, Math.sin(a1) * 0.7]]), 4, cs[i % 5], { op: 0.9 }); } } },
];

const heroes = cast.map(sp => ({ key: sp.key, label: sp.label, cm: sp.cm, n: sp.n, w: sp.key === 'duelist' ? 760 : 600, h: 820, build: () => person(sp) }));
module.exports = { heroes, PXCM, GY };
