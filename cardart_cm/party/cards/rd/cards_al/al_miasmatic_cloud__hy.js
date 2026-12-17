'use strict';
// Miasmatic Cloud, redo (al_miasmatic_cloud). Chain: the alchemist, near and large at the left (from the knees up),
// swings his brass censer forward on its chains from his hanging hand -> a heavy green fume pours out of its pierced
// bowl, sinks to the wet grotto floor and rolls along it -> it climbs the three foes standing in the brine across the
// floor in heavy rolls, wrapping their skirts (Toxin on every foe, more on the wet ones). The foes stay solid and dark,
// eyes clear; their wetness is shown as runs and a glint along the hood, not a film.
// Stance HANG (unchanged; 2nd and last): near arm hanging, the censer's chains in the fist, far arm hidden.
// Anchors: the foes' floor line y = 560 (further back), the alchemist's feet off the bottom edge (nearer); his near fist
// is solved to hang beside his hip; the censer is held FROM the fist: the library cut-out clipped below its chains'
// upper part (image y > 250), gripped where the three chains pass through the fist (image (178, 250)), its foot (205,
// 1141) swung forward of plumb; the fume starts at the censer's bowl (a point of the pinned image); the rolls on each
// foe start at its measured front foot and climb its measured front edge (frontAt) to below its chest.
// Layers: puddles -> the foes -> wet runs and glints -> foe eyes -> the floor fog behind the alchemist -> the
// alchemist -> the censer -> the fume pouring from it -> the rolls climbing each foe (below the eyes) -> foe eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_miasmatic_cloud', { land: [620, 300] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const GREEN = { body: '#7e9a42', shade: '#2e4214', lit: '#d0e08a', ink: '#1e2a0a' };
  const BRINE = { body: '#4a7088', core: '#d8ecf4', shade: '#1a3040', foam: '#9cc0d0' };
  // the brine: puddles where the foes stand
  const floorF = 560, foes = [[1000, 420, 'stand'], [700, 400, 'stand'], [850, 370, 'recoil']];
  for (const [x] of foes) A.puddle(C, [x - 10, floorF + 2], 110, 14, { body: '#14242e', lit: '#4a6a7e', glint: '#c0d8e4' });
  // the cloud's body, sinking over the grotto behind and above them (drawn before them, so they stand solid in it)
  const FS = foes.map(([x, h, pose]) => { P.ground(C, x, 170, floorF + 4, 0.5); return hy.foe(C, pose, { at: [x, floorF + 10], h }); });
  // the brine they stand in has soaked them: a wet film down each cloak and drips off the hem
  FS.forEach(F => A.drench(C, F, [F.head[0] + 6, F.head[1] + 40], 260, { col: BRINE, runs: 3, drips: 3, film: 0 }));
  FS.forEach(F => A.foeEyes(C, F));
  // the alchemist, full figure at the left, the censer hanging from his near fist
  const scale = 1.1, base = { torso: -2, head: 8 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const o = Object.assign({ at: [250, 440] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis');
  const bf = A.reach(C, base, 'f', [hip[0] - 36, hip[1] + 62], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [hip[0] + 32, hip[1] + 70], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  // the censer, swung forward on its chains: the chains below image y 250 pass through the fist
  const swing = 56, gI = [178, 250], eI = [205, 1141], chainL = 300, cl = [[0, 250], [427, 250], [427, 1142], [0, 1142]];
  const H = A.hold(C, 'al_miasmatic_cloud', gI, eI, nf, 90 - swing, chainL, { skip: true });
  const bowl = H.at([210, 860]), foot = H.at(eI);
  // the fog already lying on the floor behind him, rolling away toward the foes
  const S = require('../surf'), FOG = { col: '#8ea64e', shade: '#2e4214', op: 0.9, lit: '#d8e690' };
  S.smoke(C, [[440, 596], [600, 580], [780, 576], [960, 580], [1120, 572]], 80, FOG);
  A.trail(C, bowl, [-0.8, -0.6], { n: 4, len: 110, spread: 60, w: 5, op: 0.35, col: '#c8b878' });
  A.pinClip(C, 'al_miasmatic_cloud', cl, H.ip, H.cp, H.a, H.s);
  R.over(['hand_n']);
  // the fume pouring out of the bowl's piercings, heavier than the air: down and forward to the floor
  A.billows(C, [[bowl[0] + 20, bowl[1] - 2], [bowl[0] + 52, bowl[1] + 22]], 16, 24, { n: 3, col: GREEN, op: 0.95, jit: 0.2, wisps: 1 });
  S.smoke(C, [[bowl[0] + 50, bowl[1] + 20], [bowl[0] + 96, bowl[1] + 80], [bowl[0] + 130, 570], [bowl[0] + 230, 596]], 60, FOG);
  // on each foe: heavy rolls climbing it from the floor up its front edge to below the chest, the biggest at the foot
  FS.forEach(F => { const top = F.chest[1] + 40, pts = []; for (let i = 0; i <= 4; i++) { const y = floorF - 6 - (floorF - 6 - top) * i / 4, q = A.frontAt(F, y); pts.push(q ? [q.p[0] - 6 - i * 6, y] : [F.chest[0], y]); }
    S.smoke(C, [[pts[0][0] - 50, floorF + 20], ...pts], 70, FOG);
    S.smoke(C, [[pts[0][0] + 60, floorF + 10], [pts[1][0] + 40, pts[1][1] + 10], pts[2]], 60, FOG); });
  S.smoke(C, [[600, 614], [780, 600], [960, 608], [1120, 598]], 70, FOG);
  FS.forEach(F => A.foeEyes(C, F));
  require('fs').appendFileSync(dbg, `miasma bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} bowl ${bowl.map(Math.round)} foot ${foot.map(Math.round)}\n`);
  return C.svg();
};
