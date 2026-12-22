'use strict';
// Infect the Wound, "Foul Basin" (repair 2026-12-21). Seen over the foe's shoulder: a yard with a well, evening. The foe holds up a hurt arm, the
// bandage half off and blood through it. Across from us he swings a wide basin with both hands -> the slop goes over the lip in a sheet, breaks into
// gobs and strings and comes down on the open arm.
// Layers: yard, well -> him, basin -> sheet -> foe from behind, its arm, bandage, blood -> what lands on it -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_infect_the_wound', { land: [560, 330] }), L = [620, 60], lit = '#f4e0ac', r = PV.rng11(5), SL = { body: '#6c6a2e', lite: '#d8d68c', deep: '#26260e' }, BD = { body: '#6c6a2e', core: '#d8d68c', shade: '#26260e' };
  A.yard(C, {}); A.well(C, [676, 462], 0.86);
  const bs = [778, 262], ba = -58, th = ba * Math.PI / 180, o = { at: [934, 378], scale: 0.98, mirror: true, hide: ['flask', 'apron'] }, B = (x, y) => [bs[0] + x * Math.cos(th) - y * Math.sin(th), bs[1] + x * Math.sin(th) + y * Math.cos(th)];
  const R = A.fig(C, { torso: 20, head: -2, thigh_f: -40, shin_f: 24, thigh_n: 22, shin_n: 10 }, o, { n: B(66, -6), f: B(-30, 30) }); for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] - 10)}" cy="${f(e[1] + 14)}" rx="56" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); } K.lit(C, () => R.draw());
  // the basin: wide, shallow, tinned, rusted at the rim, slop still sliding out of it
  C.g(`translate(${bs[0]},${bs[1]}) rotate(${ba})`, C2 => { const v = A.lathe(C2, [0, 34], [[0, 48], [10, 58], [44, 92], [52, 98]], { e: 0.42, col: '#7c7a70', dark: '#1e1c18', lite: '#e8e4d0', lx: 1, top: 'open', inside: '#3a3818', w: 4.4 }); C2.raw(`<ellipse cx="-14" cy="-16" rx="72" ry="28" fill="${SL.body}"/><path d="M-76,-12q40,-18 110,-10" stroke="${SL.lite}" stroke-width="4" fill="none" opacity="0.7"/>`); const rr = PV.rng11(3); for (let i = 0; i < 26; i++) { const q = v.at(30 + rr() * 20, -0.9 + rr() * 1.8); C2.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(3 + rr() * 8)}" ry="${f(2 + rr() * 4)}" fill="#7a4420" opacity="0.5"/>`); } });
  const lip = B(-86, -30); A.slopSheet(C, [[lip[0] + 22, lip[1] + 12], [lip[0] - 26, lip[1] + 8], [660, 264], [612, 314], [578, 372]], [22, 40, 38, 31, 22], [], Object.assign({ seed: 9, tongues: 3, len: 1.6 }, SL));
  // the foe from behind, close to us, its bad arm up before it
  const F = { spine: [[214, 860], [212, 700], [214, 560], [226, 440], [236, 384]], k: 1.62, face: 1, head: -4, rear: true, L, lit, seed: 8, glow: 0.3, near: { el: [392, 556], wr: [588, 474], hand: 'open', sh: [300, 490] }, far: { el: [70, 640], wr: [30, 700], hand: null, sh: [140, 520] } }; PV.cloak(C, F);
  { const a = [392, 556], b = [588, 474], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], P2 = (t, w) => [a[0] + u[0] * l * t + n[0] * w, a[1] + u[1] * l * t + n[1] * w], hw = t => 53 - 13 * t;
    // the linen: turns that sag and gap, one end hanging loose; the wound open between them
    const wd = smooth([P2(0.36, -20), P2(0.48, -34), P2(0.64, -26), P2(0.72, -8), P2(0.62, 10), P2(0.46, 8)], true, 0.9);
    for (const [t0, s, w] of [[0.18, 0.1, 0.13], [0.3, 0.07, 0.1], [0.76, 0.08, 0.12], [0.88, 0.06, 0.1]]) { const h = hw(t0) + 4, q = smooth([P2(t0 - w / 2, -h), P2(t0 + s * 0.4 - w / 2, 0), P2(t0 + s - w / 2, h), P2(t0 + s + w / 2, h), P2(t0 + s * 0.4 + w / 2, 0), P2(t0 + w / 2, -h)], true, 0.35); C.cel(q, '#cfc4a4', { w: 3.4, tone: 0.35, hatch: 0.12 }); C.raw(`<path d="M${P2(t0, -h + 6).map(f)}L${P2(t0 + s, h - 6).map(f)}" stroke="#6a5e44" stroke-width="2" opacity="0.6"/>`); }
    C.raw(`<path d="${wd}" fill="#1a0504" stroke="#8a1c14" stroke-width="12" stroke-linejoin="round"/><path d="${wd}" fill="#6a120c" stroke="#c84a34" stroke-width="3"/><path d="M${P2(0.44, -18).map(f)}Q${P2(0.54, -14).map(f)} ${P2(0.64, -14).map(f)}" stroke="#ff9a80" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>`); for (const [t, w, z] of [[0.32, 6, 20], [0.76, 2, 22], [0.22, -16, 12]]) { const q = P2(t, w); C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${z}" ry="${z * 0.6}" fill="#8a1a12" opacity="0.7" transform="rotate(${f(Math.atan2(n[1], n[0]) * 57.3)} ${f(q[0])} ${f(q[1])})"/>`); }
    const e = P2(0.2, 54), T = smooth([e, [e[0] + 18, e[1] + 40], [e[0] - 4, e[1] + 78], [e[0] + 16, e[1] + 120], [e[0] + 34, e[1] + 112], [e[0] + 18, e[1] + 76], [e[0] + 42, e[1] + 36], [e[0] + 26, e[1] - 6]], true, 0.8); C.cel(T, '#c4b896', { w: 3, tone: 0.35, hatch: 0.1 }); for (const [t, w, l2, z] of [[0.46, 12, 90, 7], [0.6, 14, 60, 6]]) PV.bleed(C, P2(t, w), l2, z, t * 9);
    // the slop on it: a clinging mass over the wound, strings off its edge
    const S = smooth([P2(0.42, -52), P2(0.58, -60), P2(0.76, -50), P2(0.86, -28), P2(0.72, -20), P2(0.7, 4), P2(0.58, -12), P2(0.5, 14), P2(0.42, -14), P2(0.32, -26)], true, 0.9); A.meltRopes(C, [{ p: P2(0.52, 4), L: 104, w: 30 }, { p: P2(0.7, -4), L: 84, w: 24 }, { p: P2(0.38, -20), L: 60, w: 20 }, { p: P2(0.62, -14), L: 150, w: 26 }], { col: SL.body, rim: SL.deep, lite: SL.lite, join: S, seed: 5, lw: 2 }); C.raw(`<path d="M${P2(0.46, -46).map(f)}Q${P2(0.6, -54).map(f)} ${P2(0.74, -42).map(f)}" stroke="${SL.lite}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>`);
  }
  A.gobs(C, [[520, 352, 25, 1.9, 1.35], [566, 386, 17, 1.7, 1.5], [528, 278, 14, 2.4, 1.3], [500, 414, 20, 1.75, 1.4], [604, 344, 10, 1.7, 1.4], [540, 448, 11, 1.6, 1.3], [452, 380, 7, 1.9, 1.3], [610, 216, 11, 2.7, 1.4], [566, 236, 6, 2.6, 1.3], [586, 434, 5, 1.6, 1.3]], SL);
  R.top(['hand_f', 'hand_n']);
  return C.svg();
};
