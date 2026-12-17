// Hoard relics (one per world's ruler; relic doc 2026-12-16). Each reads a little richer than the general relics: a
// world's material, a jewel or fine work, gold where the object earns it (house rule, loosened 2026-12-17: gold is a gradient, holy things most gold, wealth and power objects may be gold).
'use strict';
const K = require('./rl_kit');
const { FA, SO, mix, INK, f1, ellP, part, FX } = K;
const { def, turned } = FA;

const { envCol, envOver, convexHull, SILVER } = K;   // moved into rl_kit.js (shared) by the director

// ---- THE DROWNED KING'S SIGNET (Drowned Kingdom). Original look line restored (2026-12-17: gold is a gradient, and a
// drowned king's signet is a ruler's thing, so it is gold): heavy GOLD, crusted with barnacles and green verdigris, a
// drowned crown on its bezel. The weed stays dropped (at icon size every weed tried read as string).
// 3D (rule 7): a real ring of radius R, its band swelling at the shoulders into a heavy oval bezel on top (a thick head
// with a real side wall). Pose {yaw 34, tilt 30, roll -34}: the hole turned toward the right, looked down on a little so
// the bezel's face shows and leads, the whole ring leaned (never a plain ring round a dark centre). Gold is shaded by
// reflection (dgold: envCol's model with its own ramp): a pale sky band where the reflected ray looks up, a hard dark horizon band,
// warm darker ground below, a hard white spec where the band's crown meets the key; the inside of the band is the same
// gold in its own shadow. The bezel's flat face carries the same three bands as a stepped gradient down its own axis
// (pale sky behind the crown, a hard dark horizon band between crown and waves, warm ground behind the waves). Anchors: the band's centre circle; the bezel on the band's top point, its face normal the band's outward
// normal there; the intaglio (a crown over two parallel wave grooves that never cross: the drowned crown) laid in the
// face's own axes and stood upright on screen; a cluster of acorn barnacles on the near
// shank's lower outer surface (the side that lay up in the sea), each a squat volcano of ten ridged wall plates and a
// closed top with a jagged slit, built in 3D on the band's normal and projected. Verdigris only where the sea's grime
// lodges: a low, lumpy crust (overlapping irregular blobs hugging a measured edge, breaking up along it by a slow noise,
// a dark bed under it, fine pale and dark grain, a faint lit upper lip) along the two edges of the band's flat side face
// toward us, along the outer rims beside the barnacles, and in breaks round the bezel's foot where it joins the band; a
// little lodged in the crown's recess (which is a dark cut with a lit lower lip, not a filled shape). The bezel's drum
// wall mirrors the room as vertical stripes by the reflected ray's azimuth (a pale window, a dimmer one, dark between).
// The band's flat side face (the rim toward us) is repainted the same way, domed slightly across its width so the
// bands run along it. The reflection's two hard edges are also traced along the band's outer face from the same normals: the sky line (a
// hard pale streak where the reflected ray climbs highest) and the horizon line (a hard dark streak where it crosses
// the horizon), only where that face looks at us and away from the bezel.
// Layers: band and bezel (drum wall, face, intaglio, verdigris in the crown's recess), depth-sorted > the side face by
// reflection > the band's sky and horizon lines > verdigris crust (rims, side-face edges, bezel foot) > barnacles far
// to near.
// gold mirrors its room: a ramp on the reflected ray's elevation e (a dark floor, a lit band of floor toward the
// window, a hard dark band where the dark room's horizon sits, a little below level, then a warm mid that climbs to a
// pale sky) and a hard white spec where the reflected ray meets the key (rl_kit envCol's model, with a
// longer mid ramp so the large front faces of the band carry a gradient instead of one flat colour)
const DGOLD_ST = [[-1, '#3e2406'], [-0.66, '#5a360a'], [-0.46, '#b8842a'], [-0.34, '#d6a444'], [-0.25, '#8a5814'], [-0.19, '#2a1404'], [-0.1, '#2a1404'], [-0.05, '#a06c1c'], [0.1, '#c8942e'], [0.3, '#ecc464'], [0.48, '#f8dc8c'], [1, '#fff2c8']];
const dgold = (n, occl = 1) => { const nn = K.V.norm(n), r = [2 * nn[2] * nn[0], 2 * nn[2] * nn[1], 2 * nn[2] * nn[2] - 1], e = -r[1], sp = K.V.dot(K.V.norm(r), K.L3);
  let k = 0; while (k < DGOLD_ST.length - 2 && e > DGOLD_ST[k + 1][0]) k++; const t = Math.max(0, Math.min(1, (e - DGOLD_ST[k][0]) / (DGOLD_ST[k + 1][0] - DGOLD_ST[k][0])));
  let c = mix(DGOLD_ST[k][1], DGOLD_ST[k + 1][1], t); if (sp > 0.86) c = mix(c, '#ffffff', Math.min(1, (sp - 0.86) / 0.02)); return occl < 1 ? mix(c, '#140a02', 1 - occl) : c; };
// band3d `over` with dgold (the same quads as K.envOver; its crown can be rounder than band3d's own, so the band's
// cross-section reads as a rounded D and carries sky, horizon and ground across its width)
const dgoldOver = (R, hAt, thAt, pose, N = 320, ST = 26, crown = 0.75) => { const ax = K.V.rot([0, 0, 1], pose);
  return (tm, outer, P, n, at) => { const t0 = tm - Math.PI / N, t1 = tm + Math.PI / N, rr = t => outer ? thAt(t) : 0, sgn = outer ? 1 : -1; let g = '';
    for (let k = 0; k < ST; k++) { const v0 = -1 + 2 * k / ST, v1 = -1 + 2 * (k + 1) / ST, vm = (v0 + v1) / 2;
      const q4 = [at(t0, rr(t0), v0 * hAt(t0) / 2), at(t1, rr(t1), v0 * hAt(t1) / 2), at(t1, rr(t1), v1 * hAt(t1) / 2), at(t0, rr(t0), v1 * hAt(t0) / 2)].map(P);
      const nn = K.V.add(K.V.mul(n, sgn * Math.cos(vm * crown)), K.V.mul(ax, Math.sin(vm * crown) * (outer ? 1 : -1))), col = dgold(nn, outer ? 1 : 0.72);
      g += `<path d="${SO.pd(q4)}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.4)}" stroke-linejoin="round"/>`; }
    return g; }; };
const VERD = { bed: '#16261e', body: '#4e8270', lit: '#9cc8b4', dk: '#2a4a3c' };
def('rl_drowned_kings_signet', { size: 0.3, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q, v }) {
  const r = K.rngOf(41), ag = SO.mat('#a8761e', 'metal', { lit: '#f0d080', shade: '#3a2208' }), V = K.V;
  const O = q(0, 0.09), R = 0.055 * u, pose = { yaw: 34, tilt: 30, roll: -34 };
  const top = -Math.PI / 2, near = t => { const d = Math.atan2(Math.sin(t - top), Math.cos(t - top)); return Math.max(0, 1 - Math.abs(d) / 1.25); };
  const hAt = t => (0.021 + 0.026 * Math.pow(near(t), 1.3)) * u, thAt = t => (0.011 + 0.012 * Math.pow(near(t), 1.1)) * u;
  const ax = V.rot([0, 0, 1], pose), n0 = V.rot([0, -1, 0], pose), tg = V.rot([1, 0, 0], pose);
  const C0 = V.rot([0, -(R + thAt(top) - 0.004 * u), 0], pose), pt = 0.02 * u, A = 0.036 * u, B = 0.03 * u;
  const Cf = V.add(C0, V.mul(n0, pt)), face = (s, k = 1, base = Cf) => V.add(base, V.add(V.mul(tg, Math.cos(s) * A * k), V.mul(ax, Math.sin(s) * B * k)));
  const Pq = p => [O[0] + p[0], O[1] + p[1]];
  const bezel = { z: Cf[2] + R * 0.15, draw: () => {
    const M = 160; let g = '';
    for (let k = 0; k < M; k++) { const s0 = k / M * Math.PI * 2, s1 = (k + 1) / M * Math.PI * 2, sm = (s0 + s1) / 2;
      const nn = V.norm(V.add(V.mul(tg, Math.cos(sm) / A), V.mul(ax, Math.sin(sm) / B))); if (nn[2] < -0.02) continue;
      // the wall is a short upright drum: one colour per column from its normal (smooth vertical reflection stripes)
      // the drum wall reflects the room round it: its own vertical stripes by the reflected ray's azimuth (a pale window
      // to the upper left, a dimmer one to the right, the dark room between), over the ramp's colour
      const rf = [2 * nn[2] * nn[0], 2 * nn[2] * nn[1], 2 * nn[2] * nn[2] - 1], az = Math.atan2(rf[0], rf[2]);
      let col = dgold(nn); col = az < -0.55 && az > -1.5 ? mix(col, '#fff0c0', 0.65) : az > 0.35 && az < 0.75 ? mix(col, '#e8be60', 0.5) : (az > -0.3 && az < 0.25) || az > 1.05 ? mix(col, '#2a1404', 0.75) : col;
      const qd = [face(s0, 1, C0), face(s1, 1, C0), face(s1), face(s0)].map(Pq);
      g += `<path d="${SO.pd(qd)}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.4)}"/>`; }
    // the wall's top arris catches the light along its near edge
    g += `<path d="${SO.sm(Array.from({ length: 20 }, (_, k) => Pq(face(Math.PI * 0.15 + k / 19 * Math.PI * 0.75, 1.0, V.add(Cf, V.mul(n0, -0.003 * u))))), false)}" fill="none" stroke="#fff0c0" stroke-width="${SO.w(2.4)}" opacity="0.85"/>`;
    const base = Array.from({ length: 64 }, (_, k) => Pq(face(k / 64 * Math.PI * 2, 1, C0)));
    f.raw(g + `<path d="${SO.pd(base)}" fill="none" stroke="${INK}" stroke-width="${SO.w(5.5)}"/>`);
    // the face: polished flat gold catching the sky, lighter toward the key (upper left), never a dark oval in a rim
    const fp = Array.from({ length: 64 }, (_, k) => Pq(face(k / 64 * Math.PI * 2))), fd = SO.pd(fp), b = K.E.bbox(fp), gid = `rlg${f.o.seed}b`;
    const cand = [[tg, A], [V.mul(tg, -1), A], [ax, B], [V.mul(ax, -1), B]], dn = cand.reduce((a, b) => b[0][1] > a[0][1] ? b : a), rt = cand.find(c => Math.abs(V.dot(c[0], dn[0])) < 0.01 && c[0][0] > 0) || cand[0];
    const F2 = (x, y) => Pq(V.add(Cf, V.add(V.mul(rt[0], x * rt[1] * 0.95), V.mul(dn[0], y * dn[1] * 0.95))));
    const gA = F2(-0.12, -1.05), gB = F2(0.12, 1.05); f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(gA[0])}" y1="${f1(gA[1])}" x2="${f1(gB[0])}" y2="${f1(gB[1])}"><stop offset="0.05" stop-color="#fff4c8"/><stop offset="0.3" stop-color="#f0c866"/><stop offset="0.56" stop-color="#c89430"/><stop offset="0.585" stop-color="#2e1804"/><stop offset="0.64" stop-color="#2e1804"/><stop offset="0.665" stop-color="#946018"/><stop offset="1" stop-color="#b47c26"/></linearGradient>`);
    f.raw(`<path d="${fd}" fill="url(#${gid})"/>`);
    // the intaglio, cut in: a crown over two parallel waves. Light from the upper left leaves each cut's upper wall in
    // shade (dark) and catches its lower lip (a lit line just below)
    const crown = [[-0.56, 0.12], [-0.62, -0.46], [-0.34, -0.16], [-0.18, -0.6], [0, -0.22], [0.18, -0.6], [0.34, -0.16], [0.62, -0.46], [0.56, 0.12]];
    const waves = [0.34, 0.6].map(y => Array.from({ length: 21 }, (_, i) => [-0.52 + i * 0.052, y + 0.06 * Math.sin(i * 0.78)]));
    const cut = (pts, cl, wd) => { const mp = dy => pts.map(([x, y]) => { const p = F2(x, y); return [p[0] + dy * 0.4, p[1] + dy]; });
      const d = cl ? SO.pd(mp(0)) : SO.sm(mp(0), false), dl = cl ? SO.pd(mp(SO.w(2.6))) : SO.sm(mp(SO.w(2.6)), false);
      return `<path d="${dl}" fill="none" stroke="#fff2c4" stroke-width="${SO.w(2.2)}" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/><path d="${d}" fill="${cl ? '#2e1a06' : 'none'}" stroke="#1a0e04" stroke-width="${SO.w(wd)}" stroke-linejoin="round" stroke-linecap="round"/>`; };
    f.raw(cut(crown, true, 3.8) + cut(waves[0], false, 4) + cut(waves[1], false, 4));
    // the crown's recess: dark, its lower lip lit (above), verdigris lodged only in its lowest corners and the deepest
    // points between the crown's tines
    { const cd = SO.pd(crown.map(([x, y]) => F2(x, y))); K.grime(f, r, cd, [[...F2(-0.5, 0.06), SO.w(5)], [...F2(0.48, 0.04), SO.w(4)], [...F2(-0.02, -0.14), SO.w(3)]], VERD.body, 0.85); }
    // verdigris lodged in the cuts and along the face's lower rim (the sea's green, never black)
    K.grime(f, r, fd, [[...F2(-0.86, 0.72), SO.w(7)], [...F2(0.84, 0.62), SO.w(6)], [...F2(0.2, 0.98), SO.w(5)]], VERD.body, 0.8);
    K.grime(f, r, fd, [[...F2(-0.88, 0.76), SO.w(3)], [...F2(0.82, 0.66), SO.w(2.5)]], VERD.lit, 0.7);
    // a hard spec along the face's lit edge, the face's ink
    f.raw(`<path d="${SO.sm(Array.from({ length: 12 }, (_, k) => Pq(face(Math.PI * 0.98 + k / 11 * Math.PI * 0.5, 0.93))), false)}" fill="none" stroke="#ffffff" stroke-width="${SO.w(3.4)}" stroke-linecap="round"/>`);
    f.raw(`<path d="${fd}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  } };
  const RB = K.band3d(f, O, R, hAt, thAt, pose, ag, { extra: [bezel], ink: 5.5, over: dgoldOver(R, hAt, thAt, pose, 320, 26, 1.45) });
  // the band's side face (the flat rim facing us, which band3d shades with one cel per segment) repainted by reflection:
  // slightly domed across its width (its normal turns from the axis toward the inside edge and the outside edge), so
  // it carries the floor band, the dark horizon band and the sky across it; kept inside its inked rims and off the bezel
  { const sd = RB.ax[2] > 0 ? 1 : -1, axs = K.V.mul(RB.ax, sd); let g = '';
    if (axs[2] > 0.05) for (let i = 0; i < 240; i++) { const t0 = i / 240 * Math.PI * 2, t1 = (i + 1.1) / 240 * Math.PI * 2, tm = (t0 + t1) / 2; if (near(tm) > 0.02) continue;
      for (let k = 0; k < 10; k++) { const a0 = 0.08 + 0.84 * k / 10, a1 = 0.08 + 0.84 * (k + 1) / 10, am = (a0 + a1) / 2, rad = K.V.rot([Math.cos(tm), Math.sin(tm), 0], pose);
        const nn = K.V.norm(K.V.add(K.V.mul(axs, 1), K.V.mul(rad, (am - 0.5) * 1.6))), col = dgold(nn);
        const q4 = [RB.at(t0, a0 * thAt(t0), sd * hAt(t0) / 2), RB.at(t1, a0 * thAt(t1), sd * hAt(t1) / 2), RB.at(t1, a1 * thAt(t1), sd * hAt(t1) / 2), RB.at(t0, a1 * thAt(t0), sd * hAt(t0) / 2)].map(RB.P);
        g += `<path d="${SO.pd(q4)}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.3)}"/>`; } }
    f.raw(g); }
  // the reflection's hard edges along the band's outer face, found from the same crowned normals: for each t where the
  // outer face looks at us, the sky line (where the reflected ray climbs highest, if it climbs above the dark band) as a
  // hard pale streak, and the horizon line (the middle of the dark band) as a hard dark streak
  { const axn = RB.ax, runs = { sky: [], hor: [] }, seg = { sky: [], hor: [] };
    const eOf = nn => { const v = K.V.norm(nn); return -(2 * v[2] * v[1]); };
    for (let i = 0; i <= 200; i++) { const t = i / 200 * Math.PI * 2, n = RB.nrm(t); let best = null, hz = null;
      for (let k = 0; k <= 40; k++) { const vm = -0.9 + 1.8 * k / 40, nn = K.V.add(K.V.mul(n, Math.cos(vm * 1.45)), K.V.mul(axn, Math.sin(vm * 1.45))), e = eOf(nn);
        if (nn[2] > 0.15 && (!best || e > best.e)) best = { e, vm }; if (k && hz === null) { const vp = vm - 1.8 / 40, np = K.V.add(K.V.mul(n, Math.cos(vp * 1.45)), K.V.mul(axn, Math.sin(vp * 1.45))), ep = eOf(np); if ((ep + 0.13) * (e + 0.13) < 0 && nn[2] > 0.2) hz = vm; } }
      const vis = n[2] > 0.1 && near(t) < 0.3;
      for (const [key, ok, vm] of [['sky', vis && best && best.e > -0.04, best && best.vm], ['hor', vis && hz !== null, hz]]) {
        if (ok) seg[key].push(RB.P(RB.at(t, thAt(t), vm * hAt(t) / 2))); else { if (seg[key].length > 4) runs[key].push(seg[key]); seg[key] = []; } } }
    for (const key of ['sky', 'hor']) if (seg[key].length > 4) runs[key].push(seg[key]);
    let g = ''; for (const r2 of runs.hor) g += `<path d="${SO.sm(r2, false)}" stroke="#241002" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round" opacity="0.75"/>`;
    for (const r2 of runs.sky) g += `<path d="${SO.sm(r2, false)}" stroke="#fff2c8" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
    f.raw(g); }
  // the barnacles: on the near shank's lower outer surface (t 166 to 208 degrees round the band, facing down-left and a
  // little toward us), each stood along the band's normal there and projected, so we see their ridged walls side-on and
  // their closed tops as narrow ellipses with the jagged slit where the top plates meet.
  const bs = [[176, -0.1, 0.011], [187, 0.45, 0.0075], [184, -0.6, 0.0055], [194, -0.15, 0.0068], [168, 0.55, 0.006], [163, -0.5, 0.004], [199, 0.55, 0.0035], [203, -0.4, 0.003], [171, 0.15, 0.0042], [190, 0.1, 0.0032], [157, 0.1, 0.0034], [208, 0.1, 0.0025]];
  // verdigris: a low, irregular crust lodged in the recesses only (never loose lumps): along the band's two rims where
  // they meet the edge faces, round the foot of the barnacle cluster, and in the bezel-to-band join. Each run is a thin
  // strip laid on the surface from a measured line, its free edge ragged (noise), a dark bed line along that edge, the
  // blue-green crust, fine pale grain in it
  { const crustRun = (line, inward, w0, seed, patchy = false) => { if (line.length < 3) return ''; const n = line.length, rr = K.rngOf(seed), blobs = [];
      // the crust: overlapping irregular blobs hugging the measured edge (each pushed inward by part of its radius), their
      // size following a slow noise along the run that drops to nothing in places (the crust breaks up), so its free
      // edge is lumpy and uneven, never a strip or a row of teeth
      for (let i = 0; i < n; i++) { const t = i / (n - 1), env = Math.pow(Math.sin(Math.PI * t), 0.5), v = fb1(i * 0.16, seed), rad = v < (patchy ? 0.5 : 0.18) ? 0 : w0 * 0.5 * env * (patchy ? 0.2 + 0.9 * v : 0.4 + 0.6 * v); if (rad < SO.w(2)) continue;
        const p = line[i], d = inward[i], c = [p[0] + d[0] * rad * 0.45, p[1] + d[1] * rad * 0.45];
        blobs.push(Array.from({ length: 9 }, (_, k) => { const a2 = k / 9 * Math.PI * 2 + rr() * 0.3, m = rad * (0.75 + rr() * 0.4); return [c[0] + Math.cos(a2) * m, c[1] + Math.sin(a2) * m * 0.85]; })); }
      if (!blobs.length) return ''; const all = blobs.map(b2 => SO.sm(b2)).join(' ');
      let g = `<path d="${blobs.map(b2 => SO.sm(b2.map(([x, y]) => [x + SO.w(1.4), y + SO.w(1.8)]))).join(' ')}" fill="${VERD.bed}" opacity="0.9"/><path d="${all}" fill="${VERD.body}"/>`;
      let gr = ''; for (let i = 0; i < blobs.length * 4; i++) { const b2 = blobs[Math.floor(rr() * blobs.length)], c = b2.reduce((a2, q2) => [a2[0] + q2[0] / b2.length, a2[1] + q2[1] / b2.length], [0, 0]), q0 = b2[Math.floor(rr() * b2.length)], tt = rr() * 0.8;
        gr += `<circle cx="${f1(c[0] + (q0[0] - c[0]) * tt)}" cy="${f1(c[1] + (q0[1] - c[1]) * tt)}" r="${f1(SO.w(0.6 + rr() * 1))}" fill="${rr() < 0.6 ? VERD.lit : VERD.dk}" opacity="0.85"/>`; }
      return g + `<g ${SO.clipTo(f, all)}>${gr}<path d="${blobs.map(b2 => SO.sm(b2.map(([x, y]) => [x - SO.w(1.2), y - SO.w(1.4)]))).join(' ')}" fill="none" stroke="${VERD.lit}" stroke-width="${SO.w(1.2)}" opacity="0.5"/></g>`; };
    const fb1 = (x, sd) => { const i = Math.floor(x), fx = x - i, h = k => { let v = Math.imul(k + sd * 131, 2654435761) >>> 0; v = (v ^ (v >>> 15)) >>> 0; return (v % 1000) / 1000; }; const sx = fx * fx * (3 - 2 * fx); return h(i) + (h(i + 1) - h(i)) * sx; };
    // rim patches on the outer face: the visible outer arcs are measured (outer normal toward us, away from the
    // bezel), and short patches (each its own length and width) are laid along both rims inside them; the inward
    // direction is the screen direction toward the band's middle line
    const visT = []; for (let i = 0; i < 360; i++) { const t = i * Math.PI / 180; visT.push(RB.nrm(t)[2] > 0.2 && near(t) < 0.02); }
    const rimRun = (t0, t1, sd, w0, seed) => { const line = [], inw = [];
      for (let i = 0; i <= 24; i++) { const td = t0 + (t1 - t0) * i / 24, t = td * Math.PI / 180; if (!visT[((Math.round(td) % 360) + 360) % 360]) return ''; const pr = RB.P(RB.at(t, thAt(t), sd * hAt(t) / 2 * 0.97)), pm = RB.P(RB.at(t, thAt(t), 0)), d = [pm[0] - pr[0], pm[1] - pr[1]], l = Math.hypot(...d) || 1; line.push(pr); inw.push([d[0] / l, d[1] / l]); }
      return crustRun(line, inw, w0, seed); };
    let g = ''; { const rr = K.rngOf(97); let k = 0; for (let t0 = 0; t0 < 360; t0 += 9) { if (!visT[t0]) continue; const L = 12 + rr() * 16, sd = rr() < 0.5 ? 1 : -1; if (rr() < 0.45) continue; g += rimRun(t0, t0 + L, sd, SO.w(7 + rr() * 6), 20 + k++); t0 += L; } }
    // the side face toward us (the flat rim face): crust lodged along its two edges (where it meets the inner and the
    // outer surface), in short patches round the ring, never wider than 60% of the face
    { const sdF = RB.ax[2] > 0 ? 1 : -1, rr = K.rngOf(131); let k = 0;
      const sideRun = (t0, t1, inEdge, w0, seed) => { const line = [], inw = []; let wmin = 1e9;
        for (let i = 0; i <= 40; i++) { const t = (t0 + (t1 - t0) * i / 40) * Math.PI / 180; if (near(t) > 0.02) return ''; const pe = RB.P(RB.at(t, inEdge ? 0.0002 * u : thAt(t) - 0.0002 * u, sdF * hAt(t) / 2)), po = RB.P(RB.at(t, inEdge ? thAt(t) : 0, sdF * hAt(t) / 2)), d = [po[0] - pe[0], po[1] - pe[1]], l = Math.hypot(...d) || 1; wmin = Math.min(wmin, l); line.push(pe); inw.push([d[0] / l, d[1] / l]); }
        return crustRun(line, inw, Math.min(w0, wmin * 0.9), seed); };
      for (let t0 = 0; t0 < 360; t0 += 4) { if (near(t0 * Math.PI / 180) > 0.02) continue; const L = 18 + rr() * 22; if (rr() < 0.3) { t0 += 6; continue; } g += sideRun(t0, t0 + L, rr() < 0.55, SO.w(12 + rr() * 6), 140 + k++); t0 += L; } }
    // the bezel-to-band join: the bezel drum's foot where it meets the shank (its visible lower arc, in order round
    // the drum), crust spreading down onto the band
    { const cen = Pq(C0), runs = []; let line = [];
      for (let i = 0; i <= 60; i++) { const sv = i / 60 * Math.PI * 2, nn = V.norm(V.add(V.mul(tg, Math.cos(sv) / A), V.mul(ax, Math.sin(sv) / B))), pp = Pq(face(sv, 1, C0));
        if (nn[2] > 0.1 && pp[1] > cen[1] + SO.w(4)) line.push(pp); else { if (line.length > 3) runs.push(line); line = []; } }
      if (line.length > 3) runs.push(line);
      runs.forEach((ln, k) => { g += crustRun(ln, ln.map(pp => { const d = [pp[0] - cen[0], pp[1] - cen[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }), SO.w(17), 60 + k, true); }); }
    f.raw(g); }
  const cones3 = bs.map(([deg, al, rb]) => { const t = deg / 180 * Math.PI, a = RB.nrm(t), base = RB.at(t, thAt(t), al * hAt(t) / 2), e1 = V.norm(RB.ax), e2 = V.norm(V.cross(a, e1));
    return { base, a, e1, e2, rb: rb * u * 1.4, z: base[2] }; }).sort((x, y) => x.z - y.z);
  // each barnacle a squat volcano built in 3D: ten wall plates (each a ridge: lit and shaded by its own normal, a fine seam
  // between plates) rising from a wide foot to a broad flat top, the top closed by its plates with a jagged slit
  // (no open dark hole: eye rule). Back-facing plates culled, plates depth-sorted, the foot clipped where the band hides it
  const shellM = SO.mat('#9ea4a2', 'matte', { lit: '#e2e6e0', shade: '#3e4442' });
  for (const c of cones3) {
    const NP = 10, prof = [[1, 0], [0.86, 0.32], [0.66, 0.62], [0.52, 0.7]].map(([k, h]) => [k * c.rb, h * c.rb * 1.05]);
    const pt3 = (th, k) => V.add(V.add(c.base, V.mul(c.a, prof[k][1])), V.add(V.mul(c.e1, Math.cos(th) * prof[k][0]), V.mul(c.e2, Math.sin(th) * prof[k][0])));
    const facets = [];
    for (let i = 0; i < NP * 2; i++) { const th0 = i / (NP * 2) * Math.PI * 2, th1 = (i + 1) / (NP * 2) * Math.PI * 2, ridge = i % 2 ? -0.35 : 0.35;   // each plate is two half-faces meeting at a ridge
      for (let k = 0; k < prof.length - 1; k++) { const P4 = [pt3(th0, k), pt3(th1, k), pt3(th1, k + 1), pt3(th0, k + 1)], thm = (th0 + th1) / 2 + ridge * Math.PI / NP;
        const radial = V.add(V.mul(c.e1, Math.cos(thm)), V.mul(c.e2, Math.sin(thm))), slope = (prof[k][0] - prof[k + 1][0]) / Math.max(1e-6, prof[k + 1][1] - prof[k][1]);
        const nn = V.norm(V.add(radial, V.mul(c.a, slope))); if (nn[2] < -0.02) continue;
        facets.push({ z: P4.reduce((sm2, pp) => sm2 + pp[2], 0) / 4, pts: P4.map(RB.P), col: K.celOf(shellM, K.lumOf(nn)), seam: i % 2 === 0 }); } }
    const hull = convexHull(facets.flatMap(fc => fc.pts));
    const ctr = RB.P(c.base), d2a = Math.hypot(c.a[0], c.a[1]) || 1, ua = [c.a[0] / d2a, c.a[1] / d2a], nxa = [-ua[1], ua[0]], k0 = c.a[2] < 0.08 ? c.rb * 0.15 : c.rb * 2, BIG = c.rb * 6;
    const clipPoly = [[ctr[0] - ua[0] * k0 - nxa[0] * BIG, ctr[1] - ua[1] * k0 - nxa[1] * BIG], [ctr[0] - ua[0] * k0 + nxa[0] * BIG, ctr[1] - ua[1] * k0 + nxa[1] * BIG], [ctr[0] + ua[0] * BIG + nxa[0] * BIG, ctr[1] + ua[1] * BIG + nxa[1] * BIG], [ctr[0] + ua[0] * BIG - nxa[0] * BIG, ctr[1] + ua[1] * BIG - nxa[1] * BIG]];
    let g2 = `<path d="${SO.pd(hull)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round"/>`;
    facets.sort((x, y) => x.z - y.z).forEach(fc => { g2 += `<path d="${SO.pd(fc.pts)}" fill="${fc.col}" stroke="${fc.col}" stroke-width="${SO.w(0.8)}"/>`; if (fc.seam) g2 += `<path d="M${f1(fc.pts[0][0])} ${f1(fc.pts[0][1])} L${f1(fc.pts[3][0])} ${f1(fc.pts[3][1])}" stroke="${INK}" stroke-width="${SO.w(1.1)}" opacity="0.55"/>`; });
    // the closed top (seen only where it faces us): lighter plates and a jagged slit along its long axis, thin
    const topR = Array.from({ length: 20 }, (_, i) => RB.P(pt3(i / 20 * Math.PI * 2, prof.length - 1))), topN = c.a;
    if (topN[2] > -0.05) { const tc = RB.P(V.add(c.base, V.mul(c.a, prof[prof.length - 1][1]))), q1 = RB.P(V.add(V.add(c.base, V.mul(c.a, prof[prof.length - 1][1])), V.mul(c.e1, prof[3][0] * 0.62))), q2 = RB.P(V.add(V.add(c.base, V.mul(c.a, prof[prof.length - 1][1])), V.mul(c.e2, prof[3][0] * 0.55)));
      const v1 = [q1[0] - tc[0], q1[1] - tc[1]], v2 = [q2[0] - tc[0], q2[1] - tc[1]];
      // the slit runs along the top ellipse's long axis on screen (its farthest pair of rim points)
      let best = [topR[0], topR[10]], bd = 0; for (let i = 0; i < 10; i++) { const dd = Math.hypot(topR[i][0] - topR[i + 10][0], topR[i][1] - topR[i + 10][1]); if (dd > bd) { bd = dd; best = [topR[i], topR[i + 10]]; } }
      v1[0] = (best[1][0] - best[0][0]) / 2; v1[1] = (best[1][1] - best[0][1]) / 2; const nv = [-v1[1] * 0.12, v1[0] * 0.12];
      g2 += `<path d="${SO.pd(topR)}" fill="${mix(K.celOf(shellM, K.lumOf(topN)), shellM.mid, 0.4)}" stroke="#2a2e2e" stroke-width="${SO.w(1.2)}"/><path d="M${f1(tc[0] - v1[0] * 0.75)} ${f1(tc[1] - v1[1] * 0.75)} L${f1(tc[0] - v1[0] * 0.2 + nv[0])} ${f1(tc[1] - v1[1] * 0.2 + nv[1])} L${f1(tc[0] + v1[0] * 0.25 - nv[0])} ${f1(tc[1] + v1[1] * 0.25 - nv[1])} L${f1(tc[0] + v1[0] * 0.75)} ${f1(tc[1] + v1[1] * 0.75)}" stroke="#22262a" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
    f.raw(`<g ${SO.clipTo(f, SO.pd(clipPoly))}>${g2}</g>`);
  }
  return { noFx: true };
} });


