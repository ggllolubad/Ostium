// The Chapter House inside (Cole, 2026-12-05: where the order meets and its ledgers are kept; depth first, busy and
// lived in). We have come in through the porch behind us (town3d.js B.chapter: an octagon of flint and pale ashlar, 4.2 m
// to each corner, a tall traceried window in each of its seven other faces, the slate spire over it). Inside: the
// umbrella vault, ribs fanning from the one central column to every corner; a stone bench round all the walls under a
// blind arcade of seats, cushions on a few; the Prior's seat under the east window on its step between two tall candles;
// a hoop of candles about the column; the brasses of dead priors let into the floor; the table of the ledgers with the
// seal and its wax, the strongbox of three locks; the banners of the house; the moon through the right-hand windows;
// Prior Aldric at the lectern of the charter.
// Built on room.js. Usage: node art/abbey_mock/interior_chapter.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const ALDRIC = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_aldric_room/check.png'));
const R8 = 4.2, N = 8, H = 6.4, CZ = R8 * Math.cos(Math.PI / N);
const HOOP = [0, 2.45, CZ];

const R = Room({ seed: 5151, FL: 700, RX: CZ, RZ: 2 * CZ, RH: H, cam: { x: 1.15, z: 0.5, HZ: 700, E: 1.62 },
  lamps: cam => { const fl = 1 + 0.05 * Math.sin(cam.t * 5.1) + 0.03 * Math.sin(cam.t * 8.7); return [{ p: [0.4, 2.45, CZ - 1.1], k: 1.5 * fl }, { p: [2.75, 1.1, 3.4], k: 0.55 * fl }, { p: [0, 1.5, 6.9], k: 0.6 * fl }]; },
  build: ctx => {
    ctx.b.stone = 'ashlar';   // dressed ashlar inside: the flint is the outer facing (town3d.js); the dressings are the same pale stone
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, M, face, items, cam, dist, FL, rng, sprite, keeper, moonShaft, win, flags, courses } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p);
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const quad = (pts, fill, sw = 1.4, extra = '') => { const q = pts.map(P); return q.some(v => !v) ? '' : `<path d="${polyD(q)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"${extra}/>`; };
    const glow = (p3, R0, col, op) => { const c = P(p3); if (!c) return ''; const r = R0 * pm(p3); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${rad(c[0], c[1], r, [[0, col, op], [1, col, 0]])}"/>`; };
    const candle = (p3, hh, lit = true) => { const pw = pm(p3), top = [p3[0], p3[1] + hh, p3[2]], tp = P(top); let o = line3(p3, top, 0.045 * pw + 2, INK) + line3(p3, top, 0.045 * pw, '#efe4c8');
      if (lit && tp) o += glow([top[0], top[1] + 0.04, top[2]], 0.55, '#ffd890', 0.5) + `<ellipse cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.03 * pw)}" rx="${f1(0.013 * pw + 0.4)}" ry="${f1(0.034 * pw * (1 + 0.15 * Math.sin(cam.t * 9 + p3[0] * 7 + p3[2])))}" fill="#fff0b8"/>`; return o; };
    const stone = M('#6a6860'), oak = M('#5e4228'), wood = M('#4a3422'), pale = M('#9a9480');

    // ---- the octagon: corners V[k] (as the building's ngon: face 7 is the porch side behind us), the inward normal and
    // the middle of each face
    const ang = k => -Math.PI / 2 + Math.PI / N + k * 2 * Math.PI / N;
    const V = Array.from({ length: N }, (_, k) => [Math.cos(ang(k)) * R8, CZ + Math.sin(ang(k)) * R8]);
    const mid = k => { const a = (ang(k) + ang(k + 1)) / 2; return { a, n: [-Math.cos(a), 0, -Math.sin(a)], m: [(V[k][0] + V[(k + 1) % N][0]) / 2, (V[k][1] + V[(k + 1) % N][1]) / 2] }; };
    const FW = 2 * R8 * Math.sin(Math.PI / N);
    const moonSide = k => k <= 2;   // the right-hand windows take the moon
    // the blind arcade of seats on each face over the bench: two pointed recesses, a colonnette between, pale ashlar
    const arcade = x => { let s = ''; const lw = x.lw;
      const dq = x.proj([[x.umin, 0], [x.umax, 0], [x.umax, 1.62], [x.umin, 1.62]], 0.004); if (dq) s += `<path d="${T.P2(dq)}" fill="${mix(x.col, '#c8c0a8', 0.35)}"/>`;
      for (let v = 0.3; v < 1.6; v += 0.3) s += x.line(x.umin, v, x.umax, v, 0.005, lw * 0.5, INK, 0.45);
      for (const [u0, u1] of [[x.umin + 0.12, -0.06], [0.06, x.umax - 0.12]]) { const um = (u0 + u1) / 2, hw = (u1 - u0) / 2, pts = [[u0, 0.45], [u0, 1.15]];
        for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([um - Math.cos(Math.PI * t) * hw, 1.15 + Math.sin(Math.PI * t) * 0.42]); } pts.push([u1, 0.45]);
        const q = x.proj(pts, 0.006); if (q) { const [a, b2] = [Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[1]))]; s += `<path d="${T.P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix(x.col, '#05040a', 0.55)], [1, mix(x.col, '#05040a', 0.3)]])}" stroke="${INK}" stroke-width="${f1(lw)}"/>`; }
        for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8; s += x.line(um - Math.cos(Math.PI * t0) * (hw + 0.06), 1.15 + Math.sin(Math.PI * t0) * 0.48, um - Math.cos(Math.PI * t1) * (hw + 0.06), 1.15 + Math.sin(Math.PI * t1) * 0.48, 0.03, lw * 2.2, '#b8b098') + x.line(um - Math.cos(Math.PI * t0) * (hw + 0.06), 1.17 + Math.sin(Math.PI * t0) * 0.48, um - Math.cos(Math.PI * t1) * (hw + 0.06), 1.17 + Math.sin(Math.PI * t1) * 0.48, 0.035, lw * 0.7, '#e8e0c8', 0.6); } }
      for (const u of [x.umin + 0.08, 0, x.umax - 0.08]) s += x.line(u, 0.45, u, 1.15, 0.05, Math.max(2, 0.07 * x.pxm), '#a8a088') + x.line(u - 0.02, 0.45, u - 0.02, 1.15, 0.055, Math.max(0.8, 0.015 * x.pxm), '#e0d8c0', 0.5);
      s += x.line(x.umin, 1.64, x.umax, 1.64, 0.04, Math.max(2, 0.08 * x.pxm), '#a8a088') + x.line(x.umin, 1.66, x.umax, 1.66, 0.045, lw, '#e0d8c0', 0.5);   // the string course
      return s; };
    // the glass and tracery of each window, seen from inside
    const glass = k => x => { const ww = 1.1, v0 = 1.65, hh = 3.6, sp = v0 + hh - ww * 0.62, pts = [[-ww / 2, v0], [ww / 2, v0], [ww / 2, sp]]; for (let j = 0; j <= 10; j++) { const t = j / 10; pts.push([Math.cos(Math.PI * t) * ww / 2, sp + Math.sin(Math.PI * t) * (v0 + hh - sp)]); }
      const q = x.proj(pts, -0.04); let s = q ? `<path d="${T.P2(q)}" fill="${moonSide(k) ? '#6a7a9a' : '#3a4660'}" opacity="0.9"/>` : ''; const lw2 = Math.max(1.5, 0.05 * x.pxm);
      s += x.line(0, v0, 0, sp + 0.05, -0.03, lw2, '#2a2620') + x.line(-ww / 2, v0 + hh * 0.42, ww / 2, v0 + hh * 0.42, -0.03, lw2 * 0.6, '#2a2620');
      for (const sg of [-1, 1]) { const cx = sg * ww / 4; for (let j = 0; j < 8; j++) { const a0 = Math.PI * j / 8, a1 = Math.PI * (j + 1) / 8; s += x.line(cx - Math.cos(a0) * ww / 4, sp + Math.sin(a0) * ww * 0.28, cx - Math.cos(a1) * ww / 4, sp + Math.sin(a1) * ww * 0.28, -0.03, lw2 * 0.8, '#2a2620'); } }
      const fc = x.P(0, sp + ww * 0.42, -0.03); if (fc) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2; s += `<circle cx="${f1(fc[0] + Math.cos(a) * ww * 0.1 * x.pxm)}" cy="${f1(fc[1] + Math.sin(a) * ww * 0.1 * x.pxm)}" r="${f1(ww * 0.085 * x.pxm)}" fill="none" stroke="#2a2620" stroke-width="${f1(lw2 * 0.7)}"/>`; }
      return s; };
    // a banner of the house hung on a wall by its pole
    const hanging = (u, col, dev) => x => { const vt = 5.6, w = 0.55, len = 2.0, q = x.proj([[u - w / 2, vt], [u + w / 2, vt], [u + w / 2, vt - len], [u, vt - len + 0.25], [u - w / 2, vt - len]], 0.06); if (!q) return '';
      const [a, b2] = [Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[1]))]; let s = `<path d="${T.P2(q)}" fill="${lin(0, a, 0, b2, [[0, mix(col, '#ffe0b0', 0.15)], [1, mix(col, '#05040a', 0.4)]])}" stroke="${INK}" stroke-width="${f1(x.lw * 1.2)}"/><path d="${T.P2(q)}" fill="url(#mottle)" opacity="0.5"/>`;
      s += x.line(u - w / 2 - 0.1, vt + 0.02, u + w / 2 + 0.1, vt + 0.02, 0.08, Math.max(2, 0.05 * x.pxm), '#3a2818');
      for (const du of [-0.14, 0.14]) s += x.line(u + du, vt - 0.05, u + du * 1.1, vt - len + 0.1, 0.065, x.lw, '#05040a', 0.35);
      const c = x.P(u, vt - 0.8, 0.065); if (c) { const r0 = 0.13 * x.pxm; s += dev === 'key' ? `<circle cx="${f1(c[0])}" cy="${f1(c[1] - r0 * 0.6)}" r="${f1(r0 * 0.45)}" fill="none" stroke="#d8b050" stroke-width="${f1(r0 * 0.2)}"/><path d="M${f1(c[0])} ${f1(c[1] - r0 * 0.15)} l0 ${f1(r0 * 1.3)} m0 ${f1(-r0 * 0.4)} l${f1(r0 * 0.4)} 0 m${f1(-r0 * 0.4)} ${f1(r0 * 0.3)} l${f1(r0 * 0.3)} 0" stroke="#d8b050" stroke-width="${f1(r0 * 0.2)}" fill="none"/>`
        : `<path d="M${f1(c[0])} ${f1(c[1] - r0)} L${f1(c[0])} ${f1(c[1] + r0)} M${f1(c[0] - r0 * 0.7)} ${f1(c[1] - r0 * 0.3)} L${f1(c[0] + r0 * 0.7)} ${f1(c[1] - r0 * 0.3)}" stroke="#d8c8a0" stroke-width="${f1(r0 * 0.22)}"/>`; }
      return s; };

    // ---- the shell: the floor, the seven walls (each a lunette at the top under the vault), the vault's webs
    const floorPts = V.map(([x, z]) => [x, 0, z]);
    items.push({ d: 1000, draw: () => T.drawFace(b, face(floorPts, M('#4a463e'), [0, 1, 0], [flags('#56524a', 61), x => { const r = rng(6); let s = ''; for (let k = 0; k < 60; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, a = r() * Math.PI; s += x.line(u, v, u + Math.cos(a) * 0.22, v + Math.sin(a) * 0.22, 0.005, x.lw * 0.7, mix('#8a7440', '#c0a860', r()), 0.45); } return s; }]), false) });
    for (let k = 0; k < N; k++) { if (k === 7) continue; const a = V[k], c = V[(k + 1) % N], { n, m } = mid(k), deco = [courses(751 + k, 0.36), arcade, win(0, 1.65, 1.1, 3.6, { shape: 'pointed', lit: false, depth: 0.7 }), glass(k)];
      if (k === 2) deco.push(hanging(-1.15, '#7a2228', 'cross')); if (k === 4) deco.push(hanging(1.15, '#2a3a5a', 'key')); if (k === 5) deco.push(hanging(1.15, '#7a2228', 'key'));
      const f = face([[a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], H, c[1]], [m[0], H + 0.35, m[1]], [a[0], H, a[1]]], stone, n, deco);
      items.push({ d: 1000, draw: () => T.drawFace(b, f, false) }); }
    // the umbrella vault: from the capital the webs rise to every face's lunette, ribs fanning to each corner
    const C = [0, 3.95, CZ], curve = (to, t) => [C[0] + (to[0] - C[0]) * t, C[1] + (to[1] - C[1]) * Math.sin(t * Math.PI / 2), C[2] + (to[2] - C[2]) * t];
    for (let k = 0; k < N; k++) { const a = [V[k][0], H, V[k][1]], c = [V[(k + 1) % N][0], H, V[(k + 1) % N][1]], { m, a: am } = mid(k), pts = [];
      for (let j = 0; j <= 8; j++) pts.push(curve(a, j / 8)); pts.push([m[0], H + 0.35, m[1]]); for (let j = 8; j >= 1; j--) pts.push(curve(c, j / 8));
      const f = face(pts, M('#a8a498'), [Math.cos(am) * 0.5, -0.86, Math.sin(am) * 0.5], [x => { let s = ''; for (let j = 1; j < 7; j++) s += x.line(x.umin, x.vmax * j / 7, x.umax, x.vmax * j / 7, 0.004, x.lw * 0.5, INK, 0.35); return s; }]);
      items.push({ d: 999, draw: () => T.drawFace(b, f, false) }); }
    items.push({ d: 40, draw: () => { let o = ''; for (let k = 0; k < N; k++) { const to = [V[k][0], H, V[k][1]]; for (let j = 0; j < 10; j++) { const p0 = curve(to, j / 10), p1 = curve(to, (j + 1) / 10), w = 0.14 * pm(p0); o += line3(p0, p1, w + 2, INK) + line3(p0, p1, w, '#a8a088'); o += line3([p0[0], p0[1] - 0.04, p0[2]], [p1[0], p1[1] - 0.04, p1[2]], Math.max(0.8, w * 0.2), '#e0d8c0', 0.5); } }
      // the boss at the crown of each bay
      for (let k = 0; k < N; k++) { const { m } = mid(k), p3 = [m[0] * 0.5, H + 0.1, CZ + (m[1] - CZ) * 0.5], c = P(p3); if (c) { const r0 = 0.12 * pm(p3); o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r0)}" fill="#c8a040" stroke="${INK}" stroke-width="1.2"/><circle cx="${f1(c[0] - r0 * 0.3)}" cy="${f1(c[1] - r0 * 0.3)}" r="${f1(r0 * 0.3)}" fill="#ffe8a0" opacity="0.6"/>`; } }
      return o; } });
    moonShaft(CZ - 0.55, CZ + 0.55, 1.65, 4.6, CZ);

    // ---- the stone bench round the walls (as an inset octagon), cushions on some seats
    const IN = 0.45 / Math.cos(Math.PI / N), Vi = V.map(([x, z]) => { const s = (R8 - IN) / R8; return [x * s, CZ + (z - CZ) * s]; });
    for (let k = 0; k < N; k++) { if (k === 7) continue; const a = V[k], c = V[(k + 1) % N], ai = Vi[k], ci = Vi[(k + 1) % N], { n } = mid(k), cc = [(ai[0] + ci[0]) / 2, 0.3, (ai[1] + ci[1]) / 2];
      const top = face([[a[0], 0.45, a[1]], [c[0], 0.45, c[1]], [ci[0], 0.45, ci[1]], [ai[0], 0.45, ai[1]]], pale, [0, 1, 0], []);
      const fr = face([[ai[0], 0, ai[1]], [ci[0], 0, ci[1]], [ci[0], 0.45, ci[1]], [ai[0], 0.45, ai[1]]], pale, n, [x => x.line(x.umin, 0.4, x.umax, 0.4, 0.005, x.lw * 1.2, '#2a2620', 0.6)]);
      items.push({ d: dist(cc) + 0.05, draw: () => T.drawFace(b, fr, false) + T.drawFace(b, top, false) });
      if ([1, 2, 4, 5].includes(k)) for (const t of [0.28, 0.72]) { if ((k + t * 4) % 3 < 1) continue; const p0 = [a[0] + (c[0] - a[0]) * t, 0, a[1] + (c[1] - a[1]) * t], q = [p0[0] + n[0] * 0.24, 0.47, p0[2] + n[2] * 0.24];
        items.push({ d: dist(q) - 0.02, draw: () => { const p = P(q), w = pm(q); if (!p) return ''; const col = k % 2 ? '#6a2228' : '#2a4a3a';
          return `<path d="M${f1(p[0] - 0.22 * w)} ${f1(p[1])} Q${f1(p[0] - 0.24 * w)} ${f1(p[1] - 0.1 * w)} ${f1(p[0])} ${f1(p[1] - 0.1 * w)} Q${f1(p[0] + 0.24 * w)} ${f1(p[1] - 0.1 * w)} ${f1(p[0] + 0.22 * w)} ${f1(p[1])} Q${f1(p[0])} ${f1(p[1] + 0.04 * w)} ${f1(p[0] - 0.22 * w)} ${f1(p[1])} Z" fill="${col}" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(p[0] - 0.16 * w)} ${f1(p[1] - 0.07 * w)} Q${f1(p[0])} ${f1(p[1] - 0.11 * w)} ${f1(p[0] + 0.16 * w)} ${f1(p[1] - 0.07 * w)}" stroke="${mix(col, '#ffe0b0', 0.35)}" stroke-width="1.2" fill="none" opacity="0.7"/>` + [-1, 1].map(sg => `<circle cx="${f1(p[0] + sg * 0.22 * w)}" cy="${f1(p[1] - 0.01 * w)}" r="${f1(Math.max(1, 0.02 * w))}" fill="#c8a040"/>`).join(''); } }); } }

    // ---- the central column: a base, the shaft of eight clustered faces, the moulded capital the ribs spring from
    unit(b, [prismN(0, CZ, 0.48, 8, 0, 0.3, pale, () => [x => x.line(x.umin, 0.22, x.umax, 0.22, 0.004, x.lw, '#2a2620', 0.6)], M('#a8a088')), prismN(0, CZ, 0.3, 8, 0.3, 3.62, M('#c8c0a8'), () => [x => x.line(x.umin + 0.06, 0, x.umin + 0.06, x.vmax, 0.004, x.lw * 0.8, '#e0d8c0', 0.4)])], [], { bias: 0, c: [0, 1.5, CZ] });
    // the capital: a moulded bell flaring from the shaft to the ribs' springing, seen from below, warm from the candles;
    // a necking ring at its foot, the abacus's edge at its top
    items.push({ d: dist([0, 3.8, CZ]) - 0.4, draw: () => { let o = ''; const ring = (r0, y) => Array.from({ length: 17 }, (_, k) => { const a = k / 16 * Math.PI * 2; return [Math.cos(a) * r0, y, CZ + Math.sin(a) * r0]; });
      const lo = ring(0.31, 3.62), hi = ring(0.52, 3.97), toCam = a => { const n = [Math.cos(a), 0, Math.sin(a)], c = [Math.cos(a) * 0.4, 3.8, CZ + Math.sin(a) * 0.4]; return (cam.cx - c[0]) * n[0] + (cam.cz - c[2]) * n[2] > -0.3; };
      for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * Math.PI * 2; if (!toCam(a)) continue; const t = 0.5 + 0.5 * Math.cos(a - Math.atan2(cam.cz - CZ, cam.cx)); { const c2 = mix('#8a8270', '#e8d0a0', t * 0.7); o += quad([lo[k], lo[k + 1], hi[k + 1], hi[k]], c2, 0, ` stroke="${c2}" stroke-width="1"`); } }
      for (let k = 0; k < 16; k += 2) { const a = (k + 1) / 16 * Math.PI * 2; if (!toCam(a)) continue; const p = P([Math.cos(a) * 0.45, 3.86, CZ + Math.sin(a) * 0.45]), w = pm([0, 3.86, CZ]); if (p) o += `<path d="M${f1(p[0])} ${f1(p[1] + 0.12 * w)} Q${f1(p[0] - 0.06 * w)} ${f1(p[1])} ${f1(p[0])} ${f1(p[1] - 0.06 * w)} Q${f1(p[0] + 0.06 * w)} ${f1(p[1])} ${f1(p[0])} ${f1(p[1] + 0.12 * w)} Z" fill="#c8b890" stroke="${INK}" stroke-width="1"/>`; }
      o += (() => { const q = lo.map(P); return q.some(v => !v) ? '' : ''; })();
      for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * Math.PI * 2; if (!toCam(a)) continue; o += line3([lo[k][0] * 1.05, 3.64, CZ + (lo[k][2] - CZ) * 1.05], [lo[k + 1][0] * 1.05, 3.64, CZ + (lo[k + 1][2] - CZ) * 1.05], Math.max(2, 0.06 * pm([0, 3.6, CZ])), '#b8b098') + line3(hi[k], hi[k + 1], Math.max(2, 0.07 * pm([0, 3.9, CZ])), '#d8d0b8'); }
      return o; } });
    // the hoop of candles round it, on iron brackets from the shaft
    // (Cole, 2026-12-06: the whole hoop showed in front of the column) its far half is its own item, behind the shaft
    { const R0 = 0.85, ring = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI * 2; ring.push([Math.cos(a) * R0, HOOP[1], CZ + Math.sin(a) * R0]); }
      const half = far => { let s = ''; for (let k = 0; k < 32; k++) { const a = (k + 0.5) / 32 * Math.PI * 2; if ((Math.sin(a) > 0) !== far) continue; s += line3(ring[k], ring[k + 1], 0.04 * pm(ring[k]) + 2, INK) + line3(ring[k], ring[k + 1], 0.04 * pm(ring[k]), far ? '#2a2a32' : '#4a4a54'); }
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; if ((Math.sin(a) > 0) !== far) continue; s += line3([Math.cos(a) * 0.3, HOOP[1] + 0.25, CZ + Math.sin(a) * 0.3], [Math.cos(a) * R0, HOOP[1], CZ + Math.sin(a) * R0], 0.025 * pm(HOOP) + 1, '#2a2a32'); }
        for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.15; if ((Math.sin(a) > 0) !== far) continue; s += candle([Math.cos(a) * R0, HOOP[1] + 0.02, CZ + Math.sin(a) * R0], 0.16 + (k % 3) * 0.04); } return s; };
      items.push({ d: dist([0, HOOP[1], CZ + 0.6]) + 0.3, draw: () => half(true) });
      items.push({ d: dist([0, HOOP[1], CZ - 0.6]) - 0.3, draw: () => glow(HOOP, 3.0, '#ffc070', 0.3) + half(false) }); }

    // ---- the Prior's seat under the east window: a step, the tall oak chair with a carved back and a canopy, a cushion,
    // a tall candle on its pricket either side
    const ZS = 2 * CZ - 0.5;
    unit(b, [box(-1.0, 1.0, 0, 0.2, ZS - 0.7, 2 * CZ - 0.47, pale, { front: [x => x.line(x.umin, 0.16, x.umax, 0.16, 0.004, x.lw, '#e0d8c0', 0.5)], top: [] })], [], { bias: 0.2 });
    unit(b, [box(-0.5, 0.5, 0.2, 0.68, ZS - 0.45, ZS + 0.05, oak, { front: [x => { let s = ''; for (const u of [-0.25, 0, 0.25]) s += x.line(u, 0.05, u, 0.42, 0.005, x.lw, '#1a100a', 0.7); return s; }] }),
      box(-0.5, 0.5, 0.68, 2.75, ZS + 0.02, ZS + 0.14, oak, { front: [x => { let s = ''; const q = x.proj([[-0.38, 0.3], [0.38, 0.3], [0.38, 1.45], [0, 1.75], [-0.38, 1.45]], 0.005); if (q) s += `<path d="${T.P2(q)}" fill="#4a3220" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; for (const u of [-0.2, 0, 0.2]) s += x.line(u, 0.35, u, 1.4, 0.008, x.lw * 0.8, '#2a1a10', 0.8); return s; }] }),
      box(-0.56, -0.48, 0.2, 1.1, ZS - 0.45, ZS + 0.12, oak, {}), box(0.48, 0.56, 0.2, 1.1, ZS - 0.45, ZS + 0.12, oak, {}),
      box(-0.62, 0.62, 2.75, 2.92, ZS - 0.4, ZS + 0.14, oak, { front: [x => { let s = ''; for (let u = -0.55; u < 0.56; u += 0.11) s += x.line(u, 0, u + 0.055, -0.08, 0.005, x.lw * 1.4, '#3a2818'); return s; }] })], [], { bias: 0.1, c: [0, 1, ZS] });
    items.push({ d: dist([0, 0.7, ZS - 0.2]) - 0.1, draw: () => { const p = P([0, 0.7, ZS - 0.2]), w = pm([0, 0.7, ZS - 0.2]); if (!p) return ''; return `<path d="M${f1(p[0] - 0.42 * w)} ${f1(p[1])} Q${f1(p[0] - 0.44 * w)} ${f1(p[1] - 0.09 * w)} ${f1(p[0])} ${f1(p[1] - 0.09 * w)} Q${f1(p[0] + 0.44 * w)} ${f1(p[1] - 0.09 * w)} ${f1(p[0] + 0.42 * w)} ${f1(p[1])} Z" fill="#6a1c22" stroke="${INK}" stroke-width="1.4"/>`; } });
    for (const x0 of [-0.82, 0.82]) items.push({ d: dist([x0, 0.8, ZS - 0.45]) - 0.05, draw: () => { const p3 = [x0, 0.2, ZS - 0.45], pw = pm(p3); let o = line3(p3, [x0, 1.45, ZS - 0.45], 0.05 * pw + 2, INK) + line3(p3, [x0, 1.45, ZS - 0.45], 0.05 * pw, '#24242c');
      for (const a of [0.6, 2.7, 4.8]) o += line3([x0, 0.35, ZS - 0.45], [x0 + Math.cos(a) * 0.18, 0.2, ZS - 0.45 + Math.sin(a) * 0.18], 0.03 * pw, '#24242c');
      return o + line3([x0 - 0.09, 1.45, ZS - 0.45], [x0 + 0.09, 1.45, ZS - 0.45], 0.03 * pw, '#24242c') + candle([x0, 1.47, ZS - 0.45], 0.42); } });

    // ---- the brasses of dead priors in the floor: dark slabs, each an incised figure in brass under a canopy, a border
    // of lettering; one cracked and lifted at a corner
    for (const [x0, z0, rot, cracked] of [[-2.1, 3.0, 0, false], [1.6, 5.5, 0.4, true], [-1.5, 6.0, -0.3, false]]) items.push({ d: dist([x0, 0, z0]) + 3, draw: () => {
      const L = 1.9, Wd = 0.85, cs = Math.cos(rot), sn = Math.sin(rot), at = (u, v) => [x0 + u * cs - v * sn, 0.004, z0 + u * sn + v * cs], P2 = (u, v) => P(at(u, v));
      let o = quad([at(-Wd / 2, -L / 2), at(Wd / 2, -L / 2), at(Wd / 2, L / 2), at(-Wd / 2, L / 2)], '#3a3a3e', 1.4);
      const bl = (pts, w2) => { const q = pts.map(([u, v]) => P2(u, v)); if (q.some(v => !v)) return ''; return `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" stroke="#b8963a" stroke-width="${f1(w2)}" fill="none" stroke-linejoin="round"/>`; };
      const lw = Math.max(1, 0.018 * pm([x0, 0, z0]));
      o += bl([[-Wd / 2 + 0.06, -L / 2 + 0.06], [Wd / 2 - 0.06, -L / 2 + 0.06], [Wd / 2 - 0.06, L / 2 - 0.06], [-Wd / 2 + 0.06, L / 2 - 0.06], [-Wd / 2 + 0.06, -L / 2 + 0.06]], lw);
      for (let j = 0; j < 9; j++) o += bl([[-Wd / 2 + 0.1 + j * 0.07, -L / 2 + 0.1], [-Wd / 2 + 0.13 + j * 0.07, -L / 2 + 0.1]], lw * 0.8);
      // the figure: mitre, shoulders, the robe falling to the feet, a crozier beside
      o += bl([[-0.08, 0.6], [0, 0.7], [0.08, 0.6], [0.08, 0.5], [-0.08, 0.5], [-0.08, 0.6]], lw) + bl([[-0.18, 0.42], [-0.22, -0.55], [0.22, -0.55], [0.18, 0.42], [0.08, 0.48], [-0.08, 0.48], [-0.18, 0.42]], lw) + bl([[-0.02, 0.3], [-0.02, -0.5]], lw * 0.7) + bl([[0.3, 0.55], [0.3, -0.62]], lw) + bl([[0.3, 0.55], [0.36, 0.62], [0.32, 0.68], [0.26, 0.62]], lw);
      o += bl([[-0.3, 0.78], [0, 0.86], [0.3, 0.78]], lw);
      if (cracked) o += bl([[-Wd / 2, 0.2], [-0.1, 0.05], [0.05, -0.2], [Wd / 2, -0.35]], lw * 0.9).replace('#b8963a', '#0a0806');
      return o; } });

    // ---- the ledger table on the left: the great ledgers stacked and one open, the seal matrix and its red wax, a candle,
    // the inkhorn and quills; the strongbox of three locks beside it; a chest of rolls
    const TX0 = 2.35, TX1 = 3.2, TZ0 = 2.5, TZ1 = 4.1, TH = 0.78;
    unit(b, [...[[TX0 + 0.08, TZ0 + 0.08], [TX1 - 0.08, TZ0 + 0.08], [TX0 + 0.08, TZ1 - 0.08], [TX1 - 0.08, TZ1 - 0.08]].map(([x, z]) => box(x - 0.04, x + 0.04, 0, TH - 0.06, z - 0.04, z + 0.04, wood, {})), box(TX0 + 0.1, TX1 - 0.1, 0.18, 0.24, TZ0 + 0.1, TZ1 - 0.1, wood, {}),
      box(TX0, TX1, TH - 0.06, TH, TZ0, TZ1, oak, { top: [x => { let s = ''; const r = rng(12); for (let k = 0; k < 7; k++) { const p = x.P(x.umin + r() * (x.umax - x.umin), r() * x.vmax, 0.003); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1((0.03 + r() * 0.04) * x.pxm)}" ry="${f1(0.012 * x.pxm)}" fill="${k % 3 ? '#1a100a' : '#8a1a14'}" opacity="0.4"/>`; } return s; }] })], [], { bias: 0 });
    items.push({ d: dist([(TX0 + TX1) / 2, TH, (TZ0 + TZ1) / 2]) - 0.2, draw: () => { let o = ''; const h = TH;
      // the stack of ledgers, oxblood and black, brass corners, their page edges
      let y = h; for (const [t, col, dx] of [[0.09, '#5a1a18', 0], [0.08, '#2a2220', 0.02], [0.1, '#6a2a1a', -0.02], [0.07, '#3a2a1a', 0.01]]) { const xb = TX1 - 0.12 + dx, xa = xb - 0.45, za = TZ1 - 0.6, zb = TZ1 - 0.15;
        o += quad([[xa, y + t, za], [xb, y + t, za], [xb, y + t, zb], [xa, y + t, zb]], col, 1.1) + quad([[xb, y, za], [xb, y, zb], [xb, y + t, zb], [xb, y + t, za]], '#d8ccb0', 1) + quad([[xa, y, za], [xb, y, za], [xb, y + t, za], [xa, y + t, za]], mix(col, '#000', 0.3), 1);
        for (const [cx, cz] of [[xa, za], [xb, za]]) { const c = P([cx, y + t, cz]); if (c) o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(Math.max(1, 0.02 * pm([cx, y, cz])))}" fill="#c8a040"/>`; } y += t; }
      // the open ledger: two pages ruled in columns of names and sums, a red rule down the margin
      for (const [za, zb] of [[TZ0 + 0.15, TZ0 + 0.5], [TZ0 + 0.52, TZ0 + 0.87]]) { o += quad([[TX0 + 0.15, h + 0.02, za], [TX1 - 0.12, h + 0.02, za], [TX1 - 0.12, h + 0.035, zb], [TX0 + 0.15, h + 0.035, zb]], '#e4d8b8', 1.1);
        for (let k = 1; k < 8; k++) { const xx = TX0 + 0.15 + k * (TX1 - TX0 - 0.27) / 8; o += line3([xx, h + 0.03, za + 0.04], [xx, h + 0.03, zb - 0.04], 0.8, '#3a2a20', 0.5); }
        o += line3([TX0 + 0.2, h + 0.03, za + 0.03], [TX1 - 0.16, h + 0.03, za + 0.03], 0.9, '#8a2a1a', 0.6); }
      // the seal: a bronze matrix on its handle, a stick of red wax, a dab of it melting; the inkhorn with quills
      const sm = [TX0 + 0.25, h, TZ0 + 1.05], sp = P(sm), sw = pm(sm); if (sp) o += `<ellipse cx="${f1(sp[0])}" cy="${f1(sp[1] - 0.01 * sw)}" rx="${f1(0.06 * sw)}" ry="${f1(0.025 * sw)}" fill="#a87a30" stroke="${INK}" stroke-width="1.1"/>` + line3([sm[0], h + 0.02, sm[2]], [sm[0], h + 0.14, sm[2]], 0.025 * sw + 1.5, INK) + line3([sm[0], h + 0.02, sm[2]], [sm[0], h + 0.14, sm[2]], 0.025 * sw, '#6a4a2a');
      o += line3([TX0 + 0.25, h + 0.01, TZ0 + 1.0], [TX0 + 0.4, h + 0.01, TZ0 + 1.08], 0.025 * sw + 1.5, INK) + line3([TX0 + 0.25, h + 0.01, TZ0 + 1.0], [TX0 + 0.4, h + 0.01, TZ0 + 1.08], 0.025 * sw, '#b02018');
      { const dp = P([TX0 + 0.5, h + 0.003, TZ0 + 1.15]); if (dp) o += `<ellipse cx="${f1(dp[0])}" cy="${f1(dp[1])}" rx="${f1(0.03 * sw)}" ry="${f1(0.012 * sw)}" fill="#9a1a14" stroke="${INK}" stroke-width="0.8"/>`; }
      o += line3([TX0 + 0.2, h, TZ0 + 0.1], [TX0 + 0.2, h + 0.12, TZ0 + 0.1], 0.05 * sw, '#d8c8a0') + line3([TX0 + 0.2, h + 0.1, TZ0 + 0.1], [TX0 + 0.32, h + 0.42, TZ0 + 0.02], 1.2, '#e8e0d0');
      o += candle([TX0 + 0.18, h, TZ0 + 1.4], 0.22);
      return o; } });
    // the strongbox of three locks (one key each for the Prior, the cellarer and the sacristan)
    unit(b, [box(2.5, 3.2, 0, 0.6, 4.55, 5.15, M('#4a3422'), { left: [x => { let s = ''; for (const v of [0.12, 0.48]) s += x.line(x.umin, v, x.umax, v, 0.012, x.lw * 3, '#24242c'); for (const u of [x.umin + 0.06, x.umax - 0.06]) s += x.line(u, 0, u, x.vmax, 0.012, x.lw * 3, '#24242c');
      for (const u of [-0.18, 0, 0.18]) { const p = x.P(u, 0.32, 0.015); if (p) s += `<rect x="${f1(p[0] - 0.035 * x.pxm)}" y="${f1(p[1] - 0.05 * x.pxm)}" width="${f1(0.07 * x.pxm)}" height="${f1(0.1 * x.pxm)}" fill="#3a3a42" stroke="${INK}" stroke-width="1"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(0.8, 0.012 * x.pxm))}" fill="#05040a"/>`; } return s; }] }),
      box(2.47, 3.23, 0.6, 0.66, 4.52, 5.18, M('#24242c'), {})], [], { bias: 0.1 });
    for (const [x, z, sd] of [[2.55, 5.7, 2], [2.4, 5.95, 5]]) sprite('roll', [x, 0, z], sd, 1);
    sprite('basket', [-2.75, 0, 3.0], 6, 1);
    sprite('cat', [-1.2, 0, 2.3], 2, 1);

    // ---- Prior Aldric at the lectern of the charter, facing into the room (his lectern comes with him)
    keeper(ALDRIC, [1.85, 0, 4.55], { flip: true });
    return { light: [HOOP[0], 1.8, HOOP[2]], after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('chapter');
module.exports = R;
