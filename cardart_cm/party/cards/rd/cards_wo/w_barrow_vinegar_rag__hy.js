'use strict';
// Vinegar Rag (WC, 2026-12-23). Among the barrows at night, the green breath of the dead lying on the field. The Alchemist draws a rag wet with vinegar over the Duelist's nose and mouth and pulls the knot tight at the nape -> the green breath comes at the Duelist and stops at the cloth.
// Close. Anchor: the rag. Layers: mounds -> Duelist -> rag, knot, tails -> Alchemist, both fists on the tails -> green breath from the right, its front turned back.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M4 = require('../parts_al4'), U = require('../parts_du2'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_barrow_vinegar_rag', { land: [760, 350], course: 'toxin' }), lit = '#c8f4cc';
  C.raw('<g transform="translate(-58,-66) scale(1.11)">'); I.moundField(C, {});
  const gas = { body: '#5cb058', shade: '#1c4c28', lite: '#d8ffb0' };
  G.steamCloud(C, [[[1150, 120], [1040, 150], [960, 120], [900, 170], [930, 250], [880, 330], [900, 420], [860, 500], [900, 640], [1150, 640]]], { ...gas, seed: 6, thin: 0.36, op: 0.86, tear: 70, blur: 3 });
  const h = [662, 772], sc = 1.75, R = U.fit(C, 'duelist', { torso: 2, head: 0, cape: 6, sash: 8 }, { at: h, scale: sc, rot: 0, hide: ['rapier', 'dagger'] }, { n: [800, 640], f: [840, 560], feet: { n: [600, 1300], f: [720, 1300] } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 });
  // the tails first, then the cloth over the face, the knot on top
  const f1 = [522, 300], f2 = [536, 432], kn = [640, 366], tail = (a, b, w) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4]; C.raw(I.P0(A.ribD([a, m, b], [w * 0.5, w, w * 0.8], 20, 0.12, 4), '#c4c4a4', 'stroke="#0a0c08" stroke-width="5"')); G.line(C, [a, m, b], 3, '#5c604c', 0.8); G.line(C, [[a[0], a[1] - w * 0.4], [m[0], m[1] - w * 0.6], [b[0], b[1] - w * 0.4]], 2.6, '#fffff0', 0.8); };
  I.rag(C, [[768, 320], [736, 331], [702, 330], [668, 346], [634, 350], [632, 384], [664, 396], [704, 418], [746, 432], [768, 408], [782, 376], [786, 346]], [[[[640, 362], [700, 348], [776, 336]], 4], [[[640, 368], [704, 368], [784, 352]], 6], [[[640, 374], [700, 388], [776, 380]], 6], [[[644, 378], [696, 402], [762, 408]], 5]], { drips: [[748, 434, 18], [716, 424, 12], [762, 420, 10]] });
  const al = M4.man(C, { torso: 6, head: 2 }, { at: [290, 800], scale: 1.66, fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: f2, hand: 'fist', grip: -32, held: () => tail(kn, [f2[0] - 16, f2[1] + 10], 11) }, f: { to: f1, hand: 'fist', grip: 29, held: () => tail(kn, [f1[0] - 18, f1[1] - 10], 11) } }); al.put();
  // the knot, half tied: one end over the other
  { const kt = (q, c) => C.raw(I.P0(smooth(q, true, 0.8), c, 'stroke="#0a0c08" stroke-width="4.6" stroke-linejoin="round"')); kt([[650, 340], [664, 348], [660, 372], [650, 394], [636, 392], [640, 366]], '#a8a888'); kt([[618, 352], [634, 344], [654, 360], [662, 380], [650, 388], [630, 376]], '#dcdcc0'); G.line(C, [[624, 354], [640, 360], [654, 378]], 2.6, '#6c705c'); G.line(C, [[626, 350], [642, 354], [656, 368]], 2.4, '#fffff0', 0.9); }
  // the breath comes on in tongues at the cloth, and is turned back
  G.steamCloud(C, [[[1000, 190], [930, 190], [870, 220], [830, 262], [812, 306], [806, 350], [808, 396], [820, 438], [850, 476], [910, 500], [1000, 490]]], { ...gas, seed: 15, thin: 0.22, op: 0.96, tear: 40, blur: 1.4 });
  G.steamCloud(C, [[[840, 250], [812, 236], [790, 216], [800, 196], [830, 204], [870, 214]], [[838, 456], [812, 470], [796, 494], [812, 510], [846, 500], [880, 486]]], { ...gas, seed: 9, thin: 0.3, op: 0.85, tear: 26, blur: 1.6 });
  C.raw('</g>'); return C.svg(); };
