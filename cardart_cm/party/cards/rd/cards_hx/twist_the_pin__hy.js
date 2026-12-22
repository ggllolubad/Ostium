'use strict';
// Wax Heart. Chain: the wax heart, stuck with pins and bound with thread (every Hex she laid on the foe), lies on the
// stone before the Hexweaver -> hunched over it, she holds it down with one fist and drives her iron pin into it with
// the other -> the wax splits round the pin -> and the foe it was made for splits with it: the same cracks open, lit,
// in its chest, and it doubles over (spend the foe's Hex; damage for each).
// Anchor: the heart (trace/hx__twist_the_pin.json: body, pin heads). It lies on the slab's top face (drawn squashed, as a
// flat thing seen from above); the pin's point is put on a clear place in the wax, the far fist a pin's length above
// it, the near fist on the heart's left lobe; the wax's cracks are drawn in the heart's own frame, clipped to its body;
// the foe's cracks are clipped to the foe's outline.
// Layers: foe, the cracks in it -> slab -> heart -> cracks in the wax -> hero (pin and both fists over the heart) ->
// crumbs of wax.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('twist_the_pin', { land: [640, 330] }); P.inkDefs(C);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const sc = 1.2, o = { at: [312, 392], scale: sc, rot: 0, hide: ['poppet'] };
  // the foe: doubled over; the heart's wound opens in its chest
  const F = hy.foe(C, 'doubled', { at: [920, 614], h: 500, arms: false });
  const fc = [872, 392], cf = 'fc' + C.id_(); C.def(`<clipPath id="${cf}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cf})">`); C.glow(fc[0], fc[1], 70, C.pal[3], 0.5); X.cracks(C, fc, 88, 5, { lip: '#8a30aa', groove: C.pal[3], w: 5, a0: 0.5 }); C.raw('</g>');
  // its hand clutches the place
  { const PV = require('../parts_pv'), rim = C.pal[3], ex = { col: '#0f0a0c', rim, op: 0.9, drop: 0, lw: 3 }; PV.sleeve(C, [838, 352], [784, 424], [832, 416], 0.76, { ...ex, hand: 'open' }); }
  // the slab and the heart lying on it
  const id = 'twist_the_pin', T = X.feats(id), hs = 0.27, Hc = [604, 486];
  S.slab(C, Hc[0] - 290, Hc[0] + 250, Hc[1] - 74, Hc[1] + 78, { inset: 44 });
  const ht = X.pinPlan(id, [465, 470], Hc, -8, hs, { sy: hs * 0.56 });
  P.ground(C, Hc[0] + 8, 118, Hc[1] + 44, 0.3);
  ht.put(C);
  // the wax shines: a broad soft light on each lobe with a hard wet edge in it
  X.inPin(C, ht, C2 => { for (const [d, w] of [['M150,330Q170,215 300,185', 34], ['M640,215Q760,225 800,350', 26], ['M250,560Q330,700 450,770', 18]]) C2.raw(`<path d="${d}" stroke="#ffd8cc" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/><path d="${d}" stroke="#fff6f0" stroke-width="${w * 0.34}" fill="none" stroke-linecap="round" opacity="0.9" stroke-dasharray="150 30 40 300"/>`); });
  // where the pin goes in: a clear place in the wax, away from the pins and threads already there
  const w0 = [575, 318], Wp = ht.at(w0);
  const cb = 'hb' + C.id_(); C.def(`<clipPath id="${cb}"><path d="${X.D(T.regions.body, true)}"/></clipPath>`);
  X.inPin(C, ht, C2 => { C2.raw(`<g clip-path="url(#${cb})">`); X.cracks(C2, w0, 300, 5, { w: 13, a0: 0.5, lip: '#ffd0c0', groove: '#240604' }); C2.raw('</g>'); });
  // her fists: the near one holds the heart down by its left lobe, the far one stands a pin's length over the wound
  const base = { torso: 31, head: -6 }, hold = ht.at([215, 330]);
  const near = X.reach(base, o, 'n', [hold[0], hold[1] - 12], { sh: [-90, 30], el: [-20, 90] });
  const pd = X.norm([-0.1, 1]), Lp = 74 * sc - 2, far = X.reach(near.pose, o, 'f', [Wp[0] - pd[0] * Lp, Wp[1] - pd[1] * Lp], { sh: [40, 170], el: [-150, 20] });
  const Rp = X.probe(far.pose, o), t0 = Rp.tip('pin'), h0 = X.fist(Rp, 'f');
  const pose = Object.assign({}, far.pose, { hand_f: X.deg([Wp[0] - h0[0], Wp[1] - h0[1]]) - X.deg([t0[0] - h0[0], t0[1] - h0[1]]) });
  X.draw(C, pose, o);
  // crumbs of wax thrown up round the pin
  for (const [dx, dy, an, k] of [[-30, -14, 20, 0.5], [26, -20, 130, 0.42], [40, 4, 250, 0.34], [-44, 6, 310, 0.3]]) P.chip(C, [Wp[0] + dx, Wp[1] + dy], an, k, '#c45a48');
  if (process.env.HXDBG) console.warn('  HY twist_the_pin: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'Wp', Wp.map(Math.round), 'hold', hold.map(Math.round)].join(' '));
  return C.svg();
};
