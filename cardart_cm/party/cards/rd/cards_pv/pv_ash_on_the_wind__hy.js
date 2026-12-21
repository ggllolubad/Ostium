'use strict';
// Ash on the Wind. LANDSCAPE (new, no figure): wide, empty, cold.
// Chain: a burnt-out pyre's heap, low in the left foreground -> the wind drags smoke, ash and embers off its crest -> they
// cross the empty field on one slant -> five hooded foes, already smouldering, take it each in its own way -> embers flare
// up where they touch them.
// 3D: horizon ~ y 430; the heap ~5 m from us; the foes 14-20 m off (nearer = lower and bigger). No drawn band of wind: it
// is only the density and slant of what it carries. Embers near us are big and few, far ones small.
// Layers: field -> far smoke -> foes (far to near) + flares -> heap + burnt stubs -> its smoke -> ash flakes -> embers.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_ash_on_the_wind', { land: [820, 330] }), r = A.rng11(23);
  S.floorFade(C, 420, { col: '#26231f', op: 0.95, band: 90 });
  // the field: burnt stubble in broken rows running away, fading with distance
  for (let i = 0; i < 150; i++) { const Z = 1 / (0.12 + r() * 0.95), y = 424 + 170 / Z, x = r() * 1120; if (y > 606) continue; const s = 1 / Z; C.raw(`<path d="M${f(x)},${f(y)}l${f((r() - 0.3) * 5 * s)},${f(-3 - 11 * s)}" stroke="${r() < 0.5 ? '#0c0a08' : '#4a443c'}" stroke-width="${f(0.8 + 1.8 * s)}" opacity="${f(0.2 + 0.5 * s)}" stroke-linecap="round"/>`); }
  const W = [0.96, -0.27];
  // ---- the foes, far to near
  Object.assign(hy.FOE_POSES, { pv_w1: { lean: 10, head: 14 }, pv_w2: { lean: 2, head: 12 }, pv_w3: { lean: -2, head: -20 }, pv_w4: { lean: 18, head: 30, squash: 0.9 }, pv_w5: { lean: 6, head: -4 } });
  const row = [['pv_w5', 1056, 482, 188, 0], ['pv_w1', 612, 494, 206, 0], ['pv_w3', 816, 488, 196, 0], ['pv_w4', 944, 544, 268, 0], ['pv_w2', 724, 546, 274, 1]];
  for (const [ps, x, y, h, arm] of row) {
    C.raw(`<ellipse cx="${x + 14}" cy="${y}" rx="${f(h * 0.24)}" ry="${f(h * 0.035)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
    const F = A.darkFoe(C, ps, { at: [x, y], h }, { rim: '#c8965a', op: 0.6 }), k = h / 600;
if (arm) A.sleeve(C, [F.shoulder[0] + 34, F.shoulder[1] + 30], [F.head[0] - 62, F.head[1] + 22], [F.head[0] - 14, F.head[1] - 22], k * 0.95, { drop: 30, flip: true });
    // what it already carries flares where the embers land: on its windward edge, blown back over it
    const up = F.outline.filter(p => p[0] < F.chest[0] + 10 && p[1] < y - h * 0.22 && p[1] > F.head[1] + h * 0.1), pk = arm ? [0, 0.4] : [0, 0.62, 1].slice(0, 2 + (x % 2));
    for (const t of pk) { const q = up[Math.floor(t * (up.length - 1))]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="0"/>`); A.halo(C, q, h * 0.3, 0.6);
      A.flames(C, [0, 1, 2, 3].map(i => ({ b: [q[0] + i * 5 * k + 2, q[1] + (i - 1) * 8 * k], a: -34 - r() * 34, L: h * (0.12 + r() * 0.14), w: h * 0.055, s: 4, ph: r() * 6 })), { core: 0.9 }); } }
  // ---- the heap: low, fine-grained, grey, its crest smeared away by the wind; a few burnt stubs lying in it
  { const top = [[-20, 538], [30, 516], [90, 498], [150, 490], [215, 494], [280, 512], [345, 540], [420, 564], [510, 584], [600, 612]], id = 'ah' + C.id_(), d = K.smooth(top.concat([[600, 640], [-20, 640]]), true, 0.5);
    C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#94969b"/><stop offset="0.35" stop-color="#74777c"/><stop offset="1" stop-color="#3c3d40"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="#74777c" opacity="0.6" filter="url(#soft)"/><path d="${d}" fill="url(#${id})"/>`);
    const yT = x => { for (let i = 1; i < top.length; i++) if (top[i][0] >= x) { const t = (x - top[i - 1][0]) / (top[i][0] - top[i - 1][0]); return top[i - 1][1] + (top[i][1] - top[i - 1][1]) * t; } return 612; };
    for (const [x, dy, rx, ry, o] of [[90, 40, 150, 16, 0.5], [270, 52, 140, 13, 0.45], [420, 38, 90, 9, 0.4], [60, 82, 120, 14, 0.4]]) C.raw(`<ellipse cx="${x}" cy="${f(yT(x) + dy)}" rx="${rx}" ry="${ry}" fill="#a9abb0" opacity="${o}" filter="url(#soft)"/><ellipse cx="${x + 30}" cy="${f(yT(x) + dy + 18)}" rx="${rx}" ry="${ry}" fill="#4c4d51" opacity="${o}" filter="url(#soft)"/>`);
    for (let i = 0; i < 420; i++) { const x = r() * 560, y = yT(x) + 3 + r() * r() * 95; if (y > 611) continue; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + r() * 1.3)}" fill="${r() < 0.6 ? '#c4c6ca' : '#4e5054'}" opacity="0.5"/>`); }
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
