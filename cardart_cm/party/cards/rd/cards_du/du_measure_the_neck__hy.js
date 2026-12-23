'use strict';
// Measure the Neck (third staging, 2026-12-22). A long gallery of arches in the sun. He stands near us and large, both fists on the grip beside his cheek, one eye shut, and looks along the great sword held out level -> far down the gallery an armed foe has stopped, a hand thrown up -> from here the blade's square end lies just under its hood: that is the line the cut will take.
// Nothing is near the foe: the floor lies between them. Anchor: the blade's end under the hood. Layers: gallery -> foe -> blade -> him -> grip, fists.
const K = require('../r2kit'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), H = require('../parts_du8'), T5 = require('../parts_du5'), B4 = require('../parts_bm4'), D9 = require('../parts_du9'), LV = require('../parts_lvd'), { hy } = K;
module.exports = () => { const C = hy.card('du_measure_the_neck', { land: [690, 240] }), L = [400, 200], lit = '#ffe8b8'; H.archGallery(C, { vp: [690, 194] });
  const k = 0.6, q = (x, y) => [712 + x * k, 430 - y * k]; for (const [w, h, o] of [[96, 15, 0.5], [66, 9, 0.7]]) C.raw(`<ellipse cx="${q(10, 0)[0]}" cy="432" rx="${w}" ry="${h}" fill="#000" opacity="${o}" filter="url(#soft)"/>`);
  const M = Y.foe(C, [q(8, 0), q(8, 110), q(6, 220), q(0, 320), q(-2, 374)], k, -1, { L, lit, eyes: 'wide', glow: 0.2, rimW: 4, seed: 5, head: 0 });
  M.axe(q(52, 300), q(196, 264), q(236, 366), -80, 62, 50, -1, 66); M.arm(q(-50, 300), q(-176, 280), q(-206, 400), 'open');
  const g = [470, 262], e = [782, q(0, 312)[1] - 1], a = U.ang(g, e), hk = 1.7, u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], gd = [g[0] + u[0] * 40 * hk, g[1] + u[1] * 40 * hk];
  D9.sightBlade(C, gd, e, 27, 11);
  // both forearms come up from low elbows, so each fist closes across the grip; the far arm is built by hand behind the near one
  const o = { at: [130, 800], scale: 2.2, rot: 2, hide: ['rapier', 'dagger', 'cape', 'upperarm_f', 'forearm_f', 'hand_f'] }, lo = { dx: 5, dy: 8, rim: '#ffe0a0', k: 1.4 }, rear = [g[0] - u[0] * 116, g[1] - u[1] * 116];
  const P0 = U.fit(C, 'duelist', { torso: 0, head: 2 }, { ...o, hide: [] }, { n: rear, aimN: -98 }).pose, ps = { torso: 0, head: 2, hand_n: P0.hand_n }, R = U.fit(C, 'duelist', ps, o, { n: rear }), o1 = { ...o, at: [o.at[0] + 176, o.at[1] + 26], hide: ['rapier', 'dagger'] }, P1 = U.fit(C, 'duelist', { torso: 0, head: 2 }, { ...o1, hide: [] }, { f: g, aimF: -172 }).pose, R1 = U.fit(C, 'duelist', { torso: 0, head: 2, hand_f: P1.hand_f }, o1, { f: g });
  const fb = R1.bbox('hand_f'), fw = [(fb[0] + fb[2]) / 2 + 6, fb[3] - 12];
  BM.litUp(C, () => LV.noRing(C, () => R.draw()), lo); D9.under(C, R, ['torso', 'upperarm_n', 'forearm_n', 'hand_n', 'head'], () => BM.litUp(C, () => R1.top(['upperarm_f', 'forearm_f']), { dx: 0, dy: 0, k: 1.3 })); LV.wink(C, R); LV.ring(C, R); const b = LV.headBox(R);
  B4.inside(C, `M${b[2] - 6},0H1120V612H${b[2] - 6}Z`, () => D9.heading9(C, g, a, 300, { k: hk, gl: 80, part: 'hilt' }));
  BM.litUp(C, () => H.foreLight(C, R1, 'f', ['hand_f']), { dx: 0, dy: 0, k: 1.4 }); BM.litUp(C, () => H.foreLight(C, R, 'n'), { dx: 0, dy: 0, k: 1.4 }); return C.svg(); };
