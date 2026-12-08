// Card pictures, batch 3 (Cole, 2026-12-07: "we move forward with this magic esk look. please continue pumping out
// batches"). The float set at the epic look, as float_cards.js: the object alone, built from its real parts, worn where
// use wears it, the card's element acting on it (tools/art/cards/BENCHMARKS.md).
// Liquids keep level in the world: a vessel's surface is turned back against the object's own turn (C.turn).
'use strict';
const FC = require('./float_cards');
const SO = require('./solid');
const E = require('../engine');
const EF = require('./element_fx');
const { mix, lerp } = E;
const INK = '#1a120c';
const { floatSet, L, part, ellP, STROKE, chainF, flameColumn, voidHole } = FC.H;
const f1 = v => (+v).toFixed(1);
const ellD = (c, rx, ry, a = 0, n = 40) => SO.pd(ellP(c, rx, ry, a, n));
const inkLine = (pts, wd, col, o = {}) => `<path d="${o.straight ? SO.pd(pts, false) : SO.sm(pts, false)}" fill="none" stroke="${INK}" stroke-width="${f1(wd + (o.ink ?? 3))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${o.straight ? SO.pd(pts, false) : SO.sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${f1(wd)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const drop = (p, col, s = 1) => `<path d="M${f1(p[0])} ${f1(p[1] - 7 * s)} Q${f1(p[0] + 4.4 * s)} ${f1(p[1] + 1 * s)} ${f1(p[0])} ${f1(p[1] + 4 * s)} Q${f1(p[0] - 4.4 * s)} ${f1(p[1] + 1 * s)} ${f1(p[0])} ${f1(p[1] - 7 * s)} Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/>`;

// a feather (a quill pen's too) along a in fig px from its root a to its tip b; o: wide (the trailing vane's width as a
// share of the length), narrow (the leading vane's), strip (the share of the shaft bare of barbs), bars (dark bands
// across the vanes), splits ([[s, side], ...] where the barbs have parted), col, colD (the bars), lit
function featherAt(f, a, b, o = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [-d[1], d[0]], bend = o.bend ?? 0.06;
  const rach = s => [a[0] + d[0] * len * s + n[0] * len * bend * Math.sin(Math.PI * s), a[1] + d[1] * len * s + n[1] * len * bend * Math.sin(Math.PI * s)];
  const tan = s => { const p = rach(Math.max(0, s - 0.01)), q = rach(Math.min(1, s + 0.01)), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const s0 = o.strip ?? 0.18, wide = o.wide ?? 0.13, narrow = o.narrow ?? 0.06;
  const W = (s, A) => { const v = (s - s0) / (1 - s0); if (v <= 0) return 0; return A * len * Math.sqrt(Math.max(0, 1 - Math.pow(v, 5))) * Math.pow(Math.min(1, v * 4), 0.7); };
  // the edge point a barb from the shaft at s reaches: out to the side and on toward the tip
  const edge = (s, side, A) => { const t = tan(s), nn = [-t[1] * side, t[0] * side], w = W(s, A); const p = rach(s); return [p[0] + nn[0] * w + t[0] * w * 0.7, p[1] + nn[1] * w + t[1] * w * 0.7]; };
  const col = o.col || '#8a8478', colD = o.colD || '#4a4438', lit = o.lit || '#cfc8b4', splits = o.splits || [];
  const vane = (side, A) => {
    const cuts = [s0, ...splits.filter(q => q[1] === side).map(q => q[0]).sort(), 0.995];
    for (let i = 0; i < cuts.length - 1; i++) {
      const sa = cuts[i], sb = cuts[i + 1], g = 0.014, ea = i ? sa + g : sa, eb = i < cuts.length - 2 ? sb - g : sb, N = 18, pts = [];
      for (let k = 0; k <= N; k++) pts.push(edge(ea + (eb - ea) * k / N, side, A));
      const root = []; for (let k = N; k >= 0; k--) root.push(rach(sa + (sb - sa) * k / N));
      const dP = SO.sm([...pts, ...root]), clip = SO.clipTo(f, dP);
      let g2 = `<path d="${dP}" fill="${side > 0 ? col : mix(col, colD, 0.25)}"/>`;
      // the barbs, banded across with the bars; lit near the shaft on the light side
      for (let s = sa; s <= sb; s += 0.0055) { const p = rach(s), q = edge(Math.min(0.999, s + 0.002), side, A), band = o.bars && Math.floor(s * o.bars) % 2;
        const j = Math.round(s / 0.0055) % 3; g2 += `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])}" stroke="${band || j === 0 ? colD : mix(col, lit, 0.4)}" stroke-width="${SO.w(j === 0 ? 2.2 : 1.6)}" opacity="${j === 0 ? 0.45 : 0.6}"/>`; }
      if (side < 0) g2 += `<path d="${dP}" fill="url(#${SO.defs(f).hatch})" opacity="0.25"/>`;
      f.raw(`<g ${clip}>${g2}</g><path d="${SO.sm(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linecap="round"/>`);
      // a lock of parted barbs at the split's edge
      if (i) { const p = rach(sa), q = edge(sa + g * 0.5, side, A); f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
    }
  };
  vane(1, wide); vane(-1, narrow);
  // the down at the vane's foot, loose and curling
  for (let k = 0; k < (o.down ?? 10); k++) { const s = s0 * (0.5 + 0.5 * k / 10), p = rach(s), side = k % 2 ? 1 : -1, t = tan(s), nn = [-t[1] * side, t[0] * side], l = len * (0.04 + (k % 3) * 0.015);
    f.raw(`<path d="M${f1(p[0])} ${f1(p[1])} q${f1(nn[0] * l * 0.6 + t[0] * l * 0.2)} ${f1(nn[1] * l * 0.6 + t[1] * l * 0.2)} ${f1(nn[0] * l + t[0] * l * 0.6)} ${f1(nn[1] * l + t[1] * l * 0.6)}" stroke="${mix(col, '#e8e4d8', 0.5)}" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`); }
  // the shaft: the hollow quill at the root, tapering to the tip; ivory, lit along its upper edge
  const sh = []; for (let k = 0; k <= 24; k++) { const s = k / 24, p = rach(s), t = tan(s), wv = len * (0.014 * (1 - s * 0.85)) * (s < 0.2 ? 1.25 : 1); sh.push([p[0] - t[1] * wv, p[1] + t[0] * wv]); }
  const sh2 = []; for (let k = 24; k >= 0; k--) { const s = k / 24, p = rach(s), t = tan(s), wv = len * (0.014 * (1 - s * 0.85)) * (s < 0.2 ? 1.25 : 1); sh2.push([p[0] + t[1] * wv, p[1] - t[0] * wv]); }
  f.raw(`<path d="${SO.sm([...sh, ...sh2])}" fill="${o.shaft || '#e4dcc4'}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/><path d="${SO.sm(sh2.slice(2, 20), false)}" stroke="#fffaf0" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.7"/>`);
  return { rach, tan, len };
}

// a laid rope along screen pts (fig px): its body as a tube, the strands' lay cut across it in slanting grooves
function ropeAt(f, pts, wd, m, o = {}) {
  const q = SO.tube(f, p => p, pts, wd, m, o);
  const P2 = E.smooth ? pts : pts; let acc = 0, s = '';
  for (let i = 1; i < P2.length; i++) { const a = P2[i - 1], b = P2[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) continue; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]];
    for (let t = (wd * 0.55 - acc % (wd * 0.55)); t < l; t += wd * 0.55) { const c = [a[0] + d[0] * t, a[1] + d[1] * t], p0 = [c[0] + n[0] * wd * 0.42 - d[0] * wd * 0.22, c[1] + n[1] * wd * 0.42 - d[1] * wd * 0.22], p1 = [c[0] - n[0] * wd * 0.42 + d[0] * wd * 0.22, c[1] - n[1] * wd * 0.42 + d[1] * wd * 0.22];
      s += `<path d="M${f1(p0[0])} ${f1(p0[1])} Q${f1(c[0] + d[0] * wd * 0.1)} ${f1(c[1] + d[1] * wd * 0.1)} ${f1(p1[0])} ${f1(p1[1])}" stroke="${INK}" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.75"/>`; }
    acc += l; }
  f.raw(s);
  if (o.wet) f.raw(`<path d="${SO.sm(pts.map(p => [p[0] - wd * 0.18, p[1] - wd * 0.28]), false)}" stroke="#e8f0f4" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.55" stroke-dasharray="${SO.w(7)} ${SO.w(9)}"/>`);
  return q;
}

// a flare of burning gas off one point: a tall licking tongue with lesser ones hugging it, their roots together at the
// point, a blue cup of clean-burning gas at the root, embers lifted off the top
function gasFlare(r, b, R) {
  const tongue = (bb, w, h, lean, curl) => [[bb[0] - w / 2, bb[1]], [bb[0] - w * 0.62, bb[1] - h * 0.22], [bb[0] - w * 0.3 + lean * 0.25, bb[1] - h * 0.52], [bb[0] - w * 0.08 + lean * 0.7, bb[1] - h * 0.82], [bb[0] + lean + curl * w * 0.5, bb[1] - h], [bb[0] + lean * 0.9 + curl * w * 0.7, bb[1] - h * 0.86], [bb[0] + w * 0.18 + lean * 0.55, bb[1] - h * 0.6], [bb[0] + w * 0.5 + lean * 0.2, bb[1] - h * 0.3], [bb[0] + w * 0.5, bb[1]]];
  const c = EF.COL.fire, T = [[-0.34, 0.26, 0.7, -0.3, 0.6], [0.3, 0.24, 0.62, 0.32, -0.5], [-0.16, 0.3, 1.25, -0.18, -0.7], [0.04, 0.4, 1.75, 0.06, 0.5], [0.2, 0.26, 1.05, 0.22, 0.6], [-0.02, 0.22, 0.55, -0.05, -0.4]];
  let body = '', core = '', ink = '';
  for (const [dx, w, h, ln, cu] of T) { const bb = [b[0] + dx * R * 0.5, b[1]], P = tongue(bb, w * R, h * R, ln * h * R, cu);
    body += `<path d="${E.smooth(P, true, 1)}" fill="${c.body}" stroke="${c.dark}" stroke-width="${f1(Math.max(3, R * 0.04))}" stroke-linejoin="round"/>`;
    core += `<path d="${E.smooth(tongue([bb[0] + w * R * 0.04, bb[1] - h * R * 0.04], w * R * 0.45, h * R * 0.6, ln * h * R * 0.6, cu * 0.6), true, 1)}" fill="${c.core}"/>`;
    ink += `<path d="M${f1(bb[0] - w * R * 0.12)} ${f1(bb[1] - h * R * 0.06)} Q${f1(bb[0] + ln * h * R * 0.3)} ${f1(bb[1] - h * R * 0.45)} ${f1(bb[0] + ln * h * R * 0.65)} ${f1(bb[1] - h * R * 0.78)}" stroke="${c.dark}" stroke-width="2" fill="none" opacity="0.7"/>`; }
  // the root: short blue tongues where the gas burns clean, under the yellow
  let cup = ''; for (const [dx, w, h] of [[-0.1, 0.12, 0.16], [0.03, 0.14, 0.2], [0.14, 0.1, 0.13]]) { const bb = [b[0] + dx * R, b[1]]; cup += `<path d="${E.smooth(tongue(bb, w * R, h * R, 0, 0.2), true, 1)}" fill="#5a7ae0" stroke="#10183a" stroke-width="2.4"/><path d="${E.smooth(tongue([bb[0], bb[1] - 2], w * R * 0.4, h * R * 0.55, 0, 0.2), true, 1)}" fill="#c8d8ff"/>`; }
  let em = ''; for (let i = 0; i < 16; i++) { const q = [b[0] + (r() - 0.5) * R * 0.9, b[1] - R * (1.3 + r() * 0.9)]; em += `<path d="M${f1(q[0])} ${f1(q[1])} l${f1(1 + r() * 3)} ${f1(-4 - r() * 6)}" stroke="${r() < 0.6 ? c.core : '#2a2020'}" stroke-width="${f1(2.2 + r() * 2)}" stroke-linecap="round"/>`; }
  return `<g filter="url(#kRag)">${body}${cup}${core}${ink}</g>${em}`;
}

// ============================================================================================ 1. THE CRUSIE (fire)
// Gas Pocket: a miner's crusie, an iron pan of oil drawn out to a spout, the rush wick lying in it, the hanger rising
// from its back to a hook. Firedamp has caught at the wick: the flame has flared up tall, blue at its root.
function crusie(id) {
  const C = floatSet(id, { seed: 301, size: 0.3, Yc: 0.13, look: 0.3, course: 'fire', rot: -3, shiftX: 50 });
  const { P, raw, r } = C, t = 0.42, Y = 0.075, D = 0.05;
  // the pan in plan: an oval drawn out on the left into a spout channel; z + toward us
  const rim = (a, k = 1) => { const sp = Math.pow(Math.max(0, -Math.cos(a)), 3); return [Math.cos(a) * (0.12 + 0.08 * sp) * k, Math.sin(a) * 0.09 * (1 - 0.8 * sp) * k]; };
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.mat('#34322f', 'metal', { lit: '#7e7a74' });
    const at = (a, y, k = 1) => { const [x, z] = rim(a, k); return q(x, y - z * t); };
    const bot = a => { const sp = Math.pow(Math.max(0, -Math.cos(a)), 3); return at(a, Y - D * (1 - 0.75 * sp), 0.82 + 0.16 * sp); };   // the spout's channel shallow
    const A = Array.from({ length: 145 }, (_, i) => i / 144 * Math.PI * 2);
    // the wall: the front half of the rim and the bottom under it, hammered
    const front = A.filter(a => a >= Math.PI && a <= Math.PI * 2), wall = [...front.map(a => at(a, Y)), ...front.slice().reverse().map(bot)];
    SO.face(f, wall, iron, { lum: 0.5 });
    for (let k = 0; k < 10; k++) { const a = Math.PI * (1.12 + k * 0.08), p = at(a, Y - D * (0.25 + (k % 3) * 0.22), 0.92); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(9)}" ry="${SO.w(5)}" fill="${iron.lit}" opacity="0.16"/>`); }
    // the rim, the far wall inside lit, the oil with the flare's light on it, beads boiling by the spout
    const out = A.map(a => at(a, Y)), inn = A.map(a => at(a, Y - 0.003, 0.9));
    f.raw(`<path d="${SO.pd(out)}" fill="${mix(iron.mid, iron.lit, 0.35)}" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
    f.raw(`<path d="${SO.pd(inn)}" fill="#1c140a"/><path d="${SO.sm(A.filter(a => a > Math.PI * 1.1 && a < Math.PI * 1.9).map(a => at(a, Y - 0.006, 0.86)), false)}" stroke="#5a4c38" stroke-width="${SO.w(6)}" fill="none" opacity="0.8"/>`);
    f.raw(`<path d="${SO.pd(A.map(a => at(a, Y - 0.012, 0.84)))}" fill="#3e2a0e"/><path d="${SO.sm(A.filter(a => a > Math.PI * 0.8 && a < Math.PI * 1.2).map(a => at(a, Y - 0.012, 0.72)), false)}" stroke="#f4b050" stroke-width="${SO.w(5)}" fill="none" opacity="0.8"/>`);
    for (let k = 0; k < 7; k++) { const p = at(Math.PI * (0.9 + r() * 0.2), Y - 0.012, 0.35 + r() * 0.4); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(3.4 + r() * 3)}" fill="#5a3c12" stroke="#e8a048" stroke-width="${SO.w(1.6)}"/>`); }
    f.raw(`<path d="${SO.pd(inn)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/>`);
    // the rush wick lying in the oil, out along the spout's channel to its lip, its end charred
    const w0 = at(Math.PI * 0.93, Y - 0.01, 0.4), w1 = at(Math.PI, Y + 0.003, 0.97);
    f.raw(inkLine([w0, lerp(w0, w1, 0.5), w1], SO.w(7), '#b89a60', { ink: SO.w(3) }));
    f.raw(`<circle cx="${f1(w1[0])}" cy="${f1(w1[1])}" r="${SO.w(5)}" fill="#120a06"/>`);
    // the spout blackened by burning, its lip lit by the flare
    f.raw(`<path d="${SO.pd([at(Math.PI * 0.9, Y), at(Math.PI, Y), at(Math.PI * 1.1, Y), bot(Math.PI * 1.1), bot(Math.PI), bot(Math.PI * 0.95)])}" fill="#0a0806" opacity="0.5"/>`);
    SO.line(f, [at(Math.PI * 1.02, Y), at(Math.PI * 1.22, Y), at(Math.PI * 1.42, Y)], 3.6, '#ffb060', { op: 0.85 });
    // the hanger off the pan's back end, opposite the spout: a flat strap riveted to the rim, up to a hook turned over
    SO.tube(f, p => p, [q(0.118, Y - 0.004), q(0.124, 0.17), q(0.13, 0.215)], SO.w(15), iron);
    SO.tube(f, p => p, [q(0.13, 0.215), q(0.148, 0.255), q(0.184, 0.26), q(0.198, 0.235), q(0.188, 0.21)], SO.w(12), iron);
    SO.line(f, [q(0.115, Y + 0.01), q(0.12, 0.13)], 6, '#0a0806', { op: 0.45 });
    SO.rivet(f, q(0.119, Y + 0.008), SO.w(5), iron);
  });
  C.layer('fx'); const k = C.K(C.Z), tip = C.rotPt(P(-0.197, Y + 0.003, C.Z));
  raw(gasFlare(r, tip, k * 0.11));
  return C.svg();
}

