'use strict';
// Midwinter (repaired twice, 2026-12-22). A still picture: a forest clearing deep in snow, blue dusk, a big moon: the Bulwark stands sentry like a statue among drifts, white from
// helm to knee, both fists on the pommel of the mace he has stood head down in the snow, one eye-slit lit -> at uneven depths the foes who came at him stand frozen, dark, weapons still up. Nothing moves. (Redone by helper C.)
// Anchor: him, a little left of the moon, square to us in the light. Layers: forest, moon -> far foes -> him, rimed -> snow on him -> near foes -> drifts over all their feet.
const K = require('../r2kit'), V = require('../parts_lvb'), Y = require('../parts_x2'), B5 = require('../parts_bw5'), Z = require('../parts_bw7'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_winter_without_end', { land: [780, 170] }), L = [780, 150], lit = '#d4e6f6', r = PV.rng11(5);
  W.clearing(C, { moon: [760, 176], mr: 104 });
  const bank = (x0, x1, y, h) => { const m = (x0 + x1) / 2; return [[x0, y + h], [x0 + (m - x0) * 0.5, y + h * 0.3], [m, y], [m + (x1 - m) * 0.5, y + h * 0.26], [x1, y + h]]; };
  const drift = (pts) => { const id = 'dd' + C.id_(), y0 = Math.min(...pts.map(q => q[1])), y1 = Math.max(...pts.map(q => q[1])); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1 + 26}"><stop offset="0" stop-color="#e4f0fa"/><stop offset="0.45" stop-color="#9cbcdc" stop-opacity="1"/><stop offset="1" stop-color="#6c90bc" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${smooth(pts, false, 0.8)}L${pts[pts.length - 1][0] - 20},${y1 + 26}L${pts[0][0] + 20},${y1 + 26}Z" fill="url(#${id})"/><path d="${smooth(pts, false, 0.8)}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7"/>`); };
  // a frozen foe: black, upright, its weapon up; only a thin edge of snow along what faces the sky; eyes nearly out
  const foe = (x, y, k, face, o, arms, dr) => { const M = Y.foe(C, [[x, y], [x, y - 98 * k], [x - 2 * face * k, y - 190 * k], [x + 6 * face * k, y - 268 * k], [x + 14 * face * k, y - 300 * k]], k, face, Object.assign({ L, lit: '#a8c8ea', eyes: 'none', shadow: false, rimW: 3 * Math.max(0.7, k) }, o)), q = (a, b) => [x + a * face * k, y + b * k]; arms(M, q); for (const e of M.eyesAt) C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(6 * k)}" ry="${f(4 * k)}" fill="#8cb4d4" opacity="0.6"/>`); const H = M.H; W.crust(C, [H(-75, -100), H(-66, -152), H(-44, -178), H(-10, -166), H(30, -138), H(58, -106)], 7 * k, { seed: x }); drift(dr); return q; };
  foe(292, 520, 0.44, 1, { seed: 4 }, (M, q) => { M.arm(q(40, -240), q(92, -200), q(134, -236), 'open'); M.sword(q(-20, -244), q(-62, -300), q(-40, -372), -84, 82, 6); }, bank(210, 380, 494, 30));
  foe(1066, 512, 0.4, -1, { seed: 6 }, (M, q) => { require('../parts_fix3').handUp(C, M, q(40, -240), q(100, -196), q(116, -246)); M.axe(q(-20, -244), q(-70, -306), q(-52, -384), -98, 52, 34, 1, 28); }, bank(980, 1150, 488, 30));
  // him: upright, mace grounded, door at his side
  const o = { at: [560, 336], scale: 0.93, feet: { n: [532, 586], f: [640, 580] }, lit: { rim: '#e8f4ff' } }, top = [682, 218], foot = [698, 462], ga = Math.atan2(foot[1] - top[1], foot[0] - top[0]) / Z.D2, at = t => Z.L2(top, foot, t), R = W.him(C, { torso: 0, head: 2 }, o, { n: { to: at(0.07), grip: ga, len: 1.3, bend: 1, maxBend: 100 }, f: { to: at(0.27), grip: ga, len: 1.7, bend: 1, maxBend: 100 } }), dp = [430, 372], all = () => { W.doorAt(C, dp, -3, 0.9, { mirror: true }); V.calm(C, () => R.draw()); };
  // frosted over, and snow only where a thing faces the sky
  const snow = (box, fn, d, sd) => { const i = 'sn' + C.id_(); C.def(`<clipPath id="${i}"><path d="M${box.map(e => e.join(',')).join('L')}Z"/></clipPath>`); C.raw(`<g clip-path="url(#${i})">`); W.settle(C, fn, d, { seed: sd }); C.raw('</g>'); };
  W.whiten(C, all, { k: 0.42 }); snow([[330, 100], [500, 100], [500, 166], [330, 166]], () => W.doorAt(C, dp, -3, 0.9, { mirror: true }), 14, 4); snow([[480, 20], [568, 20], [568, 76], [520, 72], [500, 88], [480, 90]], () => R.only(['bedroll']), 11, 8);
  // the mace, stood on its head in the snow before him and to the side
  const mace = () => { PV.fbar(C, [at(-0.03), at(0.5), at(1)], 19, { pal: { base: '#5c4636', dark: '#140e0b', lite: '#a8947c', edge: '#eef6ff' }, t: 5, grain: 9, seed: 3 }); Z.body(C, smooth([[-15, -8], [-9, -20], [9, -20], [15, -8], [9, 3], [-9, 3]].map(([x, y]) => [at(-0.03)[0] + x, at(-0.03)[1] + y]), true, 0.8), { col: '#8c969e', dark: '#15181c', lite: '#ffffff', w: 4.4, r: 5 }); B5.flangeHead(C, foot, ga, 112, { k: 1, blood: false, lit: '#eef8ff' }); };
  // each glove on its own dark edge, less frosted than the arm, so the fingers read on the haft
  const gid = 'gl' + C.id_(); C.def(`<filter id="${gid}" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="4.5" result="d"/><feFlood flood-color="#0c1118"/><feComposite in2="d" operator="in"/></filter>`); const glove = z => { C.raw(`<g filter="url(#${gid})">`); V.top(C, R, z, ['hand']); C.raw('</g>'); W.whiten(C, () => V.top(C, R, z, ['hand']), { k: 0.22 }); };
  mace(); glove('f'); W.whiten(C, () => V.top(C, R, 'n', ['upper', 'fore']), { k: 0.3 }); glove('n'); snow([[600, 200], [730, 200], [730, 262], [600, 290]], () => R.top('n', ['fore']), 9, 9);
  const J0 = R.h.J.pelvis.pivot, HD = (x, y) => R.P('head', [J0[0] + x, J0[1] + y]); W.whiten(C, () => R.only(['head']), { k: 0.36 });
  snow([[540, 0], [690, 0], [690, 44], [672, 38], [630, 40], [590, 44], [580, 62], [540, 80]], () => R.only(['head']), 16, 5); snow([[490, 90], [604, 90], [596, 132], [560, 124], [526, 132], [508, 146], [490, 150]], () => R.top('n', ['upper']), 16, 12);
  // the lit slit
  const eye = HD(84, -286); PV.halo(C, eye, 74, 0.95, '#ffb040'); C.raw(`<path d="M${HD(66, -288).map(f)}L${HD(104, -289).map(f)}L${HD(105, -279).map(f)}L${HD(67, -279).map(f)}Z" fill="#ffc860"/><ellipse cx="${f(eye[0])}" cy="${f(eye[1] + 1)}" rx="9" ry="4.6" fill="#fff6d8"/>`);
  // icicles, each from an edge that drips: the last plate of the pauldron, the elbow, the belt
  W.crust(C, [[532, 194], [552, 192], [572, 182], [590, 172]], 5, { seed: 3 }); for (const [x, y, l, w] of [[540, 194, 30, 5], [557, 190, 44, 6], [577, 180, 26, 4.6], [594, 304, 28, 5], [646, 320, 26, 4.6]]) W.icicle(C, [x, y], l, w, { seed: x });
  W.driftOver(C, [[-20, 580], [180, 574], [360, 578], [470, 572], [560, 578], [680, 566], [800, 572], [940, 580], [1140, 570]], { lit: '#e4f0fa', shade: '#54789f' });
  // one in the middle distance on the right, one close on the left
  foe(916, 596, 0.7, -1, { seed: 12, head: 6 }, (M, q) => { M.arm(q(40, -240), q(100, -214), q(140, -262), 'open'); M.sword(q(-20, -244), q(-76, -300), q(-58, -386), -96, 118, 8); }, [[800, 600], [860, 576], [920, 568], [980, 576], [1050, 602]]);
  foe(120, 648, 0.94, 1, { seed: 9, head: 4 }, (M, q) => { M.arm(q(40, -240), q(104, -166), q(166, -206), 'open'); M.sword(q(-20, -244), q(-76, -316), q(-52, -404), -80, 150, 9); }, [[-20, 586], [60, 570], [150, 562], [250, 574], [350, 606]]);
  C.raw(`<path d="M-20,598Q280,580 560,596T1140,590V640H-20Z" fill="#5c80ac" opacity="0.8"/>`); PV.snowFall(C, 34, 3);
  return C.svg();
};
