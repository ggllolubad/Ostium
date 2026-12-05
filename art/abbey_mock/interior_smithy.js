// The Smithy inside (Cole, 2026-12-05: the other shops after the Almonry; "Arms & runes"). We have just come in by the
// door behind us: a smoke-black stone room, the forge against the back wall with its hood going up into the dark and the
// coals white at the heart, the great bellows beside it, the anvil on its stump in the middle of the floor with Mother
// Hild across it, the quench trough, tongs and hammers racked on the left wall, the arms on the right (swords in their
// rack, spears, round shields) and under the moonlit window the rune bench, its carved stones faintly alight.
// Lit by the fire, low and orange from the back, the moon a cold edge from the side. Built on room.js.
// Usage: node art/abbey_mock/interior_smithy.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const FIRE = [-1.3, 1.05, 7.0];
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const HILD = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_hild_room/check.png'));

const R = Room({ seed: 6161, RX: 3.6, RZ: 7.8, RH: 3.7, cam: { z: 1.3, HZ: 500 },
  lamps: cam => { const fl = 1 + 0.08 * Math.sin(cam.t * 5.3) + 0.05 * Math.sin(cam.t * 8.1); return [{ p: FIRE, k: 2.3 * fl }, { p: [-1.3, 0.3, 6.2], k: 0.6 * fl }, { p: [3.0, 1.8, 4.6], k: 0.25 }]; },
  build: ctx => {
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, mats, win, courses, M, face, items, cam, camW, dist, FL, RX, RZ, RH, rng, flags, sooty, sprite, keeper, moonShaft, cobwebs } = ctx;
    const P = T.ptW, iron = M('#30303a'), ironL = M('#4a4a54'), wood = M('#5a3e26');
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const pm = p => T.pxmAt(p);

    // ---- the shell: flags underfoot, rough stone walls going black with smoke toward the rafters
    const WZ = RZ / 2 - 4.6;   // the right wall's window, in that wall's own u
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#4a463e'), [0, 1, 0], [flags('#363230', 7), x => { const q = x.proj([[x.umin - 1, -1], [x.umax + 1, -1], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.004); return q ? `<path d="${T.P2(q)}" fill="#0a0806" opacity="0.35"/>` : ''; }, x => { const r = rng(5); let s = ''; for (let k = 0; k < 120; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, p = x.P(u, v, 0.006); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.5, 0.012 * x.pxm * (0.5 + r())))}" fill="${r() < 0.85 ? '#141010' : '#ff8a40'}" opacity="${f1(0.5 + r() * 0.4)}"/>`; } return s; }]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [-RX, RH, RZ]], M('#5a544c'), [0, 0, -1], [sooty(401)]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], M('#5a544c'), [1, 0, 0], [sooty(402)]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], M('#5a544c'), [-1, 0, 0], [sooty(403), win(WZ, 1.3, 0.9, 1.15, { shape: 'rect', lit: false, depth: 0.6 }),
        x => { const q = x.proj([[WZ - 0.45, 1.3], [WZ + 0.45, 1.3], [WZ + 0.45, 2.45], [WZ - 0.45, 2.45]], -0.59); return q ? `<path d="${T.P2(q)}" fill="#6a7a9a" opacity="0.85"/>` + x.line(WZ, 1.3, WZ, 2.45, -0.58, x.lw * 1.4) + x.line(WZ - 0.45, 1.87, WZ + 0.45, 1.87, -0.58, x.lw * 1.4) : ''; }]),
      face([[-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0], [-RX, RH, 0]], M('#120c0a'), [0, -1, 0], [ctx.boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const q = T.projW([[-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0.3], [-RX, RH, 0.3]]), c = P([FIRE[0], RH, FIRE[2]]); if (!q || !c) return '';
      return `<path d="${T.P2(q)}" fill="${rad(c[0], c[1], 900, [[0.1, '#05040a', 0.2], [0.5, '#05040a', 0.6], [1, '#05040a', 0.85]])}"/>`; } });
    moonShaft(RZ / 2 - WZ - 0.45, RZ / 2 - WZ + 0.45, 1.3, 2.45);
    // rafters and the tie-beams, black with soot
    for (const z of [2.2, 4.2, 6.2]) unit(b, [box(-RX, RX, RH - 0.3, RH, z - 0.15, z + 0.15, M('#2a2018'), { front: [x => x.line(x.umin, 0.1, x.umax, 0.12, 0.005, x.lw * 0.6, '#0a0806')] })], [], { bias: 20 });
    cobwebs(RH - 0.3);

    // ---- the forge: a stone hearth against the back wall, its bed of coals, the hood going up into the dark
    const HX0 = -2.3, HX1 = -0.3, HZ0 = RZ - 1.3, HY = 0.82;
    unit(b, [box(HX0, HX1, 0, HY, HZ0, RZ, M('#5a5048'), { front: [courses(411, 0.28)], left: [courses(412, 0.28)], right: [courses(413, 0.28)], top: [x => {
      let s = ''; const q = x.proj([[x.umin + 0.15, 0.2], [x.umax - 0.15, 0.2], [x.umax - 0.25, x.vmax - 0.15], [x.umin + 0.25, x.vmax - 0.15]], 0.01); if (!q) return '';
      const [a, bb] = T.ybox(q); s += `<path d="${T.P2(q)}" fill="${lin(0, a, 0, bb, [[0, '#ff7a2a'], [0.5, '#ffd070'], [1, '#c8401a']])}" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`;
      const r = rng(23); for (let k = 0; k < 60; k++) { const p = x.P(x.umin + 0.2 + r() * (x.umax - x.umin - 0.4), 0.25 + r() * (x.vmax - 0.45), 0.02); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.03 * x.pxm * (0.5 + r()))}" ry="${f1(0.015 * x.pxm * (0.5 + r()))}" fill="${r() < 0.35 ? '#1a0e08' : r() < 0.6 ? '#fff4c0' : '#ff9a40'}" opacity="0.9"/>`; }
      return s; }] })], [], { bias: -0.2 });
    // flames licking up off the coals, in time with the fire
    items.push({ d: dist([-1.3, 1.0, RZ - 0.6]) - 0.3, draw: () => { let s = ''; const r = rng(31);
      // each tongue three nested layers (red, orange, near-white), swaying, its tip curling off
      const tongue = (b0, h, w, sw) => { const pts = [[-w, 0], [-w * 0.8, h * 0.3], [-w * 0.35 + sw * 0.3, h * 0.62], [sw, h], [w * 0.3 + sw * 0.5, h * 0.55], [w * 0.75, h * 0.25], [w, 0]];
        return 'M' + pts.map(([x, y]) => f1(b0[0] + x) + ' ' + f1(b0[1] - y)).join(' L') + ' Z'; };
      let fl = '';
      for (let k = 0; k < 11; k++) { const u = HX0 + 0.3 + k * (HX1 - HX0 - 0.6) / 10 + (r() - 0.5) * 0.06, zf = HZ0 + 0.3 + r() * 0.7, b0 = P([u, HY + 0.03, zf]); if (!b0) continue; const pw = pm([u, HY, zf]);
        const h = (0.2 + 0.22 * (0.5 + 0.5 * Math.sin(cam.t * (3.5 + r() * 3) + k * 1.9)) + r() * 0.12) * pw, w = (0.06 + r() * 0.03) * pw, sw = Math.sin(cam.t * 2.3 + k) * w * 0.8;
        fl += `<path d="${tongue(b0, h, w, sw)}" fill="#d8501e" opacity="0.85"/><path d="${tongue(b0, h * 0.72, w * 0.66, sw * 0.7)}" fill="#ff9a30"/><path d="${tongue(b0, h * 0.42, w * 0.38, sw * 0.4)}" fill="#fff0b0"/>`; }
      s += `<g filter="${K.blur(1.2)}">${fl}</g>`;
      const c = P(FIRE); if (c) s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(420)}" fill="${rad(c[0], c[1], 420, [[0, '#ff9a40', 0.42], [0.3, '#ff7a30', 0.16], [1, '#ff7a30', 0]])}"/>`;
      // sparks going up into the hood
      for (let k = 0; k < 26; k++) { const t = ((cam.t * (0.3 + r() * 0.5) + r()) % 1), p = P([HX0 + 0.4 + r() * (HX1 - HX0 - 0.8) + Math.sin(t * 6 + k) * 0.08, HY + 0.2 + t * 2.4, HZ0 + 0.3 + r() * 0.7]); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1 + r() * 1.4)}" fill="#ffd890" opacity="${f1(0.9 * (1 - t))}"/>`; }
      return s; } });
    // the hood: four faces narrowing from over the hearth up into the chimney at the ceiling
    { const y0 = 1.85, a = [[HX0 - 0.15, y0, HZ0 - 0.2], [HX1 + 0.15, y0, HZ0 - 0.2], [HX1 - 0.55, RH, RZ - 0.55], [HX0 + 0.55, RH, RZ - 0.55]], sootM = M('#2a2420');
      const hf = face(a, sootM, (() => { const n = [0, 0.37, -0.93]; return n; })(), [courses(421, 0.3), x => { const q = x.proj([[x.umin - 1, 0.4], [x.umax + 1, 0.4], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.004), a2 = x.P(0, 0.4, 0), b2 = x.P(0, x.vmax, 0); return (q && a2 && b2 ? `<path d="${T.P2(q)}" fill="${lin(a2[0], a2[1], b2[0], b2[1], [[0, '#05030a', 0.2], [1, '#05030a', 0.85]])}"/>` : '') + x.line(x.umin - 1, 0.08, x.umax + 1, 0.08, 0.02, x.lw * 3, '#c86a30', 0.7); }]);
      const hl = face([[HX0 - 0.15, y0, RZ], [HX0 - 0.15, y0, HZ0 - 0.2], [HX0 + 0.55, RH, RZ - 0.55], [HX0 + 0.55, RH, RZ]], sootM, [-0.87, 0.5, 0], [courses(422, 0.3)]);
      const hr = face([[HX1 + 0.15, y0, HZ0 - 0.2], [HX1 + 0.15, y0, RZ], [HX1 - 0.55, RH, RZ], [HX1 - 0.55, RH, RZ - 0.55]], sootM, [0.87, 0.5, 0], [courses(423, 0.3)]);
      for (const f of [hl, hr, hf]) items.push({ d: dist([(HX0 + HX1) / 2, 2.6, HZ0]) - 0.2, draw: () => T.drawFace(b, f, false) });
      // the underside of the hood lip glowing from the fire
      items.push({ d: dist([(HX0 + HX1) / 2, y0, HZ0]) - 0.4, draw: () => line3([HX0 - 0.15, y0, HZ0 - 0.2], [HX1 + 0.15, y0, HZ0 - 0.2], 0.05 * pm([(HX0 + HX1) / 2, y0, HZ0]), '#ff8a40', 0.8) }); }
    // the great bellows beside the hearth: two teardrop boards with the pleated leather between, the iron nozzle into the
    // fire, the rocking lever above on its chain; the top board rising and falling with the smith's pull
    { const bz = RZ - 0.85, bx0 = HX1 + 0.05, by = 0.72, open = 0.2 + 0.1 * Math.sin(cam.t * 1.4);
      const drop = (y) => Array.from({ length: 16 }, (_, k) => { const a = k / 15 * Math.PI * 2, rx = 0.75, rz = 0.5; const x = Math.cos(a), z = Math.sin(a); return [bx0 + 0.15 + rx * (x + 1) * (1 - 0.35 * Math.max(0, -x)), y, bz + rz * z * (0.5 + 0.5 * (x + 1) / 2)]; });
      items.push({ d: dist([bx0 + 0.6, by, bz]) - 0.1, draw: () => { const lo = drop(by).map(P), hi = drop(by + open).map(P); if (lo.some(p => !p) || hi.some(p => !p)) return ''; const pw = pm([bx0 + 0.6, by, bz]);
        const poly = q => 'M' + q.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
        let o = `<path d="${poly(lo)}" fill="#3a2818" stroke="${INK}" stroke-width="2"/>`;
        const sideL = [...lo.slice(4, 13), ...hi.slice(4, 13).reverse()]; o += `<path d="${poly(sideL)}" fill="#4a2c1c" stroke="${INK}" stroke-width="1.6"/>`;
        for (let k = 1; k < 4; k++) { const mid = lo.slice(4, 13).map((p, j) => [p[0] + (hi[4 + j][0] - p[0]) * k / 4, p[1] + (hi[4 + j][1] - p[1]) * k / 4 + (k % 2 ? 2 : -2)]); o += `<path d="M${mid.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}" fill="none" stroke="#1a0e08" stroke-width="1.4" opacity="0.8"/>`; }
        o += `<path d="${poly(hi)}" fill="${mix('#6a4a2e', '#ffb060', 0.12)}" stroke="${INK}" stroke-width="2"/><path d="${poly(hi)}" fill="url(#mottle)" opacity="0.5"/>`;
        o += line3([bx0 + 0.15, by + open / 2, bz], [HX1 - 0.1, by + 0.02, bz - 0.05], 0.06 * pw, '#2e2e36');
        o += line3([bx0 + 1.5, by + open, bz], [bx0 + 2.0, by + 1.1, bz], 0.05 * pw, '#4a3420') + line3([bx0 + 2.0, by + 1.1, bz], [bx0 + 2.0, RH - 0.3, bz], 0.012 * pw, '#3a3a42');
        return o; } });
      unit(b, [box(bx0 + 0.55, bx0 + 0.65, 0, by - 0.02, bz - 0.05, bz + 0.05, wood, {}), box(bx0 + 1.25, bx0 + 1.35, 0, by - 0.02, bz - 0.05, bz + 0.05, wood, {})], [], { bias: 0.2 }); }
    // coal heap and charcoal sacks by the hearth
    items.push({ d: dist([-2.9, 0.2, RZ - 1.8]), draw: () => { let s = ''; const r = rng(77); const base = P([-2.95, 0, RZ - 1.8]), pmh = pm([-2.95, 0, RZ - 1.8]); if (!base) return '';
      const pts = Array.from({ length: 14 }, (_, k) => { const a = Math.PI + k / 13 * Math.PI; return [base[0] + Math.cos(a) * 0.55 * pmh * (0.85 + r() * 0.25), base[1] + Math.sin(a) * 0.42 * pmh * (0.8 + r() * 0.3)]; });
      s += `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')} Z" fill="#141214" stroke="${INK}" stroke-width="1.4"/>`;
      for (let k = 0; k < 40; k++) { const a = Math.PI + r() * Math.PI, d = r(); s += `<ellipse cx="${f1(base[0] + Math.cos(a) * 0.45 * pmh * d)}" cy="${f1(base[1] + Math.sin(a) * 0.34 * pmh * d)}" rx="${f1(0.05 * pmh)}" ry="${f1(0.035 * pmh)}" fill="${mix('#18181c', '#4a4a54', r())}" stroke="${INK}" stroke-width="0.6"/>`; }
      return s; } });
    sprite('sack', [-2.95, 0, RZ - 3.1], 5); sprite('sack', [-3.05, 0, RZ - 3.7], 2);

    // ---- the quench trough along the left wall by the hearth, the water dark with a skin of scale
    unit(b, [box(-RX + 0.05, -RX + 0.75, 0, 0.72, RZ - 2.75, RZ - 1.6, M('#4a3c2e'), { top: [x => { const q = x.proj([[x.umin + 0.06, 0.06], [x.umax - 0.06, 0.06], [x.umax - 0.06, x.vmax - 0.06], [x.umin + 0.06, x.vmax - 0.06]], 0.01); return q ? `<path d="${T.P2(q)}" fill="#1a2230"/><path d="${T.P2(q)}" fill="url(#mottle)" opacity="0.6"/>` : ''; }],
      right: [x => x.line(x.umin, 0.2, x.umax, 0.2, 0.01, x.lw * 3, '#2a2a30') + x.line(x.umin, 0.55, x.umax, 0.55, 0.01, x.lw * 3, '#2a2a30')] })], []);
    // ---- tongs, hammers and punches racked on the left wall
    unit(b, [box(-RX, -RX + 0.06, 1.95, 2.08, 5.0, 7.3, wood, {})], [], { bias: 1 });
    items.push({ d: dist([-RX + 0.1, 1.6, 6.1]), draw: () => { let s = ''; const r = rng(91);
      for (let k = 0; k < 10; k++) { const z = 5.15 + k * 0.21, len = 0.45 + r() * 0.35, top = [-RX + 0.1, 1.98, z], bot = [-RX + 0.12, 1.98 - len, z + (r() - 0.5) * 0.05], w = 0.025 * pm(top);
        if (k % 3 === 0) s += line3(top, bot, w, '#2a2a30') + line3([top[0], top[1], top[2] + 0.04], [bot[0], bot[1], bot[2] + 0.06], w, '#2a2a30');   // tongs
        else { s += line3(top, bot, w * 1.2, '#5a3e26'); const hd = P(bot); if (hd) s += `<rect x="${f1(hd[0] - w * 2.5)}" y="${f1(hd[1] - w)}" width="${f1(w * 5)}" height="${f1(w * 2.6)}" fill="#3a3a44" stroke="${INK}" stroke-width="1"/>`; } }   // hammers
      return s; } });

    // ---- the arms on the right wall: swords upright in their rack, spears, round shields hung above
    unit(b, [box(RX - 0.45, RX - 0.05, 0.6, 0.68, 4.6, 6.6, wood, {}), box(RX - 0.45, RX - 0.05, 0, 0.12, 4.6, 6.6, wood, {})], [], { bias: 0.5 });
    items.push({ d: dist([RX - 0.25, 1.0, 5.6]), draw: () => { let s = ''; const r = rng(55);
      for (let k = 0; k < 8; k++) { const z = 4.75 + k * 0.24, x = RX - 0.22, tipY = 0.1, hilt = 1.05 + r() * 0.15, pw = pm([x, 0.6, z]), blade = k % 4 === 3;
        if (blade) { s += line3([x, 0.05, z], [x, 1.9 + r() * 0.3, z], 0.03 * pw, '#5a3e26'); const hd = P([x, 2.0, z]); if (hd) s += `<path d="M${f1(hd[0])} ${f1(hd[1] - 0.18 * pw)} L${f1(hd[0] + 0.05 * pw)} ${f1(hd[1])} L${f1(hd[0] - 0.05 * pw)} ${f1(hd[1])} Z" fill="#8a8a94" stroke="${INK}" stroke-width="1"/>`; continue; }   // a spear
        s += line3([x, tipY, z], [x, hilt, z], 0.05 * pw + 2, INK) + line3([x, tipY, z], [x, hilt, z], 0.05 * pw, mix('#8a8e98', '#c8ccd8', r() * 0.5)) + line3([x, tipY + 0.05, z], [x, hilt - 0.05, z], 0.01 * pw, '#e8ecf4', 0.6);
        s += line3([x, hilt, z - 0.1], [x, hilt, z + 0.1], 0.03 * pw, '#4a4a54') + line3([x, hilt, z], [x, hilt + 0.2, z], 0.035 * pw, '#3a2418');
        const pom = P([x, hilt + 0.22, z]); if (pom) s += `<circle cx="${f1(pom[0])}" cy="${f1(pom[1])}" r="${f1(0.025 * pw)}" fill="#8a7a4a" stroke="${INK}" stroke-width="0.8"/>`; }
      for (const [z, y, col] of [[5.0, 2.55, '#7a2a22'], [5.85, 2.6, '#2e4a6a'], [6.6, 2.5, '#5a5a3a']]) { const pts = Array.from({ length: 20 }, (_, k) => { const a = k / 20 * Math.PI * 2; return P([RX - 0.06, y + Math.sin(a) * 0.36, z + Math.cos(a) * 0.36]); }); if (pts.some(p => !p)) continue;
        const d = 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z', c = P([RX - 0.08, y, z]), pw = pm([RX, y, z]);
        s += `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="2"/><path d="${d}" fill="url(#mottle)" opacity="0.5"/>` + line3([RX - 0.07, y - 0.36, z], [RX - 0.07, y + 0.36, z], 0.02 * pw, '#d8c8a0', 0.7);
        s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.05 * pw)}" ry="${f1(0.09 * pw)}" fill="#6a6a74" stroke="${INK}" stroke-width="1.2"/>`; }
      return s; } });
    // ---- the rune bench under the window: a scarred bench, chisels, and the carved stones, their cuts faintly alight
    unit(b, [box(1.5, 3.3, 0.82, 0.9, RZ - 0.75, RZ - 0.05, wood, { top: [x => { let s = ''; const r = rng(4); for (let k = 0; k < 14; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax; s += x.line(u, v, u + 0.15, v + (r() - 0.5) * 0.1, 0.002, x.lw * 0.5, '#2a1a10', 0.7); } return s; }] }),
      box(1.6, 1.68, 0, 0.82, RZ - 0.7, RZ - 0.62, wood, {}), box(3.12, 3.2, 0, 0.82, RZ - 0.7, RZ - 0.62, wood, {})], [], { bias: 0.3 });
    items.push({ d: dist([2.4, 0.95, RZ - 0.4]) - 0.3, draw: () => { let s = ''; const r = rng(66), glyph = ['M-1 -1 L0 1 L1 -1', 'M0 -1 L0 1 M-1 -0.2 L1 0.4', 'M-1 1 L0 -1 L1 1 M-0.5 0 L0.5 0', 'M-1 -1 L1 1 M1 -1 L-1 1', 'M0 -1 L0 1 L1 0'];
      for (let k = 0; k < 6; k++) { const p3 = [1.7 + k * 0.27 + r() * 0.05, 0.9, RZ - 0.55 + r() * 0.3], p = P(p3), pw = pm(p3); if (!p) continue; const rx = (0.07 + r() * 0.03) * pw, ry = rx * 0.75;
        s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - ry * 0.6)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${mix('#4a4a50', '#6a6a70', r())}" stroke="${INK}" stroke-width="1.2"/>`;
        const g = glyph[k % glyph.length], pulse = 0.55 + 0.35 * Math.sin(cam.t * 1.7 + k * 1.3);
        s += `<circle cx="${f1(p[0])}" cy="${f1(p[1] - ry * 0.6)}" r="${f1(rx * 1.8)}" fill="${rad(p[0], p[1] - ry * 0.6, rx * 1.8, [[0, '#7ad8c8', 0.35 * pulse], [1, '#7ad8c8', 0]])}"/><path d="${g}" transform="translate(${f1(p[0])} ${f1(p[1] - ry * 0.6)}) scale(${f1(rx * 0.5)})" stroke="#a8f0e0" stroke-width="${(0.25).toFixed(2)}" fill="none" opacity="${f1(pulse)}"/>`; }
      for (let k = 0; k < 3; k++) s += line3([3.0 + k * 0.06, 0.91, RZ - 0.6], [3.08 + k * 0.06, 0.91, RZ - 0.3], 0.012 * pm([3, 0.9, RZ - 0.4]), '#8a8a94');
      return s; } });

    // ---- the anvil on its stump in the middle of the floor, a hammer laid across it, a glowing bar at its horn
    // the anvil on its stump, a hammer laid on its face, a bar just out of the fire across its horn
    items.push({ d: dist([-0.15, 0, 4.25]), draw: () => { const p = P([-0.15, 0, 4.25]); return p ? ctx.CR.anvil(p, FL / T.toC([-0.15, 0, 4.25])[2], cam.t, 1, 0, 1) : ''; } });
    // Mother Hild across the anvil, hammer on her shoulder, a bar in her tongs from the fire
    keeper(HILD, [0.95, 0, 4.85]);
    // a cat asleep in the warm by the hearth, a barrel of bar stock in the corner
    sprite('cat', [0.1, 0, RZ - 1.55], 1, -1);
    unit(b, [prismN(-3.1, RZ - 0.45, 0.3, 10, 0, 0.75, M('#4a3a28'), () => [x => x.line(x.umin, 0.15, x.umax, 0.15, 0.01, x.lw * 2.5, '#2a2a30') + x.line(x.umin, 0.6, x.umax, 0.6, 0.01, x.lw * 2.5, '#2a2a30')], M('#1a1410'))], []);
    items.push({ d: dist([-3.1, 1, RZ - 0.45]) - 0.1, draw: () => { let s = ''; for (let k = 0; k < 6; k++) s += line3([-3.2 + k * 0.04, 0.7, RZ - 0.5 + (k % 2) * 0.08], [-3.25 + k * 0.05, 1.55 + (k % 3) * 0.12, RZ - 0.55], 0.02 * pm([-3.1, 1.2, RZ - 0.45]), '#3a3a42'); return s; } });
    return { light: FIRE, after: () => { const c = P([FIRE[0], 0.05, FIRE[2] - 1.8]); return c ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="520" ry="140" fill="${rad(c[0], c[1], 520, [[0, '#ff8a40', 0.18], [1, '#ff8a40', 0]])}" style="mix-blend-mode:screen"/>` : ''; } };
  } });
if (require.main === module) R.main('smithy');
module.exports = R;
