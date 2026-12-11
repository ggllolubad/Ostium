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
    ctx.b.stone = 'rubble';   // the same stone as the building outside (town3d.js)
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
      // each lick a smooth, swaying teardrop with its tip hooked over (the B pass: the old ones were straight-sided
      // wedges in a row and read as an icon), of its own height; three nested layers, red, orange, near-white
      const tongue = (b0, h, w, sw) => { const L = [], Rr = []; for (let i = 0; i <= 8; i++) { const t = i / 8, ww = w * Math.pow(Math.sin(Math.PI * (0.15 + t * 0.85)), 0.7) * Math.pow(1 - t, 0.3), off = sw * t * t; L.push([b0[0] + off - ww, b0[1] - h * t]); Rr.push([b0[0] + off + ww, b0[1] - h * t]); }
        const pts = [...L, ...Rr.reverse().slice(1)]; let d = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; d += ' Q' + f1(pts[i][0]) + ' ' + f1(pts[i][1]) + ' ' + f1(m[0]) + ' ' + f1(m[1]); } return d + ' Z'; };
      let fl = '';
      const NF = 13; for (let k = 0; k < NF; k++) { const u = HX0 + 0.3 + k * (HX1 - HX0 - 0.6) / (NF - 1) + (r() - 0.5) * 0.1, zf = HZ0 + 0.3 + r() * 0.7, b0 = P([u, HY + 0.03, zf]); if (!b0) continue; const pw = pm([u, HY, zf]), mid = 1 - Math.abs(k / (NF - 1) - 0.5) * 1.2;
        const h = (0.16 + 0.32 * mid * (0.6 + 0.4 * Math.sin(cam.t * (3.5 + r() * 3) + k * 1.9)) + r() * 0.12) * pw, w = (0.07 + r() * 0.05) * pw, sw = (Math.sin(cam.t * 2.3 + k) + (r() - 0.5)) * w * 1.2;
        fl += `<path d="${tongue(b0, h, w, sw)}" fill="#c8441a" opacity="0.85"/><path d="${tongue(b0, h * 0.72, w * 0.66, sw * 0.7)}" fill="#ff9a30" opacity="0.95"/><path d="${tongue(b0, h * 0.4, w * 0.4, sw * 0.4)}" fill="#fff0b0"/>`; }
      s += `<g filter="${K.blur(1.2)}">${fl}</g>`;
      const c = P(FIRE); if (c) s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(420)}" fill="${rad(c[0], c[1], 420, [[0, '#ff9a40', 0.42], [0.3, '#ff7a30', 0.16], [1, '#ff7a30', 0]])}"/>`;
      // sparks going up into the hood
      for (let k = 0; k < 26; k++) { const t = ((cam.t * (0.3 + r() * 0.5) + r()) % 1), p = P([HX0 + 0.4 + r() * (HX1 - HX0 - 0.8) + Math.sin(t * 6 + k) * 0.08, HY + 0.2 + t * 2.4, HZ0 + 0.3 + r() * 0.7]); if (p) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1 + r() * 1.4)}" fill="#ffd890" opacity="${f1(0.9 * (1 - t))}"/>`; }
      return s; } });
    // the hood: four faces narrowing from over the hearth up into the chimney at the ceiling
    // (the B pass: it read as a flat green trapezoid) a plastered hood black with soot: an opaque skin dark at the top,
    // warming to the fire's red at the lip, soot runs down it, two iron straps with rivets, a lit rim at its foot
    { const y0 = 1.85, a = [[HX0 - 0.15, y0, HZ0 - 0.2], [HX1 + 0.15, y0, HZ0 - 0.2], [HX1 - 0.55, RH, RZ - 0.55], [HX0 + 0.55, RH, RZ - 0.55]], sootM = M('#1c1614');
      const skin = (sd, lit) => x => { const q = x.proj([[x.umin - 1, -0.01], [x.umax + 1, -0.01], [x.umax + 1, x.vmax + 1], [x.umin - 1, x.vmax + 1]], 0.004), a2 = x.P(0, 0, 0), b2 = x.P(0, x.vmax, 0); if (!q || !a2 || !b2) return '';
        let o = `<path d="${T.P2(q)}" fill="${lin(a2[0], a2[1], b2[0], b2[1], [[0, lit ? '#6a3018' : '#3a2016', 1], [0.12, lit ? '#3e2018' : '#24160f', 1], [0.45, '#17110e', 1], [1, '#070505', 1]])}"/>`;
        const r = rng(sd); for (let k = 0; k < 22; k++) { const u = x.umin + r() * (x.umax - x.umin), v0 = 0.15 + r() * (x.vmax - 0.3), v1 = Math.min(x.vmax, v0 + 0.3 + r() * 0.9); o += x.line(u, v0, u + (r() - 0.5) * 0.04, v1, 0.003, x.lw * (1 + r() * 2.5), r() < 0.7 ? '#050404' : '#3a2a22', 0.25 + r() * 0.35); }
        for (const v of [0.22, x.vmax * 0.62]) { o += x.line(x.umin - 1, v, x.umax + 1, v, 0.008, x.lw * 4, '#0c0a0a', 0.95) + x.line(x.umin - 1, v - 0.025, x.umax + 1, v - 0.025, 0.009, x.lw * 1.2, lit && v < 0.5 ? '#c8602a' : '#4a3a32', 0.7);
          for (let u = Math.ceil((x.umin) / 0.3) * 0.3; u < x.umax; u += 0.3) { const p = x.P(u, v, 0.01); if (p) o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.8, 0.018 * x.pxm))}" fill="${lit && v < 0.5 ? '#b0582a' : '#3a3434'}"/>`; } }
        return o + x.line(x.umin - 1, 0.04, x.umax + 1, 0.04, 0.012, x.lw * 3.5, '#ff8a40', lit ? 0.85 : 0.4); };
      const hf = face(a, sootM, [0, 0.37, -0.93], [skin(421, true)]);
      const hl = face([[HX0 - 0.15, y0, RZ], [HX0 - 0.15, y0, HZ0 - 0.2], [HX0 + 0.55, RH, RZ - 0.55], [HX0 + 0.55, RH, RZ]], sootM, [-0.87, 0.5, 0], [skin(422, false)]);
      const hr = face([[HX1 + 0.15, y0, HZ0 - 0.2], [HX1 + 0.15, y0, RZ], [HX1 - 0.55, RH, RZ], [HX1 - 0.55, RH, RZ - 0.55]], sootM, [0.87, 0.5, 0], [skin(423, false)]);
      for (const f of [hl, hr, hf]) items.push({ d: dist([(HX0 + HX1) / 2, 2.6, HZ0]) - 0.2, draw: () => T.drawFace(b, f, false) });
      // the underside of the hood lip glowing from the fire
      items.push({ d: dist([(HX0 + HX1) / 2, y0, HZ0]) - 0.4, draw: () => line3([HX0 - 0.15, y0, HZ0 - 0.2], [HX1 + 0.15, y0, HZ0 - 0.2], 0.05 * pm([(HX0 + HX1) / 2, y0, HZ0]), '#ff8a40', 0.8) }); }
    // the great bellows beside the hearth (Cole, 2026-12-06: it read as sheets of brown circles): on its trestle at waist
    // height, seen from the side as a bellows is known: the lower board level, the upper board hinged at the nozzle end
    // and lifted at the back, the leather between folded in pleats that fan from the hinge, iron-studded board edges, the
    // iron nozzle into the hearth, and the rocking lever on its post above with a chain down to the upper board and a
    // rope and handle at its other end; the upper board rising and falling with the pull
    { const bz = RZ - 0.85, x0 = HX1 + 0.08, L = 1.45, y0 = 0.86, open = 0.26 + 0.1 * Math.sin(cam.t * 1.4);
      const hw = u => 0.3 * (0.28 + 0.72 * Math.sqrt(Math.min(1, u * 1.15))) * (u > 0.9 ? Math.sqrt(Math.max(0, 1 - ((u - 0.9) / 0.1) ** 2)) * 0.5 + 0.5 : 1);
      const lb = (u, w) => [x0 + u * L, y0, bz + w * hw(u)], ub = (u, w) => [x0 + u * L, y0 + 0.06 + open * u, bz + w * hw(u)];
      const N = 16, us = Array.from({ length: N + 1 }, (_, k) => k / N);
      // the trestle under it
      unit(b, [box(x0 + 0.35, x0 + 0.43, 0, y0 - 0.04, bz - 0.25, bz - 0.17, wood, {}), box(x0 + 0.35, x0 + 0.43, 0, y0 - 0.04, bz + 0.17, bz + 0.25, wood, {}),
        box(x0 + 1.05, x0 + 1.13, 0, y0 - 0.04, bz - 0.25, bz - 0.17, wood, {}), box(x0 + 1.05, x0 + 1.13, 0, y0 - 0.04, bz + 0.17, bz + 0.25, wood, {}),
        box(x0 + 0.3, x0 + 1.18, y0 - 0.1, y0 - 0.04, bz - 0.27, bz + 0.27, wood, {})], [], { bias: 0.15 });
      // the lever's post behind the bellows' far end
      unit(b, [box(x0 + L + 0.18, x0 + L + 0.28, 0, 2.05, bz + 0.2, bz + 0.3, wood, {})], [], { bias: 0.3 });
      items.push({ d: dist([x0 + L / 2, y0, bz]) - 0.12, draw: () => { const pw = pm([x0 + L / 2, y0, bz]), Q = pts => { const q = pts.map(P); return q.some(v => !v) ? null : 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z'; };
        let o = '';
        // the nozzle: an iron cone from the boards' narrow end into the hearth
        { const a = [x0 + 0.02, y0 + 0.04, bz], c = [HX1 - 0.12, y0 - 0.02, bz]; o += line3(a, c, 0.1 * pw + 2, INK) + line3(a, c, 0.1 * pw, '#3a3a42') + line3(c, [HX1 - 0.2, y0 - 0.03, bz], 0.05 * pw + 2, INK) + line3(c, [HX1 - 0.2, y0 - 0.03, bz], 0.05 * pw, '#2a2a30') + line3(a, c, 0.025 * pw, '#8a8e98', 0.6); }
        // the lower board's near edge, a thick plank
        { const d = Q([...us.map(u => lb(u, -1)), ...us.slice().reverse().map(u => [x0 + u * L, y0 - 0.06, bz - hw(u)])]); if (d) o += `<path d="${d}" fill="#4a3220" stroke="${INK}" stroke-width="1.6"/>`; }
        // the leather on the near side: dark, a wedge from the hinge to the open back, folds fanning from the hinge
        { const d = Q([...us.map(u => lb(u, -1)), ...us.slice().reverse().map(u => ub(u, -1))]); if (d) o += `<path d="${d}" fill="#3a2416" stroke="${INK}" stroke-width="1.6"/>`;
          for (let k = 1; k < 7; k++) { const t = k / 7, h0 = [x0 + 0.08 * L, y0 + 0.03, bz - hw(0.08)], e = [x0 + L * 0.98, y0 + (0.06 + open * 0.98) * t, bz - hw(0.98) * 0.98];
            const mid = [x0 + L * 0.6, y0 + (0.06 + open * 0.6) * t + (k % 2 ? 0.025 : -0.015), bz - hw(0.6) - 0.03];
            const a = P(h0), m = P(mid), c = P(e); if (a && m && c) o += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(c[0])} ${f1(c[1])}" stroke="${k % 2 ? '#7a5034' : '#120a06'}" stroke-width="${k % 2 ? 1.3 : 1.8}" fill="none" opacity="${k % 2 ? 0.7 : 0.8}"/>`; }
          // the leather's folds bulging out at the back between the boards
          for (let k = 1; k < 4; k++) { const t = k / 4, p1 = P([x0 + L * 0.98, y0 + (0.06 + open) * t, bz - hw(0.98)]); if (p1) o += `<path d="M${f1(p1[0] - 0.03 * pw)} ${f1(p1[1])} q${f1(0.05 * pw)} ${f1(0.02 * pw)} ${f1(0.03 * pw)} ${f1(0.05 * pw)}" stroke="#120a06" stroke-width="1.4" fill="none"/>`; } }
        // the upper board: its top seen from above, a teardrop of planks, an iron strap across, studs round its rim
        { const top = [...us.map(u => ub(u, -1)), ...us.slice().reverse().map(u => ub(u, 1))], d = Q(top); if (d) {
          const q = top.map(P), ys = q.map(v => v[1]);
          o += `<path d="${d}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#8a6440'], [1, '#5a3c24']])}" stroke="${INK}" stroke-width="2"/><path d="${d}" fill="url(#mottle)" opacity="0.5"/>`;
          for (const w of [-0.5, 0, 0.5]) { const g = us.slice(1).map(u => P(ub(u, w))); if (!g.some(v => !v)) o += `<path d="M${g.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" stroke="#3a2414" stroke-width="1" opacity="0.6" fill="none"/>`; }
          o += line3(ub(0.62, -1), ub(0.62, 1), 0.05 * pw + 2, INK) + line3(ub(0.62, -1), ub(0.62, 1), 0.05 * pw, '#3e3e48');
          for (let k = 1; k < N; k += 2) for (const w of [-0.9, 0.9]) { const sp = P(ub(us[k], w)); if (sp) o += `<circle cx="${f1(sp[0])}" cy="${f1(sp[1])}" r="${f1(Math.max(1, 0.012 * pw))}" fill="#9a9ea8"/>`; }
          // its near edge, the plank's thickness
          const e = Q([...us.map(u => ub(u, -1)), ...us.slice().reverse().map(u => { const p = ub(u, -1); return [p[0], p[1] - 0.05, p[2]]; })]); if (e) o += `<path d="${e}" fill="#4a3220" stroke="${INK}" stroke-width="1.4"/>`;
          // the forge's light along its edge
          const lit = us.map(u => P(ub(u, -1))); if (!lit.some(v => !v)) o += `<path d="M${lit.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" stroke="#ffb060" stroke-width="1.4" opacity="0.45" fill="none"/>`; } }
        // the rocking lever: a beam pivoted on the post, a chain from its near end down to the board's back, a rope and
        // handle hanging from its far end
        { const pv = [x0 + L + 0.23, 2.05, bz + 0.25], ne = [x0 + L * 0.92, 2.0 + open * 0.3, bz + 0.05], fe = [x0 + L + 0.85, 2.1 - open * 0.3, bz + 0.3];
          o += line3(ne, fe, 0.07 * pw + 2, INK) + line3(ne, fe, 0.07 * pw, '#5a3e26') + line3(ne, fe, 0.02 * pw, '#8a6a44', 0.6);
          const pp = P(pv); if (pp) o += `<circle cx="${f1(pp[0])}" cy="${f1(pp[1])}" r="${f1(0.03 * pw)}" fill="#3a3a42" stroke="${INK}" stroke-width="1"/>`;
          const ca = P(ne), cb = P(ub(0.92, 0)); if (ca && cb) { const n = 10; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = ca[0] + (cb[0] - ca[0]) * t, y = ca[1] + (cb[1] - ca[1]) * t; o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(k % 2 ? 0.006 * pw : 0.014 * pw)}" ry="${f1(0.022 * pw)}" fill="none" stroke="#2a2a32" stroke-width="${f1(Math.max(1, 0.006 * pw))}"/>`; } }
          const hb = [fe[0] + 0.02, 1.35, fe[2]]; o += line3(fe, hb, 0.012 * pw, '#8a7a58') + line3([hb[0] - 0.12, hb[1], hb[2]], [hb[0] + 0.12, hb[1], hb[2]], 0.045 * pw + 2, INK) + line3([hb[0] - 0.12, hb[1], hb[2]], [hb[0] + 0.12, hb[1], hb[2]], 0.045 * pw, '#7a5a38'); }
        return o; } }); }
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
      // (Cole, 2026-12-06: the arms read flat and plain) each sword a blade in two bevels with its fuller, tapering to the
      // point, a crossguard with flared quillons, a leather grip bound in cord, a wheel pommel; each shield planked, its
      // painted device, an iron rim studded round, a domed boss catching the forge light, its shadow on the wall
      const poly = q => q.some(v => !v) ? '' : 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
      for (let k = 0; k < 8; k++) { const z = 4.75 + k * 0.24, x = RX - 0.22, tipY = 0.1, hilt = 1.05 + r() * 0.15, pw = pm([x, 0.6, z]), spear = k % 4 === 3;
        if (spear) { s += line3([x, 0.05, z], [x, 1.9 + r() * 0.3, z], 0.035 * pw + 2, INK) + line3([x, 0.05, z], [x, 1.9 + r() * 0.3, z], 0.035 * pw, '#6a4a2e');
          const hd = [[x, 2.0, z - 0.035], [x, 2.06, z - 0.05], [x, 2.32, z], [x, 2.06, z + 0.05], [x, 2.0, z + 0.035]].map(P); s += `<path d="${poly(hd)}" fill="#9a9ea8" stroke="${INK}" stroke-width="1.2"/>` + line3([x, 2.02, z], [x, 2.28, z], 0.008 * pw, '#d8dce4', 0.8); continue; }
        const bw = 0.026 + r() * 0.006, steel = mix('#9aa0ac', '#c8ccd8', r() * 0.4);
        const L = [[x, tipY, z], [x, tipY + 0.1, z - bw], [x, hilt, z - bw * 1.1], [x, hilt, z]].map(P), Rr = [[x, tipY, z], [x, tipY + 0.1, z + bw], [x, hilt, z + bw * 1.1], [x, hilt, z]].map(P);
        s += `<path d="${poly([...L, ...Rr.slice(1, 3).reverse()])}" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
        s += `<path d="${poly(L)}" fill="${mix(steel, '#ffffff', 0.25)}"/><path d="${poly(Rr)}" fill="${mix(steel, '#1a1c22', 0.35)}"/>`;
        s += line3([x, tipY + 0.16, z], [x, hilt - 0.03, z], Math.max(0.8, 0.008 * pw), '#3a3e48', 0.7);
        const cg = [[x, hilt, z - 0.1], [x, hilt + 0.012, z - 0.115], [x, hilt + 0.042, z - 0.11], [x, hilt + 0.035, z], [x, hilt + 0.042, z + 0.11], [x, hilt + 0.012, z + 0.115], [x, hilt, z + 0.1], [x, hilt - 0.01, z]].map(P);
        s += `<path d="${poly(cg)}" fill="#4a4a54" stroke="${INK}" stroke-width="1.3"/>`;
        const gp = [[x, hilt + 0.035, z - 0.016], [x, hilt + 0.2, z - 0.014], [x, hilt + 0.2, z + 0.014], [x, hilt + 0.035, z + 0.016]].map(P);
        s += `<path d="${poly(gp)}" fill="${['#4a2e1a', '#3a2418', '#5a3a22'][k % 3]}" stroke="${INK}" stroke-width="1.1"/>`;
        for (let w2 = 0; w2 < 5; w2++) s += line3([x, hilt + 0.05 + w2 * 0.03, z - 0.016], [x, hilt + 0.065 + w2 * 0.03, z + 0.016], Math.max(0.6, 0.004 * pw), '#1a100a', 0.7);
        const pom = P([x, hilt + 0.23, z]); if (pom) s += `<ellipse cx="${f1(pom[0])}" cy="${f1(pom[1])}" rx="${f1(0.028 * pw)}" ry="${f1(0.032 * pw)}" fill="#6a5a3a" stroke="${INK}" stroke-width="1.1"/><ellipse cx="${f1(pom[0] - 0.008 * pw)}" cy="${f1(pom[1] - 0.01 * pw)}" rx="${f1(0.009 * pw)}" ry="${f1(0.009 * pw)}" fill="#c8b070" opacity="0.8"/>`; }
      const DEV = ['cross', 'chevron', 'quarter'];
      for (const [z, y, col, col2, i2] of [[5.0, 2.55, '#7a2a22', '#d8c8a0', 0], [5.85, 2.6, '#2e4a6a', '#c8a050', 1], [6.6, 2.5, '#5a5a3a', '#7a2a22', 2]]) {
        const C = (rr, a, xx = RX - 0.06) => P([xx, y + Math.sin(a) * rr, z + Math.cos(a) * rr]), ring = (rr, xx) => Array.from({ length: 36 }, (_, k) => C(rr, k / 36 * Math.PI * 2, xx));
        const out = ring(0.36), inn = ring(0.32), sh = ring(0.37, RX - 0.01).map(v => v && [v[0] + 3, v[1] + 5]); if ([...out, ...inn].some(v => !v)) continue;
        const pw = pm([RX, y, z]), c = P([RX - 0.08, y, z]), xs = out.map(v => v[0]), ys = out.map(v => v[1]);
        if (!sh.some(v => !v)) s += `<g filter="${K.blur(3)}"><path d="${poly(sh)}" fill="#05040a" opacity="0.5"/></g>`;
        // the face: the device painted on the planks
        s += `<path d="${poly(out)}" fill="${col}" stroke="${INK}" stroke-width="2"/>`;
        const dev = DEV[i2];
        const D = (dy, dz) => P([RX - 0.065, y + dy, z + dz]);
        if (dev === 'cross') s += `<path d="${poly([D(-0.32, -0.045), D(-0.32, 0.045), D(-0.045, 0.045), D(-0.045, 0.32), D(0.045, 0.32), D(0.045, 0.045), D(0.32, 0.045), D(0.32, -0.045), D(0.045, -0.045), D(0.045, -0.32), D(-0.045, -0.32), D(-0.045, -0.045)].map((v, n) => v))}" fill="${col2}" opacity="0.92"/>`;
        if (dev === 'chevron') s += `<path d="${poly([D(-0.24, -0.22), D(0.1, 0), D(-0.24, 0.22), D(-0.13, 0.27), D(0.22, 0), D(-0.13, -0.27)])}" fill="${col2}" opacity="0.92"/>`;
        if (dev === 'quarter') { for (const q0 of [0, Math.PI]) { const seg = [c, ...Array.from({ length: 10 }, (_, k) => C(0.32, q0 + k / 9 * Math.PI / 2))]; s += `<path d="${poly(seg)}" fill="${col2}" opacity="0.9"/>`; } }
        for (let k = 0; k < 7; k++) { const zz = z - 0.3 + k * 0.1; s += line3([RX - 0.061, y - Math.sqrt(Math.max(0, 0.32 * 0.32 - (zz - z) ** 2)), zz], [RX - 0.061, y + Math.sqrt(Math.max(0, 0.32 * 0.32 - (zz - z) ** 2)), zz], 0.9, '#14100c', 0.35); }
        s += `<path d="${poly(out)}" fill="url(#mottle)" opacity="0.45"/><path d="${poly(out)}" fill="${rad(c[0] - 0.12 * pw, c[1] - 0.15 * pw, 0.5 * pw, [[0, '#ffe0b0', 0.22], [0.6, '#ffe0b0', 0], [1, '#05040a', 0.35]])}"/>`;
        // the iron rim and its studs
        s += `<path d="${poly(out)} ${poly(inn.slice().reverse())}" fill="#4a4a54" fill-rule="evenodd" stroke="${INK}" stroke-width="1.2"/>`;
        for (let k = 0; k < 12; k++) { const st = C(0.34, k / 12 * Math.PI * 2); if (st) s += `<circle cx="${f1(st[0])}" cy="${f1(st[1])}" r="${f1(Math.max(1, 0.012 * pw))}" fill="#9a9ea8" stroke="${INK}" stroke-width="0.6"/>`; }
        // the boss: a dome, lit on its upper side
        s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.07 * pw)}" ry="${f1(0.11 * pw)}" fill="${rad(c[0] - 0.02 * pw, c[1] - 0.04 * pw, 0.1 * pw, [[0, '#d8dce4'], [0.5, '#6a6e78'], [1, '#2a2c34']])}" stroke="${INK}" stroke-width="1.4"/>`; }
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

    // ======== the busy of a working forge ========
    const ptn = id => { if (!K.S.DEFS.some(d => d.includes(`id="${id}"`))) K.S.DEFS.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="7" height="6"><path d="M0,3 a3.5,3 0 0 1 7,0" fill="none" stroke="#14100c" stroke-width="1.1"/><path d="M-3.5,6 a3.5,3 0 0 1 7,0 M3.5,6 a3.5,3 0 0 1 7,0" fill="none" stroke="#14100c" stroke-width="1.1"/><circle cx="3.5" cy="1.4" r="0.8" fill="#fff" opacity="0.45"/></pattern>`); return `url(#${id})`; };
    const poly3 = (pts, fill, extra = '') => { const q = pts.map(P); return q.some(v => !v) ? '' : `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="${fill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"${extra}/>`; };
    const shoe = (p3, sz, col = '#4a4a54', ang = 0) => { const p = P(p3); if (!p) return ''; const r2 = sz * pm(p3); return `<path d="M${f1(p[0] - r2)} ${f1(p[1] + r2 * 0.7)} A${f1(r2)} ${f1(r2 * 1.1)} 0 1 1 ${f1(p[0] + r2)} ${f1(p[1] + r2 * 0.7)}" transform="rotate(${ang} ${f1(p[0])} ${f1(p[1])})" fill="none" stroke="${INK}" stroke-width="${f1(r2 * 0.5 + 1.6)}"/><path d="M${f1(p[0] - r2)} ${f1(p[1] + r2 * 0.7)} A${f1(r2)} ${f1(r2 * 1.1)} 0 1 1 ${f1(p[0] + r2)} ${f1(p[1] + r2 * 0.7)}" transform="rotate(${ang} ${f1(p[0])} ${f1(p[1])})" fill="none" stroke="${col}" stroke-width="${f1(r2 * 0.5)}"/>`; };
    const chain = (a3, b3, w) => { const A = P(a3), B = P(b3); if (!A || !B) return ''; const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(3, Math.round(L / (w * 3))); let o = '';
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * L * 0.04; o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(k % 2 ? w * 0.35 : w * 0.9)}" ry="${f1(w * 1.6)}" fill="none" stroke="#2a2a32" stroke-width="${f1(Math.max(1, w * 0.5))}"/>`; } return o; };
    // over the rune bench (Cole, 2026-12-06: rows of little iron C's read as nothing): a peg rail of the smith's finished
    // work hung for collection: horseshoes (heels, nail holes), strap hinges, a sickle, a door latch, a ring of keys
    unit(b, [box(1.4, 3.4, 2.38, 2.48, RZ - 0.06, RZ - 0.01, wood, {})], [], { bias: 0.2 });
    items.push({ d: dist([2.4, 1.9, RZ]) - 0.05, draw: () => { let o = ''; const pw = pm([2.4, 2.2, RZ]);
      const peg = (x) => { const p = P([x, 2.43, RZ - 0.07]); return p ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.018 * pw)}" fill="#3a2418" stroke="${INK}" stroke-width="1"/>` : ''; };
      const hs = (x, col) => { const p = P([x, 2.27, RZ - 0.05]); if (!p) return ''; const r2 = 0.075 * pw, t = 0.028 * pw;
        let s2 = `<path d="M${f1(p[0] - r2)} ${f1(p[1] - r2 * 0.95)} L${f1(p[0] - r2)} ${f1(p[1] + r2 * 0.1)} A${f1(r2)} ${f1(r2)} 0 0 0 ${f1(p[0] + r2)} ${f1(p[1] + r2 * 0.1)} L${f1(p[0] + r2)} ${f1(p[1] - r2 * 0.95)} L${f1(p[0] + r2 - t)} ${f1(p[1] - r2 * 0.95)} L${f1(p[0] + r2 - t)} ${f1(p[1] + r2 * 0.1)} A${f1(r2 - t)} ${f1(r2 - t)} 0 0 1 ${f1(p[0] - r2 + t)} ${f1(p[1] + r2 * 0.1)} L${f1(p[0] - r2 + t)} ${f1(p[1] - r2 * 0.95)} Z" fill="${col}" stroke="${INK}" stroke-width="1.2"/>`;
        for (const a of [0.5, 1.1, 2.0, 2.6]) s2 += `<circle cx="${f1(p[0] + Math.cos(a) * (r2 - t / 2))}" cy="${f1(p[1] + r2 * 0.1 + Math.sin(a) * (r2 - t / 2))}" r="${f1(Math.max(0.6, t * 0.18))}" fill="#14100c"/>`;
        return s2 + `<path d="M${f1(p[0] - r2 + t / 2)} ${f1(p[1] - r2 * 0.95)} L${f1(p[0] - r2 * 0.2)} ${f1(p[1] - r2 * 2.0)}" stroke="#2a2a30" stroke-width="1.2"/>`; };
      const hinge = (x) => { const a = P([x, 2.4, RZ - 0.05]), c = P([x, 1.98, RZ - 0.05]); if (!a || !c) return ''; const w2 = 0.028 * pw;
        let s2 = `<path d="M${f1(a[0] - w2 * 0.8)} ${f1(a[1])} L${f1(a[0] + w2 * 0.8)} ${f1(a[1])} L${f1(c[0] + w2 * 0.4)} ${f1(c[1] - w2)} Q${f1(c[0])} ${f1(c[1] + w2 * 1.6)} ${f1(c[0] - w2 * 0.4)} ${f1(c[1] - w2)} Z" fill="#3e3e48" stroke="${INK}" stroke-width="1.1"/>`;
        for (let k = 0; k < 3; k++) s2 += `<circle cx="${f1(a[0] + (c[0] - a[0]) * (0.25 + k * 0.25))}" cy="${f1(a[1] + (c[1] - a[1]) * (0.25 + k * 0.25))}" r="${f1(Math.max(0.6, w2 * 0.2))}" fill="#14100c"/>`;
        return s2 + `<circle cx="${f1(a[0])}" cy="${f1(a[1] - w2 * 0.6)}" r="${f1(w2 * 0.7)}" fill="none" stroke="#2a2a30" stroke-width="${f1(w2 * 0.4)}"/>`; };
      const sickle = (x) => { const p = P([x, 2.1, RZ - 0.05]); if (!p) return ''; const r2 = 0.16 * pw;
        return `<path d="M${f1(p[0] - r2 * 0.1)} ${f1(p[1] + r2 * 0.2)} A${f1(r2)} ${f1(r2)} 0 1 1 ${f1(p[0] + r2 * 0.9)} ${f1(p[1] - r2 * 0.7)} A${f1(r2 * 0.8)} ${f1(r2 * 0.75)} 0 1 0 ${f1(p[0] + r2 * 0.1)} ${f1(p[1] + r2 * 0.25)} Z" fill="#8a8e98" stroke="${INK}" stroke-width="1.2"/>` + line3([x, 2.1, RZ - 0.05], [x + 0.02, 1.88, RZ - 0.05], 0.035 * pw, '#6a4a2e'); };
      const keys = (x) => { const p = P([x, 2.25, RZ - 0.05]); if (!p) return ''; const r2 = 0.045 * pw; let s2 = `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r2)}" fill="none" stroke="#4a4a54" stroke-width="${f1(r2 * 0.25)}"/>`;
        for (let k = 0; k < 4; k++) { const a = Math.PI / 2 + (k - 1.5) * 0.35, k0 = [p[0] + Math.cos(a) * r2, p[1] + Math.sin(a) * r2], k1 = [k0[0] + Math.cos(a) * r2 * 2.2, k0[1] + Math.sin(a) * r2 * 2.2]; s2 += `<path d="M${f1(k0[0])} ${f1(k0[1])} L${f1(k1[0])} ${f1(k1[1])}" stroke="#5a5a64" stroke-width="${f1(r2 * 0.3)}"/><rect x="${f1(k1[0] - r2 * 0.2)}" y="${f1(k1[1] - r2 * 0.1)}" width="${f1(r2 * 0.45)}" height="${f1(r2 * 0.35)}" fill="#5a5a64"/>`; }
        return s2; };
      const latch = (x) => { const p = P([x, 2.2, RZ - 0.05]); if (!p) return ''; const w2 = 0.2 * pw; return `<path d="M${f1(p[0] - w2 * 0.5)} ${f1(p[1])} L${f1(p[0] + w2 * 0.5)} ${f1(p[1])}" stroke="${INK}" stroke-width="${f1(w2 * 0.12 + 2)}" stroke-linecap="round"/><path d="M${f1(p[0] - w2 * 0.5)} ${f1(p[1])} L${f1(p[0] + w2 * 0.5)} ${f1(p[1])}" stroke="#4a4a54" stroke-width="${f1(w2 * 0.12)}" stroke-linecap="round"/><path d="M${f1(p[0] + w2 * 0.45)} ${f1(p[1])} q${f1(w2 * 0.1)} ${f1(w2 * 0.2)} ${f1(-w2 * 0.05)} ${f1(w2 * 0.3)}" stroke="#4a4a54" stroke-width="${f1(w2 * 0.1)}" fill="none"/>`; };
      const items2 = [[1.55, 'hs'], [1.75, 'hs'], [1.97, 'hinge'], [2.2, 'sickle'], [2.5, 'hs'], [2.7, 'keys'], [2.92, 'latch'], [3.2, 'hinge']];
      for (const [x, kind] of items2) { o += peg(kind === 'hs' ? x - 0.015 : x);
        o += kind === 'hs' ? hs(x, x === 2.5 ? '#8a8e98' : '#4a4a54') : kind === 'hinge' ? hinge(x) : kind === 'sickle' ? sickle(x) : kind === 'keys' ? keys(x) : latch(x); }
      return o; } });
    // a tool board on the back wall left of the hood: punches, files, a rasp, a set of swages, each on its pegs
    unit(b, [box(-3.45, -2.5, 1.35, 2.55, RZ - 0.04, RZ, M('#4a3422'), { front: [x => { let o = ''; const r = rng(7);
      for (let k = 0; k < 7; k++) { const u = x.umin + 0.12 + k * 0.12, top = x.vmax - 0.1, len = 0.3 + r() * 0.4; o += x.line(u, top, u, top - len, 0.02, Math.max(1, 0.025 * x.pxm), k % 3 ? '#3a3a44' : '#5a3e26') + x.line(u - 0.03, top + 0.02, u + 0.03, top + 0.02, 0.025, x.lw * 2, '#2a2a30'); }
      for (let k = 0; k < 4; k++) { const u = x.umin + 0.15 + k * 0.2, v = 0.35; o += x.line(u, v, u + 0.1, v, 0.02, Math.max(1.5, 0.06 * x.pxm), '#34343c'); }
      return o; }] })], [], { bias: 0.5 });
    // chains, hooks and a cluster of hanging tongs from the tie-beams
    items.push({ d: dist([0.8, 2.8, 4.2]) - 0.1, draw: () => { let o = ''; const w = 0.012 * pm([0.8, 2.8, 4.2]);
      o += chain([1.2, RH - 0.3, 4.2], [1.25, 2.3, 4.2], w) + chain([-0.9, RH - 0.3, 6.2], [-0.85, 2.6, 6.2], w * 0.8) + chain([2.4, RH - 0.3, 6.2], [2.4, 2.2, 6.2], w * 0.8);
      const hk = P([1.25, 2.27, 4.2]); if (hk) o += `<path d="M${f1(hk[0])} ${f1(hk[1])} q${f1(w * 2)} ${f1(w * 3)} 0 ${f1(w * 5)} q${f1(-w * 2)} 0 ${f1(-w * 2)} ${f1(-w * 2)}" fill="none" stroke="#2a2a32" stroke-width="${f1(w * 0.9)}"/>`;
      // (Cole, 2026-12-06: these read as little iron C's) a bunch of tongs hung by their reins from each chain's hook:
      // long handles fanning down, the jaws at the bottom
      for (const [x, z] of [[2.4, 6.2], [-0.85, 6.2]]) for (let k = 0; k < 3; k++) { const dx = (k - 1) * 0.07, top = [x, 2.2, z], j0 = [x + dx - 0.03, 1.62, z], j1 = [x + dx + 0.03, 1.62, z], piv = [x + dx, 1.72, z];
        o += line3(top, piv, 0.012 * pm(top) + 1.5, INK) + line3(top, piv, 0.012 * pm(top), '#3e3e48') + line3([x + 0.01, 2.2, z], piv, 0.012 * pm(top), '#34343c');
        o += line3(piv, j0, 0.016 * pm(piv) + 1.5, INK) + line3(piv, j0, 0.016 * pm(piv), '#3e3e48') + line3(piv, j1, 0.016 * pm(piv) + 1.5, INK) + line3(piv, j1, 0.016 * pm(piv), '#3e3e48');
        const pv = P(piv); if (pv) o += `<circle cx="${f1(pv[0])}" cy="${f1(pv[1])}" r="${f1(Math.max(1, 0.012 * pm(piv)))}" fill="#6a6a74"/>`; }
      return o; } });
    // a grindstone in the front left: a thick sandstone wheel on an iron axle running across the room, so we see its
    // face foreshortened and its rim as a band; two bearing posts, a trestle of four legs, the water trough it dips in,
    // the crank on our side with its worn handle, a soft shadow under it on the flags
    { const gx = -1.75, gz = 4.75, R0 = 0.36, th = 0.15, cy = 1.04, near = Math.sign(camW[0] - gx) || 1;
      const leg = (x0, z0) => box(x0 - 0.04, x0 + 0.04, 0, 0.5, z0 - 0.04, z0 + 0.04, wood, {});
      unit(b, [leg(gx - 0.3, gz - 0.42), leg(gx + 0.3, gz - 0.42), leg(gx - 0.3, gz + 0.42), leg(gx + 0.3, gz + 0.42),
        box(gx - 0.34, gx + 0.34, 0.5, 0.58, gz - 0.48, gz + 0.48, wood, { top: [x => x.line(x.umin, 0.2, x.umax, 0.22, 0.003, x.lw * 0.6, '#1a120a', 0.6)] }),
        box(gx - 0.12, gx + 0.12, 0.58, 0.8, gz - 0.44, gz + 0.44, M('#3e2a1a'), { top: [x => { const q = x.proj([[x.umin + 0.03, 0.03], [x.umax - 0.03, 0.03], [x.umax - 0.03, x.vmax - 0.03], [x.umin + 0.03, x.vmax - 0.03]], 0.01); return q ? `<path d="${T.P2(q)}" fill="#1a2430"/><path d="${T.P2(q)}" fill="url(#mottle)" opacity="0.5"/>` : ''; }] })], [], { bias: 0.4 });
      // the bearing posts either side of the wheel, the far one first
      // (Cole, 2026-12-06: the wheel didn't read as resting in its holder; it also ran through the trestle) the wheel stands
      // over the trough with its foot in the water (axle 1.04 m); stout bearing posts up to the axle, each capped
      // with a bearing block the axle lies in; the trough's near wall drawn over the wheel's foot, so it dips into the water
      const post = xp => [box(xp - 0.05, xp + 0.05, 0.58, cy + 0.05, gz - 0.06, gz + 0.06, wood, {}), box(xp - 0.065, xp + 0.065, cy - 0.06, cy + 0.08, gz - 0.09, gz + 0.09, M('#3e2a1a'), { top: [x => x.line(x.umin, 0.07, x.umax, 0.07, 0.003, x.lw, '#14100c', 0.7)] })];
      unit(b, post(gx - near * (th / 2 + 0.1)), [], { c: [gx - near * 0.3, cy, gz], bias: 0.3 });
      items.push({ d: dist([gx, 0.01, gz]) + 0.6, draw: () => { const c = P([gx, 0.005, gz]), pw = pm([gx, 0, gz]); return c ? `<g filter="${K.blur(4)}"><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.5 * pw)}" ry="${f1(0.16 * pw)}" fill="#05040a" opacity="0.55"/></g>` : ''; } });
      items.push({ d: dist([gx, cy, gz]) - 0.05, draw: () => {
        const ring = (xx, r) => Array.from({ length: 40 }, (_, k) => { const a = k / 40 * Math.PI * 2; return P([xx, cy + Math.sin(a) * r, gz + Math.cos(a) * r]); });
        const nf = ring(gx + near * th / 2, R0), ff = ring(gx - near * th / 2, R0); if (nf.some(v => !v) || ff.some(v => !v)) return '';
        const pw = pm([gx, cy, gz]), poly = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
        // the rim: the band between the two faces (their hull), shaded down and away from the fire, stones in it
        const pts = [...nf, ...ff].slice().sort((p1, p2) => p1[0] - p2[0] || p1[1] - p2[1]), cr = (o, a2, b2) => (a2[0] - o[0]) * (b2[1] - o[1]) - (a2[1] - o[1]) * (b2[0] - o[0]), lo = [], up = [];
        for (const q of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
        for (const q of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
        const hull = lo.slice(0, -1).concat(up.slice(0, -1)), ys = hull.map(v => v[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
        let o = `<path d="${poly(hull)}" fill="${lin(0, y0, 0, y1, [[0, '#a89a82'], [0.5, '#6a5e4e'], [1, '#2a241c']])}" stroke="${INK}" stroke-width="2"/><path d="${poly(hull)}" fill="url(#mottle)" opacity="0.6"/>`;
        for (let k = 0; k < 40; k += 3) o += `<path d="M${f1(nf[k][0])} ${f1(nf[k][1])} L${f1(ff[k][0])} ${f1(ff[k][1])}" stroke="#2a241c" stroke-width="1" opacity="0.45"/>`;   // the grit's grain across the rim
        // the near face: worn hollow toward the middle, concentric wear, a chip out of its edge, the wet line where it dips
        const cx0 = nf.reduce((a2, v) => a2 + v[0], 0) / 40, cy0 = nf.reduce((a2, v) => a2 + v[1], 0) / 40;
        o += `<path d="${poly(nf)}" fill="${rad(cx0 - 0.1 * pw, cy0 - 0.15 * pw, R0 * pw * 1.3, [[0, '#b8ac94'], [0.6, '#8a7e68'], [1, '#5a5040']])}" stroke="${INK}" stroke-width="2.2"/><path d="${poly(nf)}" fill="url(#mottle)" opacity="0.55"/>`;
        for (const k of [0.82, 0.62, 0.42]) o += `<path d="${poly(ring(gx + near * th / 2 + near * 0.002, R0 * k).map(v => v))}" fill="none" stroke="#3a3226" stroke-width="1.1" opacity="0.5"/>`;
        { const wl = ring(gx + near * th / 2 + near * 0.003, R0).slice(26, 34); o += `<path d="M${wl.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" fill="none" stroke="#2a3440" stroke-width="${f1(0.04 * pw)}" opacity="0.6"/>`; }
        { const ch = [P([gx + near * th / 2, cy + R0 * 0.93, gz - R0 * 0.28]), P([gx + near * th / 2, cy + R0 * 0.72, gz - R0 * 0.38]), P([gx + near * th / 2, cy + R0 * 0.82, gz - R0 * 0.52])]; if (!ch.some(v => !v)) o += `<path d="${poly(ch)}" fill="#3a3226" stroke="${INK}" stroke-width="1"/>`; }
        o += `<path d="${poly(nf.slice(4, 14))}" fill="none" stroke="#e8dcc0" stroke-width="1.6" opacity="0.4"/>`;   // the fire's light along its upper edge
        // the axle through it, its square boss, the crank on our side, the worn wooden handle
        const ax0 = [gx - near * 0.32, cy, gz], ax1 = [gx + near * 0.34, cy, gz], ck = [gx + near * 0.34, cy - 0.26, gz + 0.04], hd = [gx + near * 0.5, cy - 0.26, gz + 0.04];
        o += line3(ax0, ax1, 0.04 * pw + 2, INK) + line3(ax0, ax1, 0.04 * pw, '#3a3a44');
        { const bs = [[0.07, 0.07], [0.07, -0.07], [-0.07, -0.07], [-0.07, 0.07]].map(([dy, dz]) => P([gx + near * (th / 2 + 0.01), cy + dy, gz + dz])); if (!bs.some(v => !v)) o += `<path d="${poly(bs)}" fill="#2e2e36" stroke="${INK}" stroke-width="1.4"/>`; }
        o += line3(ax1, ck, 0.03 * pw + 2, INK) + line3(ax1, ck, 0.03 * pw, '#3a3a44') + line3(ck, hd, 0.05 * pw + 2, INK) + line3(ck, hd, 0.05 * pw, '#7a5a38') + line3(ck, hd, 0.015 * pw, '#b89868', 0.7);
        return o; } });
      // the near bearing post over the wheel's edge, then sparks thrown off it where a blade was last ground
      unit(b, post(gx + near * (th / 2 + 0.1)), [], { c: [gx + near * 0.3, cy, gz], bias: -0.3 });
      // the trough's near wall and rim, in front of the wheel's lower edge: the stone runs in the water
      items.push({ d: dist([gx, cy, gz]) - 0.1, draw: () => { const xn = gx + near * 0.12, q = [[xn, 0.58, gz - 0.44], [xn, 0.58, gz + 0.44], [xn, 0.8, gz + 0.44], [xn, 0.8, gz - 0.44]].map(P); if (q.some(v => !v)) return '';
        const ys = q.map(v => v[1]), d2 = 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z', wl = [[xn - near * 0.01, 0.76, gz - 0.42], [xn - near * 0.01, 0.76, gz + 0.42]].map(P);
        return `<path d="${d2}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#5a4028'], [1, '#2a1c10']])}" stroke="${INK}" stroke-width="1.6"/><path d="${d2}" fill="url(#mottle)" opacity="0.5"/>` + line3([xn, 0.8, gz - 0.44], [xn, 0.8, gz + 0.44], 0.03 * pm([xn, 0.8, gz]), '#7a5a38') + (wl.some(v => !v) ? '' : `<path d="M${f1(wl[0][0])} ${f1(wl[0][1])} L${f1(wl[1][0])} ${f1(wl[1][1])}" stroke="#4a6a7a" stroke-width="1.2" opacity="0.6"/>`); } });
    }
    // an armour stand by the arms wall: a mail shirt on its cross, a helm with its nasal on top, a coif hanging
    { const ax = 2.75, az = 5.85;
      // (Cole, 2026-12-06: the armour didn't rest on its stand) the cross-arm sits inside the shoulders, shorter than them,
      // so the shirt hangs from it; the post runs up through the neck to a rounded head-block the helm sits down on
      unit(b, [box(ax - 0.035, ax + 0.035, 0, 1.6, az - 0.035, az + 0.035, wood, {}), box(ax - 0.3, ax + 0.3, 0, 0.06, az - 0.3, az + 0.3, wood, {}), box(ax - 0.06, ax + 0.06, 0.06, 0.16, az - 0.25, az + 0.25, wood, {}), box(ax - 0.34, ax + 0.34, 1.41, 1.47, az - 0.035, az + 0.035, wood, {})], [], { bias: 0.1 });
      items.push({ d: dist([ax, 1.2, az]) - 0.2, draw: () => { const zf = az - 0.06, sh = [[ax - 0.1, 1.5, zf], [ax - 0.05, 1.47, zf], [ax + 0.05, 1.47, zf], [ax + 0.1, 1.5, zf], [ax + 0.3, 1.475, zf], [ax + 0.42, 1.36, zf], [ax + 0.45, 1.2, zf], [ax + 0.33, 1.16, zf], [ax + 0.29, 0.95, zf], [ax + 0.31, 0.72, zf], [ax + 0.18, 0.68, zf], [ax + 0.05, 0.72, zf], [ax - 0.08, 0.67, zf], [ax - 0.22, 0.71, zf], [ax - 0.31, 0.69, zf], [ax - 0.29, 0.95, zf], [ax - 0.33, 1.16, zf], [ax - 0.45, 1.2, zf], [ax - 0.42, 1.36, zf], [ax - 0.3, 1.475, zf]];
        const sq = sh.map(P); if (sq.some(v => !v)) return ''; const ys = sq.map(v => v[1]), xs = sq.map(v => v[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs), d = 'M' + sq.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
        let o = `<path d="${d}" fill="${lin(x0, y0, x1, y1, [[0, '#7a808c'], [0.55, '#4a4e58'], [1, '#2a2c34']])}"/><path d="${d}" fill="${ptn('smail')}" opacity="0.85"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
        for (const t of [0.35, 0.6, 0.8]) o += `<path d="M${f1(x0 + (x1 - x0) * 0.22)} ${f1(y0 + (y1 - y0) * t)} Q${f1((x0 + x1) / 2)} ${f1(y0 + (y1 - y0) * t + 6)} ${f1(x0 + (x1 - x0) * 0.78)} ${f1(y0 + (y1 - y0) * t)}" fill="none" stroke="#14100c" stroke-width="1.6" opacity="0.5"/>`;
        o += line3([ax - 0.3, 0.74, az - 0.07], [ax + 0.3, 0.74, az - 0.07], 0.02 * pm([ax, 1, az]), '#8a8a94', 0.8);
        // (Cole, 2026-12-06: the armour read flat) the shirt's weight: shadow down its sides and under the arms, a belt
        // with its buckle at the waist, sleeve folds, the hem's links catching the light, the cross-arm's ends through it
        { const pwm = pm([ax, 1.1, az]);
          o += `<path d="${d}" fill="${lin(x0, 0, x1, 0, [[0, '#05040a', 0.45], [0.25, '#05040a', 0], [0.7, '#05040a', 0], [1, '#05040a', 0.5]])}"/>`;
          for (const sx of [-1, 1]) { o += line3([ax + sx * 0.3, 1.25, az - 0.07], [ax + sx * 0.4, 1.2, az - 0.07], 0.012 * pwm, '#14100c', 0.6) + line3([ax + sx * 0.33, 1.4, az - 0.07], [ax + sx * 0.44, 1.3, az - 0.07], 0.01 * pwm, '#14100c', 0.5); }
          o += line3([ax - 0.3, 0.98, az - 0.075], [ax + 0.3, 0.98, az - 0.075], 0.045 * pwm + 2, INK) + line3([ax - 0.3, 0.98, az - 0.075], [ax + 0.3, 0.98, az - 0.075], 0.045 * pwm, '#4a2e1a');
          const bk = P([ax + 0.04, 0.98, az - 0.08]); if (bk) o += `<rect x="${f1(bk[0] - 0.03 * pwm)}" y="${f1(bk[1] - 0.03 * pwm)}" width="${f1(0.06 * pwm)}" height="${f1(0.06 * pwm)}" fill="none" stroke="#c8a050" stroke-width="${f1(0.012 * pwm)}"/>`;
          for (let k = 0; k < 9; k++) { const hp = P([ax - 0.28 + k * 0.07, 0.69 + (k % 2) * 0.015, az - 0.07]); if (hp) o += `<circle cx="${f1(hp[0])}" cy="${f1(hp[1])}" r="${f1(0.012 * pwm)}" fill="none" stroke="#c8ccd8" stroke-width="0.8" opacity="0.6"/>`; } }
        const hb0 = P([ax, 1.53, az - 0.03]), hb1 = P([ax, 1.74, az - 0.03]), hbw = 0.07 * pm([ax, 1.64, az]); if (hb0 && hb1) o += `<rect x="${f1(hb0[0] - hbw)}" y="${f1(hb1[1])}" width="${f1(hbw * 2)}" height="${f1(hb0[1] - hb1[1])}" rx="${f1(hbw * 0.9)}" fill="#4a3422" stroke="${INK}" stroke-width="1.4"/>`;
        const h = P([ax, 1.79, az - 0.04]), hw = 0.15 * pm([ax, 1.79, az]); if (h) o += `<path d="M${f1(h[0] - hw)} ${f1(h[1] + hw * 0.5)} Q${f1(h[0] - hw)} ${f1(h[1] - hw * 1.2)} ${f1(h[0])} ${f1(h[1] - hw * 1.25)} Q${f1(h[0] + hw)} ${f1(h[1] - hw * 1.2)} ${f1(h[0] + hw)} ${f1(h[1] + hw * 0.5)} Z" fill="#6a6e78" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(h[0] - hw * 0.9)} ${f1(h[1] - hw * 0.4)} Q${f1(h[0])} ${f1(h[1] - hw * 1.4)} ${f1(h[0] + hw * 0.9)} ${f1(h[1] - hw * 0.4)}" fill="none" stroke="#c8ccd8" stroke-width="1.4" opacity="0.6"/><rect x="${f1(h[0] - hw * 0.1)}" y="${f1(h[1] - hw * 0.1)}" width="${f1(hw * 0.2)}" height="${f1(hw * 0.75)}" fill="#4a4e58" stroke="${INK}" stroke-width="1"/><path d="M${f1(h[0] - hw)} ${f1(h[1] + hw * 0.1)} L${f1(h[0] + hw)} ${f1(h[1] + hw * 0.1)}" stroke="#8a7a4a" stroke-width="${f1(hw * 0.12)}"/>` +
          `<path d="M${f1(h[0])} ${f1(h[1] - hw * 1.22)} L${f1(h[0])} ${f1(h[1] + hw * 0.1)} M${f1(h[0] - hw * 0.72)} ${f1(h[1] - hw * 0.8)} Q${f1(h[0] - hw * 0.4)} ${f1(h[1] - hw * 0.3)} ${f1(h[0] - hw * 0.55)} ${f1(h[1] + hw * 0.1)} M${f1(h[0] + hw * 0.72)} ${f1(h[1] - hw * 0.8)} Q${f1(h[0] + hw * 0.4)} ${f1(h[1] - hw * 0.3)} ${f1(h[0] + hw * 0.55)} ${f1(h[1] + hw * 0.1)}" stroke="#8a7a4a" stroke-width="${f1(hw * 0.09)}" fill="none"/>` +
          [-0.75, -0.35, 0.35, 0.75].map(t => `<circle cx="${f1(h[0] + t * hw)}" cy="${f1(h[1] + hw * 0.1)}" r="${f1(hw * 0.05)}" fill="#e8d8a0"/>`).join('') +
          `<path d="M${f1(h[0] + hw * 0.25)} ${f1(h[1] - hw * 1.1)} Q${f1(h[0] + hw * 0.85)} ${f1(h[1] - hw * 0.9)} ${f1(h[0] + hw * 0.95)} ${f1(h[1] + hw * 0.3)} L${f1(h[0] + hw)} ${f1(h[1] + hw * 0.5)} L${f1(h[0] + hw * 0.6)} ${f1(h[1] + hw * 0.45)} Z" fill="#05040a" opacity="0.35"/>`;
        return o; } }); }
    // on the floor: a slack bucket, a coal shovel and a poker leaning on the hearth, offcuts, dropped shoes, a coil of chain
    sprite('basket', [-1.05, 0, 3.05], 6, 1);
    unit(b, [prismN(-0.95, 3.2, 0.17, 10, 0, 0.32, M('#4a3420'), () => [x => x.line(x.umin, 0.06, x.umax, 0.06, 0.01, x.lw * 2, '#2a2a30') + x.line(x.umin, 0.26, x.umax, 0.26, 0.01, x.lw * 2, '#2a2a30')], M('#1a2430'))], []);
    items.push({ d: dist([-0.6, 0.4, 5.9]) - 0.2, draw: () => { let o = ''; const pw = pm([-0.4, 0.5, 6]);
      o += line3([-0.15, 0.02, 5.85], [-0.4, 1.0, RZ - 1.32], 0.025 * pw, '#5a3e26') + poly3([[-0.08, 0.0, 5.8], [-0.24, 0.0, 5.8], [-0.24, 0.02, 5.6], [-0.08, 0.02, 5.6]], '#3a3a44');   // the shovel
      o += line3([-0.55, HY + 0.04, RZ - 0.9], [0.15, 1.25, RZ - 1.6], 0.018 * pw, '#2a2a32') + line3([-0.55, HY + 0.04, RZ - 0.9], [-0.75, HY + 0.02, RZ - 0.8], 0.02 * pw, '#ff9a40');   // a poker in the fire, its end glowing
      return o; } });
    items.push({ d: dist([0.4, 0, 3.0]) + 4, draw: () => { let o = ''; const r = rng(808);
      for (let k = 0; k < 22; k++) { const x = -1.6 + r() * 3.4, z = 2.6 + r() * 3.2, a = r() * Math.PI, L = 0.06 + r() * 0.16; o += line3([x, 0.01, z], [x + Math.cos(a) * L, 0.01, z + Math.sin(a) * L], Math.max(1, 0.018 * pm([x, 0, z])), r() < 0.85 ? '#2a2a32' : '#7a4a2a'); }
      for (const [x, z, a] of [[0.9, 3.0, 20], [-1.3, 3.6, -40], [1.7, 5.4, 70]]) { const p = P([x, 0.01, z]); if (p) { const r2 = 0.05 * pm([x, 0, z]); o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r2)}" ry="${f1(r2 * 0.4)}" transform="rotate(${a} ${f1(p[0])} ${f1(p[1])})" fill="none" stroke="#3a3a44" stroke-width="${f1(r2 * 0.35)}"/>`; } }
      const cc = P([1.55, 0.02, 4.6]), cr = 0.13 * pm([1.55, 0, 4.6]); if (cc) for (let k = 0; k < 3; k++) o += `<ellipse cx="${f1(cc[0])}" cy="${f1(cc[1] - k * cr * 0.12)}" rx="${f1(cr * (1 - k * 0.2))}" ry="${f1(cr * 0.35 * (1 - k * 0.2))}" fill="none" stroke="#2a2a32" stroke-width="${f1(cr * 0.14)}" stroke-dasharray="${f1(cr * 0.15)} ${f1(cr * 0.06)}"/>`;
      return o; } });
    // blades in the making on the rune bench: two half-ground blanks, one still with its scale
    items.push({ d: dist([2.4, 0.95, RZ - 0.4]) - 0.35, draw: () => line3([1.75, 0.92, RZ - 0.25], [2.45, 0.92, RZ - 0.3], 0.035 * pm([2.1, 0.9, RZ]), '#8a8e98') + line3([1.8, 0.925, RZ - 0.45], [2.5, 0.925, RZ - 0.5], 0.03 * pm([2.1, 0.9, RZ]), '#3a3a42') + line3([2.45, 0.92, RZ - 0.3], [2.6, 0.92, RZ - 0.31], 0.025 * pm([2.5, 0.9, RZ]), '#5a3e26') });
    // a leather apron and a pair of gauntlets on pegs by the trough; the slack tub's steam rising, and smoke hanging under the rafters
    items.push({ d: dist([-RX + 0.05, 1.5, 4.7]) - 0.1, draw: () => poly3([[-RX + 0.03, 1.95, 4.55], [-RX + 0.03, 1.95, 4.95], [-RX + 0.03, 1.0, 5.0], [-RX + 0.03, 0.95, 4.5]], '#6a4428') + line3([-RX + 0.03, 1.95, 4.75], [-RX + 0.03, 2.1, 4.75], 0.02 * pm([-RX, 2, 4.75]), '#2a2a30') });
    items.push({ d: dist([-RX + 0.4, 1.2, RZ - 2.2]) - 0.5, draw: () => { let o = ''; const r = rng(99);
      for (let k = 0; k < 7; k++) { const t = ((cam.t * 0.25 + k / 7) % 1), p = P([-RX + 0.4 + Math.sin(t * 5 + k) * 0.12, 0.75 + t * 1.3, RZ - 2.2 + (r() - 0.5) * 0.6]); if (!p) continue; const rr = (0.12 + t * 0.3) * pm([-RX, 1, RZ - 2.2]); o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(rr)}" fill="${rad(p[0], p[1], rr, [[0, '#c8ccd8', 0.22 * (1 - t)], [1, '#c8ccd8', 0]])}"/>`; }
      return o; } });
    return { light: FIRE, after: () => { const fg = `<rect x="0" y="720" width="1600" height="280" fill="${lin(0, 720, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.6]])}"/>`; const c = P([FIRE[0], 0.05, FIRE[2] - 1.8]); const hz = P([0, RH - 0.2, 4.5]), hz2 = P([0, RH - 1.1, 4.5]); return (c ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="520" ry="140" fill="${rad(c[0], c[1], 520, [[0, '#ff8a40', 0.18], [1, '#ff8a40', 0]])}" style="mix-blend-mode:screen"/>` : '') + fg + (hz && hz2 ? `<rect x="0" y="0" width="1600" height="${f1(hz2[1])}" fill="${lin(0, 0, 0, hz2[1], [[0, '#2a2420', 0.5], [0.6, '#3a2e28', 0.3], [1, '#3a2e28', 0]])}"/>` : ''); } };
  } });
if (require.main === module) R.main('smithy');
module.exports = R;