// ============================================================================================ 2. THE WATCH
// Counter-Time: a brass pocket watch swinging on its chain: a turned case with its band of depth, the enamel dial with
// its hours and a seconds dial, blued hands, the crystal over it; the pendant, the crown and the bow the chain runs to.
function watch(id) {
  const C = floatSet(id, { seed: 311, size: 0.19, Yc: 0.09, look: 0.0, hang: true, rot: 0 });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), br = SO.MAT.brass(), c = q(0, 0.06), rx = 0.05 * u * 0.9, ry = 0.05 * u, dep = [SO.w(16), SO.w(-2)];
    const front = ellP(c, rx, ry, 0, 72), back = ellP([c[0] + dep[0], c[1] + dep[1]], rx, ry, 0, 72);
    // the chain from the bow up out of the picture, and the bow, the crown and the pendant
    { const lw = SO.w(10), a = q(0, 0.148), b = q(0, 0.5); chainF(f, a, b, Math.round(Math.abs(b[1] - a[1]) / (lw * 2.3)), lw, br); }
    SO.tube(f, p => p, ellP(q(0, 0.133), 0.014 * u, 0.016 * u, 0, 30).concat([ellP(q(0, 0.133), 0.014 * u, 0.016 * u, 0, 30)[0]]), SO.w(6), br);
    SO.tube(f, p => p, [q(0, 0.1), q(0, 0.112)], SO.w(12), br, { straight: true, cap: 'butt' });
    { const c2 = q(0, 0.118), w2 = 0.011 * u, h2 = 0.009 * u; SO.face(f, [[c2[0] - w2, c2[1] - h2], [c2[0] + w2, c2[1] - h2], [c2[0] + w2, c2[1] + h2], [c2[0] - w2, c2[1] + h2]], br, { lum: 0.8 }); for (let k = 1; k < 8; k++) f.raw(`<path d="M${f1(c2[0] - w2 + k * w2 / 4)} ${f1(c2[1] - h2)} l0 ${f1(h2 * 2)}" stroke="${INK}" stroke-width="${SO.w(1.4)}" opacity="0.7"/>`); }
    // the case's band: the right halves of the front and back edges and the strip between, then the bezel
    const R = front.slice(54).concat(front.slice(0, 19)), Bk = back.slice(54).concat(back.slice(0, 19)).reverse();
    SO.face(f, [...R, ...Bk], br, { lum: 0.42, smooth: true });
    SO.line(f, R.map(p => [p[0] + dep[0] * 0.5, p[1] + dep[1] * 0.5]), 1.6, '#2a1e0c', { op: 0.6 });   // the joint of the back
    SO.face(f, front, br, { lum: 0.86, smooth: true });
    const dial = ellP(c, rx * 0.82, ry * 0.82, 0, 72);
    // the dial: white enamel, a minute track, the hours in Roman figures, a seconds dial over the six
    f.raw(`<path d="${SO.sm(dial)}" fill="#e8e0c8" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`);
    f.raw(`<path d="${SO.sm(ellP(c, rx * 0.76, ry * 0.76, 0, 72))}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><path d="${SO.sm(ellP(c, rx * 0.7, ry * 0.7, 0, 72))}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`);
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r0 = k % 5 ? 0.7 : 0.66; f.raw(`<path d="M${f1(c[0] + Math.sin(a) * rx * r0)} ${f1(c[1] - Math.cos(a) * ry * r0)} L${f1(c[0] + Math.sin(a) * rx * 0.76)} ${f1(c[1] - Math.cos(a) * ry * 0.76)}" stroke="${INK}" stroke-width="${SO.w(k % 5 ? 1 : 2)}"/>`); }
    const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    NUM.forEach((txt, k) => { if (k === 6) return; const a = k / 12 * Math.PI * 2, cx = c[0] + Math.sin(a) * rx * 0.55, cy = c[1] - Math.cos(a) * ry * 0.55, h = 0.0075 * u, wd = h * 0.55, W2 = txt.length * wd * 1.05;
      [...txt].forEach((ch, j) => { for (const st of STROKE[ch] || []) { const pts = st.map(([gx, gy]) => [cx - W2 / 2 + j * wd * 1.05 + gx * wd, cy - h / 2 + gy * h]); f.raw(`<path d="${SO.pd(pts, false)}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.8)}" stroke-linecap="round"/>`); } }); });
    { const sc = [c[0], c[1] + ry * 0.4], sr = rx * 0.17; f.raw(`<path d="${ellD(sc, sr, sr * ry / rx)}" fill="none" stroke="${INK}" stroke-width="${SO.w(1.4)}"/><path d="M${f1(sc[0])} ${f1(sc[1])} l${f1(sr * 0.5)} ${f1(-sr * 0.75)}" stroke="#2a3a5a" stroke-width="${SO.w(1.8)}"/>`); }
    // the hands, blued steel: the hour hand a spade at ten, the minute hand a long point at two
    const hand = (ang, len, wid, spade) => { const d = [Math.sin(ang) * rx / ry, -Math.cos(ang)], n = [-d[1], d[0]], p = k => [c[0] + d[0] * ry * len * k, c[1] + d[1] * ry * len * k];
      const pts = spade ? [[p(-0.15)[0] + n[0] * wid * 0.4, p(-0.15)[1] + n[1] * wid * 0.4], [p(0.62)[0] + n[0] * wid * 0.3, p(0.62)[1] + n[1] * wid * 0.3], [p(0.72)[0] + n[0] * wid, p(0.72)[1] + n[1] * wid], p(1), [p(0.72)[0] - n[0] * wid, p(0.72)[1] - n[1] * wid], [p(0.62)[0] - n[0] * wid * 0.3, p(0.62)[1] - n[1] * wid * 0.3], [p(-0.15)[0] - n[0] * wid * 0.4, p(-0.15)[1] - n[1] * wid * 0.4]]
        : [[p(-0.18)[0] + n[0] * wid, p(-0.18)[1] + n[1] * wid], p(1), [p(-0.18)[0] - n[0] * wid, p(-0.18)[1] - n[1] * wid]];
      f.raw(`<path d="${SO.pd(pts)}" fill="#243452" stroke="${INK}" stroke-width="${SO.w(1.4)}" stroke-linejoin="round"/>`); };
    hand(-Math.PI / 3, 0.46, SO.w(5), true); hand(Math.PI / 3, 0.66, SO.w(3), false);
    f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(4)}" fill="#243452" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`);
    // wear: a hairline crack across the enamel; the bezel rubbed bright at the top where the thumb opens it
    SO.line(f, [[c[0] - rx * 0.6, c[1] + ry * 0.2], [c[0] - rx * 0.35, c[1] + ry * 0.28], [c[0] - rx * 0.1, c[1] + ry * 0.25]], 1, '#5a5040', { op: 0.7 });
    SO.line(f, ellP(c, rx * 0.92, ry * 0.92, 0, 72).slice(50, 62), 3, '#fff4c8', { op: 0.7 });
    // the crystal: the window's light on it, a crisp highlight upper left
    f.raw(`<path d="${SO.sm(ellP(c, rx * 0.7, ry * 0.7, 0, 72).slice(40, 52), false)}" stroke="#ffffff" stroke-width="${SO.w(4)}" fill="none" opacity="0.6" stroke-linecap="round"/><ellipse cx="${f1(c[0] - rx * 0.35)}" cy="${f1(c[1] - ry * 0.45)}" rx="${SO.w(4)}" ry="${SO.w(3)}" fill="#fff" opacity="0.85"/>`);
  });
  return C.svg();
}