// ---- LEVIATHAN'S MOLAR (Sundered Rime: Thermal Shock, fire meeting frost).
// 3D (rule 7): a great molar stood on its roots, leaned 14 degrees to the right (the lean is built into the points, so
// gravity stays straight down for the icicles), seen a little from above so its chewing face shows: four rounded cusps
// (two far, two near) meeting in an irregular central fissure. The crown necks in at the enamel line into one fused root
// trunk that splits low down into two near roots, the third (far) root showing between them, darker. A thermal crack
// splits it from the chewing face down to the root fork: it is an open gap with an inner wall, a continuous ember glow
// deep in it. Right of the crack the tooth is charred (crazed, flaking at the char's edge, a few ember flecks), left of
// it the lit half is rimed: a crust with thickness on the faces that look up (the left cusps and the crown's shoulder),
// short icicles hanging straight down from the crown's left bulge (the only underside the camera sees past).
// Anchors: the body outline and the four cusp lobes (frost and icicles follow their measured upper and lower edges), the
// crack line (char, gap and glow are built from it). Layers: far root > body (crown, trunk, near roots) > cusps far to
// near > fissure > char (clipped to the tooth) > crack gap and glow > frost crust > icicles.
def('rl_leviathans_molar', { size: 0.34, Yc: 0.1, look: 0.15, set: { rot: 0 }, draw({ f, u, q, v }) {
  const r = K.rngOf(73), en = K.MAT2.enamel(), rt = K.MAT2.root();
  const lean = 14 * Math.PI / 180, cx = 0, cy = 0.09;   // lean about the tooth's middle
  const Lx = ([x, y]) => [cx + (x - cx) * Math.cos(lean) + (y - cy) * Math.sin(lean), cy - (x - cx) * Math.sin(lean) + (y - cy) * Math.cos(lean)];
  const P = pts => pts.map(p => q(...Lx(p))), P1 = p => q(...Lx(p));
  // the far root, between and behind the near two (dim: it is in the shadow of the trunk)
  K.organic(f, P([[-0.022, 0.07], [-0.03, 0.02], [-0.026, -0.03], [-0.014, -0.068], [-0.002, -0.074], [0.008, -0.05], [0.014, 0.0], [0.02, 0.06]]), SO.mat('#6e5c40', 'matte', { lit: '#8e7a5a', shade: '#2a2014' }), { depth: SO.w(8), ink: 4.5, hatch: 0.55 });
  // the body: crown, neck, fused trunk, near roots (one outline; the fork is a rounded arch high between the roots)
  const body = [[-0.1, 0.244], [-0.111, 0.212], [-0.112, 0.184], [-0.104, 0.158], [-0.09, 0.138], [-0.08, 0.112], [-0.074, 0.074], [-0.078, 0.034], [-0.086, -0.012], [-0.088, -0.05], [-0.078, -0.082], [-0.064, -0.088], [-0.054, -0.07], [-0.048, -0.032], [-0.04, 0.0], [-0.028, 0.028], [-0.012, 0.044], [0.008, 0.046], [0.024, 0.032], [0.034, 0.004], [0.044, -0.03], [0.054, -0.066], [0.066, -0.084], [0.08, -0.078], [0.086, -0.05], [0.084, -0.01], [0.078, 0.032], [0.074, 0.074], [0.08, 0.112], [0.09, 0.138], [0.104, 0.158], [0.112, 0.184], [0.111, 0.212], [0.1, 0.244], [0.0, 0.246]];
  // ivory: the organic shading bands softened (blurred inside the outline, so no stepped bands along the roots), a soft
  // sheen down the lit side, then the ink
  const bodyD0 = SO.sm(P(body)), ivb = `rliv${f.o.seed}`; f.defs.push(`<filter id="${ivb}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${SO.w(7)}"/></filter>`);
  f.raw(`<g ${SO.clipTo(f, bodyD0)}><path d="${bodyD0}" fill="${en.sh}"/><g filter="url(#${ivb})">`);
  const bodyD = K.organic(f, P(body), en, { depth: SO.w(20), hatch: 0, noInk: true });
  f.raw(`</g><path d="${SO.sm(P([[-0.086, -0.06], [-0.082, -0.0], [-0.076, 0.06], [-0.088, 0.13], [-0.104, 0.18], [-0.1, 0.23]]), false)}" stroke="#fff6e2" stroke-width="${SO.w(10)}" fill="none" stroke-linecap="round" opacity="0.45" filter="url(#${ivb})"/><path d="${SO.sm(P([[-0.06, -0.074], [-0.062, -0.03]]), false)}" stroke="#fff6e2" stroke-width="${SO.w(6)}" fill="none" stroke-linecap="round" opacity="0.4" filter="url(#${ivb})"/></g>`);
  f.raw(`<path d="${bodyD0}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  // the enamel line: where the crown's enamel stops and the duller root begins (root tone below it, clipped to the body)
  f.raw(`<g ${SO.clipTo(f, bodyD)}><path d="${SO.sm(P([[-0.14, 0.142], [-0.06, 0.124], [0.0, 0.12], [0.06, 0.126], [0.14, 0.146], [0.14, -0.12], [-0.14, -0.12]]))}" fill="${rt.mid}" opacity="0.45"/></g>`);
  f.raw(`<path d="${SO.sm(P([[-0.092, 0.142], [-0.05, 0.127], [0.0, 0.122], [0.05, 0.128], [0.09, 0.143]]), false)}" stroke="${INK}" stroke-width="${SO.w(2.6)}" fill="none" opacity="0.7"/>`);
  // cel bands that follow the crown's round form: a hard-edged lit band inside its left contour and a narrower highlight
  // in it (the crown is a rounded drum of enamel; the bands curve with its outline), no soft blobs
  const crL = [[-0.1, 0.244], [-0.111, 0.212], [-0.112, 0.184], [-0.104, 0.158], [-0.09, 0.138]];
  const offIn = (k) => crL.map(([x, y], i) => [x + k * (1 - 0.15 * Math.abs(i - 2)), y]);
  f.raw(`<g ${SO.clipTo(f, bodyD)}><path d="${SO.sm([...P(offIn(0.014)), ...P(offIn(0.042)).reverse()])}" fill="${en.lit}" opacity="0.75"/><path d="${SO.sm([...P(offIn(0.022)), ...P(offIn(0.03)).reverse()])}" fill="#fff8e6" opacity="0.7"/></g>`);
  // the four cusps: rounded lobes, far pair first. Each is a low dome lit on its upper left
  const lobe = (c, rx, ry, k = 22) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2; return [c[0] + Math.cos(a) * rx * (1 + 0.06 * Math.sin(3 * a + c[0] * 40)), c[1] + Math.sin(a) * ry]; });
  const cusps = [[[-0.05, 0.262], 0.05, 0.019], [[0.052, 0.26], 0.05, 0.018], [[-0.054, 0.24], 0.054, 0.021], [[0.054, 0.238], 0.053, 0.02]];
  const cuspD = cusps.map(([c, rx, ry]) => K.organic(f, P(lobe(c, rx, ry)), en, { depth: SO.w(9), hatch: 0.25, ink: 3.6 }));
  // the central fissure: an irregular dark groove where the four lobes meet (not a cross: it wanders and forks)
  f.raw(`<path d="${SO.sm(P([[-0.03, 0.251], [-0.012, 0.247], [0.002, 0.252], [0.016, 0.248], [0.032, 0.25]]), false)}" stroke="#3a2c18" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round"/>`);
  // the crack, from the chewing face to the root fork, and its gap (wider at the top where it opened)
  const ck = [[0.016, 0.268], [0.008, 0.245], [0.02, 0.222], [0.006, 0.196], [0.018, 0.17], [0.004, 0.142], [0.014, 0.112], [0.002, 0.082], [0.008, 0.046]];
  const gw = i => (0.019 * Math.pow(1 - i / (ck.length - 1), 0.8) + 0.002);
  const lipL = ck.map(([x, y], i) => [x - gw(i) / 2, y]), lipR = ck.map(([x, y], i) => [x + gw(i) / 2, y]);
  const toothD = bodyD + ' ' + cuspD.join(' ');
  // char: right of the crack, its edge ragged with flakes (a strip of scorched brown between the lip and the char)
  const edge = []; for (let i = 0; i < lipR.length - 1; i++) for (let k = 0; k < 4; k++) { const t = k / 4, a = lipR[i], b = lipR[i + 1]; edge.push([a[0] + (b[0] - a[0]) * t + 0.004 + r() * 0.006, a[1] + (b[1] - a[1]) * t]); } edge.push([lipR[lipR.length - 1][0] + 0.004, lipR[lipR.length - 1][1]]);
  const charPoly = [...edge.slice().reverse(), [edge[0][0], 0.32], [0.2, 0.32], [0.2, -0.12], [0.004, -0.12], [0.004, 0.04]];
  const scorch = [...lipR.slice().reverse(), [lipR[0][0], 0.32], [0.2, 0.32], [0.2, -0.12], [0.002, -0.12], [0.002, 0.04]];
  let g = `<path d="${SO.pd(P(scorch))}" fill="#5a3a1c" opacity="0.8"/><path d="${SO.sm(P(charPoly))}" fill="#1c130c" opacity="0.8"/>`;
  // crazing: char shrinks into irregular plates; a jittered lattice of points, each joined to its two nearest neighbours,
  // gives a net of cracks of uneven cells (dark crack, a lit lip on its lower side), never a grid or a row of marks
  const net = []; for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 16; gy++) net.push([0.012 + gx * 0.019 + (r() - 0.5) * 0.013, -0.08 + gy * 0.023 + (r() - 0.5) * 0.015]);
  let cr = '', crl = ''; const seen = new Set();
  net.forEach((p, i) => { net.map((q2, j) => [j, Math.hypot(q2[0] - p[0], q2[1] - p[1])]).filter(([j]) => j !== i).sort((a2, b2) => a2[1] - b2[1]).slice(0, 2 + (i % 3 === 0 ? 1 : 0)).forEach(([j]) => { const key = Math.min(i, j) + ':' + Math.max(i, j); if (seen.has(key)) return; seen.add(key);
    const A = P1(p), B = P1(net[j]), m = [(A[0] + B[0]) / 2 + (r() - 0.5) * SO.w(5), (A[1] + B[1]) / 2 + (r() - 0.5) * SO.w(5)];
    cr += `M${f1(A[0])} ${f1(A[1])} L${f1(m[0])} ${f1(m[1])} L${f1(B[0])} ${f1(B[1])} `; crl += `M${f1(A[0])} ${f1(A[1] + SO.w(2.2))} L${f1(m[0])} ${f1(m[1] + SO.w(2.2))} L${f1(B[0])} ${f1(B[1] + SO.w(2.2))} `; }); });
  g += `<path d="${crl}" stroke="#5e4a36" stroke-width="${SO.w(1.8)}" fill="none" opacity="0.8"/><path d="${cr}" stroke="#060302" stroke-width="${SO.w(2.6)}" fill="none" stroke-linejoin="round"/>`;
  // a dull sheen where the charred crown bulges toward the light (char is glassy), so it keeps its volume
  g += `<path d="${SO.sm(P([[0.05, 0.23], [0.08, 0.222], [0.1, 0.205], [0.106, 0.18]]), false)}" stroke="#6a6258" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  g += `<path d="${SO.sm(P([[0.056, 0.252], [0.08, 0.256], [0.096, 0.25]]), false)}" stroke="#7a7268" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  g += `<path d="${SO.sm(P([[0.07, 0.06], [0.074, 0.0], [0.066, -0.05]]), false)}" stroke="#5a5248" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  // flakes lifting at the char's edge: a few scales of char curling off the scorched enamel, their lit lip toward the crack
  for (const i of [5, 14, 23]) { const [x, y] = edge[i], a = P1([x - 0.001, y + 0.005]), b = P1([x + 0.008, y + 0.002]), c = P1([x + 0.006, y - 0.005]), d = P1([x, y - 0.004]);
    g += `<path d="${SO.sm([a, b, c, d])}" fill="#2e2016" stroke="#0a0604" stroke-width="${SO.w(1.2)}"/><path d="${SO.sm([d, a, b], false)}" stroke="#9a7c58" stroke-width="${SO.w(1.6)}" fill="none" stroke-linecap="round"/>`; }
  // ember flecks caught in the crazing (orange, a hot core), a few, irregular
  for (const idx of [20, 33, 47, 70]) { const p = P1(net[idx]);
    g += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${SO.w(5)}" ry="${SO.w(3.4)}" fill="#b2561a"/><ellipse cx="${f1(p[0] - SO.w(0.8))}" cy="${f1(p[1] - SO.w(0.6))}" rx="${SO.w(2)}" ry="${SO.w(1.4)}" fill="#f0a048"/>`; }
  f.raw(`<g ${SO.clipTo(f, toothD)}>${g}</g>`);
  // the gap: dark inside; the right-hand inner wall seen through it (it faces the light), the ember glow deep in it as
  // one continuous seam (orange 178,86,26 with a brighter core), its glow spilling a little onto both lips
  const gap = [...P(lipL), ...P(lipR).reverse()], gid = `rlmg${f.o.seed}`;
  f.defs.push(`<filter id="${gid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(7)}"/></filter>`);
  const seam = P(ck.map(([x, y], i) => [x - gw(i) * 0.12, y]));
  f.raw(`<g ${SO.clipTo(f, toothD)}><path d="${SO.pd(seam, false)}" stroke="#b2561a" stroke-width="${SO.w(22)}" fill="none" opacity="0.55" filter="url(#${gid})"/></g>`);
  f.raw(`<path d="${SO.pd(gap)}" fill="#120804" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`);
  const wallIn = P(lipR.map(([x, y], i) => [x - gw(i) * 0.42, y + 0.002]));
  f.raw(`<path d="${SO.pd([...P(lipR), ...wallIn.slice().reverse()])}" fill="#6a3414"/><path d="${SO.pd(wallIn, false)}" stroke="#2a1006" stroke-width="${SO.w(1.6)}" fill="none"/>`);
  f.raw(`<path d="${SO.pd(seam, false)}" stroke="#b2561a" stroke-width="${SO.w(5)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${SO.pd(seam, false)}" stroke="#f6b860" stroke-width="${SO.w(2)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
  // frost on the lit half: a crust with thickness laid on the faces that look up, from the left of the crack round the
  // left cusps' tops and over the crown's left shoulder; each point is on the measured upper edge of its lobe or the body
  const topOf = (c, rx, ry, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry]; });
  const ridge = [...topOf([-0.054, 0.24], 0.054, 0.021, Math.PI * 1.02, Math.PI * 0.72, 5), ...topOf([-0.05, 0.262], 0.05, 0.019, Math.PI * 0.85, Math.PI * 0.12, 9), [0.006, 0.266]];
  const crust = (pts, th) => { const out = [], inn = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l];
      const tt = th * (i === 0 || i === pts.length - 1 ? 0.25 : 0.7 + 0.5 * Math.abs(Math.sin(i * 1.9))); out.push([pts[i][0] + n[0] * tt, pts[i][1] + n[1] * tt]); inn.push([pts[i][0] - n[0] * th * 0.35, pts[i][1] - n[1] * th * 0.35]); }
    return { out, inn }; };
  const C1 = crust(ridge, 0.012), crustD = SO.sm([...P(C1.out), ...P(C1.inn).reverse()]);
  f.raw(`<path d="${crustD}" fill="#c4dcea" stroke="#3e6078" stroke-width="${SO.w(3)}" stroke-linejoin="round"/>`);
  f.raw(`<g ${SO.clipTo(f, crustD)}><path d="${SO.sm(P(C1.out.map(([x, y]) => [x, y - 0.0035])), false)}" stroke="#f6fbff" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round"/></g>`);
  f.raw(`<path d="${SO.sm(P(C1.out).slice(1, -1), false)}" stroke="#ffffff" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  // icicles hang straight down from the cap's lip where it overhangs the crown's left shoulder (measured on the crust's
  // outer edge): smooth tapering spikes of clear ice, white at the root, blue toward the tip, a highlight down the lit side
  const lipPts = C1.out.slice(0, 6).map(P1).sort((a2, b2) => b2[1] - a2[1]);
  // the cap's lip: the crust carries over the near-left cusp's front edge (the overhang that faces us), thin, and the
  // icicles hang from points along it
  const lipArc = Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.02 + 0.5 * i / 7); return [-0.054 + Math.cos(a) * 0.054, 0.24 + Math.sin(a) * 0.021]; });
  const C4 = crust(lipArc.slice().reverse(), 0.0045), lipD = SO.sm([...P(C4.out), ...P(C4.inn).reverse()]);
  f.raw(`<path d="${lipD}" fill="#c4dcea" stroke="#3e6078" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/><path d="${SO.sm(P(C4.inn).slice(1, -1), false)}" stroke="#f6fbff" stroke-width="${SO.w(2)}" fill="none"/>`);
  const lowEdge = C4.inn.length > C4.out.length ? C4.inn : C4.inn, lp = P(lipArc);
  const hang = [lp[1], lp[3], lp[6]].map(([x, y]) => [x, y + SO.w(4)]), lens = [0.05, 0.065, 0.035];
  hang.forEach((p, i) => { const L = lens[i] * u, w = SO.w(9 + lens[i] * 160), top = [p[0], p[1] - SO.w(3)], tip = [top[0] + SO.w(2), top[1] + L], gid = `rlic${f.o.seed}_${i}`;
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(top[1])}" x2="0" y2="${f1(tip[1])}"><stop offset="0" stop-color="#f2f8fc"/><stop offset="0.5" stop-color="#bcd8e8"/><stop offset="1" stop-color="#86b4d0"/></linearGradient>`);
    const sh = [[top[0] - w / 2, top[1]], [top[0] - w * 0.3, top[1] + L * 0.35], [top[0] - w * 0.12, top[1] + L * 0.7], tip, [top[0] + w * 0.16, top[1] + L * 0.65], [top[0] + w * 0.36, top[1] + L * 0.3], [top[0] + w / 2, top[1]]];
    f.raw(`<path d="${SO.sm(sh)}" fill="url(#${gid})" stroke="#3e6078" stroke-width="${SO.w(2.2)}" stroke-linejoin="round"/><path d="M${f1(top[0] - w * 0.22)} ${f1(top[1] + SO.w(3))} Q${f1(top[0] - w * 0.12)} ${f1(top[1] + L * 0.4)} ${f1(top[0] - w * 0.02)} ${f1(top[1] + L * 0.72)}" stroke="#ffffff" stroke-width="${SO.w(2.2)}" fill="none" stroke-linecap="round"/>`); });
  return { noFx: true };
} });


