// The Cellarium inside (Cole, 2026-12-05: the stores, "Provisions"; "as much depth as possible so it doesn't read as
// flat"). We have come in by the great doors behind us: a long stone undercroft under a barrel vault, transverse arches
// every couple of metres marching away into the dark; casks lying on their racks down both walls, heads to the aisle,
// each a true drum so the rows foreshorten; hams, sausages and onions hung from the arches; sacks and baskets heaped by
// the walls, a cheese shelf, a ladder to the loft hatch; at the far end steps going down to the lower cellar, a light
// below; Godric in the aisle at his tally post. Built on room.js.
// Usage: node art/abbey_mock/interior_cellarium.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const LAMP = [0.1, 2.55, 4.6];
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const GODRIC = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_godric_room/check.png'));

const R = Room({ seed: 7171, RX: 2.9, RZ: 11.5, RH: 4.8, cam: { z: 0.9, HZ: 470 },
  lamps: cam => [{ p: LAMP, k: 2.4 + 0.05 * Math.sin(cam.t * 2.1) }, { p: [0.2, 1.4, 9.6], k: 0.9 }, { p: [0, 0.4, 11.2], k: 0.6 }],
  build: ctx => {
    ctx.b.stone = 'granite';   // the same stone as the building outside (town3d.js)
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, mats, courses, M, face, items, cam, camW, dist, FL, RX, RZ, RH, rng, flags, sprite, keeper, ironLantern, cobwebs } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p), SPR = 2.0, VR = RX;   // the vault springs at SPR, a half circle of radius VR
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const hullOf = pts => { const p = pts.slice().sort((a, c) => a[0] - c[0] || a[1] - c[1]), cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], up = [];
      for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const stone = M('#5c564c');

    // ---- the shell: flags, the side walls up to the springing, the vault in strips, the end wall with its stair arch
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#3e3a34'), [0, 1, 0], [flags('#46423a', 11), x => { const r = rng(9); let s = ''; for (let k = 0; k < 18; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, w = 0.3 + r() * 0.7, q = x.proj(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * Math.PI * 2; return [u + Math.cos(a) * w * (0.6 + r() * 0.5), v + Math.sin(a) * w * 0.5]; }), 0.004); if (q) s += `<path d="${T.P2(q)}" fill="#1e1810" opacity="${f1(0.2 + r() * 0.25)}"/>`; } for (let k = 0; k < 80; k++) { const u = x.umin + r() * (x.umax - x.umin), v = r() * x.vmax, a = r() * Math.PI; s += x.line(u, v, u + Math.cos(a) * 0.18, v + Math.sin(a) * 0.18, 0.005, x.lw * 0.7, mix('#8a7440', '#c0a860', r()), 0.5); } return s; }]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, SPR, RZ], [-RX, SPR, 0]], stone, [1, 0, 0], [courses(501, 0.3), T.stains]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, SPR, 0], [RX, SPR, RZ]], stone, [-1, 0, 0], [courses(502, 0.3), T.stains]),
    ];
    // the end wall: a half-round face, the arch of the stair going down cut into it
    { const pts = [[-RX, 0, RZ], [RX, 0, RZ]]; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI; pts.push([Math.cos(a) * VR, SPR + Math.sin(a) * VR, RZ]); }
      shell.push(face(pts, stone, [0, 0, -1], [courses(503, 0.3), T.stains, x => { const out = []; for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI; out.push([0.2 + Math.cos(a) * 0.75, 1.5 + Math.sin(a) * 0.75]); } out.push([-0.55, 0], [0.95, 0]); const q = x.proj(out, 0.002); return q ? `<path d="${T.P2(q)}" fill="#05030a"/>` : ''; }])); }
    // the vault: strips along its length, each a face of the half cylinder, dark toward the crown away from the lantern
    const NV = 14; for (let k = 0; k < NV; k++) { const a0 = k / NV * Math.PI, a1 = (k + 1) / NV * Math.PI, am = (a0 + a1) / 2;
      const pts = [[Math.cos(a0) * VR, SPR + Math.sin(a0) * VR, 0], [Math.cos(a0) * VR, SPR + Math.sin(a0) * VR, RZ], [Math.cos(a1) * VR, SPR + Math.sin(a1) * VR, RZ], [Math.cos(a1) * VR, SPR + Math.sin(a1) * VR, 0]];
      shell.push(face(pts, M('#4e4842'), [-Math.cos(am), -Math.sin(am), 0], [courses(510 + k, 0.28)])); }
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    // the vault falling into dark toward the far end and away from the lantern
    items.push({ d: 999.5, draw: () => { const c = P(LAMP), far = P([0, SPR + VR, RZ]); if (!c || !far) return ''; return `<rect width="1600" height="1000" fill="${rad(c[0], c[1] - 60, 760, [[0.15, '#05040a', 0], [0.6, '#05040a', 0.35], [1, '#05040a', 0.7]])}"/>`; } });
    // the stair going down through the end wall's arch: steps lit from below, the light coming up
    items.push({ d: 999.2, draw: () => { let o = ''; for (let k = 0; k < 6; k++) { const z = RZ - 0.02 + k * 0.001, y0 = 0.02 - k * 0.0, a = P([-0.5, 0.02 + (5 - k) * 0.0, RZ - 0.01]); }
      const c = P([0.2, 0.3, RZ]); if (c) { const R0 = 0.9 * pm([0.2, 0.3, RZ]); o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R0)}" ry="${f1(R0 * 0.8)}" fill="${rad(c[0], c[1], R0, [[0, '#ffb060', 0.45], [1, '#ffb060', 0]])}"/>`; }
      for (let k = 0; k < 5; k++) { const y = 0.6 - k * 0.12, w0 = P([-0.5, y, RZ - 0.01]), w1 = P([0.9, y, RZ - 0.01]); if (w0 && w1) o += `<path d="M${f1(w0[0])} ${f1(w0[1])} L${f1(w1[0])} ${f1(w1[1])}" stroke="${mix('#6a4a30', '#ffc070', 0.2 + k * 0.12)}" stroke-width="${f1(3 + k)}"/>`; }
      return o; } });

    // ---- the transverse arches: a band of voussoirs across the vault every 2.1 m, its face lit, its soffit dark
    for (const z of [2.4, 4.5, 6.6, 8.7, 10.8]) { const th = 0.32, dp = 0.3;
      items.push({ d: dist([0, SPR + VR * 0.7, z]) + 0.4, draw: () => {
        const outer = [], inner = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI; outer.push([Math.cos(a) * VR, SPR + Math.sin(a) * VR, z]); inner.push([Math.cos(a) * (VR - th), SPR + Math.sin(a) * (VR - th), z]); }
        const fo = outer.map(P), fi = inner.map(P), si = inner.map(([x, y]) => P([x, y, z + dp])); if ([...fo, ...fi, ...si].some(v => !v)) return '';
        // the piers it rises from, the soffit (underside) going back, then the face with its voussoir joints
        let o = ''; for (const sg of [-1, 1]) { const pq = [[sg * RX, 0, z], [sg * (RX - th), 0, z], [sg * (RX - th), SPR, z], [sg * RX, SPR, z]].map(P), ps = [[sg * (RX - th), 0, z], [sg * (RX - th), 0, z + dp], [sg * (RX - th), SPR, z + dp], [sg * (RX - th), SPR, z]].map(P);
          if (!ps.some(v => !v)) o += `<path d="${polyD(ps)}" fill="#2a2622" stroke="${INK}" stroke-width="1.4"/>`; if (!pq.some(v => !v)) o += `<path d="${polyD(pq)}" fill="#6a645a" stroke="${INK}" stroke-width="1.8"/>`; }
        o += `<path d="${polyD([...fi, ...si.slice().reverse()])}" fill="#24201c" stroke="${INK}" stroke-width="1.4"/>`;
        const lit = 0.5 + 0.5 * Math.max(0, 1 - Math.abs(z - LAMP[2]) / 5);
        // each voussoir its own stone: own tone and hue, dark joints, the mottle over it, darker going up away from the lamp
        const rv = rng(Math.round(z * 100)); for (let k = 0; k < 24; k += 2) { const q = [fo[k], fo[k + 2] || fo[24], fi[k + 2] || fi[24], fi[k]], t = (rv() - 0.5) * 0.3, hue = rv(), up = Math.sin(k / 24 * Math.PI);
          let c = mix(mix('#34302a', '#6a6458', lit), t < 0 ? '#0a0a0e' : '#c8c0b0', Math.abs(t)); c = hue < 0.25 ? mix(c, '#6a5038', 0.25) : hue < 0.45 ? mix(c, '#3e4a60', 0.2) : c; c = mix(c, '#14120e', up * 0.35);
          o += `<path d="${polyD(q)}" fill="${c}" stroke="${INK}" stroke-width="1.3"/>`; }
        o += `<path d="${polyD([...fo, ...fi.slice().reverse()])}" fill="url(#mottle)" opacity="0.55"/><path d="${polyD([...fo, ...fi.slice().reverse()])}" fill="none" stroke="${INK}" stroke-width="2"/>`;
        const kq = [fo[11], fo[13], fi[13], fi[11]]; o += `<path d="${polyD(kq)}" fill="${mix('#3a3630', '#8a8070', lit * 0.8)}" stroke="${INK}" stroke-width="1.6"/><path d="${polyD(kq)}" fill="url(#mottle)" opacity="0.5"/>`;   // the keystone
        return o; } }); }

    // ---- casks lying in their racks down both walls, heads to the aisle: true drums, two tiers, receding
    const drum = (cx, cy, cz, Rr, len, side, k) => {   // a cask lying across the room, its head at cx facing the aisle (side +1 faces +x)
      const hx = cx, tx = cx - side * len, tone = ['#6a4a2e', '#5a3e26', '#7a5636', '#644630', '#4e3622'][k % 5];
      const ring = (xx, r) => Array.from({ length: 28 }, (_, j) => { const a = j / 28 * Math.PI * 2; return P([xx, cy + Math.sin(a) * r, cz + Math.cos(a) * r]); });
      const near = ring(hx, Rr * 0.86), far = ring(tx, Rr * 0.86), mid = ring((hx + tx) / 2, Rr); if ([...near, ...far, ...mid].some(v => !v)) return '';
      const pw = pm([cx, cy, cz]), ys = [...near, ...mid].map(v => v[1]);
      let o = `<path d="${polyD(hullOf([...near, ...mid, ...far]))}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, mix(tone, '#ffd090', 0.25)], [0.5, tone], [1, mix(tone, '#0a0604', 0.6)]])}" stroke="${INK}" stroke-width="1.8"/><path d="${polyD(hullOf([...near, ...mid, ...far]))}" fill="url(#mottle)" opacity="0.55"/>`;
      for (const j of [9, 11, 13, 15, 17, 19]) o += `<path d="M${f1(near[j][0])} ${f1(near[j][1])} Q${f1(mid[j][0])} ${f1(mid[j][1])} ${f1(far[j][0])} ${f1(far[j][1])}" fill="none" stroke="${mix(tone, '#0a0604', 0.5)}" stroke-width="1.1" opacity="0.7"/>`;
      for (const t of [0.1, 0.25]) { const hr = ring(hx - side * len * t, Rr * (0.86 + 0.14 * Math.sin(t * Math.PI))); o += `<path d="M${hr.slice(7, 22).map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" fill="none" stroke="#16120e" stroke-width="${f1(Math.max(1.5, 0.03 * pw))}"/>`; }
      o += `<path d="${polyD(near)}" fill="${mix(tone, '#e8c898', 0.12)}" stroke="${INK}" stroke-width="1.8"/>`;
      o += `<path d="${polyD(ring(hx + side * 0.002, Rr * 0.74))}" fill="none" stroke="#16120e" stroke-width="${f1(Math.max(1.4, 0.03 * pw))}"/>`;
      for (const yy of [-0.35, 0, 0.35]) o += line3([hx + side * 0.003, cy + yy * Rr * 0.8, cz - Rr * 0.7 * Math.sqrt(1 - yy * yy)], [hx + side * 0.003, cy + yy * Rr * 0.8, cz + Rr * 0.7 * Math.sqrt(1 - yy * yy)], 1, '#1a100a', 0.6);
      const tap = P([hx + side * 0.004, cy - Rr * 0.45, cz]); if (tap) o += `<circle cx="${f1(tap[0])}" cy="${f1(tap[1])}" r="${f1(0.025 * pw)}" fill="#140a06"/>`;
      if (k % 4 === 1) o += line3([hx + side * 0.01, cy - Rr * 0.45, cz], [hx + side * 0.12, cy - Rr * 0.5, cz], 0.03 * pw, '#7a5a38');   // a spigot
      o += `<path d="M${near.slice(17, 24).map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L')}" fill="none" stroke="#ffd8a0" stroke-width="1.4" opacity="0.5"/>`;
      // a chalk mark on the head: the year, a tally
      const ch = P([hx + side * 0.004, cy + Rr * 0.3, cz - Rr * 0.2]); if (ch && k % 3 !== 2) o += `<path d="M${f1(ch[0])} ${f1(ch[1])} l${f1(0.02 * pw)} ${f1(0.06 * pw)} m${f1(0.02 * pw)} ${f1(-0.06 * pw)} l0 ${f1(0.06 * pw)} m${f1(0.03 * pw)} ${f1(-0.06 * pw)} l0 ${f1(0.06 * pw)}" stroke="#d8d0c0" stroke-width="1.1" opacity="0.7"/>`;
      return o; };
    const r0 = rng(77);
    for (const side of [-1, 1]) for (let z = 1.55; z < RZ - 0.9; z += 0.72) { if (Math.abs(z - 2.4) < 0.25 || Math.abs(z - 4.5) < 0.25 || Math.abs(z - 6.6) < 0.25 || Math.abs(z - 8.7) < 0.25 || Math.abs(z - 10.8) < 0.25) continue;
      for (let tier = 0; tier < 2; tier++) { if (tier === 1 && r0() < 0.15) continue; const Rr = 0.33 + r0() * 0.04, cy = 0.2 + Rr + tier * 0.74, hx = side * (RX - 0.95), k = Math.floor(r0() * 20);
        items.push({ d: dist([hx, cy, z]) + 0.3, draw: () => drum(-side === 1 ? hx : hx, cy, z, Rr, 0.85, -side, k) }); }
      // the rack's rails under each tier
      unit(b, [box(side * (RX - 0.95) - 0.04, side * (RX - 0.95) + 0.04, 0, 0.2, z - 0.36, z + 0.36, M('#3a2818'), {}), box(side * (RX - 0.95) - 0.04, side * (RX - 0.95) + 0.04, 0.88, 0.94, z - 0.36, z + 0.36, M('#3a2818'), {})], [], { bias: 0.6 }); }

    // ---- hung from the arches: hams, sausages, onions, herbs; a lantern over the aisle
    for (const [kind, x, z, sd] of [['hanging', -0.9, 2.45, 3], ['onions', -0.45, 2.45, 2], ['hanging', 0.6, 2.45, 7], ['onions', 1.1, 2.45, 5], ['hanging', -1.0, 4.55, 1], ['hanging', -0.3, 4.55, 6], ['onions', 0.9, 4.55, 4], ['hanging', 0.4, 6.65, 8], ['onions', -0.7, 6.65, 9], ['hanging', 1.0, 6.65, 2], ['onions', -0.4, 8.75, 11], ['hanging', 0.6, 8.75, 12]]) {
      const y = SPR + Math.sqrt(Math.max(0, (VR - 0.32) ** 2 - x * x)) - 0.05; sprite(kind, [x, y, z], sd, sd % 2 ? 1 : -1);
      items.push({ d: dist([x, y, z]) + 0.05, draw: () => { const p = P([x, y, z]); return p ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(1.2, 0.012 * pm([x, y, z])))}" fill="#2a2a30"/>` : ''; } }); }
    ironLantern(LAMP);

    // ---- by the walls in the aisle's near end: sacks heaped, baskets, a cheese shelf, a ladder to the loft hatch
    for (const [x, z, sd] of [[-1.55, 3.0, 0], [-1.2, 3.3, 1], [-1.65, 3.55, 4], [0.95, 5.6, 2], [1.2, 6.0, 3], [0.85, 6.3, 6], [-1.0, 7.4, 5]]) sprite('sack', [x, 0, z], sd, sd % 2 ? 1 : -1);
    for (const [x, z, sd] of [[-1.05, 2.2, 1], [0.75, 3.0, 6], [-0.9, 5.2, 3]]) sprite('basket', [x, 0, z], sd, 1);
    for (const [x, z, sd] of [[1.2, 3.3, 0], [1.45, 5.1, 2]]) sprite('barrel', [x, 0, z], sd, 1);
    // the cheese shelf on the end wall's right, wheels on its boards
    for (const y of [0.55, 1.05, 1.55]) { unit(b, [box(1.2, 2.7, y - 0.04, y, RZ - 0.42, RZ - 0.02, M('#4a3420'), {})], [], { bias: 0.5 }); for (let k = 0; k < 4; k++) sprite('cheese', [1.35 + k * 0.38, y, RZ - 0.22], k + Math.round(y * 10), 1); }
    for (const x0 of [1.2, 2.62]) unit(b, [box(x0, x0 + 0.08, 0, 1.75, RZ - 0.42, RZ - 0.02, M('#3a2818'), {})], [], { bias: 0.5 });
    // a ladder up the left of the end wall to the loft hatch in the vault
    items.push({ d: dist([-1.9, 2, RZ - 0.7]) - 0.2, draw: () => { const pw = pm([-1.9, 2, RZ - 0.7]); let o = line3([-2.25, 0, RZ - 1.1], [-2.15, 3.6, RZ - 0.35], 0.05 * pw, '#5a3e26') + line3([-1.65, 0, RZ - 1.1], [-1.55, 3.6, RZ - 0.35], 0.05 * pw, '#5a3e26');
      for (let k = 1; k < 10; k++) { const t = k / 10; o += line3([-2.25 + 0.1 * t, 3.6 * t, RZ - 1.1 + 0.75 * t], [-1.65 + 0.1 * t, 3.6 * t, RZ - 1.1 + 0.75 * t], 0.03 * pw, '#6a4a2e'); } return o; } });
    // a cat on the casks, mice droppings and spilt grain on the floor, cobwebs in the arches
    sprite('cat', [1.95, 1.62, 3.0], 1, -1);
    cobwebs(SPR + VR - 0.3);
    // Godric in the aisle at his tally post, the candles under his arm, the keys at his belt
    keeper(GODRIC, [-0.35, 0, 3.9]);
    return { light: LAMP, after: () => `<rect x="0" y="760" width="1600" height="240" fill="${lin(0, 760, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.55]])}"/>` };
  } });
if (require.main === module) R.main('cellar');
module.exports = R;
