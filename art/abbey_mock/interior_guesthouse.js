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
  lamps: cam => { const fl = 1 + 0.07 * Math.sin(cam.t * 4.3) + 0.04 * Math.sin(cam.t * 7.1); return [{ p: FIRE, k: 2.6 * fl }, { p: [-0.1, 1.15, 3.5], k: 0.9 }, { p: [2.05, 1.0, 4.85], k: 0.6 }, { p: [-2.6, 3.0, 7.6], k: 0.6 }]; },
  build: ctx => {
    ctx.b.stone = 'rubble';   // the same stone as the building outside (town3d.js)
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, mats, courses, M, face, items, cam, camW, dist, FL, RX, RZ, RH, rng, sprite, keeper, dado, boards, flags, ironLantern, cobwebs } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p), wood = M('#4a3422'), oak = M('#5a3e26');
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const stone = M('#5e584e'), CRX = {};

    // ---- the shell: flags, stone walls (the ground floor is stone outside), the joists and boards of the floor above
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#46423a'), [0, 1, 0], [flags('#524c42', 31), x => { const r = rng(2); let s = ''; for (let k = 0; k < 70; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, a = r() * Math.PI; s += x.line(u, v, u + Math.cos(a) * 0.2, v + Math.sin(a) * 0.2, 0.005, x.lw * 0.7, mix('#8a7440', '#c0a860', r()), 0.5); } return s; }]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [-RX, RH, RZ]], stone, [0, 0, -1], [courses(701, 0.3), x => T.stains({ ...x, pxm: Math.min(x.pxm, 8) })]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], stone, [1, 0, 0], [courses(702, 0.3), x => T.stains({ ...x, pxm: Math.min(x.pxm, 8) })]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], stone, [-1, 0, 0], [courses(703, 0.3), x => T.stains({ ...x, pxm: Math.min(x.pxm, 8) }), ctx.win(RZ / 2 - 6.5, 0.9, 0.8, 1.0, { shape: 'rect', lit: false, depth: 0.6 })]),
      face([[-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0], [-RX, RH, 0]], M('#241810'), [0, -1, 0], [boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const c = P([FIRE[0], 1.4, FIRE[2]]); return c ? `<rect width="1600" height="1000" fill="${rad(c[0], c[1], 900, [[0.15, '#05040a', 0], [0.55, '#05040a', 0.3], [1, '#05040a', 0.7]])}"/>` : ''; } });
    ctx.moonShaft(6.1, 6.9, 0.9, 1.9);
    // the joists, cut short round the stairwell in the back left corner (x -RX..-1.6, z 5.2 to the back wall: headroom over
    // the upper half of the flight), the joist at 5.1 its header, a trimmer along its open side
    const SW = [-RX, -1.6, 5.2, RZ];
    for (const z of [1.2, 2.5, 3.8, 5.1, 6.4, 7.6]) unit(b, [box(z > SW[2] && z < SW[3] ? SW[1] : -RX, RX, RH - 0.2, RH, z - 0.1, z + 0.1, M('#2a1c12'), { front: [x => x.line(x.umin, 0.06, x.umax, 0.07, 0.005, x.lw * 0.6, '#140c08')] })], [], { bias: 20 });
    unit(b, [box(SW[1] - 0.12, SW[1], RH - 0.22, RH, SW[2] - 0.1, SW[3], M('#2a1c12'), {})], [], { bias: 19 });
    // the opening: the floorboards above cut away. Through it the upper storey's back wall rises (studs and daub), a
    // guest-room door at the stair head standing open, candlelight pouring out and down the flight; the left wall up
    // there in shadow. Anything of the stair above the boards is clipped to this hole (swclip), so the rail and its
    // newel run up into the opening and not through the ceiling.
    items.push({ d: 999.3, draw: () => { const q = [[SW[0], RH, SW[2]], [SW[1], RH, SW[2]], [SW[1], RH, SW[3]], [SW[0], RH, SW[3]]].map(P); if (q.some(v => !v)) return '';
      K.S.DEFS.push(`<clipPath id="swclip"><path d="${polyD(q)}"/></clipPath>`);
      const UY = RH + 2.6, ZB = RZ - 0.01, X0 = -RX + 0.01, DX0 = -2.95, DX1 = -2.2, DH = RH + 1.95;
      let o = `<path d="${polyD(q)}" fill="#0a0708"/>`, g = '';
      const lw = [[X0, RH, SW[2] - 0.2], [X0, RH, ZB], [X0, UY, ZB], [X0, UY, SW[2] - 0.2]].map(P);
      if (!lw.some(v => !v)) g += `<path d="${polyD(lw)}" fill="#3a3024"/><path d="${polyD(lw)}" fill="url(#mottle)" opacity="0.6"/>`;
      for (let z = SW[2]; z < ZB; z += 0.6) g += line3([X0, RH, z], [X0, UY, z], 0.09 * pm([X0, RH, z]), '#1e140c');
      const bw = [[X0, RH, ZB], [SW[1] + 0.3, RH, ZB], [SW[1] + 0.3, UY, ZB], [X0, UY, ZB]].map(P);
      if (!bw.some(v => !v)) { const c = P([(DX0 + DX1) / 2, RH + 0.5, ZB]); g += `<path d="${polyD(bw)}" fill="#6a5a44"/><path d="${polyD(bw)}" fill="url(#mottle)" opacity="0.6"/>`;
        if (c) g += `<path d="${polyD(bw)}" fill="${rad(c[0], c[1], 260, [[0, '#ffc070', 0.85], [0.45, '#e08838', 0.4], [1, '#000', 0.3]])}"/>`; }
      for (const x of [-RX + 0.1, DX0 - 0.06, DX1 + 0.06, SW[1] + 0.2]) g += line3([x, RH, ZB], [x, UY, ZB], 0.09 * pm([x, RH, ZB]), '#2a1c12');
      g += line3([X0, RH + 0.05, ZB], [SW[1] + 0.3, RH + 0.05, ZB], 0.1 * pm([-2.4, RH, ZB]), '#2a1c12');
      // the open door: the room beyond lit, the leaf swung in against the room's side, a bed's end in there
      const dq = [[DX0, RH + 0.02, ZB], [DX1, RH + 0.02, ZB], [DX1, DH, ZB], [DX0, DH, ZB]].map(P);
      if (!dq.some(v => !v)) { const ys = dq.map(v => v[1]); g += `<path d="${polyD(dq)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#ffe0a0'], [0.5, '#ffb860'], [1, '#c86a28']])}" stroke="${INK}" stroke-width="1.6"/>`;
        const lq = [[DX0, RH + 0.03, ZB], [DX0 + 0.35, RH + 0.03, ZB + 0.65], [DX0 + 0.35, DH - 0.04, ZB + 0.65], [DX0, DH - 0.04, ZB]].map(P);
        if (!lq.some(v => !v)) g += `<path d="${polyD(lq)}" fill="#4a3220" stroke="${INK}" stroke-width="1.4"/>`;
        const bq = [[DX1 - 0.05, RH + 0.03, ZB + 0.9], [DX1 - 0.05, RH + 0.5, ZB + 0.9], [DX1 - 0.4, RH + 0.5, ZB + 0.9], [DX1 - 0.4, RH + 0.03, ZB + 0.9]].map(P);
        if (!bq.some(v => !v)) g += `<path d="${polyD(bq)}" fill="#6a4a2e" stroke="${INK}" stroke-width="1.2" opacity="0.8"/>`;
        g += line3([DX0, RH + 0.01, ZB], [DX1, RH + 0.01, ZB], 0.05 * pm([DX0, RH, ZB]), '#2a1c12'); }
      o += `<g clip-path="url(#swclip)">${g}</g>`;
      // the cut board ends along the hole's open side and its header, lit from above
      o += line3([SW[1], RH - 0.005, SW[2]], [SW[1], RH - 0.005, SW[3]], 0.025 * pm([SW[1], RH, 6.5]), '#ffb060', 0.6) + line3([SW[0], RH - 0.005, SW[2]], [SW[1], RH - 0.005, SW[2]], 0.025 * pm([-2.4, RH, SW[2]]), '#ffb060', 0.45);
      return o; } });
    // the light falling down through the hole onto the upper flight
    items.push({ d: dist([-2.7, 2.0, 7.0]) - 0.6, draw: () => { const q = [[-RX, RH, 6.4], [-2.15, RH, 6.4], [-2.15, 1.6, 7.9], [-RX, 1.6, 7.9]].map(P); if (q.some(v => !v)) return ''; const ys = q.map(v => v[1]);
      return `<path d="${polyD(q)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#ffb060', 0.4], [1, '#ffb060', 0.08]])}" filter="${K.blur(5)}"/>`; } });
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
    // ---- the hearth's working life: a hearthstone lit in front, iron andirons with a spit across them, a log stack by the
    // left jamb, ladles, a skillet and a gridiron hung from hooks on the mantel, a kettle on its trivet, the bread oven's
    // iron door in the chimney breast, soot licked up the breast above the opening
    items.push({ d: dist([0.4, 0.01, RZ - 1.1]) + 0.4, draw: () => { const q = [[HX0 - 0.3, 0.004, RZ - 1.4], [HX1 + 0.3, 0.004, RZ - 1.4], [HX1 + 0.3, 0.004, RZ - 0.6], [HX0 - 0.3, 0.004, RZ - 0.6]].map(P); if (q.some(v => !v)) return '';
      const c = P([0.4, 0, RZ - 0.8]); return `<path d="${polyD(q)}" fill="#3a2e26" stroke="${INK}" stroke-width="1.4"/>` + (c ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(1.4 * pm([0.4, 0, RZ - 0.8]))}" ry="${f1(0.3 * pm([0.4, 0, RZ - 0.8]))}" fill="${rad(c[0], c[1], 1.4 * pm([0.4, 0, RZ - 0.8]), [[0, '#ff9a40', 0.45], [1, '#ff9a40', 0]])}"/>` : '')
        + (() => { let o = ''; const r = rng(66); for (let k = 0; k < 30; k++) { const p = P([HX0 + r() * (HX1 - HX0), 0.006, RZ - 0.6 - r() * 0.6]); if (p) o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.8 + r() * 1.4)}" fill="${r() < 0.2 ? '#ff8a40' : '#5a504a'}" opacity="0.8"/>`; } return o; })(); } });
    items.push({ d: dist([0.4, 0.4, RZ - 0.55]) - 0.05, draw: () => { let o = ''; const pw = pm([0.4, 0.4, RZ - 0.5]), iron = '#1e1e24';
      for (const x of [HX0 + 0.3, HX1 - 0.3]) { o += line3([x, 0, RZ - 0.55], [x, 0.42, RZ - 0.55], 0.035 * pw + 2, INK) + line3([x, 0, RZ - 0.55], [x, 0.42, RZ - 0.55], 0.035 * pw, iron);
        o += line3([x - 0.1, 0.01, RZ - 0.55], [x + 0.1, 0.01, RZ - 0.55], 0.03 * pw, iron); const kn = P([x, 0.45, RZ - 0.55]); if (kn) o += `<circle cx="${f1(kn[0])}" cy="${f1(kn[1])}" r="${f1(0.04 * pw)}" fill="#3a3a44" stroke="${INK}" stroke-width="1.2"/><path d="M${f1(kn[0] - 0.02 * pw)} ${f1(kn[1] - 0.03 * pw)} q${f1(0.02 * pw)} ${f1(-0.02 * pw)} ${f1(0.04 * pw)} 0" stroke="#ffb060" stroke-width="1.2" fill="none"/>`; }
      o += line3([HX0 + 0.1, 0.4, RZ - 0.55], [HX1 + 0.05, 0.4, RZ - 0.55], 0.022 * pw, iron);   // the spit
      const ck = P([HX1 + 0.1, 0.4, RZ - 0.55]); if (ck) o += `<path d="M${f1(ck[0])} ${f1(ck[1])} l${f1(0.06 * pw)} 0 l0 ${f1(0.1 * pw)}" stroke="${iron}" stroke-width="${f1(0.02 * pw)}" fill="none"/>`;
      // a fowl on the spit, browned, dripping
      const fw = P([0.45, 0.4, RZ - 0.55]); if (fw) { const R0 = 0.13 * pw; o += `<ellipse cx="${f1(fw[0])}" cy="${f1(fw[1] + R0 * 0.15)}" rx="${f1(R0 * 1.3)}" ry="${f1(R0 * 0.85)}" fill="${rad(fw[0] - R0 * 0.4, fw[1] - R0 * 0.3, R0 * 1.4, [[0, '#e8a050'], [0.6, '#a85a20'], [1, '#5a2a10']])}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${f1(fw[0] - R0 * 0.5)}" cy="${f1(fw[1] - R0 * 0.2)}" rx="${f1(R0 * 0.35)}" ry="${f1(R0 * 0.15)}" fill="#fff0c0" opacity="0.5"/>`;
        for (const dx of [-0.9, 1.0]) o += `<path d="M${f1(fw[0] + dx * R0 * 1.2)} ${f1(fw[1] + R0 * 0.3)} l${f1(dx * R0 * 0.4)} ${f1(R0 * 0.25)}" stroke="#7a3a1a" stroke-width="${f1(R0 * 0.25)}" stroke-linecap="round"/>`;
        o += `<circle cx="${f1(fw[0])}" cy="${f1(fw[1] + R0 * 1.3 + ((cam.t * 30) % 20))}" r="1.4" fill="#ffd080" opacity="0.8"/>`; }
      return o; } });
    // the log stack against the left jamb, ends toward us
    items.push({ d: dist([HX0 - 0.75, 0.3, RZ - 0.4]) - 0.1, draw: () => { let o = ''; const r = rng(12);
      for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - (row > 2 ? 1 : 0); k++) { const x = HX0 - 1.05 + k * 0.17 + (row % 2) * 0.08, y = 0.08 + row * 0.15, p = P([x, y, RZ - 0.05 - (k % 2) * 0.03]), pw = pm([x, y, RZ]); if (!p) continue; const R0 = (0.07 + r() * 0.015) * pw;
        o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(R0)}" ry="${f1(R0 * 0.95)}" fill="${mix('#c8a070', '#8a6a44', r())}" stroke="${INK}" stroke-width="1.3"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(R0 * 0.55)}" ry="${f1(R0 * 0.5)}" fill="none" stroke="#7a5a38" stroke-width="0.9"/><path d="M${f1(p[0] - R0 * 0.6)} ${f1(p[1] - R0 * 0.75)} A${f1(R0)} ${f1(R0)} 0 0 1 ${f1(p[0] + R0 * 0.7)} ${f1(p[1] - R0 * 0.7)}" stroke="#4a3220" stroke-width="${f1(R0 * 0.25)}" fill="none"/>`; }
      return o; } });
    // ladles, a skillet and a gridiron on hooks under the mantel shelf; a kettle on its trivet by the right jamb
    items.push({ d: dist([0.4, HY + 0.2, RZ - 0.75]) - 0.2, draw: () => { let o = ''; const pw = pm([0.4, 1.3, RZ - 0.75]), iron = '#24242c';
      for (const [x, len, kind] of [[HX0 - 0.15, 0.42, 'ladle'], [HX0 + 0.2, 0.34, 'fork'], [HX1 - 0.25, 0.5, 'skillet'], [HX1 + 0.15, 0.4, 'grid']]) { const top = [x, HY + 0.28, RZ - 0.72], bot = [x, HY + 0.28 - len, RZ - 0.72]; o += line3(top, bot, 0.018 * pw, iron);
        const b2 = P(bot); if (!b2) continue;
        if (kind === 'ladle') o += `<ellipse cx="${f1(b2[0])}" cy="${f1(b2[1] + 0.03 * pw)}" rx="${f1(0.055 * pw)}" ry="${f1(0.04 * pw)}" fill="#3a3a44" stroke="${INK}" stroke-width="1.2"/>`;
        if (kind === 'fork') o += `<path d="M${f1(b2[0] - 0.03 * pw)} ${f1(b2[1])} l0 ${f1(0.08 * pw)} M${f1(b2[0] + 0.03 * pw)} ${f1(b2[1])} l0 ${f1(0.08 * pw)} M${f1(b2[0] - 0.03 * pw)} ${f1(b2[1])} l${f1(0.06 * pw)} 0" stroke="${iron}" stroke-width="${f1(0.012 * pw)}"/>`;
        if (kind === 'skillet') o += `<ellipse cx="${f1(b2[0])}" cy="${f1(b2[1] + 0.12 * pw)}" rx="${f1(0.12 * pw)}" ry="${f1(0.13 * pw)}" fill="#1e1e24" stroke="${INK}" stroke-width="1.4"/><path d="M${f1(b2[0] - 0.09 * pw)} ${f1(b2[1] + 0.06 * pw)} A${f1(0.12 * pw)} ${f1(0.13 * pw)} 0 0 1 ${f1(b2[0] + 0.05 * pw)} ${f1(b2[1] + 0.01 * pw)}" stroke="#ff9a50" stroke-width="1.4" fill="none" opacity="0.7"/>`;
        if (kind === 'grid') { o += `<rect x="${f1(b2[0] - 0.1 * pw)}" y="${f1(b2[1])}" width="${f1(0.2 * pw)}" height="${f1(0.18 * pw)}" fill="none" stroke="${iron}" stroke-width="${f1(0.014 * pw)}"/>`; for (let k = 1; k < 4; k++) o += `<path d="M${f1(b2[0] - 0.1 * pw + k * 0.05 * pw)} ${f1(b2[1])} l0 ${f1(0.18 * pw)}" stroke="${iron}" stroke-width="${f1(0.01 * pw)}"/>`; } }
      // the kettle on its trivet
      const kt = P([HX1 + 0.75, 0.0, RZ - 0.7]), kw = pm([HX1 + 0.75, 0.2, RZ - 0.7]); if (kt) { const R0 = 0.13 * kw; o += line3([HX1 + 0.65, 0, RZ - 0.7], [HX1 + 0.7, 0.15, RZ - 0.7], 0.015 * kw, iron) + line3([HX1 + 0.85, 0, RZ - 0.7], [HX1 + 0.8, 0.15, RZ - 0.7], 0.015 * kw, iron);
        o += `<path d="M${f1(kt[0] - R0)} ${f1(kt[1] - 0.17 * kw)} Q${f1(kt[0] - R0 * 1.15)} ${f1(kt[1] - 0.33 * kw)} ${f1(kt[0])} ${f1(kt[1] - 0.36 * kw)} Q${f1(kt[0] + R0 * 1.15)} ${f1(kt[1] - 0.33 * kw)} ${f1(kt[0] + R0)} ${f1(kt[1] - 0.17 * kw)} Z" fill="#2a2a32" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(kt[0] + R0 * 0.9)} ${f1(kt[1] - 0.26 * kw)} l${f1(0.12 * kw)} ${f1(-0.08 * kw)}" stroke="#2a2a32" stroke-width="${f1(0.03 * kw)}" stroke-linecap="round"/><path d="M${f1(kt[0] - R0 * 0.7)} ${f1(kt[1] - 0.33 * kw)} Q${f1(kt[0])} ${f1(kt[1] - 0.5 * kw)} ${f1(kt[0] + R0 * 0.7)} ${f1(kt[1] - 0.33 * kw)}" stroke="#2a2a32" stroke-width="${f1(0.015 * kw)}" fill="none"/><path d="M${f1(kt[0] - R0 * 0.9)} ${f1(kt[1] - 0.22 * kw)} Q${f1(kt[0] - R0)} ${f1(kt[1] - 0.3 * kw)} ${f1(kt[0] - R0 * 0.4)} ${f1(kt[1] - 0.34 * kw)}" stroke="#ff9a50" stroke-width="1.4" fill="none" opacity="0.6"/>`; }
      return o; } });
    // the bread oven's iron door in the breast to the right of the opening, and the soot up the breast
    items.push({ d: dist([HX1 + 0.2, 1.0, RZ - 0.6]) - 0.25, draw: () => { let o = ''; const dq = [[HX1 + 0.05, 0.75, RZ - 0.605], [HX1 + 0.3, 0.75, RZ - 0.605], [HX1 + 0.3, 1.02, RZ - 0.605], [HX1 + 0.05, 1.02, RZ - 0.605]].map(P);
      if (!dq.some(v => !v)) { o += `<path d="${polyD(dq)}" fill="#2a2a32" stroke="${INK}" stroke-width="1.6"/>` + line3([HX1 + 0.08, 0.88, RZ - 0.61], [HX1 + 0.27, 0.88, RZ - 0.61], 1.4, '#4a4a54'); const h = P([HX1 + 0.26, 0.88, RZ - 0.61]); if (h) o += `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="3" fill="none" stroke="#5a5a64" stroke-width="1.6"/>`; }
      const sq = [[HX0 - 0.2, HY + 0.56, RZ - 0.552], [HX1 + 0.2, HY + 0.56, RZ - 0.552], [HX1 - 0.1, RH, RZ - 0.552], [HX0 + 0.1, RH, RZ - 0.552]].map(P);
      if (!sq.some(v => !v)) o += `<path d="${polyD(sq)}" fill="${lin(0, sq[0][1], 0, sq[2][1], [[0, '#0a0806', 0.7], [1, '#0a0806', 0.15]])}"/>`;
      return o; } });
    // boots drying before the fire, a pair of each, and a pail
    for (const [x, z, k] of [[-0.35, 6.7, 0], [0.05, 6.85, 1], [1.2, 6.75, 2]]) items.push({ d: dist([x, 0.2, z]), draw: () => { let o = ''; for (const dx of [0, 0.13]) { const p = P([x + dx, 0, z]), pw = pm([x, 0, z]); if (!p) continue; const h = 0.28 * pw, w = 0.08 * pw;
      o += `<path d="M${f1(p[0] - w * 0.6)} ${f1(p[1] - h)} L${f1(p[0] + w * 0.6)} ${f1(p[1] - h)} L${f1(p[0] + w * 0.6)} ${f1(p[1] - w * 0.6)} L${f1(p[0] + w * 1.7)} ${f1(p[1] - w * 0.4)} L${f1(p[0] + w * 1.8)} ${f1(p[1])} L${f1(p[0] - w * 0.7)} ${f1(p[1])} Z" fill="${['#3a2418', '#4a3020', '#2e2018'][k]}" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(p[0] - w * 0.6)} ${f1(p[1] - h)} L${f1(p[0] + w * 0.6)} ${f1(p[1] - h)}" stroke="#ffb060" stroke-width="1.4" opacity="0.6"/>`; } return o; } });

    // ---- the stair up the left wall to the rooms above: a solid flight, its open side a stepped stringer we see in
    // full, each tread's nosing lit by the fire, the dark under it, a handrail on posts, the hole in the boards above
    { const z0 = 4.15, z1 = 7.9, n = 12, sx0 = -RX, sx1 = -RX + 1.0, rise = RH / n, run = (z1 - z0) / n;
      items.push({ d: dist([sx1, 1.2, (z0 + z1) / 2]) + 21, draw: () => { let o = '';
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
        // (a piece above the boards shows only through the hole: split at RH, the upper part clipped to it)
        const seg = (a, c, w, col) => { if (a[1] <= RH && c[1] <= RH) return line3(a, c, w, col); const t = (RH - a[1]) / (c[1] - a[1]), m = a.map((v, i) => v + (c[i] - v) * Math.max(0, Math.min(1, t)));
          return (a[1] < RH ? line3(a, m, w, col) : '') + `<g clip-path="url(#swclip)">${line3(a[1] < RH ? m : a, c, w, col)}</g>`; };
        const pw = pm([sx1, 1.6, 4]); for (let k = 0; k <= 6; k++) { const t = k / 6, zz = z0 + (z1 - z0) * t, yy = RH * t; o += seg([sx1 + 0.03, yy, zz], [sx1 + 0.03, yy + 0.95, zz], 0.035 * pw, '#4a3420'); }
        o += seg([sx1 + 0.03, 0.95, z0], [sx1 + 0.03, RH + 0.95, z1], 0.06 * pw + 2, INK) + seg([sx1 + 0.03, 0.95, z0], [sx1 + 0.03, RH + 0.95, z1], 0.06 * pw, '#6a4a2e');
        return o; } }); }
    // a dog asleep under the stair's foot
    // pegs along the right wall: cloaks hung, a shield, a pack, a coiled rope
    unit(b, [box(RX - 0.06, RX, 1.68, 1.76, 3.55, 5.45, oak, {})], [], { bias: 1 });
    for (const [z, sd] of [[3.85, 0], [4.45, 3], [5.1, 2]]) { ctx.sprite('cloak', [RX - 0.12, 1.74, z], sd, 1); items.push({ d: dist([RX, 1.74, z]) - 0.2, draw: () => line3([RX, 1.72, z], [RX - 0.12, 1.75, z], 0.03 * pm([RX, 1.7, z]), '#4a3420') }); }
    items.push({ d: dist([2.6, 1.3, RZ - 0.1]) - 0.1, draw: () => { let o = '';
      // a traveller's heater shield hung on the back wall by its strap: faded paint, a bend across it, the edge battered
      const sc = P([2.6, 1.45, RZ - 0.05]), sw = pm([2.6, 1.3, RZ]); if (sc) { const a = 0.24 * sw, h = 0.5 * sw, top = sc[1] - h * 0.45, sh = `M${f1(sc[0] - a)} ${f1(top)} L${f1(sc[0] + a)} ${f1(top)} L${f1(sc[0] + a)} ${f1(top + h * 0.35)} Q${f1(sc[0] + a)} ${f1(top + h * 0.8)} ${f1(sc[0])} ${f1(top + h)} Q${f1(sc[0] - a)} ${f1(top + h * 0.8)} ${f1(sc[0] - a)} ${f1(top + h * 0.35)} Z`, cid = K.id('shc');
        o += line3([2.6 - 0.18, 1.62, RZ - 0.03], [2.6, 1.78, RZ - 0.03], 2, '#3a2a1a') + line3([2.6 + 0.18, 1.62, RZ - 0.03], [2.6, 1.78, RZ - 0.03], 2, '#3a2a1a');
        o += `<clipPath id="${cid}"><path d="${sh}"/></clipPath><path d="${sh}" fill="#6a2a22"/><g clip-path="url(#${cid})"><path d="M${f1(sc[0] - a * 1.3)} ${f1(top + h * 0.05)} L${f1(sc[0] - a * 0.6)} ${f1(top - h * 0.1)} L${f1(sc[0] + a * 1.3)} ${f1(top + h * 0.85)} L${f1(sc[0] + a * 0.6)} ${f1(top + h)} Z" fill="#c8b888"/><path d="${sh}" fill="url(#mottle)" opacity="0.7"/><path d="M${f1(sc[0] - a)} ${f1(top)} L${f1(sc[0] + a)} ${f1(top + h)}" stroke="#05040a" stroke-width="${f1(a * 0.9)}" opacity="0.18"/></g>`;
        o += `<path d="${sh}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${f1(sc[0] - a * 0.92)} ${f1(top + h * 0.38)} Q${f1(sc[0] - a * 0.9)} ${f1(top + h * 0.76)} ${f1(sc[0])} ${f1(top + h * 0.95)}" stroke="#ffb060" stroke-width="1.6" fill="none" opacity="0.5"/><path d="M${f1(sc[0] + a * 0.3)} ${f1(top)} l${f1(a * 0.15)} ${f1(h * 0.08)} l${f1(a * 0.12)} ${f1(-h * 0.08)}" fill="#05040a" stroke="${INK}" stroke-width="1"/>`; }

      return o; } });
    for (const [x, z, sd] of [[RX - 0.35, 4.1, 3], [RX - 0.3, 5.3, 7]]) sprite('sack', [x, 0, z], sd, -1);

    // ---- the long table down the middle, benches either side, travellers at it, the supper on it
    const TX0 = -0.8, TX1 = 0.6, TZ0 = 2.0, TZ1 = 4.9, TH = 0.76;
    const TL = [...[[TX0 + 0.12, TZ0 + 0.2], [TX1 - 0.12, TZ0 + 0.2], [TX0 + 0.12, TZ1 - 0.2], [TX1 - 0.12, TZ1 - 0.2]].map(([x, z]) => box(x - 0.05, x + 0.05, 0, TH - 0.07, z - 0.05, z + 0.05, wood, {}))];
    unit(b, [...TL, box(TX0, TX1, TH - 0.07, TH, TZ0, TZ1, oak, { top: [x => { let s = ''; for (let k = 1; k < 4; k++) s += x.line(x.umin + k * (x.umax - x.umin) / 4, 0, x.umin + k * (x.umax - x.umin) / 4, x.vmax, 0.002, x.lw * 0.7, '#2a1a10', 0.7); const r = rng(9); for (let k = 0; k < 6; k++) { const p = x.P(x.umin + r() * (x.umax - x.umin), r() * x.vmax, 0.003); if (p) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.08 * x.pxm)}" ry="${f1(0.03 * x.pxm)}" fill="#2a1a10" opacity="0.4"/>`; } return s; }] })], [], { bias: 0 });
    for (const bx of [TX0 - 0.62, TX1 + 0.62]) unit(b, [box(bx - 0.04, bx + 0.04, 0, 0.4, TZ0 + 0.3, TZ0 + 0.38, wood, {}), box(bx - 0.04, bx + 0.04, 0, 0.4, TZ1 - 0.38, TZ1 - 0.3, wood, {}), box(bx - 0.16, bx + 0.16, 0.4, 0.46, TZ0 + 0.1, TZ1 - 0.1, oak, {})], [], { bias: 0.3 });
    // the travellers (keepers_yard.js traveller0..3, keeper quality), each in two layers: the legs under the board drawn
    // before it, the body and arms after it; the right bench's face left (mirrored)
    const tD = dist([(TX0 + TX1) / 2, TH, (TZ0 + TZ1) / 2]);
    const TRV = [0, 1, 2, 3].map(v => { const d = path.join(__dirname, '../party/out/rig/worlds/keepers_yard_traveller' + v); return { legs: img64(path.join(d, '00_legs.png')), body: img64(path.join(d, '01_body.png')) }; });
    const seat = (v, x, z, dir) => { const c = T.toC([x, 0, z]); if (c[2] < 0.6) return; const img = (h, bias) => items.push({ d: tD + bias + z * 0.001, draw: () => { const p = P([x, 0, z]), sc = FL / c[2] / 325; if (!p || !h) return '';
        return `<image href="${h}" x="${f1(p[0] - 300 * sc)}" y="${f1(p[1] - 790 * sc)}" width="${f1(600 * sc)}" height="${f1(820 * sc)}" preserveAspectRatio="none"${dir < 0 ? ` transform="translate(${f1(2 * p[0])} 0) scale(-1 1)"` : ''}/>`; } });
      img(TRV[v].legs, 0.6); img(TRV[v].body, -0.2); };
    seat(0, TX1 + 0.62, 4.6, -1); seat(3, TX1 + 0.62, 2.85, -1); seat(2, TX0 - 0.62, 2.9, 1); seat(1, TX0 - 0.62, 4.3, 1);
    // the supper: bowls, cups, a jug, a loaf, a candle in the middle
    { const ware = [['jug', -0.1, 4.35, 0], ['loaf', -0.25, 3.0, 2], ['loaf', 0.15, 4.1, 0], ['bowl', 0.32, 3.7, 0], ['bowl', 0.36, 4.6, 1], ['bowl', -0.55, 3.0, 2], ['bowl', -0.55, 4.4, 0],
        ['tankard', 0.2, 3.3, 0], ['tankard', 0.42, 4.35, 2], ['tankard', -0.45, 3.75, 1], ['tankard', -0.6, 4.75, 0], ['bowl', 0.3, 2.45, 2]].sort((a, c) => c[2] - a[2]);
      // the candle: a stub of tallow on an iron pricket in a dish, the flame, its glow on the board
      ware.push(['candle', -0.08, 3.55, 0]); ware.sort((a, c) => c[2] - a[2]);
      CRX.candle = (p, s) => { const iron = '#24242c', fl = 1 + 0.12 * Math.sin(cam.t * 9.1) + 0.06 * Math.sin(cam.t * 15.7), k = s / 100;
        let o = `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.5 * s * 0.3)}" ry="${f1(0.16 * s * 0.3)}" fill="${rad(p[0], p[1], 0.5 * s * 0.3, [[0, '#ffb060', 0.5], [1, '#ffb060', 0]])}"/>`;
        o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - 0.006 * s)}" rx="${f1(0.06 * s)}" ry="${f1(0.018 * s)}" fill="#2e2e36" stroke="${INK}" stroke-width="1.3"/>`;
        o += `<path d="M${f1(p[0] - 0.012 * s)} ${f1(p[1] - 0.01 * s)} L${f1(p[0] - 0.008 * s)} ${f1(p[1] - 0.05 * s)} L${f1(p[0] + 0.008 * s)} ${f1(p[1] - 0.05 * s)} L${f1(p[0] + 0.012 * s)} ${f1(p[1] - 0.01 * s)} Z" fill="${iron}" stroke="${INK}" stroke-width="1.1"/>`;
        const c0 = p[1] - 0.05 * s, c1 = p[1] - 0.15 * s, cw = 0.02 * s;
        o += `<path d="M${f1(p[0] - cw)} ${f1(c0)} L${f1(p[0] - cw)} ${f1(c1 + 0.006 * s)} Q${f1(p[0] - cw * 0.3)} ${f1(c1 - 0.004 * s)} ${f1(p[0] + cw)} ${f1(c1)} L${f1(p[0] + cw)} ${f1(c0)} Z" fill="${lin(0, c1, 0, c0, [[0, '#fff0c8'], [1, '#c8a878']])}" stroke="${INK}" stroke-width="1.2"/>`;
        o += `<path d="M${f1(p[0] + cw * 0.6)} ${f1(c1 + 0.004 * s)} q${f1(cw * 0.3)} ${f1(0.03 * s)} 0 ${f1(0.05 * s)}" stroke="#fff4d8" stroke-width="${f1(Math.max(1, 0.008 * s))}" fill="none" stroke-linecap="round"/>`;
        const fh = 0.07 * s * fl, fw = 0.014 * s;
        o += `<circle cx="${f1(p[0])}" cy="${f1(c1 - fh * 0.4)}" r="${f1(0.25 * s)}" fill="${rad(p[0], c1 - fh * 0.4, 0.25 * s, [[0, '#ffd080', 0.45], [0.4, '#ff9a40', 0.15], [1, '#ff9a40', 0]])}"/>`;
        o += `<path d="M${f1(p[0])} ${f1(c1 - fh)} Q${f1(p[0] + fw * 1.6)} ${f1(c1 - fh * 0.35)} ${f1(p[0])} ${f1(c1 - 0.002 * s)} Q${f1(p[0] - fw * 1.6)} ${f1(c1 - fh * 0.35)} ${f1(p[0])} ${f1(c1 - fh)} Z" fill="#ffb040"/><path d="M${f1(p[0])} ${f1(c1 - fh * 0.7)} Q${f1(p[0] + fw * 0.8)} ${f1(c1 - fh * 0.25)} ${f1(p[0])} ${f1(c1 - 0.004 * s)} Q${f1(p[0] - fw * 0.8)} ${f1(c1 - fh * 0.25)} ${f1(p[0])} ${f1(c1 - fh * 0.7)} Z" fill="#fff8d8"/>`;
        o += line3([-0.08, TH + 0.1, 3.55], [-0.08, TH + 0.12, 3.55], 1.4, '#1a1008');
        return o; };
      items.push({ d: tD - 0.05, draw: () => ware.map(([kind, x, z, sd]) => { const p = P([x, TH, z]), c = T.toC([x, TH, z]); return p && c[2] > 0.5 ? (CRX[kind] || ctx.CR[kind])(p, FL / c[2], cam.t, 1, 0, sd) : ''; }).join('') }); }
    // a settle by the fire with a dog asleep before it (the cat sprite curled will do for a hound? no: a dog of its own shape)
    unit(b, [box(1.95, 2.95, 0.42, 0.48, 6.4, 6.85, oak, {}), box(1.95, 2.95, 0.48, 1.4, 6.8, 6.88, oak, { front: [x => { let s = ''; for (let k = 1; k < 5; k++) s += x.line(x.umin + k * (x.umax - x.umin) / 5, 0, x.umin + k * (x.umax - x.umin) / 5, x.vmax, 0.003, x.lw * 0.7, '#1a100a', 0.7); return s; }] }), box(1.95, 2.02, 0, 1.0, 6.4, 6.88, oak, {}), box(2.88, 2.95, 0, 1.0, 6.4, 6.88, oak, {})], [], { bias: 0.1 });
    items.push({ d: dist([-1.7, 0.1, 6.5]), draw: () => { const c = P([-1.7, 0, 6.5]), pw = pm([-1.7, 0, 6.5]); if (!c) return ''; const W0 = 0.45 * pw, H0 = 0.2 * pw;
      return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(W0 * 1.1)}" ry="${f1(H0 * 0.35)}" fill="#05040a" opacity="0.45"/><path d="M${f1(c[0] - W0)} ${f1(c[1])} Q${f1(c[0] - W0 * 0.9)} ${f1(c[1] - H0 * 1.4)} ${f1(c[0])} ${f1(c[1] - H0 * 1.5)} Q${f1(c[0] + W0 * 0.8)} ${f1(c[1] - H0 * 1.3)} ${f1(c[0] + W0 * 0.9)} ${f1(c[1])} Z" fill="#6a4a30" stroke="${INK}" stroke-width="1.6"/><path d="M${f1(c[0] + W0 * 0.5)} ${f1(c[1] - H0 * 0.2)} Q${f1(c[0] + W0 * 1.05)} ${f1(c[1] - H0 * 1.1)} ${f1(c[0] + W0 * 1.25)} ${f1(c[1] - H0 * 0.3)} Q${f1(c[0] + W0 * 1.15)} ${f1(c[1] + H0 * 0.1)} ${f1(c[0] + W0 * 0.6)} ${f1(c[1])} Z" fill="#5a3c26" stroke="${INK}" stroke-width="1.4"/><path d="M${f1(c[0] + W0 * 0.85)} ${f1(c[1] - H0 * 0.9)} q${f1(-W0 * 0.1)} ${f1(-H0 * 0.6)} ${f1(-W0 * 0.25)} ${f1(-H0 * 0.1)}" fill="#3a2818" stroke="${INK}" stroke-width="1.2"/><path d="M${f1(c[0] - W0 * 0.7)} ${f1(c[1] - H0 * 0.9)} Q${f1(c[0])} ${f1(c[1] - H0 * 1.4)} ${f1(c[0] + W0 * 0.6)} ${f1(c[1] - H0 * 1.0)}" stroke="#ffb060" stroke-width="1.8" fill="none" opacity="0.55"/><path d="M${f1(c[0] - W0)} ${f1(c[1] - H0 * 0.1)} q${f1(-W0 * 0.25)} ${f1(H0 * 0.1)} ${f1(-W0 * 0.3)} ${f1(-H0 * 0.4)}" stroke="#6a4a30" stroke-width="${f1(H0 * 0.3)}" fill="none" stroke-linecap="round"/>`; } });
    // a lantern over the table, the Hosteller by the stair foot with his own
    ironLantern([-0.1, 2.05, 3.45]);
    keeper(HOST, [2.4, 0, 5.0]);
    return { light: [FIRE[0], 1.2, FIRE[2] - 0.5], after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('guest');
module.exports = R;
