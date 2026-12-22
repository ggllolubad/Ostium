'use strict';
// Twofold Curse (urgent2 2026-12-22). Her cottage at dusk, the back door open. Over her hearth she has snapped a wax figure of the foe across the waist and holds the halves apart -> each half is growing whole again, the missing part running out of the break in raw glowing wax: two dolls where there was one
// -> out on the path the foe clutches its breast, and a second, paler foe is peeling out of its side, clutching its own. Anchor: the two dolls. Layers: room, door, dusk -> foe, its double -> frame -> her -> fire, hearth stones -> dolls -> her fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), H2 = require('../parts_hx2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('twofold_curse', { land: [520, 380] }), L = [520, 480]; const R0 = Y.hearthRoom(C, { door: [1.45, 3.5] }), [x0, x1, y0, y1] = R0.door;
  R0.clip(() => { const pose = (dx, o) => { const M = Y.foe(C, [[896 + dx, 520], [898 + dx, 440], [896 + dx * 1.1, 366], [884 + dx * 1.2, 300], [866 + dx * 1.3, 262]], 0.56, -1, o); const z = dx * 1.18; M.arm([916 + z, 316], [934 + z, 376], [888 + z, 352], 'open', true); M.arm([856 + z, 318], [830 + z, 380], [874 + z, 366], 'open'); return M; };
    PV.halo(C, [1000, 380], 180, 0.7, '#d8a0ff'); pose(100, { L: [780, 300], lit: '#f0d0ff', col0: '#5a4468', eyes: 'wide', seed: 5, glow: 0.4 });
    for (const [y, b] of [[318, 0], [372, 14], [424, 8]]) { X.line(C, [[930, y], [956, y - 6 + b], [980, y - 2]], 9, '#8a5aa0', 0.8); X.line(C, [[930, y - 2], [956, y - 8 + b], [980, y - 4]], 3, '#f4dcff', 0.9); }
    pose(0, { L: [700, 300], lit: '#ffd0a0', eyes: 'wide', seed: 5 }); }); R0.frame();
  const n = [446, 440], fr = [574, 268], o = { at: [206, 552], scale: 1.34, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 8, head: 2 }, o, { n, f: fr }); K.lit(C, () => R.draw(), { dx: 9, dy: -3, rim: '#ffc880' });
  Y.waxDoll(C, [n[0] + 8, n[1] - 4], 16, 190, 'bot'); Y.waxDoll(C, [fr[0] + 8, fr[1] - 2], 10, 190, 'top'); R.top(['hand_n']); R.top(['hand_f']);
  H2.logFire(C, [560, 610], 92, 140, { seed: 6 }); for (const [a, b, c, d] of [[330, 582, 420, 640], [424, 592, 506, 640], [512, 594, 600, 640], [606, 590, 690, 640], [694, 582, 776, 640]]) X.block(C, a, b, c, d, { col: '#7a5c4c', lite: '#ffc890' });
  require('../parts_al2').zoom(C, 1.12, [800, 612]); return C.svg();
};
