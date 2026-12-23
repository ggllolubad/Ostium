'use strict';
// Mother Tongue. On a village green in autumn he speaks into the hollow of a huge old oak, a hand at his mouth; the whole crown says it after him, and the leaves come down alight on two foes.
// Anchor: his mouth at the hollow; the burning leaves. Layers: green -> oak -> his breath -> fire on the foes -> foes -> crown -> falling leaves -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_mothers_tongue', { land: [860, 260] }), lit = '#ffe0a0'; D.oakGreen(C, 'land'); D.oakGreen(C, 'oak');
  const foe = (x, y, H, seed, o) => { V.shade(C, x, y + 2, 100, 11, 0.55); return B.foe(C, [x, y], H, -1, Object.assign({ L: [700, 120], lit: '#ffc870', eyes: 'wide', seed }, o)); };
  const F1 = foe(724, 586, 420, 5, { bend: [-6, -2, 4, 14, 20], head: 8 }); V.dagger(C, F1, F1.sh(-1), [808, 382], [818, 304], -88, 118, 0.85); F1.arm(F1.sh(1), [640, 344], [660, 248], 'open');
  const F2 = foe(930, 594, 432, 8, { bend: [-6, 0, 8, 20, 28], head: 0 }); V.axe(C, F2, F2.sh(-1), [1040, 408], [1074, 326], -80, 92, 64, -1, 54, 12); F2.arm(F2.sh(1), [858, 374], [880, 282], 'open');
  // where they have lit: hood and shoulders
  B.noWash(C, () => { C6.blaze(C, 690, 752, 330, 78, { n: 4, seed: 3 }); C6.blaze(C, 776, 822, 372, 62, { n: 3, seed: 5 }); C6.blaze(C, 908, 978, 336, 84, { n: 4, seed: 7 }); C6.blaze(C, 700, 760, 530, 56, { n: 3, seed: 9 }); C6.blaze(C, 984, 1026, 388, 58, { n: 3, seed: 11 }); }, 60, 0.4);
  D.oakGreen(C, 'crown');
  const lf = [[566, 150, 24, 40], [622, 196, 26, 110], [690, 146, 28, 200], [822, 150, 27, 70], [868, 140, 26, 150], [866, 226, 24, 20], [1040, 142, 26, 95], [576, 262, 24, 220], [592, 380, 23, 10], [900, 470, 23, 170], [1080, 420, 22, 60], [650, 480, 22, 140], [820, 520, 21, 30], [1010, 500, 22, 100]]; lf.forEach(([x, y, z, a], i) => D.oakLeaf(C, [x, y], z, a, { fire: true, seed: i + 3 }));
  const R = M.monk(C, { torso: 6, head: 2 }, { at: [112, 336], scale: 0.84, lit: { dx: 7, rim: lit } }, { f: { to: [246, 316], open: true, view: 'back', point: -30, bend: 1, drop: 26, len: 1.06 }, n: { to: [184, 196], open: true, view: 'back', point: -62, bend: 1, drop: 34, curls: [0.25, 0.28, 0.32, 0.36], cdir: -1 } });
  R.shadow(112, 602, 120); V.bright(C, 1.2, () => R.draw(), [1.05, 1, 0.9]);
  // his word going in
  const m = [R.mouth()[0] + 8, R.mouth()[1]]; PV.halo(C, [m[0] + 34, m[1] + 6], 50, 0.5, '#ffd890'); { const id = 'bt' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${m[0]}" y1="0" x2="${m[0] + 142}" y2="0"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.95"/><stop offset="0.5" stop-color="#ffdc98" stop-opacity="0.75"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></linearGradient>`); for (let i = 0; i < 6; i++) { const o = (i - 2.5) / 2.5, w = [1.6, 2.6, 2, 3, 1.8, 2.4][i], l = [118, 138, 126, 142, 130, 116][i]; D.L(C, Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [m[0] - 5 + l * t, m[1] + o * (1.5 + t * 22) + t * t * 18 + Math.sin(t * 6.4 + o * 0.9) * 5 * t]; }), w, `url(#${id})`); } }
  return C.svg(); };
