'use strict';
// Ward Sigil. Chain: the kite shield stands planted point-down in the floor with the elementalist behind it -> he has
// painted a ward sigil on its face and his inked finger is still on its last stroke -> a foe flings brine at him from the
// dark (a jet of water ink from its outstretched hand) -> the jet strikes the sigil and is turned aside: it splits and
// sheets off past the shield's edges along a lit skin standing off the sigil; none of it reaches the wood (Ward).
// Anchors: the rune is placed FROM his fingertip (the end of its last stroke is under it) and the shield from the rune;
// the ward's skin stands off the rune; the brine runs from the foe's measured hand to the skin's face and its two
// turned sheets follow the skin's own curve before they fly clear.
// Layers: foe; hero; shield; rune; his arm again over the shield; the skin; the brine; the two turned sheets.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_ward_sigil', C = hy.card(id, { land: [600, 300], course: 'water' });
  P.inkDefs(C);
  const pose = { torso: 4, head: -4, upperarm_n: -20, forearm_n: 70, hand_n: 40, thigh_n: -16, shin_n: 18, thigh_f: 14 };
  const R = EL.hero(C, pose, [200, 480], 1.0, { hide: ['sign'] });
  const tip = R.tipOf('index');
  // the shield: point planted in the floor, leaning back a little; the sigil's centre just right of his fingertip
  const M = K.meta(id), sh = 320, s = sh / M.h, ptI = [400, 1062], rot = -5;
  const rr0 = rot * Math.PI / 180, bE = [-28 * 1.3, -36 * 1.3], bEr = [bE[0] * Math.cos(rr0) - bE[1] * Math.sin(rr0), bE[0] * Math.sin(rr0) + bE[1] * Math.cos(rr0)];   // the rune's left branch end, where his finger rests
  const cen0 = P.pinAt(ptI, [0, 0], rot, s, [450, 470]), foot = [tip[0] - bEr[0] - cen0[0], 600];
  const Sc = q => P.pinAt(ptI, foot, rot, s, q), sc = Sc([450, 470]);
  // the foe in the dark, hand flung out, and the brine it sends
  const F = hy.foe(C, 'reach', { at: [990, 606], h: 440 });
  P.ground(C, 330, 190, 600);
  R.put();
  P.ground(C, foot[0], 90, 602, 0.5);
  EL.pin(C, id, ptI, foot, rot, s, { filter: 'url(#fig)' });
  // splinters round the planted point
  for (const [dx, a] of [[-16, 200], [14, -20], [-6, 230]]) P.chip(C, [foot[0] + dx, 600], a, 0.6, '#8a6a44');
  // the sigil, painted on the boards in water ink, wet
  EL.glow(C, sc, 120, 'water', 0.7);
  EL.runePaint(C, 'ward', sc, 130, { a: rot, ink: 'water', w: 16 });
  R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  // the ward: a lit skin standing off the sigil, a curved pane of light with thickness: bright along its outer face,
  // thinning to nothing at its ends, a faint fill, glints where the brine strikes it
  const wr = 104, skin = t => [sc[0] + 30 + Math.cos(t) * wr * 0.62, sc[1] + Math.sin(t) * wr], outer = [], inner = [];
  for (let i = 0; i <= 16; i++) { const t = (-78 + i * 9.75) * Math.PI / 180, e = Math.sin(Math.PI * i / 16), q = skin(t); outer.push(q); inner.push([q[0] - 4 - 13 * e, q[1]]); }
  const CK = require('../../card_kit'), gid = 'wd' + C.id_(), sd = CK.pathD([...outer, ...inner.slice().reverse()], true);
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(sc[0])}" y1="0" x2="${f(sc[0] + 100)}" y2="0"><stop offset="0" stop-color="#cfe8f8" stop-opacity="0.05"/><stop offset="1" stop-color="#f4fbff" stop-opacity="0.55"/></linearGradient>`);
  C.raw(`<path d="${sd}" fill="url(#${gid})" stroke="#bfe0f4" stroke-width="1.2" stroke-opacity="0.6"/>`);
  P.dry(C, outer.slice(2, 15), 5, '#ffffff', { dry: 0.6, op: 0.9, bristles: 2, body: false, profile: t => Math.sin(Math.PI * t) });
  P.dry(C, inner.slice(4, 13), 3, '#9fc6e0', { dry: 0.9, op: 0.6, bristles: 2, body: false });
  // the brine: one sheet flung from the foe's hand, falling a little as it flies, breaking on the skin's face
  const hand = F.hand, hit = skin(-0.06), arc = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; arc.push([hand[0] - 16 + (hit[0] + 6 - hand[0] + 16) * t, hand[1] + (hit[1] - hand[1]) * t - Math.sin(Math.PI * t) * 46]); }
  const BR = { body: '#2e5c8e', lit: '#a8cce4', dark: '#0e1e34' };
  EL.sling(C, arc, 22, BR, { seed: 4, fingers: 0, head: false, twist: [0.4], tail: 0.35 });
  // turned aside: the water flattens on the skin and spreads up and down its face, thinning to an edge that sheds
  // spray past the shield's rim; none of it is on the wood
  for (const sg of [-1, 1]) { const pts = []; for (let k = 0; k <= 5; k++) { const a = sg * (0.02 + k * 0.17) - 0.06, q = skin(a); pts.push([q[0] + 7, q[1]]); }
    EL.ribbon(C, pts, t => 12 * (1 - t) ** 0.8 + 2, BR, { seed: sg > 0 ? 2 : 6, streaks: 2, twist: [], ends: 'none' });
    const e = pts[5], tn = [pts[5][0] - pts[4][0], pts[5][1] - pts[4][1]];
    for (const [k, r, o2] of [[14, 5, 0], [34, 3.5, 8], [58, 4.5, -6], [80, 2.5, 4]]) EL.drop(C, [e[0] + tn[0] / 18 * k + o2 + 6, e[1] + tn[1] / 18 * k], r, BR, [tn[0] + 6, tn[1]]); }
  C.glow(hit[0], hit[1], 46, '#eaf6ff', 0.8);
  EL.crown(C, [hit[0] + 8, hit[1]], 22, BR, [1, -0.1], 2);
  return C.svg();
};
