'use strict';
// parts_al4 (2026-12-22): the Alchemist's arms, drawn once, in the rig's own hand. man() draws the WHOLE figure from the rig's own layers, with two arms of our own set
// into the rig's arm slots: same engine (E.Fig: weave, mottle, hatching, ink, light), one continuous sleeve from the shoulder under his collar round a creased elbow to a rolled cuff, a
// strip of bare forearm, the gauntlet, the glove. Everything (props in his hands too) lies under ONE #fig filter, so his glow is behind all of it.
const KD = require('../card_kit'), E = require('../../engine'), { base } = require('../../kit'), B = require('../../body'), K = require('./r2kit'), { figOf } = require('./rig');
const { add, sub, mul, lerp, rot, mix, norm, len, lp, plate, ell, frame } = E, INK = '#1a120c';
const SHIRT = '#ada188', GLOVE = '#3e2a1a', SKIN = '#c99a76', SKIN_S = '#7a4a3e', D = 180 / Math.PI;
let UID = 20000;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const glv = (T, o = {}) => Object.assign({ fill: '#46301f', light: '#94755a', tex: T('mottle'), texOp: 0.4, shadow: '#1a0e08' }, o);

// ---------------------------------------------------------------- hands, in the hand's own frame: +x along the forearm, the thumb at -y (flip: at +y), unit s
const HF = (c, ang, s, flip) => { const F0 = frame(c, ang, s); return pts => F0(pts.map(p => flip ? (p.length > 2 ? [p[0], -p[1], p[2]] : [p[0], -p[1]]) : p)); };
// one glove finger through joints q (local), widths w0 -> w1: a single bent shape with a crease at each joint
function finger(f, F, T, q, w0, w1, o = {}) {
  const n = q.length, P = [], Q = [], N = q.map((p, i) => { const d = norm(sub(q[Math.min(n - 1, i + 1)], q[Math.max(0, i - 1)])); return [-d[1], d[0]]; }), W = i => (w0 + (w1 - w0) * i / (n - 1)) / 2;
  q.forEach((p, i) => { P.push(add(p, mul(N[i], W(i)))); Q.push(add(p, mul(N[i], -W(i)))); });
  const e = q[n - 1], d = norm(sub(e, q[n - 2])), r = W(n - 1), tip = [add(add(e, mul(d, r * 0.7)), mul(N[n - 1], r * 0.62)), add(e, mul(d, r)), add(add(e, mul(d, r * 0.7)), mul(N[n - 1], -r * 0.62))];
  f.part(F([...P, ...tip, ...Q.reverse()]), glv(T, Object.assign({ shade: 0.3, hi: 0.14, inkW: 1.2, inkHeavy: 2, k: 0.85, cast: false }, o)));
  for (let i = 1; i < n - 1; i++) f.line(F([add(q[i], mul(N[i], W(i) * 0.8)), add(q[i], mul(N[i], -W(i) * 0.35))]), 1, '#0c0604', { op: 0.75 });
  f.line(F(q.slice(0, -1).map((p, i) => add(p, mul(N[i], -W(i) * 0.45)))), 1, '#8a6a4a', { op: 0.42 });
}
// the back of the hand with the wrist in it, so that it always grows out of the gauntlet
const palm = (f, F, T, o = {}) => { f.part(F(o.q || [[-1.05, -0.56], [-0.6, -0.55], [-0.1, -0.62], [0.34, -0.6], [0.5, -0.3], [0.52, 0.2], [0.38, 0.56], [-0.1, 0.62], [-0.6, 0.52], [-1.05, 0.54]]), glv(T, { shade: 0.4, k: 0.85 })); f.line(F([[-0.5, -0.22], [0.2, -0.3]]), 0.9, '#120a06', { op: 0.6 }); f.line(F([[-0.5, 0.12], [0.24, 0.08]]), 0.9, '#120a06', { op: 0.5 }); };
const HANDS = {
  // closed round a rod, handle or neck that runs across the forearm
  fist: { back: null, front: (f, c, a, s, T, o) => B.fist(f, c, a, s, GLOVE, { tex: T('mottle'), shadow: '#140a06', flip: o.flip, scale: 1 }) },
  // fingers spread, seen from the back of the hand
  open: { back: null, front: (f, c, a, s, T, o) => { const F = HF(c, a, s, o.flip), sp = o.spread ?? 1; for (const [y, l, t, b] of [[0.42, 0.78, 0.36, 0.1], [0.15, 0.98, 0.13, 0.06], [-0.14, 1.02, -0.1, -0.04], [-0.42, 0.92, -0.34, -0.1]]) { const p = [0.36, y], q1 = add(p, rot([l * 0.5, 0], t * sp)), q2 = add(q1, rot([l * 0.36, 0], t * sp + b)), q3 = add(q2, rot([l * 0.26, 0], t * sp + b * 2.2)); finger(f, F, T, [p, q1, q2, q3], 0.33, 0.24); } finger(f, F, T, [[-0.42, -0.36], [-0.02, -0.8], [0.34, -1.12], [0.56, -1.34]], 0.42, 0.26); palm(f, F, T); } },
  // palm up under a vessel; back: the fingers beneath it; front: the thumb up its near side (near hand), or the finger ends come up over it (far hand)
  under: { back: (f, c, a, s, T, o) => { const F = HF(c, a, s, o.flip); for (const [y, l] of [[-0.12, 1], [0.1, 0.92]]) finger(f, F, T, [[0.2, y + 0.1], [0.75 * l, y + 0.2], [1.3 * l, y + 0.02], [1.72 * l, y - 0.34]], 0.36, 0.26); palm(f, F, T, { q: [[-1.05, -0.42], [-0.6, -0.34], [0.0, -0.3], [0.6, -0.22], [0.86, 0.06], [0.7, 0.4], [0.2, 0.58], [-0.4, 0.58], [-1.05, 0.5]] }); },
    front: (f, c, a, s, T, o) => { const F = HF(c, a, s, o.flip); if (o.side === 'f') for (const [x, h] of [[1.42, 0.62], [1.02, 0.8], [0.6, 0.84], [0.2, 0.7]]) finger(f, F, T, [[x - 0.12, 0.5], [x, 0.1], [x - 0.02, 0.5 - h]], 0.38, 0.29); else finger(f, F, T, [[-0.5, 0.06], [0.0, -0.18], [0.42, -0.56], [0.58, -0.98]], 0.46, 0.28); } },
  // thumb and forefinger closed on something slight at PINCH, the other three curled into the palm
  pinch: { back: (f, c, a, s, T, o) => { const F = HF(c, a, s, o.flip); for (const [y, l] of [[0.44, 0.7], [0.2, 0.82], [-0.06, 0.9]]) finger(f, F, T, [[0.3, y - 0.04], [0.3 + l * 0.62, y - 0.02], [0.34 + l * 0.72, y + 0.26], [0.42, y + 0.34]], 0.34, 0.28); palm(f, F, T); finger(f, F, T, [[0.3, -0.4], [0.86, -0.72], [1.3, -0.72], [1.56, -0.5]], 0.36, 0.25); },
    front: (f, c, a, s, T, o) => { const F = HF(c, a, s, o.flip); finger(f, F, T, [[-0.4, -0.14], [0.2, -0.12], [0.82, -0.2], [1.36, -0.36]], 0.46, 0.27); } },
  // round a thing wider than a rod (a bottle's body, a pestle's head, a neck of a big flask): the back of the hand on its near side, the fingers right across it and round its far edge, the thumb over the top. span: its width in hand units
  clasp: { back: null, front: (f, c, a, s, T, o) => { const F = HF(c, a, s, o.flip), x = o.span ?? 1.5; for (const [y, l, e] of [[0.47, 0.9, 0.05], [0.2, 0.98, 0.02], [-0.08, 1, -0.02], [-0.36, 0.96, -0.04]]) finger(f, F, T, [[0.26, y], [0.26 + (x * l - 0.26) * 0.45, y - 0.04], [0.26 + (x * l - 0.26) * 0.86, y + e], [x * l + 0.06, y + 0.12]], 0.35, 0.28); finger(f, F, T, [[-0.36, -0.34], [0.06, -0.72], [0.52, -0.82], [0.94, -0.74]], 0.42, 0.27); palm(f, F, T, { q: [[-1.05, -0.56], [-0.6, -0.55], [-0.1, -0.6], [0.26, -0.54], [0.42, -0.28], [0.44, 0.2], [0.34, 0.6], [-0.1, 0.64], [-0.6, 0.52], [-1.05, 0.54]] }); } },
  // an arm that ends behind something solid
  none: { back: null, front: null },
};
const PINCH = [1.5, -0.44];