// ============================================================================================ 3. THE ROPE (water)
// Keelhaul: a coil of tarred hemp hauled up wet, its free end come over the coil and hanging, an iron cargo hook
// spliced into it, barnacles on the hook; water running off the coil and the hook.
function rope(id) {
  const C = floatSet(id, { seed: 321, size: 0.3, Yc: 0.12, look: 0.4, course: 'water', rot: -9 });
  const { P, raw, r } = C, t = 0.42, th = 0.024, turns = 4.3;
  const at = (A) => { const R = 0.13 - A / (2 * Math.PI) * 0.007, y = 0.03 + A / (2 * Math.PI) * th * 0.95; return [R * Math.cos(A), y - R * t * Math.sin(A)]; };   // sin + : toward us
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), hemp = SO.mat('#4e3e26', 'matte', { lit: '#8a7450' }), wd = th * u;
    const piece = (A0, A1) => { const pts = []; for (let k = 0; k <= 14; k++) pts.push(q(...at(A0 + (A1 - A0) * k / 14))); ropeAt(f, pts, wd, hemp, { wet: true }); };
    const Amax = turns * Math.PI * 2;
    // the back halves of each turn, bottom to top, then the front halves
    for (let A = Math.PI; A < Amax; A += Math.PI * 2) piece(A, Math.min(A + Math.PI, Amax));
    for (let A = 0; A < Amax; A += Math.PI * 2) piece(A, Math.min(A + Math.PI, Amax));
    // the free end: off the top turn, over the front of the coil and down past its foot
    const e0 = at(Amax), end = [q(...e0), q(e0[0] + 0.02, e0[1] - 0.05), q(0.07, 0.02), q(0.06, -0.03)];
    ropeAt(f, end, wd, hemp, { wet: true });
    // a strand of weed caught in the lay, hanging off the coil's front
  });
  // the hanging end, plumb under its turn off the coil; the eye spliced round an iron thimble, the hook in it
  C.layer('fx'); const k = C.K(C.Z), a = C.rotPt(P(0.06, -0.03, C.Z)), b = [a[0] + 3, a[1] + k * 0.05], w = th * k;
  const seg = [a, [a[0] + 2, (a[1] + b[1]) / 2], b];
  let s = inkLine(seg, w, '#4e3e26', { ink: 4 }) + `<path d="M${f1(a[0] - w * 0.25)} ${f1(a[1] + 4)} L${f1(b[0] - w * 0.2)} ${f1(b[1] - 6)}" stroke="#8a7450" stroke-width="${f1(w * 0.2)}" opacity="0.7"/>`;
  for (let y = a[1] + 6; y < b[1] - 10; y += w * 0.55) s += `<path d="M${f1(a[0] - w * 0.42)} ${f1(y)} q${f1(w * 0.4)} ${f1(w * 0.15)} ${f1(w * 0.84)} ${f1(w * 0.4)}" stroke="${INK}" stroke-width="2.2" fill="none" opacity="0.75"/>`;
  // the splice's tucks narrowing into the eye, the thimble, the hook
  const th0 = [b[0], b[1] + 8], tr = k * 0.022;
  s += `<path d="M${f1(th0[0])} ${f1(th0[1] - tr * 0.3)} C${f1(th0[0] - tr * 1.3)} ${f1(th0[1] + tr * 0.6)} ${f1(th0[0] - tr * 0.8)} ${f1(th0[1] + tr * 2)} ${f1(th0[0])} ${f1(th0[1] + tr * 2.1)} C${f1(th0[0] + tr * 0.8)} ${f1(th0[1] + tr * 2)} ${f1(th0[0] + tr * 1.3)} ${f1(th0[1] + tr * 0.6)} ${f1(th0[0])} ${f1(th0[1] - tr * 0.3)} Z" fill="none" stroke="${INK}" stroke-width="13"/><path d="M${f1(th0[0])} ${f1(th0[1] - tr * 0.3)} C${f1(th0[0] - tr * 1.3)} ${f1(th0[1] + tr * 0.6)} ${f1(th0[0] - tr * 0.8)} ${f1(th0[1] + tr * 2)} ${f1(th0[0])} ${f1(th0[1] + tr * 2.1)} C${f1(th0[0] + tr * 0.8)} ${f1(th0[1] + tr * 2)} ${f1(th0[0] + tr * 1.3)} ${f1(th0[1] + tr * 0.6)} ${f1(th0[0])} ${f1(th0[1] - tr * 0.3)} Z" fill="none" stroke="#4a4a4e" stroke-width="8"/>`;
  const h0 = [th0[0], th0[1] + tr * 2.1], hk = [[h0[0], h0[1]], [h0[0], h0[1] + k * 0.05], [h0[0] - k * 0.006, h0[1] + k * 0.085], [h0[0] - k * 0.04, h0[1] + k * 0.09], [h0[0] - k * 0.05, h0[1] + k * 0.065]];
  s += inkLine(hk, 13, '#4a4a4e', { ink: 5 }) + `<path d="${SO.sm(hk.slice(0, 4), false)}" transform="translate(-3,-1)" stroke="#9a9a9a" stroke-width="3" fill="none" opacity="0.7"/>`;
  s += `<path d="M${f1(h0[0] - k * 0.052)} ${f1(h0[1] + k * 0.052)} L${f1(h0[0] - k * 0.046)} ${f1(h0[1] + k * 0.03)} L${f1(h0[0] - k * 0.04)} ${f1(h0[1] + k * 0.05)} Z" fill="#4a4a4e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // water off the coil's foot and the hook's bend, falling
  for (const [x, y, n] of [[-0.09, 0.0, 2], [0.0, -0.025, 3], [0.11, 0.01, 1]]) { const p = C.rotPt(P(x, y, C.Z)); for (let j = 0; j < n; j++) s += drop([p[0] + j * 2, p[1] + 14 + j * 26], '#7aa4c4'); }
  { const wd0 = C.rotPt(P(-0.06, 0.005, C.Z)); s += inkLine([wd0, [wd0[0] + 3, wd0[1] + 30], [wd0[0], wd0[1] + 62]], 5, '#3e5a34', { ink: 3 }); }
  s += drop([h0[0] - k * 0.006, h0[1] + k * 0.105], '#7aa4c4') + drop([h0[0] - k * 0.006, h0[1] + k * 0.14], '#7aa4c4', 0.8);
  raw(s);
  return C.svg();
}

// ============================================================================================ 4. THE FEATHER
// Light Feet: a goose's flight feather drifting, its wide trailing vane barred, the leading vane narrow; the barbs
// parted in two places, down at its foot, the hollow quill cut clean.
function feather(id) {
  const C = floatSet(id, { seed: 331, size: 0.34, Yc: 0.17, look: 0.0, rot: 52 });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u);
    const F = featherAt(f, q(0, 0.0), q(0.0, 0.34), { wide: 0.13, narrow: 0.055, strip: 0.17, bars: 0, splits: [[0.52, 1], [0.74, 1], [0.6, -1]], col: '#8e887a', colD: '#635c50', lit: '#dcd6c4', bend: -0.05 });
    // the cut end of the quill: its open hollow
    const a = q(0, 0.0); f.raw(`<ellipse cx="${f1(a[0])}" cy="${f1(a[1])}" rx="${f1(0.006 * u)}" ry="${f1(0.0028 * u)}" fill="#3a3024" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`);
  });
  return C.svg();
}

// ============================================================================================ 5. THE LOOKING GLASS (void)
// Looking Glass: an oval glass in a carved oak frame, a gilt bead inside the frame, a carved crest; it hangs on a cord.
// The silvering has failed in brown spots round its edge; the void has bored a hole through it, the glass starred out.
function lookingGlass(id) {
  const C = floatSet(id, { seed: 341, size: 0.48, Yc: 0.21, look: 0.0, course: 'void', rot: 0 });
  const { P, raw, r } = C, cx = 0, cy = 0.2, RX = 0.15, RY = 0.19;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), oak = SO.mat('#5a3e26', 'matte', { lit: '#a07e52' }), gilt = SO.mat('#8a6a30', 'metal', { lit: '#f0d088' }), c = q(cx, cy);
    // the cord up out of the picture from two rings on the crest
    for (const sx of [-1, 1]) f.raw(inkLine([q(sx * 0.05, 0.43), q(sx * 0.026, 0.5), q(0, 0.57)], SO.w(4), '#8a6a48', { ink: SO.w(3), straight: true }));
    { const n0 = q(0, 0.575); SO.tube(f, p => p, [[n0[0] - SO.w(2), n0[1] + SO.w(4)], [n0[0] + SO.w(10), n0[1] - SO.w(6)]], SO.w(6), SO.MAT.darkIron(), { straight: true }); f.raw(`<ellipse cx="${f1(n0[0] + SO.w(10))}" cy="${f1(n0[1] - SO.w(6))}" rx="${SO.w(6)}" ry="${SO.w(7)}" fill="#4a4a4e" stroke="${INK}" stroke-width="${SO.w(2)}"/>`); }
    const outer = ellP(c, RX * u, RY * u, 0, 90), inner = ellP(c, RX * u * 0.76, RY * u * 0.8, 0, 90);
    // the crest: a carved shell over the top of the frame, its ribs fanning
    { const b = q(0, 0.38), w2 = 0.07 * u, h2 = 0.06 * u, sh = [[b[0] - w2, b[1] + h2 * 0.2], [b[0] - w2 * 0.8, b[1] - h2 * 0.5], [b[0] - w2 * 0.3, b[1] - h2 * 0.95], [b[0] + w2 * 0.3, b[1] - h2 * 0.95], [b[0] + w2 * 0.8, b[1] - h2 * 0.5], [b[0] + w2, b[1] + h2 * 0.2]];
      SO.slab(f, sh, [SO.w(10), SO.w(-4)], oak, { frontLum: 0.75, smooth: true });
      for (let k = 0; k <= 6; k++) { const a = Math.PI * (0.12 + 0.76 * k / 6), e = [b[0] - Math.cos(a) * w2 * 0.85, b[1] + h2 * 0.15 - Math.sin(a) * h2 * 0.9]; f.raw(`<path d="M${f1(b[0])} ${f1(b[1] + h2 * 0.15)} L${f1(e[0])} ${f1(e[1])}" stroke="${INK}" stroke-width="${SO.w(2.2)}" opacity="0.8"/>`); }
      for (const sx of [-1, 1]) SO.tube(f, p => p, ellP(q(sx * 0.05, 0.42), 0.008 * u, 0.01 * u, 0, 16).concat([ellP(q(sx * 0.05, 0.42), 0.008 * u, 0.01 * u, 0, 16)[0]]), SO.w(4), SO.MAT.darkIron()); }
    // the frame with its depth at the right; a groove round it, carved leaves at the quarters
    SO.slab(f, outer, [SO.w(16), SO.w(-5)], oak, { frontLum: 0.72, smooth: true });
    f.raw(`<path d="${SO.sm(ellP(c, RX * u * 0.9, RY * u * 0.92, 0, 90))}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.2)}" opacity="0.75"/><path d="${SO.sm(ellP([c[0] - SO.w(1.5), c[1] - SO.w(1.5)], RX * u * 0.9, RY * u * 0.92, 0, 90).slice(50, 80), false)}" fill="none" stroke="${oak.lit}" stroke-width="${SO.w(1.6)}" opacity="0.7"/>`);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const p = [c[0] + Math.cos(a) * RX * u * 0.88, c[1] + Math.sin(a) * RY * u * 0.9]; for (const s2 of [-1, 1]) f.raw(`<ellipse cx="${f1(p[0] + Math.sin(a) * s2 * SO.w(9))}" cy="${f1(p[1] - Math.cos(a) * s2 * SO.w(9))}" rx="${SO.w(9)}" ry="${SO.w(4)}" transform="rotate(${f1((a * 180 / Math.PI) + 90 + s2 * 30)} ${f1(p[0] + Math.sin(a) * s2 * SO.w(9))} ${f1(p[1] - Math.cos(a) * s2 * SO.w(9))})" fill="${oak.mid}" stroke="${INK}" stroke-width="${SO.w(1.8)}"/>`); }
    // the glass: the room in it, dim; the brown foxing round its edge; the window's light across it
    const dIn = SO.sm(inner), clip = SO.clipTo(f, dIn); let g = `<path d="${dIn}" fill="#4e5560"/>`;
    g += `<path d="M${f1(c[0] - RX * u)} ${f1(c[1] + RY * u * 0.25)} Q${f1(c[0])} ${f1(c[1] + RY * u * 0.15)} ${f1(c[0] + RX * u)} ${f1(c[1] + RY * u * 0.3)} L${f1(c[0] + RX * u)} ${f1(c[1] + RY * u)} L${f1(c[0] - RX * u)} ${f1(c[1] + RY * u)} Z" fill="#2e2a28"/>`;
    g += `<path d="${SO.pd([[c[0] - RX * u * 0.75, c[1] - RY * u * 0.1], [c[0] - RX * u * 0.2, c[1] - RY * u * 0.85], [c[0] + RX * u * 0.05, c[1] - RY * u * 0.85], [c[0] - RX * u * 0.55, c[1] + RY * u * 0.05]])}" fill="#c8ccc8" opacity="0.35"/><path d="${SO.pd([[c[0] - RX * u * 0.45, c[1] + RY * u * 0.1], [c[0] + RX * u * 0.1, c[1] - RY * u * 0.7], [c[0] + RX * u * 0.17, c[1] - RY * u * 0.7], [c[0] - RX * u * 0.38, c[1] + RY * u * 0.12]])}" fill="#e8ecea" opacity="0.4"/>`;
    for (let k = 0; k < 16; k++) { const a = r() * Math.PI * 2, p = [c[0] + Math.cos(a) * RX * u * 0.72, c[1] + Math.sin(a) * RY * u * 0.76], rr = SO.w(6 + r() * 9); g += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rr)}" ry="${f1(rr * 0.8)}" fill="#5a4630" opacity="0.7"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rr * 0.45)}" ry="${f1(rr * 0.35)}" fill="#2a1e12" opacity="0.7"/>`; }
    f.raw(`<g ${clip}>${g}</g><path d="${dIn}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
    // the gilt bead between the glass and the frame
    for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2, p = [c[0] + Math.cos(a) * RX * u * 0.8, c[1] + Math.sin(a) * RY * u * 0.84], worn = false; f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${SO.w(5.5)}" fill="${worn ? oak.mid : gilt.mid}" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>${worn ? '' : `<circle cx="${f1(p[0] - SO.w(1.6))}" cy="${f1(p[1] - SO.w(1.6))}" r="${SO.w(2)}" fill="${gilt.lit}"/>`}`); }
  });
  // the void's hole through the glass, the glass starred out from it in cracks to the frame
  C.layer('fxr'); const hx = cx + 0.045, hy = cy + 0.035;
  raw(voidHole(C, hx, hy, C.Z - 0.001, 0.024, 0.028, '#9ab0b0', 11, true));
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + r() * 0.4, pts = [P(hx + Math.cos(a) * 0.03, hy + Math.sin(a) * 0.034, C.Z)]; let x = hx + Math.cos(a) * 0.03, y = hy + Math.sin(a) * 0.034;
    for (let j = 0; j < 4; j++) { const a2 = a + (r() - 0.5) * 0.5, st = 0.02 + r() * 0.02, nx = x + Math.cos(a2) * st, ny = y + Math.sin(a2) * st; if (((nx - cx) / (RX * 0.74)) ** 2 + ((ny - cy) / (RY * 0.78)) ** 2 > 1) break; x = nx; y = ny; pts.push(P(x, y, C.Z)); }
    if (pts.length > 1) raw(`<path d="${SO.pd(pts, false)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="${SO.pd(pts.map(p => [p[0] - 1.5, p[1] - 1.5]), false)}" fill="none" stroke="#e8f0f0" stroke-width="1.2" opacity="0.7"/>`); }
  return C.svg();
}

// ============================================================================================ 6. VERMILION (void)
// A squat glazed stoneware inkpot of vermilion, a cut goose quill standing in it; the void has bored through the pot's
// belly and the red ink pours out of the hole, straight down.
function inkpot(id) {
  const C = floatSet(id, { seed: 351, size: 0.32, Yc: 0.14, look: 0.3, course: 'void', rot: 7 });
  const { P, raw, r } = C, t = 0.3, HOLE = [0.04, 0.03];
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), ware = SO.mat('#4a3426', 'metal', { lit: '#b08a6a', hatch: 0.4 });
    const prof = [[0.03, 0.125], [0.035, 0.12], [0.03, 0.11], [0.034, 0.1], [0.06, 0.088], [0.082, 0.065], [0.088, 0.04], [0.084, 0.015], [0.078, 0.004], [0.08, 0]];
    const rAt = yy => { for (let i = 0; i < prof.length - 1; i++) { const [ra, ya] = prof[i], [rb, yb] = prof[i + 1]; if (yy <= ya && yy >= yb) return ra + (rb - ra) * (ya - yy) / (ya - yb); } return 0.08; };
    const b = SO.lathe(f, p => p, prof.map(([rr, y]) => q(rr, y)), { mat: ware, t, top: 'open', lip: SO.w(5), inside: '#1a0a08', fill: { d: SO.w(7), k: 0.92, col: '#b02818', hi: '#f07858' } });
    // a band of slip-trailed dots on the shoulder, the glaze run thick into a roll at the foot
    for (let k = -6; k <= 6; k++) { const x = k / 7, p = b.front(x, rAt(0.08) * u, -0.08 * u); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(SO.w(3.4) * Math.sqrt(1 - x * x) + SO.w(1))}" fill="#d8c8a0" stroke="${INK}" stroke-width="${SO.w(1.2)}"/>`); }
    SO.line(f, Array.from({ length: 21 }, (_, i) => b.front(-1 + i / 10, rAt(0.012) * u, -0.012 * u)), 4, '#2a1a10', { op: 0.6 });
    // ink run over the lip at the front and down the shoulder
    { const pts = []; for (let k = 0; k <= 7; k++) { const yy = 0.122 - k * 0.006; pts.push(b.front(-0.3 + k * 0.01, (rAt(yy) + 0.002) * u, -yy * u)); } const tr = `transform="rotate(${f1(-(C.turn || 0))} ${f1(pts[0][0])} ${f1(pts[0][1])})"`; f.raw(`<path d="${SO.sm(pts, false)}" ${tr} stroke="${INK}" stroke-width="${SO.w(8)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" ${tr} stroke="#a02010" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/>`); }
    // the void's hole bored into the belly: ragged, black, its rim edged violet, the ink welling at its lower lip
    { const c = b.front(0.45, rAt(HOLE[1]) * u, -HOLE[1] * u), pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, m2 = 1 + 0.2 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7); pts.push([c[0] + Math.cos(a) * 0.016 * u * m2 * 0.8, c[1] + Math.sin(a) * 0.014 * u * m2]); }
      f.raw(`<path d="${SO.sm(pts)}" fill="#08040c" stroke="${INK}" stroke-width="${SO.w(3)}"/><path d="${SO.sm(pts.slice(11, 19), false)}" stroke="#8a6ab0" stroke-width="${SO.w(2)}" fill="none"/><path d="${SO.sm(pts.slice(2, 9), false)}" stroke="#a02010" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/>`); }
    // the quill standing in the ink, leaning back on the far lip: from the surface up out of the mouth
    const e = q(-0.006, 0.125 - SO.w(7) / u - 0.004), tip = q(0.1, 0.34);
    f.raw(`<path d="${ellD(e, SO.w(12), SO.w(12) * t)}" fill="none" stroke="#f07858" stroke-width="${SO.w(1.6)}" opacity="0.8"/>`);
    const F = featherAt(f, e, tip, { wide: 0.1, narrow: 0.045, strip: 0.4, bars: 0, col: '#c8c0ac', colD: '#8a8270', lit: '#f0ead8', bend: 0.03, down: 0 });
    // the nib stained red up from the ink
    { const a = F.rach(0.0), b2 = F.rach(0.06); f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#a02010" stroke-width="${SO.w(5)}" stroke-linecap="round"/>`); }
  });
  // the stream from the void's hole in the belly, straight down, breaking into drops
  C.layer('fx'); const k = C.K(C.Z), h = C.rotPt(P(HOLE[0], HOLE[1] - 0.012, C.Z));
  raw(`<path d="M${f1(h[0] - 5)} ${f1(h[1])} Q${f1(h[0] - 3)} ${f1(h[1] + 24)} ${f1(h[0] - 2.4)} ${f1(h[1] + k * 0.05)} L${f1(h[0] + 2.4)} ${f1(h[1] + k * 0.05)} Q${f1(h[0] + 3)} ${f1(h[1] + 24)} ${f1(h[0] + 5)} ${f1(h[1])} Z" fill="#a02010" stroke="${INK}" stroke-width="2.4"/><path d="M${f1(h[0] - 2)} ${f1(h[1] + 4)} L${f1(h[0] - 1.4)} ${f1(h[1] + k * 0.045)}" stroke="#f07858" stroke-width="1.4" opacity="0.8"/>`);
  for (let j = 0; j < 2; j++) raw(drop([h[0], h[1] + k * 0.05 + 14 + j * 20], '#a02010', 1 - j * 0.2));
  return C.svg();
}

