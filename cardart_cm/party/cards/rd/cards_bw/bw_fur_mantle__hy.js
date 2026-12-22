'use strict';
// Fur Mantle (repair 2026-12-22). A mountain pass in a blizzard: he trudges into the wind, thigh deep, bent low, a great bear pelt over both
// shoulders, clutched shut at the throat -> the wind breaks on it and streams off its back; snow has caught in the hair. No foe.
// Anchor: his shoulders. Layers: pass -> wind behind -> him -> pelt -> fist at the throat -> snow over his legs -> wind over the pelt.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_fur_mantle', { land: [420, 240] }), r = PV.rng11(8);
  W.mountainPass(C, { sky: ['#1a2f4c', '#86a6c4'], snow: ['#e2eef8', '#5a7ca6'], rock: '#22344c' });
  W.windSnow(C, [[[[-60, 120], [200, 130], [420, 90], [640, 40], [900, 60], [1180, 30]], 30, 0.45], [[[600, 330], [800, 350], [960, 330], [1180, 360]], 26, 0.4]], { seed: 6 });
  const R = W.him(C, { torso: 24, head: 10 }, { at: [560, 372], scale: 1.02, mirror: true, feet: { n: [668, 600], f: [452, 596] }, lit: { rim: '#e4eef6' } }, { n: { to: [420, 268], grip: 100, len: 1.3, bend: 1 }, f: { to: [330, 420], len: 1.4, bend: 1, open: true, curl: 0.6, spread: 0.3 } });
  R.draw();
  const sh = R.sh_n, hd = R.J('head');
  const o = [[hd[0] - 48, hd[1] + 34], [hd[0] - 6, hd[1] - 4], [hd[0] + 50, hd[1] - 34], [sh[0] + 66, sh[1] - 66], [sh[0] + 170, sh[1] - 50], [sh[0] + 290, sh[1] - 4], [sh[0] + 384, sh[1] + 16], [sh[0] + 350, sh[1] + 78], [sh[0] + 392, sh[1] + 140], [sh[0] + 300, sh[1] + 172], [sh[0] + 250, sh[1] + 236], [sh[0] + 160, sh[1] + 214], [sh[0] + 96, sh[1] + 238], [sh[0] + 40, sh[1] + 186], [sh[0] - 6, sh[1] + 150], [sh[0] - 50, sh[1] + 84], [hd[0] - 40, hd[1] + 74]];
  const PW = { col: '#4a3628', dark: '#140d09', lite: '#b8946a', L: [hd[0] + 40, hd[1] - 60] };
  C.raw('<g filter="url(#fig)">'); W.bearPaw(C, [sh[0] + 256, sh[1] + 262], 38, 1.25, PW); W.bearPaw(C, [sh[0] + 410, sh[1] + 118], 14, 1.15, PW); W.fur(C, o, (x, y) => { const t = Math.max(0, Math.min(1, (x - sh[0] + 60) / 300)); return 62 - 52 * t + 14 * Math.sin(x / 46 + y / 60); }, (x, y) => -(x * 0.9 + y * 0.75), { n: 780, len: 52, w: 15, col: '#4a3628', dark: '#140d09', lite: '#b8946a', L: [hd[0] + 40, hd[1] - 60], R: 480, snow: (x, y) => (y < sh[1] - 20 + (x - sh[0]) * 0.22 ? 0.28 : 0.045) }); C.raw('</g>');
  R.top('n', ['fore', 'hand']);
  // snow over his legs, and the wind: it strikes him, rides up over helm and pelt and tears away behind
  W.driftOver(C, [[-20, 500], [150, 508], [330, 530], [470, 556], [600, 548], [760, 534], [930, 520], [1140, 530]], { holes: [[440, 548, 46], [640, 544, 48]] });
  W.windSnow(C, [[[[-60, 250], [120, 236], [250, 160], [370, 44], [560, 24], [800, 80], [1180, 70]], 34, 0.7], [[[-60, 340], [80, 330], [190, 300], [262, 200], [330, 70], [440, 20]], 22, 0.6], [[[540, 84], [700, 96], [880, 128], [1010, 200], [1180, 190]], 24, 0.7], [[[-60, 470], [120, 452], [280, 470], [420, 500], [640, 490], [900, 470], [1180, 480]], 26, 0.55], [[[760, 420], [880, 380], [1010, 400], [1180, 370]], 22, 0.6]], { seed: 12 });
  for (let i = 0; i < 230; i++) { const x = r() * 1120, y = r() * 612, z = 0.9 + r() * r() * 3.6; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(z * 2.1)}" ry="${f(z * 0.9)}" transform="rotate(${f(-6 + r() * 12)} ${f(x)} ${f(y)})" fill="#fff" opacity="${f(0.35 + r() * 0.5)}"/>`); }
  return C.svg();
};
