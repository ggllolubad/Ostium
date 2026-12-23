'use strict';
// Ringing (SC, 2026-12-23). The anvil row of the Storm Foundry under thunderheads. The anvil has just been struck and will not be still: it trembles in three outlines, its ring goes out in wide bows -> it goes on inside the Duelist's skull: he claps both hands over his ears, eyes screwed shut, teeth bared -> the storm in the bronze has got into him, his hair stands on end and small sparks jump along it.
// Close. Anchor: his near ear. Layers: shed, storm -> rings -> anvil, shaking -> far arm -> hair -> him -> near glove over the ear -> sparks.
const K = require('../r2kit'), LV = require('../parts_lvd'), U = require('../parts_du2'), M4 = require('../parts_al4'), X = require('../parts_sh3'), { H, G, G1 } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_foundry', { land: [430, 220], course: 'lightning' });
  const c = G1.foundry(C, { v: [700, 250], H: 1.35, F: 620, L: [0.9, 1.0, 2.6], zb: 6.5, cols: [[-3.2, 5.6], [2.6, 5.6], [-2.5, 3.6]], bolt: [[1050, -10], [1034, 60], [1066, 112], [1046, 170]], spires: [[480, 60, 40], [860, 30, 36], [1010, 80, 44]], seed: 9 });
  X.ringing(C, [852, 350], [146, 192, 240, 290], 168, 372, { seed: 5, w: 5 });
  X.shakingAnvil(C, [868, 640], 1.75, 27, { lit: '#ffd890' });
  const lit = { dx: -5, dy: 4, rim: '#ffe0a0', solid: 1 }, l2 = { dx: -2, dy: 3, rim: '#c89c5c' }, at = [320, 660], s = 1.6, R = U.fit(C, 'duelist', { torso: 9, head: 12, cape: 4 }, { at, scale: s, hide: ['rapier', 'dagger', 'upperarm_n', 'forearm_n', 'hand_n', 'hair_queue', 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: [394, 272], f: [450, 262], flip: 'n' });
  X.PV.halo(C, [400, 330], 260, 0.4, '#e0b070');
  // the far arm: out before him from behind the breast, elbow bent, the gauntlet going back up behind his jaw to the far ear
  const E = require('../parts_fxe'), fE = [560, 404], fW = [440, 306];
  LV.rough(C, () => { E.foldedArm(C, [430, 410], fE, fW, 1.2, { col: '#3a3028' }); E.gauntlet(C, U.L2(fE, fW, 0.32), fW, 1.06, { col: '#42352b' }); });
  X.halo(C, 0.04, () => K.lit(C, () => R.draw(), lit));
  X.hairOnEnd(C, [[352, 262], [358, 226], [378, 200], [410, 190], [444, 192], [470, 206]], [418, 292], 84, { seed: 6, n: 70, w: 5.4, arcs: 6, up: 0.2 });
  X.hairOnEnd(C, [[376, 246], [384, 222], [404, 210], [434, 208], [458, 214], [472, 224]], [420, 300], 78, { seed: 12, n: 84, w: 5, arcs: 3, up: 0.2, lite: '#a88058' });
  // the near arm, whole: shoulder, elbow low before his breast, the gauntlet up to his ear, palm cupped over it, fingers round the back of the head
  const nS = [322, 392], nE = [474, 466], nW = [414, 336]; C.raw(`<g style="mix-blend-mode:multiply"><ellipse cx="392" cy="300" rx="50" ry="40" fill="#6a5a4c" ${X.blur(C, 7)}/></g>`);
  LV.rough(C, () => { E.foldedArm(C, nS, nE, nW, 1.36, { cl: 'M200,366H352V300H700V640H200Z', col: '#40352c' }); E.gauntlet(C, U.L2(nE, nW, 0.32), nW, 1.16, { col: '#4a3c31' }); E.cupGlove(C, [nW[0] + 1, nW[1] + 2], -112, 1.06, { bend: -34, col: '#4a3c31' }); });
  // eyes screwed shut, teeth bared
  G.shutEye(C, [436, 265], 27, 8, { skin: '#6c5142', dark: '#140a06' }); G.shutEye(C, [464, 262], 13, 4, { skin: '#54402f', dark: '#140a06' }); for (const q of [[[420, 268], [410, 264], [404, 266]], [[421, 273], [412, 274], [406, 278]], [[452, 256], [450, 248], [453, 240]], [[446, 284], [440, 292], [432, 296]]]) G.line(C, q, 2, '#1c100a', 0.75);
  { const d = X.S([[440, 313], [451, 310], [466, 311], [471, 315], [465, 320], [451, 321], [442, 318]], true, 0.7); G.path(C, d, '#e0d4b8', G.sk('#160a06', 3)); X.clip(C, d, () => { G.line(C, [[436, 317], [474, 317]], 1.4, '#3a2418', 0.7); for (const x of [447, 455, 463]) G.line(C, [[x, 306], [x - 1, 328]], 1.6, '#3a2418', 0.8); }); }
  return C.svg(); };
