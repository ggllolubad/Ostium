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
const PV = require('../parts_pv'), M = require('../parts_al4'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), Z = require('../parts_al6');
module.exports = () => {
  const C = hy.card('al_hurled_pitch', { land: [830, 300] });
    P.inkDefs(C);
  // a cobbled inn yard after dark, windows lit behind, the kettle he ladled it from smoking over its fire between them
  M.lay(C, () => require('../parts_bm').innYard(C, { seed: 8, gy: 392, p: [640, 556, 250, 22] }), { flip: true, wash: ['#0c1020', 0.5], pool: [560, 450, 330, '#ff9a48', 0.36], dim: 0.55 });
  { const c = [560, 520], IR = { col: '#3a3634', dark: '#0c0a09', lite: '#a07a5c', w: 4, lx: 1, bounce: '#ff8a30', kb: 0.7 }; A2.shadow(C, c[0], c[1] + 12, 120, 13, 0.7); for (const x of [-40, 40]) require('../parts_pv').fbar(C, [[c[0] - x - 26, c[1] + 8], [c[0] + x + 20, c[1] - 2]], 15, { pal: { base: '#4a3422', dark: '#120b06', lite: '#8a6038', edge: '#ffc070' }, t: 5, grain: 4, seed: 40 + x });
    const HT = ['#963c10', '#dc7420', '#f8b450', '#fff0c0']; A.blazeAlong(C, [[c[0] - 44, c[1] + 2], [c[0], c[1] - 4], [c[0] + 44, c[1] + 2]], 52, 26, { n: 14, seed: 5, lean: 2, spread: 14, stops: [[0, ...HT], [1, ...HT]] });
    for (const x of [-62, 62]) A.tube(C, [[c[0] + x * 0.9, c[1] - 74], [c[0] + x * 1.1, c[1] + 8]], 9, 8, IR); const v = A.lathe(C, [c[0], c[1] - 40], [[0, 34], [10, 54], [34, 68], [58, 64], [70, 60], [78, 66]], Object.assign({ e: 0.25, top: 'open', inside: '#0a0706' }, IR)), t = v.top.c; C.raw(`<ellipse cx="${f(t[0])}" cy="${f(t[1] + 5)}" rx="56" ry="11" fill="#120b07"/><path d="M${f(t[0] - 40)},${f(t[1] + 3)}q36,-9 74,1" stroke="#e09a50" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`); A.softGas(C, [[t[0], t[1] - 6], [t[0] + 14, t[1] - 60], [t[0] - 8, t[1] - 120]], 18, 40, { seed: 6, n: 9, body: '#5a4a40', shade: '#2a2220', lite: '#b08a68', op: 0.42, curls: 2 }); }
  const floorY = 598, _ = 0;
  const lit = '#ffc48a', strike = [874, 250];
  Z.foe(C, [948, 606], 556, { k: 0.8, face: -1, bend: [10, 8, 4, 10, 6], head: -12, L: [620, 200], lit, glow: 0.3, eyes: 'wide', seed: 6, back: { s: -0.7, el: [1046, 262], wr: [1052, 150], a: -78, kind: 'axe', L: 104, side: -1, W: 54 }, armN: [[884, 392], [830, 462], { hand: 'claw', a: -10 }] });
  // the thrower, whole, leaning back at the top of the swing
  const scale = 0.94, at = [186, floorY - 262 * 0.94], hu = [Math.cos(-30 * Math.PI / 180), Math.sin(-30 * Math.PI / 180)], ff = [362, 156], nf = [ff[0] - hu[0] * 116, ff[1] - hu[1] * 116], u = hu, n = [-u[1], u[0]];
  const tail = [nf[0] - u[0] * 44, nf[1] - u[1] * 44], neck = [ff[0] + u[0] * 112, ff[1] + u[1] * 112];
  // the handle: a forged iron rod through both fists, a lit edge along its top, a ring at its tail
  const rod = C2 => { C2.cel(poly([[tail[0] + n[0] * 6, tail[1] + n[1] * 6], [neck[0] + n[0] * 5, neck[1] + n[1] * 5], [neck[0] - n[0] * 5, neck[1] - n[1] * 5], [tail[0] - n[0] * 6, tail[1] - n[1] * 6]]), '#5a524c', { w: 2.6, tone: 0.1, hatch: 0, rough: false });
    C2.raw(`<path d="M${f(tail[0] - n[0] * 2.4)},${f(tail[1] - n[1] * 2.4)}L${f(neck[0] - n[0] * 2.4)},${f(neck[1] - n[1] * 2.4)}" stroke="#d0c4b4" stroke-width="2" opacity="0.8"/><circle cx="${f(tail[0] - u[0] * 9)}" cy="${f(tail[1] - u[1] * 9)}" r="9" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${f(tail[0] - u[0] * 9)}" cy="${f(tail[1] - u[1] * 9)}" r="9" fill="none" stroke="#7a7068" stroke-width="3.4"/>`); };
  M.man(C, { torso: -9, head: -8, thigh_n: 16, shin_n: 6, thigh_f: -20, shin_f: 8 }, { at, scale, lit: { dx: 5, dy: 4, rim: '#ffc890' } }, { n: { to: nf, grip: -30 }, f: { to: ff, grip: -30, front: true }, both: rod }).put();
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
  // the pitch in the air: rooted inside the bowl, thin over the lip, swelling into one heavy torn sheet that sags under its weight, its front already on the foe's breast
  const PT = { body: '#1b120d', low: '#0a0605', lite: '#e8a45c', deep: '#040201', tear: 7, freq: 0.03, r: 6, gloss: 1, edge: 1.4 }, L0 = [lip[0] - 14, lip[1] - 4], top = [L0, [566, 92], [640, 88], [716, 112], [790, 158], [850, 212]], T = (q, l, w, an, bd, sd) => A2.tongue(q, an, l, w, bd, sd), cv = require('../parts_pv').curve(top, 60);
  PV.halo(C, [700, 110], 260, 0.55, '#ff9a48');
  const fl = (list, o) => A2.tornFire(C, list, [], { warp: 22, r: [4, 10, 19], eat: 0.4, glow: 0.4, ...o }), on = (t, d = 0) => { const q = cv[Math.round(t * 60)]; return [q[0], q[1] + d]; };
  fl([A.ribD([on(0.2, 2), on(0.4, -4), on(0.6, -4), on(0.8, -2), on(0.96)], [5, 12, 15, 13, 6], 40, 0.3, 4), T(on(0.26), 46, 9, -150, 14, 3), T(on(0.38), 66, 13, -138, -14, 4), T(on(0.5), 88, 16, -128, 16, 5), T(on(0.62), 82, 16, -120, -16, 6), T(on(0.74), 88, 16, -112, 14, 7), T(on(0.86), 62, 13, -104, -12, 8)], { seed: 6 });
  A3.wetMass(C, [A.ribD([L0, [566, 97], [636, 98], [710, 122], [784, 168], [836, 214], [strike[0] + 6, strike[1] + 4]], [11, 12, 17, 19, 15, 13, 28], 70, 0.2, 5), A.ribD([[596, 104], [648, 146], [700, 196], [748, 228], [800, 238], [strike[0], strike[1] + 6]], [8, 15, 19, 14, 7, 20], 60, 0.24, 7), A.ribD([[700, 124], [724, 160], [730, 214]], [10, 6, 11], 30, 0.2, 3), A.ribD([[690, 196], [712, 246], [708, 290]], [17, 9, 3], 30, 0.24, 9), A3.drip([636, 146], 60, 6, 4), A3.drip([752, 238], 52, 6, 3),
    // where it lands: one wide slap over breast and shoulder, sagging in runs of unlike length
    A.ribD([[strike[0] - 16, strike[1] - 40], [strike[0] + 6, strike[1] - 6], [strike[0] + 26, strike[1] + 30], [strike[0] + 34, strike[1] + 62]], [14, 34, 34, 16], 40, 0.12, 3), A.ribD([[strike[0], strike[1] - 6], [strike[0] + 44, strike[1] - 14], [strike[0] + 84, strike[1] + 6]], [24, 22, 7], 36, 0.14, 8),
    A3.drip([strike[0] + 26, strike[1] + 50], 118, 9, 5), A3.drip([strike[0] + 50, strike[1] + 12], 82, 7, 3), A3.drip([strike[0] + 74, strike[1] + 8], 46, 6, 2), A3.drip([strike[0] + 6, strike[1] + 40], 66, 7, 2)], { ...PT, seed: 5 });
  A.gobs(C, [[600, 190, 5, 1.9, 1.6], [648, 244, 7, 1.8, 1.5], [716, 262, 5, 1.8, 1.5], [824, 178, 5, 0.6, 1.5], [840, 332, 5, 1.7, 1.5], [580, 56, 4, -2.4, 1.5], [856, 186, 4, -1, 1.4]], { body: '#17100b', lite: '#ffd29a', deep: '#040201', seed: 4 });
  // alight on him: from the slap itself, up past the shoulder, clear of the eyes
  fl([A.ribD([[strike[0] - 20, strike[1] - 22], [strike[0] + 2, strike[1] - 14], [strike[0] + 26, strike[1] + 14], [strike[0] + 36, strike[1] + 44]], [7, 15, 16, 6], 36, 0.3, 5), T([strike[0] - 14, strike[1] - 14], 62, 13, -112, 14, 3), T([strike[0] + 10, strike[1] - 4], 40, 12, -98, -12, 4), T([strike[0] + 30, strike[1] + 16], 74, 15, -72, 14, 5), T([strike[0] + 38, strike[1] + 46], 52, 11, -66, 12, 6)], { seed: 12, glow: 0.5, eat: 0.2 });
  for (const [x, y] of [[690, 56], [640, 40], [760, 80], [820, 120], [600, 70], [860, 150], [730, 30]]) C.raw(`<circle cx="${x}" cy="${y}" r="2.6" fill="#ffd080"/>`);
  void P; void CK; return C.svg();
};
