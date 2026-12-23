'use strict';
// Pulpit. In a village church, seen from the floor among the benches, he stands up in a high carved pulpit, one arm flung out as he speaks; from that hand five courses go out and come down on five foes.
// Anchor: the flung hand. Layers: church -> far benches, foes -> pulpit's back -> him -> tub -> streams, hits -> near benches.
const K = require('../r2kit'), PV = require('../parts_pv'), EL = require('../parts_el2'), E6 = require('../parts_el6'), E9 = require('../parts_el9'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), OZ = require('../parts_orz'), { hy } = K, { lerp } = M;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_speak_to_all', { land: [560, 200] }), lit = '#ffe4b4', c = F9.pulpitChurch(C, { v: [430, 430], H: 1.25 });
  const pc = [836, 226], R0 = 118, ph = 122, sc = 0.6, FO = {}, mouthL = [672, 150];
  const foe = (id, px, z, face, o = {}) => { const p = c.P((px - 430) / c.s(z), 0, z), H = c.s(z) * 1.82, k = H / 300, F = B.foe(C, p, H, face, { bend: [0, 0, -4, -10, -14].map(v => v * k * face), head: -10, L: mouthL, lit, eyes: 'wide', seed: 4 + id, far: null }); if (o.arm === 'up') V.foeArm(C, F, F.sh(1), [p[0] + face * 62 * k, p[1] - 158 * k], [p[0] + face * 52 * k, p[1] - 236 * k], { open: face > 0 ? -72 : -108, curl: 0.12, flip: face > 0 }, 0.6 * k); else if (o.arm === 'sword') F.sword(F.sh(-1), [p[0] - face * 56 * k, p[1] - 124 * k], [p[0] - face * 76 * k, p[1] - 176 * k], -90 - face * 14, 88 * k, 7 * k); else F.arm(F.sh(1), [p[0] + face * 58 * k, p[1] - 128 * k], [p[0] + face * 86 * k, p[1] - 150 * k], 'fist'); FO[id] = { F, H, p, k, hit: F.at(16.5, 0.34) }; };
  F9.pew(C, c, -3.3, 2.9, 5.7); foe(2, 212, 4.4, 1, { arm: 'up' }); foe(4, 484, 4.5, 1, {});
  foe(3, 342, 3.6, 1, {}); 
  F9.pulpit(C, pc, R0, ph, 'back', { foot: 690 });
  const lt = { dx: 4, rim: '#f8e4b8' }, R = M.monk(C, { torso: 4, head: 4 }, { at: [866, 268], scale: sc, mirror: true, lit: lt, legs: null }, { n: { to: [780, 247], grip: 10, bend: 1, drop: 30 }, f: { to: [716, 146], open: true, view: 'palm', point: 188, bend: 1, drop: 34, len: 1.1, spread: 0.16 } });
  H.crisp(C, () => R.draw(), { k: 1.14 }); F9.pulpit(C, pc, R0, ph, 'front'); H.crisp(C, () => R.top('n', ['hand']), { k: 1.14 });
  foe(1, 68, 3.2, 1, { arm: 'up' }); foe(5, 624, 3.5, 1, {});
  // one breath, then five ways
  const b1 = [668, 158]; PV.halo(C, [690, 152], 70, 0.7, '#fff0cc'); void lerp;
  // each goes out under the beam, then comes down in front of its foe
  const lv = { 1: 176, 2: 196, 3: 214, 4: 232, 5: 262 }, path = (h, i) => { const y = lv[i], x = h[0], w = b1[0] - x; if (i === 5) return [[b1[0] + 4, b1[1] + 12], [664, 230], [662, 330], h]; return [[b1[0] - 12, b1[1] + (i - 2.5) * 7], [x + w * 0.62, y - 12], [x + w * 0.24 + 22, y + 14], [x + 34, lerp([0, y], h, 0.5)[1]], h]; };
  const go = { 1: 'fire', 2: 'frost', 3: 'water', 4: 'lightning', 5: 'toxin' }; for (const i of [2, 4, 3, 1, 5]) { const { F, H, hit, k } = FO[i], cs = go[i], h = hit, q = path(h, i); if (cs !== 'lightning') E6.take6(C, cs, F, { c: [h[0], h[1] + 40 * k], r: 40 * k }, { k: 0.8, seed: i }); if (cs === 'fire') E9.flame9(C, q, 15, { seed: 4 }); else if (cs === 'frost') E9.ice9(C, q, 13, { seed: 5 }); else if (cs === 'water') B.waterRun(C, q, [4, 10, 13, 9, 12], { seed: 6, jit: 0.4, drops: 14 }); else if (cs === 'toxin') EL.cast(C, 'toxin', q[0], h, { w: 40, k: 0.7, seed: 5, path: q }); else EL.cast(C, cs, q[0], h, { w: 34, k: 0.7, seed: 7, path: q }); B.noWash(C, () => cs === 'lightning' ? OZ.struck(C, F, h, k * 0.95, { seed: 5 }) : E6.hit6(C, cs, h, 44 * k, { dir: [-0.6, 0.8], avoid: F.eyesAt, seed: i + 9 })); }
  F9.pew(C, c, -3.2, -0.07, 2.0, { h: 0.72 }); 
  return C.svg(); });
