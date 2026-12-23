'use strict';
// Hand Mirror (repair 2026-12-22). A dressing chamber by candlelight: he holds up a great oval hand mirror, close to us -> in its glass, three foes coming on, each with its own course upon it -> the mirror throws those colours back
// -> they lie on him and on the bulwark behind him in rows of bright scales, like mail.
// Anchor: the mirror's handle in his fist; the foes are drawn inside the glass's own ellipse. Layers: chamber -> bulwark + light -> him + light -> mirror -> his fist on the handle.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), X = require('../parts_el14'), { hy, f, smooth } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_glass_halo', { land: [300, 260], course }), cs = [M.NEXT[course], course, M.NEXT[M.NEXT[course]]], col = c => c === 'void' ? '#9a62ec' : M.CC[c][0], cols = cs.map(col); E4.dressingChamber(C, {});
  const Mr = E4.handMirror(C, [266, 236], -17, 154, 190, 134), g = Mr.grip(0.52), from = [430, 300];
  for (const [t, q, w, i] of [[-0.3, [900, 330], 60, 0], [0.0, [900, 440], 56, 1], [-0.1, [650, 420], 60, 2], [0.3, [650, 520], 56, 1]]) E4.beam(C, Mr.P(150 * Math.cos(t), 188 * Math.sin(t)), q, 8, w, cs[i], { op: 0.22 });
  // a thin coat of mirror light over shoulders and chest only, thinning out at its border: their clothes stay what they are
  const coat = (fn, d, reach) => X.within(C, d, () => { const b = C.body.length; E4.lightMail(C, fn, cols, from, { reach, w: 26, op: 0.85 }); }, 13);
  const LB = {}, B = W.him(C, { torso: -4, head: 4 }, { at: [962, 646], scale: 1.2, mirror: true, lit: LB }, { n: { to: [834, 452], open: true, spread: 0.45, curl: 0.15, bend: 1 }, f: { to: [905, 560], bend: 1 } }); B.draw(); coat(() => { Object.assign(LB, { dx: 0, dy: 0 }); B.draw(); }, 'M872,452C900,420 960,424 1010,440C1060,452 1078,500 1072,560L1060,640H880C868,580 862,500 872,452Z', 720); Object.assign(LB, { dx: 0, dy: 0 }); B.only(['head']); B.top('n'); // no second light edge or halo over his own body
  const R = M.mage(C, { torso: -9, head: 8 }, { at: [648, 652], scale: 1.3, mirror: true, course, legs: null, bag: false }, { n: { to: g, grip: 73, bend: 1, len: 1.2 } }); R.draw(); coat(() => R.draw({ near: false }), 'M566,404C590,356 640,312 700,318C752,326 768,392 764,470L752,560C700,580 620,580 574,556C556,500 552,440 566,404Z', 620); R.only(['head']); R.eye(); R.top('n', ['mouth', 'fore', 'sleeve']);
  Mr.inside(() => { C.raw('<rect x="60" y="0" width="460" height="470" fill="#4a5450"/><rect x="60" y="330" width="460" height="140" fill="#2c302c"/>'); PV.halo(C, [282, 200], 210, 0.8, '#d8e0cc'); for (const x of [120, 210, 350, 440]) C.raw(`<path d="M${x},20V330" stroke="#1c221e" stroke-width="5" opacity="0.6"/>`);
    const at = [[166, 446, 0.62, 1, -4], [398, 440, 0.62, -1, 6], [286, 470, 0.74, -1, 4]], who = [0, 2, 1]; at.forEach(([x, y, k, fc, h], i) => { const F = E.stand(C, [x, y], k, { bend: [0, 4 * fc, 8 * fc, 10 * fc, 18 * fc], face: fc, head: h, L: [282, 120], lit: '#c8d4c4', eyes: 'wide', seed: 4 + i, glow: 0.26, near: i === 1 ? { el: [-60, -200], wr: [-40, -290], hand: 'open' } : { el: [50 * fc, -170], wr: [100 * fc, -190], hand: 'open' } }), cc = cs[who[i]], p = [x + 8 * fc * k, y - 218 * k]; T18(C, cc, F, p, 58 * k, () => M.take(C, cc, F, { c: [p[0], p[1] + 60 * k], r: 30 * k }, { k: 0.4 }), { bolt: false, burn: 0 }); M.hit(C, cc, p, 58 * k, { dir: [0.2, 1], avoid: F.eyesAt.map(e => [...e, 30]), seed: 4 + i }); E.eyes(C, F, k); }); });
  Mr.frame();
  R.top('n', ['fore', 'hand', 'sleeve']); R.veins('n');
  return C.svg();
});
module.exports.courses = true;