// ---------------------------------------------------------------- the sleeve: one outline round the elbow. r = half widths at shoulder, elbow, end; the end lies at b on the forearm
function bend(S, El, b, r) {
  const u = norm(sub(El, S)), v = norm(sub(b, El)), cr = u[0] * v[1] - u[1] * v[0], t = cr >= 0 ? 1 : -1, n = w => [w[1] * t, -w[0] * t], nu = n(u), nv = n(v), A = (p, w, a, m, z) => add(p, add(mul(w, a), mul(m, z)));   // n points out of the bend
  const [r0, r1, r2] = r, lu = len(sub(El, S)), lv = len(sub(b, El)), m0 = add(nu, nv), m = norm(len(m0) < 0.05 ? sub(u, v) : m0), c = Math.max(0.3, nu[0] * m[0] + nu[1] * m[1]), sharp = 1 - (u[0] * v[0] + u[1] * v[1]);   // sharp: 0 straight .. 2 folded
  const I = add(El, mul(m, -Math.min(r1 / c * 0.92, lv * 0.8, lu * 0.8))), up = mul(u, -1);
  const out = [A(S, up, r0 * 0.5, nu, r0 * 0.72), A(S, u, r0 * 0.3, nu, r0 * 1.02), A(S, u, lu * 0.5, nu, (r0 + r1) / 2 * 1.05), ...(sharp > 0.25 ? [A(El, u, -r1 * 0.5, nu, r1), A(El, m, r1 * 1.06, m, 0), A(El, v, r1 * 0.45, nv, r1)] : [A(El, m, r1 * 1.02, m, 0)]), A(El, v, lv * 0.6, nv, (r1 + r2) / 2), A(b, v, 0, nv, r2)];
  const inn = [A(b, v, 0, nv, -r2), ...(sharp > 0.25 ? [lerp(I, A(b, v, 0, nv, -r2), 0.5), [...I, 1], lerp(I, A(S, u, lu * 0.3, nu, -r0), 0.3)] : [I]), A(S, u, lu * 0.42, nu, -(r0 + r1) / 2 * 1.04), A(S, u, r0 * 0.2, nu, -r0), A(S, up, r0 * 0.5, nu, -r0 * 0.7), A(S, up, r0 * 0.74, nu, 0)];
  return { d: [...out, ...inn], u, v, nu, nv, m, I, A, lu, lv, sharp };
}
// arm: S, El, W (fist centre) in figure space. a: the options of man()
function drawArm(f, T, a, S, El, W, inCard, split) {
  const far = a.side === 'f', dim = c => far ? mix(c, '#000', 0.1) : c, w = a.w ?? 1, roll = a.roll ?? 0.16, cut = a.cut ?? 0.44;
  const L = len(sub(W, El)), v = norm(sub(W, El)), at = (t, o = 0) => lp(El, W, t, o), H = HANDS[a.hand || 'fist'], s = (a.s ?? (far ? 27 : 28));
  const SK = { fill: SKIN, shadow: SKIN_S, tex: T('mottle'), texOp: 0.4 }, SH = o => Object.assign({ fill: dim(SHIRT), tex: T('weave'), texOp: 0.5 }, o);
  // hand angle: along the forearm, turned toward the held thing's line (grip: screen-figure angle of its thumb end), at most maxBend
  const fa = Math.atan2(v[1], v[0]); let ha = fa + (a.turn || 0) / D, flip = !!a.flipHand;
  if (a.gripFig != null) { const g = B.gripAngle(W, El, a.gripFig, { quiet: true, maxBend: a.maxBend ?? 58, inline: a.inline }); ha = g.ang; flip = g.flip; if (g.off > 0.1) console.warn(`  HY arm: ${a.side} grip ${Math.round(g.off * D)} deg off what the wrist can turn`); }
  const ho = { flip, side: a.side, spread: a.spread, span: a.span };
  if (!a.bare) {
    if (roll < cut) f.part(KITchain([at(roll - 0.16), at(cut + 0.12)], [41 * w, 38 * w]), SK);
    const g = bend(S, El, at(roll), [26 * w, 23.5 * w, 22 * w]);
    f.raw(`<path d="${E.smooth(g.d, true, 0.95)}" fill="#000" stroke="#000" stroke-width="9" opacity="0.34" filter="url(#cast${f.o.seed})"/>`);
    f.part(g.d, SH({ maxShade: 17, k: 0.95 })); f.raw(`<path d="${E.smooth(g.d, true, 0.95)}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`);
    folds(f, g, 23.5 * w);
    // the rolled cuff: two turns of the linen
    const ca = fa + Math.PI / 2;
    f.part(ell(at(roll - 0.03), 24.5 * w, 9.5, ca, 14), SH({ fill: mix(dim(SHIRT), '#000', 0.12) }));
    f.part(ell(at(roll + 0.05), 23.6 * w, 7.5, ca, 14), SH({ fill: mix(dim(SHIRT), '#000', 0.05), cast: false }));
    f.line([at(roll + 0.02, -21 * w), at(roll + 0.075, 0), at(roll + 0.02, 21 * w)], 1.3, INK, { op: 0.8 });
  } else a.bare(f, { S, El, W, at, T });
  if (a.gauntlet !== false) {
    // gauntlet: a flared cuff, then the glove's wrist running into the hand
    const hv = [Math.cos(ha), Math.sin(ha)], w0 = add(W, mul(hv, -s * 0.72)), mid = at(cut + 0.12);
    f.part(KITchain([at(cut), mid, w0, add(w0, mul(hv, s * 0.35))], [45 * w, 41 * w, s * 1.28, s * 1.16]), glv(T));
    f.part(plate(El, W, cut - 0.07, cut + 0.12, 54 * w, 48 * w), { fill: mix(GLOVE, '#000', 0.1), tex: T('mottle') });
    f.line([at(cut + 0.07, 21 * w), at(cut + 0.09, 0), at(cut + 0.07, -21 * w)], 1.2, '#8a6a4a', { op: 0.55, dash: '3 2' });
    f.stroke([at(cut + 0.2, -15 * w), at(cut + 0.24, 0), at(cut + 0.17, 13 * w)], 2.2, '#0c0604', { op: 0.7 });
  }
  const back = () => H.back && H.back(f, W, ha, s, T, ho), hand = () => { if (a.held) inCard(a.held, { fist: W, ang: ha, flip, s }); if (H.front) H.front(f, W, ha, s, T, ho); };
  back(); if (split) return hand; hand();
}
const KITchain = (p, w, o) => require('../../kit').chain(p, w, o);
// folds fan out of the elbow's crease and hang a little on the upper arm
function folds(f, g, r) {
  const { I, u, v, nu, nv, A, sharp, m } = g;
  if (sharp > 0.25) { const k = Math.min(1, 0.5 + sharp * 0.5);
    for (const [w, s, off, l, z] of [[u, -1, 0.1, 1.3, 3.2], [u, -1, 0.55, 0.9, 2.6], [v, 1, 0.12, 1.15, 2.8], [v, 1, 0.5, 0.7, 2.2]]) { const nn = w === u ? nu : nv, p = A(I, w, s * off * r, nn, r * 0.06), q = [p, A(p, w, s * r * 0.08, nn, r * l * 0.5 * k), A(p, w, s * r * 0.34, nn, r * l * k)]; f.stroke(q, z, INK, { taper: 'start' }); f.line(q.map(e => add(e, [-1.6, -1.8])), 1, '#e6dcc2', { op: 0.4 }); }
    f.line([A(g.I, m, r * 0.5, u, -r * 0.2), A(g.I, m, r * 1.1, u, 0)], 1.2, INK, { op: 0.45 }); }
  else for (const [w, s, o] of [[u, -0.3, 1], [v, 0.2, -1]]) { const nn = w === u ? nu : nv; f.stroke([A(g.I, w, s * r, nn, 2), A(g.I, w, s * r + 5, nn, r * 0.7), A(g.I, w, s * r + 3, nn, r * 1.15)], 2.4, INK, { taper: 'start' }); }
  // the armhole: a tuck under the shoulder
  const S0 = A(g.I, u, 0, nu, 0); void S0;
}

