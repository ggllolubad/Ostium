'use strict';
// Hurled Pitch. Chain: the alchemist has swung the long iron ladle up two-handed and stopped it dead high in front of
// him, leaning back against it -> the burning pitch has left the tipped-forward bowl over its lip: a thin strand at
// the lip that opens wider as it flies, twists, and tears into ropes and drops as it comes down -> its leading body has
// slapped onto the foe's chest and runs down the cloak, alight (Deal 4, Apply 1 Fire). It burns as it flies: short
// flames trail back off its ropes (embers orange, never red).
// Anchors: the far fist is solved onto a point high in front of the shoulder; the ladle's line runs from the far fist
// back down through the near fist (solved onto that line, 118 px behind), so both fists are on the handle; the bowl
// is drawn at the handle's front end with its mouth facing along the swing; the pitch starts on the bowl's lip
// (computed from the bowl's own ellipse) and ends on a point of the foe's own front outline; the tar on the foe is
// clipped to the foe; the flames stand on the pitch's upper edge and on the splat.
// Layers: foe -> tar splat and runs on the cloak -> its fire -> eyes -> the alchemist -> the ladle's handle -> both
// fists over it -> the bowl (outside, rim, inside with its last pitch) -> the flying pitch -> flames trailing off it.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
const M = require('../parts_al4'), A3 = require('../parts_al3');
module.exports = () => {
  const C = hy.card('al_hurled_pitch', { land: [830, 300] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  // a cobbled inn yard after dark, windows lit behind, the kettle he ladled it from smoking over its fire between them
  M.lay(C, () => require('../parts_bm').innYard(C, { seed: 8, gy: 392, p: [640, 556, 250, 22] }), { flip: true, wash: ['#0c1020', 0.5], pool: [560, 450, 330, '#ff9a48', 0.36], dim: 0.55 });
  { const A2 = require('../parts_al2'), c = [560, 520], IR = { col: '#3a3634', dark: '#0c0a09', lite: '#a07a5c', w: 4, lx: 1, bounce: '#ff8a30', kb: 0.7 }; A2.shadow(C, c[0], c[1] + 12, 120, 13, 0.7); for (const x of [-40, 40]) require('../parts_pv').fbar(C, [[c[0] - x - 26, c[1] + 8], [c[0] + x + 20, c[1] - 2]], 15, { pal: { base: '#4a3422', dark: '#120b06', lite: '#8a6038', edge: '#ffc070' }, t: 5, grain: 4, seed: 40 + x });
    const HT = ['#963c10', '#dc7420', '#f8b450', '#fff0c0']; A.blazeAlong(C, [[c[0] - 44, c[1] + 2], [c[0], c[1] - 4], [c[0] + 44, c[1] + 2]], 52, 26, { n: 14, seed: 5, lean: 2, spread: 14, stops: [[0, ...HT], [1, ...HT]] });
    for (const x of [-62, 62]) A.tube(C, [[c[0] + x * 0.9, c[1] - 74], [c[0] + x * 1.1, c[1] + 8]], 9, 8, IR); const v = A.lathe(C, [c[0], c[1] - 40], [[0, 34], [10, 54], [34, 68], [58, 64], [70, 60], [78, 66]], Object.assign({ e: 0.25, top: 'open', inside: '#0a0706' }, IR)), t = v.top.c; C.raw(`<ellipse cx="${f(t[0])}" cy="${f(t[1] + 5)}" rx="56" ry="11" fill="#120b07"/><path d="M${f(t[0] - 40)},${f(t[1] + 3)}q36,-9 74,1" stroke="#e09a50" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`); A.softGas(C, [[t[0], t[1] - 6], [t[0] + 14, t[1] - 60], [t[0] - 8, t[1] - 120]], 18, 40, { seed: 6, n: 9, body: '#5a4a40', shade: '#2a2220', lite: '#b08a68', op: 0.42, curls: 2 }); }
  const floorY = 598, _ = 0;
  const F = hy.foe(C, 'recoil', { at: [900, 612], h: 462, nearHand: 'fist', far: [[122, -320], [96, -226]] });
  const fr = F.outline.slice(0, 5).slice().sort((p, q) => p[1] - q[1]), frontAt = y => { for (let i = 0; i < fr.length - 1; i++) if (y >= fr[i][1] && y <= fr[i + 1][1]) return fr[i][0] + (fr[i + 1][0] - fr[i][0]) * (y - fr[i][1]) / (fr[i + 1][1] - fr[i][1]); return y < fr[0][1] ? fr[0][0] : fr[fr.length - 1][0]; };
  const hy0 = A.lerp2(F.chest, F.head, 0.05)[1] + 10, strike = [frontAt(hy0) + 40, hy0], SR = 70;
  // the thrower, whole, leaning back at the top of the swing
  const scale = 0.94, at = [186, floorY - 262 * 0.94], hu = [Math.cos(-30 * Math.PI / 180), Math.sin(-30 * Math.PI / 180)], ff = [362, 156], nf = [ff[0] - hu[0] * 116, ff[1] - hu[1] * 116], u = hu, n = [-u[1], u[0]];
  const tail = [nf[0] - u[0] * 44, nf[1] - u[1] * 44], neck = [ff[0] + u[0] * 112, ff[1] + u[1] * 112];
  // the handle: a forged iron rod through both fists, a lit edge along its top, a ring at its tail
  const rod = C2 => { C2.cel(poly([[tail[0] + n[0] * 6, tail[1] + n[1] * 6], [neck[0] + n[0] * 5, neck[1] + n[1] * 5], [neck[0] - n[0] * 5, neck[1] - n[1] * 5], [tail[0] - n[0] * 6, tail[1] - n[1] * 6]]), '#5a524c', { w: 2.6, tone: 0.1, hatch: 0, rough: false });
    C2.raw(`<path d="M${f(tail[0] - n[0] * 2.4)},${f(tail[1] - n[1] * 2.4)}L${f(neck[0] - n[0] * 2.4)},${f(neck[1] - n[1] * 2.4)}" stroke="#d0c4b4" stroke-width="2" opacity="0.8"/><circle cx="${f(tail[0] - u[0] * 9)}" cy="${f(tail[1] - u[1] * 9)}" r="9" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${f(tail[0] - u[0] * 9)}" cy="${f(tail[1] - u[1] * 9)}" r="9" fill="none" stroke="#7a7068" stroke-width="3.4"/>`); };
  M.man(C, { torso: -9, head: -8, thigh_n: 16, shin_n: 6, thigh_f: -20, shin_f: 8 }, { at, scale }, { n: { to: nf, grip: -30 }, f: { to: ff, grip: -30, front: true }, both: rod }).put();
  // the bowl at the handle's front end, its mouth facing along the swing (up and forward), seen at an angle so its
  // inside shows: the outside is a deep half-round of iron behind the rim; the rim an ellipse; inside, dark iron with
  // its far wall lit by the fire, and the last of the pitch lying in its low side
  const Rb = 46, bc = [neck[0] + u[0] * Rb * 0.55, neck[1] + u[1] * Rb * 0.55], B = (x, y) => [bc[0] + u[0] * x + n[0] * y, bc[1] + u[1] * x + n[1] * y];
  const rim = Array.from({ length: 36 }, (_, i) => { const t = i / 36 * Math.PI * 2; return B(Math.cos(t) * Rb * 0.42, Math.sin(t) * Rb); });
  const back = Array.from({ length: 19 }, (_, i) => { const t = Math.PI * 0.5 + i / 18 * Math.PI; return B(Math.cos(t) * Rb * 1.02, Math.sin(t) * Rb); });
  const outside = smooth([...back, B(Rb * 0.2, -Rb), B(Rb * 0.2, Rb)].slice(0, 19), false, 0.6);
  C.cel(A.DL([...back, ...rim.slice(9, 28).reverse()], true), C.rad('#8a7c70', '#262220', 0.3, 0.25, 0.9), { w: 3, tone: 0.1, hatch: 0.25, rough: false });
  C.raw(`<path d="${A.DL(back.slice(3, 9).map(q => A.lerp2(q, bc, 0.16)), false)}" stroke="#d8c8b4" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/>`);
  const ins = 'bi' + C.id_(); C.def(`<clipPath id="${ins}"><path d="${A.DL(rim, true)}"/></clipPath>`);
  C.raw(`<path d="${A.DL(rim, true)}" fill="#1e1a18"/><g clip-path="url(#${ins})"><path d="${A.DL(rim.map(q => [q[0] + u[0] * Rb * 0.5, q[1] + u[1] * Rb * 0.5]), true)}" fill="#6a564a" opacity="0.8"/><path d="${A.DL(rim.map(q => [q[0] + n[0] * Rb * 0.55 - u[0] * 4, q[1] + n[1] * Rb * 0.55 - u[1] * 4]), true)}" fill="${A.TAR.body}"/><path d="M${f(B(-6, Rb * 0.3)[0])},${f(B(-6, Rb * 0.3)[1])}Q${f(B(4, Rb * 0.18)[0])},${f(B(4, Rb * 0.18)[1])} ${f(B(10, Rb * 0.42)[0])},${f(B(10, Rb * 0.42)[1])}" stroke="#ffcf8a" stroke-width="2.2" fill="none" opacity="0.8"/></g>`);
  C.raw(`<path d="${A.DL(rim, true)}" fill="none" stroke="${INK}" stroke-width="3.2"/><path d="${A.DL(rim.slice(26, 36).concat(rim.slice(0, 3)), false)}" fill="none" stroke="#c8b8a4" stroke-width="2" opacity="0.8"/>`);
  // the lip it poured over: the front of the rim along the swing's path (the rim point furthest along u, a little
  // toward the floor side, where the pitch gathers as it goes over)
  const lip = rim.reduce((b, q) => ((q[0] - bc[0]) * (u[0] + n[0] * 0.5) + (q[1] - bc[1]) * (u[1] + n[1] * 0.5) > (b[0] - bc[0]) * (u[0] + n[0] * 0.5) + (b[1] - bc[1]) * (u[1] + n[1] * 0.5) ? q : b));
  // the pitch in the air: thin over the lip, opening wider as it goes, rising a little then falling on the foe; it
  // twists, and its front tears into ropes that end in gobs, with a few drops shed below
  const head = [strike[0] - SR * 0.35, strike[1] - 6], gap = head[0] - lip[0], arcP = t => [lip[0] + gap * t, lip[1] + (head[1] - lip[1]) * t * t - 70 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t)];
  const path = [0, 0.12, 0.24, 0.36, 0.5, 0.7, 0.85, 1].map(arcP);
  C.glow(A.lerp2(lip, head, 0.5)[0], A.lerp2(lip, head, 0.5)[1] - 30, 220, '#ffa850', 0.5);
  // the body: a thin strand over the lip that fans out wider as it flies, twisting edge-on once, then torn at its front
  // the body: one heavy throw of it, thin over the lip, swelling as it flies, its edges lumpy and unlike each other;
  // two-thirds of the way it has torn into a few tongues of unequal length that sag under their weight, and a spray of
  // it lags off its edges; ahead of it, gobs that have let go, and the leading gob already burst on the chest
  const PIT = Object.assign({}, A.TAR, { core: '#f6d8a8', foam: '#5a3a22' });
  // 2026-12-22: ropes and drops: one heavy rope from the lip into the splat, thick and thin along its way, a second that parts from it and lags above, two short ones torn off below, and drops between
  const T = require('../parts_tu'), along = (t0, t1, off, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / n, q = arcP(t), e = i / n; return [q[0] + Math.sin(i * 1.7 + off) * 3, q[1] + off * Math.sin(Math.PI * Math.min(1, e * 0.9)) + Math.sin(i * 2.1 + off) * 3]; }), main = along(0, 1, 0, 12); main[12] = [strike[0] + SR * 0.1, strike[1] + 4];
  // one ragged sheet of it off the lip, widening, its lower edge hanging in unlike rags; it tears, and gobs go on ahead to the foe
  { const PT = { body: '#1d130c', lite: '#c88844', deep: '#040201' }, h = head; A.flung(C, [[lip[0] - 4, lip[1] - 9], [lip[0] + 70, lip[1] - 58], [lip[0] + 160, lip[1] - 44], [lip[0] + 224, lip[1] + 40]], [[lip[0] - 2, lip[1] + 8], [lip[0] + 62, lip[1] + 10], [lip[0] + 118, lip[1] + 46], [lip[0] + 150, lip[1] + 122]], Object.assign({ seed: 8, rag: true, m: 17, tear: 13, len: 58, drops: 40, dmax: 8, streaks: 4, slits: 3, op: 1, ew: 3.4 }, PT));
    A3.wetMass(C, [A.ribD([[h[0] - 78, h[1] - 88], [h[0] - 52, h[1] - 62], [h[0] - 34, h[1] - 34]], [8, 21, 9], 30, 0.08, 4), A.ribD([[h[0] - 112, h[1] - 38], [h[0] - 92, h[1] - 18], [h[0] - 80, h[1] + 2]], [4, 13, 5], 30, 0.08, 6), A.ribD([[h[0] - 22, h[1] - 84], [h[0] - 6, h[1] - 58]], [7, 12], 30, 0.08, 8), A.ribD([[h[0] - 30, h[1] - 14], [h[0], h[1]], [h[0] + 26, h[1] + 8]], [10, 22, 28], 30, 0.06, 9)], { body: PT.body, low: '#0c0705', lite: '#e09a50', deep: PT.deep, tear: 3, r: 7, gloss: 1.1, seed: 5 }); }
  T.pitchDrops(C, [[0.36, -66, 6], [0.5, -84, 8], [0.62, -70, 5], [0.7, -50, 9], [0.8, -40, 6], [0.46, 86, 7], [0.58, 112, 9], [0.7, 96, 6], [0.78, 60, 10], [0.86, 84, 7], [0.94, 50, 6], [0.92, -34, 5]].map(([t, dy, rr]) => { const q = arcP(t), q2 = arcP(t + 0.03); return [q[0], q[1] + dy, rr, Math.atan2(q2[1] - q[1] + 6, q2[0] - q[0])]; }));
  // it burns as it flies: an orange glow along its upper edge (it is alight), one flame streaming back off its crown
  const Pp = CK.catmull(main, 6), NN = CK.normals(Pp), ii = Math.round(Pp.length * 0.55), q0 = Pp[ii], up = NN[ii][1] < 0 ? NN[ii] : [-NN[ii][0], -NN[ii][1]];
  C.raw(`<path d="${A.DL(Pp.slice(Math.round(Pp.length * 0.25), Math.round(Pp.length * 0.9)).map((q, k) => { const j = k + Math.round(Pp.length * 0.25), nn = NN[j][1] < 0 ? NN[j] : [-NN[j][0], -NN[j][1]]; return [q[0] + nn[0] * 22, q[1] + nn[1] * 22]; }), false)}" fill="none" stroke="#ffb050" stroke-width="5" opacity="0.55" filter="url(#soft)"/>`);
  A.fireO(C, [q0[0] + up[0] * 20, q0[1] + up[1] * 20 + 4], 26, 46, { n: 2, smoke: 0, drift: -1.2, embers: 3, bare: true });
  // it lands: one wide slap of it across his breast and shoulder, clinging to the folds, thrown up in a torn lip where it struck, sagging down him in runs of unlike length
  const q0s = strike, X = (x, y) => [q0s[0] + x, q0s[1] + y], TARB = { body: '#1a120d', low: '#0c0705', lite: '#b87c3c', deep: '#040201' };
  A3.wetMass(C, [A.ribD([X(-26, -30), X(-4, -6), X(14, 26), X(18, 58)], [10, 30, 33, 17], 40, 0.1, 3), A.ribD([X(-14, -14), X(22, -24), X(58, -20), X(88, -2)], [18, 22, 15, 5], 40, 0.1, 7), A.ribD([X(-14, -14), X(-30, -34), X(-34, -48)], [17, 9, 3], 30, 0.06, 5), A.ribD([X(-10, 14), X(-32, 20), X(-46, 32)], [16, 9, 4], 30, 0.06, 9), A.ribD([X(18, -30), X(26, -48), X(24, -58)], [12, 6, 2], 30, 0.06, 8),
    A3.drip(X(14, 46), 104, 8, 6), A3.drip(X(38, -2), 64, 6, 5), A3.drip(X(68, -12), 38, 5, 3), A3.drip(X(-4, 40), 52, 6, 2)], Object.assign({ tear: 6, freq: 0.05, gloss: 0.5, r: 5 }, TARB));
  A.gobs(C, [[...X(-50, -58), 5, -2.2, 1.5], [...X(-66, -30), 7, -2.8, 1.4], [...X(-74, 4), 4, 3.1, 1.5], [...X(-62, 44), 6, 2.5, 1.5], [...X(4, -74), 4, -1.6, 1.4], [...X(-34, 66), 5, 2.0, 1.4], [...X(-88, -52), 4, -2.6, 1.5]], { body: '#17100b', lite: '#ffd29a', deep: '#040201', seed: 4 });
  A.fireO(C, X(20, -14), 54, 62, { n: 3, smoke: 0.3, drift: 0.15, embers: 6 }); A.foeEyes(C, F);
  return C.svg();
};
