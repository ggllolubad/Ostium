// The Sacristy inside (Cole, 2026-12-05: the treasury of the Teeth; depth first, busy and lived in). We have come in by
// the door behind us (town3d.js B.sacristy: a small house of red sandstone, 4.4 m across and 7 deep, one barred window
// in each side wall, the left nearer the door than the right). The far wall: the aumbry let into the stone, its iron
// grille standing open on the reliquaries, the credence under it with its frontal, two candles, the chalice and cruets;
// the sanctuary lamp hung red before it. Down the left wall the vestments on their rail (violet, red, green, white, a cope
// spread on its yoke); down the right the vestment press, a rack of tall processional candles, a table where tapers are
// made (the wax pot over its brazier, pairs of new candles hung by their wicks to set); the processional cross and a
// furled banner in the corner; censers on their hooks; an iron-bound chest; Sister Ide at the relic case.
// Built on room.js. Usage: node art/abbey_mock/interior_sacristy.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const IDE = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_ide_room/check.png'));
const LAMP = [-0.85, 3.0, 5.7];

const R = Room({ seed: 6161, RX: 2.2, RZ: 7.0, RH: 5.0, cam: { z: 0.7, HZ: 520, E: 1.62 },
  lamps: cam => { const fl = 1 + 0.05 * Math.sin(cam.t * 5.7) + 0.03 * Math.sin(cam.t * 9.3); return [{ p: [0.45, 1.35, 6.6], k: 1.2 * fl }, { p: LAMP, k: 0.45 }, { p: [1.55, 1.0, 4.0], k: 0.7 * fl }]; },
  build: ctx => {
    ctx.b.stone = 'red';   // the same stone as the building outside (town3d.js)
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, M, face, items, cam, dist, FL, RX, RZ, RH, rng, sprite, keeper, moonShaft, win, flags, courses, cobwebs } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p), RR = RH + 2.6;
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const quad = (pts, fill, sw = 1.4, extra = '') => { const q = pts.map(P); return q.some(v => !v) ? '' : `<path d="${polyD(q)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"${extra}/>`; };
    const stone = M('#6a5a52'), wood = M('#4a3422'), oak = M('#5e4228'), dark = M('#2a1c12');
    const glow = (p3, R0, col, op) => { const c = P(p3); if (!c) return ''; const r = R0 * pm(p3); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${rad(c[0], c[1], r, [[0, col, op], [1, col, 0]])}"/>`; };
    const candle = (p3, hh, lit = true) => { const pw = pm(p3), top = [p3[0], p3[1] + hh, p3[2]], tp = P(top); let o = line3(p3, top, 0.04 * pw + 2, INK) + line3(p3, top, 0.04 * pw, '#efe4c8');
      if (lit && tp) o += glow([top[0], top[1] + 0.04, top[2]], 0.5, '#ffd890', 0.5) + `<ellipse cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.03 * pw)}" rx="${f1(0.012 * pw + 0.4)}" ry="${f1(0.032 * pw * (1 + 0.15 * Math.sin(cam.t * 9 + p3[0] * 7)))}" fill="#fff0b8"/>`; return o; };

    // ---- the shell: flags, red stone walls, the two barred windows, the gable, the roof slopes
    const WIN = [[-1, 2.5], [1, 4.5]];   // [side, z]: as the building's sides (town3d.js B.sacristy)
    const glass = (sd, z) => x => { const u = sd > 0 ? RZ / 2 - z : z - RZ / 2, q = x.proj([[u - 0.3, 1.8], [u + 0.3, 1.8], [u + 0.3, 3.05], [u, 3.3], [u - 0.3, 3.05]], -0.04);
      let o = q ? `<path d="${T.P2(q)}" fill="${sd > 0 ? '#6a7a9a' : '#3a4660'}" opacity="0.9"/>` : ''; for (let k = 1; k < 4; k++) o += x.line(u - 0.3 + k * 0.15, 1.8, u - 0.3 + k * 0.15, 3.2, -0.03, Math.max(1.2, 0.025 * x.pxm), '#1e1e24'); return o + x.line(u - 0.3, 2.45, u + 0.3, 2.45, -0.03, Math.max(1.2, 0.025 * x.pxm), '#1e1e24'); };
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#463e38'), [0, 1, 0], [flags('#524840', 51)]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], stone, [1, 0, 0], [courses(731, 0.34), win(WIN[0][1] - RZ / 2, 1.8, 0.6, 1.5, { lit: false, depth: 0.55 }), glass(-1, WIN[0][1])]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], stone, [-1, 0, 0], [courses(732, 0.34), win(RZ / 2 - WIN[1][1], 1.8, 0.6, 1.5, { lit: false, depth: 0.55 }), glass(1, WIN[1][1])]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [0, RR, RZ], [-RX, RH, RZ]], stone, [0, 0, -1], [courses(733, 0.34)]),
      face([[-RX, RH, 0], [-RX, RH, RZ], [0, RR, RZ], [0, RR, 0]], M('#241a12'), [0.7, -0.7, 0], [ctx.boards]),
      face([[0, RR, 0], [0, RR, RZ], [RX, RH, RZ], [RX, RH, 0]], M('#241a12'), [-0.7, -0.7, 0], [ctx.boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const c = P([0.3, 1.3, 5.8]); return c ? `<rect width="1600" height="1000" fill="${rad(c[0], c[1], 900, [[0.15, '#05040a', 0], [0.55, '#05040a', 0.32], [1, '#05040a', 0.74]])}"/>` : ''; } });
    moonShaft(WIN[1][1] - 0.3, WIN[1][1] + 0.3, 1.8, 3.1);
    cobwebs(RH - 0.3);
    for (const z of [1.8, 4.0, 6.3]) unit(b, [box(-RX, RX, RH - 0.25, RH, z - 0.12, z + 0.12, dark, { front: [x => x.line(x.umin, 0.08, x.umax, 0.1, 0.005, x.lw * 0.6, '#140c08')] }), box(-0.09, 0.09, RH, RR - 0.05, z - 0.09, z + 0.09, dark, {})], [], { bias: 30, c: [0, RH, z] });

    // ---- the far wall: the aumbry let into it, grille open; the credence below with frontal and cloth; a painted rood over
    const AX0 = -0.45, AX1 = 1.15, AY0 = 1.45, AY1 = 2.95, AYS = 2.2;
    // reliquary drawing: 2D on the back wall's plane at an anchor, in metres (dx right, dy up), so pixel scale is right
    const GOLD = (a, b2) => lin(0, a, 0, b2, [[0, '#ffe88a'], [0.45, '#d8a83a'], [1, '#6a4a14']]), SILV = (a, b2) => lin(0, a, 0, b2, [[0, '#f4f6fc'], [0.5, '#a8acb8'], [1, '#4a4e58']]);
    const rel = (x, y, z, fn) => { const c = P([x, y, z]); if (!c) return ''; const k = pm([x, y, z]), Q = (dx, dy) => [c[0] + dx * k, c[1] - dy * k], D = pts => 'M' + pts.map(([a, b2]) => Q(a, b2)).map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z'; return fn(Q, D, k, c); };
    const gem = (Q, k, dx, dy, col, r0 = 0.012) => { const p = Q(dx, dy); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(1.2, r0 * k))}" fill="${col}" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(p[0] - r0 * k * 0.3)}" cy="${f1(p[1] - r0 * k * 0.3)}" r="${f1(Math.max(0.5, r0 * k * 0.35))}" fill="#fff" opacity="0.8"/>`; };
    items.push({ d: dist([0.35, 2.1, RZ - 0.05]) + 0.3, draw: () => { let o = '';
      o += quad([[AX0 - 0.12, AY0 - 0.12, RZ - 0.01], [AX1 + 0.12, AY0 - 0.12, RZ - 0.01], [AX1 + 0.12, AY1 + 0.12, RZ - 0.01], [AX0 - 0.12, AY1 + 0.12, RZ - 0.01]], '#8a7a68', 1.6);   // the dressed surround
      o += quad([[AX0, AY0, RZ - 0.02], [AX1, AY0, RZ - 0.02], [AX1, AY1, RZ - 0.02], [AX0, AY1, RZ - 0.02]], '#1a0c08', 1.4);
      { const c = P([0.35, 2.2, RZ - 0.02]); if (c) o += `<path d="${polyD([[AX0, AY0, RZ - 0.02], [AX1, AY0, RZ - 0.02], [AX1, AY1, RZ - 0.02], [AX0, AY1, RZ - 0.02]].map(P))}" fill="${rad(c[0], c[1], 0.9 * pm([0.35, 2.2, RZ]), [[0, '#8a4a20', 0.55], [1, '#1a0c08', 0]])}"/>`; }   // the candles' warmth inside it
      o += quad([[AX0, AY0, RZ - 0.02], [AX0, AY0, RZ - 0.4], [AX0, AY1, RZ - 0.4], [AX0, AY1, RZ - 0.02]], '#2a1814', 1);   // its left reveal
      o += quad([[AX0, AYS, RZ - 0.4], [AX1, AYS, RZ - 0.4], [AX1, AYS - 0.04, RZ - 0.4], [AX0, AYS - 0.04, RZ - 0.4]], '#5a3e26', 1.1);   // the shelf's edge
      const zr = RZ - 0.22;
      // the house-shrine: a little gilt church, blue enamel panels under arcades with saints in them, the roof enamelled,
      // a cresting of knobs along the ridge, crystal finials, four lion feet
      o += rel(0.02, AY0 + 0.005, zr, (Q, D, k) => { let t = '', y0 = Q(0, 0)[1], y1 = Q(0, 0.42)[1];
        for (const fx of [-0.2, 0.2]) t += `<path d="${D([[fx - 0.03, 0], [fx + 0.03, 0], [fx + 0.03, 0.03], [fx - 0.03, 0.03]])}" fill="#a87a20" stroke="${INK}" stroke-width="0.9"/>`;
        t += `<path d="${D([[-0.23, 0.03], [0.23, 0.03], [0.23, 0.2], [-0.23, 0.2]])}" fill="${GOLD(y1, y0)}" stroke="${INK}" stroke-width="1.3"/>`;
        for (let a = 0; a < 3; a++) { const ax = -0.15 + a * 0.15; t += `<path d="${D([[ax - 0.055, 0.05], [ax + 0.055, 0.05], [ax + 0.055, 0.15], [ax, 0.185], [ax - 0.055, 0.15]])}" fill="#2a4a9a" stroke="#8a6a1a" stroke-width="${f1(Math.max(1, 0.008 * k))}"/>`;
          const hd = Q(ax, 0.145); t += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(Math.max(1, 0.012 * k))}" fill="#e8dcc0"/><path d="${D([[ax - 0.018, 0.06], [ax + 0.018, 0.06], [ax + 0.012, 0.13], [ax - 0.012, 0.13]])}" fill="#c8b890"/>`; }
        t += `<path d="${D([[-0.25, 0.2], [0.25, 0.2], [0.18, 0.33], [-0.18, 0.33]])}" fill="#3a5aa8" stroke="${INK}" stroke-width="1.3"/><path d="${D([[-0.25, 0.2], [0.25, 0.2], [0.18, 0.33], [-0.18, 0.33]])}" fill="url(#mottle)" opacity="0.4"/>`;
        for (let a = 0; a < 5; a++) { const ax = -0.2 + a * 0.1; t += `<path d="${D([[ax - 0.01, 0.21], [ax + 0.01, 0.21], [ax + 0.008, 0.32], [ax - 0.008, 0.32]])}" fill="#d8a83a"/>`; }
        for (let a = 0; a < 8; a++) { const p = Q(-0.17 + a * 0.0486, 0.35); t += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(1, 0.014 * k))}" fill="#e8c050" stroke="${INK}" stroke-width="0.6"/>`; }
        t += `<path d="${D([[-0.18, 0.33], [0.18, 0.33], [0.18, 0.345], [-0.18, 0.345]])}" fill="#c8982a" stroke="${INK}" stroke-width="0.8"/>`;
        for (const fx of [-0.18, 0.18]) t += gem(Q, k, fx, 0.37, '#c8e0f0', 0.022);
        for (const [gx, col] of [[-0.21, '#b02020'], [0.21, '#20803a'], [0, '#b02020']]) t += gem(Q, k, gx, 0.115, col, 0.013);
        t += `<path d="${D([[-0.23, 0.19], [0.23, 0.19], [0.23, 0.2], [-0.23, 0.2]])}" fill="#fff0b0" opacity="0.7"/>`;
        return t; });
      // the head reliquary: a saint's head and shoulders in silver, gilt hair, a jewelled crown band, on a gilt plinth
      o += rel(0.74, AY0 + 0.005, zr, (Q, D, k) => { let t = '', y0 = Q(0, 0)[1], y1 = Q(0, 0.6)[1];
        t += `<path d="${D([[-0.17, 0], [0.17, 0], [0.15, 0.06], [-0.15, 0.06]])}" fill="${GOLD(Q(0, 0.06)[1], y0)}" stroke="${INK}" stroke-width="1.2"/>`;
        for (const gx of [-0.1, 0, 0.1]) t += gem(Q, k, gx, 0.03, gx ? '#2040b0' : '#b02020', 0.012);
        t += `<path d="${D([[-0.15, 0.06], [0.15, 0.06], [0.13, 0.2], [0.06, 0.25], [-0.06, 0.25], [-0.13, 0.2]])}" fill="${SILV(Q(0, 0.25)[1], y0)}" stroke="${INK}" stroke-width="1.3"/>`;
        t += `<path d="${D([[-0.11, 0.17], [0.11, 0.17], [0.1, 0.19], [-0.1, 0.19]])}" fill="#d8a83a"/>`;   // the collar
        t += `<path d="${D([[-0.03, 0.25], [0.03, 0.25], [0.03, 0.3], [-0.03, 0.3]])}" fill="#b8bcc8" stroke="${INK}" stroke-width="1"/>`;
        const hc = Q(0, 0.4), hr = 0.085 * k, hh = 0.11 * k; t += `<ellipse cx="${f1(hc[0])}" cy="${f1(hc[1])}" rx="${f1(hr)}" ry="${f1(hh)}" fill="${SILV(hc[1] - hh, hc[1] + hh)}" stroke="${INK}" stroke-width="1.3"/>`;
        t += `<path d="M${f1(hc[0] - hr)} ${f1(hc[1] - hh * 0.1)} Q${f1(hc[0] - hr * 1.05)} ${f1(hc[1] - hh * 1.1)} ${f1(hc[0])} ${f1(hc[1] - hh * 1.05)} Q${f1(hc[0] + hr * 1.05)} ${f1(hc[1] - hh * 1.1)} ${f1(hc[0] + hr)} ${f1(hc[1] - hh * 0.1)} Q${f1(hc[0])} ${f1(hc[1] - hh * 0.6)} ${f1(hc[0] - hr)} ${f1(hc[1] - hh * 0.1)} Z" fill="#d8a83a" stroke="${INK}" stroke-width="1.1"/>`;   // gilt hair
        t += `<path d="M${f1(hc[0] - hr * 1.02)} ${f1(hc[1] - hh * 0.55)} L${f1(hc[0] + hr * 1.02)} ${f1(hc[1] - hh * 0.55)}" stroke="#e8c050" stroke-width="${f1(Math.max(1.5, 0.018 * k))}"/>`;
        for (const gx of [-0.05, 0, 0.05]) t += gem(Q, k, gx, 0.4 + 0.11 * 0.55, gx ? '#20803a' : '#b02020', 0.01);
        for (const ex of [-0.032, 0.032]) { const e = Q(ex, 0.405); t += `<path d="M${f1(e[0] - 0.016 * k)} ${f1(e[1])} Q${f1(e[0])} ${f1(e[1] - 0.008 * k)} ${f1(e[0] + 0.016 * k)} ${f1(e[1])}" stroke="#2a2e38" stroke-width="${f1(Math.max(1, 0.006 * k))}" fill="none"/>`; }
        const n0 = Q(0, 0.39), n1 = Q(0.004, 0.35), m0 = Q(-0.02, 0.33), m1 = Q(0.02, 0.33); t += `<path d="M${f1(n0[0])} ${f1(n0[1])} L${f1(n1[0])} ${f1(n1[1])}" stroke="#5a5e68" stroke-width="1"/><path d="M${f1(m0[0])} ${f1(m0[1])} L${f1(m1[0])} ${f1(m1[1])}" stroke="#4a4e58" stroke-width="1"/>`;
        t += `<ellipse cx="${f1(hc[0] - hr * 0.35)}" cy="${f1(hc[1] - hh * 0.2)}" rx="${f1(hr * 0.2)}" ry="${f1(hh * 0.3)}" fill="#fff" opacity="0.5"/>`;
        return t; });
      // the arm reliquary: a silver sleeve banded in gilt, a crystal window on the bone, the hand raised in blessing
      o += rel(-0.12, AYS + 0.005, zr, (Q, D, k) => { let t = '';
        t += `<path d="${D([[-0.07, 0], [0.07, 0], [0.06, 0.03], [-0.06, 0.03]])}" fill="#c8982a" stroke="${INK}" stroke-width="1"/>`;
        t += `<path d="${D([[-0.05, 0.03], [0.05, 0.03], [0.045, 0.42], [-0.045, 0.42]])}" fill="${SILV(Q(0, 0.42)[1], Q(0, 0)[1])}" stroke="${INK}" stroke-width="1.3"/>`;
        for (const by of [0.1, 0.25, 0.4]) t += `<path d="${D([[-0.052, by - 0.012], [0.052, by - 0.012], [0.05, by + 0.012], [-0.05, by + 0.012]])}" fill="#d8a83a" stroke="${INK}" stroke-width="0.7"/>` + gem(Q, k, 0, by, by === 0.25 ? '#b02020' : '#2040b0', 0.009);
        t += `<path d="${D([[-0.025, 0.14], [0.025, 0.14], [0.025, 0.22], [-0.025, 0.22]])}" fill="#9ab4cc" stroke="${INK}" stroke-width="0.8"/><path d="${D([[-0.006, 0.145], [0.006, 0.145], [0.006, 0.215], [-0.006, 0.215]])}" fill="#e8dcc0"/>`;
        t += `<path d="${D([[-0.045, 0.42], [0.045, 0.42], [0.05, 0.47], [-0.04, 0.48]])}" fill="${SILV(Q(0, 0.48)[1], Q(0, 0.42)[1])}" stroke="${INK}" stroke-width="1.1"/>`;   // the hand's palm
        for (const [fx, fl] of [[-0.03, 0.09], [-0.01, 0.1], [0.012, 0.045], [0.032, 0.04]]) t += `<path d="${D([[fx - 0.009, 0.47], [fx + 0.009, 0.47], [fx + 0.008, 0.47 + fl], [fx - 0.008, 0.47 + fl]])}" fill="#c8ccd8" stroke="${INK}" stroke-width="0.8"/>`;
        t += `<path d="${D([[0.04, 0.44], [0.065, 0.47], [0.06, 0.49], [0.035, 0.465]])}" fill="#c8ccd8" stroke="${INK}" stroke-width="0.8"/>`;
        return t; });
      // the monstrance: a crystal cylinder with a fingerbone in it, held in gilt on a stem with a knop, rays round it, a cross
      o += rel(0.4, AYS + 0.005, zr, (Q, D, k) => { let t = '', c = Q(0, 0.32);
        t += `<path d="${D([[-0.09, 0], [0.09, 0], [0.04, 0.04], [0.015, 0.05], [-0.015, 0.05], [-0.04, 0.04]])}" fill="${GOLD(Q(0, 0.05)[1], Q(0, 0)[1])}" stroke="${INK}" stroke-width="1.1"/>`;
        t += `<path d="${D([[-0.012, 0.05], [0.012, 0.05], [0.012, 0.2], [-0.012, 0.2]])}" fill="#c8982a" stroke="${INK}" stroke-width="0.9"/>`;
        const kn = Q(0, 0.12); t += `<ellipse cx="${f1(kn[0])}" cy="${f1(kn[1])}" rx="${f1(0.03 * k)}" ry="${f1(0.02 * k)}" fill="#e8c050" stroke="${INK}" stroke-width="0.9"/>`;
        for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2, r0 = 0.08, r1 = a % 2 ? 0.14 : 0.17, p0 = [c[0] + Math.cos(an) * r0 * k, c[1] + Math.sin(an) * r0 * k], p1 = [c[0] + Math.cos(an) * r1 * k, c[1] + Math.sin(an) * r1 * k]; t += `<path d="M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])}" stroke="#d8a83a" stroke-width="${f1(Math.max(1, 0.012 * k))}" stroke-linecap="round"/>`; }
        t += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.085 * k)}" fill="#c8982a" stroke="${INK}" stroke-width="1.1"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(0.06 * k)}" fill="#9ab4cc" stroke="${INK}" stroke-width="0.9"/><path d="M${f1(c[0] - 0.008 * k)} ${f1(c[1] - 0.04 * k)} L${f1(c[0] + 0.008 * k)} ${f1(c[1] + 0.04 * k)}" stroke="#e8dcc0" stroke-width="${f1(Math.max(1.2, 0.014 * k))}" stroke-linecap="round"/><circle cx="${f1(c[0] - 0.025 * k)}" cy="${f1(c[1] - 0.025 * k)}" r="${f1(0.012 * k)}" fill="#fff" opacity="0.7"/>`;
        t += `<path d="${D([[-0.006, 0.4], [0.006, 0.4], [0.006, 0.5], [-0.006, 0.5]])}" fill="#d8a83a"/><path d="${D([[-0.025, 0.46], [0.025, 0.46], [0.025, 0.472], [-0.025, 0.472]])}" fill="#d8a83a"/>`;
        return t; });
      // a casket of carved ivory panels in gilt mounts, its lid with a ring
      o += rel(0.88, AYS + 0.005, zr, (Q, D, k) => { let t = '';
        t += `<path d="${D([[-0.14, 0], [0.14, 0], [0.14, 0.12], [-0.14, 0.12]])}" fill="#e0d4b4" stroke="${INK}" stroke-width="1.2"/>`;
        for (const px of [-0.07, 0.07]) { t += `<path d="${D([[px - 0.055, 0.02], [px + 0.055, 0.02], [px + 0.055, 0.1], [px - 0.055, 0.1]])}" fill="#c8b890" stroke="#8a6a1a" stroke-width="0.9"/>`; const f0 = Q(px, 0.07); t += `<circle cx="${f1(f0[0])}" cy="${f1(f0[1])}" r="${f1(0.012 * k)}" fill="#a89870"/><path d="${D([[px - 0.012, 0.03], [px + 0.012, 0.03], [px + 0.009, 0.06], [px - 0.009, 0.06]])}" fill="#a89870"/>`; }
        t += `<path d="${D([[-0.15, 0.12], [0.15, 0.12], [0.13, 0.17], [-0.13, 0.17]])}" fill="${GOLD(Q(0, 0.17)[1], Q(0, 0.12)[1])}" stroke="${INK}" stroke-width="1.1"/>`;
        for (const cx0 of [-0.14, 0.14]) t += `<path d="${D([[cx0 - 0.012, 0], [cx0 + 0.012, 0], [cx0 + 0.012, 0.12], [cx0 - 0.012, 0.12]])}" fill="#c8982a"/>`;
        const rg = Q(0, 0.185); t += `<circle cx="${f1(rg[0])}" cy="${f1(rg[1])}" r="${f1(0.015 * k)}" fill="none" stroke="#d8a83a" stroke-width="${f1(Math.max(1, 0.006 * k))}"/>`;
        return t; });
      // the grille, standing open on its hinges at the left: an iron lattice
      const gx = AX0, gz0 = RZ - 0.03, gl = AX1 - AX0, ga = 1.15, ex = gx - Math.cos(ga) * gl * 0.0, ez = gz0 - Math.sin(ga) * gl;
      const gq = [[gx, AY0, gz0], [gx + Math.cos(ga) * gl * 0.35, AY0, ez], [gx + Math.cos(ga) * gl * 0.35, AY1, ez], [gx, AY1, gz0]];
      for (let k = 0; k <= 6; k++) { const t = k / 6; o += line3([gx + (gq[1][0] - gx) * t, AY0, gz0 + (ez - gz0) * t], [gx + (gq[1][0] - gx) * t, AY1, gz0 + (ez - gz0) * t], 0.022 * pm([gx, AY0, gz0]) + 1, '#24242c'); }
      for (let k = 0; k <= 5; k++) { const y = AY0 + (AY1 - AY0) * k / 5; o += line3([gx, y, gz0], [gq[1][0], y, ez], 0.02 * pm([gx, AY0, gz0]) + 1, '#24242c'); }
      // the painted rood over the aumbry: a wooden cross with the figure in faded colour
      const rc = [0.35, 3.7, RZ - 0.04]; o += line3([0.35, AY1 + 0.25, RZ - 0.04], [0.35, 4.35, RZ - 0.04], 0.11 * pm(rc) + 2, INK) + line3([0.35, AY1 + 0.25, RZ - 0.04], [0.35, 4.35, RZ - 0.04], 0.11 * pm(rc), '#5a3a22') + line3([-0.05, 3.95, RZ - 0.04], [0.75, 3.95, RZ - 0.04], 0.1 * pm(rc) + 2, INK) + line3([-0.05, 3.95, RZ - 0.04], [0.75, 3.95, RZ - 0.04], 0.1 * pm(rc), '#5a3a22');
      o += line3([0.35, 3.95, RZ - 0.06], [0.35, 3.35, RZ - 0.06], 0.05 * pm(rc), '#c8a888') + line3([0.05, 3.93, RZ - 0.06], [0.65, 3.93, RZ - 0.06], 0.035 * pm(rc), '#c8a888');
      const hd = P([0.35, 4.03, RZ - 0.07]); if (hd) o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(0.05 * pm(rc))}" fill="#c8a888" stroke="${INK}" stroke-width="1"/><circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(0.09 * pm(rc))}" fill="none" stroke="#c8a030" stroke-width="1.6"/>`;
      return o; } });
    // the credence: a stone shelf on two corbels, its frontal hanging, the cloth over it; candles, chalice, cruets
    unit(b, [box(-0.8, 1.3, 1.0, 1.1, RZ - 0.55, RZ, M('#7a6a5a'), {}), box(-0.7, -0.5, 0, 1.0, RZ - 0.45, RZ, stone, { front: [courses(741, 0.3)] }), box(1.0, 1.2, 0, 1.0, RZ - 0.45, RZ, stone, { front: [courses(742, 0.3)] })], [], { bias: 0.2 });
    items.push({ d: dist([0.45, 1.1, RZ - 0.6]) - 0.05, draw: () => { let o = '';
      o += quad([[-0.82, 1.11, RZ - 0.57], [1.32, 1.11, RZ - 0.57], [1.32, 0.62, RZ - 0.58], [-0.82, 0.62, RZ - 0.58]], '#7a2420', 1.5);   // the frontal
      for (let k = 1; k < 8; k++) { const x0 = -0.82 + k * 2.14 / 8; o += line3([x0, 1.1, RZ - 0.585], [x0 + 0.02, 0.64, RZ - 0.59], k % 2 ? 1.6 : 1.1, k % 2 ? '#3a0e0c' : '#b0463a', 0.5); }
      o += line3([-0.82, 1.06, RZ - 0.59], [1.32, 1.06, RZ - 0.59], 0.04 * pm([0.25, 1, RZ]), '#c8a040') + quad([[-0.84, 1.13, RZ - 0.6], [1.34, 1.13, RZ - 0.6], [1.34, 1.08, RZ - 0.6], [-0.84, 1.08, RZ - 0.6]], '#e8e0d0', 1.1);
      for (const x0 of [-0.6, 1.1]) { const p3 = [x0, 1.13, RZ - 0.3]; o += line3(p3, [x0, 1.32, RZ - 0.3], 0.04 * pm(p3) + 2, INK) + line3(p3, [x0, 1.32, RZ - 0.3], 0.035 * pm(p3), '#c8982a') + candle([x0, 1.32, RZ - 0.3], 0.3); }
      const ch = P([0.2, 1.13, RZ - 0.3]), cw = pm([0.2, 1.13, RZ - 0.3]); if (ch) o += `<path d="M${f1(ch[0] - 0.07 * cw)} ${f1(ch[1])} L${f1(ch[0] + 0.07 * cw)} ${f1(ch[1])} L${f1(ch[0] + 0.015 * cw)} ${f1(ch[1] - 0.06 * cw)} L${f1(ch[0] + 0.015 * cw)} ${f1(ch[1] - 0.12 * cw)} Q${f1(ch[0] + 0.08 * cw)} ${f1(ch[1] - 0.14 * cw)} ${f1(ch[0] + 0.08 * cw)} ${f1(ch[1] - 0.24 * cw)} L${f1(ch[0] - 0.08 * cw)} ${f1(ch[1] - 0.24 * cw)} Q${f1(ch[0] - 0.08 * cw)} ${f1(ch[1] - 0.14 * cw)} ${f1(ch[0] - 0.015 * cw)} ${f1(ch[1] - 0.12 * cw)} L${f1(ch[0] - 0.015 * cw)} ${f1(ch[1] - 0.06 * cw)} Z" fill="#d8a840" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(ch[0] - 0.05 * cw)} ${f1(ch[1] - 0.22 * cw)} l0 ${f1(0.07 * cw)}" stroke="#fff0b0" stroke-width="1.4"/>`;
      for (const [x0, col] of [[0.6, '#a8b8c8'], [0.75, '#b8a8a0']]) { const c = P([x0, 1.13, RZ - 0.35]), w2 = pm([x0, 1.13, RZ - 0.35]); if (c) o += `<path d="M${f1(c[0] - 0.035 * w2)} ${f1(c[1])} L${f1(c[0] + 0.035 * w2)} ${f1(c[1])} L${f1(c[0] + 0.02 * w2)} ${f1(c[1] - 0.1 * w2)} L${f1(c[0] + 0.035 * w2)} ${f1(c[1] - 0.13 * w2)} L${f1(c[0] - 0.035 * w2)} ${f1(c[1] - 0.13 * w2)} L${f1(c[0] - 0.02 * w2)} ${f1(c[1] - 0.1 * w2)} Z" fill="${col}" opacity="0.85" stroke="${INK}" stroke-width="1"/>`; }
      return o; } });
    // the piscina beside it: a pointed niche with its drain basin
    items.push({ d: dist([-1.5, 1.2, RZ]) + 0.2, draw: () => quad([[-1.75, 0.95, RZ - 0.01], [-1.25, 0.95, RZ - 0.01], [-1.25, 1.55, RZ - 0.01], [-1.5, 1.75, RZ - 0.01], [-1.75, 1.55, RZ - 0.01]], '#1a100c', 1.5) + quad([[-1.7, 0.95, RZ - 0.02], [-1.3, 0.95, RZ - 0.02], [-1.35, 1.05, RZ - 0.2], [-1.65, 1.05, RZ - 0.2]], '#8a7a68', 1.2) });

    // ---- the sanctuary lamp: red glass in a brass cage, hung on chains from the beam, its red light on the wall
    items.push({ d: dist(LAMP) - 0.1, draw: () => { const c = P(LAMP), pw = pm(LAMP); if (!c) return ''; const fl = 1 + 0.08 * Math.sin(cam.t * 3.1); let o = glow([LAMP[0], LAMP[1], LAMP[2] + 0.5], 2.4, '#ff3020', 0.28 * fl);
      for (const dx of [-0.1, 0.1]) o += line3([LAMP[0] + dx, LAMP[1] + 0.12, LAMP[2]], [LAMP[0], RH - 0.25, LAMP[2] + 0.4], 1.1, '#5a4a2a', 0.8);
      const R0 = 0.09 * pw; o += `<path d="M${f1(c[0] - R0)} ${f1(c[1] - R0 * 0.6)} Q${f1(c[0] - R0 * 1.1)} ${f1(c[1] + R0 * 0.8)} ${f1(c[0])} ${f1(c[1] + R0 * 1.1)} Q${f1(c[0] + R0 * 1.1)} ${f1(c[1] + R0 * 0.8)} ${f1(c[0] + R0)} ${f1(c[1] - R0 * 0.6)} Z" fill="${rad(c[0], c[1], R0 * 1.2, [[0, '#ffb090'], [0.5, '#e02818'], [1, '#6a0c08']])}" stroke="${INK}" stroke-width="1.3"/>`;
      o += `<path d="M${f1(c[0] - R0 * 1.15)} ${f1(c[1] - R0 * 0.6)} L${f1(c[0] + R0 * 1.15)} ${f1(c[1] - R0 * 0.6)}" stroke="#c8982a" stroke-width="${f1(0.025 * pw + 1)}"/>` + `<path d="M${f1(c[0])} ${f1(c[1] + R0 * 1.1)} l0 ${f1(R0 * 0.6)}" stroke="#c8982a" stroke-width="${f1(0.02 * pw + 1)}"/>`;
      return o; } });

    // ---- the left wall: the vestments on their rail, each hung by its shoulders on a yoke, colours of the seasons; a
    // cope spread on its own frame nearest the far end
    // (each hung flat to the wall by its shoulders from a peg, as it would be to keep it from creasing: the chasuble's
    // shape, the shoulders rounded, falling to a pointed oval, the gold orphrey a Y down it, the cloth bellying a little
    // off the wall and folded where it hangs)
    const VZ = [3.1, 3.85, 4.6, 5.3], VC = ['#4a2a5a', '#8a2422', '#2a5a3a', '#d8ccb0'];
    unit(b, [box(-RX, -RX + 0.06, 2.05, 2.12, 2.7, 5.7, oak, {})], [], { bias: 0.5 });
    VZ.forEach((z, k) => items.push({ d: dist([-RX + 0.1, 1.3, z]) - 0.02, draw: () => { const col = VC[k], dk = mix(col, '#05040a', 0.55), lt = mix(col, '#ffe0b0', 0.3), X = t => -RX + 0.04 + 0.08 * Math.sin(Math.PI * t), pw = pm([-RX, 1.3, z]);
      // the outline: (dz, y, bulge t) round from the left shoulder down to the point and back up
      const out = [[-0.12, 2.03, 0.1], [-0.3, 1.99, 0.25], [-0.37, 1.85, 0.35], [-0.38, 1.4, 0.45], [-0.33, 0.95, 0.55], [-0.2, 0.68, 0.62], [0, 0.58, 0.68], [0.2, 0.68, 0.62], [0.33, 0.95, 0.55], [0.38, 1.4, 0.45], [0.37, 1.85, 0.35], [0.3, 1.99, 0.25], [0.12, 2.03, 0.1]];
      const q = out.map(([dz, y, t]) => P([X(t), y, z + dz])); if (q.some(v => !v)) return '';
      const g = K.id('vs'), ys = q.map(v => v[1]), xs = q.map(v => v[0]); K.S.DEFS.push(`<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lt}"/><stop offset="0.5" stop-color="${col}"/><stop offset="1" stop-color="${dk}"/></linearGradient>`);
      let o = `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="url(#${g})" stroke="${INK}" stroke-width="1.6"/><path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="url(#mottle)" opacity="0.5"/>`;
      // folds from the shoulders down
      for (const dz of [-0.24, -0.12, 0.12, 0.24]) { const a = P([X(0.2), 1.95, z + dz * 0.6]), c = P([X(0.6), 0.75, z + dz * 1.2]); if (a && c) o += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1((a[0] + c[0]) / 2 + 2)} ${f1((a[1] + c[1]) / 2)} ${f1(c[0])} ${f1(c[1])}" stroke="${Math.abs(dz) > 0.2 ? '#05040a' : lt}" stroke-width="${Math.abs(dz) > 0.2 ? 1.8 : 1.2}" fill="none" opacity="${Math.abs(dz) > 0.2 ? 0.45 : 0.3}"/>`; }
      // the orphrey: a Y of gold braid, the arms over the shoulders, the stem down to the point
      const yb = [X(0.35), 1.55, z], arms = [[X(0.15), 1.98, z - 0.24], [X(0.15), 1.98, z + 0.24]], stem = [X(0.68), 0.6, z];
      for (const a of [...arms, stem]) o += line3(a, yb, 0.055 * pw + 2, INK) + line3(a, yb, 0.055 * pw, '#c8a040') + line3(a, yb, 0.015 * pw, '#ffe8a0', 0.6);
      // the peg and its loop
      o += line3([-RX, 2.0, z], [-RX + 0.12, 2.04, z], 0.03 * pw + 1, '#3a2818');
      return o; } }));
    // the cope on its frame: a great half-round of gold-bordered cloth spread on a T-stand, its hood a shield on the back
    items.push({ d: dist([-1.5, 1.2, 6.2]) - 0.1, draw: () => { const c0 = [-1.55, 1.75, 6.25], pw = pm(c0); let o = line3([-1.55, 0, 6.25], [-1.55, 1.8, 6.25], 0.05 * pw + 2, INK) + line3([-1.55, 0, 6.25], [-1.55, 1.8, 6.25], 0.05 * pw, '#4a3422');
      const pts = []; for (let k = 0; k <= 14; k++) { const a = Math.PI * k / 14; pts.push([-1.55 + Math.cos(a) * 0.62, 1.78 - Math.sin(a) * 1.15 * (0.85 + 0.15 * Math.sin(a)), 6.2 + Math.sin(k * 1.3) * 0.02]); }
      const q = pts.map(P); if (q.some(v => !v)) return o; o += `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="${lin(0, q[0][1], 0, q[7][1], [[0, '#6a1c2a'], [1, '#3a0c18']])}" stroke="${INK}" stroke-width="1.6"/><path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="url(#mottle)" opacity="0.5"/>`;
      o += `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" stroke="#c8a040" stroke-width="${f1(0.05 * pw)}" fill="none"/>`;
      for (let k = 2; k < 13; k += 2) { const a = P([-1.55, 1.75, 6.2]), c = q[k]; if (a) o += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])}" stroke="#14040a" stroke-width="1.5" opacity="0.45"/>`; }
      const hq = [[-1.75, 1.72, 6.18], [-1.35, 1.72, 6.18], [-1.38, 1.35, 6.18], [-1.55, 1.18, 6.18], [-1.72, 1.35, 6.18]].map(P); if (!hq.some(v => !v)) o += `<path d="${polyD(hq)}" fill="#c8a040" stroke="${INK}" stroke-width="1.3"/><path d="${polyD(hq)}" fill="url(#mottle)" opacity="0.5"/>`;
      return o; } });

    // ---- the right wall: the vestment press (wide shallow drawers), on it boxes of candles; the rack of processional
    // candles; the taper-maker's table under the window: the wax pot on its brazier, pairs of tapers hung to set
    unit(b, [box(RX - 0.7, RX, 0, 1.05, 5.2, 6.75, oak, { left: [x => { let s = ''; for (let k = 1; k < 6; k++) { const v = k * 0.18; s += x.line(x.umin + 0.04, v, x.umax - 0.04, v, 0.004, x.lw * 1.2, '#1a100a'); for (const t of [0.3, 0.7]) { const p = x.P(x.umin + (x.umax - x.umin) * t, v + 0.08, 0.01); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(1, 0.02 * x.pxm))}" fill="#8a7a4a" stroke="${INK}" stroke-width="0.6"/>`; } } return s; }] }),
      box(RX - 0.72, RX, 1.05, 1.11, 5.18, 6.77, dark, {})], [], { bias: 0.3 });
    for (const [z, col] of [[5.45, '#6a4a2e'], [5.85, '#5a3e26'], [6.4, '#7a5a38']]) unit(b, [box(RX - 0.55, RX - 0.15, 1.11, 1.32, z - 0.15, z + 0.15, M(col), { left: [x => x.line(x.umin, 0.15, x.umax, 0.15, 0.004, x.lw, '#1a100a')] })], [], { bias: 0.1 });
    // the taper table under the window: legs, top, the wax pot steaming on its little brazier, a mould, a hank of wick
    unit(b, [box(RX - 0.75, RX - 0.05, 0.8, 0.86, 3.6, 4.6, oak, {}), ...[[RX - 0.7, 3.65], [RX - 0.1, 3.65], [RX - 0.7, 4.55], [RX - 0.1, 4.55]].map(([x, z]) => box(x - 0.03, x + 0.03, 0, 0.8, z - 0.03, z + 0.03, wood, {}))], [], { bias: 0.1 });
    items.push({ d: dist([RX - 0.4, 1.0, 4.1]) - 0.1, draw: () => { let o = ''; const bp = [RX - 0.4, 0.86, 3.95], c = P(bp), pw = pm(bp); if (!c) return '';
      o += glow([bp[0], 0.95, bp[2]], 1.0, '#ff9a40', 0.32);
      // the brazier: a shallow iron dish on three splayed legs on a slate, a heap of charcoal glowing in it, ash and sparks
      const k = pw, X = (dx, dy) => [c[0] + dx * k, c[1] - dy * k];
      o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.16 * k)}" ry="${f1(0.04 * k)}" fill="#3a3a40" stroke="${INK}" stroke-width="1.2"/>`;   // the slate under it
      for (const [lx, sp] of [[-0.09, -0.035], [0.09, 0.035], [0.01, 0.0]]) { const a = X(lx * 0.7, 0.09), f = X(lx + sp, 0.005); o += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(f[0])} ${f1(f[1])}" stroke="${INK}" stroke-width="${f1(0.022 * k + 2)}" stroke-linecap="round"/><path d="M${f1(a[0])} ${f1(a[1])} L${f1(f[0])} ${f1(f[1])}" stroke="#2a2a32" stroke-width="${f1(0.022 * k)}" stroke-linecap="round"/>`; }
      { const r0 = X(-0.12, 0.13), r1 = X(0.12, 0.13), bt = X(0, 0.075); o += `<path d="M${f1(r0[0])} ${f1(r0[1])} Q${f1(bt[0] - 0.08 * k)} ${f1(bt[1] + 0.01 * k)} ${f1(bt[0])} ${f1(bt[1])} Q${f1(bt[0] + 0.08 * k)} ${f1(bt[1] + 0.01 * k)} ${f1(r1[0])} ${f1(r1[1])} Z" fill="#2a2a32" stroke="${INK}" stroke-width="1.4"/>`;
        const cc = X(0, 0.13); o += `<ellipse cx="${f1(cc[0])}" cy="${f1(cc[1])}" rx="${f1(0.12 * k)}" ry="${f1(0.032 * k)}" fill="${rad(cc[0], cc[1], 0.12 * k, [[0, '#fff0a0'], [0.4, '#ff9a30'], [0.8, '#a8301a'], [1, '#3a1a10']])}" stroke="${INK}" stroke-width="1.2"/>`;
        const r = rng(8); for (let m = 0; m < 9; m++) { const p = X((r() - 0.5) * 0.18, 0.13 + (r() - 0.3) * 0.02); o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1((0.012 + r() * 0.012) * k)}" ry="${f1(0.008 * k)}" fill="${r() < 0.5 ? '#1a1210' : '#c84a20'}"/>`; }
        o += `<path d="M${f1(r0[0])} ${f1(r0[1])} Q${f1(cc[0])} ${f1(cc[1] - 0.04 * k)} ${f1(r1[0])} ${f1(r1[1])}" stroke="#ff9a50" stroke-width="1.4" fill="none" opacity="0.7"/>`; }
      // the trivet ring over the coals and on it the wax pot: a bellied bronze pot, two lug handles, a lip, soot on its
      // shoulders, the fire's glow on its belly, the melted wax pale in its mouth and a dipping frame resting across it
      { const t0 = X(-0.1, 0.17), t1 = X(0.1, 0.17); o += `<path d="M${f1(t0[0])} ${f1(t0[1])} L${f1(t1[0])} ${f1(t1[1])}" stroke="#1e1e24" stroke-width="${f1(0.014 * k + 1)}"/>`; }
      { const base = 0.17, belly = 0.25, sh = 0.32, mo = 0.35, P2_ = pts => 'M' + pts.map(([a, b2]) => X(a, b2)).map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
        const pot = [[-0.06, base], [0.06, base], [0.105, base + 0.03], [0.115, belly], [0.1, sh - 0.02], [0.075, sh], [0.085, mo], [-0.085, mo], [-0.075, sh], [-0.1, sh - 0.02], [-0.115, belly], [-0.105, base + 0.03]];
        const yt = X(0, mo)[1], yb = X(0, base)[1];
        o += `<path d="${P2_(pot)}" fill="${lin(0, yt, 0, yb, [[0, '#1e1a18'], [0.45, '#6a4a2a'], [0.8, '#c8782a'], [1, '#ff9a40']])}" stroke="${INK}" stroke-width="1.5"/><path d="${P2_(pot)}" fill="url(#mottle)" opacity="0.45"/>`;
        const hl = X(-0.06, belly + 0.02); o += `<ellipse cx="${f1(hl[0])}" cy="${f1(hl[1])}" rx="${f1(0.018 * k)}" ry="${f1(0.04 * k)}" fill="#e8b070" opacity="0.45"/>`;
        for (const sg of [-1, 1]) { const a = X(sg * 0.085, sh + 0.005), c2 = X(sg * 0.135, sh + 0.03), d2 = X(sg * 0.12, sh - 0.025); o += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c2[0])} ${f1(c2[1])} ${f1(d2[0])} ${f1(d2[1])}" stroke="#3a2a1a" stroke-width="${f1(0.014 * k + 1)}" fill="none" stroke-linecap="round"/>`; }
        const m0 = X(0, mo); o += `<ellipse cx="${f1(m0[0])}" cy="${f1(m0[1])}" rx="${f1(0.085 * k)}" ry="${f1(0.022 * k)}" fill="#5a4020" stroke="${INK}" stroke-width="1.2"/><ellipse cx="${f1(m0[0])}" cy="${f1(m0[1] + 0.002 * k)}" rx="${f1(0.07 * k)}" ry="${f1(0.016 * k)}" fill="#f0e0a8"/>`;
        const lp = X(0.09, mo + 0.004), lq = X(0.115, mo + 0.012); o += `<path d="M${f1(lp[0])} ${f1(lp[1] - 0.01 * k)} L${f1(lq[0])} ${f1(lq[1])} L${f1(lp[0])} ${f1(lp[1] + 0.008 * k)} Z" fill="#6a4a2a" stroke="${INK}" stroke-width="1"/>`;
        // the dipping frame: a short rod across the mouth, three wicks hanging from it into the wax, half-made tapers on them
        const d0 = X(-0.12, mo + 0.05), d1 = X(0.12, mo + 0.05); o += `<path d="M${f1(d0[0])} ${f1(d0[1])} L${f1(d1[0])} ${f1(d1[1])}" stroke="#5a3e26" stroke-width="${f1(0.014 * k + 1)}" stroke-linecap="round"/>`;
        for (const wx of [-0.04, 0, 0.04]) { const a = X(wx, mo + 0.05), e = X(wx, mo - 0.005); o += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(e[0])} ${f1(e[1])}" stroke="#f0e6cc" stroke-width="${f1(0.012 * k + 0.6)}" stroke-linecap="round"/>`; } }
      // steam off the wax, a hank of wick and two finished tapers lying by
      for (let m = 0; m < 3; m++) { const t = (cam.t * 0.35 + m / 3) % 1, sp = X(Math.sin(t * 5 + m) * 0.03, 0.4 + t * 0.4); o += `<circle cx="${f1(sp[0])}" cy="${f1(sp[1])}" r="${f1((0.03 + t * 0.07) * k)}" fill="#d8dce8" opacity="${f1(0.2 * (1 - t))}"/>`; }
      o += line3([RX - 0.6, 0.875, 3.75], [RX - 0.25, 0.875, 3.72], 0.025 * pw, '#f0e6cc') + line3([RX - 0.6, 0.875, 3.8], [RX - 0.22, 0.875, 3.78], 0.025 * pw, '#ece0c4');
      // pairs of new tapers hung by their joined wicks over a rod above the table, to set
      o += line3([RX - 0.05, 1.75, 3.7], [RX - 0.6, 1.75, 3.7], 0.02 * pw, '#3a2818') + line3([RX - 0.05, 1.75, 4.5], [RX - 0.6, 1.75, 4.5], 0.02 * pw, '#3a2818') + line3([RX - 0.55, 1.75, 3.7], [RX - 0.55, 1.75, 4.5], 0.03 * pw + 1, '#5a3e26');
      for (let k = 0; k < 8; k++) { const z = 3.78 + k * 0.1, l = 0.35 + (k % 3) * 0.06; for (const dx of [-0.03, 0.03]) o += line3([RX - 0.55 + dx, 1.74, z], [RX - 0.55 + dx * 1.6, 1.74 - l, z], 0.025 * pw, '#f0e6cc'); }
      return o; } });
    // the rack of tall processional candles against the right wall beyond the press
    items.push({ d: dist([RX - 0.25, 1.0, 6.9]) + 0.05, draw: () => { let o = ''; for (let k = 0; k < 4; k++) { const x0 = RX - 0.1 - k * 0.13, base = [x0, 0, 6.85]; o += line3(base, [x0, 1.2, 6.85], 0.04 * pm(base) + 2, INK) + line3(base, [x0, 1.2, 6.85], 0.035 * pm(base), '#c8982a') + candle([x0, 1.2, 6.85], 0.45, false); } return o; } });

    // ---- the corner: the processional cross leaning, a furled banner on its staff; censers hung on hooks by the left
    // window; an iron-bound chest; a basket of tapers;
    items.push({ d: dist([-1.9, 1.5, 6.6]) + 0.1, draw: () => { let o = ''; const pw = pm([-1.9, 1.5, 6.7]);
      o += line3([-1.6, 0, 6.5], [-2.05, 2.6, 6.85], 0.04 * pw + 2, INK) + line3([-1.6, 0, 6.5], [-2.05, 2.6, 6.85], 0.04 * pw, '#c8982a');
      const ct = [-2.05, 2.6, 6.85], hb = [[-2.2, 2.55, 6.85], [-1.9, 2.65, 6.85]], vb = [[-2.07, 2.42, 6.85], [-2.03, 2.82, 6.85]]; o += line3(hb[0], hb[1], 0.05 * pw + 2, INK) + line3(hb[0], hb[1], 0.05 * pw, '#d8a840') + line3(vb[0], vb[1], 0.05 * pw + 2, INK) + line3(vb[0], vb[1], 0.05 * pw, '#d8a840');
      const g = P(ct); if (g) o += `<circle cx="${f1(g[0])}" cy="${f1(g[1])}" r="${f1(0.04 * pw)}" fill="#b02020" stroke="${INK}" stroke-width="1"/>`;
      o += line3([-1.4, 0, 6.6], [-1.75, 2.8, 6.9], 0.035 * pw + 2, INK) + line3([-1.4, 0, 6.6], [-1.75, 2.8, 6.9], 0.035 * pw, '#5a3e26');
      const fq = [[-1.62, 2.7, 6.82], [-1.72, 2.75, 6.86], [-1.62, 1.6, 6.75], [-1.55, 1.7, 6.72]].map(P); if (!fq.some(v => !v)) o += `<path d="${polyD(fq)}" fill="#6a2a5a" stroke="${INK}" stroke-width="1.4"/><path d="${polyD(fq)}" fill="url(#mottle)" opacity="0.5"/>` + line3([-1.66, 2.7, 6.8], [-1.6, 1.68, 6.72], 1.2, '#c8a040', 0.7);
      return o; } });
    for (const [z, k] of [[1.8, 0], [2.15, 1]]) items.push({ d: dist([-RX + 0.15, 1.6, z]) - 0.1, draw: () => { const top = [-RX + 0.12, 2.3, z], bot = [-RX + 0.15, 1.45 + k * 0.1, z], p = P(bot), pw = pm(bot); if (!p) return ''; const R0 = 0.09 * pw;
      return line3([-RX, 2.3, z], top, 0.025 * pw, '#24242c') + line3(top, [bot[0], bot[1] + 0.12, z], 1.1, '#8a8a94') + `<path d="M${f1(p[0] - R0)} ${f1(p[1])} Q${f1(p[0] - R0)} ${f1(p[1] + R0 * 1.3)} ${f1(p[0])} ${f1(p[1] + R0 * 1.4)} Q${f1(p[0] + R0)} ${f1(p[1] + R0 * 1.3)} ${f1(p[0] + R0)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] - R0 * 1.2)} ${f1(p[0] - R0)} ${f1(p[1])} Z" fill="#b89040" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(p[0] - R0 * 0.6)} ${f1(p[1] + R0 * 0.3)} l${f1(R0 * 1.2)} 0" stroke="#3a2a10" stroke-width="1.2"/>`; } });
    unit(b, [box(-1.75, -1.0, 0, 0.5, 5.35, 5.85, M('#6a4a2e'), { front: [x => { let s = ''; for (const u of [x.umin + 0.08, x.umax - 0.08]) s += x.line(u, 0, u, x.vmax, 0.01, x.lw * 3, '#24242c'); s += x.line(x.umin, 0.4, x.umax, 0.4, 0.012, x.lw * 1.4, '#14100c'); const p = x.P((x.umin + x.umax) / 2, 0.34, 0.015); if (p) s += `<rect x="${f1(p[0] - 0.04 * x.pxm)}" y="${f1(p[1] - 0.05 * x.pxm)}" width="${f1(0.08 * x.pxm)}" height="${f1(0.1 * x.pxm)}" fill="#3a3a42" stroke="${INK}" stroke-width="1"/>`; return s; }], top: [x => x.line(x.umin + 0.1, x.vmax * 0.5, x.umax - 0.1, x.vmax * 0.5, 0.005, x.lw * 2.5, '#24242c')] })], [], { bias: 0.15 });
    sprite('candles', [0.3, 0, 5.4], 7, -1); sprite('candles', [1.55, 0, 4.95], 3, 1);

    // ---- Sister Ide at her relic case (her own case, glass over the Teeth, comes with her), the sanctus bell at her waist
    keeper(IDE, [-0.75, 0, 3.75]);
    return { light: [0.45, 1.5, 6.2], after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('sacristy');
module.exports = R;