// ============================================================================================ 7. THE DREGS
// A green glass onion bottle drunk to its dregs: the wine's last dark inch lying level whichever way the bottle turns, a
// tide line where it stood higher, the kick-up in its base, the string rim at its mouth; its cork hangs on a cord.
function flask(id) {
  const C = floatSet(id, { seed: 361, size: 0.26, Yc: 0.12, look: 0.12, rot: 15 });
  const { P, raw } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), turn = C.turn || 0;
    const gl = [[0.02, 0.25], [0.025, 0.245], [0.025, 0.233], [0.019, 0.229], [0.017, 0.19], [0.021, 0.166], [0.045, 0.142], [0.07, 0.112], [0.078, 0.08], [0.075, 0.045], [0.066, 0.016], [0.058, 0.003], [0.05, 0]];
    const outline = [...gl.map(([rr, y]) => q(rr, y)), ...gl.slice().reverse().map(([rr, y]) => q(-rr, y))], dO = SO.sm(outline);
    const inner = [...gl.map(([rr, y]) => q(Math.max(0.008, rr - 0.005), y + (y < 0.01 ? 0.006 : 0))), ...gl.slice().reverse().map(([rr, y]) => q(-Math.max(0.008, rr - 0.005), y + (y < 0.01 ? 0.006 : 0)))], dI = SO.sm(inner);
    // the glass: the far wall's green seen through, darker at its edges where it is thick
    f.raw(`<path d="${dO}" fill="#3e5a34" opacity="0.55"/><path d="${dI}" fill="#6a8a58" opacity="0.35"/>`);
    // the dregs: level in the world (turned back against the bottle's own turn); the tide line above where it stood
    const lv = q(0, 0.032), clip = SO.clipTo(f, dI);
    f.raw(`<g ${clip}><g transform="rotate(${f1(-turn)} ${f1(lv[0])} ${f1(lv[1])})"><rect x="${f1(lv[0] - 0.2 * u)}" y="${f1(lv[1])}" width="${f1(0.4 * u)}" height="${f1(0.2 * u)}" fill="#3a0c14"/>`
      + `<ellipse cx="${f1(lv[0])}" cy="${f1(lv[1])}" rx="${f1(0.08 * u)}" ry="${f1(0.012 * u)}" fill="#6a1a22"/><path d="M${f1(lv[0] - 0.06 * u)} ${f1(lv[1] - SO.w(1))} Q${f1(lv[0] - 0.02 * u)} ${f1(lv[1] - 0.008 * u)} ${f1(lv[0] + 0.02 * u)} ${f1(lv[1] - 0.009 * u)}" stroke="#c86070" stroke-width="${SO.w(2)}" fill="none" opacity="0.7"/>`
      + `<path d="M${f1(lv[0] - 0.2 * u)} ${f1(lv[1] - 0.05 * u)} L${f1(lv[0] + 0.2 * u)} ${f1(lv[1] - 0.05 * u)}" stroke="#4a1a1e" stroke-width="${SO.w(3)}" opacity="0.5"/></g></g>`);
    // the kick-up in the base, seen through the dregs
    f.raw(`<path d="M${q(-0.045, 0.004).join(' ')} Q${q(0, 0.06).join(' ')} ${q(0.045, 0.004).join(' ')}" fill="none" stroke="#1a2a14" stroke-width="${SO.w(4)}"/><path d="M${q(-0.03, 0.012).join(' ')} Q${q(-0.01, 0.045).join(' ')} ${q(0.01, 0.042).join(' ')}" fill="none" stroke="#a8c098" stroke-width="${SO.w(2)}" opacity="0.6"/>`);
    // the outline, the string rim, the highlights of the window on the shoulder and the body
    f.raw(`<path d="${dO}" fill="none" stroke="${INK}" stroke-width="${SO.w(4.4)}" stroke-linejoin="round"/>`);
    f.raw(`<path d="${SO.pd([q(-0.025, 0.24), q(0.025, 0.24)], false)}" stroke="#a8c098" stroke-width="${SO.w(3)}"/><path d="${SO.pd([q(-0.025, 0.233), q(0.025, 0.233)], false)}" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
    SO.line(f, [q(-0.035, 0.145), q(-0.058, 0.12), q(-0.068, 0.09)], 5, '#eef4e8', { op: 0.75 }); SO.line(f, [q(-0.068, 0.07), q(-0.062, 0.04)], 3, '#eef4e8', { op: 0.5 }); SO.line(f, [q(0.06, 0.1), q(0.064, 0.07)], 2.2, '#c8dcc0', { op: 0.5 });
    SO.line(f, [q(-0.012, 0.225), q(-0.012, 0.195)], 2.6, '#eef4e8', { op: 0.6 });
    // the cork pushed back in, standing proud of the mouth, stained dark at its foot; the cord tied over it to the neck
    { const c0 = q(0, 0.25), cw = 0.019 * u, ch = 0.03 * u; f.raw(`<path d="M${f1(c0[0] - cw * 0.9)} ${f1(c0[1] + SO.w(4))} L${f1(c0[0] - cw)} ${f1(c0[1] - ch)} L${f1(c0[0] + cw)} ${f1(c0[1] - ch)} L${f1(c0[0] + cw * 0.9)} ${f1(c0[1] + SO.w(4))} Z" fill="#a8885a" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><path d="M${f1(c0[0] - cw * 0.92)} ${f1(c0[1] - ch * 0.2)} L${f1(c0[0] + cw * 0.92)} ${f1(c0[1] - ch * 0.2)} L${f1(c0[0] + cw * 0.9)} ${f1(c0[1] + SO.w(3))} L${f1(c0[0] - cw * 0.9)} ${f1(c0[1] + SO.w(3))} Z" fill="#5a1a22"/><ellipse cx="${f1(c0[0])}" cy="${f1(c0[1] - ch)}" rx="${f1(cw)}" ry="${f1(cw * 0.32)}" fill="#c8a878" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
      for (let j = 0; j < 6; j++) f.raw(`<circle cx="${f1(c0[0] - cw * 0.6 + j * cw * 0.24)}" cy="${f1(c0[1] - ch * (0.45 + (j % 3) * 0.15))}" r="${SO.w(1.8)}" fill="#5a4024"/>`);
      for (const sx of [-1, 1]) f.raw(inkLine([q(sx * 0.018, 0.202), q(sx * 0.024, 0.24), q(sx * 0.008, 0.282)], SO.w(2.6), '#a08a5a', { ink: SO.w(2.4) })); f.raw(inkLine([q(-0.008, 0.282), q(0.008, 0.282)], SO.w(2.6), '#a08a5a', { ink: SO.w(2.4) })); }
    // the cord tied round the neck: its turns across the front
    for (const y of [0.198, 0.206]) f.raw(`<path d="M${q(-0.018, y).join(' ')} Q${q(0, y - 0.004).join(' ')} ${q(0.018, y).join(' ')}" stroke="${INK}" stroke-width="${SO.w(5)}" fill="none"/><path d="M${q(-0.018, y).join(' ')} Q${q(0, y - 0.004).join(' ')} ${q(0.018, y).join(' ')}" stroke="#a08a5a" stroke-width="${SO.w(2.6)}" fill="none"/>`);
  });
  return C.svg();
}

// ============================================================================================ 8. THE SHEARS
// Deadhead: a pair of bow shears, one bar of steel forged into two blades and the spring bow that opens them; the bevels
// bright from the whetstone, the bow rusted, the grips bound in cord. A spent rose head falls, its stem cut clean.
function shears(id) {
  const C = floatSet(id, { seed: 371, size: 0.34, Yc: 0.16, look: 0.0, rot: -20 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), st = SO.mat('#55585c', 'metal', { lit: '#c4c8ca' }), st2 = SO.mat('#46484c', 'metal', { lit: '#9a9ea2' });
    const blade = (tip, heelIn, heelOut, mt, lum, front) => {
      const pts = [tip, heelIn, heelOut]; SO.face(f, [tip, [lerp(heelIn, heelOut, 0.5)[0], lerp(heelIn, heelOut, 0.5)[1]], heelOut], mt, { lum });
      // the bevel along the cutting edge, ground bright
      const bev = [tip, heelIn, lerp(heelIn, heelOut, 0.35), lerp(tip, heelOut, 0.12)]; SO.face(f, bev, mt, { lum: front ? 0.95 : 0.7 });
      SO.line(f, [lerp(tip, heelIn, 0.08), lerp(tip, heelIn, 0.92)], 1.6, '#f4f6f6', { op: front ? 0.8 : 0.4, straight: true });
      f.raw(`<path d="${SO.pd(pts)}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round"/>`); };
    // the bow first (it is behind the grips at its ends), then the back blade and its grip, then the front ones
    SO.tube(f, p => p, [q(-0.024, 0.24), q(-0.042, 0.28), q(-0.027, 0.318), q(0.0, 0.332), q(0.027, 0.318), q(0.042, 0.28), q(0.024, 0.24)], SO.w(14), st2);
    for (const [x, y] of [[-0.036, 0.3], [0.022, 0.325], [0.04, 0.27]]) { const c = q(x, y); f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${SO.w(6)}" ry="${SO.w(4)}" fill="#7a3a18" opacity="0.75"/>`); }
    const grip = (x0, x1, mt) => { SO.slab(f, [q(x0 - 0.007, 0.162), q(x0 + 0.007, 0.162), q(x1 + 0.007, 0.244), q(x1 - 0.007, 0.244)], [SO.w(4), SO.w(-3)], mt, { frontLum: 0.6 });
      for (let k = 0; k < 10; k++) { const y = 0.176 + k * 0.0062, x = x0 + (x1 - x0) * (y - 0.162) / 0.082; f.raw(`<path d="M${q(x - 0.0085, y).join(' ')} L${q(x + 0.0085, y + 0.005).join(' ')}" stroke="${INK}" stroke-width="${SO.w(5)}"/><path d="M${q(x - 0.0085, y).join(' ')} L${q(x + 0.0085, y + 0.005).join(' ')}" stroke="#8a7048" stroke-width="${SO.w(3)}"/>`); } };
    grip(0.017, 0.024, st2); blade(q(0.047, 0.008), q(0.003, 0.162), q(0.035, 0.166), st2, 0.5, false);
    grip(-0.017, -0.024, st); blade(q(-0.052, 0.0), q(0.0, 0.16), q(-0.035, 0.166), st, 0.75, true);
    // green sap dried on the front blade's edge by the heel, a nick in the edge
    SO.line(f, [q(-0.012, 0.12), q(-0.006, 0.138)], 4, '#4a5a2a', { op: 0.8, straight: true });
    { const p0 = q(-0.031, 0.064); f.flat([[p0[0], p0[1]], [p0[0] - SO.w(7), p0[1] - SO.w(3)], [p0[0] - SO.w(1), p0[1] + SO.w(7)]], '#1a1a1e'); }
  });
  // the rose head falling from between the blades: brown petals crumpled round its heart, the stem cut slantwise
  C.layer('fx'); const k = C.K(C.Z), c0 = C.rotPt(P(-0.002, 0.02, C.Z)), c = [c0[0] - 4, c0[1] + k * 0.045];
  let s = inkLine([[c[0] + 2, c[1] - 10], [c[0] + 10, c[1] - k * 0.04]], 6, '#5a5a2a', { ink: 3 }) + `<ellipse cx="${f1(c[0] + 10)}" cy="${f1(c[1] - k * 0.04)}" rx="3.4" ry="1.8" fill="#c8c890" stroke="${INK}" stroke-width="1.4"/>`;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, d = 14 + (i % 3) * 5, p = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * 0.8]; s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="17" ry="11" transform="rotate(${f1(a * 57.3)} ${f1(p[0])} ${f1(p[1])})" fill="${i % 2 ? '#5a4030' : '#4a3426'}" stroke="${INK}" stroke-width="2"/><path d="M${f1(p[0] - 8)} ${f1(p[1])} q8 -5 16 0" transform="rotate(${f1(a * 57.3)} ${f1(p[0])} ${f1(p[1])})" stroke="#2a1a12" stroke-width="1.6" fill="none"/>`; }
  s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="11" fill="#2e2018" stroke="${INK}" stroke-width="2"/><path d="M${f1(c[0] - 4)} ${f1(c[1] - 2)} q4 -4 8 0" stroke="#8a4a34" stroke-width="2" fill="none"/>`;
  for (const [dx, dy, a] of [[-26, 60, 30], [18, 96, -40]]) s += `<ellipse cx="${f1(c[0] + dx)}" cy="${f1(c[1] + dy)}" rx="10" ry="5.5" transform="rotate(${a} ${f1(c[0] + dx)} ${f1(c[1] + dy)})" fill="#5a4030" stroke="${INK}" stroke-width="1.8"/>`;
  raw(s);
  return C.svg();
}

