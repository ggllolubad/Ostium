'use strict';
// Blind Spot (redo: the decoy reads as a hooded cloak). Chain: a foe brings its cleaver down on what it takes for the
// Oracle -> it is her empty cloak, dressed on a pole like a scarecrow: a crossbar for shoulders, a straw sack for a
// head, the hood fallen forward over the sack, the sleeves hanging empty, the front hanging open on the bare pole ->
// the blade bites the empty hood -> she crouches low beside it, in the blow's blind spot, untouched (a hero dodges the
// next hit and gains Ward).
// Anchor: her far fist (rig, solved low before her with its grip axis leaning up toward the foe). The pole lies in the
// fist along that axis (R.gripAxis); the crossbar is lashed square across the pole at Ls up it; the sack is the pole's
// top. The cloak is built on those three measured points: it lies over the bar's ends (shoulders) and the sack (hood),
// and everything below the shoulders hangs plumb (gravity), not along the leaning pole. The foe's cleaver arm is solved
// so the middle of its edge lands on the hood's crown (O.foeBladeAt, edge); the cut is drawn round that edge.
// Layers: floor -> the Oracle crouched (cut at the frame's foot) -> the pole -> the dark inside of the cloak (seen
// through its open front, the pole running down it) -> the back of the cloak -> the far sleeve -> the body's front
// panels -> the near sleeve -> the hood over the sack -> her fist again over the pole -> the foe -> its blade in steel
// -> the cut's lips over the edge, wool fibres off it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_blind_spot';
  const C = hy.card(id, { land: [760, 200] }); P.inkDefs(C);
  O.flags(C, 330, { vp: [560, -300], lp: [520, 520], lr: 520, col: '#6a6258', lop: 0.4 });
  // the Oracle crouched low at the left, ducked away from the blow (leaning back, head bowed); her far fist low before
  // her holds the pole leaning a little toward the foe
  const o = { at: [250, 610], scale: 1.12, hide: ['hourglass', 'robe_front', 'foot_n', 'foot_f'], hand: 'hand_f' };
  const base = { torso: -10, head: 24, upperarm_n: 30, forearm_n: 70, hand_n: 0, hand_f: 0 };
  const tF = [400, 520], want = O.norm([0.2, -1]);
  const bf = O.reach(C, base, 'f', tF, o, { ua: [-120, 60], fa: [-100, 40], score: R => { const ax = R.gripAxis('f'); return 300 * (1 - (ax[0] * want[0] + ax[1] * want[1])); } }), R = O.hero(C, bf.pose, o);
  const fist = R.fist('f'), ax = R.gripAxis('f'), up = ax, bu = [-ax[1], ax[0]];   // bu: across the pole, to the right
  const at = (L, x = 0) => [fist[0] + ax[0] * L + bu[0] * x, fist[1] + ax[1] * L + bu[1] * x];
  const Ls = 300, Sh = at(Ls), Hd = at(Ls + 52), top = at(Ls + 80), butt = at(-60), hw = 74;
  const A = at(Ls - 18, -hw), B = at(Ls - 18, hw), hem = Sh[1] + 238;
  R.put();
  // the pole: ash wood, lit and shaded sides, grain; drawn whole (the cloak covers its upper part)
  const pole = (a, b, w = 6) => { const n = bu, q = [[a[0] + n[0] * w, a[1] + n[1] * w], [b[0] + n[0] * w * 0.85, b[1] + n[1] * w * 0.85], [b[0] - n[0] * w * 0.85, b[1] - n[1] * w * 0.85], [a[0] - n[0] * w, a[1] - n[1] * w]];
    C.raw(`<path d="${O.D(q, true)}" fill="#7a5a36" stroke="#140a06" stroke-width="2.4" stroke-linejoin="round"/><path d="${O.D([[a[0] + n[0] * 2.5, a[1] + n[1] * 2.5], [b[0] + n[0] * 2, b[1] + n[1] * 2]])}" stroke="#d8b888" stroke-width="1.8" opacity="0.75"/><path d="${O.D([[a[0] - n[0] * 3, a[1] - n[1] * 3], [b[0] - n[0] * 2.6, b[1] - n[1] * 2.6]])}" stroke="#3a2614" stroke-width="2.4" opacity="0.7"/>`); };
  pole(butt, top);
  // ---- the cloak
  const wool = '#56463a', dark = '#241a14', lite = '#8c7660', inside = '#120c0a';
  const g = C.lin(dark, lite, 0, [[0, dark], [0.45, wool], [1, lite]]);
  const wv = O.weave(C, '#0a0604', 0.22, 5);
  const plumb = (p, dy, dx = 0) => [p[0] + dx, p[1] + dy];
  // the body: from the shoulders (over the bar's ends) down to a hem that hangs in pleats; the sides flare a little
  // sloped shoulders over the bar's ends, the sides flaring out to a hem that hangs in soft uneven pleats
  const sL = [A[0] - 6, A[1] + 10], sR = [B[0] + 6, B[1] + 10], hL = [Sh[0] - 118, hem], hR = [Sh[0] + 122, hem + (B[1] - A[1]) * 0.3];
  const wav = [-2, 7, 1, 10, -1, 5, 2, 9, 0, 6, 3, 8, -1];
  const hemPts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, p = O.lerp(hL, hR, t); hemPts.push([p[0], p[1] + wav[k]]); }
  const bodyOut = [at(Ls + 4, -20), at(Ls - 4, -50), [A[0] + 6, A[1] - 8], sL, plumb(sL, 70, -14), plumb(hL, -70, 8), ...hemPts, plumb(hR, -70, -8), plumb(sR, 70, 14), sR, [B[0] - 6, B[1] - 8], at(Ls - 4, 50), at(Ls + 4, 20)];
  // the open front: a dark gap from the clasp at the throat widening to the hem, the bare pole inside it
  const clasp = at(Ls - 14), gapT = clasp, gapL = [hemPts[5][0], hemPts[5][1] - 4], gapR = [hemPts[7][0], hemPts[7][1] - 4];
  O.litG(C, () => {
    C.raw(`<path d="${smooth(bodyOut, true, 0.6)}" fill="${g}" stroke="#0c0806" stroke-width="2.6" stroke-linejoin="round"/>`);
    C.raw(`<path d="${smooth(bodyOut, true, 0.6)}" fill="${wv}"/>`);
    // the gap and the pole in it
    const gp = [gapT, [gapT[0] - 10, gapT[1] + 60], [gapL[0] + 4, gapL[1] - 40], gapL, gapR, [gapR[0] - 2, gapR[1] - 40], [gapT[0] + 12, gapT[1] + 60]];
    C.raw(`<path d="${smooth(gp, true, 0.5)}" fill="${inside}" stroke="#0c0806" stroke-width="2"/>`);
    { const cid = 'gp' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(gp, true, 0.5)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})" opacity="0.8">`); pole(at(0), at(Ls), 5.5); C.raw('</g>'); }
    // the front panels' edges: lit lips folding back at the gap
    C.raw(`<path d="${smooth([gapT, [gapT[0] - 10, gapT[1] + 60], [gapL[0] + 4, gapL[1] - 40], gapL], false, 0.5)}" fill="none" stroke="${lite}" stroke-width="3" opacity="0.55"/>`);
    C.raw(`<path d="${smooth([gapT, [gapT[0] + 12, gapT[1] + 60], [gapR[0] - 2, gapR[1] - 40], gapR], false, 0.5)}" fill="none" stroke="#c0a888" stroke-width="3" opacity="0.6"/>`);
    // drape: U-shaped folds sagging between the shoulders, then long pleats falling plumb to the hem
    for (const [k, dep] of [[0.3, 46], [0.55, 80]]) { const a = O.lerp(sL, A, k), b = O.lerp(sR, B, k), m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + dep];
      C.raw(`<path d="M${f(a[0])},${f(a[1] + 8)}Q${f(m[0] - 30)},${f(m[1])} ${f(clasp[0] - 8)},${f(m[1] - 10)}" fill="none" stroke="${dark}" stroke-width="4" opacity="0.6" stroke-linecap="round"/><path d="M${f(b[0])},${f(b[1] + 8)}Q${f(m[0] + 30)},${f(m[1])} ${f(clasp[0] + 10)},${f(m[1] - 10)}" fill="none" stroke="${dark}" stroke-width="4" opacity="0.6" stroke-linecap="round"/>`);
      C.raw(`<path d="M${f(b[0] - 4)},${f(b[1] + 14)}Q${f(m[0] + 34)},${f(m[1] + 8)} ${f(clasp[0] + 14)},${f(m[1] - 2)}" fill="none" stroke="${lite}" stroke-width="2.4" opacity="0.5" stroke-linecap="round"/>`); }
    for (const k of [1, 3, 9, 11]) { const b = hemPts[k], t0 = k / 12, a = [O.lerp(sL, sR, t0)[0] + (t0 - 0.5) * 10, Sh[1] + 70];
      P.dry(C, [a, O.lerp(a, b, 0.5), [b[0], b[1] - 6]], 4, dark, { dry: 0.4, body: true, op: 0.65, bristles: 2 });
      const c = [b[0] + 9, b[1] - 8]; P.dry(C, [[a[0] + 8, a[1] + 30], O.lerp([a[0] + 8, a[1] + 30], c, 0.5), c], 2.6, lite, { dry: 0.5, body: true, op: 0.4, bristles: 2 }); }
    // the hem: a shadowed turned edge
    C.raw(`<path d="${smooth(hemPts, false, 0.5)}" fill="none" stroke="${dark}" stroke-width="5" opacity="0.7"/>`);
    // the sleeves, hanging empty from the shoulders: limp tubes, a little bent at the elbow, flattened cuffs
    const sleeve = (s0, side) => { const e = [s0[0] + side * 14, s0[1] + 96], c = [s0[0] + side * 16, s0[1] + 186], w0 = 20, w1 = 27;
      const L = [[s0[0] - w0, s0[1]], [e[0] - w0 - 2, e[1]], [c[0] - w1, c[1]]], Rr = [[c[0] + w1, c[1] + 4], [e[0] + w0 + 2, e[1]], [s0[0] + w0, s0[1]]];
      const out = [...L, ...Rr, [s0[0], s0[1] - 12]];
      const sg = C.lin(side < 0 ? dark : wool, side < 0 ? wool : lite, 0);
      C.raw(`<path d="${smooth(out, true, 0.5)}" fill="${sg}" stroke="#0c0806" stroke-width="2.4" stroke-linejoin="round"/><path d="${smooth(out, true, 0.5)}" fill="${wv}"/>`);
      // creases at the elbow, a lit crown along the upper arm
      C.raw(`<path d="M${f(e[0] - 18)},${f(e[1] - 6)}q14,10 34,2M${f(e[0] - 16)},${f(e[1] + 10)}q12,8 30,0" fill="none" stroke="${dark}" stroke-width="3" opacity="0.65"/>`);
      C.raw(`<path d="M${f(s0[0] + side * 8)},${f(s0[1] + 4)}L${f(e[0] + side * 12)},${f(e[1] - 10)}" stroke="${lite}" stroke-width="2.4" opacity="${side > 0 ? 0.55 : 0.3}"/>`);
      // the cuff: the empty mouth, flattened, dark inside
      C.raw(`<path d="M${f(c[0] - w1 + 2)},${f(c[1] - 2)}Q${f(c[0])},${f(c[1] + 12)} ${f(c[0] + w1 - 2)},${f(c[1] + 2)}Q${f(c[0])},${f(c[1] + 4)} ${f(c[0] - w1 + 2)},${f(c[1] - 2)}Z" fill="${inside}" stroke="#0c0806" stroke-width="1.6"/>`);
      C.raw(`<path d="M${f(c[0] - w1)},${f(c[1] - 10)}Q${f(c[0])},${f(c[1] - 2)} ${f(c[0] + w1)},${f(c[1] - 6)}" fill="none" stroke="${dark}" stroke-width="3" opacity="0.7"/>`); };
    sleeve([A[0] - 2, A[1] + 8], -1); sleeve([B[0] + 2, B[1] + 8], 1);
    // the clasp at the throat: a dull bronze ring and pin
    C.raw(`<circle cx="${f(clasp[0])}" cy="${f(clasp[1])}" r="9" fill="none" stroke="#120a06" stroke-width="6"/><circle cx="${f(clasp[0])}" cy="${f(clasp[1])}" r="9" fill="none" stroke="#8a6a3a" stroke-width="3"/><path d="M${f(clasp[0] - 12)},${f(clasp[1] + 4)}L${f(clasp[0] + 12)},${f(clasp[1] - 4)}" stroke="#b08a4e" stroke-width="2.2"/>`);
  });
  // ---- the hood, fallen forward over the sack: a cowl round the sack with its peak flopped forward (toward the foe),
  // the opening turned down-right, dark inside with the sack's burlap showing (no face)
  const crown = [Hd[0] - 4, Hd[1] - 58];
  const hood = [[Sh[0] - 52, Sh[1] + 2], [Hd[0] - 62, Hd[1] + 6], [Hd[0] - 50, Hd[1] - 40], crown, [Hd[0] + 40, Hd[1] - 46], [Hd[0] + 68, Hd[1] - 16], [Hd[0] + 80, Hd[1] + 22], [Hd[0] + 66, Hd[1] + 40], [Hd[0] + 40, Hd[1] + 34], [Sh[0] + 44, Sh[1] + 6]];
  const mouth = [[Hd[0] + 2, Hd[1] + 6], [Hd[0] + 30, Hd[1] - 4], [Hd[0] + 60, Hd[1] + 14], [Hd[0] + 64, Hd[1] + 38], [Hd[0] + 34, Hd[1] + 50], [Hd[0] + 6, Hd[1] + 38]];
  O.litG(C, () => {
    const hg = C.lin(dark, lite, -40, [[0, dark], [0.5, wool], [1, lite]]);
    C.raw(`<path d="${smooth(hood, true, 0.6)}" fill="${hg}" stroke="#0c0806" stroke-width="2.6" stroke-linejoin="round"/><path d="${smooth(hood, true, 0.6)}" fill="${wv}"/>`);
    C.raw(`<path d="${smooth(mouth, true, 0.6)}" fill="${inside}" stroke="#0c0806" stroke-width="2"/>`);
    // the sack just inside the mouth, deep in shadow (a dull burlap curve, no features), and straw poking out under it
    const cid = 'mo' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(mouth, true, 0.6)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><ellipse cx="${f(Hd[0] + 22)}" cy="${f(Hd[1] + 30)}" rx="30" ry="30" fill="#5a4628"/><ellipse cx="${f(Hd[0] + 30)}" cy="${f(Hd[1] + 22)}" rx="16" ry="12" fill="#7a6240" opacity="0.7"/><path d="M${f(Hd[0] + 46)},${f(Hd[1] + 2)}q-8,30 -2,58" fill="none" stroke="#2a2010" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M${f(Hd[0] - 4)},${f(Hd[1] + 6)}Q${f(Hd[0] + 30)},${f(Hd[1] - 6)} ${f(Hd[0] + 64)},${f(Hd[1] + 16)}L${f(Hd[0] + 64)},${f(Hd[1] + 4)}L${f(Hd[0] - 4)},${f(Hd[1] - 6)}Z" fill="#000" opacity="0.5"/></g>`);
    for (const [dx, a, L] of [[44, 70, 13], [52, 52, 10]]) { const p = [Hd[0] + dx, Hd[1] + 44], t = a * Math.PI / 180; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(Math.cos(t) * L)},${f(Math.sin(t) * L)}" stroke="#1a1208" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(p[0])},${f(p[1])}l${f(Math.cos(t) * L)},${f(Math.sin(t) * L)}" stroke="#c8a860" stroke-width="2" stroke-linecap="round"/>`); }
    // the hood's folds: the brim's thick lit lip over the mouth, a crease from the crown down the back, gathers at the neck
    C.raw(`<path d="${smooth([[Hd[0] - 2, Hd[1] + 30], [Hd[0] + 2, Hd[1] + 4], [Hd[0] + 30, Hd[1] - 8], [Hd[0] + 64, Hd[1] + 12]], false, 0.6)}" fill="none" stroke="${lite}" stroke-width="3.5" opacity="0.5" stroke-linecap="round"/>`);
    C.raw(`<path d="${smooth([crown, [Hd[0] - 30, Hd[1] - 14], [Hd[0] - 40, Hd[1] + 20], [Sh[0] - 30, Sh[1] - 4]], false, 0.6)}" fill="none" stroke="${dark}" stroke-width="3.6" opacity="0.6" stroke-linecap="round"/>`);
    for (const dx of [-22, -4, 16]) C.raw(`<path d="M${f(Sh[0] + dx)},${f(Sh[1] - 4)}q4,-14 -2,-26" fill="none" stroke="${dark}" stroke-width="2.6" opacity="0.55"/>`);
  });
  R.over(['hand_f'], true);
  // the foe at the right, the middle of its cleaver's edge on the hood's crown
  // (hy.foe's own cleaver keeps its edge on the side away from a downward stroke, so the foe is drawn bare-handed and
  // its cleaver drawn here with the edge leading: the forearm is searched so the edge's middle lands on the target and
  // the edge faces down)
  const tgt = [crown[0] + 12, crown[1] + 8], wantDn = O.norm([-0.42, 0.9]), el = [-96, -640]; let best = null;
  for (let a2 = -180; a2 <= 180; a2 += 2) for (let L = 70; L <= 140; L += 5) { const r = a2 * Math.PI / 180, F = [el, [el[0] + Math.cos(r) * L, el[1] + Math.sin(r) * L]], m = hy.foe(C, 'hack', { at: [760, 640], h: 520, F, weapon: 'none', measure: true }),
    u = O.norm([m.hand[0] - m.elbow[0], m.hand[1] - m.elbow[1]]), dn = [u[1], -u[0]], s2 = 520 / 600, q = [m.hand[0] + (u[0] * 72 + dn[0] * 39) * s2, m.hand[1] + (u[1] * 72 + dn[1] * 39) * s2];
    const d = Math.hypot(q[0] - tgt[0], q[1] - tgt[1]) + 160 * (1 - (dn[0] * wantDn[0] + dn[1] * wantDn[1])); if (!best || d < best.d) best = { d, F }; }
  const Fm = Object.assign(hy.foe(C, 'hack', { at: [760, 640], h: 520, F: best.F, weapon: 'none', hand: 'grip' }), { s: 520 / 600, miss: best.d });
  P.ground(C, 760, 110, 640, 0.45);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_bs.txt', JSON.stringify({ fist, ax, top, crown, miss: Fm.miss, d: bf.d, head: R.bbox('head') }));
  // the blade again as steel over its dark silhouette (hy.foe's cleaver: hand + u*0..112, n*-7..44, scaled by s), its
  // edge sunk in the hood; the wool's split lips drawn over the edge
  { const s2 = Fm.s, u = O.norm([Fm.hand[0] - Fm.elbow[0], Fm.hand[1] - Fm.elbow[1]]), n = [u[1], -u[0]], w = Fm.hand, P2 = (a, b) => [w[0] + (u[0] * a + n[0] * b) * s2, w[1] + (u[1] * a + n[1] * b) * s2];
    const bl = [P2(0, -7), P2(100, -7), P2(112, 44), P2(34, 40), P2(0, 8)];
    C.raw(`<path d="${O.D(bl, true)}" fill="#7c8088" stroke="#0e0a0c" stroke-width="2.4" stroke-linejoin="round"/><path d="${O.D([P2(6, -3), P2(98, -3)])}" stroke="#d8dce2" stroke-width="2" opacity="0.8"/><path d="${O.D([P2(30, 30), P2(108, 34), P2(112, 44), P2(34, 40)], true)}" fill="#2a2630" opacity="0.55"/>`);
    // its wooden handle, and the foe's fist closed over it
    C.raw(`<path d="${O.D([P2(4, -6), P2(-46, -5), P2(-46, 6), P2(4, 6)], true)}" fill="#5a3a22" stroke="#0e0a0c" stroke-width="2.4" stroke-linejoin="round"/>`); hy.regrip(C, P2(-14, 0), u);
    // the edge sunk in the wool: the hood drawn again over the blade's last few px, beyond the edge line
    { const cid = 'bite' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${O.D([P2(-10, 30), P2(140, 32), P2(140, 80), P2(-10, 80)], true)}"/></clipPath>`);
      C.raw(`<g clip-path="url(#${cid})"><path d="${smooth(hood, true, 0.6)}" fill="${C.lin(dark, lite, -40, [[0, dark], [0.5, wool], [1, lite]])}"/><path d="${smooth(hood, true, 0.6)}" fill="${wv}"/></g>`); }
    // the cut: a dark split where the steel goes in, the wool puckered and creased away from both ends of it
    const e0 = P2(26, 31), e1 = P2(114, 33), m = O.lerp(e0, e1, 0.5);
    C.raw(`<path d="${O.D([[e0[0] - n[0] * 3, e0[1] - n[1] * 3], [m[0] - n[0] * 4, m[1] - n[1] * 4], [e1[0] - n[0] * 3, e1[1] - n[1] * 3], [e1[0] + n[0] * 5, e1[1] + n[1] * 5], [m[0] + n[0] * 7, m[1] + n[1] * 7], [e0[0] + n[0] * 5, e0[1] + n[1] * 5]], true)}" fill="#0c0806"/>`);
    C.raw(`<path d="${O.D([[e0[0] + n[0] * 6, e0[1] + n[1] * 6], [m[0] + n[0] * 8, m[1] + n[1] * 8], [e1[0] + n[0] * 6, e1[1] + n[1] * 6]])}" fill="none" stroke="${lite}" stroke-width="2.4" opacity="0.75"/>`);
    for (const [q, d] of [[e0, [-0.9, 0.5]], [e0, [-0.6, 0.9]], [e1, [0.9, 0.5]], [e1, [0.4, 1]]]) { const a2 = [q[0] + n[0] * 6, q[1] + n[1] * 6]; P.dry(C, [a2, [a2[0] + d[0] * 12, a2[1] + d[1] * 12], [a2[0] + d[0] * 24, a2[1] + d[1] * 24]], 2.6, dark, { dry: 0.4, body: true, op: 0.7, bristles: 2 }); }
    // a few torn wool fibres springing off the ends of the cut
    for (const [q, d] of [[e0, [-1, -0.3]], [e1, [1, -0.2]], [e1, [0.8, -0.6]]]) P.dry(C, [q, [q[0] + d[0] * 7, q[1] + d[1] * 7], [q[0] + d[0] * 14, q[1] + d[1] * 14]], 1.6, '#9a8466', { dry: 0.6, body: true, op: 0.75, bristles: 2 }); }
  C._R = R; return C.svg();
};
