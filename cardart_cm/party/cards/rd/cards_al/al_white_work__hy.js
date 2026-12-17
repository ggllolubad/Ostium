'use strict';
// Rosewater (al_white_work): the White Work, the washing. Chain: the alchemist holds his bottle of rosewater up at
// head height, upended over the nearest of three foes standing close in a line -> a silvery stream falls from its
// mouth onto the foe's hood, twisting and breaking into beads, rose petals carried down in it -> it washes down the
// foe's front and spreads across the floor in a bright sheet under all three, wetting their skirts, petals floating
// in it (Apply Water to the target and the foes beside it, then Conjoin).
// Stance TEND (2nd and last; Field Dressing is the first): full figure, standing; near arm hanging; far arm bent in an
// L, upper arm forward, forearm up, the bottle upended in the fist at head height.
// Anchors: the floor line y = 598; the foes stand on it; the alchemist stands on it (his feet measured); his far fist
// is solved to a point ahead of his face; the bottle is pinned FROM the fist (held by its neck, mouth down); the
// first foe is placed so its hood's crown lies under the mouth (its measured head point); the stream runs from the
// mouth to the hood; the runs start on the hood; the floor sheet lies on the floor line from the first foe's foot to
// past the last.
// Layers: the sheet of rosewater on the floor -> floor shadows -> the foes -> wet on them (runs, shine) -> foe eyes ->
// the alchemist -> the bottle -> his far fist again round its neck -> the stream -> the splash on the hood -> petals.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_white_work', { land: [640, 200] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  const SILVER = { body: '#b4c2cc', core: '#ffffff', shade: '#3e4e5c', foam: '#e8f0f4' };
  // ---- the alchemist, full figure at the left
  const scale = 0.97, base = { head: -2, torso: -2 }, o0 = { scale, hide: ['flask'], hand: 'hand_f' };
  const R00 = A.hero(C, base, Object.assign({ at: [210, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [210, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), shf = R0.J('upperarm_f'), hd = R0.J('head');
  P.ground(C, hip[0], 190, floorY + 4, 0.55);
  // near arm hanging; far fist up ahead of his face
  const bn = A.reach(C, base, 'n', [hip[0] - 4, hip[1] + 44], Object.assign({ bend: [-90, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const fTarget = [hd[0] + 130, hd[1] + 10];
  const bf = A.reach(C, bn.pose, 'f', fTarget, o, { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bf.pose, o), ff = R.fist('f');
  // ---- the rosewater bottle, its cork drawn (the cut-out clipped below the cork, image y > 152): held by its neck,
  // image (205, 250), upended, its mouth, image (205, 152), pointing down and a little forward
  const gI = [205, 660], mI = [205, 152], sb = 0.15, Hb = A.hold(C, 'al_white_work', gI, mI, ff, 26, 508 * sb, { skip: true });
  const mouth = Hb.at(mI);
  // ---- the foes close in a line: the first placed so its hood's crown is under the mouth
  const F0p = hy.foe(hy.card('al_white_work', { land: [640, 200] }), 'recoil', { at: [0, floorY + 10], h: 360 });
  const dx0 = mouth[0] + 250 - F0p.head[0];
  const foes = [[dx0, 360, 'recoil'], [dx0 + 190, 400, 'stand'], [dx0 + 370, 380, 'stand']];
  A.puddle(C, [dx0 + 200, floorY + 6], 360, 20, { body: '#6a7a88', lit: '#dce6ee', glint: '#ffffff' });
  const FS = foes.map(([x, h, pose]) => { P.ground(C, x, 170, floorY + 4, 0.4); return hy.foe(C, pose, { at: [x, floorY + 10], h }); });
  const hood = [FS[0].head[0] + 2, FS[0].head[1] - 30];
  A.drench(C, FS[0], hood, 300, { col: SILVER, runs: 5, drips: 3, film: 0 });
  FS.slice(1).forEach(F => A.drench(C, F, [F.chest[0], floorY - 110], 100, { col: SILVER, runs: 3, drips: 0, film: 0 }));
  FS.forEach(F => A.foeEyes(C, F));
  R.put();
  A.pinClip(C, 'al_white_work', [[0, 152], [410, 152], [410, 1011], [0, 1011]], Hb.ip, Hb.cp, Hb.a, Hb.s);
  require('../rig').rigFig(C, 'alchemist', bf.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_f'] });
  // ---- the stream: a thread at the bottle's lip that swells as it falls, twists, and breaks into drops just above
  // the hood; it lands in a pale splash thrown up and forward off the hood (the drops catch the light)
  const WAT = { body: '#c8d6e2', core: '#ffffff', shade: '#71889a', edge: '#1c2a36' };
  const path = A.arc(mouth, [hood[0] - 2, hood[1] - 4], 34, 9);
  A.glassStream(C, path, 3, 22, { breakAt: 0.8, nb: 4, twists: 2, ph: 0.25, col: WAT });
  // the splash thrown up off the hood's crown, leaning on the way the stream came
  A.splashUp(C, [hood[0] + 4, hood[1] + 6], 64, { lean: 0.5, fingers: 6, spread: 2.5, lk: 0.55, heart: 0.2, spray: 16, col: WAT });   // short tongues, many drops: long necked tongues round a ball read as a squid
  FS.slice(0, 2).forEach(F => A.foeEyes(C, F));   // eyes again over the splash (foe eyes stay visible)
  // rose petals: cupped, a broad uneven top edge (no notch: a notched petal read as a heart), deep pink at the base fading to blush at the edge, a crease down them
  const pg = 'pt' + C.id_(); C.def(`<radialGradient id="${pg}" cx="0.5" cy="0.95" r="0.95"><stop offset="0" stop-color="#b0405a"/><stop offset="0.55" stop-color="#e48aa2"/><stop offset="1" stop-color="#f8cad6"/></radialGradient>`);
  const petal = (c, a, s2, curl = 0) => C.raw(`<g transform="translate(${f(c[0])},${f(c[1])}) rotate(${f(a)}) scale(${f(s2)},${f(s2 * (1 - curl))})"><path d="M-1,13C-6,11 -15,3 -15,-5C-15,-11 -10,-14 -3,-13.5C3,-15 11,-13 14,-7C16,0 7,11 -1,13Z" fill="url(#${pg})" stroke="#5a1a2a" stroke-width="1.4" stroke-linejoin="round"/><path d="M0,12Q-1,0 0,-9" stroke="#a8405a" stroke-width="1.1" fill="none" opacity="0.7"/><path d="M-12,-9Q-4,-15 9,-11" stroke="#fff4f6" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`);
  // three coming down beside the stream (turning as they fall), two thrown up in the splash, five floating on the sheet
  [[0.3, -30, 1.25, 0.1], [0.55, 26, 1.15, 0.4], [0.78, -34, 1.3, 0.2]].forEach(([t, oy, s2, cu]) => { const i = Math.round(t * (path.length - 1)); petal([path[i][0], path[i][1] + oy], r() * 360, s2, cu); });
  petal([hood[0] + 34, hood[1] - 92], 60, 1.05, 0.3); petal([hood[0] - 58, hood[1] - 30], -40, 1.0, 0.5);
  for (let j = 0; j < 5; j++) petal([dx0 - 60 + j * 92 + r() * 30, floorY - 6 + (r() - 0.5) * 8], r() * 360, 1.15, 0.55);
  const hits = FS.map(F => F.head);
  require('fs').appendFileSync(dbg, `white bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} ff ${ff.map(Math.round)} mouth ${mouth.map(Math.round)} hits ${hits.map(h => h.map(Math.round))}\n`);
  return C.svg();
};
