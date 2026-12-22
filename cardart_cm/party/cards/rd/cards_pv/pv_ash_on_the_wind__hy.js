'use strict';
// Ash on the Wind. LANDSCAPE (new, no figure): wide, empty, cold.
// Chain: a burnt-out pyre's heap, low in the left foreground -> the wind drags smoke, ash and embers off its crest -> they
// cross the empty field on one slant -> five hooded foes, already smouldering, take it each in its own way -> embers flare
// up where they touch them.
// 3D: horizon ~ y 430; the heap ~5 m from us; the foes 14-20 m off (nearer = lower and bigger). No drawn band of wind: it
// is only the density and slant of what it carries. Embers near us are big and few, far ones small.
// Layers: field -> far smoke -> foes (far to near) + flares -> heap + burnt stubs -> its smoke -> ash flakes -> embers.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
const T = require('../parts_tu');
module.exports = () => {
  const C = hy.card('pv_ash_on_the_wind', { land: [820, 330] }), r = A.rng11(23);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  S.floorFade(C, 420, { col: '#26231f', op: 0.95, band: 90 });
  // the field: burnt stubble in broken rows running away, fading with distance
  for (let i = 0; i < 150; i++) { const Z = 1 / (0.12 + r() * 0.95), y = 424 + 170 / Z, x = r() * 1120; if (y > 606) continue; const s = 1 / Z; C.raw(`<path d="M${f(x)},${f(y)}l${f((r() - 0.3) * 5 * s)},${f(-3 - 11 * s)}" stroke="${r() < 0.5 ? '#0c0a08' : '#4a443c'}" stroke-width="${f(0.8 + 1.8 * s)}" opacity="${f(0.2 + 0.5 * s)}" stroke-linecap="round"/>`); }
  const W = [0.96, -0.27];
  // ---- the foes, far to near
  Object.assign(hy.FOE_POSES, { pv_w1: { lean: 10, head: 14, F: [[-112, -330], [-184, -350]] }, pv_w2: { lean: 2, head: 12, F: [[-122, -452], [-52, -560]] }, pv_w3: { lean: -2, head: -20, F: [[-92, -320], [-8, -350]], B: [[104, -350], [130, -450]] }, pv_w4: { lean: 18, head: 30, squash: 0.9, F: [[-104, -330], [-34, -300]] }, pv_w5: { lean: 6, head: -4, F: [[-108, -340], [-150, -430]], B: [[96, -330], [110, -236]] } });
  const row = [['pv_w5', 1056, 482, 188, 0], ['pv_w1', 612, 494, 206, 0], ['pv_w3', 816, 488, 196, 0], ['pv_w4', 944, 544, 268, 0], ['pv_w2', 724, 546, 274, 1]];
  // the plume off the heap: grey, broad, plainly seen, blown through all of them
  for (const [q, w, o] of [[[[190, 494], [360, 440], [560, 372], [800, 300], [1130, 210]], 74, 0.62], [[[260, 512], [440, 474], [640, 430], [860, 390], [1140, 330]], 58, 0.55]]) S.smoke(C, q, w, { op: o, col: '#a4a6ac', shade: '#4c4e54' });
  for (const [ps, x0, y, h0, arm] of row) { const h = h0 * 1.2, x = x0 + { pv_w1: -42, pv_w2: -16, pv_w3: 16, pv_w4: 18, pv_w5: 4 }[ps];
    C.raw(`<ellipse cx="${x + 14}" cy="${y}" rx="${f(h * 0.24)}" ry="${f(h * 0.035)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
    const F = A.darkFoe(C, ps, { at: [x, y], h }, { rim: '#c8965a', op: 0.6 }), k = h / 600;
    // what it already carries flares where the embers land: a burning edge on its windward side, each at its own height and length, one along a hem, one over a shoulder
    const E = F.outline.filter(p => p[0] < F.chest[0] + 12 && p[1] > F.head[1] + h * 0.12).sort((a, b) => a[1] - b[1]), at = v => { const Y = F.head[1] + (y - F.head[1]) * v; let i = 1; while (i < E.length - 1 && E[i][1] < Y) i++; const p = E[i - 1], q = E[i], t = Math.max(0, Math.min(1, (Y - p[1]) / (q[1] - p[1] || 1))); return [p[0] + (q[0] - p[0]) * t + h * 0.016, p[1] + (q[1] - p[1]) * t]; };
    const run = { pv_w5: [[0.5, 0.74]], pv_w1: [[0.62, 0.95]], pv_w3: [[0.4, 0.55], [0.78, 0.9]], pv_w4: [[0.55, 0.8]], pv_w2: [[0.44, 0.8]] }[ps], hem = { pv_w5: [-0.1, 0.12], pv_w4: [-0.16, 0.02], pv_w2: [-0.04, 0.15] }[ps];
    A.halo(C, at(run[0][0]), h * 0.3, 0.5); for (const [i, [v0, v1]] of run.entries()) T.burnEdge(C, [at(v1), at((v0 + v1) / 2), at(v0)], h * (0.13 + 0.03 * i), { seed: x + i, lean: 34, k: h / 520, gap: 5 });
    if (hem) T.burnEdge(C, [[x + hem[0] * h, y - h * 0.012], [x + (hem[0] + hem[1]) / 2 * h, y - h * 0.004], [x + hem[1] * h, y - h * 0.016]], h * 0.1, { seed: x + 7, lean: 24, k: h / 560, gap: 5 }); }
  // ---- the heap: low, fine-grained, grey, its crest smeared away by the wind; a few burnt stubs lying in it
  { const top = [[-20, 538], [30, 516], [90, 498], [150, 490], [215, 494], [280, 512], [345, 540], [420, 564], [510, 584], [600, 612]], id = 'ah' + C.id_(), d = K.smooth(top.concat([[600, 640], [-20, 640]]), true, 0.5);
    C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#94969b"/><stop offset="0.35" stop-color="#74777c"/><stop offset="1" stop-color="#3c3d40"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="#74777c" opacity="0.6" filter="url(#soft)"/><path d="${d}" fill="url(#${id})"/>`);
    const yT = x => { for (let i = 1; i < top.length; i++) if (top[i][0] >= x) { const t = (x - top[i - 1][0]) / (top[i][0] - top[i - 1][0]); return top[i - 1][1] + (top[i][1] - top[i - 1][1]) * t; } return 612; };
    for (const [x, dy, rx, ry, o] of [[90, 40, 150, 16, 0.5], [270, 52, 140, 13, 0.45], [420, 38, 90, 9, 0.4], [60, 82, 120, 14, 0.4]]) C.raw(`<ellipse cx="${x}" cy="${f(yT(x) + dy)}" rx="${rx}" ry="${ry}" fill="#a9abb0" opacity="${o}" filter="url(#soft)"/><ellipse cx="${x + 30}" cy="${f(yT(x) + dy + 18)}" rx="${rx}" ry="${ry}" fill="#4c4d51" opacity="${o}" filter="url(#soft)"/>`);
    for (let i = 0; i < 420; i++) { const x = r() * 560, y = yT(x) + 3 + r() * r() * 95; if (y > 611) continue; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + r() * 1.3)}" fill="${r() < 0.6 ? '#c4c6ca' : '#4e5054'}" opacity="0.5"/>`); }
    // coarse grain and clinker, so it reads as ash and not as snow or stone
    { let g = ''; for (let i = 0; i < 900; i++) { const x = r() * 580, y = yT(x) + 1 + Math.pow(r(), 1.5) * 110; if (y > 611) continue; const z = 1 + r() * 2.4; g += `<path d="M${f(x)},${f(y)}l${f(z)},${f(-z * 0.8)}l${f(z)},${f(z * 0.7)}l${f(-z)},${f(z * 0.8)}Z" fill="${['#2c2d31', '#55575c', '#8e9096', '#d4d5d8'][Math.floor(r() * 4)]}" opacity="0.8"/>`; } C.raw(g); for (let i = 0; i < 7; i++) { const x = 20 + r() * 500, y = yT(x) + 10 + r() * 60, z = 4 + r() * 5; C.raw(`<path d="${K.smooth(Array.from({ length: 7 }, (_, k) => { const a = k / 7 * 6.283, m = z * (0.7 + r() * 0.5); return [x + Math.cos(a) * m, y + Math.sin(a) * m * 0.7]; }), true, 0.3)}" fill="#3a3b40" stroke="#1c1c20" stroke-width="1.6"/><path d="M${f(x - z * 0.5)},${f(y - z * 0.4)}l${f(z * 0.8)},-1" stroke="#a8aab0" stroke-width="1.8"/>`); } }
    const stub = (a, b, w, sd) => { A.fbar(C, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], b], [w, w * 0.92, w * 0.7], { pal: { base: '#2a211b', dark: '#0c0806', lite: '#5c4c40', edge: '#8a7866' }, t: 5, grain: 5, seed: sd }); for (let i = 0; i < 4; i++) { const t = 0.5 + i * 0.12, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * w * 0.5]; C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f((b[0] - a[0]) * 0.05)},${f((b[1] - a[1]) * 0.05 + 2)}l${f((b[0] - a[0]) * 0.06)},${f((b[1] - a[1]) * 0.06 - 2)}" stroke="#ff8a30" stroke-width="1.8" fill="none" opacity="0.8"/>`); } };
    stub([36, 556], [150, 486], 19, 3); stub([206, 566], [300, 506], 16, 5); stub([110, 590], [262, 574], 20, 7);
    for (const [x, y, rx] of [[52, 562, 60], [214, 572, 56], [180, 598, 110]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="13" fill="#85878c" opacity="0.95" filter="url(#soft)"/>`);
    for (const [x, y, s] of [[176, 540, 6], [92, 530, 4.5], [320, 552, 5], [244, 546, 3.6], [392, 570, 4]]) { A.halo(C, [x, y], s * 5, 0.7); C.raw(`<circle cx="${x}" cy="${y}" r="${s * 0.7}" fill="#ffb050"/>`); }
    // smoke and loose ash dragged off the crest, thinning to nothing on the slant
    for (const [x0, y0, L, w, o] of [[120, 496, 420, 30, 0.34], [230, 508, 520, 36, 0.3], [320, 528, 380, 24, 0.26], [60, 500, 300, 22, 0.3]]) for (let i = 0; i < 16; i++) { const t = i / 15, q = [x0 + W[0] * L * t, y0 + W[1] * L * t * (0.75 + 0.5 * t) + Math.sin(t * 6 + x0) * 9]; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(w * (0.9 + 1.6 * t))}" ry="${f(w * (0.4 + 0.5 * t))}" transform="rotate(-16 ${f(q[0])} ${f(q[1])})" fill="#a4a6aa" opacity="${f(o * Math.pow(1 - t, 1.2))}" filter="url(#soft)"/>`); } }
  // ---- what the wind carries: ash as small torn flakes, then the embers in loose clumps
  const path = t => [170 + 930 * t, 500 - 230 * t + 40 * t * t];
  for (let i = 0; i < 190; i++) { const t = Math.pow(r(), 0.85), c = path(t), y = c[1] + (r() + r() - 1) * (30 + 150 * t), s = 1.4 + r() * 3.4 * (1 - t * 0.5), a = r() * 180; C.raw(`<path d="M${f(-s)},0L0,${f(-s * 0.6)}L${f(s * 1.2)},${f(-s * 0.1)}L${f(s * 0.2)},${f(s * 0.6)}Z" transform="translate(${f(c[0])},${f(y)}) rotate(${f(a)})" fill="${r() < 0.6 ? '#9a9ca2' : '#c8cace'}" opacity="${f(0.35 + r() * 0.4)}"/>`); }
  const cl = [[0.05, 8], [0.16, 8], [0.27, 9], [0.38, 10], [0.48, 8], [0.58, 9], [0.7, 8], [0.82, 8], [0.93, 5]];
  for (const [t0, m] of cl) for (let i = 0; i < m; i++) { const t = t0 + (r() - 0.5) * 0.1, c = path(Math.max(0, t)), y = c[1] + (r() + r() - 1) * (26 + 130 * t), b = r(), s = (b > 0.86 ? 5.4 : b > 0.55 ? 3 : 1.7) * (1.15 - t * 0.35); A.fleck(C, [c[0], y], s, [W[0], W[1] + (r() - 0.5) * 0.3], 3 + r() * 3); }
  A.fleck(C, [430, 332], 7.5, W, 4); A.fleck(C, [560, 470], 6.5, W, 4); A.fleck(C, [300, 420], 5, W, 4);
  return C.svg();
};
