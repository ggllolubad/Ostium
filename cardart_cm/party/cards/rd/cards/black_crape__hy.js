'use strict';
// Black Crape (hybrid): the doomsayer flings a long length of black mourning crape; it flies from the hand in a falling
// arc and settles over the cowering foe's hood like a widow's veil. No bell anywhere.
const hy = require('../hy');
const { smooth } = require('../kit');
module.exports = () => {
  const C = hy.card('black_crape', { land: [800, 220] }), pal = C.pal;
  const F = hy.foe(C, 'cower', { at: [880, 610], h: 510 });
  const pose = { torso: 6, head: -10, upperarm_n: -34, forearm_n: 50, hand_n: -16, upperarm_f: 150, forearm_f: -100, thigh_n: -30, shin_n: 30, thigh_f: 24, shin_f: 4 };
  const R = hy.heroProbe(C, 'hexweaver_doomsayer', pose, { at: [300, 440], scale: 1.0, hide: ['handbell', 'staff', 'pin'], hand: 'hand_n' });
  R.draw();
  const hand = R.most('hand_n', [1, -0.3]);
  C.raw('<g filter="url(#fig)">');
  // the veil: the cloth's far end settled over the hood, falling to either side in folds, the eyes dim behind it
  const hd = F.head, top = F.top, hood = F.outline.slice(5, 11), hx0 = Math.min(...hood.map(p => p[0])) - 12, hx1 = Math.max(...hood.map(p => p[0])) + 12, hy0 = Math.min(...hood.map(p => p[1])) - 10, hem = hd[1] + 74;
  const veil = smooth([[hx0 + 10, hy0 + 26], [(hx0 + hx1) / 2 - 10, hy0 - 4], [hx1 - 6, hy0 + 18], [hx1 + 4, hd[1] + 20], [hx1 + 10, hem + 16], [hx1 - 26, hem + 4], [(hx0 + hx1) / 2 + 4, hem + 20], [hx0 + 24, hem - 2], [hx0 - 8, hem + 12], [hx0 - 4, hd[1] - 10]], true, 0.7);
  C.fill(veil, '#17121b', 1, `stroke="${pal[3]}" stroke-width="9" stroke-opacity="0.35" stroke-linejoin="round"`); C.fill(veil, '#17121b', 1, 'stroke="#06040a" stroke-width="4" stroke-linejoin="round"');
  for (const [k, y0, y1] of [[0.18, 30, 96], [0.4, 14, 104], [0.62, 18, 98], [0.84, 30, 100]]) { const x = hx0 + (hx1 - hx0) * k; C.line(`M${x},${hy0 + y0}q${k > 0.5 ? 6 : -6},${(y1 - y0) / 2} ${k > 0.5 ? 2 : -2},${y1 - y0}`, { w: 2.4, col: '#06040a', op: 0.8 }); }
  for (const [x, y] of [[-20, -2], [8, -4]]) C.raw(`<circle cx="${hd[0] + x}" cy="${hd[1] + y}" r="5" fill="${pal[3]}" opacity="0.35"/>`);
  // the length in the air: from the hand, up in a falling arc, down onto the veil's crown; it turns over twice as it
  // flies, so its width swells and narrows and its dull back shows where it turns
  const p0 = [hand[0] + 6, hand[1]], p3 = [(hx0 + hx1) / 2 - 6, hy0 + 4], c1 = [p0[0] + 90, p0[1] - 175], c2 = [p3[0] - 170, p3[1] - 130];
  const bz = t => { const s = 1 - t; return [s * s * s * p0[0] + 3 * s * s * t * c1[0] + 3 * s * t * t * c2[0] + t * t * t * p3[0], s * s * s * p0[1] + 3 * s * s * t * c1[1] + 3 * s * t * t * c2[1] + t * t * t * p3[1]]; };
  const N = 48, A = [], B = [], wid = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = bz(t), q = bz(Math.min(1, t + 0.01)), r = bz(Math.max(0, t - 0.01)), d = [q[0] - r[0], q[1] - r[1]], l = Math.hypot(d[0], d[1]), nn = [-d[1] / l, d[0] / l];
    const w = (26 + 12 * Math.sin(Math.PI * t)) * Math.min(1, 0.35 + t * 8) * Math.cos(t * Math.PI * 1.5 + 0.25); wid.push(w);
    const ww = Math.max(5, Math.abs(w)), ra = 3.5 * Math.sin(t * 47), rb = 3.5 * Math.sin(t * 39 + 1); A.push([p[0] + nn[0] * (ww + ra), p[1] + nn[1] * (ww + ra)]); B.push([p[0] - nn[0] * (ww + rb), p[1] - nn[1] * (ww + rb)]); }
  const band = (i0, i1) => 'M' + A.slice(i0, i1 + 1).concat(B.slice(i0, i1 + 1).reverse()).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
  C.fill(band(0, N), '#1e1824', 1, 'stroke="#06040a" stroke-width="4.5" stroke-linejoin="round"');
  let i0 = 0; for (let i = 1; i <= N; i++) if (i === N || Math.sign(wid[i]) !== Math.sign(wid[i0])) { if (wid[i0] < 0) C.fill(band(i0, i), '#0c0810', 0.9); i0 = i; }
  // the crape's crinkle and a dull sheen down the face that shows
  for (let i = 2; i < N - 1; i += 2) if (wid[i] > 8) { const a = A[i], b = B[i]; C.line(`M${(a[0] * 0.8 + b[0] * 0.2).toFixed(1)},${(a[1] * 0.8 + b[1] * 0.2).toFixed(1)}L${(a[0] * 0.3 + b[0] * 0.7).toFixed(1)},${(a[1] * 0.3 + b[1] * 0.7).toFixed(1)}`, { w: 1.6, col: '#06040a', op: 0.6 }); }
  const sheen = []; for (let i = 0; i <= N; i++) sheen.push([(A[i][0] * 0.65 + B[i][0] * 0.35), (A[i][1] * 0.65 + B[i][1] * 0.35)]);
  C.line('M' + sheen.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L'), { w: 3, col: pal[3], op: 0.22 });
  C.raw('</g>');
  return C.svg();
};
