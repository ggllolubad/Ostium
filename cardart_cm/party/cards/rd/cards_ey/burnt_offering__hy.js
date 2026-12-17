'use strict';
// Burnt Offering (exhaust set, Hexweaver, Pactbound). Chain: the Pactbound lets one of her own poppets fall from her
// raised far fist into the flame of the black tallow candle standing before her (Offer: a card burns) -> it catches, and
// its smoke rolls off toward the foe -> through that smoke she drives the bone knife in her near fist into the foe's
// chest (a heavy hit) -> the foe is thrown back on the blade.
// Anchor: the candle's flame (the poppet falls onto it; her far fist is solved straight above it); her near fist is
// solved toward the foe's chest and the knife pinned in it; the foe is placed so the knife's point is in its chest.
// Layers: floor -> foe -> candle -> hero -> the falling poppet and its fire -> the smoke -> the knife -> her near fist
// again over the grip -> the foe again over the knife's point (the point is in it).
const K = require('../r2kit'), P = require('../r2parts'), Y = require('../parts_ey'), X = Y.HX, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('burnt_offering', { land: [760, 300] }); P.inkDefs(C); Y.defs(C);
  Y.floor(C, 470);
  const sc = 1.14, o = { at: [262, 412], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const cb = [520, 600], CO = { W: 46, stand: 56, flameH: 60 }, CAN = Y.tallow(Y.blank(), cb, 110, CO);
  // the near fist low over the flame, letting the poppet go; the far fist driving the knife out level at the foe
  const base = { torso: 8, head: 2, thigh_f: -6, shin_f: 4 };
  const near = X.reach(base, o, 'n', [CAN.flame[0] - 20, CAN.flame[1] - 126], { sh: [-120, 60], el: [-90, 90] }), Fn = near.c;
  const far = X.reach(near.pose, o, 'f', [610, 236], { sh: [-170, 40], el: [-90, 90] }), Ff = far.c, pose = far.pose;
  const KN = { ang: 2, L: 196 }, tip = [Ff[0] + Math.cos(KN.ang * Math.PI / 180) * KN.L, Ff[1] + Math.sin(KN.ang * Math.PI / 180) * KN.L];
  const fo = { h: 480 }, m = hy.foe(C, 'recoil', Object.assign({ at: [0, 0], measure: true }, fo)), at = [tip[0] + 30 - m.chest[0], Math.max(600, tip[1] - m.chest[1])];
  const F = hy.foe(C, 'recoil', Object.assign({ at }, fo));
  Y.tallow(C, cb, 110, CO);
  const R = X.draw(C, pose, o);
  // the poppet, let go: falling feet first out of her fist, its feet already in the flame and alight
  const pp = [CAN.flame[0] + 2, CAN.flame[1] - 4], PP0 = Y.poppet(Y.blank(), pp, 14, sc, { lit: false });
  C.raw(`<path d="M${f(Fn[0] - 16)},${f(Fn[1] + 16)}L${f(PP0.head[0] - 22)},${f(PP0.head[1] - 6)}M${f(Fn[0] + 14)},${f(Fn[1] + 18)}L${f(PP0.head[0] + 20)},${f(PP0.head[1] - 8)}" stroke="${C.pal[3]}" stroke-width="2.4" opacity="0.4" stroke-linecap="round" stroke-dasharray="12 7"/>`);
  Y.fire(C, [pp[0] + 2, pp[1] + 14], 50, 70, { n: 3, drift: 0.1 });
  const PP = Y.poppet(C, pp, 14, sc);
  Y.fire(C, [pp[0] + 1, pp[1] + 4], 30, 34, { n: 2, drift: 0.1 });
  // its smoke rolls up and off toward the foe, across the knife's path
  Y.smoke(C, [[pp[0], pp[1] - 60], [pp[0] + 30, Ff[1] + 30], [tip[0] - 90, Ff[1] - 6], [tip[0] - 10, Ff[1] - 50]], 22, { op: 0.5 });
  Y.boneKnife(C, Ff, KN.ang, KN.L);
  X.draw(C, pose, o, { only: ['hand_f'] });
  // the point is in the foe: the foe drawn again over it, round the point only, and the hit's ink spray at the entry
  { const cid = 'bo' + C.id_(); C.def(`<clipPath id="${cid}"><circle cx="${f(tip[0] + 8)}" cy="${f(tip[1])}" r="36"/></clipPath>`); const entry = [tip[0] - 30, tip[1]];
    C.raw(`<g clip-path="url(#${cid})"><g>`); hy.foe(C, 'recoil', Object.assign({ at }, fo)); C.raw('</g></g>');
    C.burst([entry[0] + 6, entry[1]], 56, { dir: [1, -0.2] }); }
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ far: [far.a, far.b, Math.round(far.d)], near: [near.a, near.b, Math.round(near.d)], Fn, tip })); for (const q of [Fn, Ff, tip, CAN.flame]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
