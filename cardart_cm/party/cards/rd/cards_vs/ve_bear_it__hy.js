'use strict';
// Reliquary (Vessel, Hearth). Chain: arrows fly at the Oracle, who stands bowed in front of the Vessel -> she raises a
// tower reliquary high over his head in her near fist, her far hand on his shoulder -> the relic in its crystal gives
// light, and the light falls over him like a bell (Ward) -> the arrows stop in the bell's edge, their heads sunk in
// the light, a flare where each went in; he is untouched (Block).
// Anchor: her near fist (rig hand frame, solved up and forward over his head); the reliquary is set in that fist and
// the bell hangs from its crystal (the crystal's measured centre). The Oracle is placed under the crystal; her far
// hand is solved onto his near shoulder (his torso's measured outline); each arrow's head is put on the bell's
// measured right rim.
// Layers: the bell's light on the ground -> her -> the Oracle (nearer than her) -> her far hand again on his shoulder
// -> the reliquary -> her near fist again over the stem -> the bell (screen light) -> the arrows and their flares.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
module.exports = () => {
  const C = hy.card('ve_bear_it', { land: [330, 110] }); P.inkDefs(C); V.defs(C);
  const hands = { n: V.FIST, f: { view: 'back', sq: 0.84, curls: [0.24, 0.26, 0.3, 0.34], spread: 0.03, thumb: [-0.5, 0.3], cdir: 1 } };
  const o = { at: [236, 352], scale: 0.8, rot: 0, hide: ['nimbus', 'sleeve_n'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 4, head: -4 };
  // her near fist up over where he stands, the stem upright through it (the fist's knuckles square across the stem)
  const bn = V.reachNat(base, o, 'n', [366, 212], 0, { uv: [0.45, 0.04], sh: [-180, 180], el: [-180, 180], maxBend: 50 });
  const R1 = V.probe(bn.pose, o), grip = R1.Hd('n', [0.45, 0.04]);
  const rs = 0.74, cr = V.ostensory(V.blank(), grip, 0, rs).crystal;
  // the Oracle under the crystal, bowed in prayer, facing where the arrows come from
  const oo = { at: [cr[0] + 26, 404], scale: 0.8 }, opose = { torso: 16, head: 26 };
  const O0 = V.heroProbe('oracle', opose, oo), tp = O0.pts('torso'), top = tp.reduce((m, q) => Math.min(m, q[1]), 1e9);
  // his near shoulder: the leftmost drawn point of his torso a little below its top
  const sh = tp.filter(q => Math.abs(q[1] - (top + 34)) < 14).reduce((m, q) => (q[0] < m[0] ? q : m), [1e9, 0]);
  const bf = V.reachNat(bn.pose, o, 'f', [sh[0] + 18, sh[1] + 4], 20, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 50 });
  const pose = bf.pose; pose.sleeve_f = -(pose.torso + pose.upperarm_f + pose.forearm_f);
  // the bell of light: from the crystal to the ground, its rim a measured curve
  const floor = 602, W = 250, bx = t => W * Math.pow(Math.sin(t * Math.PI / 2), 0.55), by = t => cr[1] + (floor - cr[1]) * t;
  const rimR = [], rimL = []; for (let i = 0; i <= 30; i++) { const t = i / 30; rimR.push([cr[0] + bx(t), by(t)]); rimL.push([cr[0] - bx(t), by(t)]); }
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d, grip, cr, sh }));
  C.raw(`<ellipse cx="${f(cr[0])}" cy="${f(floor)}" rx="${f(W + 30)}" ry="24" fill="#fff0c0" opacity="0.4" filter="url(#eyb14)" style="mix-blend-mode:screen"/>`);
  P.ground(C, 560, 560, floor + 4, 0.45);
  const R = V.draw(C, pose, o);
  V.hero(C, 'oracle', opose, oo);
  V.draw(C, pose, o, { only: ['forearm_f', 'hand_f'] });
  V.ostensory(C, grip, 0, rs);
  V.draw(C, pose, o, { only: ['hand_n'] });
  // the bell: the relic's light falling over him, brightest at the crystal, its edge lit
  { const gid = 'bl' + C.id_(), bell = rimL.slice().reverse().concat(rimR.slice(1));
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(cr[1])}" x2="0" y2="${f(floor)}"><stop offset="0" stop-color="#fff6d8" stop-opacity="0.32"/><stop offset="0.3" stop-color="#ffe8b0" stop-opacity="0.17"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0.1"/></linearGradient>`);
    C.raw(`<path d="${V.D(bell, true)}" fill="url(#${gid})" style="mix-blend-mode:screen"/><path d="${V.D(rimL)}M${V.D(rimR).slice(1)}" fill="none" stroke="#fff2c8" stroke-width="7" opacity="0.4" filter="url(#eyb2)"/><path d="${V.D(rimL)}M${V.D(rimR).slice(1)}" fill="none" stroke="#fffaf0" stroke-width="1.8" opacity="0.7"/>`);
    V.light(C, cr, 46, '#fff4c8', 0.7); }
  // the arrows, stopped in the bell's right edge, each where the rim is at its height
  const at = y => rimR.reduce((m, q) => (Math.abs(q[1] - y) < Math.abs(m[1] - y) ? q : m));
  for (const [y, dx, dy] of [[236, -1, 0.12], [330, -1, -0.05], [452, -1, 0.06]]) { const q = at(y), tip = [q[0] - 12, q[1] + dy * -12];
    V.light(C, [q[0], q[1]], 34, '#fff0c0', 1); V.arrowIn(C, tip, [dx, dy], 150); C.raw(`<circle cx="${f(q[0] - 4)}" cy="${f(q[1])}" r="7" fill="#fffaf0" opacity="0.9" filter="url(#eyb2)"/>`); }
  if (DBG) for (const q of [grip, cr, sh]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