// ---- FOUNDRY CANARY CAGE (Storm Foundry: Plasma, fire meeting lightning).
// 3D (rule 7): a small round brass miner's canary cage. Its floor tray a short drum; twelve bars stand on the tray's rim
// and bend over into a dome to a top boss with a carrying ring; two horizontal rails (rings) hold the bars at the door's
// sill and lintel. Turned 20 degrees, looked down on 16 degrees. The doorway is cut on the front right: the bar inside
// it is gone between the two rails, and the door (its own little frame: two rail pieces, two bars) hangs open on its
// hinge on the post at the doorway's left edge, swung out 75 degrees. One lemon-yellow canary contour feather is pinched
// between the two front bars: lying between them in depth, the nearer (right) bar crosses in front of its vane and the
// farther (left) bar passes behind its quill. Soot blackens the lower half;
// the brass shows on the bars' upper parts, the boss and the ring, tarnished, with a hard spec on the lit side.
// Anchors: every bar from its foot on the tray's rim circle to the boss; the rails on the bars at the door's heights;
// the doorway between the post and the next bar but one (its middle bar cut away between the sill and lintel rails,
// which run all the way round; the cut ends sit on the rails); the door hinged on the post; the feather between the two bars it
// is caught in. Layers: tray > floor > every bar, rail arc, door piece and the feather depth-sorted far to near (far
// parts dimmer, thinner ink) > boss and carrying ring.
def('rl_foundry_canary_cage', { size: 0.3, Yc: 0.12, look: 0.1, set: { rot: -6 }, draw({ f, u, q, v }) {
  const r = K.rngOf(19), V = K.V, pose = { yaw: 20, tilt: 16, roll: 0 };
  const brass = { sh: '#2a2012', mid: '#6a5630', lit: '#a68c58', spec: '#f0e2b4' }, soot = { sh: '#120e0a', mid: '#2e261c', lit: '#5e5244', spec: '#a89c86' };
  const dim = (m, k) => ({ sh: mix(m.sh, '#0e0c0a', k), mid: mix(m.mid, '#1a1610', k), lit: mix(m.lit, '#2a241a', k), spec: mix(m.spec, '#3a3226', k) });
  const O = q(0, 0.0), rc = 0.075 * u, hb = 0.13 * u, hd = 0.065 * u, Pp = p => [O[0] + p[0], O[1] + p[1]];
  const W = (x, y, z) => V.rot([x, y, z], pose);   // cage frame: y down from the tray's top (y = 0), up is negative
  // a metal rod drawn as one continuous path (no per-segment ink): ink, shade, mid toward the light, lit line, spec
  const rod = (pts, wd, m, ink) => { const d = SO.sm(pts, false), L = SO.LIGHT, o = k => `transform="translate(${f1(L[0] * wd * k)},${f1(L[1] * wd * k)})"`, id = `rlcm${f.o.seed}_${(f._cm = (f._cm || 0) + 1)}`;
    f.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(wd)}" stroke-linecap="round" stroke-linejoin="round"/></mask>`);
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(wd + ink * 2)}" stroke-linecap="round" stroke-linejoin="round"/><g mask="url(#${id})"><path d="${d}" fill="none" stroke="${m.sh}" stroke-width="${f1(wd)}"/><path d="${d}" ${o(0.14)} fill="none" stroke="${m.mid}" stroke-width="${f1(wd * 0.75)}" stroke-linecap="round"/><path d="${d}" ${o(0.24)} fill="none" stroke="${m.lit}" stroke-width="${f1(wd * 0.38)}" stroke-linecap="round"/><path d="${d}" ${o(0.3)} fill="none" stroke="${m.spec}" stroke-width="${f1(wd * 0.14)}" stroke-linecap="round"/></g>`; };
  // the tray: a short drum under the bars, tarnished sooty brass shaded by reflection, a hard spec along its lip
  const TRAY = { sky: '#4a4030', sky2: '#5e5440', mid: '#322a1e', hor: '#100c08', gnd: '#221c14', gnd2: '#2a2218', spec: '#c8bc9c', specAt: 0.93 };
  const trR = rc + 0.006 * u, trH = () => 0.026 * u, trT = () => 0.006 * u, trPose = Object.assign({}, pose, { pitch: 90 });
  K.band3d(f, Pp([0, SO.w(14)]), trR, trH, trT, trPose, SO.mat('#3a3020', 'metal', { lit: '#8a7448', shade: '#140f08' }), { ink: 5, over: envOver(TRAY, trR, trH, trT, trPose) });
  // the floor inside: soot-dark, a dull sheen on its far half, a little grit (irregular flecks, not a row of dots)
  const fl = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return Pp(W(Math.cos(a) * rc * 0.97, 0, Math.sin(a) * rc * 0.97)); });
  f.raw(`<path d="${SO.sm(fl)}" fill="#221c14" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  f.raw(`<g ${SO.clipTo(f, SO.sm(fl))}><path d="${SO.sm(Array.from({ length: 20 }, (_, i) => { const a = Math.PI * (1.05 + 0.9 * i / 19); return Pp(W(Math.cos(a) * rc * 0.8, 0, Math.sin(a) * rc * 0.8)); }), false)}" stroke="#4a3e2c" stroke-width="${SO.w(10)}" fill="none" opacity="0.6"/></g>`);
  // ---- the parts, depth-sorted
  const items = [], nb = 12, a0 = 0.13, yS = -0.024 * u, yL = -0.1 * u;   // sill and lintel heights
  const dA = 2 * Math.PI / nb, post = a0 + 1 * dA, cutA = a0 + 2 * dA, nextA = a0 + 3 * dA;   // the doorway: post .. next, its middle bar cut
  const barPts = (a, y0 = 0, y1 = -hb, dome = true) => { const pts = []; for (let i = 0; i <= 8; i++) { const y = y0 + (y1 - y0) * i / 8; pts.push(W(Math.cos(a) * rc, y, Math.sin(a) * rc)); }
    if (dome) for (let i = 1; i <= 9; i++) { const ph = i / 9 * Math.PI / 2; pts.push(W(Math.cos(a) * rc * Math.cos(ph), -hb - hd * Math.sin(ph), Math.sin(a) * rc * Math.cos(ph))); } return pts; };
  const zOf = pts => pts.reduce((s, p) => s + p[2], 0) / pts.length;
  const addRod = (pts3, wd, k = 0) => { const z = pts3[Math.min(4, pts3.length - 1)][2], far = z < 0, ink = far ? SO.w(1.6) : SO.w(2.6), w = far ? wd * 0.85 : wd;
    // soot up to the lintel, brass above it (one join, where the soot thins out)
    const lo = pts3.filter(p => p[1] >= yL - 0.02 * u), hi = pts3.filter(p => p[1] <= yL - 0.01 * u);
    items.push({ z, draw: () => { let g = ''; if (hi.length > 1) g += rod(hi.map(Pp), w, far ? dim(brass, 0.45) : brass, ink); if (lo.length > 1) g += rod(lo.map(Pp), w, far ? dim(soot, 0.3) : soot, ink); f.raw(g); } }); };
  for (let k = 0; k < nb; k++) { const a = a0 + k * dA;
    if (Math.abs(a - cutA) < 1e-6) { addRod(barPts(a, 0, yS, false), SO.w(9)); addRod(barPts(a, yL, -hb, true), SO.w(9)); }   // the cut bar: a stub below the sill, the rest above the lintel
    else addRod(barPts(a), SO.w(9)); }
  // the rails: rings round the bars at the sill and lintel (a little proud of the bars), split into arcs for depth; they
  // run all the way round (the doorway is cut between them)
  for (const y of [yS, yL]) for (let s = 0; s < 24; s++) { const t0 = s / 24 * Math.PI * 2, t1 = (s + 1) / 24 * Math.PI * 2;
    const inDoor = t => { const tt = ((t - post) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return tt > 0.02 && tt < 2 * dA - 0.02; };
    const arc = Array.from({ length: 5 }, (_, i) => { const t = t0 + (t1 - t0) * i / 4; return W(Math.cos(t) * (rc + 0.002 * u), y, Math.sin(t) * (rc + 0.002 * u)); });
    const z = zOf(arc) + 0.003 * u, far = z < 0, m = y === yL ? brass : soot;
    items.push({ z, draw: () => f.raw(rod(arc.map(Pp), far ? SO.w(7) : SO.w(8), far ? dim(m, 0.4) : m, far ? SO.w(1.6) : SO.w(2.4))) }); }
  // the door: hinged on the post, swung out 75 degrees about the post's vertical line
  const sw = -75 * Math.PI / 180, hp = [Math.cos(post) * rc, Math.sin(post) * rc];
  const doorAt = (t, y) => { const c = [Math.cos(post + t * 2 * dA) * (rc + 0.002 * u) - hp[0], Math.sin(post + t * 2 * dA) * (rc + 0.002 * u) - hp[1]], cs = Math.cos(sw), sn = Math.sin(sw);
    return W(hp[0] + c[0] * cs - c[1] * sn, y, hp[1] + c[0] * sn + c[1] * cs); };
  for (const y of [yS, yL]) { const pts = Array.from({ length: 7 }, (_, i) => doorAt(i / 6, y)); items.push({ z: zOf(pts) + 0.004 * u, draw: () => f.raw(rod(pts.map(Pp), SO.w(8), y === yL ? brass : soot, SO.w(2.4))) }); }
  for (const t of [0.5, 1]) { const pts = Array.from({ length: 5 }, (_, i) => doorAt(t, yS + (yL - yS) * i / 4)); items.push({ z: zOf(pts) + 0.003 * u, draw: () => f.raw(rod(pts.map(Pp), SO.w(8), soot, SO.w(2.4))) }); }
  // the feather: wedged between the two nearest bars at the middle of their height
  const front = Array.from({ length: nb }, (_, k) => a0 + k * dA).filter(a => Math.abs(a - cutA) > 1e-6 && Math.abs(a - post) > 1e-6).map(a => ({ a, z: W(Math.cos(a) * rc, 0, Math.sin(a) * rc)[2] })).sort((x, y) => y.z - x.z);
  // the two front-most bars, left and right on screen
  const sx = a => Pp(W(Math.cos(a) * rc, 0, Math.sin(a) * rc))[0], pair = front.slice(0, 2).sort((x, y) => sx(x.a) - sx(y.a)), bN = pair[0], bF = pair[1];
  const yF = -0.06 * u, mN = Pp(W(Math.cos(bN.a) * rc, yF, Math.sin(bN.a) * rc)), mF = Pp(W(Math.cos(bF.a) * rc, yF, Math.sin(bF.a) * rc));
  const featherSvg = () => {
    // a contour feather: the quill's bare base (calamus) wedged at the nearer bar, the rachis curving up and out over the
    // farther bar; vanes asymmetric (narrow leading edge, broad trailing edge), the trailing vane split twice, fluffy down
    // at the base, the tip rounded. Lemon yellow, darker toward the rachis, lit on its upper edge
    const base = [mN[0] - SO.w(26), mN[1] + SO.w(34)], L = SO.w(150), ang = -0.52;
    const ax2 = [Math.cos(ang), Math.sin(ang)], nr = [-ax2[1], ax2[0]], bend = SO.w(10);
    const R2 = t => [base[0] + ax2[0] * L * t + nr[0] * bend * Math.sin(t * Math.PI) * 0.6, base[1] + ax2[1] * L * t + nr[1] * bend * Math.sin(t * Math.PI) * 0.6];
    const side = (t, sgn, wmax) => { const p = R2(t), w = wmax * Math.pow(Math.sin(Math.PI * Math.min(1, (t - 0.12) / 0.88)), 0.7) * (t > 0.93 ? (1 - (t - 0.93) / 0.07 * 0.5) : 1); return [p[0] + nr[0] * w * sgn + ax2[0] * w * 0.35, p[1] + nr[1] * w * sgn + ax2[1] * w * 0.35]; };
    const T = Array.from({ length: 17 }, (_, i) => 0.12 + 0.88 * i / 16);
    const lead = T.map(t => side(t, -1, SO.w(11))), trail = T.map(t => side(t, 1, SO.w(25)));
    // the splits: two V notches into the trailing vane, running along the barbs (toward the tip)
    // the splits: where the barbs have come unzipped, the trailing edge steps in a little and a fine gap runs in along
    // the barbs toward the rachis (slanting toward the tip); the outline stays a smooth feather, never a row of notches
    const cutIn = (arr, i, depth) => { const p = arr[i], c = R2(T[i] - 0.03), mid = [p[0] + (c[0] - p[0]) * depth, p[1] + (c[1] - p[1]) * depth]; return [arr[i - 1], mid, arr[i + 1]]; };
    const trailCut = [...trail.slice(0, 7), ...cutIn(trail, 7, 0.2).slice(1, 2), ...trail.slice(8, 12), ...cutIn(trail, 12, 0.16).slice(1, 2), ...trail.slice(13)];
    const splits = [7, 12].map(i => { const p = trail[i], c = R2(T[i] - 0.05); return [p, [p[0] + (c[0] - p[0]) * 0.62, p[1] + (c[1] - p[1]) * 0.62]]; });
    const tipP = R2(1.0), vane = [...lead, [tipP[0] + ax2[0] * SO.w(3), tipP[1] + ax2[1] * SO.w(3)], ...trailCut.slice().reverse()];
    const gid = `rlft${f.o.seed}`, b = R2(0.1), e = R2(1);
    f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(b[0] - nr[0] * SO.w(14))}" y1="${f1(b[1] - nr[1] * SO.w(14))}" x2="${f1(b[0] + nr[0] * SO.w(26))}" y2="${f1(b[1] + nr[1] * SO.w(26))}"><stop offset="0" stop-color="#fff27c"/><stop offset="0.4" stop-color="#ecd636"/><stop offset="1" stop-color="#b09a14"/></linearGradient>`);
    let g = '';
    // the down: soft wisps off the base, paler, see-through
    for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.025, p = R2(t), sgn = i % 2 ? 1 : -1, l = SO.w(14 + r() * 10);
      g += `<path d="M${f1(p[0])} ${f1(p[1])} q${f1(nr[0] * sgn * l * 0.6 - ax2[0] * l * 0.3)} ${f1(nr[1] * sgn * l * 0.6 - ax2[1] * l * 0.3)} ${f1(nr[0] * sgn * l - ax2[0] * l * 0.1 + (r() - 0.5) * SO.w(6))} ${f1(nr[1] * sgn * l - ax2[1] * l * 0.1 + (r() - 0.5) * SO.w(6))}" stroke="#f4eaa8" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.75"/>`; }
    g += `<path d="${SO.sm(vane)}" fill="url(#${gid})" stroke="#3a3008" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/>`;
    // barbs: many fine lines slanting toward the tip, faint (the vane's texture, never a few leaf veins)
    let bb = ''; for (let i = 0; i < 26; i++) { const t = 0.2 + i / 26 * 0.75, p = R2(t), sgn = i % 2 ? 1 : -1, l = (sgn > 0 ? SO.w(20) : SO.w(9)) * Math.sin(Math.PI * (t - 0.12) / 0.88);
      bb += `M${f1(p[0])} ${f1(p[1])} l${f1(nr[0] * sgn * l + ax2[0] * l * 0.7)} ${f1(nr[1] * sgn * l + ax2[1] * l * 0.7)} `; }
    g += `<g ${SO.clipTo(f, SO.sm(vane))}><path d="${bb}" stroke="#8a7410" stroke-width="${SO.w(1)}" opacity="0.45" fill="none"/></g>`;
    g += `<path d="${SO.sm(lead, false)}" stroke="#fff6a8" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.8"/>`;
    for (const [a2, b2] of splits) g += `<path d="M${f1(a2[0])} ${f1(a2[1])} L${f1(b2[0])} ${f1(b2[1])}" stroke="#3a3008" stroke-width="${SO.w(2)}" stroke-linecap="round"/><path d="M${f1(a2[0] - SO.w(1.5))} ${f1(a2[1] - SO.w(1.5))} L${f1(b2[0] - SO.w(1.5))} ${f1(b2[1] - SO.w(1.5))}" stroke="#fff2a0" stroke-width="${SO.w(1.2)}" opacity="0.8"/>`;
    // the rachis and the bare quill at the base
    const rach = T.map(t => R2(t)), cal = [R2(-0.06), R2(0.12)];
    g += `<path d="${SO.sm(rach, false)}" stroke="#fffbe0" stroke-width="${SO.w(2.4)}" fill="none"/><path d="M${f1(cal[0][0])} ${f1(cal[0][1])} L${f1(cal[1][0])} ${f1(cal[1][1])}" stroke="#3a3008" stroke-width="${SO.w(5.2)}" stroke-linecap="round"/><path d="M${f1(cal[0][0])} ${f1(cal[0][1])} L${f1(cal[1][0])} ${f1(cal[1][1])}" stroke="#e8e0b8" stroke-width="${SO.w(2.6)}" stroke-linecap="round"/>`;
    return { g, base, ax2, nr, L }; };
  // the feather is pinched between the two bars: it lies between them in depth, so the nearer bar (on the right) passes
  // in front of its vane and the farther one (on the left) behind its quill
  const FS = featherSvg(), zAt = b => W(Math.cos(b.a) * rc, -0.065 * u, Math.sin(b.a) * rc)[2];
  // the feather is drawn after every rail and bar (nothing behind it may show through), then the nearer bar (the one
  // with the larger z) is drawn again across it, so it stays pinched between the two bars
  items.push({ z: 1e9, draw: () => { f.raw(FS.g); const bNear = zAt(bN) > zAt(bF) ? bN : bF, pts = barPts(bNear.a).slice(1, 9); f.raw(rod(pts.filter(p => p[1] >= yL - 0.02 * u).map(Pp), SO.w(10), soot, SO.w(2.6))); } });
  items.sort((a, b) => a.z - b.z).forEach(it => it.draw());
  // the boss and carrying ring on top (nearest the camera at the top)
  const boss = Pp(W(0, -hb - hd, 0));
  SO.slab(f, ellP(boss, SO.w(17), SO.w(8), 0, 20), [0, SO.w(9)], SO.mat('#6a5630', 'metal', { lit: '#a68c58', shade: '#2a2012' }), { frontLum: 0.85, smooth: true });
  const ringC = [boss[0], boss[1] - SO.w(27)], rp = ellP(ringC, SO.w(16), SO.w(20), 0, 32);
  f.raw(rod([...rp, rp[0], rp[1]], SO.w(8), brass, SO.w(2.6)));
  return { noFx: true };
} });


