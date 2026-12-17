'use strict';
// Communion (Vessel, Hearth). Chain: the Duelist kneels, sick with toxin: its green fume coming off her shoulders ->
// the Vessel bends over her and lays her far palm on her shoulder, and holds the chalice to her lips with the near
// hand -> she drinks (heals 2) -> under the Vessel's palm the fume turns and goes into the Vessel: it climbs her
// forearm and the olive band there burns (takes up to 4 stacks of her largest course).
// Anchor: the Duelist's mouth (the front of her drawn head at its lower third). The chalice is set so the near end
// of its mouth is at her lips; the Vessel's far fist is solved onto the chalice's stem... (near fist), and her far palm onto the
// Duelist's shoulder (the top of her drawn near upper arm). The fume is drawn from the Duelist's shoulders into the palm.
// Layers: the Duelist -> the fume rising off her -> the Vessel -> her far hand again on the shoulder -> the chalice
// -> her near fist again on the stem -> the fume going in under the palm and up the forearm -> the lit band.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG, Kit = require('../kit');
const TOX = { col: '#9ab83a', shade: '#3a4a1c' };
module.exports = () => {
  const C = hy.card('ve_take_into_me', { land: [600, 250] }); P.inkDefs(C); V.defs(C);
  // the Duelist kneeling, mirrored to face the Vessel, her head tipped back to drink
  const dz = { at: [800, 474], scale: 1.0, mirror: true, hide: ['rapier', 'dagger'] };
  const dp = { torso: 6, head: -18, thigh_n: -80, shin_n: 140, thigh_f: -60, shin_f: 150, upperarm_n: 10, forearm_n: -20, upperarm_f: 120, forearm_f: -10, cape: -6 };
  const D0 = V.heroProbe('duelist', dp, dz), hp = D0.pts('head'), hb = D0.bbox('head');
  const mouth = hp.filter(q => q[1] > hb[1] + (hb[3] - hb[1]) * 0.55 && q[1] < hb[1] + (hb[3] - hb[1]) * 0.75).reduce((m, q) => (q[0] < m[0] ? q : m), [1e9, 0]);
  const ua = D0.pts('upperarm_n'), ub = D0.bbox('upperarm_n'), yArm = ub[1] + (ub[3] - ub[1]) * 0.62;
  // her upper arm's outer (left) edge, below the chalice: where the Vessel's palm lies
  const shTop = ua.filter(q => Math.abs(q[1] - yArm) < 12).reduce((m, q) => (q[0] < m[0] ? q : m), [1e9, 0]);
  // the chalice: tipped to her, the near end of its mouth at her lips
  const cs = 0.9, ang = 38, a = ang * Math.PI / 180, rimLocal = [36, -74], grip = [mouth[0] - 2 - (rimLocal[0] * Math.cos(a) - rimLocal[1] * Math.sin(a)) * cs, mouth[1] + 4 - (rimLocal[0] * Math.sin(a) + rimLocal[1] * Math.cos(a)) * cs];
  const hands = { n: V.FIST, f: { view: 'back', sq: 0.84, curls: [0.3, 0.32, 0.36, 0.4], spread: 0.03, thumb: [-0.5, 0.3], cdir: 1 } };
  const o = { at: [410, 388], scale: 1.12, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 22, head: 16 };
  const bf = V.reachNat(base, o, 'f', [shTop[0] + 16, shTop[1]], 30, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 50 });
  const bn = V.reachNat(bf.pose, o, 'n', grip, ang, { uv: [0.45, 0.04], sh: [-180, 180], el: [-180, 180], maxBend: 50 });
  const pose = bn.pose;
  const R0 = V.probe(pose, o), palm = R0.Hd('f', [0.4, 0]);
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, mouth, shTop, grip, palm }));
  P.ground(C, 640, 440, 606, 0.45);
  const Dl = V.hero(C, 'duelist', dp, dz);
  // the toxin coming off her: fumes from her back and shoulders, leaning toward the Vessel's palm
  const tp = D0.pts('torso'), tb = D0.bbox('torso');
  for (const [u, k] of [[0.95, 1], [0.78, 0.7]]) { const b = [tb[0] + (tb[2] - tb[0]) * u, tb[1] + 40]; S.smoke(C, [b, [b[0] + 14, b[1] - 50], [b[0] + 4, b[1] - 100], [b[0] + 30 * k, b[1] - 150]], 20, { col: TOX.col, shade: TOX.shade, op: 0.62 }); }
  const R = V.draw(C, pose, o);
  V.draw(C, pose, o, { only: ['hand_f'] });
  V.chalice(C, grip, ang, cs);
  V.draw(C, pose, o, { only: ['hand_n'] });
  // the fume going into the Vessel: from her shoulder under the palm, up the forearm to the band
  const Ej = R.J('forearm_f'), Wr = R.J('hand_f'), bandC = Y_lerp(Ej, Wr, 0.42);
  S.smoke(C, [[palm[0] + 18, palm[1] + 10], [palm[0] - 4, palm[1] - 10], [(Wr[0] + bandC[0]) / 2, (Wr[1] + bandC[1]) / 2 - 14], [bandC[0], bandC[1] - 10]], 15, { col: TOX.col, shade: TOX.shade, op: 0.78 });
  V.band(C, R, 'f', 'toxin');
  if (DBG) for (const q of [mouth, shTop, grip, palm]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
const Y_lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
