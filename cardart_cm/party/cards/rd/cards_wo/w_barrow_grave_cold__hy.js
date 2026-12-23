'use strict';
// Grave Cold (WC, 2026-12-23). Before the door of a barrow. The Duelist has run a foe through and draws his blade back out of it -> it comes out furred with the grey-green rime of the dead -> and the rime is walking up the steel toward the hilt.
// Close. Anchor: the front of the rime on the blade. Layers: barrow door -> foe -> wound, breath of cold -> him -> blade, rime -> hilt, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), BM = require('../parts_bm'), V = require('../parts_pv5'), U = require('../parts_du2'), T = require('../parts_du6'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_barrow_grave_cold', { land: [440, 330], course: 'toxin' }), lit = '#b8f0c4', L = [620, 440];
  I.barrowDoor(C, { moon: [1056, 66] });
  V.armed(C, [240, 380], [128, 420], [104, 292], 1.1, -128, { kind: 'axe', L: 128, side: 1, rim: lit });
  const M = A5.foeTall(C, [290, 960], 860, { k: 1.1, face: 1, bend: [0, 0, 6, 0, -26], head: -12, L, lit, glow: 0.2, eyes: 'wide', seed: 5, shadow: false, armN: [[330, 560], [410, 480], { hand: 'open' }] });
  const g = [776, 352], a = 179.2, tip = [g[0] + Math.cos(a / 57.2958) * 420, g[1] + Math.sin(a / 57.2958) * 420];
  const R = U.fit(C, 'duelist', { torso: 6, head: 2, cape: 16, sash: 14 }, { at: [1004, 604], scale: 1.36, mirror: true, rot: 2, hide: ['rapier', 'dagger'] }, { n: g, f: [1090, 440], feet: { n: [900, 990], f: [1080, 990] } });
  T.steel(C, g, a, 420, { w: 20, k: 1.9, part: 'blade' }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit, solid: 1 }); T.steel(C, g, a, 100, { k: 1.9, part: 'hilt' }); R.top(['hand_n']);
  // where it goes in: rime out of the wound over the cloth, a breath of green cold
  BM.onRobe(C, M, () => { I.iceMass(C, [[400, 292], [372, 300], [350, 286], [338, 316], [318, 330], [336, 352], [322, 380], [350, 392], [362, 420], [384, 404], [410, 416]], { g: 15, jag: 5, seed: 8, cols: I.GR }); });
  C.raw(`<ellipse cx="374" cy="354" rx="13" ry="24" fill="#020504"/>`);
  I.graveRime(C, [376, 354], [604, 341], 34, 5, { seed: 5, head: 116, g: 13, ic: 7, fw: 11 });
  G.steamCloud(C, [[[380, 330], [400, 290], [440, 270], [470, 240], [520, 236], [500, 270], [450, 300], [420, 334]]], { body: '#a8dcb0', shade: '#3c6c50', lite: '#f0fff0', seed: 6, thin: 0.5, op: 0.6, tear: 34, blur: 2.4 });
  return C.svg(); };
