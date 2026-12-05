// The Almonry inside (Cole, 2026-12-05: the abbey rebuild's first building end to end). We have just come in by the
// door, which is behind the camera: the room's other three walls, its beams, the counter across it with Brother Fenn
// behind, shelves of the stock and the belt (jars, tonics, cheese, candles, bandage, bread), sacks and barrels, meat on
// the beam hooks, a lantern over the counter, the moon through the side window. A slight drift of the view, no turning.
// Same solids and ink as the yard (town3d.js), lit by the lamps instead of the moon.
// Usage: node art/abbey_mock/interior.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Kit = require('../cover/paint/kit');
const Elev = require('./elev');
const Town3D = require('./town3d');
const CR = require('./creatures');
const { rng } = require('../party/engine');
const W = 1600, H = 1000, FL = 860;
const RX = 3.0, RZ = 7.0, RH = 3.1;   // the room: x -RX..RX, door wall at z 0 (behind us), back wall at RZ, ceiling RH
const LAMP = [0.2, 2.25, 3.9];
const img64 = n => { const f = path.join(__dirname, '../party/out/rig/worlds/keepers_yard_fenn_counter/' + n); return fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null; };
const KBODY = img64('body.png'), KARMS = img64('arms.png');   // Fenn behind the counter, his body and his arms apart

function camera(i) {   // 5 s inside: the eye settling after the cut, then drifting a little as if with the mouse
  const t = i / 30;
  return { cx: 0.12 * Math.sin(t * 0.45) - 0.05, cz: 1.25 + 0.12 * (1 - Math.min(1, t / 1.2)), E: 1.62, HZ: 505 + 10 * Math.sin(t * 0.33), th: 0.045 * Math.sin(t * 0.38 + 0.6), t: 40 + t, fadeIn: Math.max(0, 1 - t / 0.5) };
}

