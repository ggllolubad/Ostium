// One room of the abbey seen from just inside its door (Cole, 2026-12-05: the abbey rebuild's interiors). We have come in
// by the door, which is behind the camera: the room's other three walls, its floor and ceiling, what is in it, its
// keeper. A slight drift of the view, no turning. Same solids and ink as the yard (town3d.js), lit by the room's own
// lights instead of the moon. This holds what every room shares (camera, floors, walls, the moon through a window, an
// iron lantern, dust, shelves of goods, the keeper's picture, the dark falling in at the edges); each room's own script
// (interior.js the Almonry, interior_smithy.js the Smithy, ...) builds what is in it.
'use strict';
const fs = require('fs');
const path = require('path');
const Kit = require('../cover/paint/kit');
const Elev = require('./elev');
const Town3D = require('./town3d');
const CR = require('./creatures');
const { rng } = require('../party/engine');

module.exports = function Room(spec) {
  // ROOM_MODE=still (the game's picture of the room: the view at rest, no cut from black) or mask (the same view with the
  // keeper drawn flat in one colour over black, for the game's hover and clicks);
  // ROOM_SCALE draws past the stage on every side (1.2: 1920 x 1200 round the same 1600 x 1000 middle), so the
  // picture fills a wider window and can drift with the mouse (art/abbey_mock/room_bake.py). The scene is drawn as
  // ever on its 1600 x 1000 stage; only the picture's window is widened, and the washes, fades and filter regions
  // that were sized to the stage are stretched to the new edges (overscan() below)
  const MODE = process.env.ROOM_MODE || '', SCL = +(process.env.ROOM_SCALE || 1), KPLACE = {};
  const W = 1600, H = 1000, FL = spec.FL || 860, MX = Math.round(800 * (SCL - 1)), MY = Math.round(500 * (SCL - 1));
  function camera(i) {   // 5 s inside: the eye settling after the cut, then drifting a little as if with the mouse
    const t = i / 30, c0 = spec.cam || {};
    if (MODE) return { cx: -0.05 + (c0.x || 0), cz: c0.z ?? 1.25, E: c0.E || 1.62, HZ: c0.HZ || 505, th: 0.045 * Math.sin(0.6) + (c0.th || 0), t: 41.5, fadeIn: 0 };
    return { cx: 0.12 * Math.sin(t * 0.45) - 0.05 + (c0.x || 0), cz: (c0.z ?? 1.25) + 0.12 * (1 - Math.min(1, t / 1.2)), E: c0.E || 1.62, HZ: (c0.HZ || 505) + 10 * Math.sin(t * 0.33), th: 0.045 * Math.sin(t * 0.38 + 0.6) + (c0.th || 0), t: 40 + t, fadeIn: Math.max(0, 1 - t / 0.5) };
  }
  function frame(i) {
    const cam = camera(i);
    cam.lamps = spec.lamps(cam);
    const K = Kit(spec.seed || 5353, { W, H, HZ: cam.HZ, E: cam.E, FL });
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
    const { RX, RZ, RH } = spec;

    // ---- floors: boards as the reference rooms' floors are: each plank its own tone, butt joints staggered, nail heads, knots, dark gaps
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
    // flagstones: each flag its own cel, tone and hue, dark joints, cracks, a sunk one; soot and cinders trodden in
    const flags = (base = '#4e4a44', seed = 1) => x => { let s = ''; const mq = x.proj([[x.umin - 1, -1], [x.umax + 1, -1], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0);
      if (mq) s += `<path d="${T.P2(mq)}" fill="${mix(base, '#05040a', 0.7)}"/>`;
      for (let v = 0, row = 0; v < x.vmax; row++) { const r = rng(seed * 100 + row), L = 0.5 + r() * 0.45; let u = x.umin - r() * 0.6;
        while (u < x.umax) { const w = 0.45 + r() * 0.7, t = (r() - 0.5) * 0.36, hue = r(), g = 0.025, q = x.proj([[u + g, v + g], [u + w - g, v + g * 1.4], [u + w - g * 1.2, v + L - g], [u + g * 1.3, v + L - g]], 0.002);
          if (q) { let c = mix(base, t < 0 ? '#0a0a0e' : '#c8c4b8', Math.abs(t) * 1.4); c = hue < 0.25 ? mix(c, '#6a5038', 0.3) : hue < 0.45 ? mix(c, '#3e4a60', 0.25) : c; if (r() < 0.05) c = '#1e1a14';
            s += `<path d="${T.P2(q)}" fill="${c}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}" stroke-opacity="0.7"/>`;
            if (r() < 0.18) s += x.line(u + w * 0.3, v + L * 0.2, u + w * 0.6, v + L * 0.7, 0.003, x.lw * 0.6, INK, 0.6); }
          u += w; }
        v += L; }
      return s; };
    // the walls: a stone dado to waist height (where the sacks and the boots go), old plaster above, a rail between
    const dado = sd => x => { let o = courses(sd, 0.3)(x); const q = x.proj([[x.umin - 1, 1.05], [x.umax + 1, 1.05], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.001);
      if (q) o += `<path d="${T.P2(q)}" fill="${x.col}"/>` + T.mottle(x) + T.wash(x) + T.stains(x); return o + x.line(x.umin - 1, 1.05, x.umax + 1, 1.05, 0.02, x.lw * 3, '#2a1c12'); };
    // rough stone to the top, blackened by smoke from about head height up
    const sooty = sd => x => { let o = courses(sd, 0.34)(x); const a = x.P(0, 1.6, 0.003), b2 = x.P(0, x.vmax, 0.003), q = x.proj([[x.umin - 1, 1.2], [x.umax + 1, 1.2], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.003);
      if (q && a && b2) o += `<path d="${T.P2(q)}" fill="${lin(a[0], a[1], b2[0], b2[1], [[0, '#05030a', 0], [1, '#05030a', 0.7]])}"/>`; return o; };
    // shelves of small goods, one at a time, each its own sprite and seed
  const shelfGoods = (x0, x1, y, z, seed, along = 'x') => { const r = rng(seed), kinds = ['jar', 'jar', 'bottle', 'bottle', 'cheese', 'candles', 'roll', 'jar', 'bottle'];
    for (let t = 0.08; t < 0.95; t += 0.06 + r() * 0.08) { if (r() < 0.12) continue; const kind = kinds[Math.floor(r() * kinds.length)], sd = Math.floor(r() * 99991) + 1, p3 = along === 'x' ? [x0 + (x1 - x0) * t, y, z] : [z, y, x0 + (x1 - x0) * t];
      const fd = r() < 0.5 ? 1 : -1, c = T.toC(p3); if (c[2] < 0.5) continue; items.push({ d: dist(p3) - 0.02, draw: () => { const p = T.ptW(p3); return p ? CR[kind](p, FL / c[2], cam.t, fd, 0, sd) : ''; } }); } };
    // a figure-kit sprite standing (or hanging) at a point in the room
    const sprite = (kind, p3, sd, dir = 1) => { const c = T.toC(p3); if (c[2] < 0.6) return; items.push({ d: dist(p3), draw: () => { const p = T.ptW(p3); return p ? CR[kind](p, FL / c[2], cam.t, dir, 0, sd) : ''; } }); };
    // a keeper's picture (human canvas 600 x 820, ground 790) standing at p3; o.clipY(p) cuts it above a line (behind a counter)
    const keeper = (img, p3, o = {}) => { if (!img) return; const c = T.toC(p3); items.push({ tag: 'keeper', d: dist(p3) + (o.bias || 0), draw: () => { const p = T.ptW(p3), sc = FL / c[2] / (o.ppm || 325); if (!p) return '';
      KPLACE.box = [p[0] - 300 * sc, p[1] - 790 * sc, 600 * sc, 820 * sc]; KPLACE.flip = !!o.flip; KPLACE.p3 = p3;   // for the game's live keeper (room_bake.py)
      return `<image href="${img}" x="${f1(p[0] - 300 * sc)}" y="${f1(p[1] - 790 * sc)}" width="${f1(600 * sc)}" height="${f1(820 * sc)}" preserveAspectRatio="none"${o.flip ? ` transform="translate(${f1(2 * p[0])} 0) scale(-1 1)"` : ''}/>`; } }); };
    // the moon through a window in the right wall (z0..z1, y0..y1): a pale shaft, its patch on the floor, rays and dust
    const moonShaft = (z0, z1, y0, y1, x = RX) => {
  // the moon through the side window: a pale shaft, its patch on the boards, the dust turning in it
  { const d = [-0.72, -0.5, -0.12], win = [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], pts = win.map(p => [p[0] + d[0] * p[1] / -d[1], 0.01, p[2] + d[2] * p[1] / -d[1]]);
    items.push({ d: 999, draw: () => { const q = T.projW(pts); return q ? `<g filter="${K.blur(2)}"><path d="${T.P2(q)}" fill="#a8b8e0" opacity="0.26"/></g>` : ''; } });
    items.push({ d: 4.2, draw: () => { const wq = win.map(T.ptW), fq = pts.map(T.ptW); if (wq.some(v => !v) || fq.some(v => !v)) return '';
      const all = [...wq, ...fq], cx0 = all.reduce((a2, v) => a2 + v[0], 0) / 8, cy0 = all.reduce((a2, v) => a2 + v[1], 0) / 8, hull = all.slice().sort((p1, p2) => Math.atan2(p1[1] - cy0, p1[0] - cx0) - Math.atan2(p2[1] - cy0, p2[0] - cx0));
      const wc = [(wq[0][0] + wq[2][0]) / 2, (wq[0][1] + wq[2][1]) / 2], fc = [(fq[0][0] + fq[2][0]) / 2, (fq[0][1] + fq[2][1]) / 2];
      let o = `<g filter="${K.blur(9)}"><path d="M${hull.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="${lin(wc[0], wc[1], fc[0], fc[1], [[0, '#b8c8f0', 0.34], [1, '#b8c8f0', 0.08]])}"/></g>`;
      for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, a2 = [wq[0][0] + (wq[3][0] - wq[0][0]) * t, wq[0][1] + (wq[3][1] - wq[0][1]) * t], b3 = [fq[0][0] + (fq[3][0] - fq[0][0]) * t, fq[0][1] + (fq[3][1] - fq[0][1]) * t];
        o += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b3[0])} ${f1(b3[1])}" stroke="#dce6ff" stroke-width="${f1(1 + (k % 3))}" opacity="${f1(0.06 + (k % 2) * 0.05)}"/>`; }   // rays through the panes
      const r = rng(17); for (let k = 0; k < 30; k++) { const t = r(), j = r(), p = [wc[0] + (fc[0] - wc[0]) * t + (j - 0.5) * 120 * (1 - t * 0.3), wc[1] + (fc[1] - wc[1]) * t + Math.sin(cam.t * 0.6 + k) * 4]; o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.5 + r())}" fill="#dce6ff" opacity="${f1(0.2 + r() * 0.4)}"/>`; }
      return o; } }); }
    };
    // cobwebs in the back corners, under the beams
    const cobwebs = (y) => {
  // cobwebs in the top corners
  items.push({ d: 50, draw: () => { let s = ''; for (const [cx_, cz_, sx, sz] of [[-RX, RZ, 1, -1], [RX, RZ, -1, -1]]) { const c = T.ptW([cx_, y, cz_]); if (!c) continue;
      for (let k = 1; k <= 4; k++) { const a = T.ptW([cx_ + sx * 0.18 * k, y, cz_]), bb = T.ptW([cx_, y - 0.16 * k, cz_ + sz * 0.02]), m = T.ptW([cx_ + sx * 0.1 * k, y - 0.06 * k, cz_]); if (a && bb && m) s += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1] + 6)} ${f1(bb[0])} ${f1(bb[1])}" fill="none" stroke="#c8c8c8" stroke-width="0.8" opacity="0.35"/>`; }
      for (let k = 0; k < 4; k++) { const e = T.ptW([cx_ + sx * 0.75 * Math.cos(k * 0.4), y - 0.7 * Math.sin(k * 0.4 + 0.2), cz_]); if (e) s += `<path d="M${f1(c[0])} ${f1(c[1])} L${f1(e[0])} ${f1(e[1])}" stroke="#c8c8c8" stroke-width="0.7" opacity="0.3"/>`; } } return s; } });
    };
    // an iron lantern hanging over the room
    const ironLantern = (LAMP) => {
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
    };
    const ctx = { KPLACE, K, T, EL, b, raw, mix, lin, rad, f1, INK, F, unit, box, prismN, slab, mats, win, door, timber, courses, M, face, items, cam, camW, dist, FL, W, H, RX, RZ, RH, CR, rng,
      boards, floorGrit, flags, dado, sooty, shelfGoods, sprite, keeper, moonShaft, cobwebs, ironLantern };
    const fin = spec.build(ctx) || {};
    addUnits();
    if (MODE === 'mask') {
      // everything solid black and the keeper (who has their work with them; or ROOM_MASK_TAG's item, the church's doors)
      // magenta, in the same order, so whatever stands in front cuts them
      K.S.DEFS.push(`<filter id="mk_k" color-interpolation-filters="sRGB"><feFlood flood-color="#ff00ff"/><feComposite in2="SourceAlpha" operator="in"/></filter><filter id="mk_0" color-interpolation-filters="sRGB"><feFlood flood-color="#000000"/><feComposite in2="SourceAlpha" operator="in"/></filter>`);
      raw(`<rect width="1600" height="1000" fill="#000"/>`);
      for (const it of items.sort((a, b2) => b2.d - a.d)) raw(`<g filter="url(#${it.tag === (process.env.ROOM_MASK_TAG || 'keeper') ? 'mk_k' : 'mk_0'})">${it.draw()}</g>`);
      if (fin.after) raw(`<g filter="url(#mk_0)">${fin.after()}</g>`);
      return K;
    }
    // ROOM_KEEPER=hide draws the room without its keeper (the game draws the keeper live over it); =white draws the
    // keeper flat white, so the room's washes over it can be read off as a multiplier (room_bake.py)
    const KMODE = process.env.ROOM_KEEPER || '';
    if (KMODE === 'white' && !K.S.DEFS.some(d => d.includes('id="mk_w"'))) K.S.DEFS.push(`<filter id="mk_w" color-interpolation-filters="sRGB"><feFlood flood-color="#ffffff"/><feComposite in2="SourceAlpha" operator="in"/></filter>`);
    for (const it of items.sort((a, b2) => b2.d - a.d)) { if (it.tag === 'keeper' && KMODE === 'hide') { it.draw(); continue; } raw(it.tag === 'keeper' && KMODE === 'white' ? `<g filter="url(#mk_w)">${it.draw()}</g>` : it.draw()); }
    // the room's lamps as the keeper's chest sees them, for the game's relit keeper (Cole, 2026-12-07: figures lit by the
    // scene's lights): each lamp's place in the picture, its direction from the chest (camera axes: x right, y down the
    // screen, z toward us) and how strongly it reaches the keeper by the same falloff the walls are lit with (town3d.js)
    if (KPLACE.p3) { const ch = [KPLACE.p3[0], KPLACE.p3[1] + 1.1, KPLACE.p3[2]], cc = T.toC(ch);
      KPLACE.lamps = (cam.lamps || []).map(L => { const lc = T.toC(L.p), d = [lc[0] - cc[0], -(lc[1] - cc[1]), -(lc[2] - cc[2])], dd = Math.hypot(...d), s = T.ptW(L.p);
        return { at: s ? [+f1(s[0]), +f1(s[1])] : null, dir: d.map(v => +(v / dd).toFixed(3)), dist: +dd.toFixed(2), reach: +(L.k / (1 + dd * dd * 0.11)).toFixed(3) }; }); }
    // dust in the light, the room's own last touches, the corners falling into dark, the cut from black
    const L0 = fin.light && T.ptW(fin.light);
    { const p = L0, r = rng(3); if (p) for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * 260, y = ((r() * 300 + cam.t * (6 + r() * 8)) % 300) - 150; raw(`<circle cx="${f1(p[0] + Math.cos(a) * d)}" cy="${f1(p[1] + y + Math.sin(a) * 60)}" r="${f1(0.6 + r() * 1.2)}" fill="#ffe0b0" opacity="${f1(0.2 + r() * 0.4)}"/>`); } }
    if (fin.after) raw(fin.after());
    { const p = L0 || [W / 2, H * 0.4]; raw(`<rect width="${W}" height="${H}" fill="${rad(p[0], p[1] + 140, W * 0.78, [[0.3, '#05040a', 0], [0.75, '#05040a', 0.35], [1, '#05040a', 0.8]])}"/>`); }
    if (cam.fadeIn > 0) raw(`<rect width="${W}" height="${H}" fill="#000" opacity="${f1(cam.fadeIn * 100) / 100}"/>`);
    return K;
  }
  function overscan(svg) {
    if (!MX && !MY) return svg;
    const X0 = -MX, Y0 = -MY, WW = W + 2 * MX, HH = H + 2 * MY;
    return svg
      .replace(/viewBox="0 0 1600 1000"/, `viewBox="${X0} ${Y0} ${WW} ${HH}"`)
      .replace(/^<svg([^>]*?)width="[^"]*" height="[^"]*"/, `<svg$1width="${WW}" height="${HH}"`)
      .replace(/x="0" y="0" width="1600" height="1000"/g, `x="${X0}" y="${Y0}" width="${WW}" height="${HH}"`)
      .replace(/<rect width="1600" height="1000"/g, `<rect x="${X0}" y="${Y0}" width="${WW}" height="${HH}"`)
      .replace(/<rect x="0" y="0" width="1600" height="([\d.]+)"/g, (m, h) => `<rect x="${X0}" y="${Y0}" width="${WW}" height="${+h + MY}"`)
      .replace(/<rect x="0" y="([\d.]+)" width="1600" height="([\d.]+)"/g, (m, y, h) => `<rect x="${X0}" y="${y}" width="${WW}" height="${+h + MY}"`);
  }
  function main(prefix) {
    const [dir, a, b] = process.argv.slice(2);
    fs.mkdirSync(dir, { recursive: true });
    for (let i = +a; i <= +b; i++) { const f = path.join(dir, `${prefix}_${String(i).padStart(4, '0')}.svg`); frame(i).write(f); if (MODE) { fs.writeFileSync(f, overscan(fs.readFileSync(f, 'utf8'))); fs.writeFileSync(f + '.keeper.json', JSON.stringify(KPLACE)); } }
  }
  return { frame, camera, main };
};
