'use strict';
// Clinker (exhaust set, Elementalist; Focus, and a Conjoin once 4 cards are exhausted).
// Chain: his inks have been burnt in the brass vessel -> what is left is clinker -> he lifts a fused lump of it out of
// the vessel's mouth with iron tongs -> two of his inks are glazed into it, run together (the Conjoin); it is still
// hot, a crack glowing and a thread of smoke off it; the vessel's mouth glows from the fire still banked inside.
// Anchor: the vessel's mouth (trace/ey__el_brass_reservoir.json, t_ey_reservoir.py: the mouth's span and lip measured
// from the cut-out's pixels, an ellipse through them; its foot line likewise). The vessel stands with its measured foot
// on the floor; the lump is put a hand above the mouth's middle; the tongs' jaws close round the lump; his far fist is
// solved onto the tongs' grip and the fist turned to lie along them (EL.aimFar); his near palm is solved onto a
// (near arm let fall at his side).
// Layers: floor shadow -> the vessel -> the glow and dark in its mouth -> hero -> the lump -> the tongs, their jaws
// closing over its top and bottom edges -> his far fist again over the handles -> the smoke.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), EL = require('../parts_el'), Y = require('../parts_ey'), S = Y.S, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('el_clinker', { land: [640, 300], course: 'toxin' }); P.inkDefs(C); Y.defs(C);
  // his far fist first (solved forward and down from his shoulder, the fist turned along the tongs); the lump at the
  // tongs' far end; the vessel set so its measured mouth is a hand below the lump, its measured foot on the floor
  const o = { hide: ['sign', 'book'] }, sc = 1.5, hat = [250, 560], tang = -18 * Math.PI / 180, TL = 200;
  let pose = Object.assign({ torso: 22, head: 14 }, EL.HANG);
  const S0 = EL.hero(C, pose, hat, sc, o).J('upperarm_f'), g = [S0[0] + 150, S0[1] - 120];
  for (let it = 0; it < 3; it++) { pose = EL.reachPt(C, pose, hat, sc, o, '_f', R0 => R0.grip(), g, { sh: [-175, 40], el: [-10, 72], step: 3 }).pose; pose = EL.aimFar(C, pose, hat, sc, tang * 180 / Math.PI, Object.assign({ hmin: -180, hmax: 180 }, o)); }
  const R = EL.hero(C, pose, hat, sc, o), gr = R.grip(), lump = [gr[0] + Math.cos(tang) * TL, gr[1] + Math.sin(tang) * TL], lr = 46;
  const id = 'el_brass_reservoir', TR = require('../../../../trace/ey__el_brass_reservoir.json'), fl = TR.lines.foot, ip = fl[Math.floor(fl.length / 2)], vs = 0.46;
  const m0 = TR.regions.mouth_e.reduce((a, q) => [a[0] + q[0] / TR.regions.mouth_e.length, a[1] + q[1] / TR.regions.mouth_e.length], [0, 0]);
  const cp = [lump[0] + 40 - (m0[0] - ip[0]) * vs, lump[1] + 190 - (m0[1] - ip[1]) * vs];
  const at = q => P.pinAt(ip, cp, 0, vs, q, false), mouth = TR.regions.mouth_e.map(at), mc = at(m0), shoulder = at([150, 200]), rp = { d: Math.round(Math.hypot(gr[0] - g[0], gr[1] - g[1])) };
  // the floor and the vessel standing on it
  C.raw(`<ellipse cx="${f(cp[0])}" cy="${f(cp[1] + 4)}" rx="170" ry="16" fill="#060508" opacity="0.6" filter="url(#eyb6)"/>`);
  Y.lit(C, () => Y.pin(C, id, ip, cp, 0, vs));
  // its mouth: dark inside, the fire banked in it glowing up
  { const cid = 'mo' + C.id_(), m2 = mouth.map(q => Y.lerp(mc, q, 0.92)); C.def(`<clipPath id="${cid}"><path d="${Y.D(m2, true)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><path d="${Y.D(m2, true)}" fill="#1a0e08"/><ellipse cx="${f(mc[0])}" cy="${f(mc[1] + 10)}" rx="40" ry="12" fill="${S.EMBER}" opacity="0.8" filter="url(#eyb6)"/><ellipse cx="${f(mc[0] - 4)}" cy="${f(mc[1] + 12)}" rx="18" ry="5" fill="${S.EMBER_HOT}" opacity="0.8" filter="url(#eyb2)"/></g>`);
    C.raw(`<ellipse cx="${f(mc[0])}" cy="${f(mc[1] - 20)}" rx="70" ry="40" fill="${S.EMBER_HOT}" opacity="0.18" filter="url(#eyb14)"/>`); }
  R.put();
  // the lump, then the tongs over it: their jaws closing on its top and bottom edges
  Y.clinker(C, lump, lr, { glazes: [EL.INKC.toxin.body, EL.INKC.void.body], seed: 5 });
  const TG = Y.tongs(C, gr, lump, { grip: lr * 1.02, w: 6 });
  R.over(['hand_f']);
  Y.wisp(C, [lump[0] + 6, lump[1] - lr * 0.8], 90, { w: 3.4, sway: 12, seed: 4, col: '#8a847c', lite: '#e0dad0' });
  Y.wisp(C, [mc[0] - 10, mc[1] - 6], 70, { w: 3, sway: 8, seed: 7, col: '#8a847c', lite: '#e0dad0' });
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ gr, g, n: Math.round(rp.d) })); for (const q of [g, gr, lump, mc, shoulder, R.palm()]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); C.raw(`<path d="${Y.D(mouth, true)}" stroke="#f0f" fill="none" stroke-width="2"/>`); }
  return C.svg();
};