function frame(i) {
  const cam = camera(i);
  cam.lamps = [{ p: LAMP, k: 2.6 + 0.06 * Math.sin(cam.t * 2.1) }, { p: [-1.2, 1.25, 4.2], k: 0.7 }, { p: [2.6, 1.6, 4.2], k: 0.35 }];
  const K = Kit(5353, { W, H, HZ: cam.HZ, E: cam.E, FL });
  CR.bind(K.S.DEFS, 'room');
  const EL = Elev(K);
  const T = Town3D(K, { ...cam, FL }, EL.EM);
  const { raw, mix, lin, rad, f1, INK } = K;
  const b = T.Building(0, 0, 77);
  const { F, unit, box, prismN, slab, mats, win, door, timber, courses } = T;
  const M = (c, x = {}) => Object.assign({ c }, x);
  const face = (pts, mat, n, deco = []) => { const f = F(pts, mat, deco); f.n = n; return f; };
  const items = [];
  const camW = [cam.cx, cam.E, cam.cz], dist = p => Math.hypot(p[0] - camW[0], p[1] - camW[1], p[2] - camW[2]);
  const addUnits = () => { for (const u of b.units.splice(0)) { const c = u.c; items.push({ d: dist(c) + u.bias, draw: u.draw }); } };

  // ---- the shell: floorboards, three walls of old plaster on timber, the ceiling's boards (inner faces only)
  // boards as the reference rooms' floors are: each plank its own tone, butt joints staggered, nail heads, knots, dark gaps
  const boards = x => { let s = ''; const base = x.col || '#4a3a2a', mq = x.proj([[x.umin - 1, -1], [x.umax + 1, -1], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0);
    if (mq) s += `<path d="${T.P2(mq)}" fill="${mix(base, '#05040a', 0.6)}"/>`;
    for (let u = x.umin, k = 0; u < x.umax; u += 0.22, k++) { const r = rng(900 + k); let v = -r() * 2;
      while (v < x.vmax) { const L = 1.2 + r() * 2.2, t = (r() - 0.5) * 0.4, knot = r(), q = x.proj([[u + 0.012, v + 0.01], [u + 0.208, v + 0.01], [u + 0.208, v + L - 0.01], [u + 0.012, v + L - 0.01]], 0.001);
        if (q) { const c = mix(base, t < 0 ? '#0a0604' : '#c8a878', Math.abs(t)); s += `<path d="${T.P2(q)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.4)}" stroke-opacity="0.6"/>`;
          s += x.line(u + 0.06, v + 0.1, u + 0.07, v + L - 0.1, 0.002, x.lw * 0.35, mix(c, '#000', 0.4), 0.6) + x.line(u + 0.15, v + 0.2, u + 0.14, v + L - 0.3, 0.002, x.lw * 0.35, mix(c, '#000', 0.4), 0.5);
          for (const vv of [v + 0.06, v + L - 0.06]) { const p = x.P(u + 0.11, vv, 0.002); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.6, 0.012 * x.pxm))}" fill="#1a1410"/>`; }
          if (knot < 0.25) { const p = x.P(u + 0.1, v + L * 0.5, 0.002); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.025 * x.pxm)}" ry="${f1(0.012 * x.pxm)}" fill="${mix(c, '#000', 0.45)}"/>`; } }
        v += L; } }
    return s; };
  const floorGrit = x => { const r = rng(11); let s = '';
    for (let k = 0; k < 14; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax * 0.6, w = 0.3 + r() * 0.8; const q = x.proj(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * Math.PI * 2; return [u + Math.cos(a) * w * (0.6 + r() * 0.5), v + Math.sin(a) * w * 0.5 * (0.6 + r() * 0.5)]; }), 0.005); if (q) s += `<path d="${T.P2(q)}" fill="#1e160e" opacity="${f1(0.2 + r() * 0.25)}"/>`; }
    for (let k = 0; k < 90; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, a = r() * Math.PI; s += x.line(u, v, u + Math.cos(a) * 0.2, v + Math.sin(a) * 0.2, 0.005, x.lw * 0.7, mix('#8a7440', '#c0a860', r()), 0.6); }
    return s; };
  // the walls: a stone dado to waist height (where the sacks and the boots go), old plaster above, a rail between
  const dado = sd => x => { let o = courses(sd, 0.3)(x); const q = x.proj([[x.umin - 1, 1.05], [x.umax + 1, 1.05], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.001);
    if (q) o += `<path d="${T.P2(q)}" fill="${x.col}"/>` + T.mottle(x) + T.wash(x) + T.stains(x); return o + x.line(x.umin - 1, 1.05, x.umax + 1, 1.05, 0.02, x.lw * 3, '#2a1c12'); };
  const pl = M('#7a7064');
  const shell = [
    face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#4a3a2a'), [0, 1, 0], [boards, floorGrit]),
    face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [-RX, RH, RZ]], pl, [0, 0, -1], [dado(301), timber([-2.9, -1.0, 1.0, 2.9], [2.75], [[1.0, 0.1, 2.9, 2.7]]), door(-2.0, 1.0, 2.1, { shape: 'rect', leaves: 0, depth: 1.2, inner: (x, off) => { const q = x.proj([[-2.5, 0], [-1.5, 0], [-1.5, 2.1], [-2.5, 2.1]], off * 0.3); return q ? `<path d="${T.P2(q)}" fill="#0c0806" opacity="0.85"/>` : ''; } }),
      x => { const q = x.proj([[-2.5, 0.05], [-1.5, 0.05], [-1.55, 2.08], [-2.45, 2.08]], 0.05); return q ? `<path d="${T.P2(q)}" fill="#5a2a24" opacity="0.92"/>` + x.line(-2.3, 0.05, -2.32, 2.05, 0.06, x.lw * 0.7, '#2a1410') + x.line(-1.8, 0.05, -1.76, 2.05, 0.06, x.lw * 0.7, '#2a1410') : ''; }]),
    face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], pl, [1, 0, 0], [dado(302), timber([0.2, 3.1, 6.4].map(z => RZ / 2 - z), [2.75])]),
    face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], pl, [-1, 0, 0], [dado(303), timber([0.2, 3.1, 6.4].map(z => z - RZ / 2), [2.75]), win(RZ / 2 - 4.2, 1.0, 0.9, 1.25, { shape: 'rect', lit: false, depth: 0.45 }),
      x => { const q = x.proj([[RZ / 2 - 4.2 - 0.45, 1.0], [RZ / 2 - 4.2 + 0.45, 1.0], [RZ / 2 - 4.2 + 0.45, 2.25], [RZ / 2 - 4.2 - 0.45, 2.25]], -0.44); return q ? `<path d="${T.P2(q)}" fill="#6a7a9a" opacity="0.85"/>` + x.line(RZ / 2 - 4.2, 1.0, RZ / 2 - 4.2, 2.25, -0.43, x.lw * 1.2) + x.line(RZ / 2 - 4.2 - 0.45, 1.6, RZ / 2 - 4.2 + 0.45, 1.6, -0.43, x.lw * 1.2) : ''; }]),
    face([[-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0], [-RX, RH, 0]], M('#1a1410'), [0, -1, 0], [boards]),
  ];
  for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
  // the ceiling's boards only lit near the lantern; away from it they go up into the dark
  items.push({ d: 999.5, draw: () => { const q = T.projW([[-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0.3], [-RX, RH, 0.3]]), c = T.ptW([LAMP[0], RH, LAMP[2]]); if (!q || !c) return '';
    return `<path d="${T.P2(q)}" fill="${rad(c[0], c[1], 700, [[0.12, '#05040a', 0], [0.55, '#05040a', 0.45], [1, '#05040a', 0.75]])}"/>`; } });
  // the moon through the side window: a pale shaft, its patch on the boards, the dust turning in it
  { const d = [-0.72, -0.5, -0.12], win = [[RX, 1.0, 3.75], [RX, 1.0, 4.65], [RX, 2.25, 4.65], [RX, 2.25, 3.75]], pts = win.map(p => [p[0] + d[0] * p[1] / -d[1], 0.01, p[2] + d[2] * p[1] / -d[1]]);
    items.push({ d: 999, draw: () => { const q = T.projW(pts); return q ? `<g filter="${K.blur(2)}"><path d="${T.P2(q)}" fill="#a8b8e0" opacity="0.26"/></g>` : ''; } });
    items.push({ d: 4.2, draw: () => { const wq = win.map(T.ptW), fq = pts.map(T.ptW); if (wq.some(v => !v) || fq.some(v => !v)) return '';
      const all = [...wq, ...fq], cx0 = all.reduce((a2, v) => a2 + v[0], 0) / 8, cy0 = all.reduce((a2, v) => a2 + v[1], 0) / 8, hull = all.slice().sort((p1, p2) => Math.atan2(p1[1] - cy0, p1[0] - cx0) - Math.atan2(p2[1] - cy0, p2[0] - cx0));
      const wc = [(wq[0][0] + wq[2][0]) / 2, (wq[0][1] + wq[2][1]) / 2], fc = [(fq[0][0] + fq[2][0]) / 2, (fq[0][1] + fq[2][1]) / 2];
      let o = `<g filter="${K.blur(9)}"><path d="M${hull.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="${lin(wc[0], wc[1], fc[0], fc[1], [[0, '#b8c8f0', 0.34], [1, '#b8c8f0', 0.08]])}"/></g>`;
      for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, a2 = [wq[0][0] + (wq[3][0] - wq[0][0]) * t, wq[0][1] + (wq[3][1] - wq[0][1]) * t], b3 = [fq[0][0] + (fq[3][0] - fq[0][0]) * t, fq[0][1] + (fq[3][1] - fq[0][1]) * t];
        o += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b3[0])} ${f1(b3[1])}" stroke="#dce6ff" stroke-width="${f1(1 + (k % 3))}" opacity="${f1(0.06 + (k % 2) * 0.05)}"/>`; }   // rays through the panes
      const r = rng(17); for (let k = 0; k < 30; k++) { const t = r(), j = r(), p = [wc[0] + (fc[0] - wc[0]) * t + (j - 0.5) * 120 * (1 - t * 0.3), wc[1] + (fc[1] - wc[1]) * t + Math.sin(cam.t * 0.6 + k) * 4]; o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.5 + r())}" fill="#dce6ff" opacity="${f1(0.2 + r() * 0.4)}"/>`; }
      return o; } }); }
  // ---- beams across the room and the posts in the back corners
  for (const z of [2.1, 3.45, 5.2]) unit(b, [box(-RX, RX, RH - 0.28, RH, z - 0.14, z + 0.14, mats.timber, { front: [x => x.line(x.umin, 0.08, x.umax, 0.1, 0.005, x.lw * 0.6, '#1a120a')] })], [], { bias: 20 });
  for (const x0 of [-RX, RX - 0.24]) unit(b, [box(x0, x0 + 0.24, 0, RH, RZ - 0.24, RZ, mats.timber, {})], [], { bias: 20 });
  // cobwebs in the top corners
  items.push({ d: 50, draw: () => { let s = ''; for (const [cx_, cz_, sx, sz] of [[-RX, RZ, 1, -1], [RX, RZ, -1, -1]]) { const c = T.ptW([cx_, RH - 0.28, cz_]); if (!c) continue;
      for (let k = 1; k <= 4; k++) { const a = T.ptW([cx_ + sx * 0.18 * k, RH - 0.28, cz_]), bb = T.ptW([cx_, RH - 0.28 - 0.16 * k, cz_ + sz * 0.02]), m = T.ptW([cx_ + sx * 0.1 * k, RH - 0.28 - 0.06 * k, cz_]); if (a && bb && m) s += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1] + 6)} ${f1(bb[0])} ${f1(bb[1])}" fill="none" stroke="#c8c8c8" stroke-width="0.8" opacity="0.35"/>`; }
      for (let k = 0; k < 4; k++) { const e = T.ptW([cx_ + sx * 0.75 * Math.cos(k * 0.4), RH - 0.28 - 0.7 * Math.sin(k * 0.4 + 0.2), cz_]); if (e) s += `<path d="M${f1(c[0])} ${f1(c[1])} L${f1(e[0])} ${f1(e[1])}" stroke="#c8c8c8" stroke-width="0.7" opacity="0.3"/>`; } } return s; } });

  // ---- shelves: along the back wall right of the store-room door, and down the left wall
  const shelfGoods = (x0, x1, y, z, seed, along = 'x') => { const r = rng(seed), kinds = ['jar', 'jar', 'bottle', 'bottle', 'cheese', 'candles', 'roll', 'jar', 'bottle'];
    for (let t = 0.08; t < 0.95; t += 0.06 + r() * 0.08) { if (r() < 0.12) continue; const kind = kinds[Math.floor(r() * kinds.length)], sd = Math.floor(r() * 99991) + 1, p3 = along === 'x' ? [x0 + (x1 - x0) * t, y, z] : [z, y, x0 + (x1 - x0) * t];
      const fd = r() < 0.5 ? 1 : -1, c = T.toC(p3); if (c[2] < 0.5) continue; items.push({ d: dist(p3) - 0.02, draw: () => { const p = T.ptW(p3); return p ? CR[kind](p, FL / c[2], cam.t, fd, 0, sd) : ''; } }); } };
  for (const y of [0.85, 1.42, 1.98]) { unit(b, [box(0.15, 2.75, y - 0.04, y, RZ - 0.4, RZ - 0.02, M('#5a4028'), { front: [x => x.line(x.umin, 0.02, x.umax, 0.02, 0.003, x.lw * 0.6, '#2a1a0e')] })], [], { bias: 0.5 }); shelfGoods(0.25, 2.65, y, RZ - 0.22, Math.round(y * 100)); }
  for (const x0 of [0.12, 2.75]) unit(b, [box(x0, x0 + 0.07, 0, 2.3, RZ - 0.4, RZ - 0.02, M('#4a3420'), {})], [], { bias: 0.5 });
  for (const y of [0.8, 1.4, 2.0]) { unit(b, [box(-RX + 0.02, -RX + 0.38, y - 0.04, y, 3.6, 5.9, M('#5a4028'), { right: [x => x.line(x.umin, 0.02, x.umax, 0.02, 0.003, x.lw * 0.6, '#2a1a0e')] })], [], { bias: 0.5 }); shelfGoods(3.65, 5.85, y, -RX + 0.2, Math.round(y * 37), 'z'); }
  // ---- the counter across the room: a boarded front, a worn top; Fenn behind it at the ledger
  const CZ0 = 4.0, CZ1 = 4.62, CX0 = -1.45, CX1 = 1.55, CHT = 0.97;
  // the counter's boards: upright planks each its own tone, two ledges nailed across, a scuffed kick at the foot where
  // the queue's boots have worn it, and the top third warmed by the candle on the counter
  const planksV = x => { let s = ''; const base = x.col || '#5a3e26', r = rng(Math.round((x.umin + 7) * 97)), W0 = x.umax - x.umin;
    const mq = x.proj([[x.umin - 1, -1], [x.umax + 1, -1], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.001);
    if (mq) s += `<path d="${T.P2(mq)}" fill="${mix(base, '#05040a', 0.65)}"/>`;
    for (let u = x.umin; u < x.umax - 0.02; u += 0.2) { const t = (r() - 0.5) * 0.5, c = mix(base, t < 0 ? '#0a0604' : '#c8a070', Math.abs(t)), sh = r() * 0.05,
      q = x.proj([[u + 0.01, 0.02 + sh * 0.3], [Math.min(x.umax, u + 0.19), 0.02], [Math.min(x.umax, u + 0.19), x.vmax - 0.01], [u + 0.01, x.vmax - 0.01 - sh]], 0.002);
      if (!q) continue;
      s += `<path d="${T.P2(q)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.5)}" stroke-opacity="0.7"/>`;
      s += x.line(u + 0.06 + r() * 0.03, 0.08, u + 0.07, x.vmax - 0.1, 0.003, x.lw * 0.35, mix(c, '#000', 0.4), 0.55) + x.line(u + 0.14, 0.15, u + 0.13 + r() * 0.03, x.vmax * (0.4 + r() * 0.5), 0.003, x.lw * 0.35, mix(c, '#000', 0.4), 0.45);
      if (r() < 0.3) { const p = x.P(u + 0.1, 0.2 + r() * 0.6, 0.003); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.012 * x.pxm)}" ry="${f1(0.022 * x.pxm)}" fill="${mix(c, '#000', 0.5)}"/>`; } }
    // ledges across, with nail heads
    for (const v of [0.18, 0.72]) { const q = x.proj([[x.umin, v - 0.045], [x.umax, v - 0.045], [x.umax, v + 0.045], [x.umin, v + 0.045]], 0.025);
      if (q) s += `<path d="${T.P2(q)}" fill="${mix(base, '#000', 0.25)}" stroke="${INK}" stroke-width="${f1(x.lw * 0.9)}"/>` + x.line(x.umin, v + 0.045, x.umax, v + 0.045, 0.026, x.lw * 0.8, mix(base, '#e8c898', 0.35), 0.8);
      for (let u = x.umin + 0.1; u < x.umax; u += 0.2) { const p = x.P(u, v, 0.03); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.7, 0.011 * x.pxm))}" fill="#14100c"/>`; } }
    // boot scuffs and mud at the foot, worn pale patches at hip height where the sacks are leant
    for (let k = 0; k < W0 * 3; k++) { const u = x.umin + r() * W0, q = x.proj([[u, 0.02], [u + 0.15 + r() * 0.2, 0.02], [u + 0.1 + r() * 0.15, 0.08 + r() * 0.14], [u - 0.02, 0.06 + r() * 0.1]], 0.004);
      if (q) s += `<path d="${T.P2(q)}" fill="#2a2016" opacity="${f1(0.4 + r() * 0.3)}"/>`; }
    for (let k = 0; k < W0 * 1.2; k++) { const u = x.umin + 0.2 + r() * (W0 - 0.4), v = 0.35 + r() * 0.3, q = x.proj([[u, v], [u + 0.2, v + 0.03], [u + 0.18, v + 0.12], [u + 0.02, v + 0.1]], 0.004);
      if (q) s += `<path d="${T.P2(q)}" fill="#d8b888" opacity="0.13"/>`; }
    // shadow cast down the front by the top's overhang, and the candle's warmth just under it
    { const q = x.proj([[x.umin, x.vmax - 0.09], [x.umax, x.vmax - 0.09], [x.umax, x.vmax], [x.umin, x.vmax]], 0.005); if (q) s += `<path d="${T.P2(q)}" fill="#05040a" opacity="0.55"/>`; }
    return s; };
  // one counter: the boarded body (no top of its own), then its single top board, then the top's front lip over the body
  unit(b, [box(CX0, CX1, 0, CHT, CZ0, CZ1, M('#86603c'), { front: [planksV, x => x.line(0.6 - 0.25, 0.62, 0.6 + 0.25, 0.62, 0.01, x.lw * 6, '#2a2a30') + x.line(0.6, 0.66, 0.6, 0.56, 0.012, x.lw * 2.5, '#0c0a08')], left: [planksV], right: [planksV] }).filter(f => f.n[1] < 0.9)], [], { bias: 0 });
  // the top (drawn behind Fenn, so his hands lie on it) with what is on it: the day ledger, the dish of ostia, scales, a candle
  const top = box(CX0 - 0.06, CX1 + 0.06, CHT, CHT + 0.06, CZ0 - 0.06, CZ1 + 0.04, M('#6a4a2e'), { top: [x => { let s = ''; const r = rng(9); for (let k = 0; k < 30; k++) { const u = x.umin + r() * (x.umax - x.umin); s += x.line(u, x.vmax * r(), u + 0.3 + r() * 0.5, x.vmax * r(), 0.002, x.lw * 0.4, '#3a2414', 0.5); } return s; }] });
  unit(b, [top.filter(f => f.n[1] < -0.9 || Math.abs(f.n[1]) < 0.9)], [], { c: [0, CHT, CZ0 - 0.2], bias: -0.5 });   // the lip, drawn over the body
  unit(b, [top.filter(f => f.n[1] > 0.9)], [], { c: [0, CHT, CZ1 + 0.5], bias: 0.3, post: () => {
    let s = '';
    const ledger = [[0.05, CHT + 0.065, 4.25], [0.75, CHT + 0.065, 4.22], [0.78, CHT + 0.065, 4.58], [0.02, CHT + 0.065, 4.6]], q = T.projW(ledger);
    if (q) { s += `<path d="${T.P2(q)}" fill="#e2d8be" stroke="${INK}" stroke-width="1.2"/>`; const a = T.ptW([0.4, CHT + 0.066, 4.24]), bb = T.ptW([0.4, CHT + 0.066, 4.59]); if (a && bb) s += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(bb[0])} ${f1(bb[1])}" stroke="#8a7a5a" stroke-width="1.4"/>`;
      for (let k = 0; k < 7; k++) { const z = 4.28 + k * 0.045; for (const [u0, u1] of [[0.1, 0.36], [0.44, 0.72]]) { const l = T.lineW([u0, CHT + 0.067, z], [u1 - (k % 3) * 0.04, CHT + 0.067, z]); s += T.seg(l, 0.9, k === 3 ? '#7a1e18' : '#2a2420', 0.7); } } }
    const dish = T.projW(Array.from({ length: 12 }, (_, k) => [-0.85 + Math.cos(k / 12 * Math.PI * 2) * 0.16, CHT + 0.07, 4.3 + Math.sin(k / 12 * Math.PI * 2) * 0.12]));
    if (dish) { s += `<path d="${T.P2(dish)}" fill="#6a6a66" stroke="${INK}" stroke-width="1.2"/>`; for (let k = 0; k < 6; k++) { const p = T.ptW([-0.93 + (k % 3) * 0.07, CHT + 0.08, 4.26 + Math.floor(k / 3) * 0.07]); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.4" fill="#74777b" stroke="${INK}" stroke-width="0.8"/><rect x="${f1(p[0] - 1)}" y="${f1(p[1] - 1)}" width="2" height="3" fill="#1a1818"/>`; } }
    const sc = (p3) => T.ptW(p3), sb = sc([-0.35, CHT + 0.06, 4.3]), st = sc([-0.35, CHT + 0.42, 4.3]), sl = sc([-0.55, CHT + 0.38, 4.3]), sr = sc([-0.15, CHT + 0.4, 4.3]);
    if (sb && st && sl && sr) { s += `<path d="M${f1(sb[0])} ${f1(sb[1])} L${f1(st[0])} ${f1(st[1])} M${f1(sl[0])} ${f1(sl[1])} L${f1(sr[0])} ${f1(sr[1])}" stroke="#8a7444" stroke-width="2.4"/>`;
      for (const [p, dy] of [[sl, 1], [sr, 0.7]]) s += `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(p[0] - 10)} ${f1(p[1] + 34 * dy)} M${f1(p[0])} ${f1(p[1])} L${f1(p[0] + 10)} ${f1(p[1] + 34 * dy)}" stroke="#5a5a5a" stroke-width="0.8"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] + 34 * dy)}" rx="14" ry="3.5" fill="#8a7444" stroke="${INK}" stroke-width="1"/>`; }
    const cb = sc([-1.2, CHT + 0.06, 4.2]), ct = sc([-1.2, CHT + 0.26, 4.2]); if (cb && ct) s += `<rect x="${f1(cb[0] - 4)}" y="${f1(ct[1])}" width="8" height="${f1(cb[1] - ct[1])}" fill="#e4d8b8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(ct[0])}" cy="${f1(ct[1] - 7)}" r="${f1(28 + Math.sin(cam.t * 3) * 0.6)}" fill="${rad(ct[0], ct[1] - 7, 30, [[0, '#ffb060', 0.45], [1, '#ffb060', 0]])}"/><path d="M${f1(ct[0])} ${f1(ct[1] - 2)} q4 -6 0 -14 q-4 8 0 14" fill="#ffd27a"/>`;
    return s; } });
  // Brother Fenn behind the counter
  // Brother Fenn behind the counter: his body hidden below the counter's far edge (he stands behind it), his forearms
  // and hands laid over its top
  if (KBODY) { const p3 = [0.95, 0, 4.74], c = T.toC(p3); items.push({ d: dist(p3), draw: () => {
    const p = T.ptW(p3), sc = FL / c[2] / 325; if (!p) return '';
    const e0 = T.ptW([CX0 - 0.06, CHT + 0.06, CZ1 + 0.04]), e1 = T.ptW([CX1 + 0.06, CHT + 0.06, CZ1 + 0.04]), im = (h) => `<image href="${h}" x="${f1(p[0] - 300 * sc)}" y="${f1(p[1] - 790 * sc)}" width="${f1(600 * sc)}" height="${f1(820 * sc)}" preserveAspectRatio="none"/>`;
    let clip = '';
    if (e0 && e1) { const k = (e1[1] - e0[1]) / (e1[0] - e0[0]), yl = e0[1] + k * (-2000 - e0[0]), yr = e0[1] + k * (W + 2000 - e0[0]), id = K.id('fb');
      clip = `<clipPath id="${id}"><path d="M-2000 -2000 L${W + 2000} -2000 L${W + 2000} ${f1(yr)} L-2000 ${f1(yl)} Z"/></clipPath>`; return clip + `<g clip-path="url(#${id})">${im(KBODY)}</g>` + (KARMS ? im(KARMS) : ''); }
    return im(KBODY) + (KARMS ? im(KARMS) : ''); } }); }
  // ---- sacks and barrels by the walls, a basket on the floor, meat and onions on the beam hooks
  for (const [kind, p3, sd] of [['sack', [-2.55, 0, 2.4], 11], ['sack', [-2.2, 0, 2.9], 23], ['sack', [-2.65, 0, 3.3], 37], ['basket', [-1.7, 0, 2.3], 41], ['sack', [2.4, 0, 5.6], 53], ['basket', [1.6, 0, 5.9], 61], ['sack', [-2.4, 0, 5.4], 71], ['sack', [-1.9, 0, 5.9], 83],
     ['hanging', [-1.8, 2.82, 5.2], 95], ['onions', [-0.4, 2.82, 5.2], 96], ['hanging', [0.9, 2.82, 5.2], 97], ['onions', [2.0, 2.82, 3.45], 98], ['hanging', [-2.2, 2.82, 3.45], 99]]) {
    const c = T.toC(p3); if (c[2] < 0.6) continue; items.push({ d: dist(p3), draw: () => { const p = T.ptW(p3); return p ? CR[kind](p, FL / c[2], cam.t, sd % 2 ? 1 : -1, 0, sd) : ''; } }); }
  for (const [x0, z0, sd] of [[2.45, 2.5, 1], [2.5, 3.35, 2], [2.0, 2.95, 3]]) unit(b, [prismN(x0, z0, 0.34 + (sd % 2) * 0.04, 10, 0, 0.82 + sd * 0.04, mats.wood, () => [x => x.line(x.umin - 1, 0.16, x.umax + 1, 0.16, 0.01, x.lw * 1.4, '#2a2a30') + x.line(x.umin - 1, x.vmax - 0.14, x.umax + 1, x.vmax - 0.14, 0.01, x.lw * 1.4, '#2a2a30')], M('#3a2a1a'))], []);
  // the lantern hanging from the middle beam over the counter: a square iron lantern on a chain, horn panes glowing with
  // the candle inside, iron straps at the corners and round the middle, a pyramid cap flared at the eave with a ring on
  // top, a dished tray for a base; seen from below and in front, so the tray's underside and the cap's near slopes show
  items.push({ d: dist(LAMP) - 0.05, draw: () => {
    const hs = 0.085, y0 = LAMP[1] - 0.13, y1 = LAMP[1] + 0.07, P3 = (x, y, z) => T.ptW([LAMP[0] + x, y, LAMP[2] + z]), pm = T.pxmAt([LAMP[0], LAMP[1], LAMP[2]]), lw = Math.max(0.8, pm * 0.006);
    const C4 = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]], fl = 1 + 0.015 * Math.sin(cam.t * 2.1), iron = '#26262c', ironL = '#5a5a62';
    const vis = (n, c) => (camW[0] - c[0]) * n[0] + (camW[1] - c[1]) * n[1] + (camW[2] - c[2]) * n[2] > 0;
    const path = pts => { const q = pts.map(v => P3(...v)); return q.some(v => !v) ? null : 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z'; };
    const ln = (a, b2, w, col, op = 1) => { const A = P3(...a), Bq = P3(...b2); return A && Bq ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(Bq[0])} ${f1(Bq[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const c = P3(0, (y0 + y1) / 2, 0), hk = T.ptW([LAMP[0], RH - 0.28, LAMP[2]]), rg = P3(0, y1 + 0.17, 0); if (!c) return '';
    let o = `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(320 * fl)}" fill="${rad(c[0], c[1], 320 * fl, [[0, '#ffc070', 0.3], [0.4, '#ffb060', 0.09], [1, '#ffb060', 0]])}"/>`;
    // the chain, link by link, from the beam's hook to the ring
    if (hk && rg) { const n = Math.max(4, Math.round(Math.hypot(hk[0] - rg[0], hk[1] - rg[1]) / (pm * 0.035))); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = hk[0] + (rg[0] - hk[0]) * t, y = hk[1] + (rg[1] - hk[1]) * t, L2 = Math.hypot(hk[0] - rg[0], hk[1] - rg[1]) / n * 0.62;
      o += k % 2 ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(Math.max(0.8, L2 * 0.18))}" ry="${f1(L2)}" fill="none" stroke="${iron}" stroke-width="${f1(lw * 1.4)}"/>` : `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(L2 * 0.5)}" ry="${f1(L2)}" fill="none" stroke="${iron}" stroke-width="${f1(lw * 1.4)}"/>`; } }
    // the far panes, dimmer, then the candle, then the near panes over it
    const sides = C4.map((a, k) => { const b2 = C4[(k + 1) % 4], n = [(a[1] + b2[1]) / 2 / hs, 0, ...[]], nn = [((a[0] + b2[0]) / 2) / hs, 0, ((a[1] + b2[1]) / 2) / hs], cc = [LAMP[0] + (a[0] + b2[0]) / 2, (y0 + y1) / 2, LAMP[2] + (a[1] + b2[1]) / 2]; return { a, b2, nn, front: vis(nn, cc) }; });
    const pane = (sd, dim) => { const d = path([[sd.a[0], y0, sd.a[1]], [sd.b2[0], y0, sd.b2[1]], [sd.b2[0], y1, sd.b2[1]], [sd.a[0], y1, sd.a[1]]]); if (!d) return '';
      const m = P3((sd.a[0] + sd.b2[0]) / 2, (y0 + y1) / 2, (sd.a[1] + sd.b2[1]) / 2);
      return `<path d="${d}" fill="${dim ? '#c8803a' : rad(m[0], m[1], pm * 0.12, [[0, '#fff0c0'], [0.55, '#ffc060'], [1, '#d08030']])}" opacity="${dim ? 0.8 : 0.8}"/>` + `<path d="${d}" fill="url(#mottle)" opacity="0.35"/>`; };
    for (const sd of sides) if (!sd.front) o += pane(sd, true);
    { const cb = P3(0, y0 + 0.012, 0), ct = P3(0, y0 + 0.07, 0); if (cb && ct) { const w = pm * 0.016; o += `<rect x="${f1(cb[0] - w)}" y="${f1(ct[1])}" width="${f1(w * 2)}" height="${f1(cb[1] - ct[1])}" fill="#f0e4c4"/><ellipse cx="${f1(ct[0])}" cy="${f1(ct[1] - pm * 0.018)}" rx="${f1(pm * 0.009)}" ry="${f1(pm * 0.022 * fl)}" fill="#fff8d8"/>`; } }
    for (const sd of sides) if (sd.front) o += pane(sd, false);
    // iron: corner straps, the bands at top, middle and foot, a cross on each near pane
    for (const [x, z] of C4) o += ln([x, y0 - 0.005, z], [x, y1 + 0.005, z], lw * 3.2, iron);
    for (const y of [y0, (y0 + y1) / 2 + 0.012, y1]) for (const sd of sides) if (sd.front || y === y1) o += ln([sd.a[0], y, sd.a[1]], [sd.b2[0], y, sd.b2[1]], lw * (y === (y0 + y1) / 2 + 0.012 ? 1.6 : 2.6), iron);
    for (const sd of sides) if (sd.front) { const mx = (sd.a[0] + sd.b2[0]) / 2, mz = (sd.a[1] + sd.b2[1]) / 2; o += ln([mx, y0, mz], [mx, y1, mz], lw * 1.3, iron, 0.9); }
    for (const [x, z] of C4) { const pq = P3(x, y1 + 0.004, z); if (pq) o += `<circle cx="${f1(pq[0])}" cy="${f1(pq[1])}" r="${f1(lw * 1.6)}" fill="${ironL}" stroke="${iron}" stroke-width="${f1(lw * 0.6)}"/>`; }
    // the cap: flared eave, its underside dark, the near slopes catching the candle's light from the vents
    const eh = hs * 1.22, ye = y1 + 0.012, ap = [0, y1 + 0.14, 0], E4 = [[-eh, -eh], [eh, -eh], [eh, eh], [-eh, eh]];
    { const d = path(E4.map(([x, z]) => [x, ye, z])); if (d) o += `<path d="${d}" fill="#3a2a20" stroke="${iron}" stroke-width="${f1(lw)}"/>`; }   // the eave's underside, warmed by the panes
    for (let k = 0; k < 4; k++) { const a = E4[k], b2 = E4[(k + 1) % 4], mid = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2], nn = [mid[0], 0.9 * eh, mid[1]], cc = [LAMP[0] + mid[0] * 0.6, ye + 0.05, LAMP[2] + mid[1] * 0.6];
      if (!vis(nn, cc)) continue; const d = path([[a[0], ye, a[1]], [b2[0], ye, b2[1]], ap]); if (d) o += `<path d="${d}" fill="${k === 0 ? '#3a3a42' : '#2e2e36'}" stroke="${INK}" stroke-width="${f1(lw * 1.2)}" stroke-linejoin="round"/>` + ln([mid[0] * 0.9, ye + 0.01, mid[1] * 0.9], [mid[0] * 0.35, ye + 0.09, mid[1] * 0.35], lw * 1.4, '#ffb860', 0.5); }
    if (rg) o += `<circle cx="${f1(rg[0])}" cy="${f1(rg[1])}" r="${f1(pm * 0.018)}" fill="none" stroke="${iron}" stroke-width="${f1(lw * 2)}"/>`;
    // the tray underneath, its underside toward us, a drip of wax at its lip
    { const tb = hs * 1.12, d = path([[-tb, y0 - 0.012, -tb], [tb, y0 - 0.012, -tb], [tb, y0 - 0.012, tb], [-tb, y0 - 0.012, tb]]); if (d) o += `<path d="${d}" fill="#1a1a20" stroke="${INK}" stroke-width="${f1(lw * 1.2)}"/>`;
      o += ln([-tb, y0 - 0.006, -tb], [tb, y0 - 0.006, -tb], lw * 3, '#3a3a42'); const dr = P3(0.03, y0 - 0.012, -tb); if (dr) o += `<path d="M${f1(dr[0])} ${f1(dr[1])} q1 ${f1(pm * 0.01)} 0 ${f1(pm * 0.014)}" stroke="#c8bca0" stroke-width="${f1(lw * 1.4)}" stroke-linecap="round" opacity="0.8"/>`; }
    // light through the panes falling in soft bars on the ceiling above
    return o; } });
  addUnits();
  for (const it of items.sort((a, b2) => b2.d - a.d)) raw(it.draw());
  // dust in the lamp light, the corners falling into dark, the cut from black
  { const p = T.ptW(LAMP), r = rng(3); if (p) for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * 260, y = ((r() * 300 + cam.t * (6 + r() * 8)) % 300) - 150; raw(`<circle cx="${f1(p[0] + Math.cos(a) * d)}" cy="${f1(p[1] + y + Math.sin(a) * 60)}" r="${f1(0.6 + r() * 1.2)}" fill="#ffe0b0" opacity="${f1(0.2 + r() * 0.4)}"/>`); } }
  { const p = T.ptW(LAMP), c0 = T.ptW([CX0 + 0.2, CHT, CZ0 + 0.2]), c1 = T.ptW([CX1 - 0.2, CHT, CZ0 + 0.2]); if (p && c0 && c1)
    raw(`<g filter="${K.blur(14)}" style="mix-blend-mode:screen"><path d="M${f1(p[0] - 14)} ${f1(p[1])} L${f1(p[0] + 14)} ${f1(p[1])} L${f1(c1[0])} ${f1(c1[1])} L${f1(c0[0])} ${f1(c0[1])} Z" fill="${lin(p[0], p[1], p[0], c0[1], [[0, '#ffc070', 0.22], [1, '#ffc070', 0.02]])}"/></g>`); }
  { const p = T.ptW(LAMP) || [W / 2, H * 0.4]; raw(`<rect width="${W}" height="${H}" fill="${rad(p[0], p[1] + 140, W * 0.78, [[0.3, '#05040a', 0], [0.75, '#05040a', 0.35], [1, '#05040a', 0.8]])}"/>`); }
  if (cam.fadeIn > 0) raw(`<rect width="${W}" height="${H}" fill="#000" opacity="${f1(cam.fadeIn * 100) / 100}"/>`);
  return K;
}

if (require.main === module) {
  const [dir, a, b] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = +a; i <= +b; i++) frame(i).write(path.join(dir, `int_${String(i).padStart(4, '0')}.svg`));
}
module.exports = { frame, camera };
