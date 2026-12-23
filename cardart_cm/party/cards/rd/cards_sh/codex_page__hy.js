'use strict';
// Codex Page (SB, 2026-12-23). The stair hall of a library, evening, a fight on the stair. A foe comes down at him, its shoulder on fire, its hip crusted with ice -> the Elementalist holds up a leaf torn from the codex right beside it: the drawing on the leaf is this foe, cleaver, stance and all, and the scribe has coloured the same two places, the burning one orange, the frozen one blue.
// Medium, he close at the left, cut at the thigh. Anchor: the stair (cam). Layers: hall -> stair -> foe, its fire and frost -> him -> leaf -> the same foe in ink on it, marks -> his fingers over its edge.
const K = require('../r2kit'), M2 = require('../parts_el2'), E8 = require('../parts_el8'), PV = require('../parts_pv'), G = require('../parts_wo1'), H = require('../parts_sh2'), { hy } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('codex_page', { land: [820, 230] }), c = H.bookStair(C), lit = '#ffd890', tr = c.tr(4), zf = 2.75, p = c.P(tr[0] + 0.3, tr[1], zf), k = c.s(zf) * 1.76 / 490;
  const foe = (q, kk, x = {}) => E8.foe8(C, null, [], { p: q, k: kk, face: -1, bend: [10, 6, 0, -14, -22], dy: [0, 0, 0, 2, 4], head: -8, lit, eyes: 'wide', seed: 6, L: [400, 200], near: { sh: [-10, -250], el: [-74, -196], wr: [-128, -232], hand: 'open' }, back: { arm: [[4, -250], [104, -262], [124, -344]], cleaver: [-80, 1] }, ...x });
  const M = foe(p, k, { shadow: true }), fire = M.q(26, -262), ice = M.q(18, -120);
  M2.take(C, 'fire', M, { c: fire, r: 58 }, { k: 0.8, seed: 4 }); M2.take(C, 'frost', M, { c: ice, r: 74 }, {}); N30.ices26(C, [[[ice[0] - 24, ice[1] + 12], 58, 6.5], [[ice[0] - 6, ice[1] + 14], 24, 4.6], [[ice[0] + 20, ice[1] + 12], 38, 5.4]], { seed: 5 }); N30.cluster30(C, ice, 54, { seed: 9, g: -96, n: 11 });
  // him
  const at = [226, 446], s = 0.98, hold = [418, 268], m = M2.mage(C, { torso: 4, head: -4 }, { at, scale: s, bag: false, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: hold, grip: -84, len: 1.1 }, f: { to: [424, 384], grip: -84, len: 1.2 } });
  H.dimmed(C, 1.16, () => m.draw());
  const L = H.tornLeaf(C, [[410, 92], [630, 74], [648, 392], [426, 406]]);
  H.clip(C, L.d, () => { const o = L.P(0.55, 0.93), kk = 0.53, w = q => [o[0] + (q[0] - p[0]) / k * kk, o[1] + (q[1] - p[1]) / k * kk]; H.inkSketch(C, () => foe(o, kk, { glow: 0, lit: '#f0e4c8' })); const a = w(fire), b = w(ice);
    const fl = (x, y, h, d) => H.path(C, K.smooth([[x - h * 0.34, y], [x - h * 0.3, y - h * 0.4], [x - h * 0.02 + d, y - h], [x + h * 0.1, y - h * 0.5], [x + h * 0.34, y - h * 0.3], [x + h * 0.26, y + h * 0.04]], true, 0.7), '#e2601c', `opacity="0.88" stroke="#7a2a0a" stroke-width="2"`); fl(a[0] - 2, a[1] + 16, 50, 4); fl(a[0] + 22, a[1] + 26, 30, -3); fl(a[0] - 20, a[1] + 22, 24, 2);
    H.path(C, K.smooth([[b[0] - 34, b[1] - 20], [b[0] - 10, b[1] - 30], [b[0] + 18, b[1] - 24], [b[0] + 36, b[1] - 14], [b[0] + 30, b[1] - 2], [b[0] + 24, b[1] + 4], [b[0] + 20, b[1] + 24], [b[0] + 14, b[1] + 2], [b[0] + 2, b[1] + 2], [b[0] - 4, b[1] + 40], [b[0] - 12, b[1] + 2], [b[0] - 22, b[1] + 4], [b[0] - 26, b[1] + 22], [b[0] - 32, b[1] - 2]], true, 0.35), '#3a88c4', 'opacity="0.88" stroke="#143c60" stroke-width="2"');
    H.notes(C, L.P(0.13, 0.07), L.P(0.4, 0.065), { seed: 3 }); H.notes(C, L.P(0.13, 0.115), L.P(0.34, 0.11), { seed: 5 });
    for (const [q, x, y, i] of [[[a[0] + 16, a[1] - 4], 0.93, 0.6, 1], [[b[0] + 34, b[1] - 8], 0.94, 0.78, 2]]) { const e = L.P(x, y); H.line(C, [q, [(q[0] + e[0]) / 2, e[1]], e], 2, '#3a2214', 0.8); void i; } });
  // his fingers are behind the leaf, his thumbs on its face
  G.thumbOn(C, [426, 256], -16, 0.78); G.thumbOn(C, [434, 380], -14, 0.8);
  return C.svg(); });
