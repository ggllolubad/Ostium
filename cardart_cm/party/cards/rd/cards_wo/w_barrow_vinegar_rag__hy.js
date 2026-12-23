'use strict';
// Vinegar Rag (WC, 2026-12-23). Among the barrows at night, the green breath of the dead lying on the field. The Alchemist draws a rag wet with vinegar over the Duelist's nose and mouth and pulls the knot tight at the nape -> the green breath comes at the Duelist and stops at the cloth.
// Close. Anchor: the rag. Layers: mounds -> Duelist -> rag, knot, tails -> Alchemist, both fists on the tails -> green breath from the right, its front turned back.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M4 = require('../parts_al4'), U = require('../parts_du2'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_barrow_vinegar_rag', { land: [760, 350], course: 'toxin' }), lit = '#c8f4cc';
  C.raw('<g transform="translate(-58,-66) scale(1.11)">'); I.moundField(C, {});
  const gas = { body: '#5cb058', shade: '#1c4c28', lite: '#d8ffb0' };
  I.foulAir(C, [[[[1130, 180], [1040, 230], [960, 270]], 90, 0.8], [[[1130, 400], [1020, 400], [930, 380]], 110, 0.9], [[[1130, 560], [980, 560], [860, 520]], 80, 0.7]], []);
  const h = [662, 772], sc = 1.75, R = U.fit(C, 'duelist', { torso: 2, head: 0, cape: 6, sash: 8 }, { at: h, scale: sc, rot: 0, hide: ['rapier', 'dagger'] }, { n: [800, 640], f: [840, 560], feet: { n: [600, 1300], f: [720, 1300] } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 });
  // the tails first, then the cloth over the face, the knot on top
  const f1 = [522, 300], f2 = [536, 432], kn = [640, 366], tail = (a, b, w) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4]; C.raw(I.P0(A.ribD([a, m, b], [w * 0.5, w, w * 0.8], 20, 0.12, 4), '#c4c4a4', 'stroke="#0a0c08" stroke-width="5"')); G.line(C, [a, m, b], 3, '#5c604c', 0.8); G.line(C, [[a[0], a[1] - w * 0.4], [m[0], m[1] - w * 0.6], [b[0], b[1] - w * 0.4]], 2.6, '#fffff0', 0.8); };
  I.rag(C, [[768, 320], [736, 331], [702, 330], [668, 346], [634, 350], [632, 384], [664, 396], [704, 418], [746, 432], [768, 408], [782, 376], [786, 346]], [[[[640, 362], [700, 348], [776, 336]], 4], [[[640, 368], [704, 368], [784, 352]], 6], [[[640, 374], [700, 388], [776, 380]], 6], [[[644, 378], [696, 402], [762, 408]], 5]], { drips: [[748, 434, 18], [716, 424, 12], [762, 420, 10]] });
  const al = M4.man(C, { torso: 6, head: 2 }, { at: [290, 800], scale: 1.66, fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: f2, hand: 'fist', grip: -32, held: () => tail(kn, [f2[0] - 16, f2[1] + 10], 11) }, f: { to: f1, hand: 'fist', grip: 29, held: () => tail(kn, [f1[0] - 18, f1[1] - 10], 11) } }); { const raw = C.raw, buf = []; C.raw = t => { buf.push(t); return C; }; const def0 = C.def, defs = []; C.def = t => { defs.push(t); return def0.call(C, t); }; al.put(); C.raw = raw; C.def = def0; const g = defs.find(t => /result="halo0"/.test(t)), id = /filter id="([^"]+)"/.exec(g)[1]; C.def(g.replace(`id="${id}"`, `id="${id}q"`).replace('<feMergeNode in="halo"/>', '')); const art = buf.join(''), cut = 'M553,-40H1200V720H437V449H553Z'; G.clip(C, 'M-60,-40H556V452H440V720H-60Z', () => C.raw(art)); G.clip(C, cut, () => C.raw(art.split(`url(#${id})`).join(`url(#${id}q)`))); }
  // the knot, half tied: one end over the other
  { const kt = (q, c) => C.raw(I.P0(smooth(q, true, 0.8), c, 'stroke="#0a0c08" stroke-width="4.6" stroke-linejoin="round"')); kt([[650, 340], [664, 348], [660, 372], [650, 394], [636, 392], [640, 366]], '#a8a888'); kt([[618, 352], [634, 344], [654, 360], [662, 380], [650, 388], [630, 376]], '#dcdcc0'); G.line(C, [[624, 354], [640, 360], [654, 378]], 2.6, '#6c705c'); G.line(C, [[626, 350], [642, 354], [656, 368]], 2.4, '#fffff0', 0.9); }
  // the breath comes on in tongues at the cloth, and is turned back
  const air = { body: '#a8c054', shade: '#5c7c38', lite: '#e8f4a8', ly: -1 };
  G.steamCloud(C, [[[1140, 130], [1030, 170], [960, 230], [900, 270], [850, 320], [836, 360], [870, 410], [920, 450], [980, 520], [1140, 570]]], { ...air, seed: 15, thin: 0.5, op: 0.85, tear: 120, deep: 60, blur: 7 });
  G.steamCloud(C, [[[1140, 230], [1020, 270], [930, 310], [870, 340], [880, 380], [950, 410], [1040, 460], [1140, 480]]], { ...air, seed: 23, thin: 0.56, op: 0.75, tear: 90, deep: 40, blur: 5 });
  I.foulAir(C, [], [
    [[[1120, 200], [980, 216], [900, 256], [850, 296], [806, 316], [794, 298], [806, 282]], 15, 0.8],
    [[[1120, 320], [960, 336], [880, 340], [830, 348], [798, 352]], 18, 0.9],
    [[[1120, 440], [980, 420], [900, 384], [850, 378], [802, 380]], 15, 0.8],
    [[[1120, 540], [960, 506], [890, 452], [840, 420], [800, 414], [792, 434], [806, 450]], 14, 0.75]], { seed: 9 });
  C.raw('</g>'); return C.svg(); };
