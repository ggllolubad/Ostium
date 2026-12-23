'use strict';
// Ice Breaker (WC, 2026-12-23). The gun deck of a frozen man of war. A foe stands cased in rime -> the Billman brings his bill down with the back spike leading -> it goes in at the breast and the whole foe bursts in white plates.
// Anchor: the spike in the breast. Layers: gun deck -> foe in pieces -> him, haft, fists -> bill head -> plates and bits in the air.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), B4 = require('../parts_bm4'), W = require('../parts_bw'), W8 = require('../parts_bw8'), A5 = require('../parts_al5'), V = require('../parts_pv5'), D8 = require('../parts_du8'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_fleet_ice_breaker', { land: [420, 280], course: 'frost' }), lit = '#c8ecff', L = [600, 260];
  I.gunDeck(C, { v: [560, 252], ports: [3.3, 5.0, 6.8], beams: [2.6, 3.8, 5.1, 6.5, 8.0], h: 2.5 });
  const P = [470, 262];
  // the foe: cased in ice; its feet still stand, the rest goes to pieces round the spike
  const foe = () => { V.armed(C, [286, 330], [196, 350], [150, 252], 0.86, -100, { kind: 'axe', L: 104, side: 1, rim: lit }); const M = A5.foeTall(C, [356, 600], 480, { k: 0.86, face: 1, bend: [10, 10, 0, -26, -56], head: -20, L, lit, glow: 0.2, eyes: 'wide', seed: 5, armN: [[452, 420], [520, 356], { hand: 'open' }] }); D8.rimed(C, M, 0.86, 4); return M; };
  PV.halo(C, [330, 330], 260, 0.7, '#e8f8ff'); G.shade(C, 362, 602, 130, 12);
  C.raw('<g transform="translate(40,0)">'); I.cased(C, () => G.clip(C, 'M100,640L100,470L262,474L300,440L352,466L402,436L450,470L560,452L560,640Z', foe), 10, [250, 420, 470, 612], { over: 0 });
  const pcs = [
    [[[60, 60], [198, 60], [204, 300], [240, 336], [232, 470], [60, 470]], -44, 0, -10],
    [[[202, 60], [440, 60], [402, 170], [372, 236], [300, 262], [208, 290]], -30, -34, -11],
    [[[246, 332], [212, 296], [304, 268], [374, 242], [356, 330], [348, 456], [300, 430], [238, 466]], -12, -4, -2],
    [[[380, 244], [450, 270], [462, 390], [440, 460], [402, 428], [356, 456], [362, 332]], 46, 4, 7],
    [[[454, 264], [590, 270], [590, 470], [446, 470], [466, 392]], 64, 26, 22]]; const bo = { r: 11, over: 0.3, seed: 8, avoid: [[280, 180, 90], [140, 165, 80]] }; I.burst(C, foe, pcs, bo); C.raw('</g>');
  C.raw(`<ellipse cx="540" cy="224" rx="150" ry="80" fill="#06121c" opacity="0.6" ${G.blur(C, 22)}/>`);
  const b = BM.bill(C, [892, 372], [374, 150], { k: 0.95, hk: 1.5, side: -1 });
  const M = BM.man(C, { at: [886, 386], scale: 0.86, mirror: true, pose: { torso: 16, head: 6 }, feet: { n: [1014, 562], f: [774, 566] }, bill: b, n: 0.09, f: 0.44, noBill: true, lit, dx: -5 }); G.shade(C, 894, 594, 180, 13); M.putWith(b);
  // the edge has gone in: the ice again in front of it, below a line a hand over the edge
  const e = [b.at(26, 50), b.at(70, 46), b.at(120, 42), b.at(176, 27)], sk = [[e[0][0] + 30, e[0][1] + 10], ...e, [e[3][0] - 10, e[3][1] + 20]]; G.clip(C, G.PL([...sk, [e[3][0] - 10, 620], [e[0][0] + 30, 620]]), () => { C.raw('<g transform="translate(40,0)">'); I.burst(C, foe, pcs.slice(2, 4), { ...bo, seed: 10 }); C.raw('</g>'); });
  console.warn('B ' + JSON.stringify([b.edge, b.horn, b.heel, b.spike, b.sock]));
  I.plates(C, P, [[-104, 170, 24, 70], [-82, 100, 22, -40], [-24, 210, 26, 10], [18, 210, 24, 100], [30, 130, 36, 30], [58, 200, 30, 0], [84, 130, 32, 50], [112, 240, 26, 20], [165, 250, 26, 80], [-172, 300, 18, 30], [-90, 230, 14, 10], [44, 290, 22, 40], [70, 300, 16, 0], [130, 330, 18, 30], [100, 60, 18, 0], [-70, 110, 16, 80]], { seed: 5 });
  return C.svg(); };
