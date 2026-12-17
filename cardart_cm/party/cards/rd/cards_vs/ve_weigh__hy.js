'use strict';
// Weigh (Vessel, Whole). Chain: the Vessel holds a hand balance up by its ring in her far fist, at brow height ->
// in its two pans lie her inks, a heap of vermilion and a heap of indigo -> she has evened them: the beam hangs level
// and its tongue stands straight up in the shears -> her near hand is open under the near pan, steadying it from
// below (evens her held stacks; Block; Bank).
// Anchor: her far fist (rig hand frame): the balance's ring is set in it and everything else hangs from the ring;
// the near hand is solved so its palm lies under the near pan's measured bottom.
// Layers: her -> the balance (cords, pans and their heaps, beam, shears, hook, ring) -> her far hand again over the
// ring -> her near hand again under the pan.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
module.exports = () => {
  const C = hy.card('ve_weigh', { land: [760, 180] }); P.inkDefs(C); V.defs(C);
  const hands = { f: V.FIST, n: { view: 'palm', sq: 0.8, curls: [0.3, 0.32, 0.36, 0.42], spread: 0.04, thumb: [-0.6, 0.3], cdir: -1 } };
  const o = { at: [330, 770], scale: 1.8, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 0, head: 6 };
  // the far fist at brow height, to her right, the hand upright (the ring hangs from its little-finger side)
  const bf = V.reachNat(base, o, 'f', [670, 96], -90, { uv: [0.45, 0.04], sh: [-170, 60], el: [-160, 160], maxBend: 45 });
  const R1 = V.probe(bf.pose, o), ring = R1.Hd('f', [0.45, 0.04]);
  const bal = { beam: 380, drop: 190, hang: 150, rx: 74, tilt: 0 };
  const M = V.balance(V.blank(), ring, bal), panN = M.pans[0], under = [panN.c[0] + 2, panN.c[1] + panN.dep + 4];
  // the near hand: palm up under the near pan's bottom
  const bn = V.reachNat(bf.pose, o, 'n', under, -14, { uv: [0.5, 0], sh: [-170, 60], el: [-160, 160], maxBend: 50 });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, ring, under }));
  const R = V.draw(C, pose, o);
  // the inks in the pans: a heap of powdered pigment in each, the same height
  const INKS = [['#c8441e', '#7a1e0a', '#f08a5a'], ['#2e3c8a', '#141c48', '#6a82d0']];
  const heap = (C2, pn, i) => { const [m, d, l] = INKS[i], r = require('../kit').rng(77), n = 10, top = []; for (let k = 0; k <= n; k++) { const t = k / n, x = pn.c[0] - pn.rx * 0.78 + pn.rx * 1.56 * t, h = 36 * Math.pow(Math.sin(Math.PI * t), 0.8) * (0.85 + r() * 0.25); top.push([x, pn.c[1] + pn.ry * 0.2 - h]); }
    const T = CK.catmull(top, 4), body = T.concat([[pn.c[0] + pn.rx * 0.8, pn.c[1] + pn.ry * 0.5], [pn.c[0] - pn.rx * 0.8, pn.c[1] + pn.ry * 0.5]]);
    C2.raw(`<path d="${V.D(body, true)}" fill="${m}" stroke="${V.BRONZE.ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="${V.D(T.slice(Math.round(T.length * 0.5)).concat([[pn.c[0] + pn.rx * 0.8, pn.c[1] + pn.ry * 0.5], [pn.c[0], pn.c[1] + pn.ry * 0.5]]), true)}" fill="${d}" opacity="0.55"/><path d="${V.D(T.slice(2, Math.round(T.length * 0.55)).map(q => [q[0] + 2, q[1] + 3]))}" stroke="${l}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.8"/>`);
    for (let k = 0; k < 7; k++) { const x = pn.c[0] + (r() - 0.5) * pn.rx * 1.1, y = pn.c[1] - r() * 18; C2.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r() * 1.4)}" fill="${l}" opacity="0.8"/>`); } };
  const B = V.balance(C, ring, Object.assign({ fill: heap }, bal));
  V.draw(C, pose, o, { only: ['hand_f'] });
  V.draw(C, pose, o, { only: ['hand_n'] });
  if (DBG) for (const q of [ring, under, R.Hd('n', [0.36, 0])]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
