'use strict';
// Silent Bells (WB, 2026-12-22). The bell chamber of the sunken cathedral, the sea at its sills. The Bulwark leans back against the great green bell, both hands spread on it -> it hangs still, a gull asleep on its frame -> the Duelist and the Billman sit down for the first time.
// Layers: chamber, frame -> bell -> him -> beam, the two seated. Anchor: his hands and back on the bell.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), W = require('../parts_bw'), X = require('../parts_x1'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_drowned_bells_silent', { land: [760, 330] }), rim = '#d4f8e0';
  const c = H.seaBelfry(C, {}), bx = 822, top = 176, L = 336, W0 = 186;
  H.oak(C, [-10, 34], [470, 34], 36, { seed: 12 }); for (const [x, w, l] of [[84, 50, 92], [398, 42, 78]]) { const q = X.greatBell(C, [x, 66], l, w, 0, { e: 0.14, col: '#35705c', dark: '#071512', lite: '#a8dcc0', seed: x }); q.clap([x, 66 + l + 5], 7, 0.1); q.rim(); }
  H.oak(C, [1010, -20], [1010, 640], 46, { seed: 4 }); H.oak(C, [560, -20], [560, 470], 40, { seed: 7 }); H.oak(C, [440, 92], [1140, 92], 64, { seed: 5 }); H.gull(C, [706, 61], 1.1);
  const b = X.greatBell(C, [bx, top], L, W0, 0, { e: 0.13, col: '#3f8068', dark: '#071512', lite: '#c8f4d4', lx: -1, seed: 6 }); b.clap([bx, top + L + 16], 24, 0.1); b.rim();
H.barnacles(C, [[bx - 176, top + L + 6], [bx - 150, top + L + 13], [bx - 118, top + L + 20]], 19, { seed: 4, n: 9, spread: 0.8 }); H.barnacles(C, [[bx + 84, top + L + 21], [bx + 112, top + L + 18]], 15, { seed: 7, n: 5, spread: 0.9 });
  const R = W.him(C, { torso: -13, head: 10 }, { at: [628, 394], scale: 0.62, mirror: true, feet: { n: [584, 562], f: [520, 556] }, lit: { dx: 5, dy: 4, rim } }, { n: { to: [752, 398], open: true, spread: 1, len: 1.4, bend: 1 }, f: { to: [744, 232], open: true, spread: 1, len: 1.5, bend: -1 } });
  for (const [x, y] of [[758, 410], [752, 236]]) G.shade(C, x, y, 34, 30, 0.6);
  R.shadow(584); R.draw(); H.line(C, [[bx - 109, 338], [bx - 112, 352], [bx - 126, 404], [bx - 138, 436]], 6, '#0a0706');
  const seat = () => H.oak(C, [24, 508], [474, 508], 58, { seed: 9 }); G.shade(C, 250, 560, 230, 14, 0.7); for (const x of [70, 424]) H.oak(C, [x, 530], [x, 572], 40, { seed: x }); seat();
  const D = BM.duel(C, { torso: 4, head: 6, cape: -4 }, { at: [116, 462], scale: 0.62 }, { n: [200, 440], f: [226, 446], feet: { n: [170, 566], f: [214, 560] } }, { lit: rim, dx: 5 }); D.put();
  const M = BM.man(C, { at: [414, 462], scale: 0.66, mirror: true, pose: { torso: -6, head: 0 }, feet: { n: [366, 566], f: [326, 560] }, free: { n: [348, 440], f: [338, 450] }, noBill: true, lit: rim, dx: -5 }); M.put(); C.def('<linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="384" y1="0" x2="426" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="sm" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect x="380" y="484" width="120" height="80" fill="url(#sg)"/></mask>'); C.raw('<g mask="url(#sm)">'); seat(); C.raw('</g>');
  return C.svg(); };
