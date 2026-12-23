'use strict';
// Burden. Seen from behind, he wades out through a river in flood between rock walls, thigh deep, a staff in one fist, the Bulwark in all his plate lying across his shoulders.
// Anchor: the plate across his shoulders. Layers: gorge, flood -> him from behind -> staff, fist -> Bulwark across his neck -> his arm over the greaves -> the nearer water over his legs.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_shoulder_it', { land: [560, 200] }), lit = '#fff0c4'; F9.gorgeSpate(C, {});
  F9.crag(C, [[166, 470], [182, 424], [222, 402], [266, 412], [292, 446], [306, 478]], { seed: 5, cuts: 5 }); F9.surge(C, [232, 470], 60, 26, 1, { seed: 5 });
  F9.band(C, 456, { amp: 17, wl: 170, seed: 21, dep: 90, ink: 3 });
  const at = [540, 404], h = [668, 226], leg = { n: [756, 424], f: [798, 420] }, g = [735, 372];
  const R = M.monkBack(C, { at, scale: 0.95, turn: 0.2, lit: { dx: 5, rim: '#f0dcb0' } }, { n: { to: [352, 316], grip: -88, bend: -1, len: 1.1, drop: 36 }, f: { to: g, grip: -112, bend: 1, len: 1.1, drop: 36 } });
  H.crisp(C, () => R.draw({ arms: 'front' }), { k: 1.14 });
  A.tube(C, [[361, 84], [352, 316], [343, 540]], 14, 13, { col: '#8a6438', dark: '#2a180a', lite: '#ffd898', w: 5 }); H.crisp(C, () => R.top('n', ['hand']), { k: 1.14 });
  const Bw = W.him(C, { torso: 12, head: 10, foot_n: 40, foot_f: 12 }, { at: h, scale: 0.8, mirror: true, rot: -86, feet: leg, hide: ['skirt', 'pelvis'], lit: { dx: 4, rim: lit } }, { n: { to: [h[0] - 184, h[1] + 232], len: 1.4, bend: 1 }, f: { to: [h[0] - 118, h[1] + 226], len: 1.4, bend: 1 } });
  H.crisp(C, () => Bw.draw(), { k: 1.34, tint: [0.97, 1, 1.06] }); // his right arm comes out from under the mail and closes over both legs
  H.crisp(C, () => X.mailDrape(C, [[686, 160], [702, 166], [728, 186], [748, 218], [760, 252], [754, 272], [740, 278], [726, 283], [710, 291], [696, 296], [682, 302], [668, 303], [664, 250], [659, 201], [684, 199]], [[[690, 206], [704, 240], [712, 282]], [[716, 190], [736, 222], [742, 266]]], { lit: '#c8b890', dx: 1.5, deg: 40, hem: [[754, 272], [740, 278], [726, 283], [710, 291], [696, 296], [682, 302], [668, 303]] }), { k: 1.3 });
  V.clipIn(C, V.pl([[540, 330], [640, 310], [690, 292], [716, 290], [840, 250], [840, 620], [540, 620]]), () => H.crisp(C, () => R.top('f', ['mouth', 'fore', 'hand', 'sleeve']), { k: 1.14 }));
  F9.surge(C, [546, 512], 128, 34, 1, { seed: 8 }); F9.band(C, 512, { amp: 20, wl: 230, seed: 33, dep: 110, ink: 3.6, foam: 1.1 }); F9.band(C, 574, { amp: 22, wl: 300, seed: 47, dep: 80, ink: 4, foam: 1 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
