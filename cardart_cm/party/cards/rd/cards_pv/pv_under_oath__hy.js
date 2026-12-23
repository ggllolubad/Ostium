'use strict';
// Under Oath (pv-b2, 2026-12-22). A stone chapter room, one shaft of day falling on the oath table. The foe has come to swear: its hand lies flat on the open book, and the book is turned to the foe -> from across the table he sets his gauntleted fist down on the back of that hand -> the lie bites: light burns up out of the writing between its fingers and the sleeve is smoking.
// One man, one foe, nothing tied. Anchor: the hand on the page. Layers: room, shaft -> foe -> him -> table, book -> light -> hand, sleeve -> his fist -> smoke.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), PR = require('../parts_pvr'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_under_oath', { land: [560, 430] }), lit = '#ffecc0', L = [600, 260]; Z.oathRoom(C);
  const M = Y.foe(C, [[200, 740], [202, 600], [208, 460], [222, 346], [218, 286]], 1.08, 1, { L, lit, eyes: 'wide', seed: 12, head: -14, rimW: 4.4, alw: 4 }); M.arm([176, 384], [74, 452], [58, 322], 'open');
  C.raw('<path d="M178,318L196,336L222,350L222,322L212,300Z" fill="#0b0908"/><path d="M146,446L166,426L200,424L214,447Z" fill="#0b0908"/>');   // loose ends of the mantle's rim under the hood
  // his arms: the far one straight down on the foe's hand, the near one propped on its knuckles at the table's edge; body behind the table, arms again over it
  const o = { at: [800, 528], scale: 1.12, mirror: true, lit: { dx: -5, dy: 4, rim: lit } }, arms = () => ({ f: { to: [452, 486], hand: 'none', front: true, elbow: -1 }, n: { to: [770, 502], hand: 'fist' } }), pose = { torso: 22, head: 12 }; G.man(C, pose, o, arms()).put();
  X.tableTop(C, 446, 660, { seed: 6 });
  // the book lies turned to the foe: foot toward it (left), head toward him; its spine runs left to right, one page nearer us
  C.raw('<path d="M330,560L800,566L820,590L360,586Z" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const B = Z.book3(C, [364, 508], [34, 58], [418, -6], [-3, -26], { bow: 0.8, th: 0.6, cover: '#4a2418' }), Lp = (u, v) => B(-1, 1 - u, v), Rp = (u, v) => B(1, u, v); { const gt = [0, 0.33, 0.66, 1].map(v => B(1, 0, v)); X.line(C, gt, 26, '#3a2410', 0.5, 'filter="url(#soft)"'); X.line(C, gt, 7, '#1c0f06'); }
  for (const M2 of [Lp, Rp]) Z.script(C, M2, { rows: 15, u0: 0.1, u1: 0.94, v0: 0.04, v1: 0.97, h: 0.017, step: 0.035, w: 2.3, ragged: 0.12, seed: M2 === Lp ? 4 : 9 });
  // the light under the hand
  const hc = B(1, 0.12, 0.5); PV.halo(C, hc, 130, 0.9, '#ffd070'); PV.halo(C, hc, 90, 1, '#fffbe0');
  Q6.char(C, [494, 507], [724, 506], 11, 7); { const T = (x, h, w, l, sd, sw = 1) => ({ p: [x, 507 + (sd % 3)], w, h, l, seed: sd, sw }); P9.bigFire(C, [T(512, 62, 15, 0.05, 1), T(544, 118, 20, 0.1, 2, -1), T(578, 84, 18, 0.05, 3), T(612, 138, 23, 0.02, 4), T(646, 92, 18, 0.1, 5, -1), T(676, 112, 20, 0.04, 6), T(706, 56, 14, 0.12, 7, -1)]); P9.bigFire(C, [T(528, 56, 14, 0.1, 11), T(562, 74, 15, 0.05, 12, -1), T(630, 86, 17, 0.02, 13), T(660, 60, 15, 0.1, 14), T(690, 66, 14, 0.05, 15, -1)], { bright: 1 }); }
  V.foeReach(C, [262, 350], [306, 524], [470, 518], 1.0); C.raw('<path d="M281,287Q308,306 315,340L314,372L250,372L240,330Z" fill="#0b0908"/><path d="M279,286Q307,304 315,338Q317,352 313,368" fill="none" stroke="#f8d8a0" stroke-width="3.8" stroke-linecap="round"/><path d="M153,316Q132,324 130,342Q128,362 104,384L160,384Z" fill="#0b0908"/><path d="M153,316Q132,324 130,342Q127,362 101,385" fill="none" stroke="#7c6448" stroke-width="3.8" stroke-linecap="round"/>');   // the two shoulders, over the loose ends of the mantle
  S.flatHand(C, [488, 517], -1, 1.0, { rim: '#ffd890', sq: 0.66, spread: 0.6 });
  // the page chars along the fire's foot; the fire stands up behind the whole hand, all four fingers flat on the page before it
  Q6.char(C, [668, 506], [722, 506], 9, 4);
  PV.steamJet(C, [[560, 424], [520, 374], [494, 306], [474, 206]], 10, 32, { op: 0.8, col: '#8c847c', cool: '#4c4640', hot: '#ffb060', seed: 6, licks: [[0.4, 60, 30]] });
  G.clip(C, 'M-20,447L420,447L420,300L625,330L660,372L700,447H1140V640H-20Z', () => G.man(C, pose, Object.assign({}, o, { only: 'arms', glow: 0 }), arms()).put()); PR.gloveFist(C, [446, 512], 2, 1.36, { fa: -42 });
  return C.svg();
};
