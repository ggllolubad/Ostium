// The Church inside (Cole, 2026-12-05: "the most grand and amazing and significant"). We have come in by the great
// west doors behind us (town3d.js B.church: a tall ashlar hall 11.2 m across and 14 deep, its walls 11 m, the roof's
// ridge at 17.5; three windows down the left side, four down the right, the great window in the east gable; the bell
// tower against the front left). A hall church: two arcades of clustered piers carry pointed arches down the nave; over
// it all an open hammerbeam roof, gilt angels on the hammer ends. At the east end the doors to the worlds: eight below,
// the sealed door among them in the middle, bound in chains and frost, and seven above on a gallery behind a pierced
// parapet, stairs up to it at both sides. Each door opens on its own world, seen moving beyond (the door vistas,
// assets/art/hub/vistas, as scripts/door_vista.gd shows them: the room drifting, the world's weather and haze). The
// rood over the nave, silhouetted on the moonlit east window; the iron corona of candles; prickets at every pier; a
// knight's tomb in the left aisle, the font by the door on the right; the moon through the right-hand windows; the
// crypt's door open in the right wall, candlelight coming up its stair; the Abbot kneeling at his rail by the sealed door.
// Built on room.js. Usage: node art/abbey_mock/interior_church.js <out dir> <first> <last>
'use strict';
const fs = require('fs');
const path = require('path');
const Room = require('./room');
const img64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : null;
const ABBOT = img64(path.join(__dirname, '../party/out/rig/worlds/keepers_yard_abbot_room/check.png'));
const VIS = path.join(__dirname, '../../assets/art/hub/vistas');
const WORLDS = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/worlds.json'), 'utf8'));
const vista = wk => { for (const r of WORLDS[wk].rooms) { const f = path.join(VIS, r + '.webp'); if (fs.existsSync(f)) return 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64'); } return null; };
const RX = 5.6, RZ = 14, RH = 11, RR = 17.5;
const CORONA = [0, 6.3, 6.8];
// the worlds' doors: stone of the surround, the arch's shape, the light that comes through, the weather (as
// scripts/door_vista.gd WEATHER: colour, direction, speed, count, size), what the world has done to its door
const DOORS = {
  drowned: { st: '#6a7a74', sh: 'round', glow: '#7ab8c0', wx: ['#c0e8f0', [0, -1], 0.35, 16, 0.02], ex: 'salt' },
  rime: { st: '#8a9aa8', sh: 'pointed', glow: '#9ac8f0', wx: ['#ff9a50', [0, -1], 0.45, 12, 0.018], ex: 'ice' },
  foundry: { st: '#5a4038', sh: 'rect', glow: '#ff8a3a', wx: ['#ffb050', [0.1, -1], 0.8, 18, 0.016], ex: 'soot' },
  baths: { st: '#c8c0b0', sh: 'round', glow: '#f0d8b0', wx: ['#ffffff', [0, -1], 0.18, 8, 0.06], ex: 'steam' },
  pits: { st: '#7a6a3a', sh: 'pointed', glow: '#e8c040', wx: ['#ffd060', [0, -1], 0.55, 16, 0.016], ex: 'sulphur' },
  pyre: { st: '#2a2428', sh: 'pointed', glow: '#a070ff', wx: ['#b890ff', [0, -1], 0.45, 16, 0.018], ex: 'ember' },
  spire: { st: '#c8b890', sh: 'pointed', glow: '#f0e0a0', wx: ['#fff0c0', [0.3, 0.2], 0.1, 12, 0.014], ex: 'gilt' },
  fleet: { st: '#7a5a3a', sh: 'rect', glow: '#c8e0f0', wx: ['#ffffff', [0.15, 1], 0.4, 22, 0.018], ex: 'ice' },
  barrow: { st: '#5a4a38', sh: 'round', glow: '#a8b890', wx: ['#e0e4dc', [-0.1, 1], 0.3, 16, 0.016], ex: 'roots' },
  silence: { st: '#e0e0e4', sh: 'round', glow: '#f0f4ff', wx: ['#ffffff', [0, 1], 0.2, 14, 0.016], ex: 'frost' },
  coast: { st: '#6a7480', sh: 'pointed', glow: '#a8b8c8', wx: ['#d0dce4', [0.35, 1], 2.2, 26, 0.01], ex: 'salt' },
  hive: { st: '#b8902a', sh: 'pointed', glow: '#e8c050', wx: ['#f0d060', [1, -0.2], 0.6, 10, 0.014], ex: 'comb' },
  sky: { st: '#d0ccd8', sh: 'round', glow: '#b8a0ff', wx: ['#c8b0ff', [0.2, -1], 0.25, 12, 0.016], ex: 'broken' },
  mire: { st: '#4a5a3a', sh: 'round', glow: '#9ad050', wx: ['#c0f070', [0, -0.4], 0.15, 10, 0.02], ex: 'vines' },
  garden: { st: '#5a6a48', sh: 'pointed', glow: '#d0a0d8', wx: ['#f0c0f0', [0.1, -0.6], 0.18, 16, 0.02], ex: 'vines' },
};
// where they stand: the lower eight (the sealed door in the middle of them), the upper seven on the gallery
const GY = 3.4, GZ = RZ - 0.95;   // (the gallery shallow and its parapet low, so the upper doors show nearly whole from the nave: this is the screen where a door is chosen)
// (six below, three either side of the sealed door, with room between them; nine above along the gallery: Cole,
// 2026-12-05, the lower eight felt squished together)
const LOWER = [['pyre', -4.3], ['pits', -3.12], ['drowned', -1.94], ['rime', 1.94], ['foundry', 3.12], ['baths', 4.3]];
const UPPER = [['spire', -4.48], ['garden', -3.36], ['mire', -2.24], ['sky', -1.12], ['barrow', 0], ['silence', 1.12], ['coast', 2.24], ['hive', 3.36], ['fleet', 4.48]];
const VSRC = {}; for (const k of Object.keys(DOORS)) VSRC[k] = vista(k);

// (HZ 600, Cole 2026-12-05: the doors sit in the upper two thirds of the view, so the chosen door's writ and the buttons
// fit under the lower row in the game's church screen)
const R = Room({ seed: 1111, FL: 780, RX, RZ, RH, cam: { z: 2.5, HZ: 600, E: 1.65 },
  lamps: cam => { const fl = 1 + 0.05 * Math.sin(cam.t * 4.7) + 0.03 * Math.sin(cam.t * 8.1); return [{ p: [0, 6.3, 5.6], k: 1.7 * fl }, { p: [0, 3.0, 1.2], k: 1.1 }, { p: [0, 2.2, 11.4], k: 1.5 }, { p: [-3.0, 1.6, 3.2], k: 0.6 * fl }, { p: [3.0, 1.6, 3.2], k: 0.6 * fl }, { p: [-3.0, 2.0, 12.0], k: 0.6 * fl }, { p: [3.0, 2.0, 12.0], k: 0.6 * fl }]; },
  build: ctx => {
    ctx.b.stone = 'ashlar';   // the same pale stone as the building outside (town3d.js)
    const { K, T, b, mix, lin, rad, f1, INK, unit, box, prismN, M, face, items, cam, dist, FL, rng, sprite, keeper, moonShaft, win, flags, courses } = ctx;
    const P = T.ptW, pm = p => T.pxmAt(p);
    const line3 = (a, c, w, col, op = 1) => { const A = P(a), B = P(c); return A && B ? `<path d="M${f1(A[0])} ${f1(A[1])} L${f1(B[0])} ${f1(B[1])}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>` : ''; };
    const beam = (a, c, wm, col) => { const w = wm * pm(a.map((v, i) => (v + c[i]) / 2)); return line3(a, c, w + 2.2, INK) + line3(a, c, w, col) + line3(a.map((v, i) => i === 1 ? v + 0.02 : v), c.map((v, i) => i === 1 ? v + 0.02 : v), Math.max(0.8, w * 0.18), mix(col, '#ffe0b0', 0.3), 0.6); };
    const polyD = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join(' L') + ' Z';
    const quad = (pts, fill, sw = 1.4, extra = '') => { const q = pts.map(P); return q.some(v => !v) ? '' : `<path d="${polyD(q)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"${extra}/>`; };
    const glow = (p3, R0, col, op) => { const c = P(p3); if (!c) return ''; const r = R0 * pm(p3); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${rad(c[0], c[1], r, [[0, col, op], [1, col, 0]])}"/>`; };
    const candle = (p3, hh, lit = true) => { const pw = pm(p3), top = [p3[0], p3[1] + hh, p3[2]], tp = P(top); let o = line3(p3, top, 0.045 * pw + 2, INK) + line3(p3, top, 0.045 * pw, '#efe4c8');
      if (lit && tp) o += glow([top[0], top[1] + 0.04, top[2]], 0.5, '#ffd890', 0.45) + `<ellipse cx="${f1(tp[0])}" cy="${f1(tp[1] - 0.03 * pw)}" rx="${f1(0.013 * pw + 0.4)}" ry="${f1(0.034 * pw * (1 + 0.15 * Math.sin(cam.t * 9 + p3[0] * 7 + p3[2])))}" fill="#fff0b8"/>`; return o; };
    const stone = M('#9a9480'), pale = M('#d0c8b0'), pier = M('#d8d0b8'), oak = M('#4a3220'), dark = M('#2a1c12');
    const arch = (u0, u1, v0, top, n = 14) => { const um = (u0 + u1) / 2, hw = (u1 - u0) / 2, sp = top - hw * 1.2, pts = [[u0, v0], [u0, sp]]; for (let k = 0; k <= n; k++) { const a = Math.PI * k / n; pts.push([um - Math.cos(a) * hw, sp + Math.sin(a) * (top - sp)]); } pts.push([u1, v0]); return pts; };

    // ---- the shell: flags with a worn path down the middle, ashlar walls with the windows, the east gable, the roof
    const LW = [5.3, 8.8, 12.25], RW = [1.8, 5.3, 8.8, 12.25];
    // ---- stained glass (Cole, 2026-12-05: "not just sheets of colour"): every light leaded from hundreds of small
    // pieces, each its own tone; a border of alternating colours; medallions ringed in gold with a saint in each, the
    // ground between them a deep blue mosaic flecked with red and green; iron saddle bars across; the moonlit side
    // bright, the shaded side dim. Drawn in the face's own (u, v) metres, clipped to the light's outline.
    const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > p[1]) !== (yj > p[1])) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
    const LEAD = '#16141a';
    const tone = (col, br, j) => br >= 0.5 ? mix(col, j < 0 ? '#000000' : '#ffffff', Math.abs(j) * 0.35) : mix(mix(col, '#05060a', 0.5 - br * 0.6), j < 0 ? '#000000' : '#ffffff', Math.abs(j) * 0.2);
    const stained = (x, outline, off, seed, br, meds = []) => { const r = rng(seed), q = x.proj(outline, off); if (!q) return '';
      const cid = K.id('sg'); K.S.DEFS.push(`<clipPath id="${cid}"><path d="${T.P2(q)}"/></clipPath>`);
      const us = outline.map(p => p[0]), vs = outline.map(p => p[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
      let g = `<path d="${T.P2(q)}" fill="${LEAD}"/>`; const gap = 0.012;
      for (let v = v0, row = 0; v < v1; row++) { const hh = 0.07 + r() * 0.035; for (let u = u0 - r() * 0.05; u < u1;) { const ww = 0.055 + r() * 0.05, cu = u + ww / 2, cv = v + hh / 2;
          if (inPoly([cu, cv], outline)) { let col; const md = meds.find(([mu, mv, mr]) => Math.hypot(cu - mu, cv - mv) < mr);
            if (md) { const d = Math.hypot(cu - md[0], cv - md[1]); col = d > md[2] * 0.8 ? (row % 2 ? '#e0b040' : '#f0e0b0') : md[3] || '#9a2a24'; }
            else if (cu - u0 < 0.085 || u1 - cu < 0.085 || v1 - cv < 0.06 && false) col = ['#c8302a', '#e0b040', '#2a7a4a', '#e8e0c8'][(((row + Math.round(cu * 13)) % 4) + 4) % 4];
            else { const t = r(), dia = (Math.floor((cu - u0) / 0.16) + Math.floor((cv - v0) / 0.16)) % 2; col = dia ? (t < 0.08 ? '#8a1a1a' : '#22306e') : (t < 0.06 ? '#2a6a3a' : t < 0.1 ? '#d8a030' : '#2a3a80'); }
            const jg = (r() - 0.5) * 0.02, qq = x.proj([[u + gap, v + gap + jg], [u + ww - gap, v + gap], [u + ww - gap, v + hh - gap], [u + gap, v + hh - gap + jg]], off);
            if (qq) g += `<path d="${T.P2(qq)}" fill="${tone(col, br, (r() - 0.5) * 0.9)}"/>`; }
          u += ww; } v += hh; }
      // the medallions: a lead ring, and the saint: halo, head, robe, a lifted hand, against the coloured ground
      for (const [mu, mv, mr, , robe] of meds) { const ring = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; ring.push([mu + Math.cos(a) * mr * 0.8, mv + Math.sin(a) * mr * 0.8]); }
        const rq = x.proj(ring, off); if (rq) g += `<path d="${T.P2(rq)}" fill="none" stroke="${LEAD}" stroke-width="${f1(Math.max(1, 0.02 * x.pxm))}"/>`;
        const pl = (pts, col) => { const pq = x.proj(pts, off); return pq ? `<path d="${T.P2(pq)}" fill="${tone(col, br, 0)}" stroke="${LEAD}" stroke-width="${f1(Math.max(0.8, 0.012 * x.pxm))}"/>` : ''; };
        const circ = (cu, cv, rr) => Array.from({ length: 12 }, (_, k) => [cu + Math.cos(k / 12 * Math.PI * 2) * rr, cv + Math.sin(k / 12 * Math.PI * 2) * rr]);
        g += pl([[mu - mr * 0.38, mv - mr * 0.62], [mu + mr * 0.38, mv - mr * 0.62], [mu + mr * 0.22, mv + mr * 0.2], [mu - mr * 0.22, mv + mr * 0.2]], robe || '#2a7a4a');
        g += pl([[mu - mr * 0.04, mv - mr * 0.5], [mu + mr * 0.04, mv - mr * 0.5], [mu + mr * 0.12, mv + mr * 0.15], [mu - mr * 0.12, mv + mr * 0.15]], '#e8e0c8');
        g += pl(circ(mu, mv + mr * 0.36, mr * 0.24), '#e0b040') + pl(circ(mu, mv + mr * 0.36, mr * 0.13), '#f0d8b8');
        g += pl([[mu + mr * 0.2, mv + mr * 0.05], [mu + mr * 0.38, mv + mr * 0.3], [mu + mr * 0.32, mv + mr * 0.34], [mu + mr * 0.15, mv + mr * 0.12]], '#f0d8b8'); }
      // the saddle bars
      for (let v = v0 + 0.55; v < v1 - 0.2; v += 0.6) g += x.line(u0 - 0.1, v, u1 + 0.1, v, off + 0.004, Math.max(1.2, 0.025 * x.pxm), '#0c0b10');
      return `<g clip-path="url(#${cid})">${g}</g>`; };
    // the stone tracery over the glass: bars of pale ashlar, each with a lit edge
    const bar = (x, pts, off, w = 0.07) => { let s = ''; for (let k = 0; k < pts.length - 1; k++) s += x.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], off, Math.max(2, w * x.pxm) + 2, INK) + x.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], off, Math.max(1.5, w * x.pxm), '#b8b098'); return s; };
    const arcPts = (cu, cv, rr, a0 = 0, a1 = Math.PI * 2, n = 20) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [cu + Math.cos(a) * rr, cv + Math.sin(a) * rr]; });
    // a side window: two pointed lights under the window's arch, a circle in its head, all glazed
    const glass = (sd, zs) => x => zs.map((z, wi) => { const u = sd > 0 ? RZ / 2 - z : z - RZ / 2, off = -0.04, br = sd > 0 ? 0.85 : 0.35, outline = arch(u - 0.57, u + 0.57, 3.4, 8.6, 18);
      const ROBES = ['#2a7a4a', '#c8302a', '#e0b040', '#5a2a6a', '#e8e0c8'];
      let s = stained(x, outline, off, 900 + wi * 7 + (sd > 0 ? 50 : 0), br, [[u - 0.29, 4.5, 0.26, '#9a2a24', ROBES[wi % 5]], [u + 0.29, 4.5, 0.26, '#1e5a8a', ROBES[(wi + 2) % 5]], [u - 0.29, 6.3, 0.26, '#1e5a8a', ROBES[(wi + 1) % 5]], [u + 0.29, 6.3, 0.26, '#9a2a24', ROBES[(wi + 3) % 5]], [u, 8.05, 0.2, '#9a2a24', '#e0b040']]);
      s += bar(x, [[u, 3.4], [u, 7.45]], off + 0.01);
      s += bar(x, arch(u - 0.57, u, 7.2, 7.85, 10).slice(1, -1), off + 0.01) + bar(x, arch(u, u + 0.57, 7.2, 7.85, 10).slice(1, -1), off + 0.01);
      s += bar(x, arcPts(u, 8.1, 0.22), off + 0.01, 0.05);
      return s; }).join('');
    const towerArch = x => { const u = 2.0 - RZ / 2, q = x.proj(arch(u - 0.65, u + 0.65, 0, 2.8), 0.002), qi = x.proj(arch(u - 0.65, u + 0.65, 0, 2.8), -0.6); if (!q) return ''; let s = `<path d="${T.P2(q)}" fill="#0a0806" stroke="${INK}" stroke-width="${f1(x.lw * 1.4)}"/>`;
      for (let k = 0; k < 7; k++) { const pq = x.proj([[u - 0.5 + k * 0.1, k * 0.35], [u + 0.6, k * 0.35], [u + 0.6, k * 0.35 + 0.06], [u - 0.5 + k * 0.1, k * 0.35 + 0.06]], -0.4); if (pq) s += `<path d="${T.P2(pq)}" fill="#3a3028"/>`; } return s; };
    const cryptDoor = x => '';   // (drawn as its own item below, in 3D)
    const shell = [
      face([[-RX, 0, 0], [RX, 0, 0], [RX, 0, RZ], [-RX, 0, RZ]], M('#4a463e'), [0, 1, 0], [flags('#58544a', 71), x => { let s = ''; const q = x.proj([[-0.9, 0], [0.9, 0], [0.9, x.vmax], [-0.9, x.vmax]], 0.003); if (q) s += `<path d="${T.P2(q)}" fill="#2a2420" opacity="0.25"/>`; return s; }]),
      face([[-RX, 0, 0], [-RX, 0, RZ], [-RX, RH, RZ], [-RX, RH, 0]], stone, [1, 0, 0], [courses(801, 0.4), ...LW.map(z => win(z - RZ / 2, 3.4, 1.15, 5.2, { shape: 'pointed', lit: false, depth: 0.8 })), glass(-1, LW), towerArch]),
      face([[RX, 0, RZ], [RX, 0, 0], [RX, RH, 0], [RX, RH, RZ]], stone, [-1, 0, 0], [courses(802, 0.4), ...RW.map(z => win(RZ / 2 - z, 3.4, 1.15, 5.2, { shape: 'pointed', lit: false, depth: 0.8 })), glass(1, RW), cryptDoor]),
      face([[-RX, 0, RZ], [RX, 0, RZ], [RX, RH, RZ], [0, RR, RZ], [-RX, RH, RZ]], stone, [0, 0, -1], [courses(803, 0.4), x => { // the great east window over the gallery: five pointed lights, their heads and three circles above in bar tracery, every opening glazed
        const W2 = 1.75, V0 = 6.6, VT = 12.8, VS = 10.3, off = -0.06, lw = 0.065, outline = arch(-W2, W2, V0, VT, 24);
        let s = win(0, V0, 2 * W2, VT - V0, { shape: 'pointed', lit: false, depth: 0.9 })(x);
        const LW = (2 * W2) / 5, robes = ['#c8302a', '#2a7a4a', '#e0b040', '#2a7a4a', '#c8302a'];
        const meds = []; for (let k = 0; k < 5; k++) { const cu = -W2 + LW * (k + 0.5); meds.push([cu, 7.5, 0.28, k % 2 ? '#1e5a8a' : '#9a2a24', robes[k]], [cu, 9.2, 0.28, k % 2 ? '#9a2a24' : '#1e5a8a', robes[4 - k]]); }
        meds.push([0, 11.55, 0.62, '#9a2a24', '#e8e0c8'], [-1.12, 11.0, 0.28, '#1e5a8a', '#e0b040'], [1.12, 11.0, 0.28, '#1e5a8a', '#e0b040']);
        s += stained(x, outline, off, 777, 0.7, meds);
        // mullions from the sill to the springing of the lights' heads; each light's pointed head; the circles in the
        // head resting on them; the transom of the sill
        for (let k = 1; k < 5; k++) s += bar(x, [[-W2 + LW * k, V0], [-W2 + LW * k, VS]], off + 0.01, lw);
        for (let k = 0; k < 5; k++) s += bar(x, arch(-W2 + LW * k, -W2 + LW * (k + 1), VS - 0.3, VS + 0.42, 10).slice(1, -1), off + 0.01, lw * 0.8);
        s += bar(x, arcPts(0, 11.55, 0.7), off + 0.01, lw) + bar(x, arcPts(-1.12, 11.0, 0.33), off + 0.01, lw * 0.8) + bar(x, arcPts(1.12, 11.0, 0.33), off + 0.01, lw * 0.8);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 2; s += bar(x, arcPts(Math.cos(a) * 0.42, 11.55 + Math.sin(a) * 0.42, 0.22, a + Math.PI * 0.55, a + Math.PI * 1.45, 8), off + 0.01, lw * 0.6); }   // the foils inside the great circle
        s += bar(x, [[-0.7 * 0.6, 11.55 - 0.7 * 0.8], [-LW * 0.5, VS + 0.42]], off + 0.01, lw * 0.8) + bar(x, [[0.7 * 0.6, 11.55 - 0.7 * 0.8], [LW * 0.5, VS + 0.42]], off + 0.01, lw * 0.8);   // the circle's feet on the lights' heads
        s += bar(x, [[-1.12, 10.67], [-1.12, VS + 0.38]], off + 0.01, lw * 0.7) + bar(x, [[1.12, 10.67], [1.12, VS + 0.38]], off + 0.01, lw * 0.7);
        s += bar(x, outline.slice(1, -1), off + 0.012, lw * 1.1) + bar(x, [[-W2, V0], [W2, V0]], off + 0.01, lw * 1.2);
        return s; }]),
      face([[-RX, RH, 0], [-RX, RH, RZ], [0, RR, RZ], [0, RR, 0]], M('#2a1e16'), [0.76, -0.65, 0], [ctx.boards]),
      face([[0, RR, 0], [0, RR, RZ], [RX, RH, RZ], [RX, RH, 0]], M('#2a1e16'), [-0.76, -0.65, 0], [ctx.boards]),
    ];
    for (const f of shell) items.push({ d: 1000, draw: () => T.drawFace(b, f, false) });
    items.push({ d: 999.5, draw: () => { const c = P([0, 3.0, 9]); return c ? `<rect width="1600" height="1000" fill="${rad(c[0], c[1], 1000, [[0.2, '#05040a', 0], [0.6, '#05040a', 0.3], [1, '#05040a', 0.7]])}"/>` : ''; } });
    moonShaft(5.3 - 0.57, 5.3 + 0.57, 3.4, 8.2, RX);

    // ---- the hammerbeam roof: a truss over each pair of piers and one at each end: wall post on a corbel, the hammer
    // beam on its curved bracket, a gilt angel at its end, the hammer post, the arch brace up to the collar, the
    // principals to the ridge; purlins and the ridge beam between
    const TZ = [0.35, 3.55, 7.05, 10.5, 13.65];
    items.push({ d: 60, draw: () => { let o = ''; const tim = '#3a281a';
      for (const t of [0.33, 0.66]) for (const sg of [-1, 1]) { const x = sg * RX * (1 - t), y = RH + (RR - RH) * t - 0.12; o += beam([x, y, 0.2], [x, y, RZ], 0.13, '#2e2014'); }
      o += beam([0, RR - 0.15, 0.2], [0, RR - 0.15, RZ], 0.16, '#2e2014');
      for (const z of TZ) { for (const sg of [-1, 1]) {
        o += beam([sg * (RX - 0.05), 8.6, z], [sg * (RX - 0.05), RH, z], 0.2, tim);   // wall post
        const cb = P([sg * (RX - 0.05), 8.5, z]), cw = pm([sg * RX, 8.5, z]); if (cb) o += `<path d="M${f1(cb[0] - 0.18 * cw)} ${f1(cb[1])} L${f1(cb[0] + 0.18 * cw)} ${f1(cb[1])} L${f1(cb[0] + 0.1 * cw)} ${f1(cb[1] + 0.3 * cw)} L${f1(cb[0] - 0.1 * cw)} ${f1(cb[1] + 0.3 * cw)} Z" fill="#a8a088" stroke="${INK}" stroke-width="1.2"/>`;
        const br = []; for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; br.push([sg * (RX - 0.05 - Math.sin(a) * 1.35), 9.4 + (1 - Math.cos(a)) * 1.5, z]); } for (let k = 0; k < 8; k++) o += beam(br[k], br[k + 1], 0.12, tim);
        o += beam([sg * RX, RH, z], [sg * 4.15, RH, z], 0.22, tim);   // the hammer beam
        o += beam([sg * 4.2, RH, z], [sg * 4.2, 13.5, z], 0.18, tim);   // the hammer post
        const ab = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI / 2; ab.push([sg * (4.2 - Math.sin(a) * 2.6), 13.5 + (1 - Math.cos(a)) * 1.8, z]); } for (let k = 0; k < 10; k++) o += beam(ab[k], ab[k + 1], 0.13, tim);
        o += beam([sg * RX, RH, z], [0, RR, z], 0.17, '#2e2014');   // the principal rafter
        // the angel on the hammer's end: wings spread up and back, gilt, a shield on its breast
        const an = [sg * 4.0, RH - 0.05, z], ap = P(an), aw = pm(an); if (ap) { const s0 = 0.5 * aw;
          o += `<path d="M${f1(ap[0])} ${f1(ap[1] - s0 * 0.2)} Q${f1(ap[0] - sg * s0 * 1.2)} ${f1(ap[1] - s0 * 1.4)} ${f1(ap[0] - sg * s0 * 0.4)} ${f1(ap[1] - s0 * 1.8)} Q${f1(ap[0] - sg * s0 * 0.2)} ${f1(ap[1] - s0 * 0.9)} ${f1(ap[0])} ${f1(ap[1] - s0 * 0.5)} Z" fill="#c8982a" stroke="${INK}" stroke-width="1.2"/>`;
          o += `<path d="M${f1(ap[0])} ${f1(ap[1] - s0 * 0.2)} Q${f1(ap[0] + sg * s0 * 0.9)} ${f1(ap[1] - s0 * 1.2)} ${f1(ap[0] + sg * s0 * 0.5)} ${f1(ap[1] - s0 * 1.5)} Q${f1(ap[0] + sg * s0 * 0.25)} ${f1(ap[1] - s0 * 0.8)} ${f1(ap[0])} ${f1(ap[1] - s0 * 0.5)} Z" fill="#a87a1a" stroke="${INK}" stroke-width="1.2"/>`;
          o += `<path d="M${f1(ap[0] - s0 * 0.22)} ${f1(ap[1] - s0 * 0.55)} L${f1(ap[0] + s0 * 0.22)} ${f1(ap[1] - s0 * 0.55)} L${f1(ap[0] + s0 * 0.3)} ${f1(ap[1] + s0 * 0.5)} L${f1(ap[0] - s0 * 0.3)} ${f1(ap[1] + s0 * 0.5)} Z" fill="#d8c8a0" stroke="${INK}" stroke-width="1.1"/><circle cx="${f1(ap[0])}" cy="${f1(ap[1] - s0 * 0.75)}" r="${f1(s0 * 0.2)}" fill="#e0c8a0" stroke="${INK}" stroke-width="1"/><circle cx="${f1(ap[0])}" cy="${f1(ap[1] - s0 * 0.75)}" r="${f1(s0 * 0.32)}" fill="none" stroke="#e8c050" stroke-width="1.2" opacity="0.8"/>`;
          o += `<path d="M${f1(ap[0] - s0 * 0.16)} ${f1(ap[1] - s0 * 0.25)} L${f1(ap[0] + s0 * 0.16)} ${f1(ap[1] - s0 * 0.25)} L${f1(ap[0] + s0 * 0.14)} ${f1(ap[1] + s0 * 0.05)} L${f1(ap[0])} ${f1(ap[1] + s0 * 0.15)} L${f1(ap[0] - s0 * 0.14)} ${f1(ap[1] + s0 * 0.05)} Z" fill="#8a2228" stroke="${INK}" stroke-width="0.9"/>`; } }
        o += beam([-1.65, 15.3, z], [1.65, 15.3, z], 0.16, tim); }
      return o; } });

    // ---- the piers: clustered (a core and four shafts), a moulded base on a plinth, a carved capital; the arcade's
    // pointed arches between them in pale voussoirs, a string course over them
    // (no piers in the east bay: nothing stands between the nave and the doors)
    const PZ = [3.55, 7.05], PX = 3.75, AT = 9.4, SP = 6.9;
    for (const z of PZ) for (const sg of [-1, 1]) { const x = sg * PX;
      unit(b, [prismN(x, z, 0.62, 8, 0, 0.4, pale, () => [xx => xx.line(xx.umin, 0.3, xx.umax, 0.3, 0.004, xx.lw, '#2a2620', 0.6)], M('#a8a088')), prismN(x, z, 0.4, 8, 0.4, SP, pier, k2 => [courses(900 + k2 + Math.round(z * 10), 0.45, 'ashlar')])], [], { bias: 0, c: [x, 2, z] });
      items.push({ d: dist([x, SP + 0.2, z]) - 0.5, draw: () => { let o = ''; const pw = pm([x, SP, z]); const c0 = P([x, SP, z]); if (!c0) return '';
        // the capital: a bell of stiff leaves flaring to a square abacus
        const r0 = 0.48 * pw, r1 = 0.72 * pw, h0 = 0.45 * pw; o += `<path d="M${f1(c0[0] - r0)} ${f1(c0[1])} Q${f1(c0[0] - r0)} ${f1(c0[1] - h0 * 0.6)} ${f1(c0[0] - r1)} ${f1(c0[1] - h0)} L${f1(c0[0] + r1)} ${f1(c0[1] - h0)} Q${f1(c0[0] + r0)} ${f1(c0[1] - h0 * 0.6)} ${f1(c0[0] + r0)} ${f1(c0[1])} Z" fill="#b8b098" stroke="${INK}" stroke-width="1.4"/>`;
        for (let k = -2; k <= 2; k++) o += `<path d="M${f1(c0[0] + k * r0 * 0.4)} ${f1(c0[1])} Q${f1(c0[0] + k * r0 * 0.5)} ${f1(c0[1] - h0 * 0.7)} ${f1(c0[0] + k * r1 * 0.45)} ${f1(c0[1] - h0 * 0.85)}" stroke="#6a6450" stroke-width="1.2" fill="none"/><circle cx="${f1(c0[0] + k * r1 * 0.45)}" cy="${f1(c0[1] - h0 * 0.88)}" r="${f1(0.05 * pw)}" fill="#d8d0b8" stroke="${INK}" stroke-width="0.8"/>`;
        o += `<rect x="${f1(c0[0] - r1 * 1.05)}" y="${f1(c0[1] - h0 * 1.25)}" width="${f1(r1 * 2.1)}" height="${f1(h0 * 0.25)}" fill="#c8c0a8" stroke="${INK}" stroke-width="1.3"/>`;
        return o; } }); }
    for (const sg of [-1, 1]) { const zs = [0, ...PZ, RZ]; for (let k = 1; k < zs.length - 2; k++) {   // (from the first pier on: the bay by the west wall is too close to read)
      const za = zs[k] + (k ? 0.45 : 0), zb = zs[k + 1] - (k < zs.length - 2 ? 0.45 : 0), x = sg * PX;
      items.push({ d: dist([x, 8.5, (za + zb) / 2]) + 0.3, draw: () => { let o = ''; const pts = arch(za, zb, SP + 0.25, AT, 16), th = 0.42, xf = x - sg * th;
        // the arcade wall over the arch, from the pier tops to the string course, the arch cut through it
        const za0 = k ? zs[k] : 0, zb0 = k < zs.length - 2 ? zs[k + 1] : RZ, rect = [[xf, SP + 0.25, za0], [xf, 10.0, za0], [xf, 10.0, zb0], [xf, SP + 0.25, zb0]].map(P), hole = pts.map(([z, y]) => P([xf, y, z]));
        if (!rect.some(v => !v) && !hole.some(v => !v)) { const ys = rect.map(v => v[1]); o += `<path d="${polyD(rect)} ${polyD(hole)}" fill-rule="evenodd" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#8a8472'], [1, '#b0a890']])}" stroke="${INK}" stroke-width="1.4"/><path d="${polyD(rect)} ${polyD(hole)}" fill-rule="evenodd" fill="url(#mottle)" opacity="0.45"/>`;
          for (let yy = SP + 0.65; yy < 10; yy += 0.42) o += line3([xf - sg * 0.002, yy, za0], [xf - sg * 0.002, yy, zb0], 0.8, '#3a362e', 0.35); }
        // the arch's soffit (its underside, seen up into it) and its voussoirs round the face, a hood mould over
        const inner = pts.slice(1, -1).map(([z, y]) => [x, y, z]);
        // the soffit, quad by quad, only where it faces us (the far half of the arch's underside), darker where it faces down
        for (let j = 0; j < inner.length - 1; j++) { const p0 = inner[j], p1 = inner[j + 1], m = [(p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], t = [p1[1] - p0[1], p1[2] - p0[2]], L = Math.hypot(...t) || 1;
          let n = [-t[1] / L, t[0] / L]; const cz2 = (za + zb) / 2; if (n[1] * (cz2 - m[1]) + n[0] * (SP - m[0]) < 0 && false) n = [-n[0], -n[1]];
          const toC = [cam.E - m[0], cam.cz - m[1]]; const into = (m[1] < cz2 ? 1 : -1); n = [n[0] * Math.sign(n[1] * into || 1), n[1] * Math.sign(n[1] * into || 1)];
          if (n[0] * toC[0] + n[1] * toC[1] <= 0) continue;
          const q = [[xf, p0[1], p0[2]], [xf, p1[1], p1[2]], [x + sg * th, p1[1], p1[2]], [x + sg * th, p0[1], p0[2]]];
          const sc = mix('#c0b8a0', '#6a6456', 0.25 + 0.5 * Math.max(0, -n[0])); o += quad(q, sc, 0, ` stroke="${sc}" stroke-width="1"`) + (j % 2 ? line3(q[1], q[2], 1.1, '#3a362e', 0.7) : ''); }
        const outer = inner.map(([xx, y, z]) => [xx, y + 0.38 * Math.min(1, (y - SP) / 0.4), z]);
        const fc = [...inner.map(p => [xf, p[1], p[2]]), ...outer.slice().reverse().map(p => [xf, p[1], p[2]])].map(P); if (!fc.some(v => !v)) { o += `<path d="${polyD(fc)}" fill="#cec6ae" stroke="${INK}" stroke-width="1.3"/>`;
          for (let j = 2; j < inner.length - 2; j += 2) o += line3([xf, inner[j][1], inner[j][2]], [xf, outer[j][1], outer[j][2]], 1.1, '#3a362e', 0.7); }
        for (let j = 0; j < outer.length - 1; j++) o += line3([xf - sg * 0.02, outer[j][1] + 0.05, outer[j][2]], [xf - sg * 0.02, outer[j + 1][1] + 0.05, outer[j + 1][2]], 0.07 * pm(outer[j]) + 1.5, '#d8d0b8');
        return o; } }); }
      items.push({ d: dist([sg * PX, 9.9, 7]) + 0.5, draw: () => beam([sg * (PX - 0.45), 9.95, 0], [sg * (PX - 0.45), 9.95, RZ], 0.16, '#a8a088') }); }

    // ---- the east end: the gallery across it on slim shafts, its pierced parapet, stairs up at both sides
    unit(b, [box(-RX, RX, GY - 0.25, GY, GZ, RZ, pale, { front: [x => x.line(x.umin, 0.18, x.umax, 0.18, 0.004, x.lw * 1.2, '#2a2620', 0.6)] })], [], { bias: -0.6, c: [0, GY, GZ + 0.7] });
    items.push({ d: dist([0, GY + 0.5, GZ]) - 0.3, draw: () => { let o = ''; const y0 = GY, y1 = GY + 0.5, z = GZ;
      const PE = RX - 0.68;   // (the parapet stops short of the walls: the stairs come up through the gaps at its ends)
      o += quad([[-PE, y0, z], [RX, y0, z], [RX, y1, z], [-PE, y1, z]], '#b8b098', 1.4);
      for (let u = -PE + 0.3; u < RX - 0.2; u += 0.5) { const pts = arch(u - 0.16, u + 0.16, y0 + 0.08, y1 - 0.08, 8).map(([a, c]) => [a, c, z - 0.005]); o += quad(pts, '#1e1a16', 0.9); }
      o += quad([[-PE, y1, z - 0.06], [RX, y1, z - 0.06], [RX, y1 + 0.12, z - 0.06], [-PE, y1 + 0.12, z - 0.06]], '#c8c0a8', 1.2);
      for (const sg of [-1]) { const nx = sg * PE; o += quad([[nx - 0.09, y0, z - 0.09], [nx + 0.09, y0, z - 0.09], [nx + 0.09, y1 + 0.35, z - 0.09], [nx - 0.09, y1 + 0.35, z - 0.09]], '#c8c0a8', 1.4); const cp = P([nx, y1 + 0.42, z - 0.09]); if (cp) o += `<circle cx="${f1(cp[0])}" cy="${f1(cp[1])}" r="${f1(0.1 * pm([nx, y1, z]))}" fill="#d8d0b8" stroke="${INK}" stroke-width="1.2"/>`; }   // the newel posts at the stair heads
      return o; } });
    // the gallery carried on stone corbels let into the east wall between the doors (no posts in front of them)
    // (the gallery is a stone slab carried in the east wall: its front moulded, a shadow under its lip)
    for (const sg of [-1]) items.push({ d: dist([sg * (RX - 0.45), 1.7, GZ - 1.6]) + 0.1, draw: () => { let o = ''; const n = 12, z0 = GZ - 3.0, z1 = GZ, x0 = sg * RX, x1 = sg * (RX - 0.6), rise = GY / n, run = (z1 - z0) / n;
      const prof = [[x1, 0, z0]]; for (let k = 0; k < n; k++) prof.push([x1, rise * (k + 1), z0 + run * k], [x1, rise * (k + 1), z0 + run * (k + 1)]); prof.push([x1, GY - 0.25, z1], [x1, 0, z1]);
      const q = prof.map(P); if (q.some(v => !v)) return ''; const ys = q.map(v => v[1]); o += `<path d="${polyD(q)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#a8a088'], [1, '#6a6450']])}" stroke="${INK}" stroke-width="1.6"/><path d="${polyD(q)}" fill="url(#mottle)" opacity="0.4"/>`;
      for (let k = 0; k < n; k++) { const y = rise * (k + 1), za = z0 + run * k; o += quad([[x0, y - rise, za], [x1, y - rise, za], [x1, y, za], [x0, y, za]], mix('#8a8270', '#ffd890', 0.05), 1) + line3([x0, y, za], [x1, y, za], 0.02 * pm([x1, y, za]), '#e0d8c0', 0.7); }
      o += beam([x1, 0.95, z0], [x1, GY + 0.85, z1 - 0.1], 0.05, '#24242c');
      return o; } });

    // ---- the doors of the worlds: each its own surround in its world's stone, the doorway on the world beyond (its
    // painting drifting, its weather, its haze), the leaf swung back into the church, a plaque with the world's two
    // signs, candles burning either side, the world's light spilling out over the floor
    const doorAt = (wk, xc, y0, w, h, idx) => { const D0 = DOORS[wk], zf = RZ - 0.02, sh = D0.sh;
      const open = sh === 'rect' ? [[xc - w / 2, y0], [xc + w / 2, y0], [xc + w / 2, y0 + h], [xc - w / 2, y0 + h]] : sh === 'round' ? (() => { const r0 = w / 2, pts = [[xc - r0, y0], [xc - r0, y0 + h - r0]]; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; pts.push([xc - Math.cos(a) * r0, y0 + h - r0 + Math.sin(a) * r0]); } pts.push([xc + r0, y0]); return pts; })() : arch(xc - w / 2, xc + w / 2, y0, y0 + h, 12);
      const sur = open.map(([u, v]) => [xc + (u - xc) * 1.22, y0 + (v - y0) * 1.08]);
      items.push({ tag: 'door_' + wk, d: dist([xc, y0 + h / 2, RZ]) + 0.2, draw: () => { let o = ''; const q = open.map(([u, v]) => P([u, v, zf])), qs = sur.map(([u, v]) => P([u, v, zf - 0.08])); if (q.some(v => !v) || qs.some(v => !v)) return '';
        const ys = qs.map(v => v[1]), xs = qs.map(v => v[0]); o += `<path d="${polyD(qs)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, mix(D0.st, '#ffffff', 0.15)], [1, mix(D0.st, '#000000', 0.35)]])}" stroke="${INK}" stroke-width="1.6"/><path d="${polyD(qs)}" fill="url(#mottle)" opacity="0.5"/>`;
        // the surround's blocks: joints round it
        for (let k = 1; k < open.length - 1; k += 2) { const a = P([open[k][0], open[k][1], zf - 0.085]), c = P([sur[k][0], sur[k][1], zf - 0.085]); if (a && c) o += `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])}" stroke="${INK}" stroke-width="0.9" opacity="0.6"/>`; }
        // the world beyond: its painting behind the doorway, drifting, clipped to the opening; weather; haze; the jambs' reveal
        const cid = K.id('dv'); K.S.DEFS.push(`<clipPath id="${cid}"><path d="${polyD(q)}"/></clipPath>`);
        const bx = [Math.min(...q.map(v => v[0])), Math.max(...q.map(v => v[0]))], by = [Math.min(...q.map(v => v[1])), Math.max(...q.map(v => v[1]))], ww = bx[1] - bx[0], hh = by[1] - by[0];
        let g = `<rect x="${f1(bx[0] - 2)}" y="${f1(by[0] - 2)}" width="${f1(ww + 4)}" height="${f1(hh + 4)}" fill="#0a0806"/>`;
        if (VSRC[wk]) { const ih = hh * 1.15, iw = ih * 1110 / 360, drift = (0.5 + 0.42 * Math.sin(cam.t * 0.06 + idx * 1.9)) * (iw - ww); g += `<image href="${VSRC[wk]}" x="${f1(bx[0] - drift)}" y="${f1(by[0] - hh * 0.1)}" width="${f1(iw)}" height="${f1(ih)}" preserveAspectRatio="none"/>`; }
        g += `<rect x="${f1(bx[0])}" y="${f1(by[0])}" width="${f1(ww)}" height="${f1(hh)}" fill="${lin(0, by[0], 0, by[1], [[0, D0.glow, 0.1], [0.75, D0.glow, 0], [1, '#05040a', 0.3]])}"/>`;
        { const [col, dir, spd, n, sz] = D0.wx, r = rng(idx * 31 + 7); for (let k = 0; k < n; k++) { const u0 = r(), v0 = r(), sp = spd * (0.6 + r() * 0.8), tt = cam.t * sp / h, u = (u0 + dir[0] * tt + 1000) % 1, v = (v0 - dir[1] * tt + 1000) % 1, px = bx[0] + u * ww, py = by[0] + v * hh, s2 = Math.max(0.8, sz * pm([xc, y0, RZ]) * (0.6 + r() * 0.8));
          g += wk === 'coast' ? `<path d="M${f1(px)} ${f1(py)} l${f1(-dir[0] * s2 * 4)} ${f1(-dir[1] * s2 * 4)}" stroke="${col}" stroke-width="0.8" opacity="0.6"/>` : `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(s2)}" fill="${col}" opacity="${f1(0.5 + 0.4 * Math.sin(cam.t * 2 + k))}"/>`; } }
        if (['foundry', 'coast', 'hive', 'sky'].includes(wk)) { const fl = Math.max(0, Math.sin(cam.t * 1.3 + idx * 2.1) - 0.93) * 12; if (fl > 0) g += `<rect x="${f1(bx[0])}" y="${f1(by[0])}" width="${f1(ww)}" height="${f1(hh)}" fill="#e8eeff" opacity="${f1(Math.min(0.6, fl))}"/>`; }
        // the reveal: the jambs' inner faces receding into the wall, darker toward the world
        for (const sg of [-1, 1]) { const ex = xc + sg * w / 2, rq = [[ex, y0, zf], [ex, y0, zf + 0.55], [ex, y0 + h * 0.75, zf + 0.55], [ex, y0 + h * 0.75, zf]].map(P); if (!rq.some(v => !v)) g += `<path d="${polyD(rq)}" fill="${mix(D0.st, '#000', 0.55)}" stroke="${INK}" stroke-width="1"/>`; }
        o += `<g clip-path="url(#${cid})">${g}</g><path d="${polyD(q)}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
        // what the world has done to its door
        const top = P([xc, y0 + h * 1.08, zf - 0.09]), pw = pm([xc, y0 + h, RZ]);
        const topAt = du => { if (sh === 'rect') return y0 + h; const r0 = w / 2, a = Math.min(1, Math.abs(du) / r0); return sh === 'round' ? y0 + h - r0 + Math.sqrt(1 - a * a) * r0 : y0 + h - (h - (y0 + h - w * 0.6 - y0)) * 0 - a * w * 0.6; };
        if (D0.ex === 'ice') for (let k = 0; k < 9; k++) { const du = ((k + 0.5) / 9 - 0.5) * w * 0.92, a = P([xc + du, topAt(du) - 0.01, zf - 0.1]); if (a) { const L = (0.07 + (k * 37 % 10) / 60) * pw; o += `<path d="M${f1(a[0] - 0.022 * pw)} ${f1(a[1])} L${f1(a[0] + 0.022 * pw)} ${f1(a[1])} L${f1(a[0])} ${f1(a[1] + L)} Z" fill="#e0f0ff" stroke="${INK}" stroke-width="0.8"/>`; } }
        // (vines on the gallery start above the parapet's line)
        if (D0.ex === 'vines') { const r = rng(idx + 5); for (const sg of [-1, 1]) { const ux = xc + sg * w * 0.6, yb = y0 + (y0 > 0.5 ? 0.45 : 0); let p = [ux, yb, zf - 0.1]; const n = 5 + Math.floor(r() * 3); for (let j = 0; j < n; j++) { const p2 = [ux + (r() - 0.5) * 0.06, yb + (j + 1) * h * 0.1, zf - 0.1]; o += line3(p, p2, Math.max(1, 0.025 * pw), '#3a5a2a'); const lf = P(p2); if (lf) o += `<ellipse cx="${f1(lf[0] + sg * 0.03 * pw)}" cy="${f1(lf[1])}" rx="${f1(0.05 * pw)}" ry="${f1(0.025 * pw)}" fill="#4a7a3a" stroke="${INK}" stroke-width="0.6"/>`; p = p2; } } }
        if (D0.ex === 'roots') { const r = rng(idx); for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) { const sx = xc + sg * w * (0.55 + k * 0.05); o += line3([sx, topAt(sg * w * 0.45) + 0.05, zf - 0.1], [sx + sg * 0.02, y0 + h * (0.3 + r() * 0.3), zf - 0.1], Math.max(1.2, 0.035 * pw), '#4a3422'); } }
        if (D0.ex === 'comb' && top) for (let k = 0; k < 7; k++) { const hx = top[0] + (k - 3) * 0.075 * pw, hy = top[1] + (k % 2) * 0.04 * pw, r0 = 0.04 * pw; o += `<path d="M${[0, 1, 2, 3, 4, 5].map(j => { const a = j * Math.PI / 3; return f1(hx + Math.cos(a) * r0) + ' ' + f1(hy + Math.sin(a) * r0); }).join(' L')} Z" fill="#d8a830" stroke="${INK}" stroke-width="0.8"/>`; }
        if (D0.ex === 'broken' && top) o += `<path d="M${f1(top[0] - 0.1 * pw)} ${f1(top[1])} L${f1(top[0] + 0.05 * pw)} ${f1(top[1] + 0.12 * pw)} L${f1(top[0] + 0.25 * pw)} ${f1(top[1] + 0.02 * pw)} L${f1(top[0] + 0.35 * pw)} ${f1(top[1] - 0.02 * pw)} Z" fill="#05040a"/>`;
        if (D0.ex === 'ember') o += glow([xc, y0 + h * 0.5, zf - 0.1], 1.3, '#8a50ff', 0.18);
        if (D0.ex === 'frost') o += `<path d="${polyD(qs)}" fill="none" stroke="#f0f8ff" stroke-width="${f1(Math.max(1.5, 0.05 * pw))}" opacity="0.6"/>`;
        if (D0.ex === 'gilt') o += `<path d="${polyD(qs)}" fill="none" stroke="#d8b050" stroke-width="${f1(Math.max(1.2, 0.03 * pw))}" opacity="0.8"/>`;
        if (D0.ex === 'soot' && top) o += `<path d="M${f1(top[0] - 0.3 * pw)} ${f1(top[1] + 0.1 * pw)} Q${f1(top[0])} ${f1(top[1] - 0.6 * pw)} ${f1(top[0] + 0.3 * pw)} ${f1(top[1] + 0.1 * pw)} Z" fill="#05040a" opacity="0.4"/>`;
        if (D0.ex === 'salt' || D0.ex === 'sulphur') { const r = rng(idx + 9); for (let k = 0; k < 10; k++) { const a = P([xc + (r() - 0.5) * w * 1.3, y0 + r() * 0.5, zf - 0.09]); if (a) o += `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(Math.max(0.8, 0.02 * pw))}" fill="${D0.ex === 'salt' ? '#e0e8e8' : '#e8d040'}" opacity="0.7"/>`; } }
        if (D0.ex === 'steam') for (let k = 0; k < 3; k++) { const t = (cam.t * 0.2 + k / 3) % 1, a = P([xc + Math.sin(t * 4 + k) * 0.15, y0 + h * (0.9 + t * 0.6), zf - 0.2]); if (a) o += `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1((0.1 + t * 0.2) * pw)}" fill="#e8ecf0" opacity="${f1(0.25 * (1 - t))}"/>`; }
        // the plaque over the arch with the world's two signs
        if (top) { const pw2 = 0.42 * pw, ph = 0.14 * pw; o += `<rect x="${f1(top[0] - pw2 / 2)}" y="${f1(top[1] - ph * 1.1)}" width="${f1(pw2)}" height="${f1(ph)}" fill="${mix(D0.st, '#ffffff', 0.3)}" stroke="${INK}" stroke-width="1"/>`;
          for (const [dx, col] of [[-0.28, D0.glow], [0.28, mix(D0.glow, '#000', 0.3)]]) o += `<circle cx="${f1(top[0] + dx * pw2)}" cy="${f1(top[1] - ph * 0.6)}" r="${f1(ph * 0.33)}" fill="${col}" stroke="${INK}" stroke-width="0.8"/>`; }
        return o; } });
      // (the game's mask of the doorways alone, ROOM_MASK_TAG=opens: the church picture is cut open there and each world's
      // living vista, scripts/door_vista.gd, shows through from behind; room_bake.py)
      if (process.env.ROOM_MASK_TAG === 'opens') items.push({ tag: 'opens', d: dist([xc, y0 + h / 2, RZ]) + 0.19, draw: () => { const q = open.map(([u, v]) => P([u, v, zf])); return q.some(v => !v) ? '' : `<path d="${polyD(q)}" fill="#fff"/>`; } });
      items.push({ d: dist([xc, y0 + h / 2, RZ - 0.4]) - 0.2, draw: () => glow([xc, y0 + h * 0.45, RZ - 0.3], 1.3, D0.glow, 0.22) });
      // the leaf stands open inward, into the world (so nothing of it crosses the next door): a dark sliver at the left
      // jamb inside the doorway, its iron straps; a candle burning either side of the door
      items.push({ d: dist([xc, y0 + h / 2, RZ - 0.35]) - 0.05, draw: () => { const lh = (sh === 'rect' ? h : h - w * 0.5) * 0.98, hx = xc - w / 2 + 0.02;
        // (the leaf drawn inside the doorway's outline only: seen from below an upper door's leaf otherwise hung down over the gallery)
        const q = open.map(([u, v]) => P([u, v, RZ - 0.02])); if (q.some(v => !v)) return ''; const cid = K.id('lf'); K.S.DEFS.push(`<clipPath id="${cid}"><path d="${polyD(q)}"/></clipPath>`);
        let lf = quad([[hx, y0 + 0.02, RZ - 0.02], [hx + 0.16, y0 + 0.02, RZ + 0.55], [hx + 0.16, y0 + lh * 0.9, RZ + 0.55], [hx, y0 + lh, RZ - 0.02]], mix('#2a1c12', D0.glow, 0.15), 1.2);
        for (const t of [0.2, 0.7]) lf += line3([hx, y0 + lh * t, RZ - 0.025], [hx + 0.14, y0 + lh * t * 0.95, RZ + 0.5], 0.025 * pm([xc, y0, RZ]) + 0.8, '#24242c');
        let o = (y0 < 0.5 ? glow([xc, y0 + 0.02, RZ - 0.7], 1.6, D0.glow, 0.3) : '') + `<g clip-path="url(#${cid})">${lf}</g>`;
        if (y0 < 0.5) for (const sg of [-1, 1]) o += candle([xc + sg * w * 0.8, y0, RZ - 0.3], 0.2 + 0.06 * ((idx + sg) % 2));   // (candles on the floor only: the gallery's would show under its parapet)
        return o; } }); };
    LOWER.forEach(([wk, x], i) => doorAt(wk, x, 0, 0.78, 2.45, i));   // (every world's door the same size, both rows)
    UPPER.forEach(([wk, x], i) => doorAt(wk, x, GY + 0.0, 0.78, 2.45, 8 + i));

    // ---- the sealed door: larger, closed, black oak bound in iron, chained across with a great lock; frost creeping out
    // of its seams onto the stone; a cold light breathing at the cracks
    items.push({ d: dist([0, 1.5, RZ]) + 0.15, draw: () => { let o = ''; const w = 1.6, h = 2.95, zf = RZ - 0.03, br = 0.5 + 0.5 * Math.sin(cam.t * 0.7);
      const sur = arch(-w / 2 - 0.42, w / 2 + 0.42, 0, h + 0.5, 14).map(([u, v]) => [u, v, zf - 0.08]), op = arch(-w / 2, w / 2, 0, h, 14).map(([u, v]) => [u, v, zf - 0.1]);
      o += glow([0, 1.6, RZ - 0.3], 3.4, '#9ac8ff', 0.12 + 0.08 * br);
      o += quad(sur, '#3a3a44', 1.8) + quad(sur, 'url(#mottle)', 0, ' opacity="0.6"');
      for (let k = 1; k < 14; k++) { const a = Math.PI * k / 14, sp = h - w * 0.6, ip = [-Math.cos(a) * w / 2, sp + Math.sin(a) * (h - sp), zf - 0.09], opn = [-Math.cos(a) * (w / 2 + 0.42), sp + Math.sin(a) * (h + 0.5 - sp), zf - 0.09]; o += line3(ip, opn, 1.1, '#14141a', 0.7); }
      o += quad(op, '#1a1210', 1.6); const lq = op.map(([u, v, z]) => [u, v, z - 0.01]);
      for (let k = 1; k < 6; k++) o += line3([-w / 2 + k * w / 6, 0.02, zf - 0.11], [-w / 2 + k * w / 6, h - 0.5 - Math.abs(k - 3) * 0.12, zf - 0.11], 1.1, '#05040a', 0.7);
      for (const y of [0.4, 1.3, 2.2]) o += line3([-w / 2, y, zf - 0.12], [w / 2, y, zf - 0.12], 0.06 * pm([0, y, RZ]) + 1, '#2a2a32');
      for (let k = 0; k < 24; k++) { const p = P([-w / 2 + 0.1 + (k % 8) * (w - 0.2) / 7, 0.4 + Math.floor(k / 8) * 0.9, zf - 0.125]); if (p) o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(1, 0.025 * pm([0, 1, RZ])))}" fill="#4a4a54"/>`; }
      // the seam between the leaves, the cold light leaking through it and along the threshold
      o += line3([0, 0.02, zf - 0.13], [0, h - 0.05, zf - 0.13], 0.03 * pm([0, 1.5, RZ]) + 1, '#c8e8ff', 0.55 + 0.35 * br) + line3([-w / 2, 0.03, zf - 0.13], [w / 2, 0.03, zf - 0.13], 0.03 * pm([0, 0, RZ]) + 1, '#c8e8ff', 0.5 + 0.3 * br);
      // the chains, crossed, sagging in links; the lock where they meet
      for (const [a, c] of [[[-w / 2 - 0.3, h * 0.8], [w / 2 + 0.3, h * 0.22]], [[w / 2 + 0.3, h * 0.8], [-w / 2 - 0.3, h * 0.22]]]) { const n = 22; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.18, p = P([x, y, zf - 0.2]), pw = pm([x, y, RZ]); if (!p) continue;
        o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1((k % 2 ? 0.035 : 0.06) * pw)}" ry="${f1((k % 2 ? 0.06 : 0.035) * pw)}" fill="none" stroke="#3a3a44" stroke-width="${f1(Math.max(1.2, 0.022 * pw))}"/>`; } }
      const lk = P([0, h * 0.5 - 0.15, zf - 0.25]), lw = pm([0, 1.4, RZ]); if (lk) o += `<path d="M${f1(lk[0] - 0.1 * lw)} ${f1(lk[1] - 0.12 * lw)} A${f1(0.1 * lw)} ${f1(0.12 * lw)} 0 0 1 ${f1(lk[0] + 0.1 * lw)} ${f1(lk[1] - 0.12 * lw)}" stroke="#4a4a54" stroke-width="${f1(0.03 * lw)}" fill="none"/><rect x="${f1(lk[0] - 0.16 * lw)}" y="${f1(lk[1] - 0.12 * lw)}" width="${f1(0.32 * lw)}" height="${f1(0.28 * lw)}" rx="${f1(0.04 * lw)}" fill="#3a3a44" stroke="${INK}" stroke-width="1.4"/><path d="M${f1(lk[0])} ${f1(lk[1] - 0.02 * lw)} l0 ${f1(0.08 * lw)}" stroke="#05040a" stroke-width="${f1(0.03 * lw)}"/>`;
      // frost: crystals creeping out over the surround and the floor before it, a rime on the chains
      const r = rng(77); for (let k = 0; k < 70; k++) { const a = r() * Math.PI, rr2 = 0.95 + r() * 0.6, u = -Math.cos(a) * (w / 2 + 0.42) * rr2 * (r() < 0.5 ? 1 : 0.85), v = Math.max(0, Math.sin(a) * (h + 0.4) * rr2 * 0.9), p = P([u, v, zf - 0.1]), pw = pm([u, v, RZ]); if (!p) continue; const L = (0.03 + r() * 0.06) * pw, an = r() * Math.PI;
        o += `<path d="M${f1(p[0] - Math.cos(an) * L)} ${f1(p[1] - Math.sin(an) * L)} L${f1(p[0] + Math.cos(an) * L)} ${f1(p[1] + Math.sin(an) * L)} M${f1(p[0] - Math.cos(an + 1.05) * L)} ${f1(p[1] - Math.sin(an + 1.05) * L)} L${f1(p[0] + Math.cos(an + 1.05) * L)} ${f1(p[1] + Math.sin(an + 1.05) * L)}" stroke="#e8f4ff" stroke-width="${f1(Math.max(0.6, 0.008 * pw))}" opacity="${f1(0.5 + r() * 0.4)}"/>`; }
      const fz = P([0, 0.005, RZ - 0.6]), fw = pm([0, 0, RZ - 0.6]); if (fz) o += `<ellipse cx="${f1(fz[0])}" cy="${f1(fz[1])}" rx="${f1(1.3 * fw)}" ry="${f1(0.35 * fw)}" fill="${rad(fz[0], fz[1], 1.3 * fw, [[0, '#d8ecff', 0.35], [1, '#d8ecff', 0]])}"/>`;
      // a carved eye in the keystone over it, worn
      const ey = P([0, h + 0.35, zf - 0.1]); if (ey) o += `<path d="M${f1(ey[0] - 0.16 * lw)} ${f1(ey[1])} Q${f1(ey[0])} ${f1(ey[1] - 0.1 * lw)} ${f1(ey[0] + 0.16 * lw)} ${f1(ey[1])} Q${f1(ey[0])} ${f1(ey[1] + 0.1 * lw)} ${f1(ey[0] - 0.16 * lw)} ${f1(ey[1])} Z" fill="#c8c0b0" stroke="${INK}" stroke-width="1.1"/><circle cx="${f1(ey[0])}" cy="${f1(ey[1])}" r="${f1(0.045 * lw)}" fill="#2a2a34"/>`;
      return o; } });

    // ---- the rood over the nave: a beam between the last piers, the great cross with the figure, Mary and John either side
    items.push({ d: dist([0, 10.5, 10.5]) - 0.2, draw: () => { let o = beam([-2.6, 9.6, 10.5], [2.6, 9.6, 10.5], 0.26, '#4a3220') + line3([-2.4, 9.6, 10.5], [-2.0, RH + 2.0, 10.5], 1.4, '#3a3a44', 0.8) + line3([2.4, 9.6, 10.5], [2.0, RH + 2.0, 10.5], 1.4, '#3a3a44', 0.8); const z = 10.5; o += glow([0, 12.2, 11], 2.2, '#c8d8ff', 0.15);
      o += beam([0, 9.6, z], [0, 13.6, z], 0.2, '#5a3a22') + beam([-1.1, 12.5, z], [1.1, 12.5, z], 0.18, '#5a3a22');
      const fig = [[0, 12.55], [-0.95, 12.5], [-0.95, 12.42], [-0.12, 12.35], [-0.14, 11.4], [-0.08, 10.55], [0.08, 10.55], [0.14, 11.4], [0.12, 12.35], [0.95, 12.42], [0.95, 12.5]].map(([x, y]) => P([x, y, z - 0.12])); if (!fig.some(v => !v)) o += `<path d="${polyD(fig)}" fill="#c8a888" stroke="${INK}" stroke-width="1.4"/>`;
      const hd = P([0, 12.75, z - 0.12]), hw = pm([0, 12.7, z]); if (hd) o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(0.13 * hw)}" fill="#c8a888" stroke="${INK}" stroke-width="1.2"/><circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(0.28 * hw)}" fill="none" stroke="#d8b050" stroke-width="${f1(Math.max(1.5, 0.04 * hw))}"/>`;
      for (const [x, col] of [[-1.6, '#2a3a6a'], [1.6, '#6a2a22']]) { const fq = [[x - 0.2, 9.62], [x + 0.2, 9.62], [x + 0.16, 10.7], [x - 0.16, 10.7]].map(([a, c]) => P([a, c, z - 0.05])); if (!fq.some(v => !v)) o += `<path d="${polyD(fq)}" fill="${col}" stroke="${INK}" stroke-width="1.3"/>`; const hp = P([x, 10.85, z - 0.05]); if (hp) o += `<circle cx="${f1(hp[0])}" cy="${f1(hp[1])}" r="${f1(0.12 * hw)}" fill="#c8a888" stroke="${INK}" stroke-width="1.1"/>`; }
      for (const x of [-2.3, -0.6, 0.6, 2.3]) o += candle([x, 9.72, z], 0.25);
      return o; } });

    // ---- the corona: an iron wheel of candles hung on a long chain from the ridge over the middle of the nave
    items.push({ d: dist(CORONA) - 0.2, draw: () => { let o = glow(CORONA, 4.5, '#ffc070', 0.28); const R0 = 1.25, ring = []; for (let k = 0; k <= 36; k++) { const a = k / 36 * Math.PI * 2; ring.push([Math.cos(a) * R0, CORONA[1], CORONA[2] + Math.sin(a) * R0]); }
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.3; o += line3([Math.cos(a) * R0, CORONA[1], CORONA[2] + Math.sin(a) * R0], [0, CORONA[1] + 1.6, CORONA[2]], 1.2, '#3a3a44', 0.8); }
      o += line3([0, CORONA[1] + 1.6, CORONA[2]], [0, RR - 0.2, CORONA[2]], 1.6, '#3a3a44', 0.8);
      const half = far => { let s = ''; for (let k = 0; k < 36; k++) { const a = (k + 0.5) / 36 * Math.PI * 2; if ((Math.sin(a) > 0) !== far) continue; s += line3(ring[k], ring[k + 1], 0.05 * pm(ring[k]) + 2, INK) + line3(ring[k], ring[k + 1], 0.05 * pm(ring[k]), far ? '#2a2a32' : '#4a4a54'); }
        for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.1; if ((Math.sin(a) > 0) !== far) continue; s += candle([Math.cos(a) * R0, CORONA[1] + 0.02, CORONA[2] + Math.sin(a) * R0], 0.2 + (k % 3) * 0.05); } return s; };
      return o + half(true) + half(false); } });

    // ---- prickets before the piers, a hanging lamp in each aisle bay, banners from the hammer posts
    for (const z of PZ) for (const sg of [-1, 1]) items.push({ d: dist([sg * 3.0, 1.0, z - 0.3]), draw: () => { const x = sg * (z > 7 ? 2.6 : 3.0), zz = z - 0.35, pw = pm([x, 1, zz]); let o = line3([x, 0, zz], [x, 1.25, zz], 0.04 * pw + 2, INK) + line3([x, 0, zz], [x, 1.25, zz], 0.04 * pw, '#24242c');
      for (const a of [0.6, 2.7, 4.8]) o += line3([x, 0.25, zz], [x + Math.cos(a) * 0.22, 0, zz + Math.sin(a) * 0.22], 0.03 * pw, '#24242c');
      o += line3([x - 0.3, 1.25, zz], [x + 0.3, 1.25, zz], 0.03 * pw, '#24242c'); for (const dx of [-0.28, -0.14, 0, 0.14, 0.28]) o += candle([x + dx, 1.26, zz], 0.12 + Math.abs(dx) * 0.4);
      return o; } });
    for (const z of [5.3, 8.8]) for (const sg of [-1, 1]) items.push({ d: dist([sg * 4.5, 4.5, z]), draw: () => { const p3 = [sg * 4.5, 4.4, z], c = P(p3), pw = pm(p3); if (!c) return ''; const R0 = 0.11 * pw;
      return line3(p3, [sg * 4.5, RH - 0.1, z], 1, '#3a3a44', 0.7) + glow(p3, 1.2, '#ff5030', 0.18) + `<path d="M${f1(c[0] - R0)} ${f1(c[1] - R0 * 0.5)} Q${f1(c[0] - R0 * 1.1)} ${f1(c[1] + R0 * 0.8)} ${f1(c[0])} ${f1(c[1] + R0 * 1.1)} Q${f1(c[0] + R0 * 1.1)} ${f1(c[1] + R0 * 0.8)} ${f1(c[0] + R0)} ${f1(c[1] - R0 * 0.5)} Z" fill="${rad(c[0], c[1], R0, [[0, '#ffb090'], [0.6, '#c02818'], [1, '#5a0c08']])}" stroke="${INK}" stroke-width="1.2"/>`; } });
    for (const [z, sg, col, dev] of [[5.3, -1, '#6a1c22', 'cross'], [8.8, -1, '#2a3a5a', 'key'], [5.3, 1, '#2a3a5a', 'key'], [8.8, 1, '#6a1c22', 'cross']]) items.push({ d: dist([sg * 4.2, 9, z]) - 0.3, draw: () => { const x = sg * 4.2, top = 10.9, len = 3.0, w = 0.7, sw = Math.sin(cam.t * 0.5 + z) * 0.03;
      const q = [[x, top, z - w / 2], [x, top, z + w / 2], [x + sw, top - len, z + w / 2], [x + sw, top - len + 0.35, z], [x + sw, top - len, z - w / 2]].map(P); if (q.some(v => !v)) return ''; const ys = q.map(v => v[1]);
      let o = `<path d="${polyD(q)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, mix(col, '#ffe0b0', 0.2)], [1, mix(col, '#05040a', 0.4)]])}" stroke="${INK}" stroke-width="1.5"/><path d="${polyD(q)}" fill="url(#mottle)" opacity="0.5"/>` + line3([x, top + 0.02, z - w / 2 - 0.12], [x, top + 0.02, z + w / 2 + 0.12], 0.04 * pm([x, top, z]) + 1, '#3a2818');
      const c = P([x + sw * 0.5, top - 1.1, z]), cw = pm([x, top - 1, z]); if (c) o += dev === 'cross' ? `<path d="M${f1(c[0])} ${f1(c[1] - 0.25 * cw)} L${f1(c[0])} ${f1(c[1] + 0.3 * cw)} M${f1(c[0] - 0.13 * cw)} ${f1(c[1] - 0.08 * cw)} L${f1(c[0] + 0.13 * cw)} ${f1(c[1] - 0.08 * cw)}" stroke="#d8b050" stroke-width="${f1(Math.max(1.5, 0.05 * cw))}"/>` : `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 0.15 * cw)}" r="${f1(0.08 * cw)}" fill="none" stroke="#d8b050" stroke-width="${f1(Math.max(1.5, 0.04 * cw))}"/><path d="M${f1(c[0])} ${f1(c[1] - 0.07 * cw)} l0 ${f1(0.35 * cw)} m0 ${f1(-0.1 * cw)} l${f1(0.1 * cw)} 0" stroke="#d8b050" stroke-width="${f1(Math.max(1.5, 0.04 * cw))}" fill="none"/>`;
      return o; } });

    // ---- the knight's tomb in the left aisle: a chest with weepers in arcades round it, the effigy in mail on the lid,
    // hands joined, a dog at his feet; the font by the door on the right, its tall wooden cover lifted on a chain
    const TB = { x0: -5.3, x1: -4.35, z0: 8.0, z1: 10.2, h: 0.85 };
    unit(b, [box(TB.x0, TB.x1, 0, TB.h, TB.z0, TB.z1, pale, { right: [x => { let s = ''; for (let k = 0; k < 5; k++) { const u = x.umin + 0.22 + k * (x.umax - x.umin - 0.44) / 4, q = x.proj(arch(u - 0.18, u + 0.18, 0.12, 0.72, 8), 0.004); if (q) s += `<path d="${T.P2(q)}" fill="#5a564a" stroke="${INK}" stroke-width="${f1(x.lw)}"/>`; const hp = x.P(u, 0.55, 0.01); if (hp) s += `<circle cx="${f1(hp[0])}" cy="${f1(hp[1])}" r="${f1(0.05 * x.pxm)}" fill="#a8a088"/>`; const bq = x.proj([[u - 0.07, 0.15], [u + 0.07, 0.15], [u + 0.05, 0.5], [u - 0.05, 0.5]], 0.008); if (bq) s += `<path d="${T.P2(bq)}" fill="#a8a088"/>`; } return s; }], front: [x => x.line(x.umin, 0.75, x.umax, 0.75, 0.004, x.lw, '#2a2620', 0.6)] })], [], { bias: 0.1 });
    items.push({ d: dist([-4.82, 1.0, 9.1]) - 0.1, draw: () => { let o = ''; const y = TB.h + 0.02, xm = -4.82, dz = 3.0;
      const body = [[xm - 0.24, y, 8.35], [xm + 0.24, y, 8.35], [xm + 0.3, y + 0.16, 8.60], [xm + 0.28, y + 0.2, 9.30], [xm + 0.2, y + 0.16, 9.80], [xm - 0.2, y + 0.16, 9.80], [xm - 0.28, y + 0.2, 9.30], [xm - 0.3, y + 0.16, 8.60]].map(P); if (!body.some(v => !v)) o += `<path d="${polyD(body)}" fill="#a8a090" stroke="${INK}" stroke-width="1.3"/><path d="${polyD(body)}" fill="url(#mottle)" opacity="0.6"/>`;
      const hd = P([xm, y + 0.18, 8.30]), hw = pm([xm, y, 8.30]); if (hd) o += `<ellipse cx="${f1(hd[0])}" cy="${f1(hd[1])}" rx="${f1(0.13 * hw)}" ry="${f1(0.1 * hw)}" fill="#a8a090" stroke="${INK}" stroke-width="1.2"/>`;
      const hn = P([xm, y + 0.32, 8.85]); if (hn) o += `<path d="M${f1(hn[0] - 0.04 * hw)} ${f1(hn[1] + 0.05 * hw)} L${f1(hn[0])} ${f1(hn[1] - 0.1 * hw)} L${f1(hn[0] + 0.04 * hw)} ${f1(hn[1] + 0.05 * hw)} Z" fill="#b8b0a0" stroke="${INK}" stroke-width="1"/>`;
      o += line3([xm - 0.12, y + 0.22, 8.90], [xm - 0.12, y + 0.22, 9.90], 0.05 * hw, '#8a8478');   // the sword along him
      const dg = P([xm, y + 0.1, 10.00]); if (dg) o += `<ellipse cx="${f1(dg[0])}" cy="${f1(dg[1])}" rx="${f1(0.18 * hw)}" ry="${f1(0.08 * hw)}" fill="#a8a090" stroke="${INK}" stroke-width="1.1"/>`;
      return o; } });
    unit(b, [prismN(4.3, 2.3, 0.28, 8, 0, 0.6, pale, () => []), prismN(4.3, 2.3, 0.55, 8, 0.6, 1.05, pale, () => [x => { let s = ''; for (let k = 0; k < 2; k++) { const q = x.proj(arch(-0.12, 0.12, 0.08, 0.36, 6), 0.004); if (q) s += `<path d="${T.P2(q)}" fill="#6a6458" stroke="${INK}" stroke-width="${f1(x.lw * 0.8)}"/>`; } return s; }], M('#2a3a4a'))], [], { bias: 0 });
    items.push({ d: dist([4.3, 2.0, 2.3]) - 0.2, draw: () => { const c = [4.3, 1.75, 2.3], p = P(c), pw = pm(c); if (!p) return ''; let o = line3([4.3, 2.35, 2.3], [4.3, RH, 2.3], 1, '#3a3a44', 0.7);
      o += `<path d="M${f1(p[0] - 0.5 * pw)} ${f1(p[1])} L${f1(p[0] + 0.5 * pw)} ${f1(p[1])} L${f1(p[0] + 0.25 * pw)} ${f1(p[1] - 0.35 * pw)} L${f1(p[0])} ${f1(p[1] - 0.75 * pw)} L${f1(p[0] - 0.25 * pw)} ${f1(p[1] - 0.35 * pw)} Z" fill="#5a3e26" stroke="${INK}" stroke-width="1.4"/>`;
      for (const dx of [-0.25, 0, 0.25]) o += `<path d="M${f1(p[0] + dx * pw)} ${f1(p[1])} L${f1(p[0] + dx * 0.4 * pw)} ${f1(p[1] - 0.6 * pw)}" stroke="#2a1a10" stroke-width="1.2"/>`;
      return o; } });

    // ---- the crypt's door in the right wall: a low round arch, its stones heavy, a skull and crossed bones carved in
    // the keystone; the iron gate standing open against the wall; through it a short passage and the stair going DOWN,
    // its treads lit from below by candles in the crypt, the passage wall warm, a lantern on a bracket by the door
    { const ZC = 11.45, HW = 0.68, AH = 2.55, XW = RX + 0.9;   // (in the right wall near the east end, clear of the pier: the gallery's one stair is on the left)
      items.push({ tag: 'crypt', d: dist([RX, 1.2, ZC]) + 0.4, draw: () => { let o = ''; const op = arch(ZC - HW, ZC + HW, 0, AH, 12).map(([z, y]) => [RX - 0.005, y, z]), q = op.map(P); if (q.some(v => !v)) return '';
        const cid = K.id('cr'); K.S.DEFS.push(`<clipPath id="${cid}"><path d="${polyD(q)}"/></clipPath>`); let g = `<path d="${polyD(q)}" fill="#0a0604"/>`;
        // the passage: its far side wall (facing us, lit from below by the crypt's candles), its floor, then the stair falling away, each tread's top and nosing lit
        const sw = [[RX, 0, ZC + HW], [XW + 2.4, -2.4, ZC + HW], [XW + 2.4, 2.6, ZC + HW], [RX, 2.6, ZC + HW]].map(P); if (!sw.some(v => !v)) { const ys = sw.map(v => v[1]); g += `<path d="${polyD(sw)}" fill="${lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, '#1a120c'], [0.55, '#5a3a20'], [1, '#e09040']])}"/>`; for (let y = 0.35; y < 2.6; y += 0.32) g += line3([RX, y, ZC + HW - 0.01], [XW + 2.4, y - 1.2, ZC + HW - 0.01], 0.9, '#2a1a10', 0.5); }
        g += quad([[RX, 0, ZC - HW], [XW, 0, ZC - HW], [XW, 0, ZC + HW], [RX, 0, ZC + HW]], '#5a4a3a', 0.8);
        for (let k = 0; k < 7; k++) { const xa = XW + k * 0.45, rs = k < 2 ? 0.12 : 0.22, y = -[0.12, 0.24, 0.46, 0.68, 0.9, 1.12, 1.34][k], lit = Math.min(1, 0.45 + k * 0.12);   // (the first treads shallow, so their nosings show over the threshold)
          g += quad([[xa, y + rs, ZC - HW], [xa, y + rs, ZC + HW], [xa, y, ZC + HW], [xa, y, ZC - HW]], mix('#2a1c12', '#c87a3a', lit * 0.6), 0.8);   // the riser
          g += quad([[xa, y, ZC - HW], [xa + 0.45, y, ZC - HW], [xa + 0.45, y, ZC + HW], [xa, y, ZC + HW]], mix('#3a2a1c', '#e09a50', lit * 0.7), 0.8);   // the tread
          g += line3([xa, y + rs, ZC - HW], [xa, y + rs, ZC + HW], 2, '#ffc078', 0.8 * lit); }
        { const gl = P([XW + 2.2, -1.2, ZC]); if (gl) g += `<circle cx="${f1(gl[0])}" cy="${f1(gl[1])}" r="${f1(1.6 * pm([XW + 2, -1, ZC]))}" fill="${rad(gl[0], gl[1], 1.6 * pm([XW + 2, -1, ZC]), [[0, '#ffb060', 0.6], [1, '#ffb060', 0]])}"/>`; }
        // the near reveal of the arch (the wall's thickness), dark
        g += quad([[RX, 0, ZC - HW], [XW, 0, ZC - HW], [XW, AH - 0.3, ZC - HW], [RX, AH - 0.3, ZC - HW]], '#1a120c', 0.8);
        o += `<g clip-path="url(#${cid})">${g}</g>`;
        // the arch's heavy voussoirs, the keystone with its skull and crossbones
        const n = 9; for (let k = 0; k < n; k++) { const a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n, sp = AH - HW * 1.2, Ri = HW, Ro = HW + 0.32 + (k === 4 ? 0.12 : 0), ry = (AH - sp) / HW;
          const vq = [[ZC - Math.cos(a0) * Ri, sp + Math.sin(a0) * Ri * ry], [ZC - Math.cos(a0) * Ro, sp + Math.sin(a0) * Ro * ry], [ZC - Math.cos(a1) * Ro, sp + Math.sin(a1) * Ro * ry], [ZC - Math.cos(a1) * Ri, sp + Math.sin(a1) * Ri * ry]].map(([z, y]) => [RX - 0.02, y, z]);
          o += quad(vq, mix('#a89c84', '#c8bca0', (k * 37 % 10) / 12), 1.3); }
        for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) { const z0 = ZC + sg * HW, z1 = z0 + sg * (k % 2 ? 0.28 : 0.38); o += quad([[RX - 0.02, k * 0.42, z0], [RX - 0.02, k * 0.42, z1], [RX - 0.02, k * 0.42 + 0.4, z1], [RX - 0.02, k * 0.42 + 0.4, z0]], mix('#a89c84', '#c8bca0', ((k + sg + 2) * 3 % 5) / 6), 1.2); }
        { const kp = P([RX - 0.04, AH + 0.2, ZC]), kw = pm([RX, AH, ZC]); if (kp) { const r0 = 0.13 * kw; o += `<path d="M${f1(kp[0] - r0 * 1.6)} ${f1(kp[1] + r0 * 1.2)} L${f1(kp[0] + r0 * 1.6)} ${f1(kp[1] - r0 * 0.4)} M${f1(kp[0] - r0 * 1.6)} ${f1(kp[1] - r0 * 0.4)} L${f1(kp[0] + r0 * 1.6)} ${f1(kp[1] + r0 * 1.2)}" stroke="#e8e0cc" stroke-width="${f1(Math.max(1.5, r0 * 0.35))}" stroke-linecap="round"/><ellipse cx="${f1(kp[0])}" cy="${f1(kp[1] - r0 * 0.3)}" rx="${f1(r0)}" ry="${f1(r0 * 1.05)}" fill="#e8e0cc" stroke="${INK}" stroke-width="1.2"/><rect x="${f1(kp[0] - r0 * 0.55)}" y="${f1(kp[1] + r0 * 0.5)}" width="${f1(r0 * 1.1)}" height="${f1(r0 * 0.45)}" fill="#e8e0cc" stroke="${INK}" stroke-width="1"/>` + [-1, 1].map(sg => `<ellipse cx="${f1(kp[0] + sg * r0 * 0.4)}" cy="${f1(kp[1] - r0 * 0.25)}" rx="${f1(r0 * 0.26)}" ry="${f1(r0 * 0.3)}" fill="#1a120c"/>`).join('') + `<path d="M${f1(kp[0])} ${f1(kp[1] + r0 * 0.05)} l${f1(-r0 * 0.12)} ${f1(r0 * 0.25)} l${f1(r0 * 0.24)} 0 Z" fill="#1a120c"/>`; } }
        // CRYPTA cut into the lintel stone over it, the letters gilt
        { const FONT = (() => { try { return fs.readFileSync(path.join(__dirname, '../../assets/fonts/IMFeENsc28P.ttf')).toString('base64'); } catch (e) { return null; } })();
          if (FONT && !K.__fell) { K.__fell = true; K.S.DEFS.push(`<style>@font-face{font-family:'FellSC';src:url(data:font/ttf;base64,${FONT}) format('truetype');}</style>`); }
          const v1 = AH + 0.95, z0 = ZC + 0.75, p0 = P([RX - 0.03, v1, z0]), pu = P([RX - 0.03, v1, z0 - 1]), pv = P([RX - 0.03, v1 - 1, z0]);   // (on the right wall the reading direction runs toward us, -z)
          o += quad([[RX - 0.025, AH + 0.55, ZC - 0.85], [RX - 0.025, AH + 0.55, ZC + 0.85], [RX - 0.025, AH + 1.0, ZC + 0.85], [RX - 0.025, AH + 1.0, ZC - 0.85]], '#b8ac90', 1.2);
          if (p0 && pu && pv) o += `<g transform="matrix(${(pu[0] - p0[0]).toFixed(3)} ${(pu[1] - p0[1]).toFixed(3)} ${(pv[0] - p0[0]).toFixed(3)} ${(pv[1] - p0[1]).toFixed(3)} ${f1(p0[0])} ${f1(p0[1])})"><text x="0" y="0.36" textLength="1.5" lengthAdjust="spacingAndGlyphs" font-family="FellSC, serif" font-size="0.34" fill="#d8b860" stroke="#2a1a0c" stroke-width="0.012">CRYPTA</text></g>`; }
        return o; } });
      // the iron gate, swung open flat against the wall beside the arch; the lantern on its bracket over it
      items.push({ d: dist([RX - 0.1, 1.2, ZC + HW + 0.6]) - 0.1, draw: () => { let o = ''; const z0 = ZC + HW + 0.05, z1 = z0 + 1.05, x0 = RX - 0.1, pw = pm([x0, 1.2, z0]);
        for (let k = 0; k <= 6; k++) { const z = z0 + (z1 - z0) * k / 6; o += line3([x0, 0.05, z], [x0, 2.0, z], 0.03 * pw + 1, '#24242c'); const tp = P([x0, 2.08, z]); if (tp) o += `<path d="M${f1(tp[0])} ${f1(tp[1] - 0.08 * pw)} l${f1(0.025 * pw)} ${f1(0.08 * pw)} l${f1(-0.05 * pw)} 0 Z" fill="#24242c"/>`; }
        for (const y of [0.15, 1.0, 1.9]) o += line3([x0, y, z0], [x0, y, z1], 0.035 * pw + 1, '#2a2a32');
        const lp = [RX - 0.4, 2.75, ZC - HW - 0.35]; o += line3([RX, 2.95, ZC - HW - 0.35], [lp[0], 2.95, lp[2]], 0.025 * pw + 1, '#24242c') + glow(lp, 1.2, '#ffc070', 0.35);
        const c = P(lp); if (c) { const L = 0.09 * pm(lp); o += `<rect x="${f1(c[0] - L)}" y="${f1(c[1] - L * 1.4)}" width="${f1(2 * L)}" height="${f1(2.8 * L)}" fill="#ffd890" stroke="#24242c" stroke-width="${f1(Math.max(1.2, L * 0.25))}"/><path d="M${f1(c[0] - L * 1.3)} ${f1(c[1] - L * 1.4)} L${f1(c[0])} ${f1(c[1] - L * 2.3)} L${f1(c[0] + L * 1.3)} ${f1(c[1] - L * 1.4)} Z" fill="#24242c"/>`; }
        return o; } }); }
    // ---- the Abbot at his rail by the sealed door, kneeling, his ear to it (his rail and his candles come with him)
    keeper(ABBOT, [-0.55, 0, RZ - 1.05], { bias: -0.3 });   // (in front of the sealed door's left leaf, clear of the open doors)
    // incense hanging in the air of the east end, warm and cold light in it
    items.push({ d: 3.5, draw: () => { let o = ''; for (let k = 0; k < 4; k++) { const p3 = [Math.sin(cam.t * 0.07 + k) * 2.5, 2.5 + k * 1.4, 11.5 - k * 0.8], c = P(p3); if (!c) continue; const r0 = 3.2 * pm(p3); o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r0)}" ry="${f1(r0 * 0.25)}" fill="${rad(c[0], c[1], r0, [[0, k % 2 ? '#c8d8f0' : '#f0d8b0', 0.04], [1, '#f0d8b0', 0]])}"/>`; } return o; } });
    return { light: [0, 2.5, 11], after: () => `<rect x="0" y="780" width="1600" height="220" fill="${lin(0, 780, 0, 1000, [[0, '#05040a', 0], [1, '#05040a', 0.5]])}"/>` };
  } });
if (require.main === module) R.main('church');
module.exports = R;