// ---- BATHHOUSE TOKEN (Boiling Baths: Scald, fire meeting water). Look change: turned well off face-on.
// 3D (rule 7): a struck bronze bath-house tally, one rounded tag (an oblong narrowing smoothly to a pierced top), its thickness
// drawn a little heavy (1.5 cm against 10 cm across) so the edge reads at icon size. Pose {yaw 40, tilt 14, roll 16}:
// its face a narrowed oblong, never a disc, its left-hand edge face showing (shaded by reflection: a hard spec where the
// rounded edge meets the key, a dark band beside it). The face is worn metal: a hard-edged band of reflected light
// across its upper part and a darker reflection band below it, soft green verdigris bloomed in the groove corners. Struck into
// the face (incuse, so each cut's upper wall is in shade and its lower lip catches the light): a border groove, a bath
// tub and three steam waves rising from it. A leather thong passes through the lug's hole: its front strand
// out of the hole up to an overhand knot above the lug, its back strand over the lug's top edge to the same knot; the
// knot sits off the plate and the two cut ends fall from it together. Black bath mud, matte, is packed into the stamp's
// lower grooves and the lower rim and smeared flat across the lower left (dry drag marks), a little on the edge.
// Anchors: every face point from the plate frame (F); the hole on the lug's centre; the thong's strands from the hole
// and the lug's top edge; the knot above the lug; the mud laid in the face's own plane. Layers: thong back strand >
// plate edge faces > face, reflection bands, stamp, verdigris, mud > face arris and ink > hole > thong front strand >
// cut ends > knot.
def('rl_bathhouse_token', { size: 0.26, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q, v }) {
  const r = K.rngOf(23), V = K.V;
  const O = q(0, 0.1), pose = { yaw: 40, tilt: 14, roll: 16 }, wv = 0.05 * u, hv = 0.068 * u, th = 0.015 * u;
  const BRZ = { smooth: true, sky: '#82704a', sky2: '#a69062', mid: '#504228', hor: '#14100a', gnd: '#2e2618', gnd2: '#382e1c', spec: '#f6f0d0', specAt: 0.9 };
  const F = (x, y, z = 0) => { const p = V.rot([x, y, z], pose); return [O[0] + p[0], O[1] + p[1]]; }, Z = (x, y, z = 0) => V.rot([x, y, z], pose)[2];
  const nF = V.rot([0, 0, 1], pose);
  // the outline in the plate's plane: a rounded oblong and the lug (a round-topped tab) rising from its top edge
  const ob = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); ob.push([Math.sign(c) * Math.pow(Math.abs(c), 0.6) * wv, Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * hv]); }
  // the outline: ONE rounded tag shape, no shoulder: the oblong's upper half stretched up and narrowed smoothly into a
  // rounded top, the hole pierced through that top
  const hvT = hv + 0.036 * u, lugR = 0.03 * u, holeR = 0.013 * u, lugC = [0, -hvT + 0.024 * u];
  const outl = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), y0 = Math.sign(sn) * Math.pow(Math.abs(sn), 0.6);
    const up = y0 < 0 ? -y0 : 0, xk = 1 - 0.14 * Math.pow(up, 2); outl.push([Math.sign(c) * Math.pow(Math.abs(c), up > 0 ? 0.6 + 0.12 * up : 0.6) * wv * xk, y0 < 0 ? y0 * hvT : y0 * hv]); }
  // the thong: leather, a flat strap; its back strand first (behind the plate)
  const lea = SO.mat('#4a3a30', 'matte', { lit: '#806c5e', shade: '#140e0c' });
  const knot = F(-0.01 * u, lugC[1] - 0.075 * u, 0.004 * u);
  const strap = (pts, wd0) => { const wd = wd0 * 1.75, d = SO.sm(pts, false);
    // flat matte leather: ink, the strap's mid tone, a darker underside edge, and a broken uneven sheen (short dashes of
    // different lengths, not one even stripe)
    const mk = `rlst${f.o.seed}_${(f._st = (f._st || 0) + 1)}`; f.defs.push(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(wd)}" stroke-linecap="butt" stroke-linejoin="round"/></mask>`);
    // rounded leather: shadow on the lower-right side, mid, a lit edge on the upper-left side (the same path nudged
    // toward and away from the key, masked to the strap)
    f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(wd + SO.w(3))}" stroke-linecap="butt" stroke-linejoin="round"/><g mask="url(#${mk})"><path d="${d}" fill="none" stroke="${lea.sh}" stroke-width="${f1(wd)}"/><path d="${d}" fill="none" stroke="${lea.mid}" stroke-width="${f1(wd * 0.8)}" transform="translate(${f1(-wd * 0.12)},${f1(-wd * 0.14)})"/><path d="${d}" fill="none" stroke="${lea.lit}" stroke-width="${f1(wd * 0.22)}" transform="translate(${f1(-wd * 0.36)},${f1(-wd * 0.4)})"/></g>`); const dense = []; for (let k = 0; k < pts.length - 1; k++) for (let m = 0; m < 8; m++) { const t = m / 8; dense.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t - wd * 0.18, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t - wd * 0.18]); } dense.push([pts[pts.length - 1][0] - wd * 0.18, pts[pts.length - 1][1] - wd * 0.18]);
    const N = dense.length, s0 = 0.05 + r() * 0.15, segs = [[s0, s0 + 0.12 + r() * 0.12, 0.18 + r() * 0.14], [s0 + 0.38 + r() * 0.1, s0 + 0.46 + r() * 0.1, 0.12 + r() * 0.1], [0.72 + r() * 0.08, 0.8 + r() * 0.12, 0.16 + r() * 0.12]];
    f.raw(segs.map(([a0, a1, ww]) => `<path d="${SO.sm(dense.slice(Math.floor(a0 * N), Math.max(Math.floor(a0 * N) + 2, Math.floor(a1 * N))), false)}" stroke="${lea.lit}" stroke-width="${f1(wd * ww)}" fill="none" stroke-linecap="round" opacity="0.7" filter="url(#rltw${f.o.seed})"/>`).join('')); };
  strap([F(lugC[0], lugC[1] - holeR * 0.3, -th * 0.6), F(lugC[0] + 0.016 * u, lugC[1] - lugR * 0.9, -th * 0.9), F(0.022 * u, lugC[1] - lugR * 1.9, -0.002 * u), knot], SO.w(11));
  // the plate's edge faces (its thickness): quads round the outline whose outward normal faces us, shaded by reflection
  const n = outl.length; let g = '';
  const quads = [];
  for (let i = 0; i < n; i++) { const a = outl[i], b = outl[(i + 1) % n], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e) || 1, nn2 = [e[1] / l, -e[0] / l];
    for (let k = 0; k < 4; k++) { const z0 = th / 2 - th * k / 4, z1 = th / 2 - th * (k + 1) / 4, zm = (z0 + z1) / 2 / (th / 2);
      const nrm = V.rot(V.norm([nn2[0] * Math.cos(zm * 0.9), nn2[1] * Math.cos(zm * 0.9), Math.sin(zm * 0.9)]), pose); if (nrm[2] <= 0) continue;
      quads.push({ z: Z((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z0 + z1) / 2), pts: [F(a[0], a[1], z0), F(b[0], b[1], z0), F(b[0], b[1], z1), F(a[0], a[1], z1)], col: envCol(nrm, BRZ) }); } }
  // the edge face as one smooth bevel: every visible quad filled with the same gradient (lit upper left, dark lower right),
  // so its shading never steps from segment to segment
  // the edge face banded like the face (polished bronze): each outline segment takes one colour by how its outward
  // normal turns toward the upper-left key: a bright streak where it faces the light, lit, mid, then a dark reflection
  // toward the bottom; bands change only at a few points along the contour, so they read as hard reflections, not wood
  quads.sort((x, y) => x.z - y.z).forEach(qd => { const p0 = qd.pts[0], p1 = qd.pts[1], e = [p1[0] - p0[0], p1[1] - p0[1]], l = Math.hypot(...e) || 1, nn = [e[1] / l, -e[0] / l], c0 = [(p0[0] + p1[0]) / 2 - O[0], (p0[1] + p1[1]) / 2 - O[1]], ns = nn[0] * c0[0] + nn[1] * c0[1] < 0 ? [-nn[0], -nn[1]] : nn, dl = -(ns[0] * 0.6 + ns[1] * 0.8);
    const col = dl > 0.72 ? '#f2e2c0' : dl > 0.35 ? '#c8a676' : dl > -0.1 ? '#8a6640' : dl > -0.55 ? '#3c2a18' : '#5e4228';
    g += `<path d="${SO.pd(qd.pts)}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1.4)}"/>`; });
  const backD = SO.sm(outl.map(([x, y]) => F(x, y, -th / 2))), frontPts = outl.map(([x, y]) => F(x, y, th / 2)), frontD = SO.sm(frontPts);
  f.raw(`<path d="${backD}" fill="${BRZ.gnd}" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>` + g);
  // the face: worn struck bronze, lit toward the key, darker toward the lower right; a dull sheen across the upper left
  const bb = K.E.bbox(frontPts), gid = `rltk${f.o.seed}`;
  f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(bb[0])}" y1="${f1(bb[1])}" x2="${f1(bb[2])}" y2="${f1(bb[3])}"><stop offset="0" stop-color="#806a42"/><stop offset="0.4" stop-color="#624e2e"/><stop offset="0.75" stop-color="#463822"/><stop offset="1" stop-color="#2e2416"/></linearGradient>`);
  // the face as polished bronze, its reflections in CRISP bands with hard edges (like the cleared lamp body): bands laid
  // across the face in its own plane, running diagonally (upper right to lower left) and bowed a little with the face's
  // rounding: a broad lit area on the upper-left shoulder with one narrow near-white highlight streak in it, the mid
  // body, and a narrow dark reflection band near the lower right, then a dimmer reflected strip at the far edge.
  // Colours pre-compensated for the warm grade (targets in the graded master: lit ~225,195,135; mid ~150,110,60;
  // highlight ~245,232,200; shade ~70,48,26)
  const yT = -hv - 0.036 * u, BR = { lit: '#ceb48a', mid: '#8a6740', hi: '#f6ead2', sh: '#402d1c', refl: '#6a4c2e' };
  const bandPoly = (u0, u1) => { const pts = [], n = 24, e = (uu, t) => { const yy = yT + (hv - yT) * t, yn2 = (yy - (yT + hv) / 2) / ((hv - yT) / 2); return [(uu - 0.62 * yn2 - 0.12 * Math.cos(yn2 * 1.6)) * wv, yy]; };
    for (let k = 0; k <= n; k++) pts.push(e(u0, -0.1 + 1.2 * k / n)); for (let k = n; k >= 0; k--) pts.push(e(u1, -0.1 + 1.2 * k / n)); return SO.pd(pts.map(([x, y]) => F(x, y, th / 2))); };
  let fc = `<path d="${frontD}" fill="${BR.mid}"/>`;
  fc += `<path d="${bandPoly(-3, -0.5)}" fill="${BR.lit}"/>` + `<path d="${bandPoly(-1.02, -0.86)}" fill="${BR.hi}"/>` + `<path d="${bandPoly(-0.5, -0.36)}" fill="${mix(BR.lit, BR.mid, 0.5)}"/>`;
  fc += `<path d="${bandPoly(0.62, 1.02)}" fill="${BR.sh}"/>` + `<path d="${bandPoly(1.02, 3)}" fill="${BR.refl}"/>`;
  // metal, not leather: a hard-edged band of reflected light across the upper face, a darker reflection band under it
  const band = (y0, y1, col, op) => `<path d="${SO.pd([F(-wv * 1.2, y0 * hv, th / 2), F(wv * 1.2, (y0 - 0.55) * hv, th / 2), F(wv * 1.2, (y1 - 0.55) * hv, th / 2), F(-wv * 1.2, y1 * hv, th / 2)])}" fill="${col}" opacity="${op}"/>`;
  // one hard reflected band laid across the face in its own plane (so it follows the tilt), a dark reflection beside it
  const fb2 = (x0, x1, col, op) => `<path d="${SO.pd([F(x0 * wv, -hv * 1.3, th / 2), F((x0 + 0.9) * wv, hv * 1.3, th / 2), F((x1 + 0.9) * wv, hv * 1.3, th / 2), F(x1 * wv, -hv * 1.3, th / 2)])}" fill="${col}" opacity="${op}"/>`;
  { const wid = `rltw${f.o.seed}`; f.defs.push(`<filter id="${wid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(3)}"/></filter>`); }
  // the stamp (incuse): border groove, tub, three steam waves. Each cut: dark groove, its lower-right lip lit
  const cut = (pts, cl, wd) => { const a = pts.map(([x, y]) => F(x, y, th / 2)), b = a.map(p => [p[0] + SO.w(2.4), p[1] + SO.w(2.6)]);
    const d = cl ? SO.sm(a) : SO.sm(a, false), dl = cl ? SO.sm(b) : SO.sm(b, false);
    // incuse: the whole cut dark, then its floor a little lighter toward the lower right (the lower-right wall catches
    // the light, the upper-left wall stays in shade), and the lit lip on the lower-right edge
    const fo = a.map(p => [p[0] + SO.w(wd * 0.22), p[1] + SO.w(wd * 0.24)]), dfo = cl ? SO.sm(fo) : SO.sm(fo, false);
    return `<path d="${d}" fill="none" stroke="#120a04" stroke-width="${SO.w(wd * 1.15)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dfo}" fill="none" stroke="#4e3418" stroke-width="${SO.w(wd * 0.3)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dl}" fill="none" stroke="#fff4d4" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`; };
  fc += cut(ob.map(([x, y]) => [x * 0.8, y * 0.85]), true, 4.2);
  // the tub: a rolled rim and a rounded body on two little feet
  fc += cut([[-0.031 * u, 0.012 * u], [-0.029 * u, 0.024 * u], [-0.02 * u, 0.034 * u], [0.0, 0.038 * u], [0.02 * u, 0.034 * u], [0.029 * u, 0.024 * u], [0.031 * u, 0.012 * u]], false, 6);
  fc += cut([[-0.035 * u, 0.01 * u], [0.035 * u, 0.01 * u]], false, 6.4);
  // two small feet stamped as part of the tub's groove, starting on the bowl's underside (clear of the inner border)
  fc += cut([[-0.014 * u, 0.0352 * u], [-0.0165 * u, 0.0425 * u]], false, 5.2) + cut([[0.014 * u, 0.0352 * u], [0.0165 * u, 0.0425 * u]], false, 5.2);
  // verdigris from the bath's steam: irregular crusty patches lying IN the recesses (along stretches of the border groove,
  // in the tub's corners), each elongated along its groove, ragged edged
  const grooveAt = t => { const a2 = t * Math.PI * 2, c = Math.cos(a2), sn = Math.sin(a2); return [Math.sign(c) * Math.pow(Math.abs(c), 0.6) * wv * 0.8, Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * hv * 0.85]; };
  // crusty verdigris: hard-edged irregular flakes of green salts sitting in the groove (centred on it, a little wider
  // than the cut), each a ragged polygon with a pale crystalline top edge and a dark rim
  const verd = (t0, t1, w) => { const n = 12, up = [], dn = []; for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n, p0 = grooveAt(t), nx = Math.cos(t * Math.PI * 2), ny = Math.sin(t * Math.PI * 2), ww = w * (k === 0 || k === n ? 0.2 : 0.5 + r() * 0.7);
      up.push(F(p0[0] + nx * ww, p0[1] + ny * ww, th / 2)); dn.push(F(p0[0] - nx * ww * 0.7, p0[1] - ny * ww * 0.7, th / 2)); }
    return `<path d="${SO.pd([...up, ...dn.reverse()])}" fill="#56706a" stroke="#26322e" stroke-width="${SO.w(1)}" stroke-linejoin="miter"/><path d="${SO.pd(up.slice(2, -2), false)}" stroke="#8a9e98" stroke-width="${SO.w(1)}" fill="none" opacity="0.8"/>`; };
  // the steam: three waves rising from the tub, parallel, each one continuous
  for (const x of [-0.015, 0, 0.015]) fc += cut(Array.from({ length: 11 }, (_, i) => [x * u + Math.sin(i * 0.85) * 0.004 * u, (0.006 - i * 0.0056) * u]), false, 5.6);
  // verdigris lying IN the grooves: dull grey-teal crust filling short stretches of the steam cuts' low ends and the tub's
  // groove, thinner than the cut so the dark walls still frame it
  // dull matte green-blue crust settled irregularly in the LOWER parts of the grooves (where condensate pooled): ragged
  // patches no wider than the groove, no light line
  // verdigris: a thin matte pale-green crust lying along the bottoms of the grooves (strokes inside the cut, thinner
  // than it, no spikes)
  const vg = pts => `<path d="${SO.sm(pts.map(([x, y]) => F(x * u, y * u, th / 2)), false)}" stroke="#7a9a84" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  const steam = (x, i0, i1) => Array.from({ length: i1 - i0 + 1 }, (_, k) => { const i = i0 + k; return [x + Math.sin(i * 0.85) * 0.004 + 0.0004, 0.006 - i * 0.0056 + 0.0005]; });
  fc += vg(steam(-0.015, 0, 3)) + vg(steam(0.015, 0, 2)) + vg(steam(0.0, 0, 2)) + vg([[-0.031, 0.0125], [-0.029, 0.024], [-0.022, 0.033]]) + vg([[0.02, 0.0355], [0.027, 0.027]]);
  // the mud: black bath mud, matte, packed into the stamp's lower grooves and the rim, clumped at the lower left where
  // the token lay in it; a dull dried skin round the clumps (no gloss)
  const M = (x, y) => F((x + 0.01) * u, (y - 0.006) * u, th / 2), M0 = (x, y) => F(x * u, y * u, th / 2), mudC = '#3e3226';
  const pack = (pts, wd) => `<path d="${SO.sm(pts, false)}" stroke="${mudC}" stroke-width="${SO.w(wd)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // the dried skin: an irregular flat patch with a ragged edge
  // the mud: a matte clumpy crust at the foot: a ragged-edged skin, then small clods along its upper edge (each a lump
  // with a dull lit top, matte), no airbrush
  // (the mud is drawn after the face: raised clods, see below)
  f.raw(`<g ${SO.clipTo(f, frontD)}>${fc}</g>`);
  fc = '';
  // the face's lit arris (a hard spec along its upper-left edge) and its ink
  const arr = outl.map(([x, y]) => F(x, y, th / 2)).filter((p, i) => { const [x, y] = outl[i]; return x < wv * 0.2 && y < hv * 0.1; });
  f.raw(`<path d="${SO.sm(arr, false)}" stroke="#fffbe8" stroke-width="${SO.w(4)}" fill="none" stroke-linecap="round"/>`);
  f.raw(`<path d="${frontD}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`);
  // the mud: raised matte clods at the foot, lit on the upper left, with crumbs, spilling over the rim onto the edge
  // thickness (drawn over the face and the edge, not clipped to the face)
  { const mudM = SO.mat('#241a12', 'matte', { lit: '#54432f', shade: '#0a0704' });
    const MD = (x, y, z = th / 2) => F(x * u, y * u, z);
    // one flattened smear following the bottom-left edge and lapping onto the face: its outer edge is the plate's own
    // outline, its inner edge an uneven wipe line; a small wet catch-light on its upper left
    const sel = outl.map(([x, y], i) => ({ x, y, i })).filter(o => o.x < -wv * 0.32 && o.y > hv * 0.25);
    sel.sort((p1, p2) => Math.atan2(p1.y, p1.x) - Math.atan2(p2.y, p2.x));
    const outer = sel.map(o => MD(o.x / u * 1.005, o.y / u * 1.005)), inner = sel.slice().reverse().map((o, k) => MD(o.x / u * (0.78 + 0.05 * Math.sin(k * 1.3)), o.y / u * (0.78 + 0.05 * Math.sin(k * 1.3))));
    // the wipe line is irregular (random steps, no repeating bumps), so its edge never reads as a profile
    const inner2 = sel.slice().reverse().map((o, k) => { const kk = 0.8 + (K.rngOf(97 + k)() - 0.5) * 0.12; return MD(o.x / u * kk, o.y / u * kk); });
    const sm = [...outer, ...inner2], mb = `rlmb${f.o.seed}`; f.defs.push(`<filter id="${mb}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${SO.w(1.6)}"/></filter>`);
    // no hard outline: a soft cast shadow onto the bronze, the mud body with a soft edge, then irregular clots inside it
    // (different sizes, scattered, not lined along the edge), wet highlights from the upper left
    f.raw(`<g ${SO.clipTo(f, frontD)}><path d="${SO.sm(sm)}" fill="#1a1008" opacity="0.45" transform="translate(${SO.w(4)},${SO.w(4)})" filter="url(#${mb})"/></g>`);
    f.raw(`<path d="${SO.sm(sm)}" fill="${mudM.mid}" filter="url(#${mb})"/><path d="${SO.sm(sm)}" fill="${mudM.mid}" opacity="0.8" transform="translate(${SO.w(1)},${SO.w(1)}) scale(1)"/>`);
    const rc = K.rngOf(211); let cl2 = '';
    for (let k = 0; k < 5; k++) { const t = 0.1 + rc() * 0.8, oi = Math.floor(t * (sel.length - 1)), o = sel[oi], dep = 0.84 + rc() * 0.12, c = MD(o.x / u * dep, o.y / u * dep), rr = SO.w(6 + rc() * 6), pts = Array.from({ length: 9 }, (_, m) => { const a2 = m / 9 * Math.PI * 2; return [c[0] + Math.cos(a2) * rr * (0.65 + rc() * 0.5), c[1] + Math.sin(a2) * rr * 0.8 * (0.65 + rc() * 0.5)]; });
      cl2 += `<path d="${SO.sm(pts)}" fill="${mudM.sh}" opacity="0.7" transform="translate(${SO.w(1.5)},${SO.w(1.5)})"/><path d="${SO.sm(pts)}" fill="${mix(mudM.mid, mudM.lit, 0.35)}"/><path d="M${f1(c[0] - rr * 0.5)} ${f1(c[1] - rr * 0.2)} Q${f1(c[0] - rr * 0.3)} ${f1(c[1] - rr * 0.55)} ${f1(c[0])} ${f1(c[1] - rr * 0.55)}" stroke="#c8b8a0" stroke-width="${SO.w(1.4)}" fill="none" stroke-linecap="round" opacity="0.85"/>`; }
    f.raw(cl2);
  }
  // a thin warm rim light along the face's right contour (the far edge catches the room's light), so the right side
  // keeps its width on the dark panel
  { // one continuous stroke on the longest contiguous run of right-hand outline points, laid ON the contour and clipped
    // to the front face (so only its inner half shows, inside the ink), fading out toward the bottom
    const idx = outl.map(([x, y], i) => (x > wv * 0.35 && y > -hv * 1.1 && y < hv * 0.75) ? i : -1); let best = [], cur = [];
    for (let t = 0; t < outl.length * 2; t++) { const i = t % outl.length; if (idx[i] >= 0) { cur.push(i); if (cur.length > best.length) best = cur.slice(); } else cur = []; if (cur.length >= outl.length) break; }
    const rl = best.map(i => F(outl[i][0], outl[i][1], th / 2)), rb = K.E.bbox(rl), rg2 = `rltr${f.o.seed}`;
    f.defs.push(`<linearGradient id="${rg2}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(rb[1])}" x2="0" y2="${f1(rb[3])}"><stop offset="0" stop-color="#8e6440" stop-opacity="0.7"/><stop offset="0.7" stop-color="#8e6440" stop-opacity="0.5"/><stop offset="1" stop-color="#8e6440" stop-opacity="0"/></linearGradient>`);
    f.raw(`<g ${SO.clipTo(f, frontD)}><path d="${SO.sm(rl, false)}" stroke="url(#${rg2})" stroke-width="${SO.w(13)}" fill="none" stroke-linecap="round"/></g>`);
    f.raw(`<path d="${frontD}" fill="none" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`); }
  // the mud caught on the edge face below the smear
  f.raw(`<path d="${SO.sm([F(0.01 * u, hv * 0.98, th / 2), F(0.03 * u, hv * 0.92, th / 2), F(0.03 * u, hv * 0.92, -th / 2), F(0.01 * u, hv * 1.0, -th / 2)])}" fill="#3e3226" opacity="0.9"/>`);
  // the hole through the lug: its inner wall dark, the back strand of the thong seen through it
  const hole = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return F(lugC[0] + Math.cos(a) * holeR, lugC[1] + Math.sin(a) * holeR, th / 2); });
  f.raw(`<path d="${SO.sm(hole)}" fill="#120a04" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  // the hole's inside wall: a thin bronze sliver on its lower right (the far wall, lit)
  { const wl = Array.from({ length: 9 }, (_, i) => { const a = -0.15 + i / 8 * 1.5; return F(lugC[0] + Math.cos(a) * holeR * 0.82, lugC[1] + Math.sin(a) * holeR * 0.82, th / 2); }), wo = Array.from({ length: 9 }, (_, i) => { const a = -0.15 + i / 8 * 1.5; return F(lugC[0] + Math.cos(a) * holeR, lugC[1] + Math.sin(a) * holeR, th / 2); });
    f.raw(`<path d="${SO.sm([...wo, ...wl.reverse()])}" fill="#a07848"/>`); }
  // the front strand: out of the hole and up to the knot
  strap([F(lugC[0] - holeR * 0.1, lugC[1] - holeR * 0.1, th * 0.6), F(lugC[0] - 0.02 * u, lugC[1] - lugR * 1.0, th * 1.2), F(-0.03 * u, lugC[1] - lugR * 2.0, 0.005 * u), knot], SO.w(12));
  // the knot: an overhand knot (a short twisted lump lying along the thong), and the two cut ends falling together from
  // its far end, side by side, a little apart at their tips
  // the overhand knot: a round lump of thong with one strand wrapping across its front (the turn of the knot, lit on top,
  // tucking into the lump at both ends), and the two cut ends coming out of its far side and falling, each cut square
  // across (a flat lighter end face, angled, never round)
  const kd = [-0.8, 0.6], kn = [-kd[1], kd[0]], kc = [knot[0] + kd[0] * SO.w(6), knot[1] + kd[1] * SO.w(6)];
  // the overhand knot, built as the thong actually lies: the strand comes up into a small loop, runs round it, and the
  // working end passes UNDER the loop's far side and back OVER its near side (one strand visibly crossing the other)
  // before both ends hang down. Ends: tapered, each split once into two fine tips, in the thong's own colour
  // the overhand knot: the loop of thong round the knot's centre; the working strand crosses OVER the loop's front from
  // its upper right to its lower left, then tucks UNDER the loop's lower left (that piece of the loop drawn again over
  // it); the two short ends come out below the loop's left side and hang down and to the left, outside the loop
  const kr = [SO.w(22), SO.w(16)], LP = a2 => [kc[0] + Math.cos(a2) * kr[0], kc[1] + Math.sin(a2) * kr[1]];
  const ring = (a0, a1, n = 18) => Array.from({ length: n }, (_, k) => LP(a0 + (a1 - a0) * k / (n - 1)));
  const taper = (pts, w0) => { const L = [], Rr = []; for (let k = 0; k < pts.length; k++) { const A = pts[Math.max(0, k - 1)], B = pts[Math.min(pts.length - 1, k + 1)], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], w = w0 / 2 * (1 - 0.12 * k / (pts.length - 1)); L.push([pts[k][0] + n[0] * w, pts[k][1] + n[1] * w]); Rr.push([pts[k][0] - n[0] * w, pts[k][1] - n[1] * w]); }
    const e = pts[pts.length - 1], d = [e[0] - pts[pts.length - 2][0], e[1] - pts[pts.length - 2][1]], l = Math.hypot(...d), dn = [d[0] / l, d[1] / l], n = [-dn[1], dn[0]], w = w0 * 0.27;
    // a thick cut end: the strap's outline closed square across, and its cut face (the leather's thickness, lighter, a
    // short parallelogram turned toward us) beyond it
    const hw = w0 / 2 * 0.88, cA = [e[0] + n[0] * hw + dn[0] * SO.w(6), e[1] + n[1] * hw + dn[1] * SO.w(6)], cB = [e[0] - n[0] * hw - dn[0] * SO.w(4), e[1] - n[1] * hw - dn[1] * SO.w(4)], tk = [dn[0] * SO.w(4) + n[0] * SO.w(-2), dn[1] * SO.w(4) + n[1] * SO.w(-2)];
    L[L.length - 1] = cA; Rr[Rr.length - 1] = cB; const shp = [...L, ...Rr.reverse()], mid2 = pts.slice(1, -1);
    return `<path d="${SO.sm(shp)}" fill="${lea.mid}" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(Rr.slice().reverse().slice(1).map(([x, y], k) => [x * 0.75 + pts[Math.min(pts.length - 1, k + 1)][0] * 0.25, y * 0.75 + pts[Math.min(pts.length - 1, k + 1)][1] * 0.25]), false)}" stroke="${lea.sh}" stroke-width="${SO.w(4)}" fill="none"/><path d="${SO.sm(L.slice(0, -1).map(([x, y], k) => [x * 0.8 + pts[k][0] * 0.2, y * 0.8 + pts[k][1] * 0.2]), false)}" stroke="${lea.lit}" stroke-width="${SO.w(2.2)}" fill="none"/><path d="${SO.pd([cA, cB, [cB[0] + tk[0], cB[1] + tk[1]], [cA[0] + tk[0], cA[1] + tk[1]]])}" fill="#9a8070" stroke="${INK}" stroke-width="${SO.w(2.2)}" stroke-linejoin="miter"/>`; };
  // the knot's middle is packed leather (the turns bunched inside the loop), never an open hole
  { const core = Array.from({ length: 14 }, (_, k) => LP(k / 14 * Math.PI * 2)).map(([x, y]) => [kc[0] + (x - kc[0]) * 0.75, kc[1] + (y - kc[1]) * 0.75]); K.organic(f, core, lea, { depth: SO.w(5), ink: 2.4, hatch: 0.3 }); }
  strap(ring(Math.PI * 0.95, Math.PI * 2.75, 26), SO.w(8.5));                                   // the loop
  const cross = [LP(-Math.PI * 0.3), [kc[0] + SO.w(6), kc[1] - SO.w(3)], [kc[0] - SO.w(10), kc[1] + SO.w(10)], LP(Math.PI * 0.82)];
  f.raw(`<path d="${SO.sm(cross, false)}" stroke="#140e0c" stroke-width="${SO.w(24)}" fill="none" opacity="0.45" stroke-linecap="round" transform="translate(${SO.w(3)},${SO.w(3)})"/>`); strap(cross, SO.w(8.5));                                                                 // over the front
  f.raw(`<path d="${SO.sm(ring(Math.PI * 0.66, Math.PI * 1.0, 8), false)}" stroke="#140e0c" stroke-width="${SO.w(22)}" fill="none" opacity="0.4" transform="translate(${SO.w(3)},${SO.w(3)})"/>`); strap(ring(Math.PI * 0.66, Math.PI * 1.0, 8), SO.w(8.5));                              // the loop over it: the tuck
  const e1 = [LP(Math.PI * 0.95), [kc[0] - kr[0] - SO.w(12), kc[1] + SO.w(12)], [kc[0] - kr[0] - SO.w(22), kc[1] + SO.w(30)]];
  const e2 = [LP(Math.PI * 0.62), [kc[0] - SO.w(4), kc[1] + kr[1] + SO.w(10)], [kc[0] - SO.w(2), kc[1] + kr[1] + SO.w(24)]];
  f.raw(taper(e2, SO.w(6.5 * 1.75)) + taper(e1, SO.w(6.5 * 1.75)));
  return { noFx: true };
} });


