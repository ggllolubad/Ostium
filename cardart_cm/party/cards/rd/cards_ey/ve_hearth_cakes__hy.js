'use strict';
// Hearth Cakes (exhaust set, Vessel, Hearth). Chain: flat cakes bake on the hearthstone beside the banked embers ->
// the Hearth Vessel has lifted one and holds it out on her open far hand -> the Duelist, across the hearth, closes
// her hand on it; the Bulwark behind her already has his (heals the company; the embers are what has burnt).
// Anchor: the Vessel's far palm (rig). The cake lies on the palm; the Duelist is placed so her reaching fist closes
// on the cake's far edge; the Bulwark's cake is placed in his fist. The stone lies on the floor between them.
// Layers: the embers' glow -> the embers and ash behind the stone -> the stone, the cakes on it -> the Bulwark and his
// cake -> the Vessel -> the cake in her hand -> the Duelist, her fist over the cake's edge.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K, { rigFig } = require('../rig'), Kit = require('../kit');
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_hearth_cakes', { land: [520, 500] }); P.inkDefs(C); Y.defs(C);
  const floor = 598;
  // the Vessel: her far hand held out and down over the hearth, palm open, a cake on it
  const o = { at: [282, 322], scale: 0.86, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'] };
  const bf = Y.reachAim({ torso: 5, head: 10 }, o, 'f', [470, 338], 24, { uv: [0.34, 0], sh: [-80, -10], el: [-150, 150] });
  // her near hand keeps the next cake ready at her breast, on the open palm
  const bn = Y.reachAim(bf.pose, o, 'n', [262, 262], -62, { uv: [0.3, 0], sh: [-20, 40], el: [-150, 150] });
  const pose = bn.pose;
  const R0 = Y.probe(pose, o), palm = R0.Hd('f', [0.4, 0]), ck = [palm[0] + 10, palm[1] - 5];
  // the Duelist crouched across the hearth: her near fist closes on the cake's far edge
  const dz = { scale: 0.84, mirror: true, hide: ['rapier', 'dagger'] }, dbase = { torso: 30, head: 24, thigh_n: -80, shin_n: 140, thigh_f: -60, shin_f: 150, upperarm_f: -100, forearm_f: 0, cape: -10 };
  const dtar = [ck[0] + 25, ck[1] + 5];
  let dat = [700, 470], dbest = S.reach('duelist', dbase, Object.assign({ at: dat }, dz), '_n', dtar, { sh: [-110, -20], el: [-60, 60] });
  dat = [dat[0] + dtar[0] - dbest.c[0], dat[1]]; dbest = S.reach('duelist', dbase, Object.assign({ at: dat }, dz), '_n', dtar, { sh: [-110, -20], el: [-60, 60] });   // slide her along the floor so the fist arrives
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dd: dbest.d, palm, dat, dp: dbest.pose }));
  C.raw(`<ellipse cx="540" cy="540" rx="320" ry="100" fill="#ff9a40" opacity="0.34" filter="url(#eyb14)"/>`);
  P.ground(C, 290, 150, floor + 2, 0.4); P.ground(C, 800, 280, floor + 2, 0.4);
  // embers banked behind the stone, the stone, the cakes baking on it
  const hc = [520, 546]; Y.ashHeap(C, [hc[0] - 150, hc[1] - 22], [hc[0] + 140, hc[1] - 22], 32);
  for (const [dx, dy, rad] of [[-104, -30, 9], [-70, -40, 11], [-30, -45, 12], [12, -45, 12], [52, -40, 11], [94, -30, 9]]) S.ember(C, [hc[0] + dx, hc[1] + dy], rad, { glow: true });
  const H = Y.hearthstone(C, hc, 340, 58, 20);
  Y.cake(C, H.top(-0.5, -0.1), 31, 0.36, -4, { seed: 2 }); Y.cake(C, H.top(0.46, 0.0), 29, 0.36, 6, { seed: 3 }); Y.cake(C, H.top(-0.02, 0.28), 30, 0.36, 0, { seed: 4 });
  // the Bulwark kneeling behind her, his cake already in his fist
  const bo = { at: [990, 470], scale: 0.86, mirror: true, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] }, bb0 = { torso: 12, head: 12, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96 };
  const hb0 = rigFig(new Kit.Card('x', { back: false }), 'bulwark', bb0, bo).bbox('head'), bbest = S.reach('bulwark', bb0, bo, '_n', [hb0[0] - 30, hb0[3] + 6], { sh: [-120, -20], el: [0, 135] }), bpose = bbest.pose, bfist = bbest.c;
  K.lit(C, () => rigFig(C, 'bulwark', bpose, Object.assign({ filter: 'url(#fig)' }, bo)));
  Y.cake(C, [bfist[0] - 8, bfist[1] - 20], 26, 0.5, 8, { seed: 6 });
  K.lit(C, () => rigFig(C, 'bulwark', bpose, Object.assign({ filter: 'url(#fig)', only: ['hand_n'] }, bo)));
  const R = Y.draw(C, pose, o);
  Y.cake(C, ck, 30, 0.4, 8, { seed: 5 });
  { const pn = R.Hd('n', [0.4, 0]); Y.cake(C, [pn[0] + 2, pn[1] + 2], 27, 0.62, -14, { seed: 7 }); }
  K.lit(C, () => rigFig(C, 'duelist', dbest.pose, Object.assign({ at: dat, filter: 'url(#fig)' }, dz)));
  if (DBG) for (const q of [palm, ck, dbest.c, bfist]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