// ============================================================================================ 9. THE PLUMB BOB
// Steady Hand: a turned brass plumb bob hanging dead still on its line, the steel point under it; the cap screwed in,
// knurled, the line knotted through it; the brass dark with handling but rubbed bright round its shoulder.
function plumb(id) {
  const C = floatSet(id, { seed: 381, size: 0.25, Yc: 0.12, look: 0.1, rot: 0, hang: true });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), br = SO.mat('#7e6232', 'metal', { lit: '#e4c886' }), steel = SO.mat('#5a5c60', 'metal', { lit: '#c8cacc' }), t = 0.14;
    f.raw(inkLine([q(0, 0.16), q(0, 0.6)], SO.w(4), '#b8a478', { ink: SO.w(3), straight: true }));
    const prof = [[0.008, 0.175], [0.013, 0.172], [0.014, 0.16], [0.011, 0.156], [0.017, 0.152], [0.017, 0.142], [0.013, 0.138], [0.031, 0.122], [0.037, 0.103], [0.037, 0.086], [0.031, 0.062], [0.019, 0.036], [0.009, 0.019]];
    const b = SO.lathe(f, p => p, prof.map(([rr, y]) => q(rr, y)), { mat: br, t, top: 'flat' });
    SO.lathe(f, p => p, [[0.009, 0.02], [0.005, 0.009], [0.0008, 0.0]].map(([rr, y]) => q(rr, y)), { mat: steel, t, top: null });
    for (const [ya, yb] of [[0.1, 0.104], [0.083, 0.087]]) SO.band(f, p => p, prof.map(([rr, y]) => q(rr, y)), -ya * u, -yb * u, { mat: br, t, dr: SO.w(2) });
    // the knurling on the cap, the cap's joint, the knot on top
    for (let k = -5; k <= 5; k++) { const x = k / 6, a = b.front(x, 0.0172 * u, -0.151 * u), c2 = b.front(x, 0.0172 * u, -0.143 * u); f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c2[0])} ${f1(c2[1])}" stroke="${INK}" stroke-width="${SO.w(1.4)}" opacity="${f1(0.9 - x * x * 0.5)}"/>`); }
    f.raw(`<ellipse cx="${q(0, 0.18)[0]}" cy="${q(0, 0.18)[1]}" rx="${SO.w(6)}" ry="${SO.w(4)}" fill="#b8a478" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
    // wear: rubbed bright on the shoulder, darkened in the waist; the point's tip a little rusted
    SO.line(f, Array.from({ length: 9 }, (_, i) => b.front(-0.75 + i * 0.12, 0.034 * u, -0.113 * u)), 3, '#fff0c0', { op: 0.65 });
    f.raw(`<ellipse cx="${q(0.003, 0.004)[0]}" cy="${q(0.003, 0.004)[1]}" rx="${SO.w(4)}" ry="${SO.w(5)}" fill="#7a3a18" opacity="0.6"/>`);
  });
  return C.svg();
}

// ============================================================================================ 10. THE LOAF
// Cellar Bread: a round rye loaf, its crust cracked in plates, the cross cut in its top opened in baking and floured,
// the side burst along its foot showing the crumb, the base scorched; crumbs falling from it.
function loaf(id) {
  const C = floatSet(id, { seed: 391, size: 0.19, Yc: 0.09, look: 0.2, rot: -10 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), t = 0.5, crust = '#7e4c22', dark = '#3a200e';
    const prof = [[0.0, 0.18], [0.045, 0.175], [0.08, 0.16], [0.106, 0.135], [0.122, 0.105], [0.13, 0.072], [0.128, 0.042], [0.12, 0.018], [0.108, 0.004], [0.1, 0.0]];
    // the outline seen from above: each section's ellipse, the highest above and the lowest below it
    const top = [], bot = []; for (let i = 0; i <= 60; i++) { const x = -0.13 + 0.26 * i / 60; let hi = -1, lo = 9; for (const [rr, y] of prof) { if (rr < Math.abs(x)) continue; const dz = Math.sqrt(rr * rr - x * x) * t; hi = Math.max(hi, y + dz); lo = Math.min(lo, y - dz); } top.push(q(x, hi)); bot.push(q(x, lo)); }
    const out = [...top, ...bot.reverse()], dO = SO.sm(out), clip = SO.clipTo(f, dO);
    const S = (th, rr, y) => q(rr * Math.cos(th), y - rr * t * Math.sin(th));   // th = PI/2: the front
    // the body, cel-shaded as the figures' parts are: lit to the upper left, the shade low and right, hatched
    part(f, out, crust, { shade: 0.5, hi: 0.14, inkW: 1.8, inkHeavy: 3.4 });
    let g = '';
    // the top browned darker and glossier where the oven was hottest; the lower side paler where it rose in the tin
    g += `<path d="${SO.sm(Array.from({ length: 30 }, (_, i) => S(i / 30 * Math.PI * 2, 0.085, 0.158)))}" fill="#5a3214" opacity="0.45"/>`;
    g += `<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => S(Math.PI * (0.1 + 0.8 * i / 20), 0.129, 0.06)), false)}" stroke="#b8844a" stroke-width="${f1(0.022 * u)}" fill="none" opacity="0.45"/>`;
    // the crust's cracked plates round the shoulder
    for (let k = 0; k < 30; k++) { const th = r() * Math.PI * 2, i = 2 + Math.floor(r() * 4), [rr, y] = prof[i], a = S(th, rr, y), b2 = S(th + (r() - 0.5) * 0.4, prof[i + 1][0], prof[i + 1][1]); if (Math.sin(th) < -0.3 && i > 3) continue; g += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="${dark}" stroke-width="${SO.w(2.4)}" opacity="0.8"/><path d="M${f1(a[0] - SO.w(1.6))} ${f1(a[1] - SO.w(1.6))} L${f1(b2[0] - SO.w(1.6))} ${f1(b2[1] - SO.w(1.6))}" stroke="#e8b878" stroke-width="${SO.w(1.2)}" opacity="0.6"/>`; }
    // the base scorched black round its foot
    g += `<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => S(Math.PI * i / 20, 0.113, 0.01)), false)}" stroke="#1a0e06" stroke-width="${f1(0.014 * u)}" fill="none"/>`;
    // the cross cut in the top, opened in baking: the pale crumb in each cut, one edge lifted into a dark ear, flour in it
    for (const th0 of [Math.PI / 4 + 0.15, Math.PI * 3 / 4 + 0.1]) { const pts = []; for (let i = 0; i <= 8; i++) { const v = -1 + i / 4, rr = Math.abs(v) * 0.08, y = 0.18 - Math.pow(Math.abs(v), 2) * 0.02, th = v < 0 ? th0 + Math.PI : th0; pts.push(S(th, rr, y)); }
      g += `<path d="${SO.sm(pts, false)}" stroke="${dark}" stroke-width="${f1(0.02 * u)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" stroke="#dcc08a" stroke-width="${f1(0.011 * u)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" stroke="#f4ecd8" stroke-width="${f1(0.004 * u)}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
      g += `<path d="${SO.sm(pts.map(p => [p[0] - SO.w(5), p[1] - SO.w(6)]), false)}" stroke="#2a1608" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/>`; }
    // flour dusted over the top, gathered in the cuts
    g += `<ellipse cx="${q(-0.01, 0.17)[0]}" cy="${q(-0.01, 0.17)[1]}" rx="${f1(0.06 * u)}" ry="${f1(0.06 * u * t)}" fill="#efe6d2" opacity="0.28"/>`;
    f.raw(`<g ${clip}>${g}</g>`);
  });
  C.layer('fx'); const k = C.K(C.Z);
  for (const [x, dy, s2] of [[-0.06, 0.035, 1], [0.03, 0.06, 0.8], [0.08, 0.03, 0.7], [-0.01, 0.085, 0.6]]) { const p0 = C.rotPt(P(x, 0.005, C.Z)), p = [p0[0], p0[1] + dy * k], w = 7 * s2; raw(`<path d="${SO.pd([[p[0] - w, p[1]], [p[0] - w * 0.3, p[1] - w * 0.8], [p[0] + w * 0.8, p[1] - w * 0.4], [p[0] + w * 0.6, p[1] + w * 0.6], [p[0] - w * 0.4, p[1] + w * 0.7]])}" fill="${x > 0 ? '#d8c090' : '#7a4a22'}" stroke="${INK}" stroke-width="1.8"/>`); }
  return C.svg();
}

// ============================================================================================ 11. BLACK WAX (void)
// A folded letter sealed with black wax over its cord; the seal's ring and device pressed in it, the wax squeezed out
// round the matrix. The void works out from the seal through the paper in dark veins and has eaten a hole beside it.
function letter(id) {
  const C = floatSet(id, { seed: 401, size: 0.2, Yc: 0.1, look: 0.0, course: 'void', rot: -14 });
  const { P, raw, r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), pap = SO.mat('#cdbb92', 'matte', { lit: '#efe2c0', grain: 0.08 }), wax = SO.mat('#26222a', 'metal', { lit: '#6a6474', hatch: 0.3 });
    // the packet, its thickness at the right and bottom; its edges browned with handling
    SO.slab(f, [q(-0.15, 0.2), q(0.15, 0.2), q(0.15, 0.0), q(-0.15, 0.0)], [SO.w(9), SO.w(7)], pap, { frontLum: 0.74 });
    f.raw(`<path d="${SO.pd([q(-0.15, 0.2), q(0.15, 0.2), q(0.15, 0.0), q(-0.15, 0.0)])}" fill="none" stroke="#8a6a3a" stroke-width="${SO.w(7)}" opacity="0.35"/>`);
    // the side folds and the flap brought down to a point over the middle, its shadow under its edges
    for (const sx of [-1, 1]) { SO.line(f, [q(sx * 0.1, 0.2), q(sx * 0.1, 0.0)], 2, '#8a7450', { op: 0.8, straight: true }); SO.line(f, [q(sx * 0.1 - 0.002, 0.2), q(sx * 0.1 - 0.002, 0.0)], 1.4, '#fff6e0', { op: 0.7, straight: true }); }
    const flap = [q(-0.15, 0.2), q(0.15, 0.2), q(0.02, 0.085), q(-0.02, 0.085)];
    f.raw(`<path d="${SO.pd(flap.map(p => [p[0] + SO.w(5), p[1] + SO.w(6)]))}" fill="#4a3a24" opacity="0.35"/>`);
    SO.face(f, flap, pap, { lum: 0.85, ink: SO.INKM });
    // a line of the sender's hand on the lower panel and a dog-eared corner
    for (const [y, x0, x1] of [[0.045, -0.08, 0.06], [0.028, -0.07, 0.02]]) { const pts = []; for (let x = x0; x <= x1; x += 0.004) pts.push(q(x, y + Math.sin(x * 900) * 0.004 + (Math.sin(x * 371) > 0.6 ? 0.006 : 0))); f.raw(`<path d="${SO.sm(pts, false)}" stroke="#2a1e14" stroke-width="${SO.w(2)}" fill="none" opacity="0.8"/>`); }
    SO.face(f, [q(0.15, 0.03), q(0.15, 0.0), q(0.12, 0.0)], pap, { lum: 0.55 });
    // the cord: across and down, under the seal
    for (const [a, b] of [[q(-0.15, 0.09), q(0.15, 0.09)], [q(0.0, 0.2), q(0.0, 0.0)]]) f.raw(inkLine([a, b], SO.w(4), '#7a2a1e', { ink: SO.w(3), straight: true }));
    // the seal: a pool of black wax, its rim squeezed out in lobes, a drip run from it; the matrix's ring and device in it
    const c = q(0.0, 0.088), pts = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, rr = 0.034 * u * (1 + 0.1 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 9)); pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
    f.raw(`<path d="${SO.sm([q(0.012, 0.06), q(0.02, 0.035), q(0.016, 0.028), q(0.008, 0.05)])}" fill="${wax.mid}" stroke="${INK}" stroke-width="${SO.w(2.4)}"/>`);
    SO.face(f, pts, wax, { lum: 0.62, smooth: true, ink: SO.INKM });
    f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.024 * u)}" fill="#141218" stroke="${wax.lit}" stroke-width="${SO.w(2)}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.024 * u)}" fill="none" stroke="${INK}" stroke-width="${SO.w(2.4)}" transform="translate(${SO.w(1.6)},${SO.w(1.6)})"/>`);
    { const R2 = 0.014 * u; f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R2)}" fill="none" stroke="${wax.lit}" stroke-width="${SO.w(2.2)}"/><path d="M${f1(c[0])} ${f1(c[1] - R2 * 0.8)} L${f1(c[0])} ${f1(c[1] + R2 * 0.8)} M${f1(c[0] - R2 * 0.8)} ${f1(c[1])} L${f1(c[0] + R2 * 0.8)} ${f1(c[1])}" stroke="${wax.lit}" stroke-width="${SO.w(2.6)}"/>`);
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; f.raw(`<circle cx="${f1(c[0] + Math.cos(a) * R2 * 1.4)}" cy="${f1(c[1] + Math.sin(a) * R2 * 1.4)}" r="${SO.w(1.6)}" fill="${wax.lit}"/>`); } }
    f.raw(`<path d="${SO.sm(pts.slice(17, 25), false)}" stroke="#a8a0b4" stroke-width="${SO.w(2.4)}" fill="none" opacity="0.8"/>`);
  });
  // the void out of the seal: veins darkening the paper, branching, and a hole eaten through it beside the seal
  C.layer('fxr'); let s = '';
  for (let i = 0; i < 7; i++) { let a = -0.4 + i * 0.95 + r() * 0.3, x = Math.cos(a) * 0.036, y = 0.088 + Math.sin(a) * 0.036; const pts = [P(x, y, C.Z)]; for (let j = 0; j < 5; j++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 0.012; y += Math.sin(a) * 0.012; if (Math.abs(x) > 0.14 || y < 0.01 || y > 0.19) break; pts.push(P(x, y, C.Z)); }
    s += `<path d="${SO.sm(pts, false)}" stroke="#2a1838" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="${SO.sm(pts, false)}" stroke="#6a4a8a" stroke-width="1.4" fill="none" opacity="0.7"/>`; }
  raw(s + voidHole(C, 0.06, 0.06, C.Z - 0.001, 0.02, 0.018, '#b8a47a', 17, true));
  return C.svg();
}

