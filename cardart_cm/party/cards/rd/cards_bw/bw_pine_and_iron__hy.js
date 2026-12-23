'use strict';
// Ironbound (urgent2 2026-12-22: the barrel as passed; foes and place new). A palisade gate in deep snow. The iron-bound barrel stands inside the gate -> hoar frost has taken its four hoops and snow lies along each one and on its lid -> the cold it gives off pours out through the gate onto two armed foes
// coming in: they turn from it, forearms up, rime on their sleeves, shoulders and hems. Every frost line is the hoop's own traced edge (trace/bw_pine_and_iron.json). Layers: sky, wood, wall, gate, snow -> foes, rime -> cold -> barrel.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_pine_and_iron', { land: [480, 260], course: 'frost' }); P.inkDefs(C); Y.snowGate(C);
  const L = [500, 300], lit = '#dcf0fc', F = (s, k, o, fn) => { const M = Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.14, rimW: 3.4 }, o)); fn(M); return M; };
  const wind = (l, sd) => W.windSnow(C, l, { seed: sd });
  let far; { far = F([[1026, 500], [1032, 432], [1034, 366], [1024, 306], [1008, 276]], 0.5, { seed: 6, head: 2 }, () => {}); }
  wind([[[[560, 330], [680, 300], [820, 330], [1000, 300], [1140, 320]], 26, 0.55], [[[560, 440], [700, 470], [860, 440], [1130, 470]], 34, 0.6]], 4);
  far.cleaver([1040, 326], [1084, 372], [1090, 318], -82, 1, 1.1);  far.arm([988, 322], [962, 366], [958, 320], 'open', true);   // both arms over the drift, so that hand and steel are solid
  for (const [p, d] of [[[[982, 354], [966, 376], [952, 366], [948, 344]], 6], [[[972, 494], [1014, 505], [1058, 494]], 7], [[[984, 308], [1010, 302], [1040, 314]], 6]]) W.crust(C, p, d, { seed: 3 });
  { F([[800, 578], [808, 486], [812, 396], [802, 316], [788, 274]], 0.66, { seed: 5, head: 8 }, M => { M.axe([830, 330], [884, 366], [894, 294], -83, 84, 54, -1, 62); M.arm([784, 330], [718, 378], [704, 284], 'open', true); }); for (const [p, d] of [[[[766, 366], [724, 396], [700, 372], [692, 318]], 8], [[[742, 570], [800, 586], [862, 570]], 10], [[[778, 318], [814, 308], [854, 326]], 8], [[[846, 380], [876, 394], [904, 372]], 7]]) W.crust(C, p, d, { seed: 5 }); for (const [x, y, l] of [[732, 392, 26], [712, 384, 34]]) W.icicle(C, [x, y], l, 5, { seed: x }); }
  wind([[[[540, 560], [700, 580], [900, 566], [1130, 584]], 22, 0.6]], 6);
  const id = 'bw_pine_and_iron', pl = { at: [360, 342], h: 500, rot: 0 }, T = Y.tracedMap(id, pl); PV.halo(C, [380, 330], 330, 0.45, '#cfe8ff'); P.ground(C, pl.at[0], 210); Y.cutObj(C, id, pl);
  for (let i = 0; i < 4; i++) { const top = T.band(i, 'top'), bot = T.band(i, 'bot'); S.frostBand(C, top, bot); S.iciclesOn(C, T.band(i, 'bot', 0.08, 0.62).map(p => [p[0], p[1] + 4]), i < 2 ? 30 : 22); S.snowLedge(C, top.map(p => [p[0], p[1] - 3]), 13); }
  S.snowCap(C, T.region('lid')); S.bank(C, 70, 720, 606, 26); P.snow(C, 40);
  return C.svg();
};
