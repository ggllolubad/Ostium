// The Infirmarium inside (Cole, 2026-12-05: "Healing"; depth first, busy and lived in). We have come in by the door
// behind us: a long whitewashed ward under an open timber roof, its trusses (tie-beam, king post, struts) marching away;
// beds down both walls, each a true box (frame, straw tick, blanket, pillow), a sleeper under the blanket in some, a
// curtain on a rail between a few; the moon through the lancets of the right wall in shafts across the floor; the little
// altar at the far end on its step with two candles and the cross; a brazier glowing in the aisle; herbs drying from the
// tie-beams; shelves of jars and a work table in the near left; Sister Wenna at her treatment table in the near right.
// Built on room.js. Usage: node art/abbey_mock/interior_infirmarium.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const BRAZ = [0.15, 0.9, 5.4];
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const WENNA = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_wenna_room/check.png'));

const R = Room({ seed: 8181, RX: 3.4, RZ: 12.0, RH: 3.3, cam: { z: 0.8, HZ: 480, E: 1.65 },
  lamps: cam => { const fl = 1 + 0.06 * Math.sin(cam.t * 3.7) + 0.03 * Math.sin(cam.t * 6.3); return [{ p: BRAZ, k: 1.7 * fl }, { p: [0, 1.4, 12.9], k: 0.9 }, { p: [-2.4, 2.2, 2.2], k: 0.8 }, { p: [2.6, 1.6, 2.4], k: 0.5 }]; },
  build: ctx => {
    ctx.b.stone = 'rubble';   // the same stone as the building outside (town3d.js)
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, mats, courses, M, face, items, cam, camW, dist, FL, RX, RZ, RH, rng, sprite, keeper, moonShaft, dado, win, shelfGoods, ironLantern, boards } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p), RR = RH + 2.4;   // the ridge
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const hullOf = pts => { const p = pts.slice().sort((a, c) => a[0] - c[0] || a[1] - c[1]), cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const plaster = M('#9a9488'), wood = M('#4a3422'), timberM = M('#3a281a');

    // ---- the shell: flags, whitewashed walls over a stone dado, lancets in the right wall, the roof's two slopes, the end gable
    const LANCETS = [2.2, 5.0, 7.8, 10.3];   // as the building's right side (town3d.js B.infirmarium)
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#4a463e'), [0, 1, 0], [ctx.flags('#5a564c', 21), x => { const r = rng(4); let s = ''; for (let k = 0; k < 90; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, a = r() * Math.PI; s += x.line(u, v, u + Math.cos(a) * 0.2, v + Math.sin(a) * 0.2, 0.005, x.lw * 0.7, mix('#8a7440', '#c0a860', r()), 0.5); } return s; }]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], plaster, [1, 0, 0], [dado(601)]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], plaster, [-1, 0, 0], [dado(602), ...LANCETS.map(z => win(RZ / 2 - z, 1.25, 0.55, 1.75, { shape: 'pointed', lit: false, depth: 0.14 })),
        x => LANCETS.map(z => { const u = RZ / 2 - z, q = x.proj([[u - 0.27, 1.25], [u + 0.27, 1.25], [u + 0.27, 2.62], [u + 0.2, 2.82], [u, 3.0], [u - 0.2, 2.82], [u - 0.27, 2.62]], -0.12); return q ? `<path d="${T.P2(q)}" fill="#6a7a9a" opacity="0.85"/>` + x.line(u, 1.25, u, 2.95, -0.11, x.lw * 1.2) + x.line(u - 0.27, 2.0, u + 0.27, 2.0, -0.11, x.lw * 1.2) : ''; }).join('')]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [0, RR, RZ], [-RX, RH, RZ]], plaster, [0, 0, -1], [dado(603), x => { const c = x.P(0, 3.6, 0.003); if (!c) return ''; const R0 = 0.34 * x.pxm; return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R0)}" fill="#3a4a6a" stroke="${INK}" stroke-width="${f1(x.lw * 1.4)}"/>` + [0, 1, 2, 3].map(k => x.line(Math.cos(k * Math.PI / 4) * 0.34, 3.6 + Math.sin(k * Math.PI / 4) * 0.34, -Math.cos(k * Math.PI / 4) * 0.34, 3.6 - Math.sin(k * Math.PI / 4) * 0.34, 0.004, x.lw, INK)).join(''); }]),
      face([[-RX, RH, 0], [-RX, RH, RZ], [0, RR, RZ], [0, RR, 0]], M('#2a1e16'), [0.58, -0.81, 0], [boards]),
      face([[0, RR, 0], [0, RR, RZ], [RX, RH, RZ], [RX, RH, 0]], M('#2a1e16'), [-0.58, -0.81, 0], [boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const c = P([BRAZ[0], 2.5, BRAZ[2]]); return c ? `<rect width="1600" height="1000" fill="${rad(c[0], c[1], 900, [[0.12, '#05040a', 0], [0.55, '#05040a', 0.35], [1, '#05040a', 0.72]])}"/>` : ''; } });
    for (const z of LANCETS) moonShaft(z - 0.27, z + 0.27, 1.25, 2.6);

    // ---- the open roof: a truss every 2.25 m, tie-beam, king post, two struts, the purlins between
    for (const z of [2.0, 4.0, 6.0, 8.0, 10.0, 11.85]) unit(b, [box(-RX, RX, RH - 0.22, RH, z - 0.12, z + 0.12, timberM, { front: [x => x.line(x.umin, 0.08, x.umax, 0.1, 0.005, x.lw * 0.6, '#140c08')] }), box(-0.1, 0.1, RH, RR - 0.05, z - 0.1, z + 0.1, timberM, {})], [], { bias: 30, c: [0, RH, z] });
    items.push({ d: 40, draw: () => { let o = ''; for (const z of [2.0, 4.0, 6.0, 8.0, 10.0, 11.85]) { const pw = pm([0, RH + 1, z]);
      for (const sg of [-1, 1]) o += line3([0, RH + 0.4, z - 0.11], [sg * 1.8, RH + 1.3, z - 0.11], 0.13 * pw + 2, INK) + line3([0, RH + 0.4, z - 0.11], [sg * 1.8, RH + 1.3, z - 0.11], 0.13 * pw, '#3a281a'); }
      for (const t of [0.35, 0.7]) for (const sg of [-1, 1]) { const x = sg * RX * (1 - t), y = RH + (RR - RH) * t; o += line3([x, y - 0.08, 0.3], [x, y - 0.08, RZ], 0.09 * pm([x, y, 5]) + 2, INK) + line3([x, y - 0.08, 0.3], [x, y - 0.08, RZ], 0.09 * pm([x, y, 5]), '#2e2014'); }
      return o; } });

    // ---- the beds down both walls: frame, straw tick, blanket, pillow; a sleeper in some; curtains between a few
    const BLK = ['#7a3a2e', '#4a5a6a', '#8a7a5a', '#5a6a4a', '#6a4a5a', '#8a5a3a'];
    const BEDS = [2.8, 4.35, 5.9, 7.45, 9.0];
    BEDS.forEach((z, i) => [-1, 1].forEach(sd => { const k = i * 2 + (sd > 0 ? 1 : 0), r = rng(300 + k), sleeper = r() < 0.6, col = BLK[k % BLK.length];
      const H0 = sd * (RX - 0.05), F0 = sd * (RX - 2.0), zn = z - 0.45, zf = z + 0.45, X = t => H0 + (F0 - H0) * t;   // t 0 at the head (wall), 1 at the foot (aisle)
      const leg = (x, zz, h) => box(x - 0.04, x + 0.04, 0, h, zz - 0.04, zz + 0.04, wood, {});
      // the bedstead: legs, side rails, a tall headboard between posts at the wall, a lower footboard
      unit(b, [leg(X(0.02), zn, 1.15), leg(X(0.02), zf, 1.15), box(Math.min(X(0.02), X(0.05)) - 0.02, Math.max(X(0.02), X(0.05)) + 0.02, 0.3, 1.0, zn, zf, wood, { front: [x => x.line(x.umin, 0.3, x.umax, 0.3, 0.004, x.lw, '#1a100a') + x.line(x.umin, 0.55, x.umax, 0.55, 0.004, x.lw, '#1a100a')], right: [x => x.line(x.umin, 0.3, x.umax, 0.3, 0.004, x.lw, '#1a100a')], left: [x => x.line(x.umin, 0.3, x.umax, 0.3, 0.004, x.lw, '#1a100a')] })], [], { bias: 0.4, c: [X(0.02), 0.6, z] });
      unit(b, [box(Math.min(X(0.05), X(0.97)), Math.max(X(0.05), X(0.97)), 0.26, 0.36, zn - 0.02, zn + 0.04, wood, {}), box(Math.min(X(0.05), X(0.97)), Math.max(X(0.05), X(0.97)), 0.26, 0.36, zf - 0.04, zf + 0.02, wood, {}), leg(X(0.5), zn, 0.3)], [], { bias: 0.25, c: [X(0.5), 0.3, z] });
      unit(b, [leg(X(0.98), zn, 0.78), leg(X(0.98), zf, 0.78), box(Math.min(X(0.97), X(0.99)) - 0.01, Math.max(X(0.97), X(0.99)) + 0.01, 0.32, 0.7, zn, zf, wood, { left: [x => x.line(x.umin, x.vmax - 0.06, x.umax, x.vmax - 0.06, 0.004, x.lw, '#1a100a')], right: [x => x.line(x.umin, x.vmax - 0.06, x.umax, x.vmax - 0.06, 0.004, x.lw, '#1a100a')] })], [], { bias: -0.35, c: [X(0.98), 0.5, z] });
      // the dark under the bed, a pot under the odd one
      items.push({ d: dist([X(0.5), 0, z]) + 0.6, draw: () => { const q = [[X(0.04), 0.003, zn], [X(0.96), 0.003, zn], [X(0.96), 0.003, zf], [X(0.04), 0.003, zf]].map(P); if (q.some(v => !v)) return ''; return `<g filter="${K.blur(3)}"><path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="#05040a" opacity="0.6"/></g>`; } });
      if (r() < 0.35) unit(b, [prismN(X(0.55), z, 0.12, 9, 0, 0.16, M('#6a6458'), () => [], M('#1a1610'))], [], { bias: 0.3 });
      // the tick, the bolster, the blanket with the sheet turned down over it, hanging over the near side in folds
      items.push({ d: dist([X(0.5), 0.5, z]) - 0.05, draw: () => { const pw = pm([X(0.5), 0.5, z]), poly = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
        const tick = [[X(0.05), 0.36, zn], [X(0.97), 0.36, zn], [X(0.97), 0.48, zn - 0.02], [X(0.97), 0.5, z], [X(0.97), 0.48, zf + 0.02], [X(0.05), 0.48, zf + 0.02], [X(0.05), 0.5, z], [X(0.05), 0.48, zn - 0.02]].map(P); if (tick.some(v => !v)) return '';
        let o = `<path d="${poly(tick)}" fill="#b8a878" stroke="${INK}" stroke-width="1.3"/>`;
        // the pillow (Cole, 2026-12-06: it read as a sharp shape): a stuffed linen cushion on the tick at the head, its outline
        // a smooth round-cornered pad, plumper in the middle, shaded down to its underside, a seam round it, a dent where
        // the head lies
        { const pil = (yy, sq) => { const q = []; for (let j2 = 0; j2 < 28; j2++) { const a = j2 / 28 * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), px = Math.sign(cs) * Math.pow(Math.abs(cs), 0.45), pz = Math.sign(sn) * Math.pow(Math.abs(sn), 0.45);
              q.push([X(0.13 + 0.07 * px * sq), yy, z + 0.27 * pz * sq]); } return q; };
          const base = pil(0.5, 1).map(P), rim = pil(0.57, 0.97).map(P), crown = pil(0.62, 0.55).map(P);
          if (![...base, ...rim, ...crown].some(v => !v)) {
            const out = hullOf([...base, ...rim, ...crown]), ys = out.map(v => v[1]);
            const sm = q => { let d = `M${f1((q[0][0] + q[1][0]) / 2)} ${f1((q[0][1] + q[1][1]) / 2)}`; for (let j2 = 1; j2 <= q.length; j2++) { const a = q[j2 % q.length], c = q[(j2 + 1) % q.length]; d += ` Q${f1(a[0])} ${f1(a[1])} ${f1((a[0] + c[0]) / 2)} ${f1((a[1] + c[1]) / 2)}`; } return d + ' Z'; };
            o += `<path d="${sm(out)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#f0e8d8'], [0.55, '#d8cfbc'], [1, '#8a8070']])}" stroke="${INK}" stroke-width="1.3"/>`;
            o += `<path d="${sm(rim)}" fill="none" stroke="#a89e88" stroke-width="0.9" opacity="0.8" stroke-dasharray="2 2"/>`;
            o += `<path d="${sm(crown)}" fill="#fbf6ea" opacity="0.45"/>`;
            } }
        // the sleeper's head in the pillow's dent (Cole, 2026-12-06: floating heads, no body): the pillow, then the head,
        // then the blanket drawn over them both, pulled up to the chin over the shoulders, so the head joins a body under it
        if (sleeper) { const hp = P([X(0.135), 0.635, z]), wp = P([X(0.03), 0.635, z]), hr = 0.115 * pm([X(0.135), 0.635, z]);
          if (hp && wp) { const dl = Math.hypot(wp[0] - hp[0], wp[1] - hp[1]) || 1, ux = (wp[0] - hp[0]) / dl, uy = (wp[1] - hp[1]) / dl, ang = Math.atan2(uy, ux) * 180 / Math.PI;
            const hair = ['#3a2a1e', '#6a5a4a', '#c8c0b0', '#2a2018'][k % 4], skin = ['#c89c84', '#b88a6a', '#d8b098', '#a87a5e'][k % 4], cx = hp[0], cy = hp[1] - hr * 0.55;
            o += `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1(ang)})">` +
              `<ellipse cx="0" cy="0" rx="${f1(hr * 1.0)}" ry="${f1(hr * 0.78)}" fill="${skin}" stroke="${INK}" stroke-width="1.3"/>` +
              `<path d="M${f1(hr * 0.15)} ${f1(-hr * 0.78)} Q${f1(hr * 1.15)} ${f1(-hr * 0.7)} ${f1(hr * 1.05)} ${f1(0)} Q${f1(hr * 1.1)} ${f1(hr * 0.7)} ${f1(hr * 0.2)} ${f1(hr * 0.78)} Q${f1(hr * 0.55)} 0 ${f1(hr * 0.15)} ${f1(-hr * 0.78)} Z" fill="${hair}" stroke="${INK}" stroke-width="1.2"/>` +
              `<ellipse cx="${f1(hr * 0.3)}" cy="${f1(hr * 0.05)}" rx="${f1(hr * 0.14)}" ry="${f1(hr * 0.2)}" fill="${skin}" stroke="${INK}" stroke-width="1"/>` +
              `<path d="M${f1(-hr * 0.35)} ${f1(-hr * 0.3)} q${f1(hr * 0.12)} ${f1(hr * 0.08)} ${f1(hr * 0.24)} 0 M${f1(-hr * 0.35)} ${f1(hr * 0.22)} q${f1(hr * 0.12)} ${f1(-hr * 0.08)} ${f1(hr * 0.24)} 0" stroke="${INK}" stroke-width="1" fill="none"/>` +
              `<path d="M${f1(-hr * 0.7)} ${f1(-hr * 0.12)} q${f1(-hr * 0.28)} ${f1(hr * 0.12)} 0 ${f1(hr * 0.24)}" stroke="${INK}" stroke-width="1" fill="${skin}"/>` +
              `</g>`; } }

        // a body's shape under the blanket: shoulders up under the chin, the chest, a dip at the waist, the hips, the legs
        // narrowing to the feet, which tent it at the end
        const T0 = sleeper ? 0.175 : 0.22, body = [[0.175, 0.1], [0.22, 0.17], [0.32, 0.16], [0.45, 0.12], [0.55, 0.14], [0.68, 0.1], [0.84, 0.08], [0.93, 0.12], [0.98, 0.03]];
        const bump = t => { if (!sleeper) return 0.015 * Math.sin(t * 9); for (let q = 0; q < body.length - 1; q++) if (t <= body[q + 1][0]) { const u = (t - body[q][0]) / (body[q + 1][0] - body[q][0]); return body[q][1] + (body[q + 1][1] - body[q][1]) * (0.5 - 0.5 * Math.cos(Math.PI * u)); } return 0.03; };
        const top = []; const NT = 18;
        for (let j = 0; j <= NT; j++) { const t = T0 + (0.98 - T0) * j / NT; top.push([X(t), 0.52 + bump(t), z]); }
        // the near side: a hanging panel from the top edge down to a wavy hem, with folds
        const edge = top.map(([x, y]) => [x, 0.5 + (y - 0.52) * 0.55, zn - 0.03]), hem = []; for (let j = 0; j <= NT; j++) { const t = T0 + (0.98 - T0) * j / NT; hem.push([X(t), 0.27 + 0.035 * Math.sin(j * 1.9 + k), zn - 0.05]); }
        const back = top.map(([x, y]) => [x, 0.5 + (y - 0.52) * 0.55, zf + 0.03]);
        const qe = edge.map(P), qh = hem.map(P), qb = back.map(P), qt = top.map(P); if ([...qe, ...qh, ...qb, ...qt].some(v => !v)) return o;
        const surf = hullOf([...qe, ...qb, ...qt]), ys = surf.map(v => v[1]);
        o += `<path d="${poly(surf)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, mix(col, '#ffe0b0', 0.22)], [1, mix(col, '#0a0604', 0.25)]])}" stroke="${INK}" stroke-width="1.5"/><path d="${poly(surf)}" fill="url(#mottle)" opacity="0.5"/>`;
        o += `<path d="${poly([...qe, ...qh.slice().reverse()])}" fill="${mix(col, '#0a0604', 0.3)}" stroke="${INK}" stroke-width="1.5"/>`;
        for (let j = 1; j < NT; j += 2) o += `<path d="M${f1(qe[j][0])} ${f1(qe[j][1])} Q${f1(qe[j][0] + 2)} ${f1((qe[j][1] + qh[j][1]) / 2)} ${f1(qh[j][0])} ${f1(qh[j][1])}" stroke="${j % 4 === 1 ? '#0a0604' : mix(col, '#ffe8c8', 0.3)}" stroke-width="${j % 4 === 1 ? 1.6 : 1.1}" fill="none" opacity="0.55"/>`;
        o += `<path d="M${qe.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" stroke="${mix(col, '#ffe8c8', 0.4)}" stroke-width="1.4" fill="none" opacity="0.5"/>`;
        // the sheet turned down over the blanket's head end, the bolster above it
        // the sheet turned down over the blanket's head end: a soft band across the top of it, the same surface as the
        // blanket (its first stretch), lighter, with the fold's edge drawn along it
        { const m = Math.max(2, Math.round(0.1 / (0.98 - T0) * NT)), band = hullOf([...qe.slice(0, m + 1), ...qb.slice(0, m + 1), ...qt.slice(0, m + 1)]);
          const smq = q => { let d = `M${f1((q[0][0] + q[1][0]) / 2)} ${f1((q[0][1] + q[1][1]) / 2)}`; for (let j2 = 1; j2 <= q.length; j2++) { const a2 = q[j2 % q.length], c2 = q[(j2 + 1) % q.length]; d += ` Q${f1(a2[0])} ${f1(a2[1])} ${f1((a2[0] + c2[0]) / 2)} ${f1((a2[1] + c2[1]) / 2)}`; } return d + ' Z'; };
          o += `<path d="${smq(band)}" fill="#e4dccc" stroke="${INK}" stroke-width="1.2"/>`;
          o += `<path d="M${f1(qe[m][0])} ${f1(qe[m][1])} Q${f1(qt[m][0])} ${f1(qt[m][1] - 2)} ${f1(qb[m][0])} ${f1(qb[m][1])}" stroke="#9a907c" stroke-width="1.2" fill="none" opacity="0.8"/>`; }

        return o; } });
      // a stool by some beds with a cup on it; a chamber pot under one
      if (r() < 0.5) unit(b, [prismN(sd * (RX - 2.25), z + 0.3, 0.16, 8, 0, 0.42, wood, () => [], M('#6a4a2e'))], [], { bias: 0.05 });
      // a curtain on a rail between this bed and the next, half drawn
      if (r() < 0.4) items.push({ d: dist([sd * (RX - 0.4), 1.3, z + 0.85]) + 0.05, draw: () => { const top = [[sd * RX, 2.3, z + 0.85], [sd * (RX - 1.9), 2.3, z + 0.85]], pts = []; for (let j = 0; j <= 10; j++) { const t = j / 10, x = sd * RX - sd * 0.6 * t; pts.push([x, 2.28, z + 0.85 + Math.sin(t * 22) * 0.07]); }
        const q = [...pts, ...pts.slice().reverse().map(([x, y, zz], j) => [x - sd * 0.08 * Math.sin(j), 0.12, zz + 0.04])].map(P); if (q.some(v => !v)) return '';
        let o = `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')} Z" fill="${lin(0, q[0][1], 0, q[q.length - 1][1], [[0, mix('#8a7a5a', '#5a3a30', r() * 0.6)], [1, mix('#4a3a2a', '#2a1a18', r() * 0.6)]])}" stroke="${INK}" stroke-width="1.6"/>`;
        for (let j = 1; j < 10; j++) o += `<path d="M${f1(q[j][0])} ${f1(q[j][1])} L${f1(q[21 - j][0])} ${f1(q[21 - j][1])}" stroke="${j % 2 ? '#14100c' : '#d8c8a0'}" stroke-width="${j % 2 ? 2 : 1.2}" opacity="${j % 2 ? 0.55 : 0.25}"/>`;
        return o + line3(top[0], top[1], 0.02 * pm(top[0]), '#2a2a30'); } });
    }));

    // ---- the far end: the altar on its step, frontal, two candles, the cross; a kneeler
    unit(b, [box(-1.4, 1.4, 0, 0.18, RZ - 1.4, RZ - 0.02, M('#6a645a'), { top: [courses(611, 0.4)] }), box(-0.9, 0.9, 0.18, 1.12, RZ - 0.85, RZ - 0.2, M('#d8d0c0'), { front: [x => { const q = x.proj([[x.umin + 0.1, 0.1], [x.umax - 0.1, 0.1], [x.umax - 0.1, x.vmax - 0.15], [x.umin + 0.1, x.vmax - 0.15]], 0.003); return q ? `<path d="${T.P2(q)}" fill="#7a2a24" stroke="${INK}" stroke-width="${f1(x.lw)}"/>` + x.line(0, 0.15, 0, x.vmax - 0.2, 0.004, x.lw * 3, '#c8a050') + x.line(-0.25, x.vmax * 0.6, 0.25, x.vmax * 0.6, 0.004, x.lw * 3, '#c8a050') : ''; }] })], [], { bias: 0.2 });
    items.push({ d: dist([0, 1.6, RZ - 0.3]) - 0.1, draw: () => { let o = ''; const pw = pm([0, 1.5, RZ - 0.5]);
      for (const x of [-0.6, 0.6]) { const fl = P([x, 1.55, RZ - 0.5]); o += line3([x, 1.12, RZ - 0.5], [x, 1.5, RZ - 0.5], 0.05 * pw, '#f0e6d0'); if (fl) o += `<circle cx="${f1(fl[0])}" cy="${f1(fl[1])}" r="${f1(0.6 * pw)}" fill="${rad(fl[0], fl[1], 0.6 * pw, [[0, '#ffd890', 0.5], [1, '#ffd890', 0]])}"/><ellipse cx="${f1(fl[0])}" cy="${f1(fl[1])}" rx="${f1(0.025 * pw)}" ry="${f1(0.05 * pw * (1 + 0.1 * Math.sin(cam.t * 5 + x)))}" fill="#fff0c0"/>`; }
      o += line3([0, 1.12, RZ - 0.4], [0, 2.3, RZ - 0.4], 0.07 * pw + 2, INK) + line3([0, 1.12, RZ - 0.4], [0, 2.3, RZ - 0.4], 0.07 * pw, '#8a6a3a') + line3([-0.32, 1.95, RZ - 0.4], [0.32, 1.95, RZ - 0.4], 0.07 * pw + 2, INK) + line3([-0.32, 1.95, RZ - 0.4], [0.32, 1.95, RZ - 0.4], 0.07 * pw, '#8a6a3a');
      return o; } });

    // ---- the brazier in the aisle: an iron bowl on three legs, coals, its glow; a stool and a bucket by it
    items.push({ d: dist(BRAZ), draw: () => { const pw = pm(BRAZ), c = P([BRAZ[0], 0.82, BRAZ[2]]); if (!c) return ''; let o = '';
      for (const a of [0.4, 2.5, 4.6]) o += line3([BRAZ[0] + Math.cos(a) * 0.22, 0, BRAZ[2] + Math.sin(a) * 0.22], [BRAZ[0] + Math.cos(a) * 0.12, 0.72, BRAZ[2] + Math.sin(a) * 0.12], 0.03 * pw, '#24242c');
      const rx = 0.3 * pw, ry = 0.09 * pw; o += `<path d="M${f1(c[0] - rx)} ${f1(c[1])} Q${f1(c[0])} ${f1(c[1] + rx * 0.9)} ${f1(c[0] + rx)} ${f1(c[1])} Z" fill="#2a2a32" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${rad(c[0], c[1], rx, [[0, '#fff0a0'], [0.5, '#ff9a40'], [1, '#a8301a']])}" stroke="${INK}" stroke-width="1.4"/>`;
      const r = rng(3); for (let k = 0; k < 14; k++) { const t = (cam.t * 0.4 + r()) % 1, p = P([BRAZ[0] + (r() - 0.5) * 0.3, 0.9 + t * 1.6, BRAZ[2]]); if (p) o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.8 + r())}" fill="#ffd890" opacity="${f1(0.8 * (1 - t))}"/>`; }
      o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(2.4 * pw)}" fill="${rad(c[0], c[1], 2.4 * pw, [[0, '#ff9a40', 0.3], [1, '#ff9a40', 0]])}"/>`;
      return o; } });
    unit(b, [prismN(0.9, 5.0, 0.15, 8, 0, 0.36, wood, () => [x => x.line(x.umin, 0.1, x.umax, 0.1, 0.01, x.lw * 2, '#2a2a30') + x.line(x.umin, 0.3, x.umax, 0.3, 0.01, x.lw * 2, '#2a2a30')], M('#1a2430'))], []);

    // ---- herbs drying from the tie-beams; a lantern over the near end
    for (const [x, z, sd] of [[-1.6, 2.0, 2], [-0.9, 2.0, 4], [0.7, 2.0, 2], [1.5, 2.0, 4], [-1.3, 4.0, 4], [0.4, 4.0, 2], [1.4, 4.0, 4], [-0.6, 6.0, 2], [1.0, 6.0, 4], [-1.4, 8.0, 2]]) sprite('onions', [x, RH - 0.24, z], sd, sd % 2 ? 1 : -1);
    ironLantern([0.35, 2.55, 3.7]);

    // ---- the near left: shelves of jars and bottles, a work table with a mortar, bowls and rolled bandage
    for (const y of [0.95, 1.5, 2.05]) { unit(b, [box(-RX + 0.02, -RX + 0.36, y - 0.04, y, 0.4, 1.95, wood, {})], [], { bias: 0.5 }); shelfGoods(0.5, 1.85, y, -RX + 0.18, Math.round(y * 59), 'z'); }
    unit(b, [box(-2.75, -1.7, 0.82, 0.88, 1.6, 2.4, wood, { top: [x => { let s = ''; const r = rng(8); for (let k = 0; k < 10; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax; s += x.line(u, v, u + 0.2, v + (r() - 0.5) * 0.1, 0.002, x.lw * 0.5, '#2a1a10', 0.6); } return s; }] }),
      box(-2.7, -2.64, 0, 0.82, 1.65, 1.71, wood, {}), box(-1.76, -1.7, 0, 0.82, 1.65, 1.71, wood, {}), box(-2.7, -2.64, 0, 0.82, 2.29, 2.35, wood, {}), box(-1.76, -1.7, 0, 0.82, 2.29, 2.35, wood, {})], [], { bias: 0.2 });
    for (const [kind, x, z, sd] of [['jar', -2.5, 1.9, 2], ['bottle', -2.2, 2.2, 3], ['roll', -1.95, 1.8, 1], ['roll', -2.05, 2.1, 0], ['candles', -2.6, 2.25, 2]]) sprite(kind, [x, 0.88, z], sd, 1);
    items.push({ d: dist([-2.25, 0.9, 1.95]) - 0.2, draw: () => { const c = P([-2.25, 0.88, 1.95]), pw = pm([-2.25, 0.9, 1.95]); if (!c) return ''; const R0 = 0.1 * pw;
      return `<path d="M${f1(c[0] - R0)} ${f1(c[1] - R0 * 1.2)} L${f1(c[0] + R0)} ${f1(c[1] - R0 * 1.2)} L${f1(c[0] + R0 * 0.7)} ${f1(c[1])} L${f1(c[0] - R0 * 0.7)} ${f1(c[1])} Z" fill="#8a8478" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1] - R0 * 1.2)}" rx="${f1(R0)}" ry="${f1(R0 * 0.3)}" fill="#3a4a2a" stroke="${INK}" stroke-width="1.2"/>` + line3([-2.25, 0.98, 1.95], [-2.1, 1.15, 1.95], 0.025 * pw, '#6a5a4a'); } });
    sprite('basket', [-1.4, 0, 1.6], 3, 1); sprite('sack', [-2.9, 0, 2.8], 4, 1);
    // Sister Wenna at her treatment table on the near right, leaning on it
    keeper(WENNA, [-0.55, 0, 3.55]);
    sprite('cat', [1.1, 0, 4.4], 0, -1);
    return { light: [BRAZ[0], 1.6, BRAZ[2]], after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('ward');
module.exports = R;
