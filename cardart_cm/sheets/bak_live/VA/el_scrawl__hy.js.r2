'use strict';
// Scrawl (restaged 2026-12-22: nothing is written on the foe). An alley at night. He stands at the left against the brick wall and scrawls on it with one bare finger, looking down the alley -> the lines he has just burnt into the bricks tear loose and stream across the alley, a ragged ribbon of letters
// -> it strikes the foe coming at him, cleaver up, in the shoulder and side, the letters breaking to bits as they hit, and bursts there as the course.
// Anchor: the finger's end on the wall; the foe's near shoulder. Layers: alley, wall -> writing -> foe -> on it -> stream, letters -> burst -> him -> far arm, pointing hand.
const Z = require('../parts_el21'), K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), Y = require('../parts_x2'), V = require('../parts_ve3'), X = require('../parts_el14'), { hy, f } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
// what flies across the alley and lands: its own stuff (water and slime as a torn spray, never a body), whole letters in it that grow toward the foe, what it does to the cloth, the burst
function strike(C, course, F, p, path) { const av = F.eyesAt.map(e => [...e, 54]), wet = course === 'water' || course === 'toxin';
  T18(C, course, F, p, 62, () => course === 'toxin' ? N24.slime24(C, [p[0] + 86, p[1] + 122], 46, { seed: 6, F, runs: N24.RUNS_S }) : V.takeV(C, M, E6, course, F, { c: course === 'toxin' ? [p[0] + 84, p[1] + 128] : [p[0] + 50, p[1] + 96], r: 58 }, { seed: 6 }), { drift: 0.5 });
  if (wet) Z.spray21(C, course, path, 58, { seed: 5, down: course === 'toxin' ? 0.8 : 0.5 }); else M.cast(C, course, path[0], p, { path, w: course === 'lightning' ? 60 : 76, seed: 5 });
  if (course === 'toxin') { E6.hit6(C, course, p, 62, { dir: [0.8, 0.5], avoid: av, seed: 5 }); const r = PV.rng11(4); A.gobs(C, Array.from({ length: 12 }, () => { const a = r() * 6.28, l = 62 + r() * 50; return [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * 0.8, 2.5 + r() * 5, a, 1.4]; }).filter(q => av.every(e => Math.hypot(e[0] - q[0], e[1] - q[1]) > 60)), { body: '#86ba2c', deep: '#20380a', lite: '#f0ffb0', seed: 4 }); } else E6.hit6(C, course, p, 62, { dir: [0.8, 0.5], avoid: av, seed: 5 });
  Z.letters21(C, course, path, { L14: X.letter14, avoid: [...F.eyesAt.map(e => [...e, 44]), [...p, 30]] }); }
const N22 = require('../parts_el22'), N24 = require('../parts_el24');
module.exports = (course = 'fire') => {
  const C = hy.card('el_scrawl', { land: [884, 410], course }), [c0, c1, c2, cl] = M.CC[course], vd = course === 'void', hit = [884, 414]; { let g; Z.swap21(C, v => /r="11" fill="#fff4cc"/.test(v) ? null : v, () => { g = V.alleyWall(C, { v: [860, 268], xw: 590, bills: [[24, 250, 84, 112, -4]], plaster: [[-60, 430, 250, 660]] }); }); const lp = g.P(-0.72, 2.35, 5); PV.cageLantern(C, [lp[0], lp[1] - 14], 0.36, 0, { glow: 120 }); }
  const Q = X.writing14(C, M, course, V.PL([[-10, -10], [574, -10], [574, 612], [-10, 612]]), [[44, 58, 9, 2.7, 5], [34, 124, 11, 2.7, 4], [380, 190, 2, 2.7]], { a: -1, end: [[474, 176], [460, 176], [451, 186], [453, 200], [466, 206], [480, 200], [486, 190]] }); if (vd) for (const [x, y, z, sd] of [[132, 53, 19, 3], [68, 123, 15, 8], [279, 115, 21, 5], [430, 88, 12, 11]]) N24.hole24(C, [x, y], z, z * 0.86, { seed: sd, rim: '#7a44d8', specks: 8 }); else V.writingAlive(C, M, E4, E6, course, 'M-10,-10H574V612H-10Z', Q);   // EV1: ragged holes eaten into the writing, violet edge, no pale rim
  PV.halo(C, hit, 300, vd ? 0.35 : 0.6, cl);
  const F = Y.foe(C, [[1010, 626], [992, 530], [974, 446], [960, 374], [940, 322]], 0.8, -1, { ak: 1.15, L: [760, 330], lit: cl, eyes: 'wide', seed: 5, head: 2, rimW: 4, glow: 0.24, wind: 0.3 });
  F.cleaver([984, 384], [1072, 356], [1066, 246], -80, 1, 0.95); F.arm([930, 420], [872, 508], [796, 548], 'open');
  if (course === 'frost') { // a rush of small ice carrying the letters, the robe furred with it where it strikes (no pane of ice before the body)
    const w = [[446, 92], [590, 118], [708, 250], [916, 432]]; X.iceRush(C, w[0], [600, 132], 14, 34, 26, { seed: 5, z: 0.9 }); X.iceRush(C, [592, 124], [716, 262], 34, 42, 30, { seed: 7, z: 1 }); X.iceRush(C, [704, 248], [900, 418], 42, 50, 44, { seed: 9, z: 1.1 }); Z.letters21(C, course, w, { L14: X.letter14, avoid: F.eyesAt.map(e => [...e, 44]) });
    X.solid(C, Object.assign({}, F, { kl: 0.8, limbs: F.limbs || [] }), () => { T18(C, course, F, w[3], 62, () => M.take(C, course, F, { c: [952, 530], r: 60 }, { seed: 6 }), { drift: 0.5 }); E6.hit6(C, course, w[3], 62, { dir: [0.8, 0.5], avoid: F.eyesAt.map(e => [...e, 54]), seed: 5 }); });
  } else strike(C, course, F, hit, [[446, 92], [590, 118], [708, 250], hit]); { const E3 = require('../parts_el3'); E3.eyes(C, F, 0.92); } // his eyes stay lit through the fire's glow
  const k = 0.5, g = -58, W = E4.handPoint(C, [0, 0], g, k, { course }), tip = [490, 200], wr = [tip[0] - W.tip[0], tip[1] - W.tip[1]];
  const R = M.mage(C, { torso: 4, head: -4 }, { at: [204, 566], scale: 1.24, course, bag: true }, { n: { to: [256, 616], bend: 1, len: 1 }, f: { to: wr, open: true, bend: 1, len: 1.2, roll: 0.66 } });
  R.draw({ far: false }); R.top('f', ['mouth', 'fore', 'sleeve'], true); const S6 = E6.sleeve6(C, R.el_f, wr, g, 30 * k, {}); S6.back(); E4.handPoint(C, wr, g, k, { course }).draw(); S6.front(); R.top('f', ['sleeve']); R.draw({ far: false }); R.eye(); PV.halo(C, tip, 34, 0.9, vd ? cl : c1);
  return C.svg();
};
module.exports.courses = true;
