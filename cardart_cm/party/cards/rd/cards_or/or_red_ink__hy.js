'use strict';
// Vermilion (file id or_red_ink; OS, 2026-12-23). The edge of a bare wood in deep snow. A foe, cut across the breast in the fight, has gone down on its knees, its cleaver let fall in the snow -> the Fatebinder bends over it -> she dips her quill, point down, into the open wound as into an inkwell -> the nib is wet with its red, the colour she writes with; more of it runs down into the snow.
// Anchor: the wound. Layers: wood, snow -> foe's far arm, foe, wound, blood -> pool -> her -> quill -> her near hand -> snow falling.
const { K, PV, X, Y, HX, Q, Q5, hy, f, INK, line, body, path, S, clip, rng, SOFT, D2, mix, SH, snowEdge, flakes, under, LOG, P2 } = require('../parts_ors'), T3 = require('../parts_du3'), A3 = require('../parts_al3');
module.exports = () => {
  const C = hy.card('or_red_ink', { land: [600, 230] }), r = rng(4), lit = '#e8e4f0'; snowEdge(C);
  // the foe: kneeling, the robe spread round it on the snow, thrown back a little from her
  const w = [694, 440]; under(C, 760, 596, 200, 14, 0.5);
  Q.T.backArm(C, { col: '#0c0807' }, [806, 380], [890, 440], [936, 352], 1.12, 'open', lit);
  body(C, S([[628, 590], [650, 552], [700, 520], [840, 516], [900, 552], [940, 588], [900, 602], [840, 596], [780, 606], [720, 598], [670, 604]], 0.6), { col: '#0c0807', dark: '#000', lite: '#0c0807', w: 4, r: 8, ink: lit });
  Y.foe(C, [[770, 640], [768, 560], [758, 470], [768, 392], [786, 336]], 1.12, -1, { L: [420, 160], lit, eyes: 'wide', seed: 5, head: -14, rimW: 4, glow: 0.2, shadow: false, hem: false, w: [104, 96, 90, 84, 44], near: { sh: [716, 398], el: [694, 504], wr: [612, 530], hand: 'open', drop: 0 } });
  // the wound: a ragged gash across the breast, wet, one long run and a short one
  const g0 = [[w[0] - 6, w[1] - 26], [w[0] + 14, w[1] - 10], [w[0] + 30, w[1] + 8], [w[0] + 66, w[1] + 24], [w[0] + 58, w[1] + 34], [w[0] + 26, w[1] + 30], [w[0] + 2, w[1] + 12], [w[0] - 12, w[1] - 8]], gd = S(g0, 0.6);
  C.raw(`<g transform="translate(24,-8)">`); path(C, gd, '#7c100c', `stroke="${lit}" stroke-width="3" stroke-opacity="0.8"`); clip(C, gd, () => { line(C, [[w[0], w[1] - 10], [w[0] + 26, w[1] + 14], [w[0] + 60, w[1] + 28]], 9, '#2c0404', 0.85); line(C, [[w[0] - 4, w[1] - 2], [w[0] + 20, w[1] + 22], [w[0] + 50, w[1] + 32]], 4, '#e84c38', 0.9); }); T3.thinRun(C, [[w[0] + 12, w[1] + 22], [w[0] + 14, w[1] + 64], [w[0] + 6, w[1] + 128]], 6, 3); T3.thinRun(C, [[w[0] + 48, w[1] + 34], [w[0] + 50, w[1] + 52], [w[0] + 48, w[1] + 74]], 4, 6); C.raw('</g>');
  // the red in the snow: a soft-edged stain that has sunk in, drops round it
  { const c = [664, 590], q = Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.2832, k = 0.84 + r() * 0.3; return [c[0] + Math.cos(t) * 74 * k, c[1] + Math.sin(t) * 13 * k]; }), d = S(q, 0.9); C.raw(`<path d="${d}" fill="#e88c84" stroke="#e88c84" stroke-width="10" opacity="0.6" ${SOFT}/>`); path(C, d, '#a8140e'); line(C, [[c[0] - 44, c[1] - 4], [c[0] - 8, c[1] - 8], [c[0] + 30, c[1] - 5]], 3, '#ff9c8c', 0.8); for (const [x, y, k] of [[548, 580, 5], [566, 596, 3.4], [752, 602, 4], [530, 600, 2.6], [596, 566, 3]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${k * 1.5}" ry="${k * 0.7}" fill="#a8140e"/>`); }
  // its cleaver, dropped, the blade's corner sunk
  C.raw(`<ellipse cx="996" cy="560" rx="60" ry="7" fill="#7c7c98" opacity="0.6" ${SOFT}/>`); Q.T.noHalo(C, () => HX.steelCleaver(C, [1030, 500], [Math.cos(2.5), Math.sin(2.5)], -1, 0.95, {})); path(C, S([[930, 566], [950, 552], [976, 548], [1004, 554], [1026, 566], [980, 574]], 0.7), '#e4e2ea', 'stroke="#9c9cb4" stroke-width="2.4"');
  // her: bent over it, the page's hand held back with the open writ
  const tip = [w[0] + 40, w[1] + 4], qa = 60, g = [tip[0] - Math.cos(qa * D2) * 62, tip[1] - Math.sin(qa * D2) * 62]; under(C, 340, 606, 190, 14, 0.55);
  const R = Q.seer(C, { cls: 'oracle_fatebinder', at: [356, 520], scale: 1.36, torso: 12, head: 10, hide: ['quill'], lit: { dx: -5, dy: 5, rim: lit } }, { n: { to: g, hand: 'pinch', abs: 16, dir: [0, 1] }, f: { to: [392, 516], hand: 'fist', abs: 100, e: [424, 424] } }); LOG(`ver tip ${P2(tip)} g ${P2(g)} nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)}`);
  SH.halo(C, 0, () => R.draw({ mid: () => { A3.fallingQuill(C, tip, qa, 210, { ink: 0 }); line(C, [tip, [tip[0] - Math.cos(qa * D2) * 40, tip[1] - Math.sin(qa * D2) * 40]], 6, '#a8140e'); } }));
  // the wound's near lip over the nib
  path(C, S([[tip[0] - 14, tip[1] - 2], [tip[0], tip[1] + 3], [tip[0] + 16, tip[1] + 10], [tip[0] + 12, tip[1] + 18], [tip[0] - 4, tip[1] + 12]], 0.7), '#7c100c'); line(C, [[tip[0] - 14, tip[1] - 1], [tip[0], tip[1] + 5], [tip[0] + 16, tip[1] + 12]], 3, '#e84c38'); flakes(C, 80);
  void K; void PV; void X; void Q5; void INK; void mix; return C.svg();
};
