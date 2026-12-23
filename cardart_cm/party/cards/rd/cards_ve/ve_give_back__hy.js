'use strict';
// Ewer (repair 2026-12-23). A baptistery: he pours a big silver ewer from the height of his chest, one fist through its handle, the other palm flat under its belly -> what comes is what he has held: water at the lip, freezing to ice on its way, lightning running through it -> against the breast of a foe that comes on with a raised sword.
// Anchor: the ewer. Layers: room, font -> foe, sword -> pour -> him -> ewer -> hands.
const K = require('../r2kit'), PV = require('../parts_pv'), EL = require('../parts_el2'), M2 = require('../parts_vs2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_give_back', { land: [760, 330] }), lit = '#cfe8f4';
  M2.baptistery(C, { L: [330, 40], font: [648, 420, 118] });
  Z.springers(C, 108);
  V.shade(C, 900, 604, 140, 13, 0.6);
  const F = B.foe(C, [900, 690], 600, -1, { bend: [-14, -6, 8, 18, 28], head: -6, L: [600, 300], lit, eyes: 'wide', seed: 5, far: null });
  C6.foeSword(C, Z.armed(C, F, 0.86), F.sh(-1), [1022, 300], [1050, 172], -104, 150, 12);
  V.foeArm(C, F, F.sh(1), [800, 452], [742, 520], { open: 150 }, 0.86);
  const p = [440, 242], k = 1, a = 58, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), P = (x, y) => [p[0] + (x * c - y * s) * k, p[1] + (x * s + y * c) * k], lip = P(54, -130), hit = [846, 340];
  const Q = [[lip[0] - 6, lip[1] + 2], [lip[0] + 34, lip[1] + 4], [lip[0] + 104, lip[1] + 28], [lip[0] + 186, lip[1] + 78], hit], cv = PV.curve(Q, 60), r = PV.rng11(6); PV.halo(C, cv[36], 170, 0.4, '#a8d8f4');
  B.waterRun(C, Q.slice(0, 4).concat([[lip[0] + 216, lip[1] + 98]]), [10, 16, 24, 30, 16], { seed: 4, jit: 0.45 });
  for (let i = 0; i < 26; i++) { const t = 26 + Math.floor(Math.pow(i / 26, 0.8) * 32), q = cv[t], z = cv[Math.min(60, t + 2)], an = Math.atan2(z[1] - q[1], z[0] - q[0]) * 57.3, o = (r() - 0.5) * (14 + (t - 24) * 1.9); EL.splinter(C, [q[0] - 10, q[1] + o], an + (r() - 0.5) * 50, 26 + r() * 32, 12 + r() * 10, { seed: i + 3 }); }
  EL.arc(C, cv[14], cv[38], { w: 6, seed: 4, br: 1 }); EL.arc(C, cv[38], hit, { w: 7, seed: 7, br: 1 });
  B.noWash(C, () => { EL.hit(C, 'frost', hit, 84, { dir: [1, -0.1], avoid: F.eyesAt, seed: 8 }); EL.arc(C, hit, [918, 440], { w: 6, seed: 12, br: 2 }); EL.arc(C, [hit[0] + 20, hit[1] + 10], [874, 520], { w: 5, seed: 15, br: 1 }); });
  const R = M.monk(C, { torso: 12, head: 4 }, { at: [232, 362], scale: 0.94, lit: { dx: 5, rim: '#f0ead0' }, legs: { n: { a: [150, 566] }, f: { a: [300, 566] } } }, { n: { to: P(-88, -46), grip: a + 86, bend: 1, len: 1.08, drop: 46 }, f: { to: P(66, 24), flat: true, point: -32, cup: 0.2, bend: 1, drop: 34, len: 1.1 } }), T = { k: 1.12, tint: [1.04, 1, 0.95], w: 3.4 };
  R.shadow(150, 596, 90); R.shadow(302, 596, 90); H.crisp(C, () => R.draw(), T); H.crisp(C, () => R.top('f', ['back']), T); M2.ewer(C, p, a, k, { lx: 1 }); H.crisp(C, () => { R.top('f', ['front']); R.top('n'); }, T); R.veins('n', 'water', 0.8); 
  return C.svg(); });
