'use strict';
// Quench and Temper (WA, 2026-12-23). The row of quench tubs at the open side of the foundry, thunderheads behind. The Bulwark went into the water red-hot -> he heaves himself up out of it, a hand on the rim at each side -> steam stands up round him, water runs down his plates, and they have come up blue and hard.
// Anchor: his breast. Layers: shed -> far tubs -> steam -> tub -> him, blued, cut at the water -> foam, runs -> fingers over the rim.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A = require('../parts_al'), A3 = require('../parts_al3'), { overEdge } = require('../parts_grip'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_foundry_quench', { land: [560, 260], course: 'frost' }), lit = '#d8f4ff';
  G.foundry(C, { v: [620, 300], H: 1.3, L: [-3, 1.6, 2.6], cols: [[-3.6, 5.6], [2.9, 5.6], [4.0, 3.6]], bolt: [[172, -10], [150, 24], [170, 52], [156, 82], [160, 106]], spires: [[160, 110, 44], [330, 50, 32], [800, 80, 46], [1030, 40, 34]], amb: 0.26 });
  G.slackTub(C, [150, 520], 118, 112, { seed: 7 }); G.slackTub(C, [986, 520], 118, 112, { seed: 9 });
  // the pillar of steam: a dim body, a lit one, a bright one low
  G.steamCloud(C, [[[390, 480], [350, 390], [290, 330], [330, 240], [230, 170], [270, 60], [360, -40], [800, -40], [900, 40], [880, 150], [790, 210], [850, 300], [760, 390], [740, 480]]], { seed: 9, thin: 0.42, op: 0.6, tear: 90, deep: 46, blur: 5, body: '#a89c98', shade: '#4c4448', lite: '#e8dcd4' });
  G.steamCloud(C, [[[370, 470], [330, 390], [400, 310], [340, 210], [420, 130], [480, 220], [460, 330], [490, 470]], [[650, 470], [700, 350], [670, 250], [730, 170], [800, 200], [770, 300], [800, 390], [760, 470]], [[420, 110], [470, 20], [600, -30], [740, 10], [790, 90], [700, 130], [620, 60], [520, 80]]], { seed: 14, thin: 0.42, op: 0.92, tear: 70, blur: 2.4 });
  const T = G.slackTub(C, [566, 648], 262, 206, { seed: 4 });
  const h1 = [404, 492], h2 = [800, 436], o = [566, 446], R = W.him(C, { torso: 4, head: -12 }, { at: o, scale: 1.08, feet: { n: [520, 740], f: [640, 740] }, lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: h1, len: 1.55, bend: -1, grip: 100 }, f: { to: h2, len: 1.45, bend: -1, grip: 80 } });
  T.under(() => { C.raw(`<ellipse cx="${o[0]}" cy="${T.wy + 8}" rx="190" ry="40" fill="#ff7a20" opacity="0.75" ${G.blur(C, 14)}/>`); G.blued(C, () => { R.draw(); R.top('f', ['upper', 'fore', 'hand']); G.clip(C, 'M540,40H720V205L690,222L600,226L540,190Z', () => R.only(['head'])); }, { k: 1.05 }); C.raw(`<ellipse cx="${o[0] + 8}" cy="${T.wy + 40}" rx="130" ry="44" fill="#ff6a18" opacity="0.6" ${G.blur(C, 16)}/>`); }, 14);
  // the water still boiling round him, and running off him
  A.foamEdge(C, [[440, T.wy + 18], [490, T.wy + 34], [560, T.wy + 40], [640, T.wy + 36], [704, T.wy + 16]], [3, 9, 11, 9, 3], { seed: 5, sd: -1, spread: 26, n: 70 });
  G.spray(C, [450, T.wy + 10], 14, 150, -160, -100, { seed: 6, z: 4.4, x: 30, col: '#eefaff' }); G.spray(C, [700, T.wy + 10], 14, 150, -80, -20, { seed: 8, z: 4.4, x: 30, col: '#eefaff' });
  G.blued(C, () => { overEdge(C, h1, 92, 1.25, { lit }); overEdge(C, h2, 80, 1.2, { lit }); }, { k: 1.05 });
  return C.svg(); };
