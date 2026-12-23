'use strict';
// Burning Effigy (burn_the_poppet; hx-L, new staging 2026-12-22, round 2). A stubble field at the end of dusk. An iron fire-basket stands at her feet; over it she holds a small straw poppet in long tongs, and its shoulder has caught -> across the stubble the foe she is watching begins to smoke at the same shoulder and slaps at it, its axe in the other hand. Nobody touches it.
// Anchor: the poppet's burning shoulder. Layers: sky, field, stooks -> foe, its smoke, axe -> her -> basket's back, fire -> tongs' far rein, poppet, near rein -> fists -> fire on the shoulder -> basket's front.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('burn_the_poppet', { land: [500, 280] }), hot = '#ffb060'; PV.stubble(C, { gy: 408, seed: 9, sun: [760, 420], sky: ['#1c1c34', '#d87a5c'], field: ['#8a6448', '#170f12'], stooks: [[40, 430, 0.5], [610, 420, 0.34], [690, 422, 0.4], [1070, 436, 0.6]] });
  Z.shade(C, 912, 566, 120, 13); const M = Y.foe(C, [[916, 562], [914, 466], [912, 374], [902, 298], [878, 248]], 0.78, -1, { L: [500, 260], lit: hot, eyes: 'wide', head: 14, seed: 5, rimW: 4, alw: 3.6 }), b = [868, 334];
  M.axe([940, 312], [1010, 372], [1030, 296], -84, 104, 58, -1, 74);
  Z.charred(C, b, 34, 23, 30, { seed: 5 }); for (const [q, w, sd] of [[[[b[0] - 12, b[1] - 4], [b[0] - 54, b[1] - 34], [b[0] - 112, b[1] - 84], [b[0] - 126, b[1] - 156], [b[0] - 158, b[1] - 226], [b[0] - 164, b[1] - 304]], 30, 6], [[[b[0] - 4, b[1] - 2], [b[0] - 44, b[1] - 16], [b[0] - 92, b[1] - 44], [b[0] - 140, b[1] - 100]], 14, 9]]) Z.reek(C, q, 7, w, { seed: sd, col: '#cbb8ae', thread: '#fff4e4', dark: '#a8948c', op: 0.8, n: 14, fade: 0.55, amp: 20 });
  M.arm([910, 372], [866, 474], [848, 412], 'open', true);
  const o = { at: [170, 370], scale: 1.04, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, g = [262, 330], g2 = [384, 304], R = U.fit(C, 'hexweaver', { torso: 6, head: -6 }, o, { n: g, f: g2, feet: { n: [112, 556], f: [242, 560] } }); Z.shade(C, 116, 572, 70, 10); Z.shade(C, 254, 576, 70, 10); J.litClean(C, R, { dx: -9, dy: 2, rim: hot });
  const HR = require('../parts_hxr'), HZ = require('../parts_hxz'), wf = [380, 340], pf = [386, 293]; HZ.farArm(C, [240, 236], [318, 382], wf, 1.04, { over: 0.14, tucks: false, cords: false }); Z.overArm(C, R); J.plain(C, () => HZ.palmUnder(C, wf, [pf[0] + 2, pf[1] + 22], 14, 11)); HR.wraps(C, [wf[0] + 1, wf[1] - 1], -66, 12, { n: 3 });
  const fb = [500, 584]; Z.fireBasket(C, fb, 62, 170, 'back');
  PV.blaze(C, [fb[0], fb[1] - 126], 120, 48, 15, { seed: 7, lean: 4, char: false });
  const e = [516, 276], a = [206, 336]; Z.longTongs(C, a, e, 'back'); const D = Z.strawPoppet(C, [522, 282], 178, 4), sh = D.Q(-54, -108); Z.longTongs(C, a, e, 'front'); Z.clean(C, () => R.top(['hand_n'])); HR.fingersOver(C, pf, 78, 0.42, { len: [58, 68, 66, 54], back: 12 });
  Z.charred(C, D.Q(-48, -100), 15, 12, 24, { seed: 4 }); PV.halo(C, sh, 90, 0.7, '#ffb050'); PV.blaze(C, sh, 78, 18, 9, { seed: 4, lean: -6, char: false });
  Z.fireBasket(C, fb, 62, 170, 'front'); Y.sparksUp(C, [450, 560, 60, 240], 22, 5);
  return C.svg();
};
