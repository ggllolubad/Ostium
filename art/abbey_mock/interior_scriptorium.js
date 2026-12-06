// The Scriptorium inside (Cole, 2026-12-05: "Knowledge"; depth first, busy and lived in). We have come in by the door
// in the gable behind us (town3d.js B.scriptorium: a tall stone hall 6 m across and 9 deep, three lancets down each side
// between the buttresses). The far wall is the book presses, floor to cornice, their doors open on shelves of spines,
// chained books, a ladder against them, boxes and scrolls above; a carrel under every side lancet, a screen either side
// of its sloped desk, a brother bent at two of them by his candle; the moon through the right-hand lancets in shafts
// across the floor; parchment leaves pegged to dry on a line across the hall; the iron corona of candles hanging in the
// middle; the colour table with its shells of pigment, the slab and muller, the gold-leaf book; Brother Lucan at his
// own desk writing in the Codex, the stopped watch on its cupboard.
// Built on room.js. Usage: node art/abbey_mock/interior_scriptorium.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const RIG = path.join(__dirname, '../party/out/rig/worlds');
const LUCAN = img64(path.join(RIG, 'keepers_yard_lucan_room/check.png'));
const CORONA = [-0.35, 3.15, 5.7];

const R = Room({ seed: 7171, RX: 3.0, RZ: 9.0, RH: 6.4, cam: { z: 0.75, HZ: 530, E: 1.65 },
  lamps: cam => { const fl = 1 + 0.04 * Math.sin(cam.t * 5.3) + 0.03 * Math.sin(cam.t * 8.1); return [{ p: CORONA, k: 1.5 * fl }, { p: [1.0, 1.55, 4.0], k: 0.7 }, { p: [-2.55, 1.25, 4.5], k: 0.45 }, { p: [2.55, 1.25, 7.0], k: 0.45 }]; },
  build: ctx => {
    ctx.b.stone = 'sand';   // the same stone as the building outside (town3d.js)
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, slab, prismN, M, face, items, cam, dist, FL, RX, RZ, RH, rng, sprite, keeper, moonShaft, win, flags, courses, cobwebs } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p), RR = RH + 3.2;   // the ridge
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const quad = (pts, fill, sw = 1.4, extra = '') => { const q = pts.map(P); return q.some(v => !v) ? '' : `<path d="${polyD(q)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"${extra}/>`; };
    const stone = M('#6a665c'), wood = M('#4a3422'), oak = M('#5e4228'), dark = M('#2e2014');
    // a stool: a thick round seat on three splayed legs with a stretcher ring, not a stump
    const stool = (x, z, eb = 0) => { unit(b, [prismN(x, z, 0.17, 10, 0.4, 0.45, oak, () => [x2 => x2.line(x2.umin, 0.02, x2.umax, 0.02, 0.003, x2.lw * 0.8, '#1a100a')], M('#7a5a38'))], [], { bias: 0.05 + eb, c: [x, 0.42, z] });
      items.push({ d: dist([x, 0.2, z]) + 0.12 + eb, draw: () => { let o = ''; const pw = pm([x, 0.2, z]); for (const a of [0.5, 2.6, 4.7]) { const top = [x + Math.cos(a) * 0.1, 0.4, z + Math.sin(a) * 0.1], foot = [x + Math.cos(a) * 0.19, 0, z + Math.sin(a) * 0.19]; o += line3(top, foot, 0.035 * pw + 2, INK) + line3(top, foot, 0.035 * pw, '#4a3422'); }
        for (let k = 0; k < 3; k++) { const a0 = [0.5, 2.6, 4.7][k], a1 = [0.5, 2.6, 4.7][(k + 1) % 3]; o += line3([x + Math.cos(a0) * 0.15, 0.15, z + Math.sin(a0) * 0.15], [x + Math.cos(a1) * 0.15, 0.15, z + Math.sin(a1) * 0.15], 0.02 * pw, '#3a2818', 0.9); } return o; } }); };
    const SPINE = ['#6a2a22', '#3a4a2a', '#5a4a2a', '#2a3a4a', '#7a5a2a', '#4a2a3a', '#8a7a5a', '#5a2a1a', '#2a2a22', '#7a6a4a'];

    // ---- the shell: flags, stone walls (the hall is stone through, as outside), the lancets, the gable, the roof's slopes
    const LZ = [2, 4.5, 7];   // as the building's sides (town3d.js B.scriptorium)
    const lancet = (sd) => x => LZ.map(z => { const u = sd > 0 ? RZ / 2 - z : z - RZ / 2, q = x.proj([[u - 0.4, 2], [u + 0.4, 2], [u + 0.4, 4.25], [u, 4.8], [u - 0.4, 4.25]], -0.04);
      return q ? `<path d="${T.P2(q)}" fill="${sd > 0 ? '#6a7a9a' : '#3a4660'}" opacity="0.9"/>` + x.line(u, 2, u, 4.7, -0.03, x.lw * 1.4) + x.line(u - 0.4, 3.1, u + 0.4, 3.1, -0.03, x.lw * 1.4) + x.line(u - 0.4, 3.9, u + 0.4, 3.9, -0.03, x.lw * 1.2) : ''; }).join('');
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#4a463e'), [0, 1, 0], [flags('#56524a', 41), x => { const r = rng(5); let s = ''; for (let k = 0; k < 40; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax; const p = x.P(u, v, 0.002); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.05 * x.pxm)}" ry="${f1(0.015 * x.pxm)}" fill="#0a0806" opacity="0.35"/>`; } return s; }]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], stone, [1, 0, 0], [courses(721, 0.36), ...LZ.map(z => win(z - RZ / 2, 2, 0.8, 2.8, { shape: 'pointed', lit: false, depth: 0.6 })), lancet(-1)]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], stone, [-1, 0, 0], [courses(722, 0.36), ...LZ.map(z => win(RZ / 2 - z, 2, 0.8, 2.8, { shape: 'pointed', lit: false, depth: 0.6 })), lancet(1)]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [0, RR, RZ], [-RX, RH, RZ]], stone, [0, 0, -1], [courses(723, 0.36)]),
      face([[-RX, RH, 0], [-RX, RH, RZ], [0, RR, RZ], [0, RR, 0]], M('#241a12'), [0.6, -0.8, 0], [ctx.boards]),
      face([[0, RR, 0], [0, RR, RZ], [RX, RH, RZ], [RX, RH, 0]], M('#241a12'), [-0.6, -0.8, 0], [ctx.boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const c = P([CORONA[0], 2.0, CORONA[2]]); return c ? `<rect width="1600" height="1000" fill="${rad(c[0], c[1], 950, [[0.15, '#05040a', 0], [0.55, '#05040a', 0.3], [1, '#05040a', 0.72]])}"/>` : ''; } });
    for (const z of LZ) moonShaft(z - 0.4, z + 0.4, 2.0, 4.5);
    cobwebs(RH - 0.3);
    // the roof: arch-braced trusses over the hall, tie-beams at the wall-head, collars, the purlins
    const TZ = [1.5, 3.25, 5.75, 8.3];
    for (const z of TZ) unit(b, [box(-RX, RX, RH - 0.28, RH, z - 0.13, z + 0.13, dark, { front: [x => x.line(x.umin, 0.1, x.umax, 0.12, 0.005, x.lw * 0.6, '#140c08')] })], [], { bias: 30, c: [0, RH, z] });
    items.push({ d: 40, draw: () => { let o = ''; for (const z of TZ) { const pw = pm([0, RH + 1, z]);
      for (const sg of [-1, 1]) { const A = [sg * RX, RH - 1.6, z - 0.12], Bm = [sg * 1.4, RH + 0.4, z - 0.12], Cc = [sg * 1.2, RH + 1.9, z - 0.12];
        o += line3(A, [sg * RX, RH, z - 0.12], 0.16 * pw + 2, INK) + line3(A, [sg * RX, RH, z - 0.12], 0.16 * pw, '#3a281a');   // the wall-post under the tie
        const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([sg * (RX - 0.05) + (Bm[0] - sg * (RX - 0.05)) * Math.sin(t * Math.PI / 2), RH - 1.6 + (RH + 0.4 - (RH - 1.6)) * (1 - Math.cos(t * Math.PI / 2)), z - 0.12]); }
        for (let k = 0; k < 8; k++) o += line3(pts[k], pts[k + 1], 0.13 * pw + 2, INK) + line3(pts[k], pts[k + 1], 0.13 * pw, '#3a281a');   // the arch brace
        o += line3([sg * RX, RH, z - 0.12], [0, RR, z - 0.12], 0.15 * pw + 2, INK) + line3([sg * RX, RH, z - 0.12], [0, RR, z - 0.12], 0.15 * pw, '#2e2014'); }
      o += line3([-1.25, RH + 1.9, z - 0.12], [1.25, RH + 1.9, z - 0.12], 0.14 * pw + 2, INK) + line3([-1.25, RH + 1.9, z - 0.12], [1.25, RH + 1.9, z - 0.12], 0.14 * pw, '#3a281a'); }
      for (const t of [0.3, 0.62]) for (const sg of [-1, 1]) { const x = sg * RX * (1 - t), y = RH + (RR - RH) * t; o += line3([x, y - 0.1, 0.3], [x, y - 0.1, RZ], 0.1 * pm([x, y, 5]) + 2, INK) + line3([x, y - 0.1, 0.3], [x, y - 0.1, RZ], 0.1 * pm([x, y, 5]), '#2a1c12'); }
      return o; } });

    // ---- the book presses: the whole far wall, five bays, plinth to cornice; their doors open on shelves of spines
    const PX0 = -RX + 0.05, PX1 = RX - 0.05, PZ = RZ - 0.55, PH = 3.5, BAYS = 5, bw = (PX1 - PX0) / BAYS;
    const shelfVs = [0.32, 0.95, 1.55, 2.15, 2.75];
    const pressFront = x => { let s = ''; const r = rng(77), bs = (x.umax - x.umin) / BAYS;
      const back = x.proj([[x.umin, 0.12], [x.umax, 0.12], [x.umax, PH - 0.25], [x.umin, PH - 0.25]], -0.42); if (back) s += `<path d="${T.P2(back)}" fill="#1a120a"/>`;
      for (let bay = 0; bay < BAYS; bay++) { const u0 = x.umin + bay * bs + 0.06, u1 = u0 + bs - 0.12, closed = bay === 0;
        if (closed) { const q = x.proj([[u0, 0.12], [u1, 0.12], [u1, PH - 0.25], [u0, PH - 0.25]], 0.01); if (q) s += `<path d="${T.P2(q)}" fill="#4a3220" stroke="${INK}" stroke-width="${f1(x.lw)}"/><path d="${T.P2(q)}" fill="url(#mottle)" opacity="0.5"/>`;
          s += x.line((u0 + u1) / 2, 0.12, (u0 + u1) / 2, PH - 0.25, 0.012, x.lw * 1.4, '#1a100a');
          for (const v of [0.6, 1.6, 2.6]) { s += x.line(u0 + 0.04, v, u0 + 0.36, v, 0.015, x.lw * 3, '#24242c') + x.line(u1 - 0.36, v, u1 - 0.04, v, 0.015, x.lw * 3, '#24242c'); }
          const lk = x.P((u0 + u1) / 2, 1.45, 0.02); if (lk) s += `<rect x="${f1(lk[0] - 0.04 * x.pxm)}" y="${f1(lk[1] - 0.05 * x.pxm)}" width="${f1(0.08 * x.pxm)}" height="${f1(0.1 * x.pxm)}" fill="#3a3a42" stroke="${INK}" stroke-width="1"/>`;
          continue; }
        for (const v0 of shelfVs) { // the shelf board, then the books standing on it, leaning, lying, a gap here and there
          s += x.line(u0, v0, u1, v0, -0.06, Math.max(1.5, 0.035 * x.pxm), '#3a2616');
          let u = u0 + 0.02 + r() * 0.04, lean = 0;
          while (u < u1 - 0.05) { if (r() < 0.07) { u += 0.1 + r() * 0.12; continue; }
            const w2 = 0.04 + r() * 0.05, hh = 0.32 + r() * 0.22, col = SPINE[Math.floor(r() * SPINE.length)];
            if (r() < 0.08 && u + hh < u1) { const q = x.proj([[u, v0 + 0.01], [u + hh, v0 + 0.01], [u + hh, v0 + 0.01 + w2 * 1.2], [u, v0 + 0.01 + w2 * 1.2]], -0.2); if (q) s += `<path d="${T.P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`; u += hh + 0.02; continue; }
            lean = r() < 0.08 ? 0.06 + r() * 0.05 : 0;
            const q = x.proj([[u, v0 + 0.01], [u + w2, v0 + 0.01], [u + w2 + lean, v0 + 0.01 + hh], [u + lean, v0 + 0.01 + hh]], -0.22);
            if (q) { s += `<path d="${T.P2(q)}" fill="${col}" stroke="${INK}" stroke-width="${f1(x.lw * 0.6)}"/>`;
              for (const t of [0.18, 0.8]) s += x.line(u + lean * t, v0 + 0.01 + hh * t, u + w2 + lean * t, v0 + 0.01 + hh * t, -0.215, Math.max(0.6, 0.008 * x.pxm), '#c8a860', 0.6);
              if (r() < 0.25) s += x.line(u + w2 / 2 + lean * 0.5, v0 + hh * 0.45, u + w2 / 2 + lean * 0.5, v0 + hh * 0.55, -0.215, Math.max(0.8, 0.012 * x.pxm), '#e8dcc0', 0.6); }
            u += w2 + 0.004 + lean; } }
        // the chained books on the middle bay: the chain from each spine down to the rod along the shelf front
        if (bay === 2) for (const v0 of [0.95, 1.55]) { for (let k = 0; k < 6; k++) { const uu = u0 + 0.1 + k * (u1 - u0 - 0.2) / 5; s += x.line(uu, v0 + 0.2, uu + 0.03, v0 + 0.02, 0.01, Math.max(0.8, 0.01 * x.pxm), '#8a8a94', 0.8); } s += x.line(u0, v0 + 0.03, u1, v0 + 0.03, 0.015, Math.max(1, 0.015 * x.pxm), '#5a5a64'); }
        // the uprights between the bays
        s += x.line(u0 - 0.06, 0.1, u0 - 0.06, PH - 0.2, 0.02, Math.max(2, 0.08 * x.pxm), '#3a2616'); }
      s += x.line(x.umax - 0.04, 0.1, x.umax - 0.04, PH - 0.2, 0.02, Math.max(2, 0.08 * x.pxm), '#3a2616');
      // the plinth and the cornice
      { const q = x.proj([[x.umin, 0], [x.umax, 0], [x.umax, 0.12], [x.umin, 0.12]], 0.02), c = x.proj([[x.umin - 0.05, PH - 0.25], [x.umax + 0.05, PH - 0.25], [x.umax + 0.1, PH], [x.umin - 0.1, PH]], 0.06);
        if (q) s += `<path d="${T.P2(q)}" fill="#2e2014" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; if (c) s += `<path d="${T.P2(c)}" fill="#5a3e26" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(x.umin - 0.1, PH - 0.02, x.umax + 0.1, PH - 0.02, 0.07, x.lw * 1.4, '#c8a070', 0.5); }
      return s; };
    unit(b, [box(PX0, PX1, 0, PH, PZ, RZ, oak, { front: [pressFront] })], [], { bias: 2 });
    // the doors of four bays standing open toward us, panelled, iron hinges, a lock plate; one half shut
    items.push({ d: dist([0, 1.5, PZ - 0.4]), draw: () => { let o = ''; for (let bay = 1; bay < BAYS; bay++) { const x0 = PX0 + bay * bw + 0.06, x1 = x0 + bw - 0.12, hw = (x1 - x0) / 2;
      for (const [hx, sg] of [[x0, -1], [x1, 1]]) { const ang = bay === 3 && sg > 0 ? 0.55 : 1.25 + 0.1 * Math.sin(bay * 3 + sg), ex = hx + sg * hw * Math.cos(ang), ez = PZ - hw * Math.sin(ang);
        const q = [[hx, 0.14, PZ], [ex, 0.14, ez], [ex, PH - 0.27, ez], [hx, PH - 0.27, PZ]]; o += quad(q, sg > 0 ? '#4a3220' : '#3e2a1a', 1.4) + quad(q, 'url(#mottle)', 0, ' opacity="0.5"');
        for (const v of [0.5, 1.5, 2.5]) o += line3([hx + (ex - hx) * 0.1, v, PZ + (ez - PZ) * 0.1], [hx + (ex - hx) * 0.9, v + 0.6, PZ + (ez - PZ) * 0.9], 1.2, '#24160c', 0.6);
        for (const v of [0.6, 2.6]) o += line3([hx, v, PZ], [hx + (ex - hx) * 0.4, v, PZ + (ez - PZ) * 0.4], 0.025 * pm([hx, v, PZ]) + 1, '#24242c'); } }
      return o; } });
    // above the presses: pigeonholes of rolled charters and boxes of loose leaves, up to the gable
    items.push({ d: dist([0, PH + 0.6, RZ - 0.3]) + 0.2, draw: () => { let o = ''; const r = rng(91), y0 = PH + 0.05, y1 = PH + 1.25, z = RZ - 0.3;
      o += quad([[PX0 + 0.2, y0, z], [PX1 - 0.2, y0, z], [PX1 - 0.2, y1, z], [PX0 + 0.2, y1, z]], '#2a1c12', 1.4);
      for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) { const xa = PX0 + 0.25 + i * (PX1 - PX0 - 0.5) / 14, xb = xa + (PX1 - PX0 - 0.5) / 14 - 0.03, ya = y0 + 0.04 + j * 0.4, yb = ya + 0.36; o += quad([[xa, ya, z - 0.01], [xb, ya, z - 0.01], [xb, yb, z - 0.01], [xa, yb, z - 0.01]], '#120c08', 0.8);
        const n = Math.floor(r() * 4); for (let k = 0; k < n; k++) { const c = P([xa + 0.04 + k * 0.05, ya + 0.08 + r() * 0.05, z - 0.02]), R0 = 0.035 * pm([xa, ya, z]); if (c) o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R0)}" fill="${mix('#d8c8a0', '#a89070', r())}" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R0 * 0.4)}" fill="none" stroke="#8a7a5a" stroke-width="0.6"/>`; } }
      return o; } });
    // the ladder against the presses, a book left on a rung
    items.push({ d: dist([1.2, 1.8, PZ - 0.5]) - 0.3, draw: () => { let o = ''; const pw = pm([1.2, 1.5, PZ - 0.5]), a0 = [0.85, 0, PZ - 0.85], a1 = [0.9, PH - 0.1, PZ - 0.02], b0 = [1.4, 0, PZ - 0.85], b1 = [1.35, PH - 0.1, PZ - 0.02];
      for (const [p, q] of [[a0, a1], [b0, b1]]) o += line3(p, q, 0.06 * pw + 2, INK) + line3(p, q, 0.06 * pw, '#6a4a2e');
      for (let k = 1; k < 11; k++) { const t = k / 11, p = a0.map((v, i) => v + (a1[i] - v) * t), q = b0.map((v, i) => v + (b1[i] - v) * t); o += line3(p, q, 0.04 * pw + 1.5, INK) + line3(p, q, 0.04 * pw, '#7a5a38'); }
      return o; } });

    // ---- the carrels: one under each side lancet, a sloped desk on brackets against the wall, a screen either side, a
    // shelf over it; a candle on each, an open book, the inkhorn in its hole; a stool; a brother bent at two of them
    const carrel = (sd, zc, o2 = {}) => { const xw = sd * (RX - 0.02), xf = sd * (RX - 0.62), lo = 0.8, hi = 1.04, z0 = zc - 0.5, z1 = zc + 0.5, mn = Math.min(xw, xf), mx = Math.max(xw, xf);
      unit(b, [box(mn, mx, 0, 0.72, z0 + 0.04, z1 - 0.04, wood, { [sd > 0 ? 'left' : 'right']: [x => x.line(x.umin + 0.1, 0.3, x.umax - 0.1, 0.3, 0.005, x.lw, '#1a100a')] })], [slab([[xf, lo, z0], [xw, hi, z0], [xw, hi, z1], [xf, lo, z1]], oak)], { bias: 0.2, c: [(xw + xf) / 2, 0.6, zc] });
      if (!o2.open) for (const zs of [z0 - 0.03, z1 + 0.03]) unit(b, [box(mn, mx, 0, 1.4, zs - 0.03, zs + 0.03, oak, { front: [x => x.line(x.umin, 1.2, x.umax, 1.2, 0.005, x.lw, '#1a100a')] })], [], { bias: zs < zc ? -0.3 : 0.4, c: [(xw + xf) / 2, 0.9, zs] });
      unit(b, [box(Math.min(xw, sd * (RX - 0.32)), Math.max(xw, sd * (RX - 0.32)), 1.5, 1.55, z0, z1, wood, {})], [], { bias: 0.15, c: [sd * (RX - 0.2), 1.5, zc] });
      // the open book on the slope, its pages curling up from the gutter, ruled and written; the candle; the horn
      items.push({ d: dist([(xw + xf) / 2, hi, zc]) - 0.1, draw: () => { let o = ''; const sl = t => lo + (hi - lo) * t, X = t => xf + (xw - xf) * t;
        for (const [za, zb] of [[zc - 0.2, zc - 0.01], [zc + 0.01, zc + 0.2]]) { o += quad([[X(0.1), sl(0.1) + 0.01, za], [X(0.1), sl(0.1) + 0.03, zb], [X(0.62), sl(0.62) + 0.03, zb], [X(0.62), sl(0.62) + 0.01, za]], '#e4d8b8', 1.1);
          for (let k = 1; k < 6; k++) { const t = 0.15 + k * 0.08; o += line3([X(t), sl(t) + 0.025, za + 0.03], [X(t), sl(t) + 0.025, zb - 0.03], 0.8, '#3a2a20', 0.5); } }
        const cd = [X(0.3), sl(0.3), zc + 0.36], cp = P(cd), cw = pm(cd); if (cp) { const fl = 1 + 0.1 * Math.sin(cam.t * 7 + zc);
          o += `<circle cx="${f1(cp[0])}" cy="${f1(cp[1] - 0.18 * cw)}" r="${f1(0.45 * cw)}" fill="${rad(cp[0], cp[1] - 0.18 * cw, 0.45 * cw, [[0, '#ffd890', 0.5], [1, '#ffd890', 0]])}"/>` + line3(cd, [cd[0], cd[1] + 0.12, cd[2]], 0.035 * cw, '#efe4c8') + `<ellipse cx="${f1(cp[0])}" cy="${f1(cp[1] - 0.15 * cw)}" rx="${f1(0.012 * cw)}" ry="${f1(0.03 * cw * fl)}" fill="#fff0b8"/>`; }
        o += line3([X(0.85), hi + 0.02, zc - 0.36], [X(0.85), hi + 0.13, zc - 0.33], 0.04 * pm([X(0.85), hi, zc]), '#d8c8a0') + line3([X(0.85), hi + 0.12, zc - 0.33], [X(0.6), hi + 0.42, zc - 0.25], 1.2, '#e8e0d0');   // the horn and a quill in it
        return o; } });
      if (o2.stool) stool(sd * (RX - 1.15), zc + (o2.stoolDz || 0));
      if (o2.books) for (let k = 0; k < 4; k++) items.push({ d: dist([sd * (RX - 0.2), 1.6, zc]) - 0.02, draw: () => quad([[sd * (RX - 0.22), 1.55, z0 + 0.1 + k * 0.09], [sd * (RX - 0.22), 1.55, z0 + 0.17 + k * 0.09], [sd * (RX - 0.22), 1.83 + (k % 2) * 0.04, z0 + 0.17 + k * 0.09], [sd * (RX - 0.22), 1.83 + (k % 2) * 0.04, z0 + 0.1 + k * 0.09]], SPINE[(k * 3 + Math.round(zc)) % SPINE.length], 1) });
    };
    for (const z of LZ) for (const sd of [-1, 1]) carrel(sd, z, { stool: !((sd < 0 && z === 4.5) || (sd > 0 && z === 7)), stoolDz: sd * 0.15, books: (z + sd) % 2 === 0 || z === 7, open: z === 2 });
    // the brothers at their carrels (keepers_yard.js traveller4 writing, traveller5 reading), each in two layers: the
    // legs, drawn before the desk, the body and arms after; a stool under each
    const seat = (v, x, z, dir) => { const c = T.toC([x, 0, z]); if (c[2] < 0.6) return; const d0 = dist([x, 0.8, z]), dd = path.join(RIG, 'keepers_yard_traveller' + v), L = img64(path.join(dd, '00_legs.png')), Bd = img64(path.join(dd, '01_body.png'));
      stool(x - dir * 0.02, z, 1.0);   // under him, drawn before his legs
      for (const [h, bias] of [[L, 0.7], [Bd, -0.7]]) items.push({ d: d0 + bias, draw: () => { const p = P([x, 0.02, z]), sc = FL / c[2] / 325; if (!p || !h) return '';
        return `<image href="${h}" x="${f1(p[0] - 300 * sc)}" y="${f1(p[1] - 790 * sc)}" width="${f1(600 * sc)}" height="${f1(820 * sc)}" preserveAspectRatio="none"${dir < 0 ? ` transform="translate(${f1(2 * p[0])} 0) scale(-1 1)"` : ''}/>`; } }); };
    seat(5, -(RX - 1.12), 4.5, -1); seat(4, RX - 1.12, 7.0, 1);

    // ---- parchment leaves pegged on a line to dry, across the hall from wall to wall, sagging, some ruled and written
    items.push({ d: dist([0, 2.8, 6.4]), draw: () => { let o = ''; const n = 24, pts = []; for (let k = 0; k <= n; k++) { const t = k / n; pts.push([-RX + 2 * RX * t, 3.0 - Math.sin(t * Math.PI) * 0.35, 6.4]); }
      for (let k = 0; k < n; k++) o += line3(pts[k], pts[k + 1], 1.2, '#6a5a44');
      const r = rng(23); for (let k = 2; k < n - 1; k += 1) { if (r() < 0.3) continue; const a = pts[k], w2 = 0.24 + r() * 0.06, hh = 0.32 + r() * 0.08, sw = Math.sin(cam.t * 0.7 + k) * 0.02, col = mix('#e8dcc0', '#c8b890', r());
        const q = [[a[0] - w2 / 2, a[1] - 0.01, a[2]], [a[0] + w2 / 2, a[1] - 0.01, a[2]], [a[0] + w2 / 2 + sw, a[1] - hh, a[2] + 0.02], [a[0] - w2 / 2 + sw, a[1] - hh, a[2] + 0.02]]; o += quad(q, col, 1.1) + quad(q, 'url(#mottle)', 0, ' opacity="0.4"');
        if (r() < 0.6) for (let j = 1; j < 7; j++) o += line3([a[0] - w2 * 0.38 + sw * j / 7, a[1] - hh * j / 8, a[2] + 0.01], [a[0] + w2 * (0.2 + r() * 0.18) + sw * j / 7, a[1] - hh * j / 8, a[2] + 0.01], 0.9, j === 1 ? '#8a2a1a' : '#3a2a20', 0.55);
        o += line3([a[0], a[1] + 0.03, a[2] - 0.01], [a[0], a[1] - 0.06, a[2] - 0.01], 2.2, '#5a4a32'); }
      return o; } });

    // ---- the corona: an iron ring of candles hung on three chains from the middle tie-beam
    items.push({ d: dist(CORONA) - 0.1, draw: () => { let o = ''; const [cx, cy, cz] = CORONA, R0 = 0.55, pw = pm(CORONA), fl = 1 + 0.06 * Math.sin(cam.t * 6.1), ring = [];
      const c = P(CORONA); if (!c) return ''; o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(3.2 * pw)}" fill="${rad(c[0], c[1], 3.2 * pw, [[0, '#ffc070', 0.32 * fl], [0.4, '#ffa050', 0.1], [1, '#ffa050', 0]])}"/>`;
      for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; ring.push([cx + Math.cos(a) * R0, cy, cz + Math.sin(a) * R0]); }
      const rq = ring.map(P); if (rq.some(v => !v)) return o;
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.4; o += line3([cx + Math.cos(a) * R0, cy, cz + Math.sin(a) * R0], [cx, RH - 0.3, cz - 0.1], 1.4, '#3a3a44', 0.8); }
      // the far half of the ring, its candles, then the near half over them
      const half = (far) => { let s = ''; for (let k = 0; k < 24; k++) { const a = (k + 0.5) / 24 * Math.PI * 2, isFar = Math.sin(a) > 0; if (isFar !== far) continue; s += `<path d="M${f1(rq[k][0])} ${f1(rq[k][1])} L${f1(rq[k + 1][0])} ${f1(rq[k + 1][1])}" stroke="${INK}" stroke-width="${f1(0.05 * pw + 2)}" stroke-linecap="round"/><path d="M${f1(rq[k][0])} ${f1(rq[k][1])} L${f1(rq[k + 1][0])} ${f1(rq[k + 1][1])}" stroke="${far ? '#2a2a32' : '#4a4a54'}" stroke-width="${f1(0.05 * pw)}" stroke-linecap="round"/>`; }
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; if ((Math.sin(a) > 0) !== far) continue; const base = [cx + Math.cos(a) * R0, cy + 0.02, cz + Math.sin(a) * R0], top = [base[0], base[1] + 0.16 + (k % 3) * 0.03, base[2]], tp = P(top), cw = pm(base);
          s += line3(base, top, 0.035 * cw, '#efe4c8'); if (tp) s += `<ellipse cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.03 * cw)}" rx="${f1(0.012 * cw)}" ry="${f1(0.032 * cw * (1 + 0.15 * Math.sin(cam.t * 9 + k)))}" fill="#fff0b8"/><circle cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.03 * cw)}" r="${f1(0.1 * cw)}" fill="#ffd890" opacity="0.35"/>`; } return s; };
      return o + half(true) + half(false); } });

    // ---- the colour table: pigments in mussel shells, a porphyry slab and its muller, eggs in a bowl for the glair, a
    // gold-leaf book under a stone, pots of brushes and quills, a knife; a stool at it
    const CT = { x0: -1.6, x1: -0.45, z0: 6.0, z1: 7.2, h: 0.82 };
    unit(b, [...[[CT.x0 + 0.08, CT.z0 + 0.08], [CT.x1 - 0.08, CT.z0 + 0.08], [CT.x0 + 0.08, CT.z1 - 0.08], [CT.x1 - 0.08, CT.z1 - 0.08]].map(([x, z]) => box(x - 0.04, x + 0.04, 0, CT.h - 0.05, z - 0.04, z + 0.04, wood, {})),
      box(CT.x0, CT.x1, CT.h - 0.05, CT.h, CT.z0, CT.z1, oak, { top: [x => { let s = ''; const r = rng(31); for (let k = 0; k < 9; k++) { const p = x.P(x.umin + r() * (x.umax - x.umin), r() * x.vmax, 0.003); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1((0.03 + r() * 0.05) * x.pxm)}" ry="${f1(0.015 * x.pxm)}" fill="${['#8a2a1a', '#2a4a8a', '#3a6a3a', '#c8a030'][k % 4]}" opacity="0.35"/>`; } return s; }] })], [], { bias: 0 });
    items.push({ d: dist([(CT.x0 + CT.x1) / 2, CT.h, (CT.z0 + CT.z1) / 2]) - 0.15, draw: () => { let o = ''; const h = CT.h;
      // the slab and muller
      o += quad([[-1.45, h + 0.002, 6.15], [-1.05, h + 0.002, 6.15], [-1.05, h + 0.002, 6.5], [-1.45, h + 0.002, 6.5]], '#5a2a30', 1.3) + quad([[-1.45, h + 0.03, 6.15], [-1.05, h + 0.03, 6.15], [-1.05, h + 0.002, 6.15], [-1.45, h + 0.002, 6.15]], '#3a1a20', 1.1);
      { const m = P([-1.2, h + 0.03, 6.32]), w2 = pm([-1.2, h, 6.32]); if (m) o += `<ellipse cx="${f1(m[0])}" cy="${f1(m[1])}" rx="${f1(0.05 * w2)}" ry="${f1(0.02 * w2)}" fill="#2a5aa8" opacity="0.8"/><path d="M${f1(m[0] + 0.03 * w2)} ${f1(m[1])} l0 ${f1(-0.09 * w2)} q${f1(0.025 * w2)} ${f1(-0.02 * w2)} ${f1(0.05 * w2)} 0 l0 ${f1(0.09 * w2)} Z" fill="#7a6a5a" stroke="${INK}" stroke-width="1.2"/>`; }
      // shells of pigment in a row: vermilion, azurite, verdigris, orpiment, lead white, lampblack
      ['#c8341a', '#2a5ab8', '#3a8a5a', '#e8b830', '#e8e4d8', '#1a1a1a'].forEach((col, k) => { const p3 = [-0.6 - (k % 2) * 0.15, h, 6.15 + k * 0.17], p = P(p3), w2 = pm(p3); if (!p) return; const R0 = 0.06 * w2;
        o += `<path d="M${f1(p[0] - R0)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] + R0 * 0.7)} ${f1(p[0] + R0)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] - R0 * 0.55)} ${f1(p[0] - R0)} ${f1(p[1])} Z" fill="#2a2a3a" stroke="${INK}" stroke-width="1"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1] - R0 * 0.05)}" rx="${f1(R0 * 0.75)}" ry="${f1(R0 * 0.3)}" fill="${col}"/>`; });
      // the bowl of eggs
      { const p3 = [-1.25, h, 6.85], p = P(p3), w2 = pm(p3); if (p) { const R0 = 0.11 * w2; o += `<path d="M${f1(p[0] - R0)} ${f1(p[1] - R0 * 0.5)} Q${f1(p[0])} ${f1(p[1] + R0 * 0.6)} ${f1(p[0] + R0)} ${f1(p[1] - R0 * 0.5)} Z" fill="#6a5a44" stroke="${INK}" stroke-width="1.3"/>`;
        for (const [dx, dy] of [[-0.4, -0.55], [0.1, -0.65], [0.45, -0.5], [-0.1, -0.85]]) o += `<ellipse cx="${f1(p[0] + dx * R0)}" cy="${f1(p[1] + dy * R0)}" rx="${f1(R0 * 0.28)}" ry="${f1(R0 * 0.36)}" fill="#e8dcc8" stroke="${INK}" stroke-width="0.9"/>`; } }
      // the gold-leaf book under its stone, a leaf lifted, catching the light
      o += quad([[-1.0, h + 0.006, 6.7], [-0.8, h + 0.006, 6.7], [-0.8, h + 0.006, 6.92], [-1.0, h + 0.006, 6.92]], '#c8a860', 1.1) + quad([[-0.95, h + 0.012, 6.74], [-0.8, h + 0.05, 6.78], [-0.82, h + 0.05, 6.9], [-0.95, h + 0.012, 6.86]], '#ffd860', 0.8, ' opacity="0.9"');
      // a pot of brushes and one of quills
      for (const [x, z, col] of [[-1.5, 7.05, '#5a4a3a'], [-0.65, 7.05, '#6a6458']]) { const p3 = [x, h, z], p = P(p3), w2 = pm(p3); if (!p) continue; const R0 = 0.05 * w2;
        o += `<rect x="${f1(p[0] - R0)}" y="${f1(p[1] - 0.14 * w2)}" width="${f1(2 * R0)}" height="${f1(0.14 * w2)}" fill="${col}" stroke="${INK}" stroke-width="1.1"/>`;
        for (let k = -2; k <= 2; k++) o += `<path d="M${f1(p[0] + k * R0 * 0.3)} ${f1(p[1] - 0.13 * w2)} l${f1(k * R0 * 0.5)} ${f1(-0.22 * w2)}" stroke="${x < -1 ? '#8a6a4a' : '#e8e0d0'}" stroke-width="${f1(Math.max(1, 0.012 * w2))}"/>`; }
      return o; } });
    stool(-1.0, 5.65);

    // ---- the floor's clutter: an iron-bound chest by the presses, a basket of rolled charters, a stack of books waiting
    // to be shelved, the cat asleep in the moonlight
    unit(b, [box(-2.75, -1.85, 0, 0.55, 7.75, 8.3, oak, { front: [x => { let s = ''; for (const u of [x.umin + 0.1, x.umax - 0.1]) s += x.line(u, 0, u, x.vmax, 0.01, x.lw * 3, '#24242c'); s += x.line(x.umin, 0.45, x.umax, 0.45, 0.012, x.lw * 1.4, '#14100c'); const p = x.P((x.umin + x.umax) / 2, 0.38, 0.015); if (p) s += `<rect x="${f1(p[0] - 0.04 * x.pxm)}" y="${f1(p[1] - 0.05 * x.pxm)}" width="${f1(0.08 * x.pxm)}" height="${f1(0.1 * x.pxm)}" fill="#3a3a42" stroke="${INK}" stroke-width="1"/>`; return s; }] }),
      box(-2.78, -1.82, 0.55, 0.62, 7.72, 8.33, dark, {})], [], { bias: 0.1 });
    sprite('basket', [2.2, 0, 8.1], 5, -1);
    for (const [x, z] of [[2.15, 7.9]]) for (let k = 0; k < 2; k++) sprite('roll', [x + 0.06 * k, 0.3, z + 0.04 * k], k, 1);
    items.push({ d: dist([1.7, 0.3, 8.0]) - 0.05, draw: () => { let o = ''; let y = 0; const r = rng(55); for (let k = 0; k < 6; k++) { const t = 0.05 + r() * 0.05, w2 = 0.24 + r() * 0.1, dx = (r() - 0.5) * 0.06; o += quad([[1.55 + dx, y, 7.9], [1.55 + dx + w2, y, 7.9], [1.55 + dx + w2, y + t, 7.9], [1.55 + dx, y + t, 7.9]], SPINE[(k * 3) % SPINE.length], 1.1) + line3([1.55 + dx + 0.02, y + t * 0.5, 7.89], [1.55 + dx + w2 - 0.02, y + t * 0.5, 7.89], 0.8, '#e8dcc0', 0.5); y += t; } return o; } });
    sprite('cat', [1.95, 0, 5.4], 1, -1);

    // ---- Brother Lucan at his desk, writing in the Codex (his own desk, cupboard and the stopped watch come with him)
    keeper(LUCAN, [0.35, 0, 4.1]);
    return { light: [CORONA[0], 2.0, CORONA[2]], after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('script');
module.exports = R;
