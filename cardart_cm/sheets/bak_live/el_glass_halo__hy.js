'use strict';
// Hand Mirror (repair 2026-12-22). A dressing chamber by candlelight: he holds up a great oval hand mirror, close to us -> in its glass, three foes coming on, each with its own course upon it -> the mirror throws those colours back
// -> they lie on him and on the bulwark behind him in rows of bright scales, like mail.
// Anchor: the mirror's handle in his fist; the foes are drawn inside the glass's own ellipse. Layers: chamber -> bulwark + light -> him + light -> mirror -> his fist on the handle.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_glass_halo', { land: [300, 260], course }), cs = [M.NEXT[course], course, M.NEXT[M.NEXT[course]]], col = c => c === 'void' ? '#9a62ec' : M.CC[c][0], cols = cs.map(col); E4.dressingChamber(C, {});
  const Mr = E4.handMirror(C, [266, 236], -17, 154, 190, 134), g = Mr.grip(0.52), from = [430, 300];
  for (const [t, q, w, i] of [[-0.3, [900, 330], 60, 0], [0.0, [900, 440], 56, 1], [-0.1, [650, 420], 60, 2], [0.3, [650, 520], 56, 1]]) E4.beam(C, Mr.P(150 * Math.cos(t), 188 * Math.sin(t)), q, 8, w, cs[i], { op: 0.22 });
  const B = W.him(C, { torso: -4, head: 4 }, { at: [962, 646], scale: 1.2, mirror: true }, { n: { to: [834, 452], open: true, spread: 0.45, curl: 0.15, bend: 1 }, f: { to: [905, 560], bend: 1 } }); E4.lightMail(C, () => B.draw(), cols, from, { reach: 720, w: 36, op: 0.9 }); B.only(['head'], true); E4.lightMail(C, () => B.top('n', ['fore', 'hand']), cols, from, { reach: 720, w: 36, op: 0.8 });
  const R = M.mage(C, { torso: -9, head: 8 }, { at: [648, 652], scale: 1.3, mirror: true, course, legs: null, bag: false }, { n: { to: g, grip: 73, bend: 1, len: 1.2 }, f: { to: [540, 480], open: true, spread: 0.4, curl: 0.1, bend: 1 } }); E4.lightMail(C, () => R.draw(), cols, from, { reach: 520, w: 34, op: 0.9 }); R.only(['head']); R.eye();
  Mr.inside(() => { C.raw('<rect x="60" y="0" width="460" height="470" fill="#4a5450"/><rect x="60" y="330" width="460" height="140" fill="#2c302c"/>'); PV.halo(C, [282, 200], 210, 0.8, '#d8e0cc'); for (const x of [120, 210, 350, 440]) C.raw(`<path d="M${x},20V330" stroke="#1c221e" stroke-width="5" opacity="0.6"/>`);
    const at = [[166, 446, 0.62, 1, -4], [398, 440, 0.62, -1, 6], [286, 470, 0.74, -1, 4]], who = [0, 2, 1]; at.forEach(([x, y, k, fc, h], i) => { const F = E.stand(C, [x, y], k, { bend: [0, 4 * fc, 8 * fc, 10 * fc, 18 * fc], face: fc, head: h, L: [282, 120], lit: '#c8d4c4', eyes: 'wide', seed: 4 + i, glow: 0.26, near: i === 1 ? { el: [-60, -200], wr: [-40, -290], hand: 'open' } : { el: [50 * fc, -170], wr: [100 * fc, -190], hand: 'open' } }), cc = cs[who[i]], p = [x + 8 * fc * k, y - 218 * k]; M.take(C, cc, F, { c: [p[0], p[1] + 60 * k], r: 30 * k }, { k: 0.4 }); M.hit(C, cc, p, 58 * k, { dir: [0.2, 1], avoid: F.eyesAt.map(e => [...e, 30]), seed: 4 + i }); E.eyes(C, F, k); }); });
  Mr.frame();
  E4.lightMail(C, () => R.top('n', ['fore', 'hand', 'sleeve']), cols, from, { reach: 520, w: 34, op: 0.7 }); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
