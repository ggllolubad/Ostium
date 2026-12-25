// World XI, the Aurora Moth, redrawn (2026-12-23). "Drawn to the frozen stars. Its wings carry the northern lights." A great white
// moth climbing, side on and a little toward us: near wings thrown up and back, the far pair behind them in shade, all of them thin
// as paper; veins from one root; the sky it came for lies in the scales as one drifting curtain, green into violet, never a stripe
// and never an eye. Snow-owl ruff, comb antennae, hooked legs. One hindwing torn and scorched where the lightning crossed it.
// Bones as before: body > head, abdomen, legs, wing_fn, wing_hn, wing_ff, wing_hf.
'use strict';
const Q = require('./kit_spire2');
const { E, INK, Z, make, dense, clipDraw, edges, lock } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;

function auroraMoth() {
  const K = make(1109, 820, [300, 420], 1, 1), { f, solid, hoar, ice, burn } = K;
  const WT = ['#fbfaf4', '#dfe2e2', '#b4bcc6', '#7b8698', '#454e62'];
  f.joint('body', [300, 427]).joint('head', [342, 414], 'body').joint('abdomen', [272, 446], 'body').joint('legs', [316, 452], 'body').joint('wing_fn', [306, 412], 'body').joint('wing_hn', [288, 432], 'body').joint('wing_ff', [318, 404], 'body').joint('wing_hf', [300, 436], 'body');
  // a wing: outline from root round; ends: where the veins run to; band(t): how far out the light lies; dk: shade
  const wing = (o, R, ends, dk, m0, m1) => { const D = dense(o, 7), t = WT.map(c => mix(c, '#5a6684', dk)), d = f.part(o, { fill: t[1], shadow: t[2], light: t[0], shade: 0.1, inkW: 0, hatch: false, cast: false, gritOp: 0.12 }), b = E.bbox(o), pd = q => 'M' + q.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join('L') + 'Z';
    const inn = (k, amp, ph) => ends.map((e, i) => lerp(R, e, k + amp * Math.sin(i * 1.9 + ph)));   // a line across the veins, k of the way out
    clipDraw(f, d, () => {
      f.flat([R, ...inn(0.34, 0.03, 0)], t[2], { op: 0.55 }); f.flat([R, ...inn(0.2, 0.02, 1)], t[3], { op: 0.45 });
      // the light: a curtain hung between two wandering lines, its rays running with the scales
      const N = 150, L = [[], [], [], []]; for (let i = 0; i < N; i++) { const u = (i + f.r()) / N * (ends.length - 1), a = Math.floor(u), k = u - a, e = lerp(ends[a], ends[Math.min(ends.length - 1, a + 1)], k), h = 0.6 + 0.07 * Math.sin(u * 1.7 + 0.6) + 0.03 * Math.sin(u * 5), l0 = h - 0.1 - f.r() * 0.13, l1 = h + 0.09 + f.r() * 0.17, p = lerp(R, e, l0), q = lerp(R, e, l1), n = mul(norm(rot(sub(q, p), 1.57)), 2.4 + f.r() * 3), z = [add(p, mul(n, 0.3)), add(lerp(p, q, 0.4), n), q, add(lerp(p, q, 0.4), mul(n, -1))]; L[u / (ends.length - 1) < 0.55 ? (f.r() < 0.75 ? 0 : 1) : f.r() < 0.6 ? 2 : f.r() < 0.5 ? 0 : 3].push(pd(z)); }
      L.forEach((q, i) => q.length && f.raw(`<path d="${q.join('')}" fill="${['#69c9a4', '#c8f3dc', '#8f93d8', '#5fb7c4'][i]}" opacity="${[0.62, 0.8, 0.55, 0.55][i] * (1 - dk * 0.5)}"/>`));
      // scales: a dust of fine strokes from root to edge, darker where the wing dips between the veins
      const s0 = [], s1 = []; for (let i = 0; i < 900; i++) { const u = f.r() * (ends.length - 1), a = Math.floor(u), k = u - a, e = lerp(ends[a], ends[Math.min(ends.length - 1, a + 1)], k), h = Math.sqrt(f.r()), p = lerp(R, e, h), v = norm(sub(e, R)), n = [-v[1], v[0]], l = 4 + f.r() * 7; (Math.abs(k - 0.5) < 0.3 && f.r() < 0.7 ? s1 : s0).push(pd([p, add(add(p, mul(v, l * 0.5)), mul(n, 0.9)), add(p, mul(v, l)), add(add(p, mul(v, l * 0.5)), mul(n, -0.7))])); } f.raw(`<path d="${s0.join('')}" fill="#ffffff" opacity="0.7"/><path d="${s1.join('')}" fill="${t[3]}" opacity="0.6"/>`);
      // two wavy lines, grey; a row of dashes at the edge; dark fringe between the vein ends
      for (const [k, w, op] of [[0.4, 2, 0.6], [0.44, 1, 0.5], [0.86, 1.6, 0.5]]) { const q = Q.spline(ends.flatMap((e, i) => (i < ends.length - 1 ? [lerp(R, e, k + 0.02), lerp(R, lerp(e, ends[i + 1], 0.5), k - 0.022)] : [lerp(R, e, k)])), 4); f.line(q, w, t[4], { op }); }
      for (let i = 0; i < ends.length - 1; i++) { const m = lerp(ends[i], ends[i + 1], 0.5), v = norm(sub(m, R)), n = [-v[1], v[0]]; f.flat([add(m, mul(n, 6)), add(add(m, mul(v, -11)), mul(n, 2)), add(m, mul(n, -6)), add(m, mul(v, 8))], t[3], { op: 0.75 }); }
      ends.forEach((e, i) => { const c = lerp(lerp(R, e, 0.5), ends[Math.max(0, i - 1)], 0.05); f.stroke([R, c, e].reverse(), 2.1, t[4], { op: 0.8 }); f.line([R, c, e].map(p => add(p, [1.4, 1])), 0.8, '#ffffff', { op: 0.6 }); }); if (m0) m0(); });
    f.line([...D, D[0]], 1.5, INK, { op: 0.95 }); f.stroke(o.slice(0, m1 || 3), 3.4, INK); f.stroke(o.slice(0, m1 || 3).map(p => add(p, [-1.5, 2.5])), 3, '#ffffff', { op: 0.9 });
    for (let i = 0; i < 60; i++) { const u = f.r() * (ends.length - 1), a = Math.floor(u), e = lerp(ends[a], ends[Math.min(ends.length - 1, a + 1)], u - a), v = norm(add(norm(sub(e, R)), [0, 0.3])); f.stroke([add(e, mul(v, -3)), add(e, mul(v, 4 + f.r() * 5))], 1.5, f.r() < 0.6 ? '#ffffff' : t[3], { op: 0.9 }); } };

  // ---- the far pair: seen past the body, narrower, in shade
  f.bone('wing_hf'); wing([[300, 436], [340, 500], [372, 570], [376, 622], [350, 652], [318, 640], [298, 590], [286, 510]], [300, 436], [[376, 590], [374, 626], [350, 650], [322, 640], [302, 600]], 0.5);
  f.bone('wing_ff'); wing([[318, 404], [372, 290], [440, 180], [492, 104], [486, 160], [464, 230], [440, 300], [404, 360], [344, 404]], [320, 404], [[490, 108], [482, 172], [462, 236], [438, 300], [402, 360]], 0.45);

  // ---- the near hindwing, short-tailed, torn through
  f.bone('wing_hn');
  { const o = [[288, 430], [220, 426], [130, 432], [66, 460], [36, 508], [44, 560], [72, 596], [60, 640], [72, 690], [96, 716, 1], [108, 676], [116, 630], [160, 606], [214, 566, 1], [196, 548], [226, 552, 1], [250, 508], [280, 470]], R = [288, 434]; wing(o, R, [[70, 460], [40, 520], [62, 590], [92, 700], [158, 606], [222, 552], [262, 490]], 0.06, () => { f.flat(Z([[214, 580], [196, 548], [170, 532], [186, 566], [160, 590]]), '#2a2422', { op: 0.75 }); burn([204, 552], 3.5, 96, 5, 3); burn([210, 540], 4.6, 60, 4, 2); }, 4); for (const p of [[176, 520], [190, 536]]) f.flat(Q.lumpy(f, ell(p, 6, 4, 0.5, 7), 3), '#1b1818', { op: 0.85 }); ice([[70, 690], [94, 712]], 2, 12, 26); ice([[120, 628], [160, 606], [206, 572]], 4, 12, 34); }
  // ---- the near forewing
  f.bone('wing_fn');
  wing([[308, 406], [286, 300], [250, 196], [206, 110], [162, 48, 1], [126, 96], [98, 160], [82, 232], [84, 304], [112, 366], [170, 402], [240, 420], [296, 426]], [304, 414], [[166, 54], [124, 104], [98, 164], [84, 234], [86, 304], [116, 368], [176, 404], [240, 420]], 0, null, 5);
  hoar([[304, 380], [282, 296], [248, 196], [206, 112], [166, 54]], 11, [-0.7, 0.5]); ice([[96, 330], [130, 380], [190, 408]], 5, 14, 40);

  // ---- the abdomen: banded, furred, tapering; then legs, ruff, head
  f.bone('abdomen');
  { const c = [[292, 436], [258, 468], [226, 506], [200, 546]], o = [[300, 412], [266, 430], [232, 466], [204, 506], [190, 548], [198, 562], [214, 556], [244, 530], [276, 498], [304, 466]]; Q.furMass(f, o, { pal: ['#fdfcf6', '#e3dfd2', '#b8b2a8', '#7c7780', '#474554'], flow: () => norm([-0.65, 0.75]), lie: [0.65, -0.75], edge: 9, edgeGap: 9, len: 16, w: 6, gap: 8.4, cap: 60, look: { inkW: 1.4, inkHeavy: 3 }, under: () => { for (let i = 0; i < 5; i++) { const p = lerp(c[Math.min(2, Math.floor(i * 0.7))], c[Math.min(3, Math.floor(i * 0.7) + 1)], (i * 0.7) % 1), n = [0.75, 0.65]; f.stroke([add(p, mul(n, -40)), add(p, [-3, 5]), add(p, mul(n, 40))], 7, '#6d6a78', { op: 0.75 }); } } }); hoar([[280, 424], [236, 464], [206, 506]], 8, [0.2, 1]); ice([[206, 560], [244, 530], [280, 496]], 4, 10, 28); }
  f.bone('legs'); for (const [q, dk] of [[[[330, 450], [366, 470], [372, 504], [360, 522]], 0.3], [[[318, 456], [344, 492], [338, 526], [322, 540]], 0], [[[304, 462], [312, 504], [296, 536], [280, 546]], 0]]) { f.line(q, 8, INK); f.line(q, 5, mix('#cfcac0', '#3b4054', dk)); f.stroke([q[0], q[1]], 9, mix('#e6e2d8', '#3b4054', dk)); for (let i = 0; i < 9; i++) { const a = i < 5 ? lerp(q[0], q[1], i / 5) : lerp(q[1], q[2], (i - 5) / 4); f.line([a, add(a, [-5, 5])], 1.4, i % 2 ? '#ffffff' : '#6d6a78'); } const e = q[3]; f.line([e, add(e, [-6, 5]), add(e, [-6, 11])], 1.8, INK); f.line([e, add(e, [2, 7]), add(e, [-1, 12])], 1.6, INK); }
  f.bone('body');
  { const o = [[262, 420], [272, 386], [302, 366], [338, 370], [362, 396], [364, 430], [346, 460], [312, 474], [280, 462], [262, 442]], flow = p => norm([-(p[0] - 372) * -0.012 - 1, (p[1] - 414) * 0.012 + 0.25]); Q.furMass(f, o, { pal: ['#ffffff', '#e6e7e6', '#b3bac4', '#737c8e', '#424a5e'], flow, lie: [1, -0.1], edge: 20, edgeGap: 10, len: 27, w: 9, gap: 9.5, cap: 90, look: { inkW: 1.5, inkHeavy: 3.2 } }); for (let i = 0; i < 12; i++) { const p = [280 + f.r() * 70, 384 + f.r() * 76]; f.flat(ell(p, 2.4, 2.4, 0, 7), '#dcebf2'); f.line(ell(p, 2.4, 2.4, 0, 7), 0.8, '#5d7488'); } }
  f.bone('head');
  { const o = [[336, 396], [352, 384], [372, 386], [386, 400], [388, 416], [376, 430], [356, 434], [338, 424]];
    // the comb antennae, far then near
    for (const [q, k] of [[[[372, 390], [400, 356], [432, 334], [472, 326]], 0.35], [[[364, 388], [376, 344], [404, 304], [446, 280]], 0]]) { const C = Q.spline(q, 3), S = Q.arcLen(C), L = S[S.length - 1]; for (let u = 10; u < L; u += 4) { const a = Q.at(C, S, u), l = 19 * Math.sin(Math.PI * Math.min(1, u / L * 0.92 + 0.06)); for (const s of [-1, 1]) f.stroke([a.p, add(add(a.p, mul(a.n, s * l * 0.6)), mul(a.d, 3)), add(add(a.p, mul(a.n, s * l)), mul(a.d, 9))], 1.7, mix(s > 0 ? '#cfc6b0' : '#8c8478', '#3b4054', k)); } f.line(q, 3.6, INK); f.line(q, 1.9, mix('#f1ead6', '#3b4054', k)); }
    Q.furMass(f, o, { pal: ['#fdfdfa', '#dcdedd', '#a9b0ba', '#6c7486', '#3e465a'], flow: p => norm([-1, (p[1] - 408) * 0.03]), lie: [1, 0], edge: 6, edgeGap: 7, len: 11, w: 5, gap: 6, cap: 40, look: { inkW: 1.3, inkHeavy: 2.6 } });
    { // a moth's eye: a dome of facets, plum dark, the aurora lying in it as a band, a rim of scales pressed round; no pupil
      const c = [372, 408], o2 = ell(c, 9.6, 10.6, 0.1, 16); f.part(o2, { fill: '#3c3450', shadow: '#0d0a16', light: '#7d78a0', shade: 0.42, maxShade: 6, inkW: 1.3, inkHeavy: 2.4, hatch: false, cast: false }); clipDraw(f, o2, () => { f.flat([[362, 407], [368, 401], [377, 399], [383, 403], [379, 406], [371, 407], [365, 411]], '#4f9c86', { op: 0.75 }); f.flat([[368, 403], [374, 400.6], [379, 402], [374, 404.4]], '#a8efd4', { op: 0.8 }); for (let r = -5; r <= 5; r++) for (let i = -5; i <= 5; i++) { const p = add(c, [i * 2.5 + (r % 2) * 1.25, r * 2.2]); f.line([add(p, [-1.2, 0.5]), add(p, [0, 1.3]), add(p, [1.2, 0.5])], 0.6, '#0d0a16', { op: 0.7 }); } f.flat(ell([376.4, 403], 1.5, 1.1, 0.4, 7), '#ffffff', { op: 0.95 }); }); f.stroke([[363.6, 413], [368, 418], [375, 419], [381, 414]], 2, '#8f97a6', { op: 0.9 }); } for (let i = 0; i < 7; i++) lock(f, [360 + i * 3, 398 - Math.abs(i - 3)], norm([0.3 + i * 0.06, 0.5]), 9, 3.4, 1, i % 2 ? '#ffffff' : '#c7ccd4', 1);   // the brow of down half over it
    f.line([[386, 420], [396, 428], [392, 440], [382, 438], [384, 430]], 3, INK); f.line([[386, 420], [396, 428], [392, 440], [382, 438]], 1.4, '#b89a70'); }
  f.bone('root'); f.flat([[150, 790], [300, 784], [430, 790], [300, 797]], '#141a26', { op: 0.3 });
  return f;
}
module.exports = { heroes: [{ key: 'aurora_moth', name: 'Aurora Moth', tier: 'small', w: 600, h: 820, flip: true, build: auroraMoth }] };