// ============================================================================================ 12. THE OLIPHANT (frost)
// North Wind: an ivory horn, carved in bands, brass-mounted at mouthpiece and bell, slung on its leather baldric; rime on
// it and icicles hanging off it, the north wind's snow driven out of its bell.
function oliphant(id) {
  const C = floatSet(id, { seed: 421, size: 0.34, Yc: 0.15, look: 0.0, course: 'frost', rot: -5 });
  const { P, raw, r } = C;
  const B = (s) => { const P0 = [-0.26, 0.2], P1 = [-0.12, 0.33], P2 = [0.14, 0.3], P3 = [0.25, 0.06], m = 1 - s; return [m * m * m * P0[0] + 3 * m * m * s * P1[0] + 3 * m * s * s * P2[0] + s * s * s * P3[0], m * m * m * P0[1] + 3 * m * m * s * P1[1] + 3 * m * s * s * P2[1] + s * s * s * P3[1]]; };
  const tg = s => { const a = B(Math.max(0, s - 0.005)), b = B(Math.min(1, s + 0.005)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const nr = s => { const t = tg(s); return [-t[1], t[0]]; };   // metres, y up: the upper side
  const rad = s => 0.008 + 0.058 * Math.pow(s, 1.8);
  const side = (s, k) => { const c = B(s), n = nr(s), rr = rad(s) * k; return [c[0] + n[0] * rr, c[1] + n[1] * rr]; };
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), Q = p => q(p[0], p[1]), ivory = SO.mat('#cfc2a0', 'matte', { lit: '#f2ead4' }), brass = SO.MAT.brass(), leather = SO.mat('#4a2e1a', 'matte', { lit: '#7a5434' });
    const S = Array.from({ length: 41 }, (_, i) => i / 40);
    // the baldric behind the horn, slung from its two strap rings, sagging
    const r1 = side(0.28, -1), r2 = side(0.76, -1), sag = 0.075, strap = Array.from({ length: 13 }, (_, i) => { const v = i / 12; return [r1[0] + (r2[0] - r1[0]) * v, r1[1] + (r2[1] - r1[1]) * v - sag * 4 * v * (1 - v)]; });
    SO.tube(f, p => p, strap.map(Q), SO.w(20), leather);
    for (let k = 1; k < 12; k++) { const p = Q(strap[k]); f.raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1] - SO.w(5))}" r="${SO.w(2)}" fill="#c8a868" stroke="${INK}" stroke-width="${SO.w(0.8)}"/><circle cx="${f1(p[0])}" cy="${f1(p[1] + SO.w(5))}" r="${SO.w(2)}" fill="#c8a868" stroke="${INK}" stroke-width="${SO.w(0.8)}"/>`); }
    // the horn: its body, the shade along its underside hatched, the light along its top
    const top = S.map(s => Q(side(s, 1))), bot = S.map(s => Q(side(s, -1))), body = [...top, ...bot.slice().reverse()], dB = SO.sm(body), D = SO.defs(f);
    let g = `<path d="${dB}" fill="${ivory.mid}"/>`;
    g += `<path d="${SO.sm([...S.map(s => Q(side(s, -0.15))), ...S.slice().reverse().map(s => Q(side(s, -1.2)))])}" fill="${ivory.sh}"/><path d="${SO.sm([...S.map(s => Q(side(s, -0.45))), ...S.slice().reverse().map(s => Q(side(s, -1.2)))])}" fill="url(#${D.hatch})" opacity="0.5"/>`;
    g += `<path d="${SO.sm(S.slice(4, 37).map(s => Q(side(s, 0.55))), false)}" stroke="${ivory.lit}" stroke-width="${SO.w(7)}" fill="none" stroke-linecap="round"/>`;
    // the ivory's grain along it, the carved bands round it, the chevrons cut between them, yellowed in the cuts
    for (const k of [0.25, -0.35]) g += `<path d="${SO.sm(S.slice(2, 38).map(s => Q(side(s, k))), false)}" stroke="#9a8a64" stroke-width="${SO.w(1.2)}" fill="none" opacity="0.6"/>`;
    const ring = s => { const a = Q(side(s, 1)), b = Q(side(s, -1)), t = tg(s), bow = rad(s) * 0.35 * u; return `M${f1(a[0])} ${f1(a[1])} Q${f1((a[0] + b[0]) / 2 + t[0] * bow)} ${f1((a[1] + b[1]) / 2 - t[1] * bow)} ${f1(b[0])} ${f1(b[1])}`; };
    for (const s of [0.4, 0.44, 0.6, 0.64]) g += `<path d="${ring(s)}" stroke="${INK}" stroke-width="${SO.w(2.4)}" fill="none"/><path d="${ring(s + 0.008)}" stroke="${ivory.lit}" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.8"/>`;
    for (let s = 0.455; s < 0.59; s += 0.027) { const p = [Q(side(s, 0.85)), Q(side(s + 0.0135, -0.1)), Q(side(s, -0.85))]; g += `<path d="${SO.pd(p, false)}" stroke="#6a5a3a" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="round"/>`; }
    f.raw(`<g ${SO.clipTo(f, dB)}>${g}</g><path d="${dB}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`);
    // the brass mounts: the mouthpiece cap, the two strap bands with their rings, the bell's rim band, riveted
    const mount = (s0, s1, lum) => { const pts = [...S.filter(s => s >= s0 && s <= s1).map(s => Q(side(s, 1.08))), ...S.filter(s => s >= s0 && s <= s1).reverse().map(s => Q(side(s, -1.08)))]; SO.face(f, pts, brass, { lum, ink: SO.INKM }); const c = Q(side((s0 + s1) / 2, 0.45)); SO.rivet(f, c, SO.w(3.4), brass); };
    mount(0.0, 0.06, 0.85); mount(0.25, 0.3, 0.8); mount(0.73, 0.78, 0.8); mount(0.93, 1.0, 0.82);
    for (const p of [r1, r2]) SO.tube(f, z => z, ellP(Q(p), SO.w(9), SO.w(9), 0, 16).concat([ellP(Q(p), SO.w(9), SO.w(9), 0, 16)[0]]), SO.w(4.4), brass);
    // the bell's mouth, turned a little to us: dark inside, its far lip lit
    { const c = Q(B(1)), t = tg(1), n = nr(1), rr = rad(1) * u, a = Math.atan2(-n[1], n[0]); f.raw(`<ellipse cx="${f1(c[0] + t[0] * SO.w(4))}" cy="${f1(c[1] - t[1] * SO.w(4))}" rx="${f1(rr * 1.06)}" ry="${f1(rr * 0.42)}" transform="rotate(${f1(a * 57.3)} ${f1(c[0])} ${f1(c[1])})" fill="${brass.sh}" stroke="${INK}" stroke-width="${SO.w(3.4)}"/><ellipse cx="${f1(c[0] + t[0] * SO.w(5))}" cy="${f1(c[1] - t[1] * SO.w(5))}" rx="${f1(rr * 0.86)}" ry="${f1(rr * 0.3)}" transform="rotate(${f1(a * 57.3)} ${f1(c[0])} ${f1(c[1])})" fill="#120c08"/>`); }
    // the mouthpiece's bore
    { const c = Q(B(0)); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${SO.w(4)}" fill="#120c08" stroke="${INK}" stroke-width="${SO.w(1.6)}"/>`); }
  });
  // frost: rime grown along the horn's top; icicles off its underside and the bell's lip
  C.layer('fxr'); raw(C.BK.rimeEdge(Array.from({ length: 16 }, (_, i) => { const p = side(0.08 + i * 0.055, 1); return P(p[0], p[1], C.Z); }), { w: 7, col: '#e8f0f4' }));
  C.layer('fx'); const lo = [0.36, 0.5, 0.66, 0.84].map(s => { const p = side(s, -1); return C.rotPt(P(p[0], p[1], C.Z)); });
  for (let i = 0; i < lo.length - 1; i++) raw(C.BK.icicles(lo[i], lo[i + 1], 3, { max: 30 }));
  { const p = side(0.99, -1), a = C.rotPt(P(p[0], p[1], C.Z)), b = C.rotPt(P(...side(0.97, -0.2), C.Z)); raw(C.BK.icicles(a, b, 3, { max: 34 })); }
  // the north wind out of the bell: snow driven in streaks and flakes, down and away
  const k = C.K(C.Z), m0 = C.rotPt(P(...B(1), C.Z)), dir = [0.75, 0.66];
  for (let i = 0; i < 9; i++) { const o = (r() - 0.5) * 50, a = [m0[0] + 20 + r() * 40 - dir[1] * o * 0.5, m0[1] + o], l = 40 + r() * 80; raw(`<path d="M${f1(a[0])} ${f1(a[1])} q${f1(dir[0] * l * 0.5)} ${f1(dir[1] * l * 0.3)} ${f1(dir[0] * l)} ${f1(dir[1] * l)}" stroke="#eef4f8" stroke-width="${f1(1.6 + r() * 1.6)}" fill="none" opacity="0.6" stroke-linecap="round"/>`); }
  for (let i = 0; i < 26; i++) { const d = 20 + r() * k * 0.3, p = [m0[0] + dir[0] * d + (r() - 0.5) * d * 0.6, m0[1] + dir[1] * d + (r() - 0.5) * d * 0.6]; raw(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.6 + r() * 2.4)}" fill="#f4f8fa" stroke="${INK}" stroke-width="0.8"/>`); }
  return C.svg();
}

// ============================================================================================ 13. THE ARC WELD (lightning)
// Smith's tongs gripping an iron bar butted to a second bar; the bolt strikes the joint and welds it white-hot, the heat
// running out along both bars in its colours; arcs crawl over the seam, sparks thrown off it fall.
function arcWeld(id) {
  const C = floatSet(id, { seed: 411, size: 0.26, Yc: 0.11, look: 0.15, course: 'lightning', rot: -14, shiftY: 70 });
  const { P, raw, r } = C, JX = 0.17, JY = 0.115;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), iron = SO.mat('#3a3a3e', 'metal', { lit: '#86868a' });
    // the reins, the coupling ring slid over them, the boss at the pivot
    SO.tube(f, p => p, [q(-0.26, 0.1), q(-0.13, 0.115), q(-0.02, 0.126)], SO.w(11), iron);
    SO.tube(f, p => p, [q(-0.26, 0.068), q(-0.13, 0.092), q(-0.02, 0.108)], SO.w(11), iron);
    SO.tube(f, p => p, ellP(q(-0.2, 0.091), 0.006 * u, 0.026 * u, 0.15, 20).concat([ellP(q(-0.2, 0.091), 0.006 * u, 0.026 * u, 0.15, 20)[0]]), SO.w(6), iron);
    // the bars: square stock, the held one and the one butted to it, the joint between
    const bar = (x0, x1) => SO.slab(f, [q(x0, 0.128), q(x1, 0.128), q(x1, 0.102), q(x0, 0.102)], [SO.w(6), SO.w(-6)], iron, { frontLum: 0.62 });
    bar(0.04, JX); bar(JX, 0.33);
    // the heat: from the joint white, then straw, orange, cherry red, dull red, fading into the iron's own grey
    const gid = 'awH411'; f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${q(JX - 0.11, 0)[0]}" y1="0" x2="${q(JX + 0.11, 0)[0]}" y2="0"><stop offset="0" stop-color="#7a1a0a" stop-opacity="0"/><stop offset="0.22" stop-color="#a82a10" stop-opacity="0.85"/><stop offset="0.36" stop-color="#e8742c"/><stop offset="0.45" stop-color="#f8d070"/><stop offset="0.5" stop-color="#fffbe8"/><stop offset="0.55" stop-color="#f8d070"/><stop offset="0.64" stop-color="#e8742c"/><stop offset="0.78" stop-color="#a82a10" stop-opacity="0.85"/><stop offset="1" stop-color="#7a1a0a" stop-opacity="0"/></linearGradient>`);
    f.raw(`<path d="${SO.pd([q(JX - 0.11, 0.128), q(JX + 0.11, 0.128), q(JX + 0.11, 0.102), q(JX - 0.11, 0.102)])}" fill="url(#${gid})"/><path d="${SO.pd([q(JX - 0.11, 0.128), q(JX + 0.11, 0.128), [q(JX + 0.11, 0.128)[0] + SO.w(8), q(JX + 0.11, 0.128)[1] - SO.w(8)], [q(JX - 0.11, 0.128)[0] + SO.w(8), q(JX - 0.11, 0.128)[1] - SO.w(8)]])}" fill="url(#${gid})" opacity="0.8"/>`);
    // scale flaking dark off the iron beside the glow
    for (const x of [JX - 0.085, JX - 0.07, JX + 0.07, JX + 0.09]) { const c = q(x, 0.128 - (x * 37 % 1) * 0.02); f.raw(`<path d="${SO.pd([[c[0], c[1]], [c[0] + SO.w(6), c[1] + SO.w(2)], [c[0] + SO.w(3), c[1] + SO.w(6)]])}" fill="#1a1416"/>`); }
    // the jaws round the held bar's end, the pivot
    SO.tube(f, p => p, [q(-0.02, 0.126), q(0.025, 0.138), q(0.07, 0.137), q(0.088, 0.129)], SO.w(12), iron);
    SO.tube(f, p => p, [q(-0.02, 0.108), q(0.025, 0.096), q(0.07, 0.097), q(0.088, 0.101)], SO.w(12), iron);
    SO.lathe(f, p => p.map(z => [z[0] + q(-0.02, 0.117)[0], z[1] + q(-0.02, 0.117)[1]]), [[0.012 * u, -0.004 * u], [0.014 * u, 0], [0.012 * u, 0.004 * u]], { mat: iron, t: 0.9, top: 'flat' });
    SO.rivet(f, q(-0.02, 0.117), SO.w(4), iron);
    // the reins' ends worn bright from the hand
    SO.line(f, [q(-0.255, 0.104), q(-0.21, 0.108)], 3, '#c8c8c4', { op: 0.6 });
  });
  // arcs crawling over the seam, the bolt down into it, sparks thrown out and falling
  C.layer('fxr'); const col = EF.COL.lightning;
  // the weld: the seam white-hot across the bar, a halo of its heat; two arcs jumping over it
  { const c = P(JX, 0.115, C.Z), k0 = C.K(C.Z), h = 0.013 * k0; raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(h * 2.6)}" ry="${f1(h * 1.9)}" fill="#ffd070" opacity="0.35"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(h * 1.2)}" ry="${f1(h * 1.2)}" fill="#fff4c0" opacity="0.8"/><path d="M${f1(c[0] - 2)} ${f1(c[1] - h * 1.1)} Q${f1(c[0] + 3)} ${f1(c[1])} ${f1(c[0] - 1)} ${f1(c[1] + h * 1.1)}" stroke="#ffffff" stroke-width="${f1(h * 0.35)}" fill="none" stroke-linecap="round"/>`); }
  for (let i = 0; i < 2; i++) { const a = P(JX - 0.025 - i * 0.012, 0.129, C.Z), b = P(JX + 0.025 + i * 0.015, 0.129, C.Z), m2 = [(a[0] + b[0]) / 2, a[1] - 28 - i * 14]; raw(EF.bolt(r, [a, ...EF.jag(r, [(a[0] + m2[0]) / 2, (a[1] + m2[1]) / 2 - 4], m2, 2, 5), ...EF.jag(r, m2, [(m2[0] + b[0]) / 2, (m2[1] + b[1]) / 2 - 4], 2, 5).slice(1), b], 5, col)); }
  C.layer('fx'); const hit = C.rotPt(P(JX, 0.13, C.Z)), k = C.K(C.Z);
  raw(EF.bolt(r, EF.jag(r, [hit[0] + 90, Math.min(-30, hit[1] - 260)], hit, 14, 30), 24, col));
  for (let i = 0; i < 22; i++) { let vx = (r() - 0.5) * 9, vy = -3 - r() * 7, x = hit[0], y = hit[1]; const pts = [], T = 4 + r() * 12; for (let tt = 0; tt < T; tt++) { x += vx; y += vy; vy += 1.1; if (tt > T - 4) pts.push([x, y]); }
    if (pts.length > 1) raw(`<path d="${SO.pd(pts, false)}" stroke="#fff0b0" stroke-width="${f1(2 + r() * 1.6)}" stroke-linecap="round" fill="none"/>`); }
  return C.svg();
}