// man(C, pose, o, { n, f, chest, last }): the whole man, posed (pose: every bone but the arms), at o.at, o.scale, o.rot (0), o.mirror, o.hide.
// o.fore: [1, 1.3] = a forearm of true length for his head and upper arm (use it on every new card; left out: the old short one, so that finished cards keep their render).
// n, f: each arm, or null = the rig's own arm by pose. { to: [x, y] the fist's centre on the CARD (left out: where the rig's own pose has it, the near one on his hip), hand: 'fist' | 'open' | 'under' | 'pinch' | 'clasp' (+ span) | 'none', grip: angle on the card (degrees) of the
//   held thing's end on the thumb side (fist), inline: true = the thing runs on along the forearm, turn: degrees added to the hand, elbow: -1 bends it the other way, shift: [x, y] pushes the shoulder forward (10 at most), front: true (f only) = the
//   far arm lies over his chest, not behind it, top: true = over his head too, held(C, { fist, dir }) draws what he holds, in card points, between palm and fingers, w: thickness, s: hand unit, roll: where the sleeve ends on the forearm }
// both(C): a thing held in BOTH hands: drawn over both sleeves, then both hands close on it (needs f.front). chest(C): drawn on his chest, under both arms (front) ; last(C): over everything, still under his one glow.
// Returns { put(), J(bone), P(bone, p), n: { S, E, W, dn }, f: {...}, pinch(side), scale }: card points; ask them BEFORE put() to set props.
function man(C, pose, o, arms) {
  const cls = o.cls || 'alchemist', [mod, key, list] = figOf(cls), h = KD.hero(mod, key, Object.assign({}, pose), list), J = h.J, A0 = h.joint('pelvis'), sc = o.scale, r = (o.rot || 0) / D, sx = o.mirror ? -sc : sc;
  const map = p => { const x = (p[0] - A0[0]) * sx, y = (p[1] - A0[1]) * sc; return [o.at[0] + x * Math.cos(r) - y * Math.sin(r), o.at[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const inv = p => { const q = rot(sub(p, o.at), -r); return [q[0] / sx + A0[0], q[1] / sc + A0[1]]; }, T1 = `translate(${o.at[0]},${o.at[1]}) rotate(${o.rot || 0}) scale(${sx},${sc}) translate(${-A0[0]},${-A0[1]})`, T0 = `translate(${A0[0]},${A0[1]}) scale(${1 / sx},${1 / sc}) rotate(${-(o.rot || 0)}) translate(${-o.at[0]},${-o.at[1]})`;
  const R = { J: n => map(h.joint(n)), P: (b, p) => map(h.at(b, p)), map, inv, scale: sc, h };
  const solve = (side, a) => { if (!a) return null; a = Object.assign({ side }, a); if (!a.to) a.to = map(h.at('hand_' + side, side === 'n' ? J.hand_n.pivot : J.flask.pivot)); const [L1, L2, sg] = side === 'n' ? [110, 88, 1] : [118, 94, 1], t = inv(a.to), s0 = h.at('torso', J['upperarm_' + side].pivot); let S = s0, El, dn = 0;
    for (let i = 0; i < 3; i++) { const d0 = len(sub(t, S)), D0 = L1 + L2, st = Math.max(1, Math.min(a.stretch ?? 1.1, d0 / (D0 - 1))), l1 = L1 * st * ((a.fore || o.fore)?.[0] ?? 1), l2 = L2 * st * ((a.fore || o.fore)?.[1] ?? 1), d = Math.max(Math.abs(l1 - l2) + 2, Math.min(l1 + l2 - 0.5, d0)), th = Math.atan2(t[1] - S[1], t[0] - S[0]), al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); El = add(S, mul([Math.cos(th + al * sg * (a.elbow || 1)), Math.sin(th + al * sg * (a.elbow || 1))], l1)); dn = Math.max(0, d0 - l1 - l2);
      const u = norm(sub(El, S)); if (i < 2) S = add(s0, [u[0] * 5 + (a.shift?.[0] || 0), Math.min(0, u[1]) * 9 + (a.shift?.[1] || 0)]); }
    a.S = S; a.El = El; a.W = dn > 1 ? add(S, mul(norm(sub(t, S)), len(sub(t, S)) - dn)) : t; if (dn * sc > 4) console.warn(`  HY arm: ${side} falls ${Math.round(dn * sc)} px short`);
    if (a.grip != null) { const g = a.grip / D, p = inv(add(a.to, [Math.cos(g) * 50, Math.sin(g) * 50])), q = inv(a.to); a.gripFig = Math.atan2(p[1] - q[1], p[0] - q[0]); }
    return a; };
  const arm = { n: solve('n', arms.n), f: solve('f', arms.f) };
  for (const s of ['n', 'f']) if (arm[s]) { const a = arm[s]; R[s] = { S: map(a.S), E: map(a.El), W: map(a.W) }; }
  // where thumb and forefinger meet, for a pinch hand
  R.pinch = s => { const a = arm[s], ha = Math.atan2(a.W[1] - a.El[1], a.W[0] - a.El[0]) + (a.turn || 0) / D, u = a.s ?? (s === "f" ? 27 : 28); return map(HF(a.W, ha, u, !!a.flipHand)([PINCH])[0]); };
  // put(): all of him. put({ arms: true | 'n' | 'f' }): only his arms, what they hold, and his collar and head over their roots, inked but without a glow: for when something stands between his body and his hands
  R.put = (po = {}) => { if (!po.arms) for (const s of ['n', 'f']) if (arm[s]) arm[s].done = 0; if (po.arms) for (const s of ['n', 'f']) if (arm[s]) arm[s].done = po.arms === true || po.arms === s ? 0 : 1;
    let flt = 'fg' + C.id_(); const ink = '<feMorphology in="SourceAlpha" operator="dilate" radius="3.1" result="m0"/><feGaussianBlur in="m0" stdDeviation="1.1" result="m1"/><feComponentTransfer in="m1" result="d"><feFuncA type="linear" slope="3.4" intercept="-1.3"/></feComponentTransfer><feFlood flood-color="#120906"/><feComposite in2="d" operator="in" result="o"/>', hc = (/<filter id="fig"[\s\S]*?flood-color="(#[0-9a-fA-F]{6})" flood-opacity="([\d.]+)"/.exec(C.svg()) || [0, '#e1e9d7', '0.36']);   // the ink closed over small gaps and smoothed: no scraps, no ragged edge
    C.def(`<filter id="${flt}" x="-150%" y="-150%" width="400%" height="400%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="11" result="hd"/><feGaussianBlur in="hd" stdDeviation="7.7" result="hb"/><feFlood flood-color="${hc[1]}" flood-opacity="${hc[2]}"/><feComposite in2="hb" operator="in" result="halo0"/><feMorphology in="SourceAlpha" operator="dilate" radius="20" result="g1"/><feMorphology in="g1" operator="erode" radius="20" result="g2"/><feGaussianBlur in="g2" stdDeviation="1.6" result="g3"/><feComposite in="halo0" in2="g3" operator="out" result="halo"/>${ink}<feMerge><feMergeNode in="halo"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
    if (po.arms) { flt = 'fi' + C.id_(); C.def(`<filter id="${flt}" x="-20%" y="-20%" width="140%" height="140%">${ink}<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`); }
    C.def(h.defs); const f = new E.Fig(base(h.f.o.seed)); f.n = UID; UID += 4000; const T = n => n + h.f.o.seed;
    const chainT = b => { const c = []; while (b && J[b]) { c.unshift(b); b = J[b].parent; } return c.filter(k => pose[k]).map(k => `rotate(${pose[k]} ${J[k].pivot[0]} ${J[k].pivot[1]})`).join(' '); };
    const flush = () => { if (f.out.length) C.raw(`<g filter="url(#wob${h.f.o.seed})">${f.out.join('\n')}</g>`); f.out = []; C.def(f.defs.join('\n')); f.defs = []; };
    const inCard = (fn, x) => { flush(); C.raw(`<g transform="${T0}">`); fn(C, x && Object.assign({}, x, { fist: map(x.fist), dir: Math.atan2(Math.sin(x.ang + r), (o.mirror ? -1 : 1) * Math.cos(x.ang + r)) * D })); C.raw('</g>'); };
    const later = [], pair = !!arms.both, draw = s => { const a = arm[s]; if (!a || a.done) return; a.done = 1; const z = drawArm(f, T, a, a.S, a.El, a.W, inCard, pair); if (pair) later.push(z); flush(); if (pair && later.length === ['n', 'f'].filter(q => arm[q] && (!po.arms || po.arms === true || po.arms === q)).length) { inCard(arms.both); for (const h2 of later) h2(); flush(); } };
    K.lit(C, () => { C.raw(`<g transform="${T1}" filter="url(#${flt})">`);
      let past = false; for (const run of h.f.runs()) { const b = run.bone, side = (/^(upperarm|forearm|hand)_([nf])$/.exec(b) || [])[2] || (b === 'flask' ? 'f' : null);
        if (side === 'n') { if (arm.f && arm.f.front && !arm.f.top) { if (arms.chest) inCard(arms.chest); draw('f'); } if (arm.n && !arm.n.top) draw('n'); }
        if (side === 'f' && arm.f && !arm.f.front && !arm.f.top) draw('f');
        if (b === 'hand_n') past = true; if (side && (arm[side] || (o.hide || []).includes(b))) continue; if ((o.hide || []).includes(b)) continue; if (po.arms && (!past || po.head === false)) continue;
        const t = chainT(b); C.raw(t ? `<g transform="${t}">${run.body}</g>` : run.body); }
      if (arm.f && arm.f.top) draw('f'); if (arm.n && arm.n.top) draw('n');
      if (arms.last) inCard(arms.last); C.raw('</g>'); }, po.arms ? { dx: (o.lit?.dx ?? -7) * 0.25, dy: (o.lit?.dy ?? 5) * 0.4, rim: mix(o.lit?.rim || C.pal[3], '#5a4a38', 0.35) } : { solid: 1, ...(o.lit || {}) });
    return R; };
  return R;
}
// ironbark: bark grown over a whole arm, for man()'s `bare`: the arm's own shape (upper arm, bent elbow, forearm, wrist) with long oak ridges running down it, lens-shaped, lapping, deep furrows between, moss in them;
// what is left of the linen sleeve hangs in rags from the shoulder, split where the bark came up through it. at(t, o): t 0 shoulder .. 1 elbow .. 2 fist, o -1 .. 1 across (o 1 = outside the bend)
function barkMap(S, El, W, g, w = 1) { const u = g.u, v = g.v, R = 0.16, N = q => { const n = g.nu, m = g.nv; return norm([n[0] + (m[0] - n[0]) * q, n[1] + (m[1] - n[1]) * q]); };
  const c = t => t < 1 - R ? lerp(S, El, t) : t > 1 + R ? lerp(El, W, t - 1) : (() => { const q = (t - 1 + R) / (2 * R), a = lerp(S, El, 1 - R), b = lerp(El, W, R); return lerp(lerp(a, El, q), lerp(El, b, q), q); })();
  const hw = t => w * [[0, 25], [0.4, 27], [0.85, 24.5], [1.0, 26], [1.3, 27.5], [1.62, 21], [2, 18]].reduce((r, e, i, A) => (t >= e[0] && i < A.length - 1 && t <= A[i + 1][0]) ? e[1] + (A[i + 1][1] - e[1]) * (t - e[0]) / (A[i + 1][0] - e[0]) : r, 18);
  return (t, o) => add(c(t), mul(N(Math.max(0, Math.min(1, (t - 1 + R * 1.5) / (3 * R)))), o * hw(t))); }
function ironbark({ w = 1.06, seed = 3, end = 1.7, rows = 7, moss = 12, rags = 0.36, col = '#75593c' } = {}) { return (f, { S, El, W, T }) => {
  const g = bend(S, El, W, [26, 24, 18]), M = barkMap(S, El, W, g, w), r = E.rng(seed * 97 + 5), J = k => (r() - 0.5) * k, N = 26, edge = o => Array.from({ length: N + 1 }, (_, i) => { const t = -0.12 + (end + 0.12) * i / N; return M(t, o * (1 + (i % 3 ? 0.03 : -0.05) + J(0.07))); });
  // the limb itself, dark in its furrows, then the ridges: long, pointed both ways, each lapping the next toward the hand
  f.part([...edge(1), ...edge(-1).reverse()], { fill: '#2c1e13', light: '#4a3522', shadow: '#0e0805', shade: 0.2, maxShade: 9, k: 0.8, tex: T('mottle'), texOp: 0.5 });
  const L = []; for (let k = 0; k < rows; k++) { const o = -0.86 + 1.72 * k / (rows - 1); let t = -0.16 + (k % 2) * 0.1 + r() * 0.06; while (t < end - 0.06) { const l = 0.36 + r() * 0.34, t1 = Math.min(end + J(0.08) + 0.04, t + l); L.push([t, t1, o + J(0.08), 0.165 + r() * 0.045]); t = t1 - 0.05; } }
  L.sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]) || a[0] - b[0]);
  for (const [a, b, o, h] of L) { const q = (t, z) => { const e = a + (b - a) * t; return M(e, Math.max(-1.1, Math.min(1.1, o + z * h + Math.sin(e * 9 + o * 4) * 0.05))); }, s0 = J(0.3), s1 = J(0.3), c = mix(col, r() < 0.5 ? '#3c2a1a' : '#a88a62', r() * 0.3);
    f.part([[...q(0, s0), 1], q(0.16, -0.55 + J(0.2)), q(0.45, -0.9), q(0.8, -0.66 + J(0.2)), [...q(1, s1), 1], q(0.84, 0.6 + J(0.2)), q(0.52, 0.92), q(0.18, 0.6)], { fill: c, light: '#d8b88a', shadow: '#24170d', shade: 0.34, hi: 0.13, maxShade: 6, inkW: 1.1, inkHeavy: 2.2, k: 0.9, cast: false, tex: T('mottle'), texOp: 0.45 });
    f.line([q(0.2, -0.05 + J(0.3)), q(0.5, J(0.3)), q(0.78, J(0.3))], 0.9, '#20140b', { op: 0.65 }); if (r() < 0.5) f.line([q(0.3, 0.38), q(0.62, 0.34 + J(0.2))], 0.8, '#20140b', { op: 0.5 }); }
  for (let i = 0; i < moss; i++) { const t = 0.1 + r() * (end - 0.25), o = -0.95 + r() * 1.3, p = M(t, o); f.flat(ell(p, 2 + r() * 3, 1.4 + r() * 1.8, r() * 3, 8), r() < 0.5 ? '#8a9a62' : '#b4b68a', { op: 0.75 }); }
  if (rags) { const u = g.u, SH = { fill: SHIRT, tex: T('weave'), texOp: 0.5, maxShade: 14 }, n = 7, lo = Array.from({ length: n }, (_, i) => { const o = 1.12 - 2.24 * i / (n - 1), deep = i % 2 ? 0.1 + r() * 0.1 : -0.12 - r() * 0.05; return [...M(rags + deep, o), 1]; });
    f.part([M(-0.13, 0.6), M(-0.04, 1.06), M(rags * 0.5, 1.14), ...lo, M(rags * 0.5, -1.14), M(-0.04, -1.06), M(-0.13, -0.6), add(S, mul(u, -19))], Object.assign({ k: 0.8 }, SH));
    // two splits, the bark standing up through them
    for (const [t0, t1, o, h] of [[-0.02, 0.26, 0.34, 0.2], [0.1, 0.34, -0.42, 0.15]]) { f.flat([[...M(t0, o), 1], M(t0 + 0.08, o - h), M(t1 - 0.06, o - h * 0.8), [...M(t1, o), 1], M(t1 - 0.08, o + h), M(t0 + 0.07, o + h * 0.8)], '#140c06', { stroke: INK, sw: 1.6 }); f.part([[...M(t0 + 0.03, o + 0.02), 1], M(t0 + 0.1, o - h * 0.62), M(t1 - 0.08, o - h * 0.5), [...M(t1 - 0.02, o), 1], M(t1 - 0.09, o + h * 0.62), M(t0 + 0.09, o + h * 0.5)], { fill: col, light: '#d8b88a', shadow: '#24170d', shade: 0.34, maxShade: 6, inkW: 1, cast: false, tex: T('mottle'), texOp: 0.45 }); }
    for (let i = 1; i < n - 1; i += 2) f.line([M(rags - 0.02, 1.12 - 2.24 * i / (n - 1)), M(rags * 0.55, 1.0 - 2.0 * i / (n - 1))], 1, INK, { op: 0.6 }); } }; }
// piece: anything drawn with the rig's own engine on the card: fn(f, T, B, E) in local units, put at `at`, k times as large; glow: his halo and ink under it. For a boot, a fist through a slit, a loose glove
function piece(C, fn, { at = [0, 0], k = 1, mirror = false, rot: a = 0, glow = false, ground = 790, seed = 51, lit } = {}) { const f = new E.Fig(base(seed, { groundY: ground, grimeY: ground - 150 })); f.n = UID; UID += 4000; C.def(f.sharedDefs()); fn(f, n => n + seed, B, E); C.def(f.defs.join('\n')); K.lit(C, () => C.raw(`<g transform="translate(${at[0]},${at[1]}) rotate(${a}) scale(${mirror ? -k : k},${k})"${glow ? ' filter="url(#fig)"' : ''}><g filter="url(#wob${seed})">${f.out.join('\n')}</g></g>`), lit || {}); }
// gloveOut: a gauntlet and hand alone, from q (hidden) to the fist at p, card points; hand and grip as in man()
function gloveOut(C, q, p, { hand = 'fist', grip = null, k = 1.2, cut = 0.35, s = 28, mirror = false, held, turn = 0, w = 1, flipHand = false, lit } = {}) { const t = x => [(mirror ? -x[0] : x[0]) / k, x[1] / k]; piece(C, (f, T) => drawArm(f, T, { side: 'n', hand, cut, s, w, turn, flipHand, bare: () => 0, gripFig: grip == null ? null : (mirror ? Math.PI - grip / D : grip / D) }, t(q), t(q), t(p), () => held && held(C)), { k, mirror, lit }); }
// horn4: a drinking horn, one smooth curve from its mouth m to its tip e, bowed by `bow` px to the left of the way m -> e; w its width at the mouth. A dark-bronze band and an open mouth with mead in it. at(t): the point along it
function horn4(C, m, e, w, bow, { col = '#c09a66' } = {}) { const { f: ff, smooth, INK: I } = K, l = Math.hypot(e[0] - m[0], e[1] - m[1]), u = [(e[0] - m[0]) / l, (e[1] - m[1]) / l], n = [u[1], -u[0]], q = t => { const b = bow * Math.sin(Math.PI * Math.min(1, t * 0.5 + t * t * 0.5)), x = t * l; return [m[0] + u[0] * x + n[0] * b, m[1] + u[1] * x + n[1] * b]; }, P = Array.from({ length: 31 }, (_, i) => q(i / 30)), N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(30, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }), W = i => w / 2 * (1 - 0.93 * Math.pow(i / 30, 1.15)) + 1.2, o = (i, k) => [P[i][0] + N[i][0] * W(i) * k, P[i][1] + N[i][1] * W(i) * k], d = smooth([...P.map((_, i) => o(i, 1)), ...P.map((_, i) => o(i, -1)).reverse()], true, 0.8), id = 'hn' + C.id_(), low = N[8][1] > 0 ? 1 : -1;
  C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C.raw(`<path d="${d}" fill="${col}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${smooth(P.map((_, i) => o(i, low * 0.8)), false)}" fill="none" stroke="#3a2210" stroke-width="${ff(w * 0.42)}" opacity="0.55" filter="url(#soft)"/><path d="${smooth(P.slice(17), false)}" fill="none" stroke="#1e120a" stroke-width="${ff(w * 0.5)}" opacity="0.6" filter="url(#soft)"/><path d="${smooth(P.slice(2, 26).map((_, i) => o(i + 2, -low * 0.5)), false)}" fill="none" stroke="#fff0d0" stroke-width="${ff(w * 0.09)}" opacity="0.8" stroke-linecap="round"/>`);
  for (const k of [-0.1, 0.35]) C.raw(`<path d="${smooth(P.slice(1, 27).map((_, i) => o(i + 1, low * k)), false)}" fill="none" stroke="#5a3a1c" stroke-width="1.6" opacity="0.55"/>`); C.raw('</g>');
  const an = Math.atan2(N[0][1], N[0][0]) * D; for (const [i, z] of [[3, 0.2], [11, 0.11]]) C.raw(`<path d="M${o(i, 1.06).map(ff)}L${o(i, -1.06).map(ff)}" stroke="${I}" stroke-width="${ff(w * z + 5)}"/><path d="M${o(i, 1.02).map(ff)}L${o(i, -1.02).map(ff)}" stroke="#7a5a2c" stroke-width="${ff(w * z)}"/><path d="M${o(i, 0.1 * low).map(ff)}L${o(i, -0.8 * low).map(ff)}" stroke="#e8c47c" stroke-width="${ff(w * z * 0.3)}"/>`);
  C.raw(`<ellipse cx="${ff(P[0][0])}" cy="${ff(P[0][1])}" rx="${ff(w * 0.53)}" ry="${ff(w * 0.2)}" transform="rotate(${ff(an)} ${ff(P[0][0])} ${ff(P[0][1])})" fill="#2a1408" stroke="${I}" stroke-width="4.5"/><ellipse cx="${ff(P[0][0])}" cy="${ff(P[0][1])}" rx="${ff(w * 0.45)}" ry="${ff(w * 0.13)}" transform="rotate(${ff(an)} ${ff(P[0][0])} ${ff(P[0][1])})" fill="#c87a24"/>`);
  return { at: t => P[Math.round(t * 30)], dir: t => { const i = Math.min(29, Math.round(t * 30)); return Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) * D; } }; }
// lay: a drawn place behind a card, in a light of its own: fn(C) the place; flip: mirrored; wash: [colour, opacity] over all of it; pool: [x, y, r, colour, strength] a warmer patch where the figures stand; dim: how dark the corners go
function lay(C, fn, { flip = false, wash, pool, dim = 0.45, soften = 0 } = {}) { const { f: ff } = K, id = 'ly' + C.id_(); if (soften) C.def(`<filter id="${id}s" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1200" height="700"><feGaussianBlur stdDeviation="${soften}"/></filter>`); C.raw(`<g${soften ? ` filter="url(#${id}s)"` : ''}><g${flip ? ' transform="translate(1120,0) scale(-1,1)"' : ''}>`); fn(C); C.raw('</g></g>');
  if (wash) C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="${wash[0]}" opacity="${wash[1]}"/>`); if (pool) { C.def(`<radialGradient id="${id}p" gradientUnits="userSpaceOnUse" cx="${pool[0]}" cy="${pool[1]}" r="${pool[2]}"><stop offset="0" stop-color="${pool[3]}" stop-opacity="${pool[4]}"/><stop offset="1" stop-color="${pool[3]}" stop-opacity="0"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id}p)"/>`); }
  C.def(`<radialGradient id="${id}v" cx="0.5" cy="0.48" r="0.72"><stop offset="0.45" stop-color="#050403" stop-opacity="0"/><stop offset="1" stop-color="#050403" stop-opacity="${dim}"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id}v)"/>`); void ff; }
// dispensary (al_reagent): the back wall of an apothecary by lamplight: dark green boards, three long shelves of bottles and crocks, a row of small labelled drawers under them, a brass lamp on a chain at the left, the counter's edge across the front
function dispensary(C, { seed = 5 } = {}) { const A = require('./parts_al'), PV = require('./parts_pv'), { f: ff, INK: I } = K, r = PV.rng11(seed); C.def('<linearGradient id="dpw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c4a38"/><stop offset="0.55" stop-color="#2a3629"/><stop offset="1" stop-color="#141b15"/></linearGradient>'); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="url(#dpw)"/>');
  for (let x = -10; x < 1130; x += 74) C.raw(`<path d="M${x},-10V640" stroke="#0a0e0a" stroke-width="4"/><path d="M${x + 4},-10V640" stroke="#7a8a68" stroke-width="1.6" opacity="${ff(0.4 * Math.max(0.1, 1 - x / 1000))}"/>`);
  PV.halo(C, [150, 150], 420, 0.55, '#ffce84'); [92, 214, 336].forEach((y, i) => A.shelf(C, -20, 1140, y, { seed: 3 + i * 4, lx: -1, k: [0.94, 1.0, 1.04][i], warm: 1, gap: 12 }));
  const w = 86, y0 = 372, h = 62; for (let j = 0; j < 2; j++) for (let i = -1; i < 14; i++) { const x = i * w + 4, y = y0 + j * h, k = Math.max(0.28, 1 - Math.hypot(x - 150, y - 150) / 1050), c = `rgb(${[126, 88, 54].map(v => Math.round(v * k * (0.85 + r() * 0.2)))})`; C.raw(`<rect x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" fill="${c}" stroke="${I}" stroke-width="3.4"/><path d="M${x + 4},${y + 4}h${w - 14}" stroke="#e8bc80" stroke-width="2" opacity="${ff(k * 0.55)}"/><rect x="${x + 22}" y="${y + 12}" width="36" height="13" fill="#d8caa4" opacity="${ff(k)}" stroke="${I}" stroke-width="1.6"/><path d="M${x + 27},${y + 18}h${ff(14 + r() * 12)}" stroke="#4a3a24" stroke-width="1.8" opacity="0.7"/><circle cx="${x + 40}" cy="${y + 39}" r="5.4" fill="#b89450" stroke="${I}" stroke-width="2"/>`); }
  C.raw(`<path d="M150,-10V92" stroke="${I}" stroke-width="5"/><path d="M150,-10V92" stroke="#a88444" stroke-width="2.4" stroke-dasharray="7 4"/>`); C.raw(`<path d="M118,112L128,92H172L182,112Z" fill="#a8843c" stroke="${I}" stroke-width="4"/><path d="M124,112H176L168,168H132Z" fill="#ffe8a8" stroke="${I}" stroke-width="3.4"/><path d="M150,162Q138,146 150,124Q162,146 150,162Z" fill="#fffdf0"/><rect x="126" y="166" width="48" height="11" fill="#a8843c" stroke="${I}" stroke-width="3.4"/>`); PV.halo(C, [150, 142], 130, 0.8, '#ffe0a0');
  C.raw('<rect x="-10" y="496" width="1140" height="140" fill="#000" opacity="0.4"/>'); PV.fbar(C, [[-30, 590], [1150, 590]], 60, { pal: { base: '#6a4a2e', dark: '#1a0f07', lite: '#a87c50', edge: '#ffd8a0' }, t: 12, grain: 14, seed: 8 }); }
module.exports = { lay, dispensary, horn4, piece, gloveOut, man, drawArm, bend, folds, finger, barkMap, ironbark, HF, HANDS, PINCH, chain: KITchain, SHIRT, GLOVE };
