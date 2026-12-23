'use strict';
// Windlass Turn. Extreme close on the windlass mechanism (the shipped pv_windlass's own construction, zoomed in on its
// near end), with a ratchet wheel and its iron pawl added on the spindle by the near crank. Chain: his gloved fist and
// sleeve come in from the right edge onto the near crank's grip, turning it -> the ratchet wheel turns under the pawl,
// which is lifted mid-click over a tooth -> the cord winds onto the drum in close turns (Span; Bank 1: slowly, click by
// click). His arm is the rig's (mirrored, the rest of him off the frame), its fist solved onto the grip's card point.
// Base description (pv_windlass): Chain: the windlass, hanging in the air -> an oak block bound in iron
// (it fits over the crossbow's butt), an iron spindle through it with a crank at each end, set opposite -> the two cords
// wound tight round the spindle's drums in close turns, one each side of the block -> running out taut over the
// sheaves of the pulley block to the double claw that hooks the string (Span your bow).
// Built in 3D (cm; x forward toward the pulley, y across along the spindle, z up), seen from behind and a little above,
// with a touch of perspective. Every face is shaded from its own normal against the card's light (upper right), with a
// gradient across it, lit edges where it turns toward the light and grime toward its lower edges; the oak has grain
// along its length; the iron straps are flat bands that wrap the block's corners, standing a little proud, riveted;
// the crank arms are flat forged bars with a lit edge and a shaded thickness; the cord turns follow the drum's curve,
// each with the slant of its lay.
// Real sizes: block 12 x 10 x 9, spindle 34 long, drums 3.1 radius with cord; cranks 11 cm arms, 8 cm grips; pulley
// block 40 cm ahead. Layers: shadow -> pulley block, sheaves, claw -> cords -> far crank -> spindle and drums -> block
// (faces, grain, straps, rivets, wear) -> near cord -> near crank.
const A = require('../parts_pv'), K = require('../r2kit'), P = require('../r2parts'), AL = require('../parts_al'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_windlass_turn', { land: [900, 90] });
  P.inkDefs(C);
  const Z = 1.35, ZC = [760, 360], ZT = [720, 400], zm = p => [ZT[0] + (p[0] - ZC[0]) * Z, ZT[1] + (p[1] - ZC[1]) * Z];
  C.raw(`<g transform="translate(${f(ZT[0] - ZC[0] * Z)},${f(ZT[1] - ZC[1] * Z)}) scale(${Z})">`);
  const O = [520, 380], k = 15;
  const pr = ([x, y, z]) => { const sc = k / (1 + 0.008 * x); return [O[0] + sc * (y * 0.95 + x * 0.5), O[1] + sc * (y * 0.1 - x * 0.34 - z * 0.92)]; };
  const D = pts => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  const area = q => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } return a; };
  const ln = (pts, w, col, op = 1) => C.raw(`<path d="M${pts.map(pr).map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
  const Lt = (() => { const v = [0.35, 0.55, 0.76], l = Math.hypot(...v); return v.map(q => q / l); })();
  const lam = n => Math.max(0, n[0] * Lt[0] + n[1] * Lt[1] + n[2] * Lt[2]);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const tone = (n, dark, mid, lite) => { const t = 0.15 + 0.85 * lam(n); return t < 0.55 ? mix(dark, mid, t / 0.55) : mix(mid, lite, (t - 0.55) / 0.45); };
  // a shaded face: base tone from its normal, a gradient across it (lit corner to grimy lower edge), ink edge
  const VD = [1, -0.526, -0.427];   // the view direction (into the scene), solved from the projection
  const face3 = (pts, n, dark, mid, lite, { ink = 2.6, grime = 0.3 } = {}) => { const q = pts.map(pr); if (n[0] * VD[0] + n[1] * VD[1] + n[2] * VD[2] >= 0) return null;
    const c = tone(n, dark, mid, lite), gid = 'wf' + C.id_(), ys = q.map(p => p[1]), top = Math.min(...ys), bot = Math.max(...ys);
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top)}" x2="0" y2="${f(bot)}"><stop offset="0" stop-color="${mix(c, lite, 0.18)}"/><stop offset="0.6" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, dark, grime)}"/></linearGradient>`);
    C.raw(`<path d="${D(q)}" fill="url(#${gid})" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"/>`); return q; };
  const OAK = ['#2a1c10', '#7a5a3a', '#c8a478'], IRN = ['#15171a', '#4a4f54', '#b8bec4'];
  C.glow(540, 470, 360, '#000000', 0.3);
  // ---- the pulley block ahead, with its two sheaves and the double claw under it
  const PX = 40, PZ = 8;
  const box = (x0, x1, y0, y1, z0, z1, M3, o = {}) => { const V = (x, y, z) => [x, y, z], faces = [
      [[V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1)], [0, 0, 1]],
      [[V(x0, y0, z0), V(x0, y1, z0), V(x0, y1, z1), V(x0, y0, z1)], [-1, 0, 0]],
      [[V(x1, y0, z0), V(x1, y0, z1), V(x1, y1, z1), V(x1, y1, z0)], [1, 0, 0]],
      [[V(x0, y0, z0), V(x0, y0, z1), V(x1, y0, z1), V(x1, y0, z0)], [0, -1, 0]],
      [[V(x0, y1, z0), V(x1, y1, z0), V(x1, y1, z1), V(x0, y1, z1)], [0, 1, 0]]];
    const shown = []; for (const [pts, n] of faces) { const q = face3(pts.map(p => p), n, ...M3, o); if (q) shown.push({ pts, n, q }); } return shown; };
  const pb = box(PX - 3, PX + 3, -4.5, 4.5, PZ - 4, PZ + 4, OAK);
  for (const sf of pb) for (let i = 1; i < 4; i++) { const t = i / 4, a = sf.pts[0], b = sf.pts[1], c2 = sf.pts[3]; const p0 = [a[0] + (c2[0] - a[0]) * t, a[1] + (c2[1] - a[1]) * t, a[2] + (c2[2] - a[2]) * t], p1 = [p0[0] + b[0] - a[0], p0[1] + b[1] - a[1], p0[2] + b[2] - a[2]]; ln([p0, p1], 1, '#3a2614', 0.45); }
  // the sheaves: iron wheels in slots in the block's back face, the cords' groove round them
  for (const y of [-2.2, 2.2]) { const c = pr([PX - 3.05, y, PZ + 1]); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(k * 0.9)}" ry="${f(k * 2.6)}" fill="#1a1410" stroke="${INK}" stroke-width="2"/><ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(k * 0.62)}" ry="${f(k * 2.1)}" fill="${tone([-0.6, 0.2, 0.7], ...IRN)}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${f(c[0] + 1)}" cy="${f(c[1] - k * 1.2)}" rx="${f(k * 0.25)}" ry="${f(k * 0.6)}" fill="#dfe4e8" opacity="0.6"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="4" fill="#2a2e32" stroke="#8a9096" stroke-width="1.2"/>`); }
  // the claw: an iron shank down from an eye under the block, forked into two hooks (flat forged, lit edges)
  const flatBar = (pts, w, n, M3 = IRN) => { const q = pts.map(pr), c = tone(n, ...M3); C.raw(`<path d="M${q.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${INK}" stroke-width="${f(w + 5)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${q.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${c}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${q.map(p => f(p[0] + w * 0.18) + ',' + f(p[1] - w * 0.3)).join('L')}" stroke="${M3[2]}" stroke-width="${f(Math.max(1.4, w * 0.18))}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${q.map(p => f(p[0] - w * 0.15) + ',' + f(p[1] + w * 0.32)).join('L')}" stroke="${M3[0]}" stroke-width="${f(Math.max(1.2, w * 0.2))}" fill="none" stroke-linecap="round" opacity="0.7"/>`); };
  { const top = [PX, 0, PZ - 4], bot = [PX + 1, 0, PZ - 12]; flatBar([top, bot], 11, [-0.4, 0.3, 0.8]);
    // a broad flat claw plate at the shank's foot, its two hooks curling up and back (toward the bow, where the string goes)
    const pl = [[PX + 0.5, -3.2, PZ - 12], [PX + 1.5, -3.6, PZ - 14.2], [PX + 1.5, 3.6, PZ - 14.2], [PX + 0.5, 3.2, PZ - 12]].map(pr);
    C.raw(`<path d="${D(pl)}" fill="${tone([-0.3, 0.2, -0.6], ...IRN)}" stroke="${INK}" stroke-width="2.4"/>`);
    for (const sg of [-1, 1]) flatBar([[PX + 1.5, sg * 3.2, PZ - 14], [PX - 0.5, sg * 3.6, PZ - 16.2], [PX - 3, sg * 3.6, PZ - 15.4], [PX - 4, sg * 3.4, PZ - 13]], 12, [-0.6, sg * 0.3, 0.6]); }
  // ---- the cords: from the top of each drum, taut, to the sheaves
  const DR = 3.1;
  const cordL = [[0, -10.5, DR], [PX - 3, -2.2, PZ + 1 + 2.4]], cordR = [[0, 10.5, DR], [PX - 3, 2.2, PZ + 1 + 2.4]];
  const cord = (a, b) => S.rope(C, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b].map(pr), 12, { col: '#b8a074', dark: '#4e3820', lite: '#ecdcb0' });
  cord(...cordL);
  // ---- a crank: a flat forged arm from a square boss on the spindle's end out to the grip, then the turned wooden grip
  const crank = (y0, sg, ang) => { const a = ang * Math.PI / 180, e = [-Math.sin(a) * 11, y0 + sg * 0.6, Math.cos(a) * 11], s0 = [0, y0, 0];
    const armN = [0, sg, 0.25];   // the arm's broad face looks along the spindle
    flatBar([s0, [e[0] * 0.5, y0 + sg * 0.3, e[2] * 0.5], e], 17, armN);
    const g0 = [e[0], y0 + sg * 1.2, e[2]], g1 = [e[0], y0 + sg * 9, e[2]];
    AL.tube(C, [g0, [e[0], y0 + sg * 5, e[2]], g1].map(pr), 30, 26, { col: '#7a5634', dark: '#2a1a0e', lite: '#d8b080', spec: '#f8e0c0', lx: 1, w: 2.6 });
    const ec = pr(g1); C.raw(`<ellipse cx="${f(ec[0])}" cy="${f(ec[1])}" rx="8" ry="14" fill="#4a3020" stroke="${INK}" stroke-width="2.2"/><ellipse cx="${f(ec[0] + 1)}" cy="${f(ec[1] - 4)}" rx="3" ry="5" fill="#a07850" opacity="0.7"/>`);
    // the square boss over the spindle's end, a rivet through it
    const bq = [[-1.6, y0 + sg * 0.2, -1.6], [1.6, y0 + sg * 0.2, -1.6], [1.6, y0 + sg * 0.2, 1.6], [-1.6, y0 + sg * 0.2, 1.6]].map(pr);
    C.raw(`<path d="${D(bq)}" fill="${tone([0, sg, 0.2], ...IRN)}" stroke="${INK}" stroke-width="2.2"/>`); const rc = pr([0, y0 + sg * 0.25, 0]);
    C.raw(`<circle cx="${f(rc[0])}" cy="${f(rc[1])}" r="5" fill="#6a7076" stroke="${INK}" stroke-width="1.4"/><circle cx="${f(rc[0] + 1.5)}" cy="${f(rc[1] - 1.5)}" r="1.8" fill="#e8ecf0"/>`); };
  crank(-17.5, -1, 210);
  // ---- the spindle and its drums: the iron rod across, the cord wound on it in close turns each side of the block
  AL.tube(C, [[0, -17.5, 0], [0, 0, 0], [0, 17.5, 0]].map(pr), 2.2 * 2 * k * 0.9, 2.2 * 2 * k * 0.88, { col: '#5a6066', dark: '#1e2226', lite: '#c8ced4', spec: '#ffffff', lx: 1, w: 2.4 });
  const drum = (y0, y1) => {
    AL.tube(C, [[0, y0, 0], [0, (y0 + y1) / 2, 0], [0, y1, 0]].map(pr), DR * 2 * k * 0.92, DR * 2 * k * 0.92, { col: '#a88c5e', dark: '#3e2c18', lite: '#ecdcb0', spec: '#fff4dc', lx: 1, w: 2.6, bands: 12 });
    // each turn of cord: an arc over the drum's near face, following its curve, shaded under, lit on its crown, with
    // the short slants of its lay
    const n = Math.round(Math.abs(y1 - y0) / 0.95);
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, pts = []; for (let j = 0; j <= 10; j++) { const a = -Math.PI / 2 + Math.PI * j / 10; pts.push([-Math.cos(a) * DR * 1.01, y + 0.3 * Math.sin(a), Math.sin(-a) * DR * 1.01]); }
      ln(pts, 2, '#2e2010', 0.8); ln(pts.map(q => [q[0], q[1] + 0.32, q[2]]), 1.3, '#f2e4c0', 0.55);
      for (let j = 1; j < 10; j += 2) { const q0 = pts[j]; ln([[q0[0], q0[1] - 0.15, q0[2] + 0.25], [q0[0], q0[1] + 0.35, q0[2] - 0.25]], 1, '#5a4428', 0.6); } } };
  drum(-15.5, -6.5); drum(6.5, 15.5);
  // ---- the oak block: faces shaded from their normals, grain along its length, wear on the lit edges
  const blk = box(-6, 6, -5, 5, -4.5, 4.5, OAK);
  for (const sf of blk) { const [a, b, , c2] = sf.pts; for (let i = 1; i < 7; i++) { const t = i / 7 + Math.sin(i * 2.1) * 0.02; const p0 = [a[0] + (c2[0] - a[0]) * t, a[1] + (c2[1] - a[1]) * t, a[2] + (c2[2] - a[2]) * t], p1 = [p0[0] + b[0] - a[0], p0[1] + b[1] - a[1], p0[2] + b[2] - a[2]], pm = [(p0[0] + p1[0]) / 2 + 0.1, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2 + 0.12 * Math.sin(i)];
      ln([p0, pm, p1], 1.1, '#3a2614', 0.5); }
    // a knot on the larger faces
    if (Math.abs(sf.n[1]) === 1) { const kc = pr([1.5, sf.n[1] * 5.02, -1]); C.raw(`<ellipse cx="${f(kc[0])}" cy="${f(kc[1])}" rx="7" ry="4" fill="#3a2614" opacity="0.7"/><ellipse cx="${f(kc[0])}" cy="${f(kc[1])}" rx="11" ry="6.5" fill="none" stroke="#3a2614" stroke-width="1" opacity="0.5"/>`); } }
  // lit, worn edges where the faces meet toward the light
  ln([[-6, -5, 4.5], [6, -5, 4.5]], 1.8, '#e8cca0', 0.7); ln([[-6, 5, 4.5], [6, 5, 4.5]], 1.8, '#f0d8b0', 0.8); ln([[-6, -5, 4.5], [-6, 5, 4.5]], 1.6, '#e0c498', 0.6);
  // the iron straps: flat bands round the block at x = -3.2 and 3.2, standing proud, wrapping its corners, riveted
  for (const x of [-3.4, 3.4]) { const w = 0.95, e = 0.18;
    for (const sf of blk) { const n = sf.n; if (n[0] !== 0) continue;
      let quad; if (n[2] === 1) quad = [[x - w, -5 - e, 4.5 + e], [x + w, -5 - e, 4.5 + e], [x + w, 5 + e, 4.5 + e], [x - w, 5 + e, 4.5 + e]];
      else quad = [[x - w, n[1] * (5 + e), -4.5 - e], [x - w, n[1] * (5 + e), 4.5 + e], [x + w, n[1] * (5 + e), 4.5 + e], [x + w, n[1] * (5 + e), -4.5 - e]];
      const q = quad.map(pr); C.raw(`<path d="${D(q)}" fill="${tone(n, ...IRN)}" stroke="${INK}" stroke-width="2"/>`);
      // its lit edge and the dark seam under it
      const le = n[2] === 1 ? [quad[0], quad[3]] : [quad[1], quad[2]]; ln(le, 1.4, '#d8dde2', 0.8);
      for (const t of n[2] === 1 ? [0.2, 0.5, 0.8] : [0.25, 0.75]) { const p = n[2] === 1 ? [x, -5 + 10 * t, 4.5 + e] : [x, n[1] * (5 + e), -4.5 + 9 * t], c = pr(p); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="3" fill="#7a8086" stroke="${INK}" stroke-width="1.1"/><circle cx="${f(c[0] + 0.8)}" cy="${f(c[1] - 0.9)}" r="1.1" fill="#eef2f4"/>`); } } }
  // the spindle's iron bush on the visible side face
  for (const sf of blk) if (sf.n[1] !== 0) { const c = pr([0, sf.n[1] * 5.05, 0]); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(k * 1.3)}" ry="${f(k * 2.6)}" fill="${tone(sf.n, ...IRN)}" stroke="${INK}" stroke-width="2"/>`); }
  cord(...cordR);
  // the ratchet wheel on the spindle by the near crank: an iron disc with raked teeth round its edge, its face to the
  // side (seen as an ellipse), and the pawl: a flat iron catch hinged on the block's side, its tip lifted over a tooth
  { const y = 15.9, c = pr([0, y, 0]), rr = 4.2 * k, teeth = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, a2 = a + 0.22; teeth.push(pr([-Math.sin(a) * 4.2, y, Math.cos(a) * 4.2]), pr([-Math.sin(a2) * 5.2, y, Math.cos(a2) * 5.2])); }
    C.raw(`<path d="${D(teeth)}" fill="#4e5358" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
    C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rr * 0.5)}" ry="${f(rr * 0.9)}" fill="#3a3e42" stroke="${INK}" stroke-width="1.6"/>`);
    const hinge = [3.6, y - 0.5, 7.6], ptip = [-1.2, y, 5.6];   // a short catch on a pin just above the wheel
    flatBar([hinge, [1.2, y - 0.2, 7], ptip], 10, [0.2, 1, 0.5]);
    C.raw(`<circle cx="${f(pr(hinge)[0])}" cy="${f(pr(hinge)[1])}" r="5" fill="#6a7076" stroke="${INK}" stroke-width="1.4"/>`);
    // the click: the pawl's tip lifted, two short strokes of its spring-back
    const tp = pr(ptip); for (const [dx, dy] of [[-10, -16], [4, -20]]) C.raw(`<path d="M${f(tp[0] + dx * 0.3)},${f(tp[1] + dy * 0.3)}l${f(dx * 0.5)},${f(dy * 0.5)}" stroke="#e8dcc4" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`); }
  crank(17.5, 1, 30);
  C.raw('</g>');
  // his gloved fist and sleeve on the near crank's grip (grip centre computed as crank() draws it, then zoomed)
  { const a = 30 * Math.PI / 180, e = [-Math.sin(a) * 11, 17.5 + 0.6, Math.cos(a) * 11], g = zm(pr([e[0], 17.5 + 5, e[2]]));
    const o = { at: [1000, 700], scale: 1.4, mirror: true, hide: ['crossbow'] };
    const r = A.reach(C, {}, 'n', g, Object.assign({ bend: [-145, -20] }, o), { ua: [-180, 180, 4], fa: [-150, 20, 4] });
    const R = A.hero(C, r.pose, o); R.put();
    A.log('pv_windlass_turn', `reach ${r.d.toFixed(1)} grip ${g.map(Math.round)}`); }
  return C.svg();
};
