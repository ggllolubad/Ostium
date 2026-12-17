'use strict';
// Miasma Jar. Chain: the alchemist has bowled the stoneware jar along the floor and stays down on one knee, his far
// sleeve pressed over his nose and mouth -> the jar lies on its side at the feet of the two foes in front, broken
// open across its shoulder, its neck and handle knocked off beside it -> the miasma pours out of the break as one
// rolling yellow-green body, along the floor and up over both foes (Deal 1 and 2 Toxin to ranks 1 and 2).
// Anchors: the jar's side rests on the floor line beside the front foe's foot (placed from the foe's outline); the
// cloud starts in the jar's open break (a point of the cut-out, mapped to the card); his far fist is solved onto the
// rig's own mouth point; the kneel was searched so the front sole and the rear shin share the floor.
// Layers: rear foe -> front foe -> floor shadow -> the dark inside of the break -> the miasma out of it, over both foes -> the jar's body (its
// broken edge over the root of the cloud) -> its neck piece and sherds -> eyes -> the alchemist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_miasma_jar', { land: [760, 330] });
  P.inkDefs(C);
  const F2 = hy.foe(C, 'stand', { at: [1000, 612], h: 420, back: true });
  const F1 = hy.foe(C, 'recoil', { at: [800, 612], h: 452 }), floorY = 598, bx = Math.min(...F1.outline.map(q => q[0])) - 96;
  // the jar on its side: its base toward him, the break toward the foes
  const id = 'al_miasma_jar', js = 0.2, ip = [640, 800], cp = [bx, floorY], ja = 90, Hat = A.at(ip, cp, ja, js), brk = A.jagLine(C, [-10, 470], [670, 470], 7, 40);
  P.ground(C, bx, 120, floorY + 4, 0.5);
  A.inImg(C, ip, cp, ja, js, C2 => C2.raw(`<ellipse cx="330" cy="462" rx="292" ry="96" fill="#b9a78a" stroke="${INK}" stroke-width="14"/><ellipse cx="330" cy="452" rx="262" ry="78" fill="#120d08"/><path d="M90,440Q330,380 570,440" fill="none" stroke="#3a3020" stroke-width="16" opacity="0.8"/>`));
  // the miasma: one body out of the break, rolling along the floor and up over both foes, thinning as it goes
  const O = Hat([330, 400]), FU = { col: '#a9b04a', shade: '#4a5620', op: 0.74 }, c1 = F1.chest, h2 = F2.head;
  S.smoke(C, [O, [O[0] + 70, O[1] + 10], [F1.outline[0][0] + 40, floorY - 60], [F2.front[0], floorY - 110], [F2.front[0] + 130, floorY - 150]], 84, FU);
  S.smoke(C, [O, [O[0] + 40, O[1] - 70], [c1[0] - 40, c1[1] + 20], [c1[0] + 60, c1[1] - 80], [h2[0] - 10, h2[1] + 40], [h2[0] + 90, h2[1] - 30]], 96, FU);
  S.smoke(C, [O, [O[0] + 14, O[1] - 90], [O[0] + 60, O[1] - 200], [F1.head[0] - 60, F1.head[1] + 10], [F1.head[0] + 30, F1.head[1] - 90]], 70, Object.assign({}, FU, { op: 0.7 }));
  for (const w of [[[O[0] + 30, O[1] - 150], [O[0] + 8, O[1] - 210], [O[0] + 40, O[1] - 262], [O[0] + 24, O[1] - 300]], [[h2[0] + 60, h2[1] - 60], [h2[0] + 96, h2[1] - 110], [h2[0] + 76, h2[1] - 150]]]) C.raw(`<path d="${smooth(w, false, 0.8)}" fill="none" stroke="#d2d88a" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/>`);
  A.shard(C, id, [...brk, [670, 1130], [-20, 1130]], ip, cp, ja, js, { body: '#b9a78a', band: 18 });
  // its neck and handle, knocked off, lying nearer him; two sherds by the break
  A.shard(C, id, [[-20, -20], [670, -20], ...brk.slice().reverse()], [330, 300], [bx - 150, floorY - 30], -158, 0.17, { body: '#b9a78a', band: 18 });
  P.ground(C, bx - 150, 70, floorY + 4, 0.4);
  for (const [dx, dy, a, k, v] of [[112, -6, 30, 0.9, 0], [-78, -4, -50, 0.7, 1]]) A.sherd(C, [bx + dx, floorY + dy], a, k, { v, glaze: '#a39680', clay: '#d8c8a8', band: '#6a5a44' });
  A.foeEyes(C, F1); A.foeEyes(C, F2);
  // the alchemist: down on one knee from the bowl, the far sleeve over his nose and mouth, the bowling hand still low
  const scale = 0.95, at = [252, floorY - 168 * scale], base = { torso: 2, head: 4, thigh_f: -90, shin_f: 80, thigh_n: 0, shin_n: 85, upperarm_n: -8, forearm_n: -14 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), m = R0.mouth();
  const best = A.reach(C, base, 'f', [m[0] + 15, m[1] + 8], Object.assign({ bend: [-159, 0] }, o), { ua: [-60, 150, 3], fa: [-175, 40, 3] });
  const R = A.hero(C, best.pose, o);
  require('fs').appendFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/alw/dbg.txt', `miasma reach ${best.d.toFixed(1)} shinF ${R.bbox('shin_f').map(Math.round)} shinN ${R.bbox('shin_n').map(Math.round)}\n`);
  P.ground(C, at[0] + 30, 190, floorY + 4, 0.45);
  R.put();
  return C.svg();
};
