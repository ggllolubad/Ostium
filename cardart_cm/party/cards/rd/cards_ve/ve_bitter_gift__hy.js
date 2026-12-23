'use strict';
// Bitter Cup. At a table under an old yew he has put a pewter cup into the foe's own hand, and it has drunk: black-green runs from under its hood, the cup tips in its fist and spills, its other hand is at its throat.
// Anchor: the tipped cup between them. Layers: downs, lane, yew -> foe -> him -> table, flagon, its axe -> hands, cup.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK, smooth } = K;
module.exports = () => { const C = hy.card('ve_bitter_gift', { land: [430, 260] }); V.yewWayside(C, {}); const lit = '#f0e8b8';
  const F = V.foe(C, [250, 690], 610, 1, { bend: [-20, -10, 0, 12, 26], L: [560, 120], lit, eyes: 'wide', seed: 5, head: 8, far: null });
  const R = M.monk(C, { torso: 2, head: 4 }, { at: [842, 470], scale: 1.06, mirror: true, lit: { dx: 7, rim: '#fff4cc' } }, { n: { to: [951, 420], grip: -90, bend: 1, roll: 0.4, drop: 30 }, f: { to: [660, 336], flat: true, cup: 0.25, point: 184, bend: 1 } });
  PV.halo(C, [850, 260], 300, 0.35, '#fff4cc'); V.bright(C, 1.1, () => R.draw());
  // the table: planks, worn edge, trestle
  { const y0 = 486, y1 = 536; V.shade(C, 540, 560, 560, 24, 0.6); V.P(C, `M40,${y0}H1040L1110,${y1}H-30Z`, V.grad(C, [[0, '#8a6a4a'], [1, '#c09a6c']], { y1: y0, y2: y1 }), `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`); for (const t of [0.33, 0.66]) C.raw(`<path d="M${40 - 70 * t},${y0 + 50 * t}H${1040 + 70 * t}" stroke="#3a2616" stroke-width="3.4"/>`); for (let i = 0; i < 26; i++) C.raw(`<path d="M${20 + (i * 211) % 1010},${y0 + 7 + (i * 17) % 40}q40,-3 ${50 + (i * 13) % 50},1" stroke="${i % 2 ? '#5a3e24' : '#e8c890'}" stroke-width="2" fill="none" opacity="0.6"/>`); V.P(C, `M-30,${y1}H1110V${y1 + 26}H-30Z`, V.grad(C, [[0, '#7a5636'], [1, '#4a3220']], { y1, y2: y1 + 26 }), `stroke="${INK}" stroke-width="6"`); C.raw(`<path d="M-28,${y1 + 3}H1108" stroke="#f4d8a0" stroke-width="3.4" opacity="0.8"/>`); for (const x of [110, 940]) V.P(C, `M${x},${y1 + 26}h44l10,80h-64Z`, '#4a3220', `stroke="${INK}" stroke-width="6"`); }
  // its axe laid down on the table, the flagon he poured from
  V.shade(C, 230, 522, 190, 10, 0.55); W.battleAxe(C, [70, 512], [352, 506], { sd: 1, W: 58 });
  // far arm of the foe: hand at its throat; near arm: the cup in its fist, tipping
  const face = F.at ? null : null; void face;
  
  { const c = [500, 322], a = 58; const ww = V.wrapWrist(c, a, 34, 1.05), el = [398, 268]; F.arm(F.sh(1), el, M.lerp(ww, el, 0.36), null); C.raw(`<path d="M${M.lerp(ww, el, 0.5).map(f)}L${ww.map(f)}" stroke="${F.rim}" stroke-width="35"/><path d="M${M.lerp(ww, el, 0.6).map(f)}L${M.lerp(ww, c, 0.3).map(f)}" stroke="${F.col}" stroke-width="30"/>`);
    const u = [Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)], lip = [c[0] + u[0] * 58 + 26, c[1] + u[1] * 58 + 26];
    const Qc = (x, y) => { const t = a * Math.PI / 180; return [c[0] + (x * Math.cos(t) - y * Math.sin(t)) * 1.12, c[1] + (x * Math.sin(t) + y * Math.cos(t)) * 1.12]; };
    void lip; const lo = Qc(35, -50), s = [lo[0] + 10, 516]; V.P(C, smooth([[s[0] - 62, s[1] + 2], [s[0] - 30, s[1] - 9], [s[0] + 18, s[1] - 10], [s[0] + 70, s[1] - 2], [s[0] + 44, s[1] + 9], [s[0] - 20, s[1] + 11]], true, 0.8), '#2c4a18', 'stroke="#0c1608" stroke-width="4"'); C.raw(`<path d="M${s[0] - 34},${s[1] - 2}q30,-6 66,-1" stroke="#c8f070" stroke-width="3" fill="none" stroke-linecap="round"/>`); for (const [x, y, z] of [[-26, -26, 5], [30, -32, 6], [44, -14, 4], [-44, -12, 3.6]]) C.raw(`<circle cx="${s[0] + x}" cy="${s[1] + y}" r="${z}" fill="#33561c" stroke="#0c1608" stroke-width="2.6"/>`);
    V.beaker(C, c, a, 1.12, { left: '#3c6420' }); V.spillFrom(C, Qc(4, -47), lo, 510); V.wrapHand(C, F, c, a, 34, 1.05); }
  // out of the hood
  V.oozing(C, [[288, 186], [318, 190], [346, 182], [349, 204], [336, 218], [318, 216], [304, 224], [288, 212]], [[298, 210, 74, 8], [318, 206, 168, 10], [338, 204, 42, 7]], { seed: 6 });
  F.arm(F.sh(-1), [160, 412], [234, 300], 'open');
  V.flagon(C, [872, 510], 1.0, -1); V.bright(C, 1.1, () => R.top('n', ['hand']));
  return C.svg(); };
