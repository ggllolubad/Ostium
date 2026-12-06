// The Guesthouse inside (Cole, 2026-12-05: "The roster", where travellers wait to be taken on; depth first, busy and
// lived in). The building's stone ground floor, 6.4 m across and 8 m deep (town3d.js B.guesthouse), the door behind
// us: low joists overhead, the great hearth in the back wall under its hood with a pot on the crane and boots drying
// before it; the long table down the middle with its benches, travellers sitting at it hooded and cloaked, bowls,
// cups, a candle, bread; a stair going up the left wall to the rooms above; cloaks, a shield and packs on pegs; a
// settle by the fire with a dog asleep; the Hosteller near the stair with his lantern and the guest book.
// Built on room.js. Usage: node art/abbey_mock/interior_guesthouse.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const FIRE = [0.4, 0.6, 7.8];
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const HOST = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_hosteller_room/check.png'));

const R = Room({ seed: 9191, RX: 3.2, RZ: 8.0, RH: 2.7, cam: { z: 0.75, HZ: 500, E: 1.6 },
  lamps: cam => { const fl = 1 + 0.07 * Math.sin(cam.t * 4.3) + 0.04 * Math.sin(cam.t * 7.1); return [{ p: FIRE, k: 2.6 * fl }, { p: [-0.1, 1.15, 4.2], k: 0.9 }, { p: [-2.3, 1.9, 2.2], k: 0.7 }]; },
  build: ctx => {
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, mats, courses, M, face, items, cam, camW, dist, FL, RX, RZ, RH, rng, sprite, keeper, dado, boards, flags, ironLantern, cobwebs } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p), wood = M('#4a3422'), oak = M('#5a3e26');
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const stone = M('#5e584e');

    // ---- the shell: flags, stone walls (the ground floor is stone outside), the joists and boards of the floor above
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#46423a'), [0, 1, 0], [flags('#524c42', 31), x => { const r = rng(2); let s = ''; for (let k = 0; k < 70; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, a = r() * Math.PI; s += x.line(u, v, u + Math.cos(a) * 0.2, v + Math.sin(a) * 0.2, 0.005, x.lw * 0.7, mix('#8a7440', '#c0a860', r()), 0.5); } return s; }]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [-RX, RH, RZ]], stone, [0, 0, -1], [courses(701, 0.3), T.stains]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], stone, [1, 0, 0], [courses(702, 0.3), T.stains]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], stone, [-1, 0, 0], [courses(703, 0.3), T.stains, ctx.win(RZ / 2 - 6.5, 0.9, 0.8, 1.0, { shape: 'rect', lit: false, depth: 0.6 })]),
      face([[-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0], [-RX, RH, 0]], M('#241810'), [0, -1, 0], [boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const c = P([FIRE[0], 1.4, FIRE[2]]); return c ? `<rect width="1600" height="1000" fill="${rad(c[0], c[1], 900, [[0.15, '#05040a', 0], [0.55, '#05040a', 0.3], [1, '#05040a', 0.7]])}"/>` : ''; } });
    ctx.moonShaft(6.1, 6.9, 0.9, 1.9);
    for (const z of [1.2, 2.5, 3.8, 5.1, 6.4, 7.6]) unit(b, [box(-RX, RX, RH - 0.2, RH, z - 0.1, z + 0.1, M('#2a1c12'), { front: [x => x.line(x.umin, 0.06, x.umax, 0.07, 0.005, x.lw * 0.6, '#140c08')] })], [], { bias: 20 });
    cobwebs(RH - 0.2);

    // ---- the hearth in the back wall: stone jambs, a deep opening, the fire, a crane with its pot, the hood above
    const HX0 = -0.75, HX1 = 1.55, HY = 1.2;
    unit(b, [box(HX0 - 0.35, HX0, 0, HY + 0.3, RZ - 0.6, RZ, stone, { front: [courses(711, 0.25)], right: [courses(712, 0.25)] }), box(HX1, HX1 + 0.35, 0, HY + 0.3, RZ - 0.6, RZ, stone, { front: [courses(713, 0.25)], left: [courses(714, 0.25)] }),
      box(HX0 - 0.45, HX1 + 0.45, HY + 0.3, HY + 0.55, RZ - 0.7, RZ, M('#6a5e50'), { front: [x => x.line(x.umin, 0.12, x.umax, 0.12, 0.01, x.lw * 0.8, '#1a120a')], bottom: true }),
      box(HX0 - 0.3, HX1 + 0.3, HY + 0.55, RH, RZ - 0.55, RZ, stone, { front: [courses(715, 0.28)] })], [], { bias: -0.2 });
    items.push({ d: dist([0.4, 0.6, RZ - 0.3]) + 0.1, draw: () => { const q = [[HX0, 0, RZ - 0.02], [HX1, 0, RZ - 0.02], [HX1, HY + 0.3, RZ - 0.02], [HX0, HY + 0.3, RZ - 0.02]].map(P); if (q.some(v => !v)) return ''; const ys = q.map(v => v[1]);
      let o = `<path d="${polyD(q)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#0a0604'], [0.65, '#5a2a10'], [1, '#c8601a']])}"/>`;
      // the logs, the bed of embers, the flames, swaying
      const r = rng(17); for (let k = 0; k < 3; k++) o += line3([HX0 + 0.35 + k * 0.12, 0.1 + k * 0.05, RZ - 0.3], [HX1 - 0.35 - k * 0.1, 0.12 + k * 0.04, RZ - 0.25], 0.12 * pm([0.4, 0.1, RZ]), '#2a1a10');
      const tg = (b0, h, w, sw) => 'M' + [[-w, 0], [-w * 0.8, h * 0.3], [-w * 0.35 + sw * 0.3, h * 0.62], [sw, h], [w * 0.3 + sw * 0.5, h * 0.55], [w * 0.75, h * 0.25], [w, 0]].map(([a, c]) => f1(b0[0] + a) + ' ' + f1(b0[1] - c)).join(' L') + ' Z';
      let fl = ''; for (let k = 0; k < 7; k++) { const u = HX0 + 0.35 + k * (HX1 - HX0 - 0.7) / 6, b0 = P([u, 0.2, RZ - 0.3]); if (!b0) continue; const pw = pm([u, 0.2, RZ]), h = (0.35 + 0.25 * (0.5 + 0.5 * Math.sin(cam.t * (3.5 + r() * 2.5) + k * 1.7))) * pw, w = (0.1 + r() * 0.04) * pw, sw = Math.sin(cam.t * 2.1 + k) * w * 0.7;
        fl += `<path d="${tg(b0, h, w, sw)}" fill="#d8501e" opacity="0.85"/><path d="${tg(b0, h * 0.7, w * 0.65, sw * 0.7)}" fill="#ff9a30"/><path d="${tg(b0, h * 0.4, w * 0.38, sw * 0.4)}" fill="#fff0b0"/>`; }
      o += `<g filter="${K.blur(1.2)}">${fl}</g>`;
      // the crane from the left jamb, the pot on its hook, steam off it
      o += line3([HX0 + 0.05, 1.25, RZ - 0.3], [0.55, 1.25, RZ - 0.3], 0.03 * pm([0, 1.2, RZ]), '#1e1e24') + line3([0.5, 1.25, RZ - 0.3], [0.5, 0.95, RZ - 0.3], 0.015 * pm([0, 1.2, RZ]), '#1e1e24');
      const pc = P([0.5, 0.82, RZ - 0.3]); if (pc) { const R0 = 0.22 * pm([0.5, 0.8, RZ]); o += `<path d="M${f1(pc[0] - R0)} ${f1(pc[1] - R0 * 0.5)} Q${f1(pc[0] - R0 * 1.1)} ${f1(pc[1] + R0 * 0.8)} ${f1(pc[0])} ${f1(pc[1] + R0 * 0.85)} Q${f1(pc[0] + R0 * 1.1)} ${f1(pc[1] + R0 * 0.8)} ${f1(pc[0] + R0)} ${f1(pc[1] - R0 * 0.5)} Z" fill="#1e1e24" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${f1(pc[0])}" cy="${f1(pc[1] - R0 * 0.5)}" rx="${f1(R0)}" ry="${f1(R0 * 0.25)}" fill="#3a2a18" stroke="${INK}" stroke-width="1.2"/><path d="M${f1(pc[0] - R0)} ${f1(pc[1] - R0 * 0.45)} Q${f1(pc[0])} ${f1(pc[1] + R0 * 0.2)} ${f1(pc[0] + R0)} ${f1(pc[1] - R0 * 0.45)}" stroke="#ff9a50" stroke-width="1.6" fill="none" opacity="0.6"/>`;
        for (let k = 0; k < 4; k++) { const t = (cam.t * 0.3 + k / 4) % 1, sp = P([0.5 + Math.sin(t * 6 + k) * 0.06, 0.95 + t * 0.7, RZ - 0.3]); if (sp) o += `<circle cx="${f1(sp[0])}" cy="${f1(sp[1])}" r="${f1((0.06 + t * 0.12) * pm([0.5, 1, RZ]))}" fill="#d8dce8" opacity="${f1(0.25 * (1 - t))}"/>`; } }
      const c = P([0.4, 0.5, RZ - 0.4]); if (c) o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(500)}" fill="${rad(c[0], c[1], 500, [[0, '#ff9a40', 0.32], [0.35, '#ff7a30', 0.12], [1, '#ff7a30', 0]])}"/>`;
      return o; } });
    // boots drying before the fire, a pair of each, and a pail
    for (const [x, z, k] of [[-0.35, 6.7, 0], [0.05, 6.85, 1], [1.2, 6.75, 2]]) items.push({ d: dist([x, 0.2, z]), draw: () => { let o = ''; for (const dx of [0, 0.13]) { const p = P([x + dx, 0, z]), pw = pm([x, 0, z]); if (!p) continue; const h = 0.28 * pw, w = 0.08 * pw;
      o += `<path d="M${f1(p[0] - w * 0.6)} ${f1(p[1] - h)} L${f1(p[0] + w * 0.6)} ${f1(p[1] - h)} L${f1(p[0] + w * 0.6)} ${f1(p[1] - w * 0.6)} L${f1(p[0] + w * 1.7)} ${f1(p[1] - w * 0.4)} L${f1(p[0] + w * 1.8)} ${f1(p[1])} L${f1(p[0] - w * 0.7)} ${f1(p[1])} Z" fill="${['#3a2418', '#4a3020', '#2e2018'][k]}" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(p[0] - w * 0.6)} ${f1(p[1] - h)} L${f1(p[0] + w * 0.6)} ${f1(p[1] - h)}" stroke="#ffb060" stroke-width="1.4" opacity="0.6"/>`; } return o; } });

    // ---- the stair up the left wall to the rooms above: a solid flight, its open side a stepped stringer we see in
    // full, each tread's nosing lit by the fire, the dark under it, a handrail on posts, the hole in the boards above
    { const z0 = 1.9, z1 = 5.6, n = 12, sx0 = -RX, sx1 = -RX + 1.0, rise = RH / n, run = (z1 - z0) / n;
      items.push({ d: dist([sx1, 1.2, (z0 + z1) / 2]) + 0.2, draw: () => { let o = '';
        // the underside's dark wedge and the stringer: a stepped profile on the open side
        const prof = [[sx1, 0, z0]]; for (let k = 0; k < n; k++) { prof.push([sx1, rise * (k + 1), z0 + run * k]); prof.push([sx1, rise * (k + 1), z0 + run * (k + 1)]); } prof.push([sx1, RH, z1], [sx1, RH - 0.35, z1], [sx1, 0, z0 + 0.6]);
        const q = prof.map(P); if (q.some(v => !v)) return ''; const ys = q.map(v => v[1]);
        o += `<path d="${polyD(q)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#2a1c12'], [1, '#4a3220']])}" stroke="${INK}" stroke-width="1.8"/><path d="${polyD(q)}" fill="url(#mottle)" opacity="0.5"/>`;
        // the treads: below the eye we see their tops, above it their nosings
        for (let k = 0; k < n; k++) { const y = rise * (k + 1), za = z0 + run * k, zb = za + run; const top = [[sx0, y, za], [sx1, y, za], [sx1, y, zb], [sx0, y, zb]].map(P), ris = [[sx0, y - rise, za], [sx1, y - rise, za], [sx1, y, za], [sx0, y, za]].map(P);
          if (!ris.some(v => !v)) o += `<path d="${polyD(ris)}" fill="${mix('#3a2818', '#ffb060', 0.06)}" stroke="${INK}" stroke-width="1.2"/>`;
          if (!top.some(v => !v) && y < cam.E) o += `<path d="${polyD(top)}" fill="${mix('#6a4a2e', '#ffb060', 0.12)}" stroke="${INK}" stroke-width="1.2"/>`;
          o += line3([sx0, y, za], [sx1, y, za], 0.02 * pm([sx1, y, za]), '#ffc078', 0.55); }
        // the handrail on its posts
        const pw = pm([sx1, 1.6, 4]); for (let k = 0; k <= 6; k++) { const t = k / 6, zz = z0 + (z1 - z0) * t, yy = RH * t; o += line3([sx1 + 0.03, yy, zz], [sx1 + 0.03, yy + 0.95, zz], 0.035 * pw, '#4a3420'); }
        o += line3([sx1 + 0.03, 0.95, z0], [sx1 + 0.03, RH + 0.5, z1], 0.06 * pw + 2, INK) + line3([sx1 + 0.03, 0.95, z0], [sx1 + 0.03, RH + 0.5, z1], 0.06 * pw, '#6a4a2e');
        return o; } }); }
    // a dog asleep under the stair's foot
    // pegs along the right wall: cloaks hung, a shield, a pack, a coiled rope
    unit(b, [box(RX - 0.06, RX, 1.68, 1.76, 1.2, 5.0, oak, {})], [], { bias: 1 });
    items.push({ d: dist([RX - 0.1, 1.3, 3]) - 0.1, draw: () => { let o = ''; const r = rng(41);
      for (const [z, col] of [[1.6, '#3a4a3a'], [2.25, '#5a3028'], [3.5, '#3a3a4a'], [4.4, '#5a4a30']]) { const top = P([RX - 0.08, 1.72, z]), pw = pm([RX, 1.5, z]); if (!top) continue; const W0 = 0.16 * pw, H0 = 1.05 * pw;
        o += `<path d="M${f1(top[0])} ${f1(top[1])} Q${f1(top[0] - W0 * 1.4)} ${f1(top[1] + H0 * 0.3)} ${f1(top[0] - W0 * 1.8)} ${f1(top[1] + H0)} L${f1(top[0] + W0 * 1.6)} ${f1(top[1] + H0 * 0.98)} Q${f1(top[0] + W0 * 1.3)} ${f1(top[1] + H0 * 0.3)} ${f1(top[0])} ${f1(top[1])} Z" fill="${col}" stroke="${INK}" stroke-width="1.6"/>`;
        for (let k = -1; k <= 1; k++) o += `<path d="M${f1(top[0] + k * W0 * 0.3)} ${f1(top[1] + H0 * 0.1)} Q${f1(top[0] + k * W0)} ${f1(top[1] + H0 * 0.6)} ${f1(top[0] + k * W0 * 1.6)} ${f1(top[1] + H0 * 0.98)}" stroke="#0a0806" stroke-width="1.4" fill="none" opacity="0.5"/>`; }
      const sc = P([RX - 0.06, 1.35, 2.9]), sw = pm([RX, 1.3, 2.9]); if (sc) { const R0 = 0.3 * sw; o += `<ellipse cx="${f1(sc[0])}" cy="${f1(sc[1])}" rx="${f1(R0 * 0.55)}" ry="${f1(R0)}" fill="#6a2a22" stroke="${INK}" stroke-width="1.8"/><ellipse cx="${f1(sc[0])}" cy="${f1(sc[1])}" rx="${f1(R0 * 0.12)}" ry="${f1(R0 * 0.22)}" fill="#6a6a74" stroke="${INK}" stroke-width="1"/><path d="M${f1(sc[0] - R0 * 0.5)} ${f1(sc[1])} L${f1(sc[0] + R0 * 0.5)} ${f1(sc[1])}" stroke="#d8c8a0" stroke-width="${f1(R0 * 0.1)}"/>`; }
      return o; } });
    for (const [x, z, sd] of [[RX - 0.35, 1.8, 3], [RX - 0.3, 4.9, 7]]) sprite('sack', [x, 0, z], sd, -1);

    // ---- the long table down the middle, benches either side, travellers at it, the supper on it
    const TX0 = -0.8, TX1 = 0.6, TZ0 = 2.6, TZ1 = 5.9, TH = 0.76;
    unit(b, [box(TX0, TX1, TH - 0.07, TH, TZ0, TZ1, oak, { top: [x => { let s = ''; for (let k = 1; k < 4; k++) s += x.line(x.umin + k * (x.umax - x.umin) / 4, 0, x.umin + k * (x.umax - x.umin) / 4, x.vmax, 0.002, x.lw * 0.7, '#2a1a10', 0.7); const r = rng(9); for (let k = 0; k < 6; k++) { const p = x.P(x.umin + r() * (x.umax - x.umin), r() * x.vmax, 0.003); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.08 * x.pxm)}" ry="${f1(0.03 * x.pxm)}" fill="#2a1a10" opacity="0.4"/>`; } return s; }] }),
      ...[[TX0 + 0.12, TZ0 + 0.2], [TX1 - 0.12, TZ0 + 0.2], [TX0 + 0.12, TZ1 - 0.2], [TX1 - 0.12, TZ1 - 0.2]].map(([x, z]) => box(x - 0.05, x + 0.05, 0, TH - 0.07, z - 0.05, z + 0.05, wood, {}))], [], { bias: 0 });
    for (const bx of [TX0 - 0.45, TX1 + 0.45]) unit(b, [box(bx - 0.16, bx + 0.16, 0.4, 0.46, TZ0 + 0.1, TZ1 - 0.1, oak, {}), box(bx - 0.04, bx + 0.04, 0, 0.4, TZ0 + 0.3, TZ0 + 0.38, wood, {}), box(bx - 0.04, bx + 0.04, 0, 0.4, TZ1 - 0.38, TZ1 - 0.3, wood, {})], [], { bias: 0.05 });
    // travellers seated on the benches, hooded and cloaked, each its own cloth, one with a cup raised, one asleep on his arms
    const sitter = (x, z, side, col, pose) => items.push({ d: dist([x, 0.8, z]) - 0.05, draw: () => { const s0 = P([x, 0.46, z]), pw = pm([x, 0.8, z]); if (!s0) return ''; const W0 = 0.24 * pw, H0 = 0.78 * pw, lean = pose === 'asleep' ? side * 0.22 * pw : side * 0.05 * pw;
      const hd = [s0[0] + lean, s0[1] - H0 + (pose === 'asleep' ? 0.22 * pw : 0)], g = K.id('tv'), dk = mix(col, '#05040a', 0.6), lt = mix(col, '#ffc888', 0.35);
      K.S.DEFS.push(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset="0.5" stop-color="${col}"/><stop offset="1" stop-color="${dk}"/></linearGradient>`);
      // the body under the cloak, shoulders hunched, the cloak spreading on the bench
      const body = `M${f1(s0[0] - W0 * 1.1)} ${f1(s0[1] + 0.06 * pw)} Q${f1(s0[0] - W0 * 1.25)} ${f1(s0[1] - H0 * 0.45)} ${f1(hd[0] - W0 * 0.95)} ${f1(hd[1] + 0.16 * pw)} Q${f1(hd[0])} ${f1(hd[1] + 0.02 * pw)} ${f1(hd[0] + W0 * 0.95)} ${f1(hd[1] + 0.16 * pw)} Q${f1(s0[0] + W0 * 1.25)} ${f1(s0[1] - H0 * 0.45)} ${f1(s0[0] + W0 * 1.1)} ${f1(s0[1] + 0.06 * pw)} Z`;
      let o = `<path d="${body}" fill="url(#${g})" stroke="${INK}" stroke-width="1.8"/><path d="${body}" fill="url(#mottle)" opacity="0.5"/>`;
      for (let k = -2; k <= 2; k++) o += `<path d="M${f1(hd[0] + k * W0 * 0.25)} ${f1(hd[1] + 0.16 * pw)} Q${f1(s0[0] + k * W0 * 0.55)} ${f1(s0[1] - H0 * 0.35)} ${f1(s0[0] + k * W0 * 0.85)} ${f1(s0[1] + 0.04 * pw)}" stroke="${k % 2 ? '#0a0806' : lt}" stroke-width="${k % 2 ? 1.6 : 1.1}" fill="none" opacity="${k % 2 ? 0.5 : 0.35}"/>`;
      // the arm toward the table, its sleeve and the hand on the board
      const hand = P([x - side * 0.34, TH + 0.04, z + (pose === 'asleep' ? 0 : -0.05)]); if (hand) o += `<path d="M${f1(s0[0] - side * W0 * 0.4)} ${f1(s0[1] - H0 * 0.55)} Q${f1((s0[0] + hand[0]) / 2)} ${f1(hand[1] - 0.02 * pw)} ${f1(hand[0] + side * 0.03 * pw)} ${f1(hand[1] - 0.04 * pw)}" stroke="${INK}" stroke-width="${f1(0.13 * pw + 2)}" fill="none" stroke-linecap="round"/><path d="M${f1(s0[0] - side * W0 * 0.4)} ${f1(s0[1] - H0 * 0.55)} Q${f1((s0[0] + hand[0]) / 2)} ${f1(hand[1] - 0.02 * pw)} ${f1(hand[0] + side * 0.03 * pw)} ${f1(hand[1] - 0.04 * pw)}" stroke="${mix(col, '#000', 0.15)}" stroke-width="${f1(0.13 * pw)}" fill="none" stroke-linecap="round"/><ellipse cx="${f1(hand[0])}" cy="${f1(hand[1] - 0.03 * pw)}" rx="${f1(0.05 * pw)}" ry="${f1(0.035 * pw)}" fill="#c08a70" stroke="${INK}" stroke-width="1.1"/>`;
      // the hood, its opening, the face half lit by the candle
      const hood = `M${f1(hd[0] - W0 * 0.62)} ${f1(hd[1] + 0.13 * pw)} Q${f1(hd[0] - W0 * 0.75)} ${f1(hd[1] - 0.14 * pw)} ${f1(hd[0] - side * W0 * 0.1)} ${f1(hd[1] - 0.2 * pw)} Q${f1(hd[0] + W0 * 0.75)} ${f1(hd[1] - 0.14 * pw)} ${f1(hd[0] + W0 * 0.62)} ${f1(hd[1] + 0.13 * pw)} Z`;
      o += `<path d="${hood}" fill="${mix(col, '#ffc888', 0.15)}" stroke="${INK}" stroke-width="1.6"/><path d="${hood}" fill="url(#mottle)" opacity="0.5"/>`;
      if (pose !== 'asleep') { const fx = hd[0] - side * W0 * 0.12, fy = hd[1] - 0.02 * pw, fw = W0 * 0.42;
        o += `<path d="M${f1(fx - fw)} ${f1(fy + 0.09 * pw)} Q${f1(fx - fw * 1.05)} ${f1(fy - 0.08 * pw)} ${f1(fx)} ${f1(fy - 0.1 * pw)} Q${f1(fx + fw * 1.05)} ${f1(fy - 0.08 * pw)} ${f1(fx + fw)} ${f1(fy + 0.09 * pw)} Z" fill="#140c08"/>`;
        o += `<path d="M${f1(fx - side * fw * 0.1)} ${f1(fy - 0.05 * pw)} Q${f1(fx - side * fw * 0.75)} ${f1(fy)} ${f1(fx - side * fw * 0.35)} ${f1(fy + 0.08 * pw)} L${f1(fx - side * fw * 0.05)} ${f1(fy + 0.08 * pw)} Z" fill="#b8806a" stroke="${INK}" stroke-width="0.9"/><path d="M${f1(fx - side * fw * 0.55)} ${f1(fy - 0.01 * pw)} l${f1(-side * 0.03 * pw)} ${f1(0.025 * pw)}" stroke="${INK}" stroke-width="1.1"/>`;
        if (k_beard(col)) o += `<path d="M${f1(fx - side * fw * 0.5)} ${f1(fy + 0.05 * pw)} Q${f1(fx - side * fw * 0.3)} ${f1(fy + 0.12 * pw)} ${f1(fx)} ${f1(fy + 0.08 * pw)}" stroke="#4a3a2a" stroke-width="${f1(0.03 * pw)}" fill="none"/>`; }
      o += `<path d="${hood.split(' Q')[0]} Q${hood.split(' Q')[1]}" stroke="#ffb060" stroke-width="1.6" fill="none" opacity="0.6"/>`;
      if (pose === 'cup') { const c = P([x - side * 0.25, TH + 0.12, z - 0.12]); if (c) o += `<path d="M${f1(c[0] - 0.045 * pw)} ${f1(c[1])} L${f1(c[0] + 0.045 * pw)} ${f1(c[1])} L${f1(c[0] + 0.035 * pw)} ${f1(c[1] + 0.11 * pw)} L${f1(c[0] - 0.035 * pw)} ${f1(c[1] + 0.11 * pw)} Z" fill="#6a5a44" stroke="${INK}" stroke-width="1.2"/>`; }
      return o; } });
    const k_beard = col => col === '#4a5a3a' || col === '#5a4a32';
    for (const [x, z, dir, sd] of [[TX1 + 0.62, 4.3, -1, 0], [TX1 + 0.62, 5.5, -1, 5], [TX0 - 0.62, 4.1, 1, 3], [TX0 - 0.62, 5.5, 1, 2]]) sprite('traveller', [x, 0, z], 3000 + sd, dir);
    // the supper: bowls, cups, a jug, a loaf, a candle in the middle
    for (const [kind, x, z, sd] of [['candles', -0.1, 4.25, 1], ['jar', 0.2, 3.6, 2], ['cheese', -0.45, 4.9, 1], ['roll', 0.3, 5.3, 3], ['bottle', -0.5, 3.2, 4], ['jar', 0.35, 4.6, 5]]) sprite(kind, [x, TH, z], sd, 1);
    items.push({ d: dist([-0.1, TH, 4]) - 0.3, draw: () => { let o = ''; for (const [x, z] of [[0.35, 3.3], [0.4, 4.9], [-0.6, 4.1], [-0.6, 5.5]]) { const c = P([x, TH + 0.01, z]), pw = pm([x, TH, z]); if (!c) continue; o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.13 * pw)}" ry="${f1(0.05 * pw)}" fill="#6a4a2e" stroke="${INK}" stroke-width="1.2"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1] - 0.008 * pw)}" rx="${f1(0.09 * pw)}" ry="${f1(0.03 * pw)}" fill="#8a6a3a"/>`; }
      const lf = P([-0.25, TH + 0.04, 3.9]), lw = pm([0, TH, 4]); if (lf) o += `<ellipse cx="${f1(lf[0])}" cy="${f1(lf[1])}" rx="${f1(0.15 * lw)}" ry="${f1(0.07 * lw)}" fill="#a86a30" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(lf[0] - 0.06 * lw)} ${f1(lf[1] - 0.03 * lw)} l${f1(0.04 * lw)} ${f1(0.05 * lw)} M${f1(lf[0] + 0.02 * lw)} ${f1(lf[1] - 0.04 * lw)} l${f1(0.04 * lw)} ${f1(0.05 * lw)}" stroke="#f0c880" stroke-width="1.4"/>`;
      return o; } });
    // a settle by the fire with a dog asleep before it (the cat sprite curled will do for a hound? no: a dog of its own shape)
    unit(b, [box(1.95, 2.95, 0.42, 0.48, 6.4, 6.85, oak, {}), box(1.95, 2.95, 0.48, 1.4, 6.8, 6.88, oak, { front: [x => { let s = ''; for (let k = 1; k < 5; k++) s += x.line(x.umin + k * (x.umax - x.umin) / 5, 0, x.umin + k * (x.umax - x.umin) / 5, x.vmax, 0.003, x.lw * 0.7, '#1a100a', 0.7); return s; }] }), box(1.95, 2.02, 0, 1.0, 6.4, 6.88, oak, {}), box(2.88, 2.95, 0, 1.0, 6.4, 6.88, oak, {})], [], { bias: 0.1 });
    items.push({ d: dist([-1.7, 0.1, 6.5]), draw: () => { const c = P([-1.7, 0, 6.5]), pw = pm([-1.7, 0, 6.5]); if (!c) return ''; const W0 = 0.45 * pw, H0 = 0.2 * pw;
      return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(W0 * 1.1)}" ry="${f1(H0 * 0.35)}" fill="#05040a" opacity="0.45"/><path d="M${f1(c[0] - W0)} ${f1(c[1])} Q${f1(c[0] - W0 * 0.9)} ${f1(c[1] - H0 * 1.4)} ${f1(c[0])} ${f1(c[1] - H0 * 1.5)} Q${f1(c[0] + W0 * 0.8)} ${f1(c[1] - H0 * 1.3)} ${f1(c[0] + W0 * 0.9)} ${f1(c[1])} Z" fill="#6a4a30" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(c[0] + W0 * 0.5)} ${f1(c[1] - H0 * 0.2)} Q${f1(c[0] + W0 * 1.05)} ${f1(c[1] - H0 * 1.1)} ${f1(c[0] + W0 * 1.25)} ${f1(c[1] - H0 * 0.3)} Q${f1(c[0] + W0 * 1.15)} ${f1(c[1] + H0 * 0.1)} ${f1(c[0] + W0 * 0.6)} ${f1(c[1])} Z" fill="#5a3c26" stroke="${INK}" stroke-width="1.4"/><path d="M${f1(c[0] + W0 * 0.85)} ${f1(c[1] - H0 * 0.9)} q${f1(-W0 * 0.1)} ${f1(-H0 * 0.6)} ${f1(-W0 * 0.25)} ${f1(-H0 * 0.1)}" fill="#3a2818" stroke="${INK}" stroke-width="1.2"/><path d="M${f1(c[0] - W0 * 0.7)} ${f1(c[1] - H0 * 0.9)} Q${f1(c[0])} ${f1(c[1] - H0 * 1.4)} ${f1(c[0] + W0 * 0.6)} ${f1(c[1] - H0 * 1.0)}" stroke="#ffb060" stroke-width="1.8" fill="none" opacity="0.55"/><path d="M${f1(c[0] - W0)} ${f1(c[1] - H0 * 0.1)} q${f1(-W0 * 0.25)} ${f1(H0 * 0.1)} ${f1(-W0 * 0.3)} ${f1(-H0 * 0.4)}" stroke="#6a4a30" stroke-width="${f1(H0 * 0.3)}" fill="none" stroke-linecap="round"/>`; } });
    // a lantern over the table, the Hosteller by the stair foot with his own
    ironLantern([-0.1, 2.05, 4.0]);
    keeper(HOST, [1.95, 0, 3.4]);
    return { light: [FIRE[0], 1.2, FIRE[2] - 0.5], after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('guest');
module.exports = R;