// ============================================================================================ 14. THE WITCH BALL (void)
// Dread Vision: a silvered glass witch ball hung by its neck, the room curved in it, the window's light bowed across its
// top; the void eating its silvering from within, in spreading black blots edged violet.
function witchBall(id) {
  const C = floatSet(id, { seed: 431, size: 0.29, Yc: 0.13, look: 0.0, course: 'void', hang: true, rot: 0 });
  const { r } = C;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), br = SO.MAT.brass(), c = q(0, 0.09), R = 0.09 * u;
    { const lw = SO.w(9), a = q(0, 0.215), b = q(0, 0.6); chainF(f, a, b, Math.round(Math.abs(b[1] - a[1]) / (lw * 2.3)), lw, SO.MAT.darkIron()); }
    SO.tube(f, p => p, ellP(q(0, 0.205), 0.009 * u, 0.012 * u, 0, 18).concat([ellP(q(0, 0.205), 0.009 * u, 0.012 * u, 0, 18)[0]]), SO.w(4.4), br);
    const ball = ellP(c, R, R, 0, 80), dB = SO.sm(ball), clip = SO.clipTo(f, dB);
    let g = `<path d="${dB}" fill="#3a4150"/>`;
    // the room curved in it: the floor below a bowed horizon, the wall, the window's arch bowed over the top-left
    g += `<path d="M${f1(c[0] - R)} ${f1(c[1] + R * 0.1)} Q${f1(c[0])} ${f1(c[1] + R * 0.38)} ${f1(c[0] + R)} ${f1(c[1] + R * 0.1)} L${f1(c[0] + R)} ${f1(c[1] + R)} L${f1(c[0] - R)} ${f1(c[1] + R)} Z" fill="#2a2420"/>`;
    for (let k = 0; k < 5; k++) { const y = c[1] + R * (0.32 + k * 0.14); g += `<path d="M${f1(c[0] - R)} ${f1(y - R * 0.08)} Q${f1(c[0])} ${f1(y + R * 0.05)} ${f1(c[0] + R)} ${f1(y - R * 0.08)}" stroke="#16120e" stroke-width="${SO.w(2)}" fill="none"/>`; }
    const win = [[-0.72, -0.05], [-0.78, -0.45], [-0.62, -0.75], [-0.38, -0.86], [-0.16, -0.8], [-0.08, -0.5], [-0.14, -0.1]].map(([x, y]) => [c[0] + x * R, c[1] + y * R]);
    g += `<path d="${SO.sm(win)}" fill="#d8d2c0"/><path d="M${f1(c[0] - R * 0.36)} ${f1(c[1] - R * 0.86)} Q${f1(c[0] - R * 0.62)} ${f1(c[1] - R * 0.45)} ${f1(c[0] - R * 0.4)} ${f1(c[1] - R * 0.06)} M${f1(c[0] - R * 0.77)} ${f1(c[1] - R * 0.3)} Q${f1(c[0] - R * 0.45)} ${f1(c[1] - R * 0.62)} ${f1(c[0] - R * 0.1)} ${f1(c[1] - R * 0.42)}" stroke="#2a2a2e" stroke-width="${SO.w(3.4)}" fill="none"/>`;
    // the dark round its edge where the glass turns away
    g += `<path d="${dB}" fill="none" stroke="#14161c" stroke-width="${f1(R * 0.16)}" opacity="0.8"/>`;
    // the void taking the silver: blots spreading up from the bottom right, black, edged violet, with runners
    for (const [x, y, rr, sd] of [[0.42, 0.5, 0.26, 3], [0.05, 0.72, 0.16, 5], [0.66, 0.08, 0.14, 7], [-0.3, 0.6, 0.1, 9]]) { const pts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, m2 = 1 + 0.25 * Math.sin(a * 3 + sd) + 0.12 * Math.sin(a * 7 + sd * 2); pts.push([c[0] + (x + Math.cos(a) * rr * m2) * R, c[1] + (y + Math.sin(a) * rr * m2) * R]); }
      g += `<path d="${SO.sm(pts)}" fill="#0a0610" stroke="#7a5aa8" stroke-width="${SO.w(2.4)}"/>`;
      for (let j = 0; j < 3; j++) { const a = r() * Math.PI * 2, p0 = [c[0] + (x + Math.cos(a) * rr) * R, c[1] + (y + Math.sin(a) * rr) * R], p1 = [p0[0] + Math.cos(a) * R * 0.14, p0[1] + Math.sin(a) * R * 0.14], p2 = [p1[0] + Math.cos(a + 0.6) * R * 0.08, p1[1] + Math.sin(a + 0.6) * R * 0.08]; g += `<path d="${SO.pd([p0, p1, p2], false)}" stroke="#0a0610" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round"/>`; } }
    // the window's highlight, hard and small, and the reflected light low on the far side
    g += `<ellipse cx="${f1(c[0] - R * 0.5)}" cy="${f1(c[1] - R * 0.55)}" rx="${f1(R * 0.12)}" ry="${f1(R * 0.07)}" transform="rotate(-40 ${f1(c[0] - R * 0.5)} ${f1(c[1] - R * 0.55)})" fill="#ffffff"/>`;
    f.raw(`<g ${clip}>${g}</g><path d="${dB}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}"/>`);
    // the neck: a brass collar over the glass's neck, a plug of wax in it, the loop through it
    SO.lathe(f, p => p, [[0.016, 0.2], [0.018, 0.195], [0.018, 0.18], [0.022, 0.176], [0.02, 0.17]].map(([rr, y]) => q(rr, y)), { mat: br, t: 0.2, top: 'flat' });
    SO.line(f, Array.from({ length: 7 }, (_, i) => q(-0.015 + i * 0.005, 0.186)), 1.4, INK, { op: 0.6 });
  });
  return C.svg();
}

// ============================================================================================ 15. THE BLEEDING BASIN
// A barber-surgeon's brass bleeding basin, its broad rim cut with the notch for the arm, two hanging holes at its back,
// a ring of punched work round the rim; the blood in it lying level, smeared over the rim, run down its side. A fleam
// rests across the rim.
function basin(id) {
  const C = floatSet(id, { seed: 441, size: 0.3, Yc: 0.04, look: 0.5, rot: -5 });
  const { r, P, raw } = C, NA = Math.PI * 0.86;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), br = SO.mat('#8a6a34', 'metal', { lit: '#ecd08e' }), t = 0.55, Y = 0.06, turn = C.turn || 0;
    const plan = (x, z) => q(x, Y - z * t);   // z + : toward us
    const prof = [[0.135, Y], [0.13, 0.045], [0.115, 0.026], [0.09, 0.011], [0.07, 0.0]];
    const b = SO.lathe(f, p => p, prof.map(([rr, y]) => q(rr, y)), { mat: br, t, top: null });
    // the rim: the outer edge with the notch cut into its front, the inner edge round the bowl
    const N = [Math.cos(NA) * 0.19, Math.sin(NA) * 0.19], RN = 0.05, outerP = []; for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2; let p = [Math.cos(a) * 0.19, Math.sin(a) * 0.19]; const d = Math.hypot(p[0] - N[0], p[1] - N[1]); if (d < RN) p = [N[0] + (p[0] - N[0]) / d * RN, N[1] + (p[1] - N[1]) / d * RN]; outerP.push(p); }
    const outer = outerP.map(([x, z]) => plan(x, z)), inner = Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2; return plan(Math.cos(a) * 0.135, Math.sin(a) * 0.135); });
    // the rim's front edge, its thickness
    const fr = outerP.filter(p => p[1] > 0).sort((a2, b2) => a2[0] - b2[0]);
    { const e1 = fr.map(([x, z]) => plan(x, z)), e2 = fr.map(([x, z]) => { const p = plan(x, z); return [p[0], p[1] + SO.w(9)]; }).reverse(); SO.face(f, [...e1, ...e2], br, { lum: 0.42 }); }
    f.raw(`<path d="${SO.pd(outer)} ${SO.pd(inner.slice().reverse())}" fill="${br.top}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(4.4)}"/>`);
    f.raw(`<path d="${SO.pd(outer)} ${SO.pd(inner.slice().reverse())}" fill="url(#${SO.defs(f).hatch})" fill-rule="evenodd" opacity="0.18"/>`);
    // the punched ring and the hanging holes
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, x = Math.cos(a) * 0.163, z = Math.sin(a) * 0.163; if (Math.hypot(x - N[0], z - N[1]) < RN + 0.01) continue; const p = plan(x, z); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(2.4)}" ry="${SO.w(1.6)}" fill="#4a3618"/>`); }
    for (const a of [-Math.PI / 2 - 0.22, -Math.PI / 2 + 0.22]) { const p = plan(Math.cos(a) * 0.175, Math.sin(a) * 0.175); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(5)}" ry="${SO.w(3)}" fill="#0c0a08" stroke="${INK}" stroke-width="${SO.w(1.4)}"/>`); }
    // inside: the bowl's far wall lit, then the blood, level in the world, seen inside the rim's opening
    const dIn = SO.pd(inner), clip = SO.clipTo(f, dIn), lv = q(0, 0.03);
    f.raw(`<g ${clip}><path d="${dIn}" fill="${br.mid}"/><path d="${dIn}" transform="translate(0,${f1(0.028 * u)})" fill="${br.sh}"/>`
      + `<g transform="rotate(${f1(-turn)} ${f1(lv[0])} ${f1(lv[1])})"><ellipse cx="${f1(lv[0])}" cy="${f1(lv[1])}" rx="${f1(0.118 * u)}" ry="${f1(0.118 * u * t)}" fill="#4a0808"/><path d="M${f1(lv[0] - 0.08 * u)} ${f1(lv[1] - 0.025 * u)} Q${f1(lv[0] - 0.03 * u)} ${f1(lv[1] - 0.045 * u)} ${f1(lv[0] + 0.03 * u)} ${f1(lv[1] - 0.04 * u)}" stroke="#c04838" stroke-width="${SO.w(3)}" fill="none" opacity="0.75"/><path d="M${f1(lv[0] + 0.02 * u)} ${f1(lv[1] + 0.03 * u)} Q${f1(lv[0] + 0.07 * u)} ${f1(lv[1] + 0.02 * u)} ${f1(lv[0] + 0.1 * u)} ${f1(lv[1] - 0.005 * u)}" stroke="#2a0404" stroke-width="${SO.w(4)}" fill="none"/></g></g><path d="${dIn}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
    // blood smeared over the rim at the notch, where the arm lay
    { const ed = outerP.filter(p => Math.hypot(p[0] - N[0], p[1] - N[1]) < RN + 0.004).map(([x, z]) => plan(x * 0.97, z * 0.97)); if (ed.length > 2) f.raw(`<path d="${SO.sm(ed, false)}" stroke="#5a0a0a" stroke-width="${SO.w(12)}" fill="none" stroke-linecap="round" opacity="0.85"/><path d="${SO.sm(ed.slice(1, -1), false)}" stroke="#8a2018" stroke-width="${SO.w(3)}" fill="none" opacity="0.7"/>`); }
    // the fleam across the rim at the back right: its brass case and the steel blade out of it
    { const a = plan(0.09, -0.16), c2 = plan(0.17, -0.07), d = [c2[0] - a[0], c2[1] - a[1]], l = Math.hypot(...d), nn = [-d[1] / l, d[0] / l], wv = SO.w(9);
      SO.slab(f, [[a[0] + nn[0] * wv, a[1] + nn[1] * wv], [c2[0] + nn[0] * wv, c2[1] + nn[1] * wv], [c2[0] - nn[0] * wv, c2[1] - nn[1] * wv], [a[0] - nn[0] * wv, a[1] - nn[1] * wv]], [0, SO.w(-5)], br, { frontLum: 0.8 });
      const bl = [[c2[0] - d[0] / l * SO.w(6) + nn[0] * SO.w(6), c2[1] - d[1] / l * SO.w(6) + nn[1] * SO.w(6)], [c2[0] + d[0] / l * SO.w(16) + nn[0] * SO.w(6), c2[1] + d[1] / l * SO.w(16) + nn[1] * SO.w(6)], [c2[0] + d[0] / l * SO.w(8) - nn[0] * SO.w(44), c2[1] + d[1] / l * SO.w(8) - nn[1] * SO.w(44)], [c2[0] - d[0] / l * SO.w(10) - nn[0] * SO.w(10), c2[1] - d[1] / l * SO.w(10) - nn[1] * SO.w(10)]];
      SO.face(f, bl, SO.mat('#6a6c70', 'metal', { lit: '#dcdee0' }), { lum: 0.85 }); SO.rivet(f, lerp(a, c2, 0.9), SO.w(3), br); }
    // wear: the rim rubbed bright round the notch where arms rested
    SO.line(f, outerP.filter(p => Math.hypot(p[0] - N[0], p[1] - N[1]) < RN + 0.002).map(([x, z]) => plan(x, z)), 3, '#fff2c4', { op: 0.6 });
  });
  // a drop of it gathering under the notch and falling
  C.layer('fx'); { const e = C.rotPt(P(Math.cos(NA) * 0.142, 0.06 - Math.sin(NA) * 0.142 * 0.55 - 0.008, C.Z)); raw(drop([e[0], e[1] + 18], '#5a0a0a') + drop([e[0], e[1] + 52], '#5a0a0a', 0.85)); }
  return C.svg();
}

// ============================================================================================ 16. THE CATHERINE WHEEL
// A spoked cartwheel turned three-quarters to us: felloes jointed round, an iron tyre nailed on, the nave banded with
// iron and pinned; iron spikes set round its rim, rope lashings on two spokes, old blood dark on the spikes.
function wheel(id) {
  const C = floatSet(id, { seed: 451, size: 0.72, Yc: 0.35, look: 0.0, rot: 12 });
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), oak = SO.mat('#6a4a2c', 'matte', { lit: '#a8845a' }), iron = SO.MAT.darkIron(), c = q(0, 0.36), cs = 0.68, R = 0.3 * u, Ri = 0.25 * u, dv = [0.055 * u, -0.004 * u];
    const E2 = (cc, rr, a0 = 0, a1 = Math.PI * 2, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cc[0] + Math.cos(a) * rr * cs, cc[1] + Math.sin(a) * rr]; });
    const cb = [c[0] + dv[0], c[1] + dv[1]], cm = [c[0] + dv[0] / 2, c[1] + dv[1] / 2], D = SO.defs(f);
    // the back face of the rim (and the bore inside it), the tyre's tread on the right between the faces
    f.raw(`<path d="${SO.pd(E2(cb, R))} ${SO.pd(E2(cb, Ri).reverse())}" fill="${oak.sh}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(4)}"/><path d="${SO.pd(E2(cb, R))} ${SO.pd(E2(cb, Ri).reverse())}" fill="url(#${D.hatch})" fill-rule="evenodd" opacity="0.5"/>`);
    SO.face(f, [...E2(c, R, -Math.PI / 2, Math.PI / 2, 40), ...E2(cb, R, -Math.PI / 2, Math.PI / 2, 40).reverse()], iron, { lum: 0.4 });
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + Math.PI * (k + 0.5) / 9, p = [cm[0] + Math.cos(a) * R * cs, cm[1] + Math.sin(a) * R]; SO.rivet(f, p, SO.w(2.6), iron); }
    // the spikes on the far side (their roots are behind the front face), then the spokes, the nave
    const spike = (a, front) => { const base = [cm[0] + Math.cos(a) * R * cs, cm[1] + Math.sin(a) * R], d = [Math.cos(a) * cs, Math.sin(a)], l = Math.hypot(...d), dn = [d[0] / l, d[1] / l], nn = [-dn[1], dn[0]], L2 = 0.07 * u, w2 = SO.w(9);
      const pts = [[base[0] + nn[0] * w2 * 1.4, base[1] + nn[1] * w2 * 1.4], [base[0] + dn[0] * L2, base[1] + dn[1] * L2], [base[0] - nn[0] * w2 * 1.4, base[1] - nn[1] * w2 * 1.4]]; SO.face(f, pts, SO.mat('#2e2e32', 'metal', { lit: '#7a7a7e' }), { lum: 0.45 + 0.3 * (-dn[0] * 0.6 - dn[1] * 0.8), ink: SO.INKH });
      if ((Math.round(a * 10) % 3) === 0) f.raw(`<path d="${SO.pd([pts[0], lerp(pts[0], pts[1], 0.5), lerp(pts[2], pts[1], 0.4), pts[2]])}" fill="#3a1410" opacity="0.75"/>`); };
    const NS = 14; for (let k = 0; k < NS; k++) { const a = k / NS * Math.PI * 2 + 0.1; if (Math.cos(a) < 0.05) spike(a, false); }
    const rn = 0.065 * u, nb = [cm[0] + dv[0] * 1.2, cm[1] + dv[1] * 1.2], nf = [cm[0] - dv[0] * 1.4, cm[1] - dv[1] * 1.4];
    f.raw(`<path d="${SO.pd(E2(nb, rn))}" fill="${oak.sh}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
    SO.face(f, [[cm[0], cm[1] - rn], [nb[0], nb[1] - rn], [nb[0], nb[1] + rn], [cm[0], cm[1] + rn]], oak, { lum: 0.45 });
    { const cc = lerp(nf, nb, 0.85); f.raw(`<path d="${SO.pd(E2(cc, rn * 1.04, -Math.PI / 2, Math.PI / 2, 20), false)}" stroke="${INK}" stroke-width="${SO.w(9)}" fill="none"/><path d="${SO.pd(E2(cc, rn * 1.04, -Math.PI / 2, Math.PI / 2, 20), false)}" stroke="${iron.mid}" stroke-width="${SO.w(5)}" fill="none"/>`); }
    const NK = 12; for (let k = 0; k < NK; k++) { const a = k / NK * Math.PI * 2 + 0.25, p = [cm[0] + Math.cos(a) * Ri * 1.02 * cs, cm[1] + Math.sin(a) * Ri * 1.02], h = [cm[0] + Math.cos(a) * 0.05 * u * cs, cm[1] + Math.sin(a) * 0.05 * u]; SO.tube(f, z => z, [h, p], SO.w(15), oak, { straight: true, cap: 'butt' });
      if (k === 2 || k === 7) { for (let j = 0; j < 4; j++) { const s = lerp(h, p, 0.5 + j * 0.05); f.raw(`<path d="M${f1(s[0] - SO.w(10))} ${f1(s[1] - SO.w(2))} L${f1(s[0] + SO.w(10))} ${f1(s[1] + SO.w(5))}" stroke="${INK}" stroke-width="${SO.w(6)}"/><path d="M${f1(s[0] - SO.w(10))} ${f1(s[1] - SO.w(2))} L${f1(s[0] + SO.w(10))} ${f1(s[1] + SO.w(5))}" stroke="#a08a5a" stroke-width="${SO.w(3.4)}"/>`); } } }
    // the nave: a cylinder along the axle, its back end, its body, iron bands, its front end with the axle's hole and pin
    { SO.face(f, [[nf[0], nf[1] - rn], [cm[0], cm[1] - rn], [cm[0], cm[1] + rn], [nf[0], nf[1] + rn]], oak, { lum: 0.55 });
      for (const t2 of [0.15]) { const cc = lerp(nf, nb, t2); f.raw(`<path d="${SO.pd(E2(cc, rn * 1.04, -Math.PI / 2, Math.PI / 2, 20), false)}" stroke="${INK}" stroke-width="${SO.w(9)}" fill="none"/><path d="${SO.pd(E2(cc, rn * 1.04, -Math.PI / 2, Math.PI / 2, 20), false)}" stroke="${iron.mid}" stroke-width="${SO.w(5)}" fill="none"/>`); }
      SO.face(f, E2(nf, rn, 0, Math.PI * 2, 40), oak, { lum: 0.85, smooth: true });
      for (let k = 0; k < 5; k++) f.raw(`<path d="${SO.sm(E2(nf, rn * (0.3 + k * 0.14), 0, Math.PI * 2, 30))}" fill="none" stroke="#5a3e22" stroke-width="${SO.w(1.2)}" opacity="0.6"/>`);
      f.raw(`<path d="${SO.pd(E2(nf, rn * 0.38, 0, Math.PI * 2, 24))}" fill="${iron.mid}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/><path d="${SO.pd(E2(nf, rn * 0.2, 0, Math.PI * 2, 20))}" fill="#0c0a08"/>`);
      f.raw(`<path d="M${f1(nf[0] - rn * 0.1)} ${f1(nf[1] - rn * 0.55)} l${f1(-SO.w(5))} ${f1(rn * 1.1)}" stroke="${INK}" stroke-width="${SO.w(7)}"/><path d="M${f1(nf[0] - rn * 0.1)} ${f1(nf[1] - rn * 0.55)} l${f1(-SO.w(5))} ${f1(rn * 1.1)}" stroke="${iron.lit}" stroke-width="${SO.w(3)}"/>`); }
    // the front face of the rim: six felloes with their joints, the grain along each, a nail at each end
    f.raw(`<path d="${SO.pd(E2(c, R))} ${SO.pd(E2(c, Ri).reverse())}" fill="${oak.mid}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SO.w(5)}"/>`);
    f.raw(`<path d="${SO.pd(E2(c, R, Math.PI * 0.85, Math.PI * 1.65, 30))} ${SO.pd(E2(c, Ri, Math.PI * 0.85, Math.PI * 1.65, 30).reverse())}" fill="${oak.lit}" opacity="0.55"/><path d="${SO.pd(E2(c, R, -0.1, Math.PI * 0.6, 30))} ${SO.pd(E2(c, Ri, -0.1, Math.PI * 0.6, 30).reverse())}" fill="url(#${D.hatch})" opacity="0.45"/>`);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.5; f.raw(`<path d="M${f1(c[0] + Math.cos(a) * Ri * cs)} ${f1(c[1] + Math.sin(a) * Ri)} L${f1(c[0] + Math.cos(a + 0.03) * R * cs)} ${f1(c[1] + Math.sin(a + 0.03) * R)}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
      f.raw(`<path d="${SO.sm(E2(c, (R + Ri) / 2, a + 0.08, a + Math.PI / 3 - 0.08, 12), false)}" stroke="#4a301a" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.6"/>`); SO.rivet(f, [c[0] + Math.cos(a + 0.12) * (R + Ri) / 2 * cs, c[1] + Math.sin(a + 0.12) * (R + Ri) / 2], SO.w(2.6), iron); }
    for (let k = 0; k < NS; k++) { const a = k / NS * Math.PI * 2 + 0.1; if (Math.cos(a) >= 0.05) spike(a, true); }
    // old blood run down from the spikes over the rim's face at the bottom
    for (const a of [Math.PI * 0.42, Math.PI * 0.62]) { const p = [c[0] + Math.cos(a) * R * cs, c[1] + Math.sin(a) * R]; f.raw(`<path d="M${f1(p[0])} ${f1(p[1] - SO.w(30))} q${SO.w(3)} ${SO.w(14)} 0 ${SO.w(28)}" stroke="#3a1410" stroke-width="${SO.w(5)}" fill="none" opacity="0.7" stroke-linecap="round"/>`); }
  });
  return C.svg();
}

