'use strict';
// Blood Moon (hx-c K, 2026-12-22). A tidal flat by night; a huge red moon stands on the horizon and lies in every pool. Out of its face she leaps, a black shape with a red-hot rim, the bone knife high over her head with the moon along its edge -> the foe below was looking out to sea; it turns, sword only half up, too late. (Drawn facing right, then the whole card is turned: she ends on the right.)
// Anchor: the moon. Layers: sky, moon, flat, pools -> her shadow and the splash she left -> knife, her against the moon -> foe, sword -> water round its hem.
const K = require('../r2kit'), O = require('../parts_or2'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H2 = require('../parts_hx2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('blood_moon', { land: [560, 260] }), lit = '#ff8a60', m = [470, 226]; const B = Z.bloodFlat(C, { m, R: 222, hor: 440 });
  Z.shade(C, 440, 540, 150, 13, 0.75);
  const o = { at: [446, 262], scale: 0.8, rot: 16, hide: ['pin', 'poppet', 'hand_f'] }, gn = [392, 74], gf = [622, 226], legs = { n: [530, 372], f: [292, 368] }, R = U.fit(C, 'hexweaver', { torso: 4, head: -10, skirt: 24 }, o, { n: gn, f: gf, feet: legs, heel: { n: 8, f: 48 } });
  const id = 'bmc' + C.id_(); C.def(`<clipPath id="${id}"><path clip-rule="evenodd" d="M-50,-50H1170V670H-50ZM420,346L432,330L441,338L450,322L462,330L474,318L486,322L500,312L508,330L500,400L420,400Z"/></clipPath>`);
  const all = () => { C.raw(`<g clip-path="url(#${id})">`); R.top(undefined); C.raw('</g>'); R.top(['thigh_n', 'shin_n', 'foot_n']); }; H2.backlit(C, { top: () => { all(); O.palm(C, gf, -14, 0.92, { skin: '#b08c6c', spread: 0.7, curl: 0.1 }); } }, { rim: '#ffb088', k: 0.8, dx: -4, dy: 4, warm: [1.12, 0.84, 0.76] }); PV.halo(C, [470, 60], 80, 0.6, '#ffd0b0'); Z.boneKnife5(C, gn, -10, 158, { k: 0.86, up: 1 }); H2.backlit(C, { top: () => R.top(['hand_n']) }, { rim: '#ffb088', k: 0.8, dx: -3, dy: 3, warm: [1.12, 0.84, 0.76] });
  B.pool([[664, 592], [708, 574], [760, 578], [806, 560], [930, 566], [990, 556], [1056, 574], [1092, 594], [1060, 624], [860, 630], [700, 622]]);
  const M = Y.foe(C, [[880, 600], [882, 500], [880, 410], [866, 340], [848, 300]], 0.8, -1, { L: [520, 220], lit, eyes: 'wide', head: -22, seed: 5, rimW: 4, alw: 3.6 });
  M.sword([916, 350], [986, 410], [1012, 340], -74, 190, 10); M.arm([846, 356], [774, 384], [744, 322], 'open', true);
  for (const [x, y, w, o] of [[776, 596, 34, 0.7], [812, 606, 60, 0.8], [934, 607, 58, 0.8], [976, 594, 40, 0.7], [742, 604, 26, 0.5], [1010, 603, 30, 0.5], [874, 610, 40, 0.7]]) C.raw(`<path d="M${x - w / 2},${y}q${w / 2},${w * 0.1} ${w},0q${-w / 2},${w * 0.02} ${-w},0Z" fill="#ffc0a0" stroke="#ffc0a0" stroke-width="2.4" stroke-linejoin="round" opacity="${o}"/>`);
  PV.flipCard(C); return C.svg();
};