// ---- BRIMSTONE LAMP (Sulphur Pits: Combust, fire meeting toxin).
// 3D (rule 7): a squat closed iron oil lamp, the period kind: a round flattened body (an ellipsoid 17 cm across, 7 cm
// high) forged in two halves joined at a raised flange round its widest line, a shallow sunk top (discus), a broad
// nozzle (a finger wide, flattened, its end rounded off) running out to the right and toward us and turning up a little,
// the wick coming up through a hole in its top near the end; a heavy ring handle standing up off the back. Pose
// {yaw -14, tilt 15}. The wick smoulders with a small low flame, blue at its root (sulphur burns blue), and a thin curl
// of smoke rises from it, thinning and breaking into two wisps. Yellow sulphur has grown as a crust of crystals round the
// wick hole and hangs in a few crystalline drips (each swelling into a bead) under the nozzle's tip.
// Built as real meshes (body ellipsoid, nozzle loft) and lit per facet: iron, half mirror (reflection) and half matte.
// Anchors: the nozzle from a point on the body's surface; the wick hole on the nozzle's top at its end; the crust round
// that hole; the drips on the nozzle's measured underside at its tip; the flame on the wick; the smoke from the flame.
// Layers: handle (behind) > silhouette ink > body and nozzle facets, depth-sorted > soot, highlight, reflection > flange >
// nozzle again over the flange > discus > crust and crystals > wick, flame > drips > smoke.
def('rl_brimstone_lamp', { size: 0.3, Yc: 0.08, look: 0.15, set: { rot: 0 }, draw({ f, u, q, v }) {
  const r = K.rngOf(29), V = K.V, pose = { yaw: -14, tilt: 15 };
  const IRON = { smooth: true, sky: '#46494c', sky2: '#6c7074', mid: '#2c2e30', hor: '#121314', gnd: '#1e1f20', gnd2: '#262728', spec: '#e6e8e8', specAt: 0.9 };
  const im = SO.mat('#3e3d3b', 'metal', { lit: '#8e8c86', shade: '#121212' });
  // smooth shading (no cel steps on a curved forged body): the reflected room, blended with a smooth light ramp
  const shade = nn => { const l = K.lumOf(nn); return mix(envCol(nn, IRON), l > 0.5 ? mix(im.mid, im.lit, (l - 0.5) * 2) : mix(im.deep, im.mid, l * 2), 0.45); };
  const O = q(-0.03, 0.045), Pp = p => [O[0] + p[0], O[1] + p[1]], W = p => V.rot(p, pose);
  const A = 0.085 * u, B = 0.034 * u, quads = [], hullPts = { body: [], noz: [] };
  // the body: an ellipsoid (local frame: x right, y down, z toward us before the pose), slightly flatter underneath
  const NU = 150, NV = 56, ell = (th, ph) => { const k = ph > 0 ? 0.9 : 1; return [Math.cos(ph) * Math.cos(th) * A, Math.sin(ph) * B * k, Math.cos(ph) * Math.sin(th) * A]; };
  const ellN = (th, ph) => V.norm([Math.cos(ph) * Math.cos(th) / A, Math.sin(ph) / B, Math.cos(ph) * Math.sin(th) / A]);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const t0 = i / NU * Math.PI * 2, t1 = (i + 1) / NU * Math.PI * 2, p0 = -Math.PI / 2 + j / NV * Math.PI, p1 = -Math.PI / 2 + (j + 1) / NV * Math.PI;
    const n = W(ellN((t0 + t1) / 2, (p0 + p1) / 2)); const pts = [ell(t0, p0), ell(t1, p0), ell(t1, p1), ell(t0, p1)].map(W); pts.forEach(p => hullPts.body.push(Pp(p)));
    if (n[2] < -0.05) continue; quads.push({ z: pts.reduce((s, p) => s + p[2], 0) / 4, d: SO.pd(pts.map(Pp)), col: shade(n) }); }
  // the nozzle: a loft from the body's side out to the right-front, an oval section tapering a little, its end turned up
  const az = 0.0, nb0 = ell(az, -0.05), dir = [1, 0, 0], NL = 40, NS = 48, len = 0.08 * u;
  const cen = t => [nb0[0] - 0.02 * u + dir[0] * len * t, nb0[1] - 0.004 * u - 0.012 * u * t * t, 0];
  const lipK = t => t > 0.9 ? 1 + 0.32 * Math.sin(Math.PI * Math.min(1, (t - 0.9) / 0.1) * 0.5) : 1;
  const rad = t => [0.02 * u * (1 - 0.15 * t) * lipK(t), 0.0155 * u * (1 - 0.1 * t) * lipK(t)];   // [horizontal (z), vertical (y)] half-widths; a rolled lip at the mouth
  const nz = (t, a) => { const c = cen(t), [rz, ry] = rad(t); return [c[0], c[1] + Math.sin(a) * ry, c[2] + Math.cos(a) * rz]; };
  const nzN = (t, a) => { const [rz, ry] = rad(t), e = t > 0.9 ? -0.7 : 0.12; return V.norm([e, Math.sin(a) / ry, Math.cos(a) / rz]); };
  for (let i = 0; i < NL; i++) for (let k = 0; k < NS; k++) { const t0 = i / NL, t1 = (i + 1) / NL, a0 = k / NS * Math.PI * 2, a1 = (k + 1) / NS * Math.PI * 2;
    const pts = [nz(t0, a0), nz(t1, a0), nz(t1, a1), nz(t0, a1)].map(W); pts.forEach(p => hullPts.noz.push(Pp(p)));
    const n = W(nzN((t0 + t1) / 2, (a0 + a1) / 2)); if (n[2] < -0.05) continue;
    quads.push({ z: pts.reduce((s, p) => s + p[2], 0) / 4 + 0.5, d: SO.pd(pts.map(Pp)), col: shade(n), noz: true }); }
  // the nozzle's end face: a flat oval, facing right-front
  const endF = Array.from({ length: 28 }, (_, k) => W(nz(1, k / 28 * Math.PI * 2))), endN = W([1, -0.1, 0]);
  // the handle: a ring at the back left, standing up off the body's shoulder (behind the body)
  // the handle: a heavy ring standing up off the back of the body in the lamp's long plane (a closed lamp's ring handle),
  // its far half behind the body; a little thumb-rest flap on its top
  const ringC = [-A * 1.0, -B * 0.55, 0], rR = 0.026 * u, ring3 = k => V.add(ringC, [Math.cos(k) * rR, Math.sin(k) * rR * 1.05, 0]);
  const ringPts = Array.from({ length: 34 }, (_, i) => Pp(W(ring3(Math.PI * 0.35 + i / 33 * Math.PI * 1.55))));
  SO.tube(f, p => p, ringPts, SO.w(15), SO.mat('#3e3d3b', 'metal', { lit: '#8e8c86', shade: '#121212' }));
  const tr = Pp(W(ring3(-Math.PI * 0.62))), tr2 = Pp(W(V.add(ring3(-Math.PI * 0.62), [-0.014 * u, -0.006 * u, 0])));
  SO.tube(f, p => p, [tr, tr2], SO.w(13), SO.mat('#3e3d3b', 'metal', { lit: '#8e8c86', shade: '#121212' }));
  // silhouette ink (thick, under the facets), then the facets far to near
  const hb = convexHull(hullPts.body), hn = convexHull(hullPts.noz);
  f.raw(`<path d="${SO.pd(hb)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/><path d="${SO.pd(hn)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`);
  let g = ''; quads.sort((a, b) => a.z - b.z).forEach(qd => { g += `<path d="${qd.d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>`; });
  f.raw(g);
  // the join where the nozzle meets the body (the front half of the nozzle's root section), inked
  f.raw(`<path d="${SO.sm(Array.from({ length: 17 }, (_, k) => Pp(W(nz(0.17, -Math.PI / 2 + k / 16 * Math.PI)))), false)}" stroke="${INK}" stroke-width="${SO.w(3.2)}" fill="none" opacity="0.85"/>`);
  // hammer-forged texture: a few soft dark pits and lighter flecks on the body (tarnish in the low places)
  // soot from the flame darkening the nozzle's top and the body's right shoulder (soft, clipped to the lamp)
  const lampD = SO.pd(hb) + ' ' + SO.pd(hn);
  // soot following the form: the smoke has blackened the nozzle's top and the body's shoulder nearest it, a soft
  // gradient that darkens toward the mouth (clipped to the lamp)
  { const m0 = Pp(W(nz(0.2, -Math.PI / 2))), m1 = Pp(W(nz(1, -Math.PI / 2))), sg = `rlso${f.o.seed}`;
    f.defs.push(`<linearGradient id="${sg}" gradientUnits="userSpaceOnUse" x1="${f1(m0[0])}" y1="${f1(m0[1])}" x2="${f1(m1[0])}" y2="${f1(m1[1])}"><stop offset="0" stop-color="#0a0908" stop-opacity="0"/><stop offset="1" stop-color="#0a0908" stop-opacity="0.6"/></linearGradient>`);
    f.raw(`<g ${SO.clipTo(f, lampD)}><rect x="${f1(m0[0])}" y="${f1(m1[1] - SO.w(80))}" width="${f1(m1[0] - m0[0] + SO.w(40))}" height="${SO.w(160)}" fill="url(#${sg})"/></g>`); }
  // one hard highlight on the body's upper-left shoulder and a dark reflection band under it (polished iron)
  { const hl = Array.from({ length: 16 }, (_, i) => Pp(W(ell(Math.PI * (0.78 + 0.32 * i / 15), -0.55)))), dk = Array.from({ length: 16 }, (_, i) => Pp(W(ell(Math.PI * (0.72 + 0.42 * i / 15), -0.12))));
    f.raw(`<g ${SO.clipTo(f, SO.pd(hb))}><path d="${SO.sm(dk, false)}" stroke="#141516" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${SO.sm(hl, false)}" stroke="#eef0ee" stroke-width="${SO.w(3.6)}" fill="none" stroke-linecap="round"/></g>`); }
  // cast iron: a rough matte patch on the lit shoulder (fine stipple, no sheen) and scattered pits, each a small ragged
  // dark nick with a lit lower lip, placed on the body's surface
  { const sd = `rlst${f.o.seed}`; f.defs.push(`<filter id="${sd}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f1(0.5 / SO.w(1) * 10) / 10}" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 -2.2 1.2"/></filter>`);
    const rp = Array.from({ length: 10 }, (_, k) => Pp(W(ell(Math.PI * (0.62 + 0.3 * Math.cos(k / 10 * Math.PI * 2)), -0.25 + 0.22 * Math.sin(k / 10 * Math.PI * 2)))));
    const rb2 = K.E.bbox(rp); f.raw(`<g ${SO.clipTo(f, SO.sm(rp))}><rect x="${f1(rb2[0])}" y="${f1(rb2[1])}" width="${f1(rb2[2] - rb2[0])}" height="${f1(rb2[3] - rb2[1])}" filter="url(#${sd})" opacity="0.55"/></g>`);
    // pits: irregular shallow pocks (elongated, ragged, each a different size), their upper-left wall in shadow and the
    // lower-right wall catching the light (a thin lit lip inside on the lower right)
    let pits = ''; for (const [th, ph, sz, rot] of [[1.9, -0.4, 7, 0.4], [2.3, -0.15, 4.5, -0.6], [1.55, -0.2, 5.5, 1.2], [2.1, 0.25, 4, 0.1], [1.25, -0.45, 3.5, -0.9], [2.6, -0.5, 5, 0.7], [0.95, -0.1, 4, 0.3]]) {
      const c = Pp(W(ell(th, ph))), pts = Array.from({ length: 9 }, (_, k) => { const a2 = k / 9 * Math.PI * 2, rr = 0.55 + r() * 0.6, x = Math.cos(a2) * SO.w(sz) * rr * 1.5, y = Math.sin(a2) * SO.w(sz) * rr * 0.6; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) * 0.5 + y * Math.cos(rot)]; });
      const d = SO.pd(pts); pits += `<g ${SO.clipTo(f, d)}><path d="${d}" fill="#0a0a0a"/><path d="${SO.pd(pts.map(([x, y]) => [x + SO.w(1.6), y + SO.w(1.4)]))}" fill="#2a2b2c"/><path d="${SO.pd(pts.map(([x, y]) => [x - SO.w(1.2), y - SO.w(1.2)]))}" fill="none" stroke="#9a9c9a" stroke-width="${SO.w(1.6)}"/></g>`; }
    f.raw(`<g ${SO.clipTo(f, SO.pd(hb))}>${pits}</g>`); }
  // the flange where the two forged halves were joined: a raised rim round the body's widest line, front half only,
  // its upper edge lit, its underside in shade; it passes behind the nozzle's root
  const fl = (dy, k) => Array.from({ length: 121 }, (_, i) => { const th = -0.15 + (Math.PI + 0.3) * i / 120; return Pp(W([Math.cos(th) * A * k, dy, Math.sin(th) * A * k])); });
  f.raw(`<path d="${SO.sm([...fl(-0.002 * u, 1.035), ...fl(0.004 * u, 1.035).reverse()])}" fill="#2a2b2c" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(fl(-0.002 * u, 1.03).slice(42, 114), false)}" stroke="#9a9c9c" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/>`);
  // the nozzle's root passes in front of the flange: its own facets again over it, its contour and the join re-inked
  let gn = ''; quads.filter(qd => qd.noz).forEach(qd => { gn += `<path d="${qd.d}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`; });
  const mk = `rlnm${f.o.seed}`; f.defs.push(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><path d="${SO.pd(hb)}" fill="#000"/></mask>`);
  f.raw(gn + `<path d="${SO.pd(hn)}" fill="none" stroke="${INK}" stroke-width="${SO.w(5)}" stroke-linejoin="round" mask="url(#${mk})"/>`);
  f.raw(`<path d="${SO.sm(Array.from({ length: 17 }, (_, k) => Pp(W(nz(0.17, -Math.PI / 2 + k / 16 * Math.PI)))), false)}" stroke="${INK}" stroke-width="${SO.w(3.2)}" fill="none" opacity="0.85"/>`);
  // the sunk top (discus): a shallow dish in the body's top seen nearly edge-on, mid grey (never a dark lens), its far
  // inner wall in shade, its near lip a spec; no filling hole drawn (a dark spot in it would read as an eye)
  const topC = W([0, -B * 0.97, 0]), dsc = (rr, dy) => Array.from({ length: 36 }, (_, k) => { const a = k / 36 * Math.PI * 2; return Pp(V.add(topC, W([Math.cos(a) * rr, dy, Math.sin(a) * rr]))); });
  // the filling hole: an irregular oblong opening (a forged hole, not a ring), dark inside, oil lying in it with one
  // glint streak set off-centre; its near lip catches a thin highlight
  const ho = Array.from({ length: 14 }, (_, k) => { const a2 = k / 14 * Math.PI * 2, rr = 0.024 * u * (1 + 0.12 * Math.sin(k * 2.1) + (k === 3 ? 0.2 : 0)); return Pp(V.add(topC, W([Math.cos(a2) * rr * 1.25, 0, Math.sin(a2) * rr * 0.8]))); });
  f.raw(`<path d="${SO.pd(ho)}" fill="#121110" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(ho.slice(1, 6), false)}" stroke="#a8aaa8" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round"/>`);
  { const g0 = Pp(V.add(topC, W([0.004 * u, 0, 0.006 * u]))); f.raw(`<path d="M${f1(g0[0] - SO.w(10))} ${f1(g0[1] + SO.w(1))} Q${f1(g0[0])} ${f1(g0[1] - SO.w(2))} ${f1(g0[0] + SO.w(9))} ${f1(g0[1] + SO.w(1.5))}" stroke="#6a6450" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/><path d="M${f1(g0[0] - SO.w(4))} ${f1(g0[1])} L${f1(g0[0] + SO.w(3))} ${f1(g0[1] - SO.w(0.6))}" stroke="#e8e4cc" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`); }

  // the nozzle's round form: a broad lit band along its upper near side and a hard spec in it, a reflected line low
  const along = (a, t0, t1) => Array.from({ length: 14 }, (_, i) => Pp(W(nz(t0 + (t1 - t0) * i / 13, a))));
  f.raw(`<path d="${SO.sm(along(-0.95, 0.24, 0.9), false)}" stroke="#6a6c6e" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.sm(along(-0.95, 0.3, 0.86), false)}" stroke="#d4d6d4" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(along(0.95, 0.3, 0.9), false)}" stroke="#4a4c4e" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  // the mouth: the nozzle's open end, its rolled lip lit along the top, the dark inside mostly filled by the wick (a
  // twist of charred cotton lying out of the mouth and turning up at its tip)
  const mouth = Array.from({ length: 32 }, (_, k) => Pp(W(nz(1, k / 32 * Math.PI * 2)))), mouthIn = Array.from({ length: 32 }, (_, k) => { const p = nz(1, k / 32 * Math.PI * 2), c = cen(1); return Pp(W([p[0] + 0.001 * u, c[1] + (p[1] - c[1]) * 0.72, c[2] + (p[2] - c[2]) * 0.72])); });
  f.raw(`<path d="${SO.sm(mouth)}" fill="${shade(W([0.6, -0.5, 0.6]))}" stroke="${INK}" stroke-width="${SO.w(3.6)}"/><path d="${SO.sm(mouthIn)}" fill="#141210" stroke="${INK}" stroke-width="${SO.w(2)}"/>`);
  f.raw(`<path d="${SO.sm(mouth.slice(18, 30), false)}" stroke="#d8dad8" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/>`);
  const mc = Pp(W(cen(1))), wk = [[mc[0] - SO.w(2), mc[1] + SO.w(1)], [mc[0] + SO.w(5), mc[1] - SO.w(8)], [mc[0] + SO.w(9), mc[1] - SO.w(18)], [mc[0] + SO.w(10), mc[1] - SO.w(30)]];
  // the wick is drawn after the sulphur crust (it lies out over the lip, in front of it): see drawWick below
  const drawWick = () => {
  f.raw(`<path d="${SO.sm(wk, false)}" stroke="${INK}" stroke-width="${SO.w(13)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(wk, false)}" stroke="#5e4c38" stroke-width="${SO.w(9)}" fill="none" stroke-linecap="round"/>`);
  // the twist: short slanted strand marks along the wick (a lay, like rope)
  { let tw = ''; for (let k = 1; k < 10; k++) { const tt = k / 10, seg = Math.min(2, Math.floor(tt * 3)), lt = tt * 3 - seg, A = wk[seg], B = wk[seg + 1], p0 = [A[0] + (B[0] - A[0]) * lt, A[1] + (B[1] - A[1]) * lt], d0 = [B[0] - A[0], B[1] - A[1]], l0 = Math.hypot(...d0), nn = [-d0[1] / l0, d0[0] / l0];
      tw += `M${f1(p0[0] - nn[0] * SO.w(3.2) - d0[0] / l0 * SO.w(1.6))} ${f1(p0[1] - nn[1] * SO.w(3.2) - d0[1] / l0 * SO.w(1.6))} L${f1(p0[0] + nn[0] * SO.w(3.2) + d0[0] / l0 * SO.w(1.6))} ${f1(p0[1] + nn[1] * SO.w(3.2) + d0[1] / l0 * SO.w(1.6))} `; }
    f.raw(`<path d="${tw}" stroke="#1a120a" stroke-width="${SO.w(1.4)}" fill="none"/>`); }
  f.raw(`<path d="${SO.sm(wk.map(([x, y]) => [x - SO.w(1.5), y - SO.w(1.5)]), false)}" stroke="#7a6448" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/><path d="M${f1(wk[3][0] - SO.w(3))} ${f1(wk[3][1] + SO.w(4))} l${SO.w(6)} ${SO.w(-2)}" stroke="#141010" stroke-width="${SO.w(4)}" stroke-linecap="round"/>`);
  };
  // the sulphur crust: a powdery pale lemon-green crust in lumps round the lip (thicker on top, where the fumes settle),
  // each lump a low mound; small blocky crystal grains among them, matte, lit on their upper left faces
  const sul = SO.mat('#a89a20', 'matte', { lit: '#d4c440', shade: '#5a5a14' });
  const lump = (c, rx, ry, seed) => { const pts = Array.from({ length: 12 }, (_, k) => { const a = k / 12 * Math.PI * 2; return [c[0] + Math.cos(a) * rx * (0.8 + 0.3 * Math.sin(a * 3 + seed)), c[1] + Math.sin(a) * ry * (0.8 + 0.3 * Math.cos(a * 2 + seed))]; }); K.organic(f, pts, sul, { depth: SO.w(4), ink: 2.6, hatch: 0.2 }); };
  const onLip = (a, k = 1) => Pp(W(nz(0.985, a)));
  const onTop = (t, a) => Pp(W(nz(t, a)));
  // the crust: on the nozzle's top from just behind the lip to over it, and down its near side a little
  [[0.74, -1.6, 13, 7], [0.84, -1.45, 17, 8], [0.93, -1.65, 17, 9], [0.99, -1.3, 15, 8], [0.9, -1.0, 12, 7], [0.995, -2.1, 12, 7]].forEach(([t, a, rx, ry], i) => lump(onTop(t, a), SO.w(rx), SO.w(ry), i * 1.7));
  // faceted crystals: short prisms with chisel tips standing out of the crust at varied angles, each with a lit face, a
  // greenish-ochre shade face, a dark ink edge and a hard white catch-light on the lit edge of its tip
  const shadeC = '#7a7420', litC = '#eee25a', midC = '#c8b22a';
  const xtal = (c, ang, L, w) => { const ax2 = [Math.cos(ang), Math.sin(ang)], nx = [-ax2[1], ax2[0]], b0 = [c[0] - nx[0] * w, c[1] - nx[1] * w], b1 = [c[0] + nx[0] * w, c[1] + nx[1] * w], m0 = [c[0] + ax2[0] * L * 0.15, c[1] + ax2[1] * L * 0.15];
    const t0 = [b0[0] + ax2[0] * L * 0.78, b0[1] + ax2[1] * L * 0.78], t1 = [b1[0] + ax2[0] * L * 0.7, b1[1] + ax2[1] * L * 0.7], tm = [c[0] + ax2[0] * L * 0.86 + nx[0] * w * 0.1, c[1] + ax2[1] * L * 0.86 + nx[1] * w * 0.1], tp = [c[0] + ax2[0] * L, c[1] + ax2[1] * L];
    const litLeft = nx[0] * -0.6 + nx[1] * -0.8 < 0;
    const fA = [b0, t0, tp, tm, m0], fB = [m0, tm, tp, t1, b1];
    return `<path d="${SO.pd([b0, t0, tp, t1, b1])}" fill="${midC}" stroke="${INK}" stroke-width="${SO.w(1.8)}" stroke-linejoin="miter"/><path d="${SO.pd(litLeft ? fA : fB)}" fill="${litC}"/><path d="${SO.pd(litLeft ? fB : fA)}" fill="${shadeC}"/><path d="M${f1(tm[0])} ${f1(tm[1])} L${f1(m0[0])} ${f1(m0[1])}" stroke="${INK}" stroke-width="${SO.w(1)}" opacity="0.6"/><path d="M${f1((litLeft ? t0 : t1)[0])} ${f1((litLeft ? t0 : t1)[1])} L${f1(tp[0])} ${f1(tp[1])}" stroke="#ffffff" stroke-width="${SO.w(1.6)}" stroke-linecap="round"/>`; };
  let xs = ''; for (const [t, a, ang, L, w] of [[0.8, -1.6, -2.0, 15, 4.5], [0.86, -1.4, -1.55, 22, 5.5], [0.92, -1.7, -2.4, 17, 4.5], [0.97, -1.35, -1.2, 19, 5], [0.9, -1.1, -0.85, 13, 4], [0.995, -1.9, -2.7, 12, 3.5], [0.76, -1.45, -1.35, 11, 3.5], [0.95, -1.55, -1.75, 14, 4]]) xs += xtal(onTop(t, a), ang, SO.w(L * 1.6), SO.w(w * 1.5));
  f.raw(xs);
  drawWick();
  // the flame: a small low tongue on the wick's tip, leaning with the draught; inked, in cel bands from ember orange at
  // its edge to a pale yellow core low down (no reds)
  const fb = [wk[3][0] + SO.w(1), wk[3][1] - SO.w(9)], FH = SO.w(66), FW = SO.w(30), lean = SO.w(10);
  const tongue = (k, kh) => { const w = FW * k, h = FH * kh; return [[fb[0] - w * 0.45, fb[1]], [fb[0] - w * 0.58, fb[1] - h * 0.28], [fb[0] - w * 0.42 + lean * 0.2, fb[1] - h * 0.55], [fb[0] - w * 0.3 + lean * 0.1, fb[1] - h * 0.72], [fb[0] - w * 0.08 + lean * 0.4, fb[1] - h * 0.62], [fb[0] + lean * 0.9, fb[1] - h], [fb[0] + w * 0.32 + lean * 0.4, fb[1] - h * 0.52], [fb[0] + w * 0.5, fb[1] - h * 0.22], [fb[0] + w * 0.36, fb[1] + h * 0.04], [fb[0], fb[1] + h * 0.08]]; };
  const fid = `rlfl${f.o.seed}`; f.defs.push(`<filter id="${fid}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${SO.w(9)}"/></filter>`);
  f.raw(`<ellipse cx="${f1(fb[0] + lean * 0.4)}" cy="${f1(fb[1] - FH * 0.45)}" rx="${f1(FW * 1.1)}" ry="${f1(FH * 0.7)}" fill="#e09040" opacity="0.32" filter="url(#${fid})"/>`);
  // the wick's charred tip, glowing where the flame sits on it (orange, a hot core), just below the flame's base
  f.raw(`<path d="M${f1(wk[3][0] - SO.w(4))} ${f1(wk[3][1] + SO.w(3))} L${f1(wk[3][0])} ${f1(wk[3][1] - SO.w(4))} L${f1(wk[3][0] + SO.w(4))} ${f1(wk[3][1] + SO.w(3))}" stroke="#1a100a" stroke-width="${SO.w(6)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f1(wk[3][0])}" cy="${f1(wk[3][1] - SO.w(3))}" r="${SO.w(4.5)}" fill="#b2561a"/><circle cx="${f1(wk[3][0])}" cy="${f1(wk[3][1] - SO.w(4))}" r="${SO.w(2)}" fill="#ffd27a"/>`);
  f.raw(`<path d="${SO.sm(tongue(1, 1))}" fill="#b2561a" stroke="#3a1a08" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/><path d="${SO.sm(tongue(0.74, 0.8))}" fill="#e8902e"/><path d="${SO.sm(tongue(0.5, 0.56))}" fill="#f6cc64"/><path d="${SO.sm(tongue(0.3, 0.32))}" fill="#fff2c4"/>`);
  // the drips: matte sulphur drips hanging straight down from the nozzle's measured underside near its mouth, each
  // necking in and ending in a lumpy bead (powdery, no gloss)
  const dripAt = t => Pp(W(nz(t, Math.PI / 2)));
  // the drips: short crusty runs of sulphur under the nozzle's mouth: each wide where it leaves the crust, stubby, a
  // rounded knobbly end, matte, a few lighter grains on its lit side; no gloss, no teardrop bead, no point
  // hardened encrustations under the mouth: each a short stack of two or three knobbly lumps of sulphur, getting smaller
  // downward, faceted grains on them catching the light (no smooth liquid run)
  for (const [t, n2, s0] of [[0.95, 3, 12], [0.8, 2, 10]]) { const b = dripAt(t); let y = b[1] - SO.w(2), sz = SO.w(s0);
    for (let k = 0; k < n2; k++) { const c = [b[0] + (r() - 0.5) * SO.w(3), y + sz * 0.55], pts = Array.from({ length: 9 }, (_, m) => { const a2 = m / 9 * Math.PI * 2; return [c[0] + Math.cos(a2) * sz * (0.75 + r() * 0.4), c[1] + Math.sin(a2) * sz * 0.8 * (0.75 + r() * 0.4)]; });
      K.organic(f, pts, sul, { depth: SO.w(3), ink: 2, hatch: 0.25 });
      f.raw(`<path d="M${f1(c[0] - sz * 0.5)} ${f1(c[1] - sz * 0.2)} L${f1(c[0] - sz * 0.15)} ${f1(c[1] - sz * 0.55)} L${f1(c[0] + sz * 0.1)} ${f1(c[1] - sz * 0.3)}" stroke="#fff6b0" stroke-width="${SO.w(1.6)}" fill="none" stroke-linejoin="miter"/>`);
      y = c[1] + sz * 0.45; sz *= 0.7; } }
  // the smoke: a thin curl off the flame's tip that widens, drifts, thins and breaks into two wisps that fade
  const sid = `rlsm${f.o.seed}`; f.defs.push(`<filter id="${sid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(2.2)}"/></filter>`);
  const s0 = [fb[0] + lean, fb[1] - FH - SO.w(2)];
  const wisp = (pts, w0, w1, op) => { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], w = w0 + (w1 - w0) * i / (pts.length - 1); L.push([pts[i][0] + n[0] * w, pts[i][1] + n[1] * w]); R.push([pts[i][0] - n[0] * w, pts[i][1] - n[1] * w]); }
    return `<path d="${SO.sm([...L, ...R.reverse()])}" fill="#a8a490" opacity="${op}" filter="url(#${sid})"/><path d="${SO.sm(pts, false)}" stroke="#d8d4c0" stroke-width="${SO.w(1.6)}" fill="none" opacity="${op * 0.8}" filter="url(#${sid})"/>`; };
  const off = (dx, dy) => [s0[0] + SO.w(dx), s0[1] + SO.w(dy)];
  f.raw(wisp([off(0, 10), off(-6, -14), off(4, -40), off(-4, -66), off(10, -88)], SO.w(2), SO.w(7), 0.6));
  f.raw(wisp([off(10, -88), off(22, -104), off(30, -126), off(24, -146)], SO.w(6), SO.w(10), 0.35));
  f.raw(wisp([off(8, -92), off(-6, -110), off(-4, -132)], SO.w(4), SO.w(8), 0.28));
  return { noFx: true };
} });


// ---- BLACK WICK (Black Pyre: a Hollow foe's Burn). Look change: set on an iron pricket (tall and spiked).
// 3D (rule 7): an iron pricket candlestick standing on three splayed legs that end in spurred feet (one leg runs away
// behind the stem, two come toward us, left and right: the stand is turned so no leg points straight at us); a turned
// stem with a knop; a shallow drip pan; the pricket spike (hidden) impales a thick black wax candle. The candle has burned
// down unevenly: a melted crater at its top, the wick standing black in it, black wax run down its front in three drips
// and pooled in the pan round its foot, the pool spilling over the pan's front lip in two runs. The flame is dark: a
// tall flame-shaped hollow of smoke-violet, nearly black, outlined by a thin cold pale rim, a small pale core at the wick,
// a little dark heat rising off its tip. Seen a little from above (t 0.24), the whole picture turned 4 degrees (set.rot). Anchors: every part on the stand's axis; legs from the stem's foot ring to the
// ground circle; the pan on the stem's top; the candle's foot in the pan; drips from the crater's rim down the candle's
// measured front (c.at); the pool round the candle's foot; the overflow from the pan's measured front lip; the flame on
// the wick. The flame throws no warm light, only a broad cold violet bloom; a cool lilac rim light runs down both sides
// of the candle so the black wax holds its shape on the dark panel. The flame is an uneven leaning tongue with a pale
// darker outer edge closed down to the wick and a dim lilac inner core that rises from the base into the tip (it
// touches the base, so it never reads as a light centre in a ring).
// Layers: far leg > stem > near legs > pan > candle > drips > rim lights > pool and overflow > crater rim >
// wick > cold bloom > heat wisp > flame.
def('rl_black_wick', { size: 0.36, Yc: 0.16, look: 0.15, set: { rot: 4 }, draw({ f, u, q, v }) {
  const r = K.rngOf(31), iron = SO.mat('#56585c', 'metal', { lit: '#b8bab6', shade: '#18181a' }), wax = SO.mat('#1e1c22', 'wax', { lit: '#4a4652', shade: '#08080a' }), t = 0.24;
  const qq = q;
  // legs: from the stem's foot (y 0.06) out and down to the ground circle (radius 0.085), a spur at each foot
  const legEnd = (a, k) => [Math.cos(a) * 0.135 * k, 0.0 + 0.004 * (1 - k)], legY = (a) => -Math.sin(a) * 0.085 * t;   // screen drop of a point in front
  const leg = a => { const P3 = (k, y) => { const x = Math.cos(a) * 0.135 * k; return qq(x, y + Math.sin(a) * 0.135 * k * -t); };
    return [P3(0.08, 0.062), P3(0.35, 0.05), P3(0.68, 0.026), P3(0.92, 0.008), P3(1.0, 0.0)]; };
  const spur = a => { const p = leg(a)[4], d = [Math.cos(a), Math.sin(a) * t]; return [p, [p[0] + d[0] * SO.w(26), p[1] + d[1] * SO.w(26) + SO.w(10)]]; };
  const legs = [-0.45, 3.59, Math.PI / 2 + 0.12];   // radians: the back right, the back left, the front leg (toward the camera)
  // each leg one plain tapered iron rod (thick at the stem, thinning to the foot, the foot turned out flat), drawn as a
  // single outline: ink, shade, mid toward the light, a lit line; no joints or caps along it
  const drawLeg = (a, w0) => { const pts = [...leg(a), spur(a)[1]], W0 = SO.w(w0 * 2.6), Lft = [], Rgt = [];
    for (let i = 0; i < pts.length; i++) { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], w = W0 * (1 - 0.55 * i / (pts.length - 1)) / 2; Lft.push([pts[i][0] + n[0] * w, pts[i][1] + n[1] * w]); Rgt.push([pts[i][0] - n[0] * w, pts[i][1] - n[1] * w]); }
    const d = SO.sm([...Lft, ...Rgt.reverse()]), up = Lft[0][1] + Lft[Lft.length - 1][1] < Rgt[0][1] + Rgt[Rgt.length - 1][1] ? Lft : Rgt.slice().reverse();
    f.raw(`<path d="${d}" fill="${iron.sh}" stroke="${INK}" stroke-width="${SO.w(3.6)}" stroke-linejoin="round"/><g ${SO.clipTo(f, d)}><path d="${SO.sm(pts, false)}" stroke="${iron.mid}" stroke-width="${f1(W0 * 0.55)}" fill="none" transform="translate(${f1(-W0 * 0.12)},${f1(-W0 * 0.14)})"/><path d="${SO.sm(pts, false)}" stroke="${iron.lit}" stroke-width="${f1(W0 * 0.2)}" fill="none" stroke-linecap="round" transform="translate(${f1(-W0 * 0.2)},${f1(-W0 * 0.22)})"/></g>`); };
  drawLeg(legs[0], 11); drawLeg(legs[1], 11);
  // the stem: a foot ring, a shaft, a knop, a collar under the pan
  turned(f, qq, u, [[0.016, 0.075], [0.024, 0.068], [0.026, 0.06], [0.018, 0.054]], iron, { t });
  turned(f, qq, u, [[0.01, 0.16], [0.011, 0.13], [0.012, 0.08], [0.015, 0.074]], iron, { t });
  turned(f, qq, u, [[0.011, 0.132], [0.021, 0.126], [0.025, 0.118], [0.021, 0.11], [0.011, 0.104]], iron, { t });
  drawLeg(legs[2], 12);
  // the drip pan: a shallow dish on the stem, its top open (black wax pooled in it), a rolled lip
  const panM = SO.mat('#76787c', 'metal', { lit: '#d2d4d0', shade: '#26272a' });
  const pan = turned(f, qq, u, [[0.094, 0.174], [0.092, 0.168], [0.062, 0.163], [0.012, 0.16]], panM, { t, top: 'open', lip: SO.w(6), inside: '#4a4c50', fill: { d: SO.w(3), k: 0.96, col: '#626468', hi: '#b8bab8' } });
  // the pan's rolled rim catches the light: a bright line along its near lip
  f.raw(`<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => { const a = -Math.PI * 0.05 - i / 20 * Math.PI * 0.9; return qq(Math.cos(a) * 0.093, 0.174 + Math.sin(a) * 0.093 * t); }), false)}" stroke="#f4f4ee" stroke-width="${SO.w(4.2)}" fill="none" stroke-linecap="round"/>`);
  // the candle: a tall black wax body, its top burned down unevenly
  const cr = 0.035, y0 = 0.168, y1 = 0.325;
  const c = turned(f, qq, u, [[cr * 0.94, y1], [cr, y1 - 0.008], [cr * 1.02, y0 + 0.03], [cr * 1.05, y0]], wax, { t, top: 'open', lip: SO.w(4), inside: '#0c0a10', fill: { d: SO.w(3), k: 0.8, col: '#141216', hi: '#9a92b0' } });
  // the drips: black wax run down the candle's front from the crater rim, each a tapering run ending in a bead
  // three drips, each different: a short fat one, a long thin one, a middling one; each runs down the candle's measured
  // front, narrows, and ends in a rounded bead (a swelling wider than the run above it); one short sheen on each
  // the candle's surface is uneven: a few soft runs and sags (slightly lighter streaks, blurred) where wax re-set
  { const ub = `rlbu${f.o.seed}`; f.defs.push(`<filter id="${ub}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${SO.w(2.5)}"/></filter>`);
    let us = ''; for (const [x, ya, yb] of [[-0.25, y1 - 0.03, y0 + 0.07], [0.3, y1 - 0.06, y0 + 0.03], [-0.6, y1 - 0.08, y0 + 0.05]]) us += `<path d="M${c.at(x, ya).join(' ')} Q${c.at(x + 0.08, (ya + yb) / 2).join(' ')} ${c.at(x - 0.03, yb).join(' ')}" stroke="#4a4458" stroke-width="${SO.w(6)}" fill="none" opacity="0.7" filter="url(#${ub})"/>`;
    f.raw(us); }
  // the drips stand proud of the candle, so they catch more light than the column behind them
  const dripWax = SO.mat('#34303e', 'wax', { lit: '#7e7496', shade: '#0c0a10' });
  for (const [x, len, w, bw] of [[-0.48, 0.05, 17, 1.25], [0.08, 0.125, 9, 1.6], [0.5, 0.075, 13, 1.35]]) { const top = c.at(x, y1 - 0.004), bot = c.at(x + 0.05, y1 - 0.004 - len), mid = c.at(x - 0.03, y1 - 0.004 - len * 0.55);
    const bwp = SO.w(w * 0.5 * bw), beadC = [bot[0], bot[1] - bwp * 0.4];
    const bead = Array.from({ length: 9 }, (_, k) => { const a2 = Math.PI * (1.1 - k / 8 * 1.2); return [beadC[0] + Math.cos(a2) * bwp, beadC[1] - Math.sin(a2) * bwp * 0.95]; });
    const pts = [[top[0] - SO.w(w * 0.6), top[1]], [mid[0] - SO.w(w * 0.36), mid[1]], [bot[0] - SO.w(w * 0.3), bot[1] - bwp * 1.4], ...bead, [bot[0] + SO.w(w * 0.3), bot[1] - bwp * 1.4], [mid[0] + SO.w(w * 0.36), mid[1]], [top[0] + SO.w(w * 0.6), top[1]]];
    K.organic(f, pts, dripWax, { depth: SO.w(5), ink: 3, hatch: 0.1 });
    // its lit edge (lilac, down the side toward the key) and a hard highlight on the bead
    f.raw(`<path d="M${f1(top[0] - SO.w(w * 0.45))} ${f1(top[1] + SO.w(3))} Q${f1(mid[0] - SO.w(w * 0.28))} ${f1(mid[1])} ${f1(bot[0] - SO.w(w * 0.22))} ${f1(bot[1] - bwp * 1.4)}" stroke="#a698cc" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/><path d="M${f1(beadC[0] - bwp * 0.5)} ${f1(beadC[1] - bwp * 0.1)} Q${f1(beadC[0] - bwp * 0.35)} ${f1(beadC[1] - bwp * 0.6)} ${f1(beadC[0] + bwp * 0.05)} ${f1(beadC[1] - bwp * 0.65)}" stroke="#e4dcf6" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/><circle cx="${f1(beadC[0] - bwp * 0.3)}" cy="${f1(beadC[1] - bwp * 0.35)}" r="${SO.w(1.8)}" fill="#ffffff"/>`); }
  // cool lilac rim light down both sides of the candle (the cold flame's light and the room's), so the black wax keeps
  // its shape on a dark ground
  f.raw(`<path d="${SO.pd([c.at(-0.86, y1 - 0.006), c.at(-0.88, y0 + 0.012)], false)}" stroke="#ece6ff" stroke-width="${SO.w(12)}" stroke-linecap="round"/><path d="${SO.pd([c.at(0.86, y1 - 0.006), c.at(0.88, y0 + 0.012)], false)}" stroke="#7e709e" stroke-width="${SO.w(5)}" stroke-linecap="round"/>`);
  // the pool round the candle's foot: a glossy black mound, its front spilling over the pan's lip in two runs
  const foot = c.ring(y0 + 0.004, 0.004 * u * 0), pl = []; for (let i = 0; i < 24; i++) { const a = Math.PI + i / 23 * Math.PI; pl.push(qq(Math.cos(a) * 0.036 * -1, y0 + 0.006 + Math.sin(a) * -0.036 * t)); }
  // the pool: glossy black wax lying in the pan round the candle's foot, its front edge irregular and reaching the pan's
  // rim where it spills over (at 1.25 rad, front right: the main overflow); a lilac sheen along its edge where it meets the pan, a
  // highlight where it meets the candle's base
  const poolR = a => { const d = Math.atan2(Math.sin(a - 1.25), Math.cos(a - 1.25)); return 0.07 + 0.022 * Math.exp(-d * d / 0.08) + 0.004 * Math.sin(a * 5); };
  const pool = [...c.ring(y0 + 0.012).map(p => [p[0], p[1] - SO.w(2)]).reverse(), ...Array.from({ length: 31 }, (_, i) => { const a = i / 30 * Math.PI; return qq(Math.cos(a) * poolR(a), y0 + 0.004 - Math.sin(a) * poolR(a) * t); })];
  f.raw(`<path d="${SO.sm(pool)}" fill="#0e0d10" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/>`);
  f.raw(`<path d="${SO.sm(Array.from({ length: 24 }, (_, i) => { const a = 0.15 + i / 23 * 2.85; return qq(Math.cos(a) * (poolR(a) - 0.003), y0 + 0.004 - Math.sin(a) * (poolR(a) - 0.003) * t); }), false)}" stroke="#c8bce8" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/>`);
  f.raw(`<path d="${SO.sm(c.ring(y0 + 0.012).slice(4, 17).map(p => [p[0], p[1] + SO.w(3)]), false)}" stroke="#9a8ec0" stroke-width="${SO.w(2.2)}" fill="none" opacity="0.9"/>`);
  const lip = a => qq(Math.cos(a) * 0.093, 0.174 - Math.sin(a) * 0.093 * t);
  for (const [a, len, w] of [[1.25, 0.05, 13]]) { const p = lip(a), b = [p[0] + SO.w(2), p[1] + len * u];
    const pts = [[p[0] - SO.w(w), p[1] - SO.w(4)], [p[0] - SO.w(w * 0.5), p[1] + len * u * 0.45], [b[0] - SO.w(w * 0.6), b[1] - SO.w(3)], [b[0], b[1] + SO.w(w * 0.6)], [b[0] + SO.w(w * 0.6), b[1] - SO.w(3)], [p[0] + SO.w(w * 0.5), p[1] + len * u * 0.4], [p[0] + SO.w(w), p[1] - SO.w(4)]];
    K.organic(f, pts, wax, { depth: SO.w(3), ink: 3, hatch: 0.2 }); f.raw(`<path d="M${f1(p[0] - SO.w(w * 0.3))} ${f1(p[1])} L${f1(b[0] - SO.w(w * 0.2))} ${f1(b[1] - SO.w(2))}" stroke="#9a8eae" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round" opacity="0.7"/>`); }
  // the burned top: the rim melted down unevenly (high at the back left, slumped at the front right), a lip of soft wax
  // curling over where the drips left, the crater's floor dark round the wick
  const rimP = (a, dy) => qq(Math.cos(a) * cr * 1.02, y1 + dy - Math.sin(a) * cr * 1.02 * t);
  const rimTop = Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return rimP(a, 0.004 * Math.cos(a - 2.4) + 0.002 * Math.sin(3 * a)); });
  f.raw(`<path d="${SO.sm(rimTop)}" fill="#3a3244" stroke="${INK}" stroke-width="${SO.w(3.2)}" stroke-linejoin="round"/>`);
  f.raw(`<path d="${SO.sm(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return qq(Math.cos(a) * cr * 0.7, y1 - 0.003 - Math.sin(a) * cr * 0.7 * t); }))}" fill="#0e0a12"/>`);
  f.raw(`<path d="${SO.sm(rimTop.slice(9, 17), false)}" stroke="#b0a4c4" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  // the wick, curled and charred, standing in the crater
  const wb = qq(0.001, y1 - 0.002), wt = qq(0.004, y1 + 0.016);
  f.raw(`<path d="M${f1(wb[0])} ${f1(wb[1])} Q${f1(wb[0] - SO.w(4))} ${f1((wb[1] + wt[1]) / 2)} ${f1(wt[0])} ${f1(wt[1])}" stroke="#060408" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round"/>`);
  // the dark flame: a flame-shaped hollow, near black violet, a cold pale rim, a small pale core at the wick, dark heat
  // rising off its tip (it gives no light: no glow round it)
  const fb = [wt[0], wt[1] + SO.w(4)], H = 0.1 * u, Wf = 0.04 * u;
  // an uneven tongue leaning right with one smaller lick on its left; its pale rim open at the base (the flame grows out
  // of the wick, it is not a closed shape round a centre), no inner core (eye rule)
  const flame = [[fb[0] - Wf * 0.22, wb[1]], [fb[0] - Wf * 0.52, fb[1] - H * 0.16], [fb[0] - Wf * 0.5, fb[1] - H * 0.36], [fb[0] - Wf * 0.4, fb[1] - H * 0.5], [fb[0] - Wf * 0.36, fb[1] - H * 0.66], [fb[0] - Wf * 0.18, fb[1] - H * 0.56], [fb[0] + Wf * 0.02, fb[1] - H * 0.78], [fb[0] + Wf * 0.32, fb[1] - H * 1.02], [fb[0] + Wf * 0.34, fb[1] - H * 0.74], [fb[0] + Wf * 0.5, fb[1] - H * 0.44], [fb[0] + Wf * 0.46, fb[1] - H * 0.18], [fb[0] + Wf * 0.28, fb[1] + SO.w(2)], [fb[0] + Wf * 0.18, wb[1]]];
  const fid = `rlbf${f.o.seed}`, sid = `rlbs${f.o.seed}`, gid2 = `rlbg${f.o.seed}`;
  f.defs.push(`<linearGradient id="${fid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(fb[1])}" x2="0" y2="${f1(fb[1] - H)}"><stop offset="0" stop-color="#3a2a4e"/><stop offset="0.4" stop-color="#1a1026"/><stop offset="1" stop-color="#0c0812"/></linearGradient><filter id="${sid}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${SO.w(3)}"/></filter><radialGradient id="${gid2}" cx="0.5" cy="0.55" r="0.5"><stop offset="0" stop-color="#b8a8e0" stop-opacity="0.7"/><stop offset="0.6" stop-color="#8a7ab8" stop-opacity="0.22"/><stop offset="1" stop-color="#8a7ab8" stop-opacity="0"/></radialGradient>`);
  // a broad cold bloom round the flame (soft, wide; not a ring)
  f.raw(`<ellipse cx="${f1(fb[0] + Wf * 0.05)}" cy="${f1(fb[1] - H * 0.48)}" rx="${f1(Wf * 3.6)}" ry="${f1(H * 1.5)}" fill="url(#${gid2})"/>`);
  // dark heat rising off the tip, soft
  f.raw(`<path d="M${f1(fb[0] + Wf * 0.32)} ${f1(fb[1] - H * 0.98)} q${f1(-Wf * 0.4)} ${f1(-H * 0.25)} ${f1(Wf * 0.1)} ${f1(-H * 0.45)} t${f1(-Wf * 0.2)} ${f1(-H * 0.35)}" stroke="#120a18" stroke-width="${SO.w(8)}" fill="none" opacity="0.55" filter="url(#${sid})" stroke-linecap="round"/>`);
  // the body, then a dim lilac inner core: a narrower tongue rising from the base and leaning into the tip (it touches
  // the base, so it is never a light centre in a dark ring), then the darker outer edge closed round the whole flame
  const core = flame.map(([x, y]) => [fb[0] + (x - fb[0]) * 0.5 + Wf * 0.06, wb[1] + (y - wb[1]) * 0.72]);
  f.raw(`<path d="${SO.sm(flame)}" fill="url(#${fid})"/><path d="${SO.sm(core)}" fill="#5e4c86" opacity="0.85"/><path d="${SO.sm(core.slice(1, 7), false)}" stroke="#8e7cba" stroke-width="${SO.w(1.6)}" fill="none" opacity="0.8"/>`);
  f.raw(`<path d="${SO.sm(flame)}" fill="none" stroke="#08040c" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/><path d="${SO.sm(flame.slice(2, 8), false)}" stroke="#c8bce6" stroke-width="${SO.w(1.4)}" fill="none" opacity="0.75" transform="translate(${SO.w(-2.4)},${SO.w(0.5)})"/>`);
  // the wick tip showing at the flame's base: a short charred stub with a cold pale point where the flame grows from it
  { const w0 = [wb[0] - SO.w(1), wb[1] + SO.w(1)], w1 = [wb[0] + SO.w(2), wb[1] - SO.w(9)]; f.raw(`<path d="M${f1(w0[0])} ${f1(w0[1])} L${f1(w1[0])} ${f1(w1[1])}" stroke="#d8cef0" stroke-width="${SO.w(7.5)}" stroke-linecap="round" opacity="0.6"/><path d="M${f1(w0[0])} ${f1(w0[1])} L${f1(w1[0])} ${f1(w1[1])}" stroke="#060408" stroke-width="${SO.w(4.5)}" stroke-linecap="round"/><circle cx="${f1(w1[0])}" cy="${f1(w1[1])}" r="${SO.w(2.2)}" fill="#e8e0fa"/>`); }
  return { noFx: true };
} });

