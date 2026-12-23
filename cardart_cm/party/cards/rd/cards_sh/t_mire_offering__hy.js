'use strict';
// Hag's Offering (SE, 2026-12-23). A hut on stilts in the fen, the green of the water shining up between its boards. A wet bundle has been laid down at the Hexweaver's feet: reeds bound in grass, charms and small bones under the bands -> out of the dark at the left the hag's hand has just set the cup beside it and draws back: drink.
// Object, from above. Anchor: bundle and cup. Layers: floor, wall foot -> her skirt and shoes -> bundle -> the hag's hand -> cup, its steam.
const K = require('../r2kit'), U = require('../parts_du2'), X = require('../parts_sh4'), { H, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_mire_offering', { land: [600, 420], course: 'toxin' }), lit = '#d4ee90', c = X.hagFloor(C);
  const f = c.P(0.5, 0, 2.34), s = 1.32, at = [f[0], f[1] - 212 * s]; X.shade(C, f[0] - 6, f[1] + 8, 160, 15, 0.85);
  const h = U.fit(C, 'hexweaver', { torso: 0, head: 0 }, { at, scale: s, mirror: true, hide: ['pin', 'poppet'] }, { n: [at[0] - 60, at[1] - 40], f: [at[0] - 90, at[1] - 60], feet: { n: [f[0] + 62, f[1] - 24], f: [f[0] - 44, f[1] - 26] } }); X.halo(C, 0.2, () => X.dimmed(C, 1.4, () => K.lit(C, () => h.draw(), { dx: 5, dy: -5, rim: lit, solid: 1 })));
  X.offering(C, [372, 420], [812, 382], 64);
  X.crowFeather(C, [742, 398], -118, 150); X.crowFeather(C, [606, 452], 116, 122); X.holedStone(C, [486, 424], 30, 4); X.beakSkull(C, [612, 372], 8, 0.98);
  H.warmHand(C, [112, 462], 20, 0.94, { kind: 'bare', col: '#acb484', dark: '#26301a', lite: '#f0ffb8', fire: '#000000', spread: 0.8, short: 1.16, seed: 5 }); X.ragSleeve(C, [108, 460], [-90, 380], 96, 170);
  X.woodCup(C, [330, 578], 118, 56);
  PV.steamJet(C, [[330, 452], [344, 420], [322, 384], [350, 340]], 14, 30, { op: 0.45, seed: 5, col: '#e8ffa8', cool: '#84a83c' });
  return C.svg(); };
