'use strict';
// Chimney Fire (exhaust set; Catalyst, Kindled). Chain: a tall brick flue stands behind the foes' line -> the fire in it
// has caught the soot of every card burnt before: it roars up out of the stack's mouth -> it is too much for
// the flue: great tongues break over both ways and the burning soot rains down onto the hoods of the whole line -> the Catalyst
// stands well clear at the left, his arm up against the heat.
// Anchor: the stack's mouth (its own drawn cap); the arcs start in the column above the mouth and end on the foes'
// measured hood tops (foePoly); the far fist is solved to his brow.
// Layers: glow -> stack -> column -> arcs -> foes (in front of the stack) -> flames on the hoods -> him.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('el_chimney_fire', { land: [790, 120], course: 'fire' }), V = require('../parts_pv'); P.inkDefs(C); const r = C.r;
  // the stack: brick front, a narrow side in shade, a corbelled cap blackened with soot
  const x0 = 735, x1 = 845, yT = 250, dpx = 26, dpy = -14;
  V.halo(C, [790, 130], 520, 0.8, '#ff8a34');
  C.raw(`<path d="${D([[x1, yT], [x1 + dpx, yT + dpy], [x1 + dpx, 640], [x1, 640]], true)}" fill="#4a2e22" stroke="#120a06" stroke-width="4"/>`);
  C.raw(`<rect x="${x0}" y="${yT}" width="${x1 - x0}" height="${640 - yT}" fill="${C.lin('#8a4e36', '#5a3224', 0)}" stroke="#120a06" stroke-width="4"/>`);
  let br = ''; for (let y = yT + 16, row = 0; y < 640; y += 18, row++) { br += `M${x0},${y}L${x1},${y}`; for (let x = x0 + (row % 2 ? 18 : 0); x < x1; x += 36) if (x > x0) br += `M${x},${y}L${x},${y - 18}`; }
  C.raw(`<path d="${br}" stroke="#2a1810" stroke-width="2" opacity="0.6" fill="none"/>`);
  C.raw(`<rect x="${x0}" y="${yT}" width="${x1 - x0}" height="70" fill="#140c08" opacity="0.5"/>`);   // soot
  const cap = [[x0 - 14, yT], [x1 + 14, yT], [x1 + 14, yT - 22], [x0 - 14, yT - 22]];
  C.raw(`<path d="${D(cap, true)}" fill="#3a2a22" stroke="#120a06" stroke-width="4"/>`);
  const mouthTop = [[x0 - 14, yT - 22], [x1 + 14, yT - 22], [x1 + 14 + dpx, yT - 22 + dpy], [x0 - 14 + dpx, yT - 22 + dpy]];
  C.raw(`<path d="${D(mouthTop, true)}" fill="#1a0c06" stroke="#120a06" stroke-width="3"/>`);
  const mouth = [(x0 + x1) / 2 + dpx / 2, yT - 26];
  // the two arcs rolling over and down: broad tapered bands of flame, a hot core, the tongues torn along their top
  const band = (pts, w0, w1) => { const q = CK.catmull(pts, 8), n = q.length, A = [], B = [], core = [];
    for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], d = X.norm([b[0] - a[0], b[1] - a[1]]), nn = [-d[1], d[0]], t = i / (n - 1), w = (w0 + (w1 - w0) * t) * (0.85 + 0.3 * Math.sin(i * 1.7)); A.push([q[i][0] + nn[0] * w, q[i][1] + nn[1] * w]); B.push([q[i][0] - nn[0] * w * 0.8, q[i][1] - nn[1] * w * 0.8]); core.push(q[i]); }
    S.smoke(C, X.even(pts, 16), (w0 + w1) * 0.95, { col: '#d8642a', shade: '#6a1e08', lit: '#ffd890', op: 0.95 });
    S.smoke(C, X.even(pts, 22), (w0 + w1) * 0.5, { col: '#ffb24a', shade: '#c8501a', lit: '#fff2c0', op: 0.9 });
    C.raw(`<path d="${D(core, false)}" fill="none" stroke="#fff0b8" stroke-width="${f((w0 + w1) * 0.16)}" stroke-linecap="round" opacity="0.7" filter="url(#soft)"/>`);
    return { A, q }; };
  // the foes, measured first so the arcs land on their hoods
  const FX = [[560, 380], [680, 420], [930, 420], [1060, 380]].map(([x, h]) => ({ x, h, F: hy.foe(C, 'stand', { at: [x, 640], h, measure: true }) }));
  const hood = Fo => { const q = EL.foePoly(Fo.F), y = Math.min(...q.map(p => p[1])); return [q.find(p => p[1] === y)[0], y]; };
  const hL = hood(FX[1]), hR = hood(FX[2]), hLL = hood(FX[0]), hRR = hood(FX[3]);
  const colTop = [mouth[0], 40];
  // the fire out of the stack: a hard column straight up, then rolling over both ways and down on to the hoods
  { const q = V.rng11(14), l = []; for (let i = 0; i < 26; i++) { const t = q() * 2 - 1; l.push({ b: [mouth[0] + t * 46, mouth[1] + 14], a: -90 + t * 15 + (q() - 0.5) * 8, L: 150 + q() * 150 * (1 - Math.abs(t) * 0.5), w: 46 + q() * 36, s: (q() - 0.5) * 30, ph: q() * 6 }); } l.sort((a, b) => b.L - a.L);
    // it is too much for the flue: great tongues break over sideways either way, sagging as they go, dark soot rolling above them
    V.smokeMass(C, Array.from({ length: 15 }, (_, i) => { const t = i / 14 * 2 - 1; return [mouth[0] + t * 210, 10 + Math.abs(t) * 20 + (q() - 0.5) * 24, 46 + q() * 34, q()]; }), { fire: [mouth[0], 120], reach: 420, op: 0.55 });
    const g2 = []; for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) { const t = (i + q() * 0.6) / 9; g2.push({ b: [mouth[0] + sg * (8 + q() * 24), mouth[1] - 40 - t * 40], a: -90 + sg * (28 + t * 50), L: 210 + t * 130 + q() * 70, w: 62 + q() * 34, s: sg * (30 + q() * 46), ph: q() * 6 }); } g2.sort((a, b) => b.L - a.L); V.flames(C, g2, { glow: 0.35 });
    // burning soot coming down out of it on to the hoods
    for (let i = 0; i < 24; i++) { const Fo = FX[i % 4], h = hood(Fo), t = q(), p = [h[0] + (q() - 0.5) * 90 * (1.2 - t), h[1] - 20 - (1 - t) * 150], w = 3 + q() * 7; V.halo(C, p, 16 + w * 1.5, 0.7); C.raw(`<path d="M${f(p[0] - w)},${f(p[1])}L${f(p[0] - w * 0.3)},${f(p[1] - w * 0.8)}L${f(p[0] + w)},${f(p[1] - w * 0.2)}L${f(p[0] + w * 0.4)},${f(p[1] + w * 0.8)}Z" fill="#1c0e08" stroke="#ff9a3a" stroke-width="1.8"/><path d="M${f(p[0])},${f(p[1] - w)}q${f((q() - 0.5) * 8)},${f(-12 - q() * 12)} ${f((q() - 0.5) * 12)},${f(-24 - q() * 26)}" stroke="#ffc060" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/>`); }
    V.flames(C, l, { glow: 0.4 }); }
  // the foes, then the fire coming down on every hood
  for (const Fo of FX) hy.foe(C, 'stand', { at: [Fo.x, 640], h: Fo.h });
  FX.forEach((Fo, i) => { const h = hood(Fo), sg = Fo.x < 790 ? -1 : 1; V.blaze(C, [h[0] + sg * 6, h[1] + 20], 118 + (i % 2) * 34, 34, 11, { seed: 30 + i * 7, lean: sg * 10, char: false }); });
  // him, small at the left, well clear: the far forearm up across his brow against the heat
  const at = [190, 600], sc = 0.92, o = { key: 'elementalist_catalyst', hide: ['sign', 'book'] };
  let pose = Object.assign({ torso: -10, head: -14 }, { upperarm_n: 10, forearm_n: 100, hand_n: 20 });
  const R0 = EL.hero(C, pose, at, sc, o), eye = R0.eye();
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), [eye[0] + 26, eye[1] - 18], { sh: [-160, 40], el: [0, 72] }).pose;
  const R = EL.hero(C, pose, at, sc, o);
  R.put();
  console.error('  chimney: hoods', JSON.stringify([hLL, hL, hR, hRR].map(q => q.map(Math.round))), 'grip', R.grip().map(Math.round), 'eye', eye.map(Math.round));
  C._R = R; return C.svg();
};
