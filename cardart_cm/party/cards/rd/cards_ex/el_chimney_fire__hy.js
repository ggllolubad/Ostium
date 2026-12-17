'use strict';
// Chimney Fire (exhaust set; Catalyst, Kindled). Chain: a tall brick flue stands behind the foes' line -> the fire in it
// has caught the soot of every card burnt before: it roars up out of the stack's mouth -> the column is too much for
// the flue and curls over both ways, rolling down in two burning arcs onto the hoods of the whole line -> the Catalyst
// stands well clear at the left, his arm up against the heat.
// Anchor: the stack's mouth (its own drawn cap); the arcs start in the column above the mouth and end on the foes'
// measured hood tops (foePoly); the far fist is solved to his brow.
// Layers: glow -> stack -> column -> arcs -> foes (in front of the stack) -> flames on the hoods -> him.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('el_chimney_fire', { land: [800, 120] }); P.inkDefs(C); const r = C.r;
  // the stack: brick front, a narrow side in shade, a corbelled cap blackened with soot
  const x0 = 735, x1 = 845, yT = 250, dpx = 26, dpy = -14;
  C.glow(790, 110, 420, '#ffb050', 0.6);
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
  // the column out of the mouth
  X.fire(C, [mouth[0], mouth[1] + 10], 160, 200, { n: 5, smoke: 0, drift: 0.05, bare: true });
  const arcL = band([[mouth[0] - 6, 120], [mouth[0] - 40, 60], [mouth[0] - 130, 50], [hL[0] + 10, hL[1] - 70], [hL[0] - 40, hL[1] - 30], [hLL[0] + 6, hLL[1] - 16]], 40, 22);
  const arcR = band([[mouth[0] + 6, 120], [mouth[0] + 40, 60], [mouth[0] + 130, 50], [hR[0] - 10, hR[1] - 70], [hR[0] + 40, hR[1] - 30], [hRR[0] - 6, hRR[1] - 16]], 40, 22);
  // the foes, then the fire coming down on every hood
  for (const Fo of FX) hy.foe(C, 'stand', { at: [Fo.x, 640], h: Fo.h });
  for (const Fo of FX) { const h = hood(Fo); X.fire(C, [h[0], h[1] + 26], 70, 90, { n: 3, smoke: 0, drift: 0.1, bare: true }); C.glow(h[0], h[1], 90, '#ffb050', 0.55); }
  // him, small at the left, well clear: the far forearm up across his brow against the heat
  const at = [190, 600], sc = 0.92, o = { key: 'elementalist_catalyst', hide: ['sign', 'book'] };
  let pose = Object.assign({ torso: -10, head: -14 }, { upperarm_n: 10, forearm_n: 100, hand_n: 20 });
  const R0 = EL.hero(C, pose, at, sc, o), eye = R0.eye();
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), [eye[0] + 26, eye[1] - 18], { sh: [-160, 40], el: [0, 72] }).pose;
  const R = EL.hero(C, pose, at, sc, o);
  R.put();
  C.glow(R.eye()[0] + 30, R.eye()[1], 120, '#ffb050', 0.35);
  console.error('  chimney: hoods', JSON.stringify([hLL, hL, hR, hRR].map(q => q.map(Math.round))), 'grip', R.grip().map(Math.round), 'eye', eye.map(Math.round));
  C._R = R; return C.svg();
};
