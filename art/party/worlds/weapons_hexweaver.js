// The three things a Hexweaver can be given (data/run.json). Base and Pactbound.
// The poppet and the skull take the straw poppet's place in the near hand (the skull needs an open hand under it), the nail the needle's or the knife's in the far one.
'use strict';
const K = require('./kit_held'), B = require('../body'), T2 = require('./kit_touch2');
const { E, INK, at, wire, clip, RUST, S, small, curve, tube, turned } = K, { add, sub, mul, lerp, rot, mix, ell } = E;
const skin = '#c4a88a', skinS = '#6e5048';
const WN = [422, 484], EN = [308, 508], WF = [516, 350], EF = [442, 332], G = [424, 480];
const fig = seed => K.figure(seed, ['thing', 'hand', 'front', 'fist'], G);

// ------------------------------------------------------------------ RAG POPPET: linen, straw hair, a wine-red clout tied on, sewn shut at eyes and mouth; pins in it already
function ragPoppet() {
  const f = fig(7801), ln = '#b5a077', T = 7801, P = (x, y) => add([427, 440], [x, y]);
  f.bone('thing');
  K.glow(f, P(0, -6), 32, '#6a8a4a', 0.12);
  const lim = (pts, w0, w1) => { const t = tube(pts, q => w0 + (w1 - w0) * q + 2 * Math.sin(q * 3.1), 18), e = t.C[18], d = E.norm(sub(e, t.C[16])), n = [-d[1], d[0]]; t.pg.splice(19, 0, add(e, add(mul(n, w1 * 0.36), mul(d, w1 * 0.34))), add(e, mul(d, w1 * 0.48)), add(e, add(mul(n, -w1 * 0.36), mul(d, w1 * 0.34)))); f.part(t.pg, { fill: ln, tex: 'weave' + T, texOp: 0.6, shade: 0.42, inkW: 1.4, inkHeavy: 2.6, cast: false }); f.stitches(t.L.slice(3, 15).map((p, i) => lerp(p, t.C[i + 3], 0.4)), '#5a4426', 1.1); return t; };
  lim([P(-5, 24), P(-9, 44), P(-7, 62), P(-12, 76)], 14, 14); lim([P(5, 24), P(8, 46), P(12, 60), P(14, 74)], 14, 14);   // the legs go down through her fist
  lim([P(9, -10), P(24, -14), P(41, -25)], 13, 14); lim([P(-9, -10), P(-24, -7), P(-39, 2)], 13, 14);
  const bd = [P(-11, -17), P(0, -19), P(12, -17), P(16, 2), P(15, 24), P(0, 28), P(-15, 24), P(-15, 2)];
  f.part(bd, { fill: ln, tex: 'weave' + T, texOp: 0.6, shade: 0.42, inkW: 1.5, inkHeavy: 2.8, cast: false });
  f.part([P(-15.5, 3), P(-5, 6), P(6, 3), P(16.5, 5), P(17, 24), P(6, 29), P(-7, 28), P(-17, 25)], { fill: '#5a2c4a', tex: 'weave' + T, texOp: 0.4, shade: 0.42, k: 0.7, ...small });   // the clout
  for (const l of [[[-9, 9], [-11, 24]], [[1, 8], [0, 26]], [[10, 8], [11, 25]]]) f.line(l.map(z => P(...z)), 1.2, INK, { op: 0.6 });
  // red thread wound crosswise over the breast
  for (const l of [[[-14, 2], [0, -8], [12, -16]], [[-11, -16], [1, -7], [15, 3]], [[-13, -11], [13, -12]]]) { const p = l.map(z => P(...z)); f.line(p, 3, INK); f.line(p, 1.5, '#a8261c'); }
  // head
  const hd = ell(P(1, -36), 19, 18, 0, 22).map((p, i) => add(p, [Math.sin(i * 2.3) * 0.9, Math.cos(i * 1.7) * 0.9]));
  // straw, tied at the crown and standing up
  for (const [x, y, w] of [[-17, -64, 3.4], [-9, -71, 3.6], [-1, -75, 3.8], [8, -72, 3.6], [16, -66, 3.4], [22, -58, 3], [-22, -56, 3]]) { const p = [P(x * 0.3, -50), P(x * 0.75, y * 0.5 - 28), P(x, y)]; f.line(p, w + 1.8, INK); f.line(p, w, '#94804c'); f.line(p.map(z => add(z, [-0.8, -0.4])), 1, '#c2ae78', { op: 0.75 }); }
  f.part(hd, { fill: ln, tex: 'weave' + T, texOp: 0.6, shade: 0.42, inkW: 1.5, inkHeavy: 2.8, cast: false });
  f.line([P(-1, -53), P(-3, -44), P(-10, -30), P(-12, -21)], 1.1, INK, { op: 0.55 });   // the seam of the head
  const X = (x, y, r) => { for (const d of [[r, r], [r, -r]]) f.line([P(x - d[0], y - d[1]), P(x + d[0], y + d[1])], 2.4, '#17100c', { straight: true }); };
  X(-3, -39, 3.8); X(11, -38, 3.6);
  f.line([P(-5, -27), P(4, -25.5), P(13, -27)], 1.7, '#17100c'); for (const x of [-3, 1.5, 6, 10.5]) f.line([P(x, -29.4), P(x, -23)], 1.4, '#17100c', { straight: true });
  f.line([P(-11, -18), P(0, -16), P(12, -18)], 4.6, INK); f.line([P(-11, -18), P(0, -16), P(12, -18)], 2.6, '#a8261c');   // the thread that makes the neck
  // pins, wax heads
  for (const [a, b, c] of [[[-6, -9], [-19, -25], '#8c1510'], [[8, 12], [22, 1], '#d8cba6'], [[34, -14], [39, -29], '#8c1510']]) { f.line([P(...a), P(...b)], 2.6, INK, { straight: true }); f.line([P(...a), P(...b)], 1.2, '#d0d4d6', { straight: true }); f.part(ell(P(...b), 3, 3, 0, 9), { fill: c, shade: 0.35, ...small }); }
  f.flat([P(-9, -8), P(-3, -10), P(-2, -4), P(-5, 2), P(-8, -2)], '#6e1410', { op: 0.75 });
  return f;
}

