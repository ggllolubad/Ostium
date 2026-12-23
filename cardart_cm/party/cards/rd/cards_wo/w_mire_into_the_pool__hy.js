'use strict';
// Into the Pool (WB, 2026-12-23). Duckboards by the eel shallows at dusk, traps hung to dry, stilt huts with their lamps lit. The Hexweaver drives the root end of her staff into a foe's breast -> it goes over backward off the end of the boards, one boot still on them -> its eel spear flies.
// Layers: sky, huts -> scum -> boards -> spear -> foe -> staff -> her fists over it, traps before. Anchor: the staff's end on the foe's breast.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A5 = require('../parts_al5'), U = require('../parts_du2'), J = require('../parts_hx4'), H3 = require('../parts_hx3'), N = require('../parts_hxu'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_mire_into_the_pool', { land: [700, 290] }), lit = '#f0dc98', hz = 300;
  H.fenSky(C, hz, { top: '#1e2c28', mid: '#4c6450', low: '#c0b070', seed: 12, tree: '#3c4c38', clouds: 10 }); for (const [x, y, h, fl, k] of [[560, 316, 130, 1, 0.45], [690, 322, 170, -1, 0.3], [430, 312, 96, 1, 0.6]]) H.stiltHut(C, [x, y], h, { flip: fl, far: k, mist: '#8c9468' });
  H.scum(C, hz + 12, 622, { cols: ['#4c6034', '#a0b454', '#1c2814'], seed: 11 }); C.raw(`<rect x="-10" y="${hz - 20}" width="1140" height="80" fill="${H.lin(C, [0, hz - 20], [0, hz + 60], [[0, '#c0b070', 0], [0.4, '#c0b070', 0.6], [1, '#c0b070', 0]])}"/>`);
  H.openWater(C, [[640, 396], [760, 376], [900, 384], [1010, 402], [1140, 398], [1150, 640], [560, 640], [600, 560], [650, 500], [610, 440]], { seed: 6, n: 60 }); H.openWater(C, [[-20, 352], [120, 342], [260, 356], [350, 384], [270, 420], [90, 430], [-20, 414]], { seed: 9, n: 22 });
  for (const [x, y, t, w] of [[884, 350, 250, 14], [1064, 372, 236, 18]]) H.stakeAt(C, [x, y], [x + 3, t], w, { far: 0.25, seed: x, mist: '#8c9468' }); H.line(C, [[884, 268], [974, 282], [1064, 258]], 4, '#1c140a'); for (const [x, y, l] of [[920, 277, 74], [972, 283, 84], [1022, 274, 70]]) H.eelTrap(C, [x, y + l], [x + 2, y + 4], 15, { far: 0.2, seed: x });
  H.duckboards(C, -30, 664, 566, 66, 44, 16, { seed: 7 });
  H.C0 = 0; const foeL = '#e8d890';
  H.eelSpear(C, [640, 40], [796, 88], 11, 0.86);
  A5.foeArm(C, { col: '#0c0a07', rim: foeL }, [862, 316], [930, 250], [968, 170], 0.94, { hand: 'open' });
  BM.foeLeg(C, { rim: foeL }, [736, 474], [660, 482], [642, 546], 196, 0.94, {}); BM.foeLeg(C, { rim: foeL }, [742, 460], [660, 408], [598, 442], 250, 0.94, {});
  const M = H.foe(C, [716, 500], 400, { k: 0.94, face: -1, spine: [[714, 500], [738, 440], [778, 378], [826, 322], [858, 290]], w: [92, 94, 90, 84, 42], head: -14, L: [500, 120], lit: foeL, eyes: 'wide', shadow: false, mark: 'moss', sd: -1, low: false, shoulder: false });
  A5.foeArm(C, M, M.at(24.4, 0.1), [912, 372], [972, 420], 0.94, { hand: 'open' });
  const hitP = [M.at(20, 0.86)[0], M.at(20, 0.86)[1]];
  const s = 0.98, o = { at: [272, 366], scale: s, hide: ['pin', 'poppet', 'hand_f'] }, a = [66, 270], b = hitP, at = t => H.lerp(a, b, t), gn = at(0.34), gf = at(0.56);
  const R = U.fit(C, 'hexweaver', { torso: 18, head: -4, skirt: 22 }, o, { n: [gn[0] - 20, gn[1] - 1], f: [gf[0] - 26, gf[1] + 8], feet: { n: [190, 540], f: [350, 536] } }); G.shade(C, 262, 566, 130, 10, 0.7);
  K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit, solid: 1 });
  H3.thornStaff(C, b, a, 10, { bend: 5, col: '#80583c', seed: 6 }); for (const [x, y, u, v] of [[-4, -24, -14, -30], [-14, -16, -32, -14], [6, -28, 4, -34], [-14, 16, -30, 14], [-2, 24, -12, 30]]) C.raw(H.P0(H.PL([[b[0] + x - v * 0.1, b[1] + y + u * 0.1], [b[0] + x + v * 0.1, b[1] + y - u * 0.1], [b[0] + x + u, b[1] + y + v]]), '#fff6cc')); H.line(C, [[b[0] + 14, b[1] - 40], [b[0] + 24, b[1] - 12], [b[0] + 22, b[1] + 20], [b[0] + 8, b[1] + 44]], 3.4, foeL, 0.8);
  N.farFist(C, R, s, {}); R.top(['hand_n']);
  H.eelTrap(C, [66, 566], [214, 598], 34, { seed: 5 });
  return C.svg(); };
