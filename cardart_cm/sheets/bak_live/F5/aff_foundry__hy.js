'use strict';
// Ringing (SC, 2026-12-23). The anvil row of the Storm Foundry under thunderheads. The anvil has just been struck and will not be still: it trembles in three outlines, its ring goes out in wide bows -> it goes on inside the Duelist's skull: he claps both hands over his ears, eyes screwed shut, teeth bared -> the storm in the bronze has got into him, his hair stands on end and small sparks jump along it.
// Close. Anchor: his near ear. Layers: shed, storm -> rings -> anvil, shaking -> far arm -> hair -> him -> near glove over the ear -> sparks.
const K = require('../r2kit'), U = require('../parts_du2'), M4 = require('../parts_al4'), X = require('../parts_sh3'), OF = require('../parts_orf'), { H, G, G1 } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_foundry', { land: [430, 220], course: 'lightning' });
  const c = G1.foundry(C, { v: [700, 250], H: 1.35, F: 620, L: [0.9, 1.0, 2.6], zb: 6.5, cols: [[-3.2, 5.6], [2.6, 5.6], [-2.5, 3.6]], bolt: [[1050, -10], [1034, 60], [1066, 112], [1046, 170]], spires: [[480, 60, 40], [860, 30, 36], [1010, 80, 44]], seed: 9 });
  X.ringing(C, [852, 350], [146, 192, 240, 290], 168, 372, { seed: 5, w: 5 });
  X.shakingAnvil(C, [868, 640], 1.75, 27, { lit: '#ffd890' });
  const lit = { dx: -5, dy: 4, rim: '#ffe0a0', solid: 1 }, l2 = { dx: -2, dy: 3, rim: '#c89c5c' }, at = [320, 660], s = 1.6, R = U.fit(C, 'duelist', { torso: 9, head: 12, cape: 4 }, { at, scale: s, hide: ['rapier', 'dagger', 'upperarm_n', 'forearm_n', 'hand_n', 'hair_queue', 'upperarm_f', 'forearm_f', 'hand_f'] }, { n: [394, 272], f: [450, 262], flip: 'n' });
  X.PV.halo(C, [400, 330], 260, 0.4, '#e0b070');
  // the far arm: its elbow out before him, its hand going up behind his cheek
  { X.body(C, X.S([[430, 392], [486, 374], [530, 358], [558, 370], [560, 396], [538, 418], [488, 440], [430, 456]], true, 0.8), { col: '#4a3e32', dark: '#120c08', lite: '#e8b870', w: 6, r: 14, sh: [-2, 12], kl: 0.6 }); G.line(C, [[536, 414], [520, 396], [500, 388]], 3, '#1a120c', 0.7); G.line(C, [[512, 430], [500, 410], [484, 400]], 3, '#1a120c', 0.6); OF.gloveFlat(C, [560, 380], [500, 306], -106, 0.98, { m: 1, col: '#5c4836' }); }
  X.halo(C, 0.04, () => K.lit(C, () => R.draw(), lit));
  X.hairOnEnd(C, [[352, 262], [358, 226], [378, 200], [410, 190], [444, 192], [470, 206]], [418, 292], 84, { seed: 6, n: 70, w: 5.4, arcs: 6, up: 0.2 });
  X.hairOnEnd(C, [[376, 246], [384, 222], [404, 210], [434, 208], [458, 214], [472, 224]], [420, 300], 78, { seed: 12, n: 84, w: 5, arcs: 3, up: 0.2, lite: '#a88058' });
  const el = [290, 384], RA = U.fit(C, 'duelist', { torso: 9, head: 12 }, { at, scale: s, hide: ['rapier', 'dagger'] }, { n: [394, 272], flip: 'n' }); X.swing(C, RA, 'upperarm_n', 'forearm_n', el, l2);
  C.raw(`<g style="mix-blend-mode:multiply"><ellipse cx="316" cy="322" rx="44" ry="26" fill="#6a5a4c" ${X.blur(C, 6)}/></g>`);
  OF.gloveFlat(C, [el[0] + 4, el[1] + 2], [382, 330], -94, 1.02, { m: -1 });
  // eyes screwed shut, teeth bared
  G.shutEye(C, [436, 265], 27, 8, { skin: '#6c5142', dark: '#140a06' }); G.shutEye(C, [464, 262], 13, 4, { skin: '#54402f', dark: '#140a06' }); for (const q of [[[420, 268], [410, 264], [404, 266]], [[421, 273], [412, 274], [406, 278]], [[452, 256], [450, 248], [453, 240]], [[446, 284], [440, 292], [432, 296]]]) G.line(C, q, 2, '#1c100a', 0.75);
  { const d = X.S([[440, 313], [451, 310], [466, 311], [471, 315], [465, 320], [451, 321], [442, 318]], true, 0.7); G.path(C, d, '#e0d4b8', G.sk('#160a06', 3)); X.clip(C, d, () => { G.line(C, [[436, 317], [474, 317]], 1.4, '#3a2418', 0.7); for (const x of [447, 455, 463]) G.line(C, [[x, 306], [x - 1, 328]], 1.6, '#3a2418', 0.8); }); }
  return C.svg(); };
