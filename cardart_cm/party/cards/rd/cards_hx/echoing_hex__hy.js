'use strict';
// Echoing Hex. Chain: the Hexweaver lifts the great echo shell to her mouth like a horn, its hinge at her lips and its
// wide fan turned on the foe -> she speaks the curse into it -> it comes out of the shell's open face twice: one roll of
// brushed sound and, close behind it, its echo, louder -> the foe reels under both, her knotted Hex cord on its neck
// (Echo: the card plays again. Apply Hex; gain Ward). "Say it once to the foe, once to the glass."
// Anchor: the shell (rd/hx_obj/echoing_hex.png, hole filled; trace/hx__echoing_hex.json: outline, hinge = where the
// ribs meet (measured from the light rib lines), top of the fan). It is turned so the hinge-to-top axis points at the
// foe, its hinge just in front of her mouth (measured: under the head drawing's furthest-forward point); its foot plate is
// clipped away. Her near fist is solved onto the traced outline's lower edge a sixth of the way along the axis (holding
// it by its narrow end like a horn) and drawn again over it; the far arm hangs behind her. The sound starts at the measured mouth of the fan (the
// top point) and runs along the axis to the foe.
// Layers: foe (and its Hex cord) -> hero -> shell -> her near fist again -> the sound.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('echoing_hex', { land: [800, 300] }); P.inkDefs(C);
  const sc = 1.3, o = { at: [250, 500], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -6, head: -10, thigh_n: -14, shin_n: 10, thigh_f: 18, shin_f: -4, hand_n: -20, hand_f: 40 };
  const R0 = X.probe(base, o), hd = R0.J('head');
  // her mouth: just under and behind the head drawing's furthest-forward point (the nose), measured on the posed rig
  const nose = R0.most('head', [1, 0.25]), mouth = [nose[0] - 6, nose[1] + 16];
  const id = 'echoing_hex', T = X.feats(id), hin = T.points.hinge, top = T.points.top;
  const ax0 = Math.atan2(top[1] - hin[1], top[0] - hin[0]) * 180 / Math.PI, aim = -8, rot = aim - ax0, ss = 0.2;
  const cut = 'ec' + C.id_(); C.def(`<clipPath id="${cut}"><rect x="-10" y="-10" width="1100" height="${hin[1] + 26}"/></clipPath>`);
  const sh = X.pinPlan(id, hin, [mouth[0] + 14, mouth[1] + 4], rot, ss, { clipIn: cut });
  // fists on the traced outline, a quarter of the way along the axis, on its lower and upper edges
  const body = X.region(sh, 'body'), hc = sh.at(hin), tc = sh.at(top), u = X.norm([tc[0] - hc[0], tc[1] - hc[1]]), nrm = [-u[1], u[0]];
  const along = q => (q[0] - hc[0]) * u[0] + (q[1] - hc[1]) * u[1], across = q => (q[0] - hc[0]) * nrm[0] + (q[1] - hc[1]) * nrm[1], L = along(tc);
  const band = body.filter(q => Math.abs(along(q) - L * 0.16) < 14);
  const lo = band.reduce((a, q) => (across(q) > across(a) ? q : a)), hi = band.reduce((a, q) => (across(q) < across(a) ? q : a));
  const low = lo[1] > hi[1] ? lo : hi, up = lo[1] > hi[1] ? hi : lo;
  // one fist holds it by its narrow end, under the hinge, like a horn; the far arm hangs behind her
  const near = X.reachPick(base, o, 'n', [low[0] - 2, low[1] - 4], R2 => -R2.J('forearm_n')[1], { sh: [-160, 40], el: [-40, 160], step: 4, tol: 6 });
  const shf = X.probe(near.pose, o).J('upperarm_f');
  const far = X.reach(near.pose, o, 'f', [shf[0] - 40, shf[1] + 250], { sh: [-40, 220], el: [-100, 60], step: 4 }), pose = far.pose;
  const F = hy.foe(C, 'recoil', { at: [930, 606], h: 500 });
  X.hexCord(C, F);
  X.draw(C, pose, o);
  sh.put(C);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the curse out of the fan, and its echo behind it, louder
  const mo = [tc[0] + u[0] * 6, tc[1] + u[1] * 6];
  X.toll(C, mo, u, { n: 2, r0: 40, dr: 46, spread: 0.7, w: 11, op: 0.6 });
  X.toll(C, [mo[0] + u[0] * 120, mo[1] + u[1] * 120], u, { n: 3, r0: 40, dr: 52, spread: 0.85, w: 17, op: 0.8 });
  if (process.env.HXDBG) console.warn('  HY echoing_hex: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'mouth', mouth.map(Math.round), 'hinge', hc.map(Math.round), 'top', tc.map(Math.round)].join(' '));
  return C.svg();
};
