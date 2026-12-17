'use strict';
// Bonfire (exhaust set, Hexweaver, Pactbound). Chain: the Pactbound has cut her own palm (it costs HP) -> with that
// bleeding hand she flings two of her poppets onto a bonfire (Offer 2: two cards burn), her blood flung after them ->
// the fire roars up with them -> its light falls across the whole foe line, and they shrink from it (hits every foe).
// Wide shot: the fire the middle of the picture, she small at its left, three foes at its right.
// Anchor: the fire's foot on the floor. Her near fist is solved up and out toward it; the two poppets fly on an arc
// from that fist to the fire's heart; the foes stand beyond it, each lit on the side that faces the fire.
// Layers: floor -> the bonfire -> foes -> the fire's light on their near sides -> hero -> the poppets in flight and their trails
// -> the blood.
const K = require('../r2kit'), P = require('../r2parts'), Y = require('../parts_ey'), X = Y.HX, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('bonfire', { land: [560, 300] }); P.inkDefs(C); Y.defs(C);
  Y.floor(C, 470);
  const fc = [560, 566];
  Y.bonfire(C, fc, 230, 300);
  // the foes stand beside the fire, not behind its glow: drawn after it, lit only along the side that faces it
  const Fs = [['stand', 866, 420, true], ['cower', 764, 400], ['recoil', 952, 440]].map(([p, x, h, back]) => hy.foe(C, p, { at: [x, back ? 560 : 600], h, back: !!back }));
  // the fire's light on each foe's front (the side toward it)
  for (const F of Fs) { const cid = 'bl' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})"><path d="${K.smooth(F.outline, true, 0.75)}" fill="none" stroke="${Y.S.EMBER_HOT}" stroke-width="16" opacity="0.5" filter="url(#eyb6)" transform="translate(-6,0)"/></g>`); }
  // her: at the fire's left, the near arm flung up and out after the throw, the far arm put away
  const sc = 1.02, o = { at: [196, 444], scale: sc, rot: 0, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const near = X.reach({ torso: -4, head: -8 }, o, 'n', [400, 210], { sh: [-170, 40], el: [-60, 60] }), Fn = near.c;
  X.draw(C, near.pose, o);
  // the two poppets on their arc from her fist into the fire's heart, tumbling, a trail behind each
  const heart = [fc[0] - 10, fc[1] - 150], arc = t => [Fn[0] + (heart[0] - Fn[0]) * t, Fn[1] + (heart[1] - Fn[1]) * t - 150 * Math.sin(Math.PI * t)];
  for (const [t, rot] of [[0.42, 70], [0.7, 150]]) { const p = arc(t), q = arc(t - 0.16);
    C.raw(`<path d="${Y.D([arc(t - 0.3), q, arc(t - 0.06)])}" fill="none" stroke="${C.pal[3]}" stroke-width="3" opacity="0.4" stroke-linecap="round" stroke-dasharray="14 8"/>`);
    Y.poppet(C, p, rot, 1.25); }
  // her blood: drops off the cut palm, and a few flung after the poppets
  P.bloodDrop(C, [Fn[0] + 6, Fn[1] + 40], 4.6);
  X.bloodRun(C, [[Fn[0] + 6, Fn[1] + 10], [Fn[0] + 8, Fn[1] + 22]], 6, 4);
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: [near.a, near.b, Math.round(near.d)], Fn })); for (const q of [Fn, heart]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