// ============================================================================================ 17. THE BITTER CUP (toxin)
// A turned maplewood mazer, its silver rim band engraved BIBE, a boss in its well; the drink in it green and working,
// skinned with bubbles. The poison blackens the silver and stains the wood where it has run down; its fume rises.
function mazer(id) {
  const C = floatSet(id, { seed: 461, size: 0.2, Yc: 0.06, look: 0.16, course: 'toxin', rot: 0, shiftX: -40 });
  const { P, raw, r } = C, t = 0.24;
  C.prop(0, 0, C.Z, (f, m, u) => { const q = L(u), maple = SO.mat('#7e5634', 'matte', { lit: '#c8985e' }), silver = SO.mat('#8a8a86', 'metal', { lit: '#e8e8e0' });
    const prof = [[0.12, 0.085], [0.118, 0.07], [0.105, 0.045], [0.08, 0.028], [0.058, 0.022], [0.05, 0.012], [0.058, 0.0]];
    const body = SO.lathe(f, p => p, prof.map(([rr, y]) => q(rr, y)), { mat: maple, t, top: null });
    // the wood's figure: wavy grain round the bowl
    for (let k = 0; k < 6; k++) { const yy = 0.075 - k * 0.008, pts = []; for (let i = 0; i <= 24; i++) { const x = -0.95 + i * 0.079; const rr = prof[0][0] - (0.085 - yy) * 0.7; pts.push(body.front(x, rr * u, -(yy + Math.sin(i * 0.9 + k) * 0.002) * u)); } f.raw(`<path d="${SO.sm(pts, false)}" stroke="#4a2e18" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.55"/>`); }
    // the poison's runs down the wood from the rim, staining it dark green-black
    for (const [x, len] of [[-0.45, 0.03], [0.15, 0.02], [0.55, 0.016]]) { const pts = []; for (let k = 0; k <= 6; k++) { const yy = 0.084 - len * k / 6, rr = 0.12 - (0.085 - yy) * 0.8; pts.push(body.front(x + k * 0.008, rr * u, -yy * u)); } const e = pts[pts.length - 1]; f.raw(`<path d="${SO.sm(pts, false)}" stroke="#2a3418" stroke-width="${SO.w(10)}" fill="none" stroke-linecap="round" opacity="0.75"/><circle cx="${f1(e[0])}" cy="${f1(e[1] + SO.w(3))}" r="${SO.w(7)}" fill="#2a3418" opacity="0.8"/><path d="${SO.sm(pts.slice(0, 4), false)}" stroke="#6a7a30" stroke-width="${SO.w(3)}" fill="none" stroke-linecap="round"/>`); }
    // the silver band with the drink in its mouth
    const bp = [[0.122, 0.1], [0.124, 0.093], [0.121, 0.085]];
    const band = SO.lathe(f, p => p, bp.map(([rr, y]) => q(rr, y)), { mat: silver, t, top: 'open', lip: SO.w(4), inside: '#1a1a10', fill: { d: SO.w(8), k: 0.95, col: '#7a8a2a', hi: '#d8e070' } });
    // BIBE engraved round it; the silver blackened in patches where the poison touched it
    { const text = '+ BIBE +'; let x = -0.62; for (const ch of text) { if (ch === ' ') { x += 0.06; continue; } const a = band.front(x, 0.123 * u, -0.0925 * u), h = 0.007 * u, wd = 0.006 * u * Math.sqrt(Math.max(0.1, 1 - x * x)); for (const st of STROKE[ch] || []) f.raw(`<path d="${SO.pd(st.map(([gx, gy]) => [a[0] - wd / 2 + gx * wd, a[1] - h / 2 + gy * h]), false)}" stroke="${INK}" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`); x += 0.16 * Math.sqrt(Math.max(0.3, 1 - x * x)); } }
    for (const [x, w2] of [[-0.45, 0.18], [0.12, 0.12], [0.55, 0.1]]) { const pts = [band.front(x - w2, 0.1235 * u, -0.099 * u), band.front(x + w2, 0.1235 * u, -0.099 * u), band.front(x + w2 * 0.6, 0.122 * u, -0.086 * u), band.front(x - w2 * 0.7, 0.122 * u, -0.086 * u)]; f.raw(`<path d="${SO.sm(pts)}" fill="#24261e" opacity="0.8"/>`); }
    // the bubbles on the drink: rings with a lit edge, and a skin between them
    const sc = q(0, 0.1 - SO.w(8) / u); for (let k = 0; k < 9; k++) { const p = [sc[0] + (r() - 0.5) * 0.17 * u, sc[1] + (r() - 0.5) * 0.17 * u * t * 0.8], rr = SO.w(4 + r() * 6); f.raw(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rr)}" ry="${f1(rr * 0.75)}" fill="#8a9a3a" stroke="#2a3410" stroke-width="${SO.w(1.6)}"/><path d="M${f1(p[0] - rr * 0.6)} ${f1(p[1] - rr * 0.2)} q${f1(rr * 0.4)} ${f1(-rr * 0.5)} ${f1(rr)} ${f1(-rr * 0.4)}" stroke="#e8f0a0" stroke-width="${SO.w(1.4)}" fill="none"/>`); }
    // the boss in the well, seen through the drink's edge? no: the drink fills it. The foot's ring
    SO.line(f, Array.from({ length: 21 }, (_, i) => body.front(-1 + i / 10, 0.056 * u, -0.012 * u)), 2.2, INK, { op: 0.7 });
  });
  return C.svg();
}

module.exports = {
  w_pits_gas_pocket: () => crusie('w_pits_gas_pocket'),
  du_counter_time: () => watch('du_counter_time'),
  w_fleet_keelhaul: () => rope('w_fleet_keelhaul'),
  du_light_feet: () => feather('du_light_feet'),
  mirror_mirror: () => lookingGlass('mirror_mirror'),
  or_red_ink: () => inkpot('or_red_ink'),
  ve_drink_the_dregs: () => flask('ve_drink_the_dregs'),
  w_garden_deadhead: () => shears('w_garden_deadhead'),
  al_steady_hand: () => plumb('al_steady_hand'),
  cellar_bread: () => loaf('cellar_bread'),
  w_pyre_black_wax: () => letter('w_pyre_black_wax'),
  bw_breath_of_the_north: () => oliphant('bw_breath_of_the_north'),
  w_foundry_arc_weld: () => arcWeld('w_foundry_arc_weld'),
  or_dread_vision: () => witchBall('or_dread_vision'),
  du_full_letting: () => basin('du_full_letting'),
  bw_martyrdom: () => wheel('bw_martyrdom'),
  ve_bitter_gift: () => mazer('ve_bitter_gift'),
};