// ---- STILLED ASTROLABE HAND (Stilled Spire: Lockdown). Look change: the blued rule still pinned to a broken piece of
// the astrolabe's brass with its degree scale, frost on both (so it cannot read like the Last Hour's Hand).
// 3D (rule 7): a brass astrolabe (radius 12 cm) broken across: about 60% of the disc remains, the rest snapped off along
// one jagged, slightly diagonal fracture from rim to rim below the pin (short straight facets: metal tears in steps),
// the rete's bars simply broken off at it. Three layers, as on the
// real instrument: the mater (the back plate, 4 mm), its raised limb round the edge (1.5 cm wide, 3 mm proud, a degree
// scale on its top: a tick every 2 degrees, longer every 10, longest every 30) and, inside the limb, the rete: ONE pierced
// openwork plate standing just proud of the mater (a drop shadow under each bar, a lit upper-left edge) (its rim band against the limb, the ecliptic ring off-centre, the meridian bar,
// five fine curved arms ending in flame-shaped star pointers), the dark mater showing through its piercings. All brass is
// shaded as metal (K.envCol): a hard spec on the limb's upper-left arris, the mater's face a dark polished plate with
// one reflected band. On the pin lies the alidade: a flat blued-steel bar (a fixed blue ramp: blued steel is a coloured
// oxide, it does not mirror white) with a straight fiducial edge, a notched
// pointer tip past the limb, one small upright sight vane near the tip (a plate with a slit; its twin went with the
// snapped end), the pin's domed rivet head. Pose {pitch 30, yaw -16, roll 6}: the disc reads round
// at icon size, its near edge's thickness showing. Frost: a thin crust along the limb's far rim and along the alidade's
// upper edge; a few short icicles hang straight down from the break's lowest points.
// Anchors: every point in the plate frame (pin at the origin) through one pose; the crack from its two rim points; the
// rete pieces in the plate's plane, clipped to the limb's inside and the crack; ticks on the limb's top; the alidade on
// the pin; frost on the measured far rim and the alidade's upper edge; icicles from the crack's measured lowest points.
// Layers: silhouette ink > edge faces > mater face > rete (all inks, then all fills, so it is one pierced piece) >
// limb wall and top > scale and arris spec > alidade edge and face > vane > pin and horse > crusts > icicles.
def('rl_stilled_astrolabe_hand', { size: 0.3, Yc: 0.1, look: 0.1, set: { rot: 0 }, draw({ f, u, q, v }) {
  const r = K.rngOf(53), V = K.V, pose = { pitch: 30, yaw: -16, roll: 6 };
  const BR = { smooth: true, sky: '#9a8050', sky2: '#c8aa70', mid: '#6a5432', hor: '#1e170c', gnd: '#4a3b22', gnd2: '#5a4828', spec: '#fbf0cc', specAt: 0.86 };
  const BL = { smooth: true, sky: '#3a5490', sky2: '#5a7cc0', mid: '#1e2c58', hor: '#0a0e1c', gnd: '#141c38', gnd2: '#1c2646', spec: '#e4eeff', specAt: 0.97 };
  const O = q(0.0, 0.07), R = 0.12 * u, tp = 0.002 * u, tl = 0.005 * u, lw = 0.015 * u;
  const W = (x, y, z) => V.rot([x, y, z], pose), Pp = p => [O[0] + p[0], O[1] + p[1]], P3 = (x, y, z) => Pp(W(x, y, z)), Zz = (x, y, z) => W(x, y, z)[2];
  const nUp = W(0, 0, 1);
  // the crack: from the rim at angle cA to the rim at cB (plane angles, y down so +PI/2 is toward the viewer's bottom),
  // passing below the pin; the kept arc runs from cB round the top to cA
  const cA = 0.05, cB = Math.PI - 0.95;
  const pA = [Math.cos(cA) * R, Math.sin(cA) * R], pB = [Math.cos(cB) * R, Math.sin(cB) * R];
  // a jagged fracture, slightly diagonal: short straight facets changing direction at random (metal tears in steps)
  const crack = []; for (let i = 0; i <= 18; i++) { const k = i / 18, j = i === 0 || i === 18 ? 0 : (r() - 0.5) * 0.06 * R + (i % 3 === 0 ? 0.025 : i % 3 === 1 ? -0.018 : 0.004) * R;
    const x = pA[0] + (pB[0] - pA[0]) * k, y = pA[1] + (pB[1] - pA[1]) * k + Math.sin(Math.PI * k) * 0.06 * R; crack.push([x + j * 0.5, y + j]); }
  const arcK = (rr, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const a = cB + (cA + 2 * Math.PI - cB) * i / n; return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  const outline = [...arcK(R), ...crack.slice(1, -1)];
  const inLimb = (x, y) => Math.hypot(x, y) < R - lw;
  // where the crack runs inside the limb: the crack points clipped to the limb's inner circle
  const crackIn = crack.filter(([x, y]) => inLimb(x, y));
  const innerO = [...arcK(R - lw), ...crackIn];
  // silhouette ink: the outline at the back and at the front, filled as one
  const back = outline.map(([x, y]) => P3(x, y, -tp)), front = outline.map(([x, y]) => P3(x, y, tl));
  f.raw(`<path d="${SO.pd(back)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/><path d="${SO.pd(front)}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(9)}" stroke-linejoin="round"/>`);
  // the edge faces (the thickness at the rim and along the break), shaded as metal
  const quads = [];
  for (let i = 0; i < outline.length; i++) { const a = outline[i], b = outline[(i + 1) % outline.length], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e) || 1, n2 = [e[1] / l, -e[0] / l];
    const nn = W(n2[0], n2[1], 0); if (nn[2] <= 0.01) continue; const isRim = i < 70;
    const col = isRim ? envCol(V.add(nn, V.mul(nUp, 0.1)), BR) : mix(envCol(V.add(nn, V.mul(nUp, 0.25)), BR), '#d0b47a', 0.3);
    quads.push({ z: Zz((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), pts: [P3(a[0], a[1], -tp), P3(b[0], b[1], -tp), P3(b[0], b[1], tl), P3(a[0], a[1], tl)], col }); }
  let g = ''; quads.sort((x, y) => x.z - y.z).forEach(qd => { g += `<path d="${SO.pd(qd.pts)}" fill="${qd.col}" stroke="${qd.col}" stroke-width="${SO.w(1.2)}"/>`; });
  f.raw(g);
  // the mater's face inside the limb: dark polished brass with one reflected band across it
  const faceP = innerO.map(([x, y]) => P3(x, y, tp)), faceD = SO.pd(faceP), fbb = K.E.bbox(faceP), gid = `rlas${f.o.seed}`;
  f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f1(fbb[0])}" y1="${f1(fbb[1])}" x2="${f1(fbb[2])}" y2="${f1(fbb[3])}"><stop offset="0" stop-color="#3a2e18"/><stop offset="0.3" stop-color="#5a4628"/><stop offset="0.38" stop-color="#a08454"/><stop offset="0.44" stop-color="#6a5430"/><stop offset="0.6" stop-color="#241a0c"/><stop offset="1" stop-color="#3a2e18"/></linearGradient>`);
  f.raw(`<path d="${faceD}" fill="url(#${gid})"/>`);
  // the rete: one pierced plate. Pieces in the plane: its rim band inside the limb, the ecliptic ring (off-centre), the
  // meridian bar through the pin, three curved arms ending in flame-shaped star pointers. All their inks first, then all
  // their fills, so the joins merge and it reads as one openwork piece; clipped to the mater's face
  const rz = tl - 0.0005 * u;
  const ringB = (cx, cy, rr, w, n = 60) => { const o = [], i2 = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; o.push([cx + Math.cos(a) * (rr + w / 2), cy + Math.sin(a) * (rr + w / 2)]); i2.push([cx + Math.cos(a) * (rr - w / 2), cy + Math.sin(a) * (rr - w / 2)]); } return { o, i: i2 }; };
  const arm = (pts, w, tipL) => { const L = [], Rr = []; for (let i = 0; i < pts.length; i++) { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], ww = w * (1 - 0.3 * i / (pts.length - 1)); L.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); Rr.push([pts[i][0] - n[0] * ww, pts[i][1] - n[1] * ww]); }
    const e = pts[pts.length - 1], d = [e[0] - pts[pts.length - 2][0], e[1] - pts[pts.length - 2][1]], l = Math.hypot(...d), dn = [d[0] / l, d[1] / l], n = [-dn[1], dn[0]];
    // the flame: swells to one side, then a long curved point
    const flame = [[e[0] + n[0] * w * 3.4 + dn[0] * w * 1.5, e[1] + n[1] * w * 3.4 + dn[1] * w * 1.5], [e[0] + n[0] * w * 2.4 + dn[0] * tipL * 0.6, e[1] + n[1] * w * 2.4 + dn[1] * tipL * 0.6], [e[0] + n[0] * w * 0.8 + dn[0] * tipL, e[1] + n[1] * w * 0.8 + dn[1] * tipL], [e[0] - n[0] * w * 0.6 + dn[0] * tipL * 0.4, e[1] - n[1] * w * 0.6 + dn[1] * tipL * 0.4]];
    return [...L, ...flame, ...Rr.reverse()]; };
  const ecl = ringB(0.0, -0.03 * u, 0.058 * u, 0.0075 * u), rim = ringB(0, 0, R - lw - 0.003 * u, 0.006 * u);
  const merid = [[-R, -0.0026 * u], [R, -0.0026 * u], [R, 0.0026 * u], [-R, 0.0026 * u]], vert = [[-0.0026 * u, -R], [0.0026 * u, -R], [0.0026 * u, 0.0 * u], [-0.0026 * u, 0.0 * u]];
  const arms = [arm([[-0.084 * u, -0.05 * u], [-0.07 * u, -0.072 * u], [-0.05 * u, -0.084 * u]], 0.0028 * u, 0.03 * u), arm([[0.088 * u, -0.026 * u], [0.08 * u, -0.05 * u], [0.064 * u, -0.066 * u]], 0.0028 * u, 0.028 * u), arm([[-0.098 * u, 0.012 * u], [-0.084 * u, -0.006 * u], [-0.068 * u, -0.012 * u]], 0.0026 * u, 0.024 * u), arm([[0.03 * u, -0.098 * u], [0.04 * u, -0.08 * u], [0.036 * u, -0.06 * u]], 0.0026 * u, 0.022 * u), arm([[0.094 * u, 0.03 * u], [0.074 * u, 0.026 * u], [0.06 * u, 0.012 * u]], 0.0024 * u, 0.02 * u)];
  const pieces = [{ d: SO.pd([...ecl.o.map(([x, y]) => P3(x, y, rz))]) + ' ' + SO.pd(ecl.i.map(([x, y]) => P3(x, y, rz)).reverse()) }, { d: SO.pd(rim.o.map(([x, y]) => P3(x, y, rz))) + ' ' + SO.pd(rim.i.map(([x, y]) => P3(x, y, rz)).reverse()) }, { d: SO.pd(merid.map(([x, y]) => P3(x, y, rz))) }, { d: SO.pd(vert.map(([x, y]) => P3(x, y, rz))) }, ...arms.map(a => ({ d: SO.sm(a.map(([x, y]) => P3(x, y, rz))) }))];
  const rb = K.E.bbox(faceP), rgid = `rlrt${f.o.seed}`, rtop = envCol(nUp, BR);
  f.defs.push(`<linearGradient id="${rgid}" gradientUnits="userSpaceOnUse" x1="${f1(rb[0])}" y1="${f1(rb[1])}" x2="${f1(rb[2])}" y2="${f1(rb[3])}"><stop offset="0" stop-color="#e2c88e"/><stop offset="0.45" stop-color="${mix(rtop, '#b8985e', 0.5)}"/><stop offset="1" stop-color="#7a6038"/></linearGradient>`);
  // its drop shadow on the mater, lower right of each bar (the rete stands proud of the plate), then inks, then fills,
  // then a lit upper-left edge on every piece (the same shape nudged toward the key, showing only along its upper left)
  let rg = pieces.map(p => `<path d="${p.d}" fill="#0c0804" opacity="0.6" fill-rule="evenodd" transform="translate(${SO.w(5)},${SO.w(6)})"/>`).join('');
  rg += pieces.map(p => `<path d="${p.d}" fill="none" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linejoin="round" fill-rule="evenodd"/>`).join('');
  // each piece cut brass with a bevel: its face (the gradient), a lit bevel band along its upper-left edges and a shaded
  // bevel along its lower-right edges (each the piece's own outline stroked from a shifted copy, clipped to the piece)
  const bv = SO.w(2.4);
  rg += pieces.map((p, k) => { const cid = `rlrc${f.o.seed}_${k}`; f.defs.push(`<clipPath id="${cid}"><path d="${p.d}" clip-rule="evenodd"/></clipPath>`);
    return `<g clip-path="url(#${cid})"><path d="${p.d}" fill="url(#${rgid})" fill-rule="evenodd"/><path d="${p.d}" fill="none" stroke="#fff4cc" stroke-width="${f1(bv * 2)}" transform="translate(${f1(bv)},${f1(bv)})"/><path d="${p.d}" fill="none" stroke="#4a3618" stroke-width="${f1(bv * 2)}" transform="translate(${f1(-bv)},${f1(-bv)})"/></g>`; }).join('');
  // the rete's lit upper-left arrises (its thickness catching the key)
  // hard spec glints on the bar tops that face the key (short white strokes on the ecliptic's upper left, the meridian)
  rg += `<path d="${SO.sm(Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.08 + 0.22 * i / 9); return P3(Math.cos(a) * 0.058 * u, -0.03 * u + Math.sin(a) * 0.058 * u, rz); }), false)}" stroke="#ffffff" stroke-width="${SO.w(2.6)}" fill="none" stroke-linecap="round"/><path d="${SO.sm(Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (1.05 + 0.3 * i / 11); return P3(Math.cos(a) * 0.0615 * u, -0.03 * u + Math.sin(a) * 0.0615 * u, rz); }), false)}" stroke="#3a2a10" stroke-width="${SO.w(2.4)}" fill="none" stroke-linecap="round"/><path d="M${P3(-0.085 * u, -0.0015 * u, rz).join(' ')} L${P3(-0.05 * u, -0.0015 * u, rz).join(' ')}" stroke="#ffffff" stroke-width="${SO.w(2)}" stroke-linecap="round"/><path d="M${P3(-0.0015 * u, -0.1 * u, rz).join(' ')} L${P3(-0.0015 * u, -0.072 * u, rz).join(' ')}" stroke="#ffffff" stroke-width="${SO.w(2)}" stroke-linecap="round"/>`;
  rg += `<path d="${SO.sm(Array.from({ length: 24 }, (_, i) => { const a = Math.PI * (1.0 + 0.5 * i / 23); return P3(Math.cos(a) * 0.0618 * u, -0.03 * u + Math.sin(a) * 0.0618 * u, rz); }), false)}" stroke="#fbf0cc" stroke-width="${SO.w(1.4)}" fill="none" stroke-linecap="round"/>`;
  f.raw(`<g ${SO.clipTo(f, faceD)}>${rg}</g>`);
  // the limb: its inner wall (the step up from the mater) on the far side, its top with the scale
  const wall = [...arcK(R - lw).map(([x, y]) => P3(x, y, tp)), ...arcK(R - lw).reverse().map(([x, y]) => P3(x, y, tl))];
  f.raw(`<path d="${SO.pd(wall)}" fill="${envCol(W(0, 1, 0.3), BR)}"/>`);
  const limbTop = [...arcK(R).map(([x, y]) => P3(x, y, tl)), ...arcK(R - lw).reverse().map(([x, y]) => P3(x, y, tl))];
  const lb = K.E.bbox(limbTop), lgid = `rlab${f.o.seed}`;
  f.defs.push(`<linearGradient id="${lgid}" gradientUnits="userSpaceOnUse" x1="${f1(lb[0])}" y1="${f1(lb[1])}" x2="${f1(lb[2])}" y2="${f1(lb[3])}"><stop offset="0" stop-color="#f0dca8"/><stop offset="0.22" stop-color="#c0a068"/><stop offset="0.4" stop-color="#3a2c16"/><stop offset="0.52" stop-color="#2a200e"/><stop offset="0.7" stop-color="#8a7046"/><stop offset="1" stop-color="#5a4628"/></linearGradient>`);
  f.raw(`<path d="${SO.pd(limbTop)}" fill="url(#${lgid})" stroke="${INK}" stroke-width="${SO.w(2.6)}" stroke-linejoin="round"/>`);
  let sc = ''; const dA = Math.round(cB * 180 / Math.PI), dB = Math.round((cA + 2 * Math.PI) * 180 / Math.PI);
  for (let d = Math.ceil(dA / 2) * 2 + 2; d <= dB - 2; d += 2) { const a = d * Math.PI / 180, k = d % 30 === 0 ? 0.7 : d % 10 === 0 ? 0.48 : 0.26, p0 = P3(Math.cos(a) * (R - lw * 0.08), Math.sin(a) * (R - lw * 0.08), tl), p1 = P3(Math.cos(a) * (R - lw * (0.08 + k)), Math.sin(a) * (R - lw * (0.08 + k)), tl);
    sc += `M${f1(p0[0])} ${f1(p0[1])} L${f1(p1[0])} ${f1(p1[1])} `; }
  f.raw(`<path d="${sc}" stroke="#1e1408" stroke-width="${SO.w(1.4)}" fill="none"/><path d="${SO.sm(arcK(R - lw * 0.8).map(([x, y]) => P3(x, y, tl)), false)}" stroke="#1e1408" stroke-width="${SO.w(1.1)}" fill="none" opacity="0.8"/>`);
  // the hard spec on the limb's outer upper-left arris, the break's lit top arris
  const specArc = Array.from({ length: 30 }, (_, i) => { const a = Math.PI * (1.02 + 0.4 * i / 29); return P3(Math.cos(a) * (R - lw * 0.55), Math.sin(a) * (R - lw * 0.55), tl); });
  // the dark reflection band beside the spec (polished metal mirrors the dark room next to the bright one)
  f.raw(`<path d="${SO.sm(Array.from({ length: 30 }, (_, i) => { const a = Math.PI * (1.0 + 0.46 * i / 29); return P3(Math.cos(a) * (R - lw * 0.3), Math.sin(a) * (R - lw * 0.3), tl); }), false)}" stroke="#2a1e0c" stroke-width="${SO.w(5)}" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  f.raw(`<path d="${SO.sm(specArc, false)}" stroke="#fffbe8" stroke-width="${SO.w(3.4)}" fill="none" stroke-linecap="round"/>`);
  f.raw(`<path d="${SO.pd(crack.map(([x, y]) => P3(x, y, tl)), false)}" stroke="${INK}" stroke-width="${SO.w(3)}" fill="none" stroke-linejoin="round"/>`);
  // the alidade: a flat blued bar on the pin lying on the rete, out past the limb to a notched pointer tip
  const ra = -0.62, rd = [Math.cos(ra), Math.sin(ra)], rn = [-rd[1], rd[0]], rw = 0.011 * u, rt = 0.0028 * u, z0 = tl + 0.0005 * u, Lr = 0.142 * u;
  const RP = ([s2, t2], z) => P3(rd[0] * s2 + rn[0] * t2, rd[1] * s2 + rn[1] * t2, z);
  const bar = [[-0.014 * u, -rw * 0.95], [-0.017 * u, -rw * 0.3], [-0.012 * u, rw * 0.2], [-0.016 * u, rw * 0.95], [Lr - 0.026 * u, rw], [Lr - 0.014 * u, rw * 0.45], [Lr - 0.012 * u, rw * 0.05], [Lr - 0.006 * u, rw * 0.1], [Lr, -rw], [0, -rw]];
  const rnU = W(0, 0, 1);
  let bg = ''; for (let i = 0; i < bar.length; i++) { const a = bar[i], b = bar[(i + 1) % bar.length], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e) || 1, n2 = [e[1] / l, -e[0] / l], nn = W(rd[0] * n2[0] + rn[0] * n2[1], rd[1] * n2[0] + rn[1] * n2[1], 0);
    if (nn[2] <= 0.01) continue; const col = envCol(V.add(nn, V.mul(rnU, 0.2)), BL); bg += `<path d="${SO.pd([RP(a, z0), RP(b, z0), RP(b, z0 + rt), RP(a, z0 + rt)])}" fill="${col}" stroke="${col}" stroke-width="${SO.w(1)}"/>`; }
  f.raw(`<path d="${SO.pd(bar.map(p => RP(p, z0)))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(7)}" stroke-linejoin="round"/>` + bg);
  const rf = bar.map(p => RP(p, z0 + rt)), rfD = SO.pd(rf), bb2 = K.E.bbox(rf), bgid = `rlru${f.o.seed}`, bc = '#34509a';
  // blued steel is an oxide film: deep peacock blue that shifts to violet one way and teal the other along the bar, a
  // hard white highlight streak and a dark reflection band beside it (both along the bar)
  f.defs.push(`<linearGradient id="${bgid}" gradientUnits="userSpaceOnUse" x1="${f1(RP([0, 0], z0)[0])}" y1="${f1(RP([0, 0], z0)[1])}" x2="${f1(RP([Lr, 0], z0)[0])}" y2="${f1(RP([Lr, 0], z0)[1])}"><stop offset="0" stop-color="#3a2a78"/><stop offset="0.35" stop-color="#1c3c8c"/><stop offset="0.7" stop-color="#14607a"/><stop offset="1" stop-color="#2a3c86"/></linearGradient>`);
  let rc2 = `<path d="${rfD}" fill="url(#${bgid})"/>`;
  rc2 += `<path d="M${RP([-0.01 * u, -rw * 0.2], z0 + rt).join(' ')} L${RP([Lr - 0.01 * u, -rw * 0.2], z0 + rt).join(' ')}" stroke="#0a0c1c" stroke-width="${SO.w(5)}" opacity="0.7"/><path d="M${RP([0.0, -rw * 0.62], z0 + rt).join(' ')} L${RP([Lr - 0.02 * u, -rw * 0.62], z0 + rt).join(' ')}" stroke="#ffffff" stroke-width="${SO.w(2.2)}" stroke-linecap="round"/><path d="M${RP([0.01 * u, rw * 0.45], z0 + rt).join(' ')} L${RP([Lr - 0.03 * u, rw * 0.45], z0 + rt).join(' ')}" stroke="#4ab0b8" stroke-width="${SO.w(2)}" opacity="0.6"/>`;
  rc2 += `<path d="${SO.sm([RP([-0.017 * u, -rw], z0 + rt), RP([-0.008 * u, -rw * 0.5], z0 + rt), RP([-0.008 * u, rw * 0.5], z0 + rt), RP([-0.017 * u, rw], z0 + rt)])}" fill="#7a5a6a" opacity="0.65"/>`;
  f.raw(`<g ${SO.clipTo(f, rfD)}>${rc2}</g><path d="${rfD}" fill="none" stroke="${INK}" stroke-width="${SO.w(3)}" stroke-linejoin="round"/>`);
  // the sight vane: a small plate standing on the bar across it, a slit down its middle, its thickness showing
  const vane = (s2, h) => { const zb = z0 + rt, c = [[s2, -rw * 0.6], [s2, rw * 0.6]], pts = [RP(c[0], zb), RP(c[1], zb), RP(c[1], zb + h), RP(c[0], zb + h)];
    const nF = W(rd[0], rd[1], 0), col = envCol(V.mul(nF, nF[2] < 0 ? -1 : 1), BL), sl = [RP([s2, -rw * 0.08], zb + h * 0.25), RP([s2, rw * 0.08], zb + h * 0.25), RP([s2, rw * 0.08], zb + h * 0.95), RP([s2, -rw * 0.08], zb + h * 0.95)];
    const pts2 = [0, 1, 2, 3].map(i => RP([s2 + 0.0025 * u, [-rw * 0.6, rw * 0.6, rw * 0.6, -rw * 0.6][i]], i < 2 ? zb : zb + h));
    return `<path d="${SO.pd(pts2)}" fill="#1a2444" stroke="${INK}" stroke-width="${SO.w(2.4)}" stroke-linejoin="round"/><path d="${SO.pd(pts)}" fill="${mix(col, '#4a68a8', 0.4)}" stroke="${INK}" stroke-width="${SO.w(2.8)}" stroke-linejoin="round"/><path d="${SO.pd(sl)}" fill="#0a0e1a"/><path d="M${f1(pts[3][0])} ${f1(pts[3][1])} L${f1(pts[2][0])} ${f1(pts[2][1])}" stroke="#c8d8f4" stroke-width="${SO.w(2)}"/>`; };
  f.raw(vane(0.104 * u, 0.014 * u));
  // the pin: a domed brass rivet head through the rule (a low dome, lit on its upper left, a hard catch-light)
  { const pc = P3(0, 0, z0 + rt + 0.001 * u), dome = Array.from({ length: 20 }, (_, k) => { const a2 = k / 20 * Math.PI * 2; return P3(Math.cos(a2) * 0.0085 * u, Math.sin(a2) * 0.0085 * u, z0 + rt + 0.001 * u); });
    K.organic(f, dome, SO.mat('#8a7040', 'metal', { lit: '#e8d09a', shade: '#2a1e0c' }), { depth: SO.w(6), ink: 2.8, hatch: 0.15 });
    f.raw(`<circle cx="${f1(pc[0] - SO.w(4))}" cy="${f1(pc[1] - SO.w(4))}" r="${SO.w(2.4)}" fill="#fffbe8"/>`); }
  // the frost: a thin crust along the limb's far rim (the top of the disc) and along the alidade's upper edge
  const crustAlong = (pts, th, out) => { const o = [], i2 = []; for (let i = 0; i < pts.length; i++) { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, n = [d[1] / l * out, -d[0] / l * out];
      const tt = th * (i === 0 || i === pts.length - 1 ? 0.25 : 0.65 + 0.5 * Math.abs(Math.sin(i * 1.7 + th))); o.push([pts[i][0] + n[0] * tt, pts[i][1] + n[1] * tt]); i2.push([pts[i][0] - n[0] * th * 0.5, pts[i][1] - n[1] * th * 0.5]); }
    return `<path d="${SO.sm([...o, ...i2.reverse()])}" fill="#d6e8f2" stroke="#3e6078" stroke-width="${SO.w(2)}" stroke-linejoin="round"/><path d="${SO.sm(o.slice(1, -1), false)}" stroke="#ffffff" stroke-width="${SO.w(1.8)}" fill="none" stroke-linecap="round"/>`; };
  const farArc = Array.from({ length: 30 }, (_, i) => { const a = Math.PI * (1.12 + 0.62 * i / 29); return P3(Math.cos(a) * (R + 0.5), Math.sin(a) * (R + 0.5), tl); });
  f.raw(crustAlong(farArc, SO.w(5), farArc[0][0] < farArc[farArc.length - 1][0] ? 1 : -1));
  const eA = [[0.05 * u, -rw], [0.075 * u, -rw], [Lr - 0.045 * u, -rw]].map(p => RP(p, z0 + rt)), eB = [[0.05 * u, rw], [0.075 * u, rw], [Lr - 0.045 * u, rw]].map(p => RP(p, z0 + rt));
  const hiE = (eA.reduce((s3, p) => s3 + p[1], 0)) < (eB.reduce((s3, p) => s3 + p[1], 0)) ? eA : eB;
  f.raw(crustAlong(hiE, SO.w(5), hiE[0][0] < hiE[hiE.length - 1][0] ? 1 : -1));
  // frost crystals on that crust: three small clusters at uneven spacing, each two or three faceted crystals of different
  // sizes leaning apart (never a row of equal teeth)
  { let fx = ''; const dn2 = hiE[0][0] < hiE[hiE.length - 1][0] ? 1 : -1, at = tt => { const fi = tt * (hiE.length - 1), k0 = Math.min(hiE.length - 2, Math.floor(fi)), lt = fi - k0, A2 = hiE[k0], B2 = hiE[k0 + 1], dd = [B2[0] - A2[0], B2[1] - A2[1]], l0 = Math.hypot(...dd); return { p: [A2[0] + dd[0] * lt, A2[1] + dd[1] * lt], t: [dd[0] / l0, dd[1] / l0], n: [dd[1] / l0 * dn2, -dd[0] / l0 * dn2] }; };
    for (const [tt, sizes] of [[0.12, [9, 5]], [0.47, [6, 11, 4]], [0.83, [7, 4]]]) { const g0 = at(tt); sizes.forEach((sz, k) => { const lean = (k - (sizes.length - 1) / 2) * 0.55 + (r() - 0.5) * 0.2, dir = [g0.n[0] * Math.cos(lean) + g0.t[0] * Math.sin(lean), g0.n[1] * Math.cos(lean) + g0.t[1] * Math.sin(lean)], base = [g0.p[0] + g0.n[0] * SO.w(3) + g0.t[0] * SO.w((k - 1) * 3), g0.p[1] + g0.n[1] * SO.w(3) + g0.t[1] * SO.w((k - 1) * 3)], L2 = SO.w(sz), w2 = SO.w(1.6 + sz * 0.22), px = [-dir[1], dir[0]];
      const tp = [base[0] + dir[0] * L2, base[1] + dir[1] * L2], s1 = [base[0] - px[0] * w2, base[1] - px[1] * w2], s2 = [base[0] + px[0] * w2, base[1] + px[1] * w2], m = [base[0] + dir[0] * L2 * 0.55, base[1] + dir[1] * L2 * 0.55];
      fx += `<path d="${SO.pd([s1, tp, s2])}" fill="#d0e4f0" stroke="#3e6078" stroke-width="${SO.w(1.2)}" stroke-linejoin="miter"/><path d="${SO.pd([s1, tp, m])}" fill="#f6fbff"/>`; }); }
    f.raw(fx); }
  // icicles from the break's lowest points, straight down
  const low = crack.map(([x, y]) => P3(x, y, -tp)).map((p, i) => ({ p, i })).sort((a, b) => b.p[1] - a.p[1]).filter((e, i, A) => A.findIndex(o => Math.abs(o.p[0] - e.p[0]) < SO.w(22)) === i).slice(0, 3);
  low.forEach((e, i) => { const L = [0.016, 0.011, 0.008][i] * u, w = SO.w(8 + (2 - i) * 1.5), top = [e.p[0], e.p[1] + SO.w(3)], tip2 = [top[0] + SO.w(1.5), top[1] + L], gid2 = `rlai${f.o.seed}_${i}`;
    f.defs.push(`<linearGradient id="${gid2}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(top[1])}" x2="0" y2="${f1(tip2[1])}"><stop offset="0" stop-color="#f2f8fc"/><stop offset="0.5" stop-color="#bcd8e8"/><stop offset="1" stop-color="#86b4d0"/></linearGradient>`);
    f.raw(`<path d="${SO.sm([[top[0] - w / 2, top[1] - SO.w(2)], [top[0] - w * 0.25, top[1] + L * 0.4], tip2, [top[0] + w * 0.3, top[1] + L * 0.35], [top[0] + w / 2, top[1] - SO.w(2)]])}" fill="url(#${gid2})" stroke="#3e6078" stroke-width="${SO.w(2)}" stroke-linejoin="round"/><path d="M${f1(top[0] - w * 0.15)} ${f1(top[1] + SO.w(2))} L${f1(top[0])} ${f1(top[1] + L * 0.65)}" stroke="#fff" stroke-width="${SO.w(1.8)}" stroke-linecap="round"/>`); });
  return { noFx: true };
} });


// ---- FIGUREHEAD'S EYE (Icebound Fleet). Original look line restored (2026-12-17: a real eye on an object that has one
// is allowed): a carved wooden eye from a ship's figurehead, paint flaking, iced over, an iron nail through the back.
// 3D (rule 7): local metres, x right, y up, z toward the camera before the pose {yaw -32, tilt 20, roll -6} (turned
// so its right side and top show). A chunk about 13.4 x 9.8 cm and 5 cm deep split out of a big figurehead's face round
// its left eye: its front is the carved face (part of a convex head 20 cm in radius, rising at its left edge toward the
// nose bridge, a cheek swelling below); its outline is split timber: long, nearly straight splits along the grain on
// top and bottom, a ragged stepped end-grain break at the left end, one long torn split face at the right end (a gentle
// convex curve), one long sliver split off the bottom-left; its walls run back from the front edge to a jagged broken back.
// The eye is carved in relief in that front, centred at (0.2 cm, 0): an almond opening 7.2 cm wide between a thick
// upper lid roll and a thinner lower lid roll (a crease groove over the upper lid); in it the eyeball, a sphere 2.7 cm
// in radius standing 9 mm proud; on the ball the iris carved as a low disc 2.5 cm across (a groove round its edge),
// touching both lids, and a drilled pupil; a heavy brow ridge above. Paint (sea-worn, matte, faded): a greyed cream on
// the face (never a skin pink), the oak's grain showing through it as faint darker lines, a yellowed white on the ball,
// a sea-blue iris, a black pupil, a dark painted lash line along the upper lid and a thinner one along the lower,
// dark-brown brow paint in strokes along the brow. The paint is crazed with long wandering hairlines along the grain
// (never dashes) and has flaked off in large patches (never off the iris or pupil, nor along the top edge), showing
// weathered grey oak with its grain (dark late-wood lines and pale early wood); each flake's upper-left inner edge is in
// shadow, its lower-right lip lit (F29). The walls are bare torn oak, one shade per facet (its lum), with fibrous
// splits along the grain: on the end walls running from the front edge back into the depth, on the top and bottom walls
// along their length, each a dark split with a pale torn fibre beside it, few and irregular; four splinters stand out
// of the right wall along the grain (each its own length, width and angle, a lit upper edge); the paint's thin edge
// along their front. Ice: a frost crust with thickness and small crystals on the top walls' facets that look well up
// (whole facets; never the end walls), and
// on the front only where its measured normal looks well up (the brow's upper slope, the upper lid's top); a thin
// glaze over the rest (a cool tint and a hard catch-light on the ball); three short icicles of clearly unequal length
// (1.45, 1.02 and 0.72 cm) straight down from the front's lowest edge, clustered under that overhang. A square iron ship's nail (7.5 mm across) is driven through the back: its shank comes out of the right
// wall near the back, running back and to the right for 4 cm, tapering steadily from its root (7.8 mm) to a point,
// curving down a little; dark forged iron (pre-compensated cool for the grade) with a hard light
// along its upper edge; at its root a rust bleed centred on it, two short splits in the oak along the grain and a dark
// ring of torn wood, all under the shank.
// Anchors: the outline polygon and the height field H(x, y) (every wall starts on the front edge at H); the eye's lid
// curves yU(x), yL(x), the ball, iris and pupil from the eye's centre; frost by each point's or facet's measured normal;
// icicles from the lowest measured point of the front edge and the low points near it; the nail's root where the line y = 1.05 cm meets the
// outline's right edge (measured), at the wall's depth.
// Layers: ink underlay (walls and front) > walls (one shade per facet, torn fibres) > right-wall splinters > frost
// crystals on the iced walls >
// the walls' broken back edge and the paint's front edge > front face (carving, paint, flakes, grain, frost) > hairline
// cracks > lash lines and carved creases > catch-light > frost crust along the top's back edge > nail (root: rust,
// splits, torn ring; then the shank and its highlight) > icicles.
def('rl_figureheads_eye', { size: 0.24, Yc: 0.07, look: 0.1, set: { rot: 0 }, draw({ f, u, q }) {
  const V = K.V, r = K.rngOf(67), pose = { yaw: -32, tilt: 20, roll: -6 }, W = p => V.rot(p, pose), O = q(0, 0.07), P = p => [O[0] + p[0], O[1] + p[1]];
  const M = (x, y, z) => W([x * u, -y * u, z * u]), Nw = (nx, ny, nz) => V.norm(W([nx, -ny, nz])), UPc = W([0, -1, 0]);
  const hs = (i, j, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const sst = t => t * t * (3 - 2 * t), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), G = (x, s) => Math.exp(-x * x / (s * s));
  const n2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), fx = sst(x - i), fy = sst(y - j), a = hs(i, j, s), b = hs(i + 1, j, s), c = hs(i, j + 1, s), d = hs(i + 1, j + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  const fb = (x, y, s) => n2(x, y, s) * 0.55 + n2(x * 2.3, y * 2.3, s + 7) * 0.3 + n2(x * 5.1, y * 5.1, s + 13) * 0.15;
  const ramp3 = (m, l) => l > 0.5 ? mix(m[1], m[2], cl((l - 0.5) / 0.42)) : mix(m[0], m[1], cl(l / 0.5));
  // ---- the outline: a broken chunk (counter-clockwise), each edge broken further by uneven steps (never a sawtooth)
  const OL0 = [[-0.074, 0.036], [-0.066, 0.026], [-0.076, 0.014], [-0.069, 0.0], [-0.079, -0.012], [-0.068, -0.024], [-0.072, -0.036], [-0.066, -0.044], [-0.092, -0.056], [-0.058, -0.05], [-0.045, -0.046], [-0.02, -0.048], [0.008, -0.046], [0.03, -0.042], [0.05, -0.04], [0.068, -0.033],
    [0.075, -0.02], [0.078, -0.006], [0.079, 0.008], [0.077, 0.022], [0.072, 0.036], [0.054, 0.043], [0.03, 0.047], [0.003, 0.048], [-0.022, 0.052], [-0.05, 0.05]];
  OL0.forEach(p => { p[0] *= 0.84; p[1] *= 0.92; });
  const OL = []; OL0.forEach((a, i) => { const b = OL0[(i + 1) % OL0.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, endGrain = Math.abs(nx) > 0.7;
    OL.push(a); if (l < 0.012) return; const k = 1 + Math.floor(r() * 2); for (let j = 1; j <= k; j++) { const t = j / (k + 1) + (r() - 0.5) * 0.1, o = (r() - 0.5) * (endGrain ? (a[0] > 0 ? 0.0012 : 0.004) : 0.0016); OL.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]); } });
  const inside = (x, y) => { let c = false; for (let i = 0, j = OL.length - 1; i < OL.length; j = i++) { const [xi, yi] = OL[i], [xj, yj] = OL[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  // ---- the carved face: height field H(x, y) (m, toward us)
  const EW = 0.036, ec = [0.002, 0.0];
  const eOf = x => (x - ec[0]) / EW;
  const yU = x => { const e = cl(eOf(x), -1, 1); return ec[1] + 0.0146 * Math.pow(1 - e * e, 0.72) + 0.0022 * e; };
  const yL = x => { const e = cl(eOf(x), -1, 1); return ec[1] - 0.0112 * Math.pow(1 - e * e, 0.85) - 0.0014 * e; };
  const Rb = 0.027, bc = [0.002, 0.001], ic = [0.003, 0.0016], IR = 0.0124, PR = 0.0043;
  const browY = x => 0.035 + 0.004 * (1 - Math.pow((x - 0.004) / 0.06, 2));
  const parts = (x, y) => { const e = eOf(x), ae = Math.abs(e), inA = ae < 1 && y < yU(x) && y > yL(x), du = y - yU(x), dl = yL(x) - y, wE = Math.pow(cl(1 - e * e), 0.35);
    const base = Math.sqrt(0.2 * 0.2 - x * x - 0.81 * y * y) - 0.2 + 0.016 * sst(cl((-x - 0.036) / 0.045)) * G(y - 0.004, 0.04) + 0.0055 * G(Math.hypot(x - 0.008, (y + 0.036) * 1.2), 0.024)
      + 0.0085 * G(y - browY(x), 0.0085) * sst(cl((0.076 - Math.abs(x)) / 0.03)) - 0.0028 * G(du - 0.0125, 0.0018) * Math.pow(cl(1 - e * e), 0.5) * (du > 0 ? 1 : 0);
    const lidU = 0.0105 * G(du - 0.003, 0.0045) * wE, lidL = 0.0072 * G(dl - 0.0022, 0.0032) * Math.pow(cl(1 - e * e), 0.4);
    let ball = 0, dI = Math.hypot(x - ic[0], y - ic[1]), dP = Math.hypot(x - ic[0], (y - ic[1]) * 1.05);
    if (inA) { ball = Math.sqrt(Math.max(0, Rb * Rb - (x - bc[0]) ** 2 - (y - bc[1]) ** 2)) - (Rb - 0.009);
      if (dI < IR) ball += 0.0006; ball -= 0.0007 * G(dI - IR, 0.0006); if (dP < PR) ball -= 0.0022 * (1 - Math.pow(dP / PR, 2)); }
    const h = base + (inA ? Math.max(ball, lidU, lidL) : Math.max(lidU, lidL));
    return { h, inA, du, dl, dI, dP, e }; };
  const H = (x, y) => parts(x, y).h;
  const nrmL = (x, y) => { const e = 0.0004, hx = (H(x + e, y) - H(x - e, y)) / (2 * e), hy = (H(x, y + e) - H(x, y - e)) / (2 * e); return V.norm([-hx, -hy, 1]); };
  const FP = (x, y, dz = 0) => M(x, y, H(x, y) + dz);
  // ---- paint, wood, flakes, frost
  const SKIN = ['#433b31', '#a09480', '#cdc3ad'], WHITE = ['#5e5a50', '#cbc4b0', '#f4f0e2'], IRIS = ['#0e1e2a', '#2a5270', '#5a8aaa'], BROW = ['#1a120a', '#3a2818', '#62462c'], OAK = ['#201c18', '#625a4e', '#a09684'];
  const flakeAt = (x, y, pp) => { if ((pp.inA && pp.dI < IR + 0.0012) || y > 0.03) return false; const v = fb(x * 46, y * 26, 5); return v > (pp.inA ? 0.7 : 0.585); };
  const grain = (x, y) => { const w = y + 0.0016 * fb(x * 30, y * 90, 21); return 0.5 + 0.5 * Math.sin(w / 0.0019 * Math.PI * 2); };
  const colAt = (x, y) => { const pp = parts(x, y), nl = nrmL(x, y), n = Nw(...nl), l = K.lumOf(n);
    let c;
    if (flakeAt(x, y, pp)) { const gr = grain(x, y); c = ramp3(OAK, l * 0.92); c = mix(c, gr < 0.3 ? '#16120e' : '#c4bcaa', gr < 0.3 ? 0.55 * (0.3 - gr) / 0.3 : 0.25 * cl((gr - 0.75) / 0.25));
      const ul = !flakeAt(x - 0.0013, y + 0.0013, parts(x - 0.0013, y + 0.0013)), lr = !flakeAt(x + 0.0011, y - 0.0011, parts(x + 0.0011, y - 0.0011));
      if (ul) c = mix(c, '#0e0804', 0.75); else if (lr) c = mix(c, '#efe4cc', 0.6); }
    else { if (pp.inA) { c = pp.dP < PR ? mix('#060606', '#2a2a2a', cl(l - 0.4)) : pp.dI < IR ? ramp3(IRIS, l) : ramp3(WHITE, l);
        if (pp.dI < IR && pp.dI > IR - 0.0016) c = mix(c, '#08121a', 0.55);   // the iris's carved rim, pooled dark
      } else { c = ramp3(SKIN, l);
        const bw = G(y - browY(x) + 0.001, 0.0048) * sst(cl((0.058 - Math.abs(x - 0.002)) / 0.012));
        if (bw > 0.35) { const st = 0.5 + 0.5 * Math.sin((x * 0.9 + (y - browY(x)) * 2.4) / 0.0021 * Math.PI * 2 + 3 * fb(x * 60, y * 60, 31)); c = mix(c, ramp3(BROW, l), cl((bw - 0.35) * 2.5) * (0.6 + 0.4 * st)); }
        if (pp.du > 0 && pp.du < 0.0017 && Math.abs(pp.e) < 0.98) c = mix(c, '#24120a', 0.85);
        if (pp.dl > 0 && pp.dl < 0.0011 && Math.abs(pp.e) < 0.92) c = mix(c, '#4a2818', 0.6); }
      // a faint cheek warmth, the grain showing through the thin paint
      c = mix(c, '#4e4234', 0.16 * (1 - grain(x, y)) ** 2); }
    // ice: a cool glaze everywhere, a grainy frost crust on what faces up
    c = mix(c, '#a8c2d2', 0.1); const up = V.dot(n, UPc), fr = cl((up - 0.6) / 0.18) * (0.45 + 0.55 * fb(x * 160, y * 160, 41));
    if (fr > 0.05) { c = mix(c, mix('#c6dcea', '#f4fbff', fb(x * 900, y * 900, 43)), cl(fr * 1.1)); }
    return c; };
  // ---- the walls: from the front edge back to a jagged broken back (z -0.05 +/-)
  const cen = OL.reduce((a, p) => [a[0] + p[0] / OL.length, a[1] + p[1] / OL.length], [0, 0]);
  const back = OL.map((p, i) => -0.05 + 0.007 * (hs(i, 3, 77) - 0.5) + 0.004 * Math.sin(i * 1.7));
  const walls = [];
  for (let i = 0; i < OL.length; i++) { const a = OL[i], b = OL[(i + 1) % OL.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let nx = dy / l, ny = -dx / l;
    if ((a[0] + b[0]) / 2 * nx + (a[1] + b[1]) / 2 * ny - (cen[0] * nx + cen[1] * ny) < 0) { nx = -nx; ny = -ny; }
    const n = Nw(nx, ny, 0); if (n[2] <= 0.02) continue;
    const zA = H(...a), zB = H(...b), zbA = back[i], zbB = back[(i + 1) % OL.length], ST = 1;
    for (let k = 0; k < ST; k++) { const t0 = k / ST, t1 = (k + 1) / ST, za0 = zA + (zbA - zA) * t0, za1 = zA + (zbA - zA) * t1, zb0 = zB + (zbB - zB) * t0, zb1 = zB + (zbB - zB) * t1;
      walls.push({ p: [M(a[0], a[1], za0), M(b[0], b[1], zb0), M(b[0], b[1], zb1), M(a[0], a[1], za1)], n, nl: [nx, ny], k, i, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (za0 + zb1) / 2] }); } }
  // one shade per facet (its lum on weathered oak), frost only on the top walls' facets that look well up (never on the
  // end walls, whose few upward facets read as stripes)
  const frosted = w => Math.abs(w.nl[0]) < 0.55 && w.nl[1] > 0 && V.dot(w.n, UPc) > 0.6;
  const wallCol = w => { const l = K.lumOf(w.n); let c = ramp3(OAK, l * 0.9);
    if (frosted(w)) c = mix(c, mix('#c4d8e6', '#eef6fb', cl(0.35 + 0.5 * (l - 0.4))), 0.9);
    return c; };
  // torn-oak texture on a wall facet: fibrous splits along the grain (the grain runs along x): on the end walls the
  // torn fibres run from the front edge back into the depth, on the top and bottom walls along the facet's length; each
  // split a dark line with a pale torn fibre beside it, of its own length, angle and width, few and irregular (F32)
  const wallTex = w => { if (frosted(w)) return ''; const pp = w.p.map(P), end = Math.abs(w.nl[0]) > 0.55, rr = K.rngOf(300 + w.i), n = 3 + Math.floor(rr() * 3); let g2 = '';
    const at = (u2, v2) => { const a2 = [pp[0][0] + (pp[1][0] - pp[0][0]) * u2, pp[0][1] + (pp[1][1] - pp[0][1]) * u2], b2 = [pp[3][0] + (pp[2][0] - pp[3][0]) * u2, pp[3][1] + (pp[2][1] - pp[3][1]) * u2]; return [a2[0] + (b2[0] - a2[0]) * v2, a2[1] + (b2[1] - a2[1]) * v2]; };
    for (let k = 0; k < n; k++) { const s0 = (k + 0.3 + rr() * 0.4) / n, len = 0.45 + rr() * 0.55, st = rr() * (1 - len), pts = [];
      for (let j = 0; j <= 6; j++) { const t = st + len * j / 6, wob = (rr() - 0.5) * 0.06; pts.push(end ? at(cl(s0 + wob), t) : at(t, cl(s0 + wob))); }
      g2 += `<path d="${SO.pd(pts, false)}" stroke="#120c08" stroke-width="${SO.w(1.4 + rr() * 1.4)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${SO.pd(pts.map(([x, y]) => [x + SO.w(1.4), y + SO.w(1.2)]), false)}" stroke="#b8ae9a" stroke-width="${SO.w(1)}" fill="none" stroke-linecap="round" opacity="0.6"/>`; }
    return `<g ${SO.clipTo(f, SO.pd(pp))}>${g2}</g>`; };
  // ---- the front mesh: a grid over the outline's box, cells kept where their centre is inside the outline
  const bx = [Math.min(...OL.map(p => p[0])), Math.max(...OL.map(p => p[0]))], by = [Math.min(...OL.map(p => p[1])), Math.max(...OL.map(p => p[1]))];
  const NX = 230, NY = 160, cells = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const x0 = bx[0] + (bx[1] - bx[0]) * i / NX, x1 = bx[0] + (bx[1] - bx[0]) * (i + 1) / NX, y0 = by[0] + (by[1] - by[0]) * j / NY, y1 = by[0] + (by[1] - by[0]) * (j + 1) / NY, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
    if (!inside(xm, ym)) { if (!inside(x0, y0) && !inside(x1, y1) && !inside(x0, y1) && !inside(x1, y0)) continue; }
    cells.push({ p: [FP(x0, y0), FP(x1, y0), FP(x1, y1), FP(x0, y1)].map(P), c: colAt(xm, ym) }); }
  const frontOut = OL.map(p => P(FP(...p))), frontD = SO.pd(frontOut);
  // ink underlay, walls, front
  let g = ''; for (const w of walls) g += `<path d="${SO.pd(w.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`;
  g += `<path d="${frontD}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(11)}" stroke-linejoin="round"/>`; f.raw(g);
  g = ''; for (const w of walls.sort((a, b) => a.p.reduce((s, p) => s + p[2], 0) - b.p.reduce((s, p) => s + p[2], 0))) { const c = wallCol(w); g += `<path d="${SO.pd(w.p.map(P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1.2)}" stroke-linejoin="round"/>` + wallTex(w); }
  f.raw(g);
  // splinters on the right wall: a few torn fibres standing out along the grain (x) from the wall's measured face, each its
  // own length, width and angle, a lit upper edge, few and irregular (F32)
  { const rw = walls.filter(w => w.nl[0] > 0.55 && w.n[2] > 0.1); let sg = '';
    for (const [yy, kk, L, wd2, ang] of [[-0.022, 0.35, 0.009, 0.0022, -0.12], [-0.006, 0.6, 0.006, 0.0016, 0.1], [0.026, 0.45, 0.011, 0.0024, 0.06], [0.03, 0.8, 0.005, 0.0014, -0.2]]) {
      let ex2 = -1; for (let i = 0; i < OL.length; i++) { const A2 = OL[i], B2 = OL[(i + 1) % OL.length]; if ((A2[1] - yy) * (B2[1] - yy) <= 0 && A2[1] !== B2[1]) ex2 = Math.max(ex2, A2[0] + (B2[0] - A2[0]) * (yy - A2[1]) / (B2[1] - A2[1])); }
      const z0 = H(ex2, yy) + (-0.05 - H(ex2, yy)) * kk, b0 = [ex2 - 0.001, yy, z0], tip = [ex2 + L * Math.cos(ang), yy + L * Math.sin(ang), z0 - L * 0.3];
      const pb = P(M(...b0)), pt = P(M(...tip)), dx = pt[0] - pb[0], dy = pt[1] - pb[1], l2 = Math.hypot(dx, dy) || 1, nx = -dy / l2, ny = dx / l2, hwp = wd2 * u / 2;
      const shp = [[pb[0] + nx * hwp, pb[1] + ny * hwp], [pb[0] + dx * 0.55 + nx * hwp * 0.6, pb[1] + dy * 0.55 + ny * hwp * 0.6], pt, [pb[0] + dx * 0.5 - nx * hwp * 0.7, pb[1] + dy * 0.5 - ny * hwp * 0.7], [pb[0] - nx * hwp, pb[1] - ny * hwp]];
      sg += `<path d="${SO.pd(shp)}" fill="${OAK[1]}" stroke="${INK}" stroke-width="${SO.w(2)}" stroke-linejoin="miter"/><path d="M${f1(shp[0][0])} ${f1(shp[0][1])} L${f1(shp[1][0])} ${f1(shp[1][1])} L${f1(pt[0])} ${f1(pt[1])}" stroke="${OAK[2]}" stroke-width="${SO.w(1.3)}" fill="none"/>`; }
    if (rw.length) f.raw(sg); }
  // frost grain on the iced top walls: small irregular crystals, pale lit and blue-grey shaded, scattered unevenly
  { let sp = ''; for (const w of walls) { if (!frosted(w)) continue; const pp = w.p.map(P); for (let k = 0; k < 14; k++) { const a = r(), b = r(), x = pp[0][0] * (1 - a) * (1 - b) + pp[1][0] * a * (1 - b) + pp[2][0] * a * b + pp[3][0] * (1 - a) * b, y = pp[0][1] * (1 - a) * (1 - b) + pp[1][1] * a * (1 - b) + pp[2][1] * a * b + pp[3][1] * (1 - a) * b, z = SO.w(0.8 + 1.8 * r() * r());
      sp += `<path d="M${f1(x - z)} ${f1(y)} L${f1(x)} ${f1(y - z * 0.8)} L${f1(x + z)} ${f1(y + z * 0.2)} L${f1(x + z * 0.1)} ${f1(y + z * 0.7)}Z" fill="${r() < 0.6 ? '#ffffff' : '#8aa6ba'}" opacity="0.85"/>`; } }
    f.raw(sp); }
  // the walls' back edge inked thin (the broken back), the paint's edge along the front a thin pale line
  { let e = ''; const byI = {}; walls.forEach(w => { (byI[w.i] = byI[w.i] || []).push(w); });
    for (const k of Object.keys(byI)) { const ws = byI[k].sort((a, b) => a.k - b.k), last = ws[ws.length - 1], first = ws[0];
      e += `<path d="M${P(last.p[3]).map(f1).join(' ')} L${P(last.p[2]).map(f1).join(' ')}" stroke="${INK}" stroke-width="${SO.w(4)}" stroke-linecap="round"/>`;
      e += `<path d="M${P(first.p[0]).map(f1).join(' ')} L${P(first.p[1]).map(f1).join(' ')}" stroke="#e8dcc4" stroke-width="${SO.w(2)}" stroke-linecap="round" opacity="0.8"/>`; }
    f.raw(e); }
  { const cid = SO.clipTo(f, frontD); let c2 = ''; for (const c of cells) c2 += `<path d="${SO.pd(c.p)}" fill="${c.c}" stroke="${c.c}" stroke-width="${SO.w(1.1)}" stroke-linejoin="round"/>`; f.raw(`<g ${cid}>${c2}</g>`); }
  f.raw(`<path d="${frontD}" fill="none" stroke="${INK}" stroke-width="${SO.w(4.5)}" stroke-linejoin="round"/>`);
  // ---- crazing: a few long hairline cracks along the grain, each wandering a little and breaking off (never dashes),
  // skipped over the iris
  { let cz = ''; for (const [x0, y0, L0, sd] of [[-0.064, 0.024, 0.05, 1], [-0.03, -0.022, 0.07, 2], [0.022, -0.034, 0.045, 3], [0.03, 0.03, 0.036, 4], [-0.06, -0.034, 0.03, 5], [0.044, 0.008, 0.026, 6], [-0.05, 0.012, 0.04, 7], [-0.02, 0.036, 0.05, 8], [0.006, -0.028, 0.05, 9], [0.024, 0.016, 0.03, 10], [-0.058, -0.016, 0.045, 11], [0.03, -0.018, 0.028, 12], [-0.012, -0.04, 0.04, 13]]) {
      const pts = []; for (let i = 0; i <= 24; i++) { const x = x0 + L0 * i / 24, y = y0 + 0.0016 * (fb(x * 30, sd * 3.7, 51) - 0.5) + 0.0006 * (hs(i, sd, 53) - 0.5); const pp = parts(x, y); if (!inside(x, y) || (pp.inA && pp.dI < IR + 0.001)) { if (pts.length > 2) cz += `<path d="${SO.pd(pts, false)}" stroke="#3a2a1c" stroke-width="${SO.w(1)}" fill="none" opacity="0.55"/>`; pts.length = 0; continue; } pts.push(P(FP(x, y, 0.0002))); }
      if (pts.length > 2) cz += `<path d="${SO.pd(pts, false)}" stroke="#3a2a1c" stroke-width="${SO.w(1)}" fill="none" opacity="0.55"/>`; }
    f.raw(`<g ${SO.clipTo(f, frontD)}>${cz}</g>`); }
  // ---- carved creases and lash lines over the paint (where the lid meets the ball the cut is deep and dark)
  { const ln = (fn, w, col, op, n = 40) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = fn(t); pts.push(P(FP(x, y, 0.0003))); } return `<path d="${SO.sm(pts, false)}" stroke="${col}" stroke-width="${SO.w(w)}" fill="none" stroke-linecap="round" opacity="${op}"/>`; };
    const xs = t => ec[0] - EW * 0.985 + 2 * EW * 0.985 * t;
    let s2 = ln(t => [xs(t), yU(xs(t)) - 0.0002], 4.6, '#120804', 0.95) + ln(t => [xs(t), yL(xs(t)) + 0.0002], 2.8, '#1e0e06', 0.85);
    s2 += ln(t => { const x = ec[0] - EW * 0.8 + 1.6 * EW * 0.8 * t; return [x, yU(x) + 0.0125]; }, 2, '#2a1a0e', 0.55);
    // the iris's carved edge
    s2 += ln(t => { const a = Math.PI * 2 * t; return [ic[0] + Math.cos(a) * IR, ic[1] + Math.sin(a) * IR]; }, 1.6, '#0a1218', 0.7, 60);
    f.raw(`<g ${SO.clipTo(f, frontD)}>${s2}</g>`);
    // a hard catch-light on the iced ball (upper left, under the lid), and a short sheen on the ball's white
    const cp = P(FP(ic[0] - 0.0052, ic[1] + 0.0044, 0.0004)); f.raw(`<path d="M${f1(cp[0] - SO.w(4))} ${f1(cp[1] + SO.w(2))} L${f1(cp[0] + SO.w(1))} ${f1(cp[1] - SO.w(3))} L${f1(cp[0] + SO.w(5))} ${f1(cp[1] - SO.w(1))} L${f1(cp[0] + SO.w(0.5))} ${f1(cp[1] + SO.w(3))}Z" fill="#ffffff"/>`);
    f.raw(ln(t => [ec[0] - 0.026 + 0.012 * t, 0.006 - 0.004 * t * t], 2.2, '#ffffff', 0.55)); }
  // ---- frost crust along the top's back edge (where the top walls end): lumpy, with thickness and a lit crest
  { const tops = walls.filter(w => frosted(w) && w.k === 0).sort((a, b) => a.mid[0] - b.mid[0]);
    for (const w of tops) { const a = P(w.p[3]), b = P(w.p[2]), n = 5, up = [], dn = [];
      for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, th = SO.w(3 + 4 * hs(k, w.i, 91)) * Math.sin(Math.PI * (0.15 + 0.7 * t)); up.push([x, y - th]); dn.push([x, y + SO.w(2.5)]); }
      f.raw(`<path d="${SO.sm([...up, ...dn.reverse()])}" fill="#dceaf2" stroke="#3e6078" stroke-width="${SO.w(1.8)}" stroke-linejoin="round"/><path d="${SO.sm(up.slice(1, -1).map(([x, y]) => [x, y + SO.w(1.6)]), false)}" stroke="#ffffff" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/>`); } }
  // ---- the nail: a square rusted shank out of the right wall near the back, running back and right, its tip bent down
  { const wi = walls.filter(w => w.nl[0] > 0.7); if (wi.length) { const ey = 0.0105, ez = -0.033; let ex = -1; for (let i = 0; i < OL.length; i++) { const A2 = OL[i], B2 = OL[(i + 1) % OL.length]; if ((A2[1] - ey) * (B2[1] - ey) <= 0 && A2[1] !== B2[1]) ex = Math.max(ex, A2[0] + (B2[0] - A2[0]) * (ey - A2[1]) / (B2[1] - A2[1])); } ex -= 0.0008; const E = M(ex, ey, ez);
      const path = [[ex, ey, ez], [ex + 0.008, ey - 0.001, ez - 0.007], [ex + 0.016, ey - 0.0022, ez - 0.014], [ex + 0.023, ey - 0.0036, ez - 0.02], [ex + 0.029, ey - 0.0056, ez - 0.025], [ex + 0.033, ey - 0.0078, ez - 0.028]];
      const hw = k => 0.0078 * Math.max(0.04, 1 - k);   // tapering steadily from the root to a point
      // where it comes out of the wall: a rust bleed centred on the shank's root, two short splits in the oak running
      // from it along the grain, and a dark ring of torn wood round the root (all drawn first: the shank lies over them)
      const ep = P(E), wc = walls.filter(w => w.nl[0] > 0.55).map(w => SO.pd(w.p.map(P))).join(' ');
      f.raw(`<g ${SO.clipTo(f, wc)}><path d="${SO.sm(Array.from({ length: 9 }, (_, k) => { const a = k / 9 * Math.PI * 2; return [ep[0] + Math.cos(a) * SO.w(15) * (0.7 + r() * 0.4), ep[1] + Math.sin(a) * SO.w(12) * (0.7 + r() * 0.4)]; }))}" fill="#5a2c12" opacity="0.65"/><path d="M${f1(ep[0])} ${f1(ep[1] - SO.w(4))} l${SO.w(-3)} ${SO.w(-16)} M${f1(ep[0] + SO.w(1))} ${f1(ep[1] + SO.w(5))} l${SO.w(2)} ${SO.w(14)}" stroke="#0e0804" stroke-width="${SO.w(2)}" stroke-linecap="round"/></g><path d="${SO.sm(Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2; return [ep[0] + SO.w(1) + Math.cos(a) * SO.w(8) * (0.85 + r() * 0.3), ep[1] + Math.sin(a) * SO.w(8) * (0.85 + r() * 0.3)]; }))}" fill="#140a04"/>`);
      let gq = ''; const faces = [];
      for (let s = 0; s < path.length - 1; s++) { const A = path[s], B = path[s + 1], d = V.norm(V.sub(B, A)), s1 = V.norm(V.cross(d, [0, 1, 0])), s2 = V.norm(V.cross(s1, d)), k0 = s / (path.length - 1), k1 = (s + 1) / (path.length - 1);
        for (const [ua, ub, nn] of [[s1, s2, s1], [s2, V.mul(s1, -1), s2], [V.mul(s1, -1), V.mul(s2, -1), V.mul(s1, -1)], [V.mul(s2, -1), s1, V.mul(s2, -1)]]) {
          const c0 = (p, k, a2, b2) => V.add(p, V.mul(V.add(a2, b2), hw(k) * 0.7071)), cn = (p, k, a2, b2) => V.add(p, V.mul(V.sub(b2, a2), hw(k) * 0.7071));
          const q4 = [M(...V.add(A, V.mul(V.add(ua, ub), -hw(k0) * 0.5))), M(...V.add(B, V.mul(V.add(ua, ub), -hw(k1) * 0.5)))];
          const pA0 = V.add(A, V.mul(V.sub(ua, ub), hw(k0) * 0.5)), pA1 = V.add(A, V.mul(V.add(ua, ub), hw(k0) * 0.5)), pB0 = V.add(B, V.mul(V.sub(ua, ub), hw(k1) * 0.5)), pB1 = V.add(B, V.mul(V.add(ua, ub), hw(k1) * 0.5));
          const n = Nw(...nn); if (n[2] <= 0) continue; faces.push({ p: [M(...pA0), M(...pB0), M(...pB1), M(...pA1)], n, s }); } }
      for (const fc of faces) gq += `<path d="${SO.pd(fc.p.map(P))}" fill="${INK}" stroke="${INK}" stroke-width="${SO.w(6)}" stroke-linejoin="round"/>`;
      for (const fc of faces.sort((a, b) => a.p.reduce((t, p) => t + p[2], 0) - b.p.reduce((t, p) => t + p[2], 0))) { const l = K.lumOf(fc.n);
        // dark forged iron, pre-compensated cool for the warm grade (never brown), a little rust only at the root
        let c = l > 0.55 ? mix('#363c46', '#8c96a2', (l - 0.55) / 0.45) : mix('#08090c', '#262a32', l / 0.55); if (fc.s === 0) c = mix(c, '#4a2410', 0.2);
        gq += `<path d="${SO.pd(fc.p.map(P))}" fill="${c}" stroke="${c}" stroke-width="${SO.w(1)}" stroke-linejoin="round"/>`; }
      // a hard highlight along the shank's lit edge
      const edge = path.map((p, k) => P(M(p[0] - 0.0005, p[1] + hw(k / (path.length - 1)) * 0.5, p[2] + 0.0005)));
      gq += `<path d="${SO.sm(edge.slice(0, -1), false)}" stroke="#f2f6fa" stroke-width="${SO.w(2)}" fill="none" stroke-linecap="round"/>`;
      f.raw(gq); } }
  // ---- icicles: straight down from the lowest measured points of the front edge, each its own length
  { const lows = frontOut.map((p, i) => ({ p, i })).sort((a, b) => b.p[1] - a.p[1]), pick = [];
    // 2-3 icicles clustered under the overhang: the lowest point of the front edge and the next low points within a
    // short reach of it on either side, spaced apart, each its own length
    const low0 = lows[0]; pick.push(low0); for (const c of lows) { if (pick.length >= 3) break; if (Math.abs(c.p[0] - low0.p[0]) < SO.w(95) && pick.every(o => Math.abs(o.p[0] - c.p[0]) > SO.w(30))) pick.push(c); }
    const Ls = [0.0145, 0.0072, 0.0102];
    pick.forEach((c, k) => { const t0 = c.p, Lp = Ls[k] * u, w = SO.w([10, 7, 8.5][k]), tip = [t0[0] + SO.w(1.5), t0[1] + Lp], gid = `rlfe${f.o.seed}_${k}`;
      f.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(t0[1])}" x2="0" y2="${f1(tip[1])}"><stop offset="0" stop-color="#f2f8fc"/><stop offset="0.5" stop-color="#bcd8e8"/><stop offset="1" stop-color="#86b4d0"/></linearGradient>`);
      const sides = [[t0[0] - w / 2, t0[1] - SO.w(4)], [t0[0] - w * 0.25, t0[1] + Lp * 0.4], tip, [t0[0] + w * 0.3, t0[1] + Lp * 0.35], [t0[0] + w / 2, t0[1] - SO.w(4)]];
      f.raw(`<path d="${SO.sm(sides)}" fill="url(#${gid})"/><path d="${SO.sm(sides, false)}" fill="none" stroke="#3e6078" stroke-width="${SO.w(2)}" stroke-linejoin="round"/><path d="M${f1(t0[0] - w * 0.15)} ${f1(t0[1])} L${f1(t0[0])} ${f1(t0[1] + Lp * 0.65)}" stroke="#fff" stroke-width="${SO.w(1.8)}" stroke-linecap="round"/>`); }); }
  return { noFx: true };
} });

module.exports = {};
