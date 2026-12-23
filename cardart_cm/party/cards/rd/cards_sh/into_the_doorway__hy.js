'use strict';
// Into the Doorway (SB, 2026-12-23). The low wide door of a water mill. The Bulwark has stepped into it, square to us: one gauntlet clamped on the left-hand post, his own door set against the right-hand one, so that he fills it from post to post -> the foes' axes have gone into his planks and not past him: two stand there, a third is still in its owner's fists -> behind his legs, inside, the Alchemist gets up from one knee.
// Medium, from in front. Anchor: the opening. Layers: wall, wheel -> room -> Alchemist -> frame -> Bulwark's legs, arms, body -> door -> axes -> foes at both sides.
const K = require('../r2kit'), Z5 = require('../parts_bw5'), B2 = require('../parts_bm2'), Q4 = require('../parts_fix4'), F3 = require('../parts_fix3'), { overEdge } = require('../parts_grip'), Z = require('../parts_al6'), E8 = require('../parts_el8'), PV = require('../parts_pv'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('into_the_doorway', { land: [760, 320] }), c = H.millFront(C), lit = '#fff0d0', bx = 652, ny = 318, k = 0.62;
  c.inside(() => { H.rect(C, 372, 142, 480, 430, '#0c0806', 'opacity="0.3"'); H.glow(C, 0.12, () => H.dimmed(C, 1.2, () => Z.al(C, { torso: 40, head: -26, thigh_n: 8, shin_n: 84, thigh_f: -84, shin_f: 86 }, { at: [506, 498], scale: 0.62, mirror: true, hide: ['flask', 'apron'], ground: false, lit: { dx: 5, dy: 3, rim: '#ffd090' } }, { n: { to: [424, 522], hand: 'fist' }, f: { to: [390, 456], hand: 'fist', grip: -90 } }).put())); });
  c.posts(); c.sill();
  // him
  H.shade(C, bx, 574, 190, 12, 0.7);
  H.glow(C, 0.1, () => B2.rigged(C, () => { Q4.legFront(C, [bx - 64, 462], [bx - 84, 548], 1.16, -1); Q4.legFront(C, [bx + 74, 462], [bx + 92, 548], 1.16, 1); F3.bentArm(C, [bx - 92, ny + 34], [bx - 188, ny - 14], [386, ny - 66], [27, 24, 20]); F3.bentArm(C, [bx + 92, ny + 34], [bx + 170, ny + 40], [bx + 130, ny - 30], [27, 24, 20]); Z5.frontBulwark(C, [bx, ny], k, { rest: true }); }, { lit: '#fff4d8' }));
  overEdge(C, [368, ny - 72], 196, 1.1);
  const q = [[694, 254], [892, 246], [900, 584], [698, 590]]; Z5.hisDoor(C, q, { edge: 'l', th: [-17, 3], kn: 'r', seed: 4, lx: -1 }); overEdge(C, [752, 252], 90, 1.1);
  H.axeIn(C, [752, 346], 132, 140, 74, 1, { seed: 3 }); H.axeIn(C, [772, 516], 40, 120, 72, -1, { seed: 6 });
  // the two who struck: one still has his axe by the haft, one is winding up at the other side
  const R = E8.foe8(C, null, [], { p: [1040, 594], k: 0.82, face: -1, bend: [16, 10, 4, -8, -18], head: 4, lit, eyes: 'wide', seed: 5, L: [500, 100], shadow: true });
  const e = H.axeIn(C, [846, 424], 4, 206, 78, -1, { seed: 9 }), g1 = [e[0] - 94, e[1] - 6], g2 = [e[0] - 144, e[1] - 9], u = [Math.cos(4 / 57.3), Math.sin(4 / 57.3)], inv = p => [(p[0] - 1040) / 0.82, (p[1] - 594) / 0.82];
  R.arm([14, -246], [4, -186], inv([g1[0] + 12, g1[1] + 14]), null); PV.gripFist(C, g1, u, 0.82, { col: '#100b09', rim: lit, op: 0.9 }); R.arm([-26, -244], [-62, -180], inv([g2[0] + 14, g2[1] + 12]), null); PV.gripFist(C, g2, u, 0.82, { col: '#100b09', rim: lit, op: 0.9 });
  E8.foe8(C, null, [], { p: [176, 596], k: 0.84, face: 1, bend: [-20, -12, 0, 16, 28], head: 8, lit, eyes: 'wide', seed: 8, L: [500, 100], shadow: true, near: { sh: [6, -250], el: [62, -190], wr: [116, -236], hand: 'fist' }, back: { arm: [[-4, -250], [-92, -280], [-104, -368]], axe: [-84, 92, 62, 1] } });
  return C.svg(); };
