'use strict';
// Blood Moon (hx-c K, 2026-12-22). A tidal flat by night; a huge red moon stands on the horizon and lies in every pool. Out of its face she leaps, a black shape with a red-hot rim, the bone knife high over her head with the moon along its edge -> the foe below was looking out to sea; it turns, sword only half up, too late. (Drawn facing right, then the whole card is turned: she ends on the right.)
// Anchor: the moon. Layers: sky, moon, flat, pools -> her shadow and the splash she left -> knife, her against the moon -> foe, sword -> water round its hem.
const K = require('../r2kit'), O = require('../parts_or2'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H2 = require('../parts_hx2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('blood_moon', { land: [560, 260] }), lit = '#ff8a60', m = [470, 226]; const B = Z.bloodFlat(C, { m, R: 222, hor: 440 });
  Z.shade(C, 440, 540, 150, 13, 0.75);
  // the knife is in her far hand, thrust up and forward past her face: sleeve, forearm, fist, all in the open; the near arm swings back for balance
  const s = 0.8, o = { at: [424, 266], scale: s, rot: 14, hide: ['pin', 'poppet', 'hand_f'] }, gf = [572, 78], gn = [318, 262], R = U.fit(C, 'hexweaver', { torso: 2, head: -8, skirt: 24 }, o, { n: gn, f: gf, feet: { n: [530, 372], f: [280, 362] }, heel: { n: 8, f: 48 } });
  const G = { rim: '#ffb088', k: 0.8, dx: -4, dy: 4, warm: [1.12, 0.84, 0.76] }, hf = R.J('hand_f'), ef = R.J('forearm_f'), af = U.ang(ef, hf), kp = [hf[0] + Math.cos(af * U.D2) * 22, hf[1] + Math.sin(af * U.D2) * 22];
  H2.backlit(C, { top: () => { R.top(undefined); Z.farSleeve(C, R, s); } }, G); PV.halo(C, kp, 80, 0.6, '#ffd0b0'); Z.boneKnife5(C, kp, 32, 158, { k: 0.86, up: 1 }); H2.backlit(C, { top: () => { require('../parts_hxu').farFist(C, R, s * 1.1, {}); require('../parts_hxr').wraps(C, hf, af, 11); } }, { ...G, dx: -3, dy: 3 });
  B.pool([[664, 592], [708, 574], [760, 578], [806, 560], [930, 566], [990, 556], [1056, 574], [1092, 594], [1060, 624], [860, 630], [700, 622]]);
  const M = Y.foe(C, [[880, 600], [882, 500], [880, 410], [866, 340], [848, 300]], 0.8, -1, { L: [520, 220], lit, eyes: 'wide', head: -22, seed: 5, rimW: 4, alw: 3.6 });
  M.sword([916, 350], [986, 410], [1012, 340], -74, 190, 10); M.arm([846, 356], [774, 384], [744, 322], 'open', true);
  for (const [x, y, w, o] of [[776, 596, 34, 0.7], [812, 606, 60, 0.8], [934, 607, 58, 0.8], [976, 594, 40, 0.7], [742, 604, 26, 0.5], [1010, 603, 30, 0.5], [874, 610, 40, 0.7]]) C.raw(`<path d="M${x - w / 2},${y}q${w / 2},${w * 0.1} ${w},0q${-w / 2},${w * 0.02} ${-w},0Z" fill="#ffc0a0" stroke="#ffc0a0" stroke-width="2.4" stroke-linejoin="round" opacity="${o}"/>`);
  PV.flipCard(C); return C.svg();
};