// ------------------------------------------------------------------ COFFIN NAIL: as long as a forearm, square, black, bent once in the drawing; the thong is for the hand
function coffinNail() {
  const f = fig(7802), A = 138 * Math.PI / 180, Q = at(WF, A), ir = '#4a4a50';
  f.bone('thing');
  const c = [[-36, 0], [0, 0], [36, 1], [66, 0], [88, 6], [104, 15]].map(z => Q(...z)), t = tube(c, q => 17 * (1 - 0.32 * q) * Math.min(1, (1 - q) / 0.2 + 0.06), 50);
  f.part(t.pg, { fill: ir, shade: 0.1, hatch: false, k: 0.4, inkW: 1.6, inkHeavy: 3, cast: false });
  const ridge = t.C.map((p, i) => add(p, mul(K.nrm(t.C, i), t.W(i / 50) * 0.08)));   // two of its four sides show: v+ is up to the light here, the blade runs down and left
  f.flat([...ridge, ...t.L.slice().reverse()], '#7d7f88', { k: 0.4 }); f.flat([...ridge, ...t.R.slice().reverse()], '#34333a', { k: 0.4 });
  clip(f, t.pg, () => {
    for (let i = 0; i < 9; i++) { const j = 12 + Math.floor(f.r() * 26), p = lerp(t.L[j], t.R[j], f.r()); f.line([p, add(p, [2 + f.r() * 4, 1 + f.r() * 2])], 1.1, f.r() < 0.5 ? INK : '#a4a6ac', { op: 0.7 }); }   // hammer marks
    f.flat([...t.L.slice(37), ...t.R.slice(35).reverse(), lerp(t.L[33], t.R[33], 0.6)], '#8c1510', { op: 0.95, k: 0.5 }); f.flat([...ridge.slice(38), ...t.R.slice(38).reverse()], '#560c0a', { op: 0.85, k: 0.5 }); f.line(t.L.slice(39, 48).map((p, i) => lerp(p, ridge[39 + i], 0.45)), 1.5, '#f08070', { op: 0.8 });
    f.line(ridge.slice(6, 46), 1.2, INK, { op: 0.7 }); f.line(t.L.slice(12, 36).map((p, i) => lerp(p, ridge[12 + i], 0.35)), 1.3, '#c4c7cc', { op: 0.75 });
  }, 0.4);
  K.stain(f, t.pg, Q(42, 0), 18, 5, RUST, 0.4, 0.5);
  f.raw(`<path d="${E.smooth(t.pg, true, 0.4)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
  K.wound(f, Q, -28, 30, 19, 7, '#6e4428', false);
  { const e = Q(28, -8), l = [e, add(e, [-4, 12]), add(e, [2, 24]), add(e, [-3, 34])]; f.line(l, 4, INK); f.line(l, 2.2, '#8a5a38'); }   // the thong's end
  // the head: broad, beaten out of round, its face to us
  const hd = [[-34, -18], [-31, -6], [-31, 9], [-35, 19], [-44, 21], [-51, 12], [-53, -3], [-49, -16], [-41, -21]].map(z => Q(...z));
  f.part(hd, { fill: ir, shade: 0.4, k: 0.35, inkW: 1.6, inkHeavy: 3, cast: false });
  const fc = [[-41, -18], [-37, -5], [-37, 9], [-41, 17], [-46, 17], [-50, 9], [-51, -3], [-47, -14]].map(z => Q(...z));
  f.part(fc, { fill: '#7d7f88', shade: 0.3, k: 0.35, ...small }); K.stain(f, fc, Q(-45, 4), 8, 4, RUST, 0.35, 0.6);
  for (const l of [[[-47, -8], [-43, -3]], [[-44, 5], [-48, 9]], [[-41, -8], [-39, 0]]]) f.line(l.map(z => Q(...z)), 1.2, INK, { straight: true, op: 0.7 });
  f.bone('fist'); B.grip(f, WF, EF, A + Math.PI, 19, mix(skin, '#6a5a4e', 0.12), { shadow: skinS, tex: 'mottle' + f.o.seed, texOp: 0.45, name: 'coffin nail' });   // the point goes out at the little finger, as she held the needle over the poppet
  return f;
}

// ------------------------------------------------------------------ WITCH'S SKULL: one who did this before her; wine-red wax on the crown, a candle in it, a chain so that it stays
const M = q => add(WN, rot([q[0] - 2, q[1]], -0.02));
const FRONT = [[-16, -9], [-3, -15], [4, -27], [13, -36], [24, -34], [23, -26], [17, -18], [13, -8], [20, -5], [31, -5.5], [46, -2], [55, -8], [60, -17], [66, -22], [78, -15], [72, 10], [30, 22], [-16, 22]];
function witchSkull() {
  const f = fig(7803), bn = '#cfc2a0', C = add(WN, [31, -43]), P = (x, y) => add(C, rot([x * 1.12, y * 1.12], 0.06)), wx = '#6e1f3a';
  f.bone('hand'); T2.cupHand(f, M, skin, [], { elbow: EN, open: 0.7 });
  f.bone('thing');
  K.glow(f, P(-11, -48), 26, '#ffb84a', 0.24);
  f.flat([[4, -6], [12, -18], [40, -18], [52, -8], [34, -2]].map(M), '#1c120e', { op: 0.6 });
  // jaw, wired on
  f.part([P(-7, 14), P(-3, 24), P(6, 32), P(18, 34), P(25, 30), P(25, 23), P(12, 23), P(4, 16)], { fill: mix(bn, '#3a2618', 0.16), shade: 0.42, inkW: 1.4, inkHeavy: 2.6, cast: false });
  // skull, three quarters to the foe
  const sk = [P(-26, 2), P(-26, -11), P(-17, -23), P(-2, -28), P(13, -25), P(23, -15), P(25, -4), [...P(27, 3), 1], P(24.5, 8), P(27, 14), P(25.5, 21), P(15, 24), P(6, 21), P(2, 14), P(-7, 17), P(-18, 13)];
  f.part(sk, { fill: bn, shade: 0.4, maxShade: 13, tex: 'mottle' + 7803, texOp: 0.35, inkW: 1.6, inkHeavy: 3.2, cast: false });
  clip(f, sk, () => {
    f.flat([P(0, -6), P(6, -8.5), P(11.5, -5), P(12, 2), P(7, 6.5), P(1, 4)], '#150d0a', { k: 0.6 }); f.flat([P(18, -7), P(23, -7.5), P(26, -3), P(24, 4), P(19, 3)], '#150d0a', { k: 0.6 }); f.line([P(2, 4.5), P(7, 7.5), P(12.5, 3)], 1.4, mix(bn, '#fff3d8', 0.4), { op: 0.7 });   // sockets, squared by brow and cheekbone
    f.stroke([P(-2, -9), P(6, -12), P(14, -8)], 4, mix(bn, '#fff3d8', 0.4), { op: 0.8 }); f.line([P(-1, -7.5), P(6, -10.4), P(13, -6), P(18, -9), P(25, -8)], 1.3, INK, { op: 0.8 });   // the brow
    f.flat([P(15.5, 4.5), P(18.5, 12), P(16, 13), P(14.6, 11.6), P(12.4, 12.6)], '#150d0a', { k: 0.35 });
    f.stroke([P(-9, 8), P(2, 9), P(13, 10)], 3.4, mix(bn, '#fff3d8', 0.35), { op: 0.7 }); f.line([P(-12, 11), P(0, 12.5), P(12, 13)], 1.3, INK, { op: 0.7 });   // the cheekbone's arch
    f.line([P(-8, 5), P(-14, -4), P(-10, -12)], 1, INK, { op: 0.5 }); f.line([P(-22, -2), P(-16, 2), P(-18, 8)], 1, INK, { op: 0.55 });
  });
  for (let i = 0; i < 6; i++) { const x = 7.5 + i * 3.4; f.part([P(x, 20.4), P(x + 3, 20.7), P(x + 2.9, 25.5), P(x + 0.4, 25.3)], { fill: '#e2d8b8', shade: 0.2, inkW: 0.9, inkHeavy: 1.1, cast: false, hatch: false }); if (i !== 3) f.part([P(x + 0.4, 26), P(x + 3, 26.2), P(x + 2.6, 30), P(x + 0.8, 29.8)], { fill: '#d4c8a4', shade: 0.2, inkW: 0.9, inkHeavy: 1.1, cast: false, hatch: false }); }
  // wax over the crown, runs of unlike length
  const wax = [P(-27, -6), P(-26, -14), P(-16, -26), P(0, -31.5), P(15, -28), P(25, -17), P(26.5, -9), P(24, -5), P(21.5, -12), P(17, -14), P(14.5, -8), P(12, -14), P(5, -16), P(2.5, -5), P(0, 1), P(-2.6, -5), P(-4, -14), P(-10, -13), P(-12, -3), P(-13.5, 5), P(-16, 9), P(-18.5, 4), P(-19, -5), P(-23, -7), P(-25, -1)];
  f.part(wax, { fill: wx, shade: 0.4, maxShade: 9, hatch: true, k: 0.85, inkW: 1.4, inkHeavy: 2.4, cast: false }); f.stroke([P(-20, -14), P(-12, -23), P(0, -27.5)], 4, '#c86a86', { op: 0.75 }); for (const l of [[[-16, -2], [-16, 5]], [[0, -9], [0, -3]]]) f.line(l.map(z => P(...z)), 1.6, '#c86a86', { op: 0.75 });
  // the candle
  const PC = P; { const P = (x, y) => PC(x - 11, y + 1.5);   // left of the crown, so that the needle's point is seen over the wax
  f.part([P(-7, -29), P(-6.4, -42), P(-1, -44), P(5.6, -42), P(6, -29.5), P(0, -27)], { fill: '#d8ccae', shade: 0.42, k: 0.6, ...small }); f.part([P(-7, -36), P(-5, -43), P(0, -44.5), P(-1, -38), P(-3, -31), P(-6, -29)], { fill: '#e8dec4', shade: 0.2, ...small, hatch: false });
  { const c = P(0, -45); f.line([c, add(c, [0.6, -5])], 1.6, '#1a120c'); const fl = k => [add(c, [-4.4 * k, -4]), add(c, [-3.4 * k, -10 * k]), [...add(c, [1, -23 * k]), 1], add(c, [4.2 * k, -10 * k]), add(c, [4.2 * k, -4]), add(c, [0, -1])]; f.flat(fl(1.12), '#c8641e'); f.flat(fl(0.92), '#f0a03a'); f.flat(fl(0.55), '#ffe8a0'); } }
  // the chain, round under the jaw and hanging from her hand
  K.chain(f, [P(-24, 9), P(-20, 20), P(-6, 30), P(12, 37), P(27, 33), P(30, 20)], 8);
  f.bone('front'); clip(f, FRONT.map(q => [...M(q), 1]), () => T2.cupHand(f, M, skin, [], { elbow: EN, open: 0.7 }), 0.01);
  K.chain(f, [M([57, -20]), M([62, -6]), M([58, 10]), M([61, 28]), M([57, 40])], 7.4);
  return f;
}

const near = (th, hand, extra = {}) => ({ thing: { as: th, ...extra.thing }, ...(extra.hand ? { hand: { as: hand }, front: { bone: 'hand_n', after: 'hand_n' } } : {}) });
module.exports = {
  heroes: [{ key: 'w_rag_poppet', name: 'Rag Poppet', build: ragPoppet }, { key: 'w_coffin_nail', name: 'Coffin Nail', build: coffinNail }, { key: 'w_witch_skull', name: "Witch's Skull", build: witchSkull }],
  held: {
    w_rag_poppet: { hexweaver: near('30_poppet'), hexweaver__pactbound: near('29_poppet') },
    w_coffin_nail: { hexweaver: { thing: { as: '05_pin' }, fist: { as: '06_hand_f' }, hide: ['04_hand_f'] }, hexweaver__pactbound: { thing: { as: '05_pin' }, fist: { as: '06_hand_f' } } },
    w_witch_skull: { hexweaver: near('30_poppet', '31_hand_n', { hand: 1, thing: { z: 31.2 } }), hexweaver__pactbound: near('29_poppet', '30_hand_n', { hand: 1, thing: { z: 30.2 } }) },
  },
};
