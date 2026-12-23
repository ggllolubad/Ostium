'use strict';
// Feed the Line (bm-g, 2026-12-22). A town wall in the morning. The Pursuivant on the far stretch of the walk has just loosed -> the bolt has split the breastplate of the armoured foe in front of us and stands in the crack -> the bill's spike goes in at the very same crack, right beside it; the armour gives.
// Anchor: bolt and spike in one crack. Light: morning, upper left. Layers: sky, wall -> pursuivant, crossbow -> foe, plate -> crack, blood -> bolt -> bill -> his arms.
const K = require('../r2kit'), BM = require('../parts_bm'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), W3 = require('../parts_bw'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy } = K;
module.exports = () => { const C = hy.card('bm_feed_the_line', { land: [640, 340] }), lit = '#fff0c8', L = [330, 80]; B4.rampart(C, {});
  { const n = [168, 122], fr = [238, 128], R = Z.him(C, { torso: 4, head: 2 }, { at: [160, 210], scale: 0.4 }, { n, f: fr, feet: { n: [134, 288], f: [198, 290] } }, { lit, dx: 4, dy: 3 }); BM.shade(C, 166, 300, 60, 0.5); R.put(); const X = PV.xbow(C, [142, 112], [292, 132], { k: 0.46, cant: 0.26, loosed: true, side: 1 }); void X; R.up ? R.up(['hand_n', 'hand_f']) : R.over(['hand_n', 'hand_f']); }
  const p = [664, 352], M = Y.foe(C, [[716, 1000], [712, 800], [702, 620], [686, 420], [664, 234]], 1.3, -1, { L, lit, glow: 0.12, rimW: 5.4, eyes: 'wide', seed: 5, head: -4, shadow: false });
  { const h = [966, 310]; PV.sleeve(C, [580, 350], [476, 470], [540, 660], 1.4, { col: '#0c0807', rim: '#d8c49c', op: 0.9, hand: null, drop: 0, lw: 4 }); M.arm([800, 350], [930, 456], h, null); W.battleAxe(C, [948, 420], [1000, 52], { sd: 1, W: 104 }); M.grip(h, -82, 1); }
  C.raw(`<path d="M548,420C540,300 552,226 590,208C640,196 740,196 790,208C828,226 842,300 832,420Z" fill="#0c0807" stroke="#e8d8b4" stroke-width="5"/>`);
  W3.breastFront(C, [690, 428], 1.3, { heat: [[0, '#b4bac0'], [0.5, '#838a92'], [1, '#4c5158']] }); B4.crackAt(C, p, -14, 78, 13, { seed: 6 });
  for (const x of [576, 804]) { const s = x < 690 ? 1 : -1; require('../parts_x1').body(C, K.smooth([[x - 20, 250], [x - 19 + s * 3, 218], [x - 14 + s * 9, 200], [x + 12 + s * 9, 197], [x + 19 + s * 3, 216], [x + 20, 250]], true, 0.5), { col: '#5a3c26', dark: '#1a0e08', lite: '#e8c08c', w: 5, r: 7 }); }
  BM.bleedDown(C, [[612, 380], [636, 380], [664, 374]], [[-6, 128, 12], [14, 70, 8]]);
  B4.stuckBolt(C, [684, 346], 28, 226, { w: 15, wood: null });
  const b = BM.bill(C, [-360, 700], [660, 362], { side: 1, k: 1.62, hk: 1.12 }); b.upTo(190); BM.wound(C, b.at(190, 0), b.u, 1.3, { runs: [[6, 60, 9]] }); BM.flecks(C, b.at(186, 0), -150, 120, 8, { spread: 100 }); BM.shards(C, [[590, 268, 12, 20], [748, 262, 10, 80], [560, 316, 8, 140]], 'iron');
  BM.freeArm(C, [-140, 420], [-40, 580], b.haft(0.52), b.a, 1.9, { far: true, lit, dx: 5 }); BM.freeArm(C, [-60, 380], [60, 470], b.haft(0.72), b.a, 1.9, { lit, dx: 5 }); return C.svg(); };
