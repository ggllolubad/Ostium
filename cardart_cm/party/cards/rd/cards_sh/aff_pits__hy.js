'use strict';
// Black Lung (SC, 2026-12-23). A low gallery of the Sulphur Pits. The Alchemist is bent double, one hand on a pit prop, the other at his chest -> what he has breathed down here comes back up: thick yellow smoke breaks out under his mask and through it -> it climbs to the green lamp on the beam, and the lamp gutters.
// Medium, to the knee. Anchor: the mask. Layers: rock, drift, sets -> prop, beam, lamp -> smoke behind -> him, mask -> hand round the prop -> smoke before.
const K = require('../r2kit'), Z = require('../parts_al6'), PV = require('../parts_pv'), X = require('../parts_sh3'), { H, G, G1 } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_pits', { land: [660, 300], course: 'toxin' }), lit = '#d8f090';
  G1.pits(C, { L: [760, 150], far: [330, 330, 130, 104], gy: 430, seed: 15, yel: 0.26, R: 760, col: '#6a5a40', glow: '#a8b040', sets: [[206, 470, 440, 176, 20, 0.6]] });
  const px = 846; G1.pitSet(C, 60, px + 0, 640, 44, 46, { L: [760, 150], k: 1, seed: 4 });
  X.gasLamp(C, [752, 138], 100, 56);
  const Y = { cols: ['#dcb61c', '#6c5210', '#fff4a4'] }, main = [[600, 286], [640, 296], [682, 268], [692, 206], [668, 144], [688, 70], [672, -30]];
  G1.gasDrift(C, [[[604, 280], [660, 316], [724, 286], [740, 214], [708, 150], [742, 40], [620, -20], [630, 90], [644, 190], [636, 250]]], [], { ...Y, seed: 6, thin: 0.42 });
  let R; R = Z.al(C, { torso: 30, head: 12, thigh_n: 6, shin_n: 4, thigh_f: -14, shin_f: 8 }, { at: [386, 470], scale: 1.12, ground: false, lit: { dx: -5, dy: 4, rim: lit } }, { f: { to: [px - 62, 330], hand: 'fist', grip: -90 }, n: { to: [560, 420], hand: 'fist', grip: 30 }, last: Q => X.breathMask(Q, R) }); X.halo(C, 0.35, () => R.put());
  // his hand shut round the prop: the prop again over the rig's fist, then his fingers across its face
  X.clip(C, `M${px - 49},250H900V400H${px - 47}Z`, () => G1.pitSet(C, 60, px, 640, 44, 46, { L: [760, 150], k: 1, seed: 4 })); G.shade(C, px - 24, 336, 26, 32, 0.45); G.clampHand(C, [px - 46, 326], -4, 0.72, { col: '#3e2618', lite: '#b08a50', thumb: -0.6 });
  // the smoke: out through the breather, and driven out under the mask's edge
  G1.gasDrift(C, [], [[main, [12, 26, 32, 28, 24, 32, 46]], [[[546, 306], [548, 340], [576, 366], [560, 404]], [10, 19, 17, 4]], [[[528, 296], [508, 330], [516, 362], [494, 396]], [8, 13, 12, 4]], [[[598, 282], [644, 312], [700, 304], [740, 268]], [8, 17, 17, 4]]], { ...Y, seed: 9, thin: 0.4, op: 0.96 });
  return C.svg(); };
