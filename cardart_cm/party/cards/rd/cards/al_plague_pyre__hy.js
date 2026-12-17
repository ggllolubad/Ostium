'use strict';
// The Plague Pyre (hybrid, legendary): a line of sick foes, green fumes rising off them; where the fumes are thickest
// they catch in small blue tongues of flame. The flame starts on the foes themselves, not from a thrown pot; its light
// falls on the fumes. The plaguewright, beak mask on, watches from the side.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('al_plague_pyre', { land: [760, 230] });
  const pose = { torso: 2, head: 4, upperarm_n: 20, forearm_n: -30, upperarm_f: 10, forearm_f: -20, thigh_n: -8, shin_n: 6, thigh_f: 8, shin_f: 2 };
  const R = hy.heroProbe(C, 'alchemist_plaguewright', pose, { at: [190, 420], scale: 0.9 });
  R.draw();
  const F = S.foes(C, [{ pose: 'doubled', x: 500, h: 400 }, { pose: 'stand', x: 720, h: 470 }, { pose: 'cower', x: 940, h: 440 }]);
  // the fumes off each sick body, thickest over the middle; blue flame standing on them where they are thickest
  F.forEach((q, i) => { S.fume(C, [q.top[0] + 10, q.top[1] + 10], { h: 260, w: 76, col: '#b0cc58', op: 0.62, seed: i + 1, drift: 24 });
    for (let k = 0; k < 3; k++) { const x0 = q.top[0] - 30 + k * 30, y0 = q.top[1] - 10; C.raw(`<path d="M${x0},${y0}c-14,-30 18,-46 4,-80 c-10,-26 14,-40 10,-64" stroke="#c8dc70" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>`); } });
  // the fire, drawn as the game's fire but in the cold blue of corpse-light, and caught differently on each body so no two
  // repeat: the tall one in the middle is fully alight, a fan of flame thrown up off its back and far shoulder; the
  // cowering one has flame running along its hunched shoulder; the bent one nearest the plaguewright has only just
  // caught, a few low tongues along its spine. Between them the thickest of the fume has caught in loose licks of
  // flame hanging in the air, so the fire reads as the fume igniting, not as hats on heads
  const BLUE = { ink: '#0a1030', outer: '#2a44bc', mid: '#5a9cf0', core: '#bfe8ff', hot: '#f4fcff', smoke: '#8a9a40' };
  const backOf = q => [2 * q.head[0] - q.shoulder[0], q.shoulder[1]];
  hy.E.burst(C, 'fire', [backOf(F[1])[0] + 4, backOf(F[1])[1] + 10], 128, [0.1, -1], { col: BLUE });
  // from it the fire is spreading to the two beside it: single tongues catching along the sides that face the middle
  // one, tallest nearest it, leaning away from it on the heat; none on the hoods
  const Ek = require('../elem');
  const spread = (q, side, n, hMax, seed) => { const o = q.outline, top = Math.min(...o.map(p => p[1])), bot = Math.max(...o.map(p => p[1])), cx = o.reduce((a, p) => a + p[0], 0) / o.length;
    const e = o.filter(p => (p[0] - cx) * side > 0 && p[1] > top + 40 && p[1] < top + (bot - top) * 0.55).sort((x, y) => x[1] - y[1]);
    for (let i = 0; i < n && e.length; i++) { const p = e[Math.min(e.length - 1, Math.round(i * (e.length - 1) / Math.max(1, n - 1)))], hh = hMax * (1 - i * 0.18) * (0.8 + 0.4 * ((Math.sin(seed + i * 7.3) + 1) / 2)), lean = [-side * hh * 0.35, -4];
      const b0 = [p[0] + side * 4, p[1] + 10], cu = i % 2 ? 1 : -1;
      // a small fire, not a single fin: a tall tongue and a shorter one beside it, curling apart, a pale core low
      Ek.inked(C, Ek.tongue([b0[0] + side * hh * 0.2, b0[1] + 2], hh * 0.32, hh * 0.62, [0, -1], [lean[0] * 0.6, 0], -cu * 1.2), BLUE.outer, 2.4, 0.95, BLUE.ink);
      Ek.inked(C, Ek.tongue(b0, hh * 0.4, hh, [0, -1], [lean[0] * 0.5, 0], cu * 1.1), BLUE.outer, 2.4, 0.95, BLUE.ink);
      Ek.flat(C, Ek.tongue([b0[0] + side * hh * 0.08, b0[1]], hh * 0.22, hh * 0.5, [0, -1], [lean[0] * 0.25, 0], cu * 0.6), BLUE.mid);
      Ek.flat(C, Ek.tongue([b0[0] + side * hh * 0.06, b0[1]], hh * 0.12, hh * 0.24, [0, -1], [0, 0], 0), BLUE.core); } };
  spread(F[2], -1, 2, 96, 2);
  spread(F[0], 1, 1, 62, 5);
  // the fume catching between them: blue embers and sparks drifting up through the thickest of it, lit from below
  { let k = 0; const rnd = () => { const x = Math.sin(++k * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 26; i++) { const x = F[0].top[0] + rnd() * (F[2].top[0] - F[0].top[0] + 60), y = 60 + rnd() * 200, r = 1.6 + rnd() * 2.6;
      C.raw(`<path d="M${f(x)},${f(y)}l${f(2 + rnd() * 4)},${f(-6 - rnd() * 8)}" stroke="${rnd() < 0.5 ? BLUE.core : BLUE.mid}" stroke-width="${f(r)}" stroke-linecap="round"/>`); }
    S.glow(C, [F[1].top[0] + 20, F[1].top[1] - 60], 170, BLUE.mid, 0.3); }
  return C.svg();
};
