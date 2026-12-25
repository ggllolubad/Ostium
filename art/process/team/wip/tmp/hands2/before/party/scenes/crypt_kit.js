// Kit for the crypt beneath the church (rooms crypt_stair, crypt_vault; art brief 2026-12-03). Built on lik.js and
// battle_kit_g1 (required, not edited). The crypt's palette: warm candle amber on cool limestone grey-brown, bone,
// umber wood, iron; the abbey's red only on faded cloth. No world colours (no violet, no fire on the floor, no water).
//   lit(col, w, c)          tone a colour by how much warm candlelight (w) and cool daylight (c) reach it; else murk
//   candle(x, y, h, w, o)   a tallow candle: wax with runs and a puddle, wick, a warm two-tone flame (o.out: snuffed)
//   boneCourse(at, Ls, Lt)  an ossuary recess filled the monks' way: courses of long-bone ends, a row of skulls between
//   graveSlab(X, Z, ...)    a floor slab cut with a cross, the abbey seal or worn lettering
//   pool, veils             stepped light on the floor; stepped darkness from the frame edges cut back round the lights
//   props                   lidLeaning, boneHeap, candleTree, pot, shards, rack, cart, spade, cage, sacks, coil, altar,
//                           effigy, lamp; framing: newel, rope, columnBase, column, hangLantern, hangRope, censer, webs
'use strict';
const fs = require('fs'), path = require('path');
module.exports = function (S, G) {
  const { P, K, sc, pp, p2, f1, INK, raw, cel, hatch3, mix, R, glow, smooth, chip, tone, ashlar } = S;
  const { line } = G;
  const MURK = '#0d0a07', LIME = '#8a8070', LIMED = '#5e564a', BONE = '#d2c4a0', WAX = '#e0d2ac', AMBER = '#ffb050',
    DAY = '#cfdce0', RED = '#83321f', IRON = '#3a3632', WOOD = '#6e4e32', GILT = '#a8873e';
  const lit = (col, w, c = 0) => mix(mix(mix(col, MURK, 0.62), mix(col, '#ffe0a8', 0.18), Math.min(1, w * 1.15)), mix(col, DAY, 0.3), Math.min(0.9, c));
  const blob = (x, y, rx, ry, n = 10, j = 0.2) => { const p = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283, m = 1 - j / 2 + R() * j; p.push([x + Math.cos(a) * rx * m, y + Math.sin(a) * ry * m]); } return p; };
  const fillP = (q, col, op = 1) => `<path d="${p2(q)}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const fillS = (q, col, op = 1) => `<path d="${smooth(q, true, 0.55)}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const inkS = (q, w = 1, op = 1) => `<path d="${smooth(q, true, 0.55)}" fill="none" stroke="${INK}" stroke-width="${f1(w)}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const pl = (pts, w, col = INK, op = 1, cap = 'round') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="${cap}" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;

  // ---- flame: an outer amber tongue, a pale core, a blue root; a small hot glow
  function flame(x, y, h, w, o = {}) {
    const lean = o.lean ?? (R() - 0.5) * 0.25;
    const tip = [x + lean * h, y - h];
    const outer = [[x - w * 0.5, y - h * 0.12], [x - w * 0.55, y - h * 0.38], [x - w * 0.2, y - h * 0.78], tip, [x + w * 0.3, y - h * 0.7], [x + w * 0.55, y - h * 0.36], [x + w * 0.45, y - h * 0.1], [x, y + h * 0.04]];
    const core = [[x - w * 0.24, y - h * 0.12], [x - w * 0.22, y - h * 0.4], [x + lean * h * 0.5, y - h * 0.68], [x + w * 0.22, y - h * 0.36], [x + w * 0.2, y - h * 0.1], [x, y]];
    let s = `<g class="em">` + fillS(outer, '#f0a040') + fillS(core, '#fff2c0') + `<ellipse cx="${f1(x)}" cy="${f1(y - h * 0.04)}" rx="${f1(w * 0.18)}" ry="${f1(h * 0.08)}" fill="#6a8ab0" opacity="0.7"/>` + `</g>`;
    if (o.glow !== false) s += glow(x, y - h * 0.45, h * 2.2, h * 1.8, AMBER, o.gop ?? 0.4);
    return s;
  }
  // ---- a tallow candle: x, y the foot; h height, w half width (px)
  function candle(x, y, h, w, o = {}) {
    const Z = o.Z || 8, wax = o.wax || WAX, lean = o.lean || 0;
    const top = y - h;
    const body = [[x - w, y], [x + w, y], [x + w * 0.92 + lean, top + w * 0.3], [x + w * 0.4 + lean, top], [x - w * 0.5 + lean, top + w * 0.25], [x - w * 0.9 + lean, top + w * 0.5]];
    let s = fillS(blob(x + w * 0.2, y + w * 0.15, w * 2.3, w * 0.55, 9, 0.35), mix(wax, '#3a2a1a', 0.25)) + inkS(blob(x + w * 0.2, y + w * 0.15, w * 2.3, w * 0.55, 9, 0.35), Math.max(0.4, w * 0.15), 0.6);
    s += cel(body, { Z, fill: wax, band: Math.max(0.6, w * 0.55), inkW: Math.max(0.4, w * 0.22), heavy: Math.max(0.6, w * 0.3) });
    // runs of wax down the side, one long one
    for (let k = 0; k < 2 + (h > w * 6 ? 1 : 0); k++) { const dx = (R() - 0.3) * w * 1.5, len = h * (0.2 + R() * 0.6); s += pl([[x + dx, top + w * 0.4], [x + dx + (R() - 0.5) * w * 0.3, top + len]], Math.max(0.8, w * 0.45), mix(wax, '#fff8e0', 0.35), 0.9) + pl([[x + dx + w * 0.2, top + w * 0.4], [x + dx + w * 0.25, top + len]], Math.max(0.3, w * 0.12), INK, 0.4); }
    s += pl([[x + lean * 0.8, top + w * 0.2], [x + lean, top - w * 0.6]], Math.max(0.5, w * 0.18), '#1a120a');
    if (!o.out) s += flame(x + lean, top - w * 0.5, Math.max(4, w * 4.2), Math.max(2.5, w * 1.7), { gop: o.gop });
    return s;
  }
  // ---- a skull seen from the front, lit from the upper left
  function skull(x, y, r, col) {
    const cr = [[x - r, y + r * 0.15], [x - r * 0.95, y - r * 0.45], [x - r * 0.5, y - r * 0.92], [x + r * 0.3, y - r * 0.95], [x + r * 0.9, y - r * 0.5], [x + r, y + r * 0.15], [x + r * 0.6, y + r * 0.55], [x + r * 0.45, y + r * 0.85], [x - r * 0.45, y + r * 0.85], [x - r * 0.6, y + r * 0.55]];
    let s = `<path d="${smooth(cr, true, 0.5)}" fill="${col}" stroke="${INK}" stroke-width="${f1(Math.max(0.4, r * 0.11))}"/>`;
    if (r < 1.6) return s;
    s += `<path d="${smooth([[x + r * 0.1, y - r * 0.9], [x + r * 0.85, y - r * 0.45], [x + r * 0.95, y + r * 0.15], [x + r * 0.6, y + r * 0.5], [x + r * 0.4, y - r * 0.1]], true, 0.5)}" fill="${mix(col, '#1a120a', 0.35)}"/>`;
    s += `<ellipse cx="${f1(x - r * 0.38)}" cy="${f1(y + r * 0.08)}" rx="${f1(r * 0.27)}" ry="${f1(r * 0.24)}" fill="${INK}"/><ellipse cx="${f1(x + r * 0.38)}" cy="${f1(y + r * 0.08)}" rx="${f1(r * 0.26)}" ry="${f1(r * 0.24)}" fill="${INK}"/>`;
    s += `<path d="M${f1(x)} ${f1(y + r * 0.3)} l${f1(-r * 0.1)} ${f1(r * 0.24)} l${f1(r * 0.2)} 0 Z" fill="${INK}"/>`;
    if (r > 3.5) { s += pl([[x - r * 0.42, y + r * 0.66], [x + r * 0.42, y + r * 0.66]], Math.max(0.4, r * 0.06), INK, 0.8); for (let k = 0; k < 5; k++) s += pl([[x - r * 0.3 + k * r * 0.15, y + r * 0.58], [x - r * 0.3 + k * r * 0.15, y + r * 0.78]], Math.max(0.3, r * 0.04), INK, 0.7);
      s += pl([[x - r * 0.75, y - r * 0.55], [x - r * 0.35, y - r * 0.82]], Math.max(0.5, r * 0.08), mix(col, '#fff8e0', 0.5), 0.7); }
    return s;
  }
  // ---- an ossuary recess filled the monks' way: courses of long-bone ends (paired knobs), skull rows at the given heights
  // (fractions of Lt); at(s,t) the recess plane; o.shade(col, X, Y, Z)
  function boneCourse(at, Ls, Lt, o = {}) {
    let s = ''; let t = 0.03;
    const skRows = (o.skulls || [0.6]).map(v => v * Lt);
    while (t < Lt - 0.05) {
      const isSk = skRows.some(v => Math.abs(v - t) < 0.08), h = isSk ? 0.2 : 0.1;
      let u = 0.04 + R() * 0.03;
      while (u < Ls - 0.05) {
        const p = at(u, t + h / 2), [x, y] = P(...p), k = K(p[2]) * (o.side ? 0.85 : 1), col = mix(o.shade(tone(BONE, 0.22), ...p), '#2a1c10', o.dim || 0);
        if (isSk) { s += skull(x, y, k * 0.085, col); u += 0.2 + R() * 0.02; }
        else { const r = k * 0.034 * (0.85 + R() * 0.35); s += `<ellipse cx="${f1(x - r * 0.5)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.9)}" fill="${col}" stroke="${INK}" stroke-width="0.6"/><ellipse cx="${f1(x + r * 0.5)}" cy="${f1(y + r * 0.12)}" rx="${f1(r * 0.95)}" ry="${f1(r * 0.85)}" fill="${col}" stroke="${INK}" stroke-width="0.6"/><path d="M${f1(x - r * 0.3)} ${f1(y + r * 0.2)} q${f1(r * 0.3)} ${f1(r * 0.3)} ${f1(r * 0.7)} 0" stroke="${INK}" stroke-width="0.4" fill="none" opacity="0.6"/>`; u += 0.09 + R() * 0.02; }
      }
      t += h + 0.012;
    }
    // the recess's own shadow: heavier at the top under the lintel and on the right
    s += hatch3(at, 0, Ls, Lt * 0.7, Lt, 0.8, { op: 0.4, ragged: 0.3 }) + hatch3(at, Ls * 0.75, Ls, 0, Lt, -0.8, { op: 0.3, ragged: 0.3 });
    return s;
  }
  // ---- a grave slab in the floor: cut border, a cross, the abbey seal (a ring with a key) or worn lettering
  function graveSlab(X, Z, w, d, kind, shade) {
    const q = [P(X - w / 2, 0.006, Z - d / 2), P(X + w / 2, 0.006, Z - d / 2), P(X + w / 2, 0.006, Z + d / 2), P(X - w / 2, 0.006, Z + d / 2)];
    const col = shade(mix(LIME, '#c8bca0', 0.12), X, 0, Z);
    let s = cel(chip(q, 0.25), { Z, fill: col, band: 1, tex: 'url(#mottle)', texOp: 0.45 });
    const at = (u, v) => P(X + u * w, 0.007, Z + v * d), cut = mix(col, INK, 0.75), lw = Math.max(0.9, K(Z) * 0.014);
    s += `<path d="${p2([at(-0.42, -0.45), at(0.42, -0.45), at(0.42, 0.45), at(-0.42, 0.45)])}" fill="none" stroke="${cut}" stroke-width="${f1(lw)}"/>`;
    if (kind === 'cross') s += pl([at(0, -0.36), at(0, 0.32)], lw * 1.6, cut) + pl([at(-0.24, 0.12), at(0.24, 0.12)], lw * 1.6, cut);
    else if (kind === 'seal') { const c = at(0, 0.05), rx = Math.abs(at(0.28, 0)[0] - at(0, 0)[0]), ry = Math.abs(at(0, 0.18)[1] - at(0, 0)[1]); s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${cut}" stroke-width="${f1(lw * 1.3)}"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx * 0.7)}" ry="${f1(ry * 0.7)}" fill="none" stroke="${cut}" stroke-width="${f1(lw * 0.8)}"/>` + pl([at(-0.12, 0.05), at(0.1, 0.05)], lw * 1.4, cut) + pl([at(0.1, 0.05), at(0.1, 0.13)], lw * 1.2, cut) + `<ellipse cx="${f1(at(-0.15, 0.05)[0])}" cy="${f1(at(-0.15, 0.05)[1])}" rx="${f1(rx * 0.16)}" ry="${f1(ry * 0.2)}" fill="none" stroke="${cut}" stroke-width="${f1(lw)}"/>`; }
    else for (let k = 0; k < 4; k++) { const v = -0.3 + k * 0.16; let u = -0.32; while (u < 0.3) { const l = 0.03 + R() * 0.05; if (R() > 0.25) s += pl([at(u, v), at(u + l, v)], lw * 1.1, cut, 0.55 + R() * 0.3); u += l + 0.02; } }
    s += `<path d="${p2(q)}" fill="#a8987a" opacity="0.06"/>`;
    return s;
  }
  // ---- stepped light on the floor round a light
  function pool(X, Z, r, col, op = 0.08) {
    let s = '';
    for (const [k, o] of [[1, op * 0.7], [0.68, op], [0.4, op * 1.25]]) { const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, m = 0.85 + R() * 0.25; pts.push(P(X + Math.cos(a) * r * k * m, 0.004, Z + Math.sin(a) * r * k * 0.5 * m)); } s += `<path d="${smooth(pts, true, 0.6)}" fill="${col}" opacity="${f1(o)}"/>`; }
    return `<g class="glow">${s}</g>`;
  }
  // ---- darkness: stepped murk veils over the whole frame, each cut back in a ragged disc round every light
  function veils(lights, steps0) {
    let s = '';
    // each step split in three finer ones (same total darkness), so the cut edges read as a falloff, not a hard disc
    const steps = []; steps0.forEach(([op, reach], i) => { const nx = steps0[i + 1] ? steps0[i + 1][1] : reach * 0.7; for (let k = 0; k < 3; k++) steps.push([1 - Math.pow(1 - op, 1 / 3), reach + (nx - reach) * (k / 3) * 0.9 + (reach - nx) * 0.25]); });
    for (const [op, reach] of steps) {
      let holes = '';
      for (const [X, Y, Z, I, r] of lights) { const [cx, cy] = P(X, Y, Z), rr = K(Z) * r * reach * Math.sqrt(I) * 0.55; const pts = []; for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283, m = 0.85 + R() * 0.28; pts.push([cx + Math.cos(a) * rr * m * 1.3, cy + Math.sin(a) * rr * m * 0.85]); } holes += ' ' + smooth(pts, true, 0.6); }
      s += `<path fill-rule="evenodd" d="M-20 -20 H${S.W + 20} V${S.H + 20} H-20 Z${holes}" fill="${MURK}" opacity="${op}"/>`;
    }
    return s;
  }
  // ---- box helper on world coordinates: front and top faces (and the right side if visible)
  const boxF = (x0, x1, y0, y1, z0, z1, col, o = {}) => {
    const Z = (z0 + z1) / 2; let s = '';
    const fr = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)];
    if (y1 < 1.2) s += cel([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], { Z, fill: mix(col, '#f0e0c0', 0.12), band: 1, tex: o.tex, texOp: 0.4 });
    if (x0 > 0) s += cel([P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)], { Z, fill: mix(col, INK, 0.3), band: 1 });
    if (x1 < 0) s += cel([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], { Z, fill: mix(col, INK, 0.3), band: 1 });
    s += cel(fr, { Z, fill: col, band: 1.2, tex: o.tex, texOp: 0.45 });
    return s;
  };
  // ---- props (mid layers)
  function lidLeaning(X, Z, shade) {
    // a coffin-shaped slab standing on its foot end against the right wall, leaning back, the cross in low relief
    const y0 = 0, y1 = 2.0, w0 = 0.32, w1 = 0.42, lean = 0.32;
    const q = [P(X - w0, y0, Z), P(X + w0, y0, Z), P(X + w1 + lean, y1 * 0.7, Z + 0.2), P(X + w0 * 0.8 + lean * 1.4, y1, Z + 0.3), P(X - w0 * 0.8 + lean * 1.4, y1, Z + 0.3), P(X - w1 + lean, y1 * 0.7, Z + 0.2)];
    const col = mix(shade(LIMED, X, 1, Z), MURK, 0.2);
    let s = cel(chip(q, 0.35), { Z, fill: col, band: 2, tex: 'url(#mottle)', texOp: 0.5 });
    const a = (u, v) => { const yy = v * y1; const xm = X + lean * (yy / y1) * 1.2; return P(xm + u * (w0 + (w1 - w0) * Math.min(1, v / 0.7)), yy, Z + v * 0.3); };
    s += pl([a(0, 0.15), a(0, 0.9)], K(Z) * 0.07, mix(col, '#fff4dc', 0.15)) + pl([a(-0.55, 0.62), a(0.55, 0.62)], K(Z) * 0.07, mix(col, '#fff4dc', 0.15));
    s += pl([a(0.06, 0.15), a(0.06, 0.9)], K(Z) * 0.02, INK, 0.6) + pl([a(-0.55, 0.6), a(0.55, 0.6)], K(Z) * 0.02, INK, 0.6);
    s += hatch3((u, v) => [X + u, v, Z], 0.05, w1 + lean, 0, y1, 0.8, { op: 0.35 });
    // the missing corner, chipped off and lying at its foot
    const c = P(X + w0 + 0.15, 0, Z - 0.2); s += cel(chip([[c[0], c[1]], [c[0] + K(Z) * 0.16, c[1] - K(Z) * 0.02], [c[0] + K(Z) * 0.12, c[1] - K(Z) * 0.09], [c[0] + K(Z) * 0.02, c[1] - K(Z) * 0.07]], 0.3), { Z, fill: col, band: 1 });
    s += `<ellipse cx="${f1(P(X + 0.1, 0, Z)[0])}" cy="${f1(P(X, 0, Z)[1] + 1)}" rx="${f1(K(Z) * 0.5)}" ry="${f1(K(Z) * 0.05)}" fill="#000" opacity="0.35"/>`;
    return s;
  }
  function boneHeap(X, Z, w, h, shade) {
    const hp = []; for (let k = 0; k <= 14; k++) { const t = k / 14; hp.push(P(X - w / 2 + w * t, Math.max(0, Math.sin(t * Math.PI) * h * (1 - 0.3 * t)) + (R() - 0.5) * h * 0.08, Z - Math.sin(t * Math.PI) * w * 0.12)); }
    const d = smooth([P(X - w / 2 - 0.2, 0, Z), ...hp, P(X + w / 2 + 0.2, 0, Z)], true, 0.4);
    let s = `<path d="${d}" fill="#1e1810" stroke="${INK}" stroke-width="1.2"/>`;
    const items = [];
    for (let k = 0; k < 46; k++) { const t = R(), Xb = X - w / 2 + w * t, Yb = R() * Math.max(0.04, Math.sin(t * Math.PI) * h * 0.95), Zb = Z - R() * 0.3; items.push([Xb, Yb, Zb, R() < 0.22]); }
    items.sort((a, b) => a[1] - b[1]);
    for (const [Xb, Yb, Zb, isSk] of items) { const [x, y] = P(Xb, Yb, Zb), k = K(Zb), col = shade(tone(BONE, 0.25), Xb, Yb, Zb);
      if (isSk) s += skull(x, y, k * 0.085, col);
      else { const l = k * (0.22 + R() * 0.2), a = (R() - 0.5) * 1.6, dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, bw = Math.max(1.4, k * 0.04);
        s += pl([[x - dx, y - dy], [x + dx, y + dy]], bw + 1.2, INK) + pl([[x - dx, y - dy], [x + dx, y + dy]], bw, col);
        for (const sg of [-1, 1]) s += `<ellipse cx="${f1(x + sg * dx)}" cy="${f1(y + sg * dy)}" rx="${f1(bw * 0.9)}" ry="${f1(bw * 0.75)}" fill="${col}" stroke="${INK}" stroke-width="0.6"/>`; } }
    s += `<path d="${d}" fill="${S.hatchA(Z)}" opacity="0.25"/>`;
    return s;
  }
  function candleTree(X, Z, shade) {
    const a = P(X, 0, Z), b = P(X, 1.45, Z), k = K(Z);
    let s = `<ellipse cx="${f1(a[0])}" cy="${f1(a[1] + 1)}" rx="${f1(k * 0.35)}" ry="${f1(k * 0.04)}" fill="#000" opacity="0.4"/>`;
    for (const dx of [-0.24, 0.2, 0.02]) s += pl([[a[0] + dx * k, a[1]], [a[0], a[1] - k * 0.16]], Math.max(2.4, k * 0.035), INK) + pl([[a[0] + dx * k, a[1]], [a[0], a[1] - k * 0.16]], Math.max(1.2, k * 0.02), IRON);
    s += pl([a, b], Math.max(3, k * 0.05), INK) + pl([a, b], Math.max(1.6, k * 0.03), IRON) + pl([[a[0] - k * 0.01, a[1] - k * 0.2], [b[0] - k * 0.01, b[1]]], 0.8, '#8a8070', 0.6);
    // branches: two scrolls each side and the crown, each with a drip pan and a candle
    const cups = [[-0.42, 1.12], [-0.22, 1.28], [0, 1.45], [0.22, 1.28], [0.42, 1.12]];
    for (const [dx, y] of cups) { const c = P(X + dx, y, Z); if (dx) s += `<path d="M${f1(b[0])} ${f1(P(X, 0.95, Z)[1])} Q${f1(c[0])} ${f1(P(X, 0.95, Z)[1])} ${f1(c[0])} ${f1(c[1])}" stroke="${INK}" stroke-width="${f1(Math.max(2.2, k * 0.03))}" fill="none"/><path d="M${f1(b[0])} ${f1(P(X, 0.95, Z)[1])} Q${f1(c[0])} ${f1(P(X, 0.95, Z)[1])} ${f1(c[0])} ${f1(c[1])}" stroke="${IRON}" stroke-width="${f1(Math.max(1.1, k * 0.017))}" fill="none"/>`;
      s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(k * 0.055)}" ry="${f1(k * 0.015)}" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/>`;
      s += candle(c[0], c[1] - 1, k * (0.1 + R() * 0.1), k * 0.022, { Z, gop: 0.3 }); }
    s += glow(b[0], b[1] + k * 0.1, k * 1.5, k * 1.1, AMBER, 0.28);
    return s;
  }
  function pot(X, Z, r, shade, o = {}) {
    const [x, y] = P(X, 0, Z), k = K(Z) * r, col = shade('#7a5a3e', X, 0.2, Z);
    let s = `<ellipse cx="${f1(x)}" cy="${f1(y + 1)}" rx="${f1(k * 0.9)}" ry="${f1(k * 0.14)}" fill="#000" opacity="0.4"/>`;
    if (o.tipped) { const body = [[x - k * 0.9, y - k * 0.1], [x - k * 0.7, y - k * 0.75], [x + k * 0.3, y - k * 0.85], [x + k * 0.8, y - k * 0.6], [x + k * 1.1, y - k * 0.55], [x + k * 1.15, y - k * 0.15], [x + k * 0.8, y - k * 0.1], [x + k * 0.3, y + k * 0.02]];
      s += cel(body, { Z, fill: col, band: k * 0.18, tex: 'url(#mottle)', texOp: 0.5 }) + `<ellipse cx="${f1(x + k * 1.1)}" cy="${f1(y - k * 0.35)}" rx="${f1(k * 0.12)}" ry="${f1(k * 0.22)}" fill="#120c08" stroke="${INK}" stroke-width="1"/>` + pl([[x - k * 0.5, y - k * 0.6], [x + k * 0.5, y - k * 0.72]], k * 0.04, mix(col, '#e8d0b0', 0.4), 0.6); return s; }
    const body = [[x - k * 0.45, y], [x - k * 0.8, y - k * 0.5], [x - k * 0.7, y - k * 1.0], [x - k * 0.35, y - k * 1.2], [x + k * 0.35, y - k * 1.2], [x + k * 0.7, y - k * 1.0], [x + k * 0.8, y - k * 0.5], [x + k * 0.45, y]];
    if (o.broken) { body.splice(4, 2, [x + k * 0.1, y - k * 0.9], [x + k * 0.3, y - k * 1.05], [x + k * 0.5, y - k * 0.7], [x + k * 0.75, y - k * 0.75]); }
    s += cel(body, { Z, fill: col, band: k * 0.2, tex: 'url(#mottle)', texOp: 0.5 }) + `<ellipse cx="${f1(x - k * 0.1)}" cy="${f1(y - k * 1.2)}" rx="${f1(k * 0.32)}" ry="${f1(k * 0.08)}" fill="#120c08"/>`;
    s += pl([[x - k * 0.7, y - k * 0.7], [x + k * 0.6, y - k * 0.66]], k * 0.04, mix(col, '#1a120a', 0.5), 0.7);
    return s;
  }
  function shards(X, Z, shade) { let s = ''; for (let k = 0; k < 6; k++) { const [x, y] = P(X + (R() - 0.5) * 0.9, 0, Z + (R() - 0.5) * 0.3), r = K(Z) * (0.03 + R() * 0.04); s += cel(chip([[x - r, y], [x + r, y - r * 0.2], [x + r * 0.6, y - r * 0.6], [x - r * 0.5, y - r * 0.4]], 0.3), { Z, fill: shade('#7a5a3e', X, 0, Z), band: 0.8, inkW: 0.6 }); } return s; }
  // ---- framing (fore)
  function newel(x0, x1, H, col) {
    // the stair's balustrade end: the low handrail wall coming down from the upper left onto a squat newel post with a
    // moulded cap and a ball finial; worn, the cap's lit edge catching the candles
    const wall = [[-20, 90], [x1 - 14, 224], [x1 - 14, 250], [-20, 140]];
    let s = cel(wall, { Z: 3, fill: mix(col, '#2a2218', 0.3), band: 5, tex: 'url(#mottle)', texOp: 0.4 }) + `<path d="${p2(wall)}" fill="${S.hatchA(3)}" opacity="0.45"/>`;
    s += pl([[-20, 88], [x1 - 14, 222]], 2.2, '#5a4a36', 0.7);
    s += cel([[x0 - 10, H + 4], [x0 - 10, 262], [x1 - 4, 262], [x1 - 4, H + 4]], { Z: 3, fill: col, band: 9, tex: 'url(#mottle)', texOp: 0.45 });
    s += `<path d="M${x0 + 40} ${H + 4} L${x0 + 40} 262 L${x1 - 4} 262 L${x1 - 4} ${H + 4} Z" fill="${S.hatchA(3)}" opacity="0.5"/>`;
    s += cel([[x0 - 14, 262], [x1 + 4, 262], [x1, 248], [x0 - 10, 248]], { Z: 3, fill: mix(col, '#3a3024', 0.45), band: 3 });
    s += cel([[x0 - 6, 248], [x1 - 6, 248], [x1 - 14, 236], [x0 + 2, 236]], { Z: 3, fill: mix(col, '#3a3024', 0.3), band: 3 });
    const bx = (x0 + x1) / 2 - 6; s += `<ellipse cx="${bx}" cy="222" rx="22" ry="17" fill="${mix(col, '#3a3024', 0.35)}" stroke="${INK}" stroke-width="2.4"/><path d="M${bx - 14} 214 Q${bx - 6} 206 ${bx + 4} 207" stroke="#6a5a44" stroke-width="2" fill="none" opacity="0.7"/><ellipse cx="${bx}" cy="236" rx="12" ry="4" fill="${INK}"/>`;
    for (let y = 290; y < H; y += 40 + R() * 10) s += pl([[x0 - 10, y], [x1 - 4, y - 2]], 1.4, INK, 0.7);
    s += pl([[x0 - 4, 252], [x1 - 6, 252]], 1.6, '#5a4c3a', 0.55);
    return s;
  }
  function rope(pts, w, col) { return `<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round"/><path d="${smooth(pts, false, 0.5)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="${smooth(pts, false, 0.5)}" fill="none" stroke="#4a3a26" stroke-width="${w * 0.6}" stroke-dasharray="3 4" stroke-linecap="round" opacity="0.8"/>`; }
  function columnBase(x0, x1, H, col) {
    let s = cel([[x0 + 14, -10], [x1, -10], [x1, H - 70], [x0 + 14, H - 70]], { Z: 3, fill: col, band: 10, tex: 'url(#mottle)', texOp: 0.45 });
    s += `<path d="M${x0 + 40} -10 L${x1} -10 L${x1} ${H - 70} L${x0 + 40} ${H - 70} Z" fill="${S.hatchA(3)}" opacity="0.55"/>`;
    s += cel([[x0, H - 70], [x1, H - 70], [x1, H - 44], [x0 - 4, H - 44]], { Z: 3, fill: mix(col, '#3a3024', 0.3), band: 6 });     // the torus
    s += cel([[x0 - 14, H - 44], [x1, H - 44], [x1, H + 6], [x0 - 14, H + 6]], { Z: 3, fill: col, band: 6 });                      // the plinth
    s += pl([[x0 + 22, -10], [x0 + 22, H - 72]], 2, '#4a3e30', 0.6) + pl([[x0 + 2, H - 66], [x0 + 40, H - 68]], 1.6, '#5a4c3a', 0.6);
    for (let y = 40; y < H - 80; y += 70 + R() * 20) s += pl([[x0 + 14, y], [x1, y + 4]], 1.4, INK, 0.6);
    return s;
  }
  function hangLantern(x, y0, len, lit) {
    let s = '';
    for (let y = y0; y < y0 + len - 30; y += 9) s += `<ellipse cx="${x}" cy="${y + 4}" rx="2.6" ry="4.4" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${x}" cy="${y + 4}" rx="2.6" ry="4.4" fill="none" stroke="#3a342c" stroke-width="1.1"/>`;
    const t = y0 + len - 30;
    s += cel([[x - 6, t], [x + 6, t], [x + 12, t + 8], [x - 12, t + 8]], { Z: 3, fill: '#2a2420', band: 2 });
    s += `<path d="M${x - 11} ${t + 8} L${x + 11} ${t + 8} L${x + 9} ${t + 30} L${x - 9} ${t + 30} Z" fill="${lit ? '#c88a40' : '#1a1410'}" stroke="${INK}" stroke-width="2"/>`;
    if (lit) s += `<g class="em"><ellipse cx="${x}" cy="${t + 20}" rx="4" ry="6" fill="#fff0b0"/></g>` + glow(x, t + 20, 60, 50, AMBER, 0.35);
    for (const dx of [-9, -3, 3, 9]) s += pl([[x + dx * 0.95, t + 8], [x + dx * 0.85, t + 30]], 1.8, INK);
    s += cel([[x - 12, t + 30], [x + 12, t + 30], [x + 9, t + 36], [x - 9, t + 36]], { Z: 3, fill: '#2a2420', band: 2 });
    return s;
  }
  function hangRope(x, y0, len) {
    const pts = [[x, y0 - 5], [x + 3, y0 + len * 0.4], [x - 2, y0 + len * 0.8], [x + 1, y0 + len]];
    let s = rope(pts, 4.4, '#3a2c1e');
    const k = [x + 1, y0 + len * 0.72]; s += `<ellipse cx="${f1(k[0])}" cy="${f1(k[1])}" rx="7" ry="8" fill="#3a2c1e" stroke="${INK}" stroke-width="2"/>` + pl([[k[0] - 5, k[1] - 3], [k[0] + 5, k[1] + 2]], 1.2, INK, 0.7) + pl([[x + 1, y0 + len], [x - 3, y0 + len + 12]], 3, '#3a2c1e') + pl([[x + 1, y0 + len], [x + 5, y0 + len + 10]], 2.6, '#3a2c1e');
    return s;
  }

  // ---- a squat round pier, drum shaded as a cylinder (lit left, crosshatched right), cushion capital, square base
  function pier(X, Z, r, h, col, o = {}) {
    const a = P(X - r, 0, Z), b = P(X + r, h, Z), w = b[0] - a[0];
    let s = cel([[a[0], b[1]], [b[0], b[1]], [b[0], a[1]], [a[0], a[1]]], { Z, fill: col, band: w * 0.16, tex: 'url(#mottle)', texOp: 0.5 });
    s += fillP([[a[0] + w * 0.1, b[1]], [a[0] + w * 0.32, b[1]], [a[0] + w * 0.32, a[1]], [a[0] + w * 0.1, a[1]]], mix(col, '#f0e2c0', 0.22), 0.6);
    s += `<path d="${p2([[a[0] + w * 0.55, b[1]], [b[0], b[1]], [b[0], a[1]], [a[0] + w * 0.55, a[1]]])}" fill="${S.hatchA(Z)}" opacity="0.5"/><path d="${p2([[a[0] + w * 0.76, b[1]], [b[0], b[1]], [b[0], a[1]], [a[0] + w * 0.76, a[1]]])}" fill="${S.hatchB(Z)}" opacity="0.45"/>`;
    for (let y = 0.3; y < h - 0.25; y += 0.3 + R() * 0.08) { const p0 = P(X - r, y, Z), p1 = P(X + r, y, Z); s += `<path d="M${f1(p0[0])} ${f1(p0[1])} Q${f1((p0[0] + p1[0]) / 2)} ${f1(p0[1] + w * 0.1)} ${f1(p1[0])} ${f1(p1[1])}" stroke="${INK}" stroke-width="${f1(Math.max(0.5, S.inkW(Z) * 0.6))}" fill="none" opacity="0.7"/>`; }
    // cushion capital: a square block whose lower face rounds down onto the drum, an abacus slab on top
    const k0 = P(X - r * 1.45, h + 0.34, Z - 0.1), k1 = P(X + r * 1.45, h, Z - 0.1);
    s += cel([[k0[0], k0[1]], [k1[0], k0[1]], [k1[0], k1[1] - w * 0.08], [b[0], k1[1] + w * 0.06], [(a[0] + b[0]) / 2, k1[1] + w * 0.16], [a[0], k1[1] + w * 0.06], [k0[0], k1[1] - w * 0.08]], { Z, fill: mix(col, '#2a2420', 0.15), band: 2, tex: 'url(#mottle)', texOp: 0.45 });
    s += pl([[(a[0] + b[0]) / 2, k1[1] + w * 0.15], [(a[0] + b[0]) / 2, k0[1] + w * 0.05]], 0.8, INK, 0.35);
    const t0 = P(X - r * 1.55, h + 0.46, Z - 0.1), t1 = P(X + r * 1.55, h + 0.34, Z - 0.1);
    s += cel([[t0[0], t0[1]], [t1[0], t0[1]], [t1[0], t1[1]], [t0[0], t1[1]]], { Z, fill: mix(col, '#f0e2c0', 0.08), band: 1.5 });
    s += cel([[a[0] - w * 0.14, a[1]], [b[0] + w * 0.14, a[1]], [b[0] + w * 0.08, a[1] - w * 0.16], [a[0] - w * 0.08, a[1] - w * 0.16]], { Z, fill: mix(col, MURK, 0.25), band: 1.5 });
    if (o.soot !== false) s += S.soot((ss, t) => [X - r + ss, t, Z - 0.01], 0, 2 * r, 0.1, h, { op: 0.3 });
    return s;
  }
  // ---- a round arch band in a plane at(s,t): s a..b, springing t0, ring depth d; voussoirs
  function roundArch(at, a, b, t0, d, col, Z) {
    const r = (b - a) / 2, c = (a + b) / 2, n = 9; let s = '';
    for (let i = 0; i < n; i++) { const a0 = Math.PI - i / n * Math.PI, a1 = Math.PI - (i + 1) / n * Math.PI, Q = (ang, rr) => P(...at(c + Math.cos(ang) * rr, t0 + Math.sin(ang) * rr));
      s += cel(chip([Q(a0, r), Q(a1, r), Q(a1, r + d), Q(a0, r + d)], 0.3), { Z, fill: tone(col, 0.16), band: 1, tex: 'url(#mottle)', texOp: 0.4 }); }
    return s;
  }
  // ---- an iron chain between two screen points, sagging
  function chainS(A, B, sag, link, col = '#3a342c') {
    let s = ''; const n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / (link * 1.6)));
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * sag, an = Math.atan2(B[1] - A[1] + Math.cos(t * Math.PI) * sag * Math.PI / n, B[0] - A[0]) * 180 / Math.PI;
      s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(link)}" ry="${f1(link * 0.55)}" transform="rotate(${f1(an + (i % 2 ? 0 : 0))} ${f1(x)} ${f1(y)})" fill="none" stroke="${INK}" stroke-width="${f1(link * 0.7)}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(link)}" ry="${f1(link * 0.55)}" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})" fill="none" stroke="${col}" stroke-width="${f1(link * 0.32)}"/>`; }
    return s;
  }
  // ---- the bronze sanctuary lamp, unlit: a pierced bowl on three chains from the vault boss, its red glass cup cracked
  function lamp(x, y, r, topY) {
    let s = '';
    for (const dx of [-0.95, 0.15, 0.9]) s += chainS([x + dx * r * 0.25, topY], [x + dx * r, y - r * 0.1], 0, Math.max(2, r * 0.07), '#6a5430');
    const bowl = [[x - r, y - r * 0.12], [x + r, y - r * 0.12], [x + r * 0.85, y + r * 0.25], [x + r * 0.45, y + r * 0.52], [x + r * 0.12, y + r * 0.6], [x, y + r * 0.95], [x - r * 0.12, y + r * 0.6], [x - r * 0.45, y + r * 0.52], [x - r * 0.85, y + r * 0.25]];
    s += cel(bowl, { Z: 10, fill: '#6a5028', band: r * 0.16, tex: 'url(#mottle)', texOp: 0.5 });
    s += `<ellipse cx="${f1(x)}" cy="${f1(y - r * 0.12)}" rx="${f1(r)}" ry="${f1(r * 0.2)}" fill="#3a2a14" stroke="${INK}" stroke-width="1.4"/>`;
    for (let k = 0; k < 6; k++) { const u = -0.7 + k * 0.28; s += `<path d="M${f1(x + u * r)} ${f1(y + r * 0.12)} l${f1(r * 0.06)} ${f1(r * 0.14)} l${f1(r * 0.06)} ${f1(-r * 0.14)} Z" fill="#120c06"/>`; }  // pierced
    s += pl([[x - r * 0.8, y + r * 0.05], [x - r * 0.3, y + r * 0.35]], Math.max(1, r * 0.05), '#c8a060', 0.6);           // the bronze's lit edge
    s += `<path d="M${f1(x - r * 0.38)} ${f1(y - r * 0.12)} L${f1(x - r * 0.3)} ${f1(y - r * 0.55)} L${f1(x + r * 0.3)} ${f1(y - r * 0.55)} L${f1(x + r * 0.38)} ${f1(y - r * 0.12)} Z" fill="#5a1a12" stroke="${INK}" stroke-width="1.2"/>`;   // the red glass cup
    s += pl([[x - r * 0.05, y - r * 0.5], [x + r * 0.06, y - r * 0.32], [x - r * 0.02, y - r * 0.18]], Math.max(0.8, r * 0.03), '#e8c0a0', 0.7);   // the crack
    s += pl([[x - r * 0.22, y - r * 0.5], [x - r * 0.26, y - r * 0.2]], Math.max(0.8, r * 0.04), '#c86a50', 0.5);
    return s;
  }
  // ---- the altar: a low stone block, faded red cloth over it with a worn gilt border, a plain iron cross, two tall candles
  function altar(X, Z, shade) {
    let s = boxF(X - 1.1, X + 1.1, 0, 0.95, Z, Z + 0.7, shade(mix(LIME, '#cfc2a4', 0.1), X, 0.6, Z - 0.5), { tex: 'url(#mottle)' });
    const cl = [P(X - 1.16, 0.97, Z - 0.02), P(X + 1.16, 0.97, Z - 0.02), P(X + 1.1, 0.34, Z - 0.04), P(X + 0.8, 0.3, Z - 0.04), P(X + 0.4, 0.36, Z - 0.04), P(X - 0.2, 0.31, Z - 0.04), P(X - 0.7, 0.35, Z - 0.04), P(X - 1.1, 0.3, Z - 0.04)];
    s += cel(cl, { Z, fill: mix(shade(RED, X, 0.7, Z - 0.6), '#5a4a3a', 0.25), band: 1.5, tex: 'url(#mottle)', texOp: 0.5 });
    s += pl([P(X - 1.1, 0.4, Z - 0.05), P(X - 0.7, 0.45, Z - 0.05), P(X - 0.2, 0.41, Z - 0.05), P(X + 0.4, 0.46, Z - 0.05), P(X + 1.1, 0.44, Z - 0.05)], Math.max(1, K(Z) * 0.02), GILT, 0.55);
    for (const dx of [-0.8, -0.2, 0.5]) s += pl([P(X + dx, 0.95, Z - 0.05), P(X + dx + 0.05, 0.38, Z - 0.05)], 1, '#3a1a10', 0.6);  // the cloth's folds
    // the cross on a stepped foot, plain iron, catching the candlelight on its left edges
    const cb = P(X, 0.97, Z + 0.35), ch = K(Z) * 0.75, cw = K(Z) * 0.04;
    s += cel([[cb[0] - cw * 2.4, cb[1]], [cb[0] + cw * 2.4, cb[1]], [cb[0] + cw * 1.6, cb[1] - cw * 1.4], [cb[0] - cw * 1.6, cb[1] - cw * 1.4]], { Z, fill: IRON, band: 1 });
    s += cel([[cb[0] - cw, cb[1] - cw * 1.4], [cb[0] + cw, cb[1] - cw * 1.4], [cb[0] + cw, cb[1] - ch], [cb[0] - cw, cb[1] - ch]], { Z, fill: IRON, band: 1 });
    s += cel([[cb[0] - ch * 0.32, cb[1] - ch * 0.72], [cb[0] + ch * 0.32, cb[1] - ch * 0.72], [cb[0] + ch * 0.32, cb[1] - ch * 0.62], [cb[0] - ch * 0.32, cb[1] - ch * 0.62]], { Z, fill: IRON, band: 1 });
    s += pl([[cb[0] - cw * 0.8, cb[1] - cw * 1.6], [cb[0] - cw * 0.8, cb[1] - ch + 2]], 1, '#c89a60', 0.7) + pl([[cb[0] - ch * 0.3, cb[1] - ch * 0.71], [cb[0] + ch * 0.3, cb[1] - ch * 0.71]], 1, '#c89a60', 0.6);
    // two tall candles in iron prickets at the ends: the brightest points in the room
    for (const dx of [-0.8, 0.8]) { const c = P(X + dx, 0.97, Z + 0.3); s += cel([[c[0] - K(Z) * 0.05, c[1]], [c[0] + K(Z) * 0.05, c[1]], [c[0] + K(Z) * 0.02, c[1] - K(Z) * 0.14], [c[0] - K(Z) * 0.02, c[1] - K(Z) * 0.14]], { Z, fill: IRON, band: 1 });
      s += candle(c[0], c[1] - K(Z) * 0.14, K(Z) * 0.52, K(Z) * 0.035, { Z, gop: 0.55 }) + glow(c[0], c[1] - K(Z) * 0.7, K(Z) * 1.6, K(Z) * 1.4, AMBER, 0.35); }
    return s;
  }
  // ---- a founder's tomb effigy in a shallow arched recess in a wall plane at(s,t): a stone abbot lying with hands
  // folded on his breast, crozier at his side, his nose worn smooth; the tomb chest under him
  function effigy(at, s0, Ls, Z, shade, o = {}) {
    let s = '';
    const op = []; const r = Ls / 2, c = s0 + r; for (let k = 0; k <= 14; k++) { const a = Math.PI - k / 14 * Math.PI; op.push(P(...at(c + Math.cos(a) * r, 1.3 + Math.sin(a) * r * 0.6))); }
    const rec = [P(...at(s0, 0)), ...op, P(...at(s0 + Ls, 0))];
    s += `<path d="${p2(rec)}" fill="${mix(LIMED, MURK, 0.55)}" stroke="${INK}" stroke-width="1.6"/>` + hatch3(at, s0, s0 + Ls, 0.8, 1.3 + r * 0.6, 0.8, { op: 0.45, ragged: 0.2, keep: (u, v) => true });
    s += roundArch(at, s0, s0 + Ls, 1.3, 0.22, shade(LIMED, ...at(c, 1.5)), Z);
    // the tomb chest: a plain slab box with three cut quatrefoils
    const chest = [P(...at(s0 + 0.12, 0)), P(...at(s0 + Ls - 0.12, 0)), P(...at(s0 + Ls - 0.12, 0.62)), P(...at(s0 + 0.12, 0.62))];
    const sc0 = shade(mix(LIME, '#cfc2a4', 0.12), ...at(c, 0.5));
    s += cel(chest, { Z, fill: sc0, band: 1.5, tex: 'url(#mottle)', texOp: 0.5 });
    for (let k = 0; k < 3; k++) { const [x, y] = P(...at(s0 + Ls * (0.25 + k * 0.25), 0.3)), rr = K(Z) * 0.09; for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) s += `<circle cx="${f1(x + dx * rr * 0.55)}" cy="${f1(y + dy * rr * 0.55)}" r="${f1(rr * 0.45)}" fill="none" stroke="${mix(sc0, INK, 0.6)}" stroke-width="1"/>`; }
    // the effigy lying on the chest: head on a cushion at the left, mitre, the body under a robe with folds, the hands
    // folded on the breast, the crozier along the near side, the feet on a little dog (the tomb carver's joke)
    const L = Ls - 0.5, sA = s0 + 0.25, top = 0.62, k = K(Z), colE = shade('#ad9f7b', ...at(c, 0.8));
    const body = [P(...at(sA + 0.15, top)), P(...at(sA + L, top)), P(...at(sA + L, top + 0.18)), P(...at(sA + L * 0.82, top + 0.2)), P(...at(sA + L * 0.55, top + 0.26)), P(...at(sA + L * 0.4, top + 0.3)), P(...at(sA + 0.4, top + 0.28)), P(...at(sA + 0.15, top + 0.16))];
    s += cel(body, { Z, fill: colE, band: 1.5, tex: 'url(#mottle)', texOp: 0.45 });
    for (let i = 1; i < 6; i++) { const u = sA + 0.45 + i * (L - 0.6) / 6; s += pl([P(...at(u, top + 0.02)), P(...at(u - 0.05, top + 0.2))], 0.9, mix(colE, INK, 0.5), 0.6); }
    const cu = [P(...at(sA - 0.05, top)), P(...at(sA + 0.38, top)), P(...at(sA + 0.36, top + 0.12)), P(...at(sA - 0.02, top + 0.14))]; s += cel(cu, { Z, fill: mix(colE, '#8a7a5a', 0.2), band: 1 });
    const hc = P(...at(sA + 0.2, top + 0.24)), hr = k * 0.11;
    s += cel([[hc[0] - hr, hc[1] + hr * 0.6], [hc[0] - hr * 1.05, hc[1] - hr * 0.3], [hc[0] - hr * 0.3, hc[1] - hr * 1.6], [hc[0] + hr * 0.5, hc[1] - hr * 0.3], [hc[0] + hr * 0.9, hc[1] + hr * 0.2], [hc[0] + hr * 0.6, hc[1] + hr * 0.7]], { Z, fill: colE, band: 1 });   // head with the mitre's point
    s += pl([[hc[0] + hr * 0.55, hc[1] - hr * 0.1], [hc[0] + hr * 0.95, hc[1] + hr * 0.15]], 1.2, mix(colE, INK, 0.4), 0.7);   // the worn nose
    const hn = P(...at(sA + L * 0.42, top + 0.32)); s += `<ellipse cx="${f1(hn[0])}" cy="${f1(hn[1])}" rx="${f1(k * 0.07)}" ry="${f1(k * 0.05)}" fill="${colE}" stroke="${INK}" stroke-width="1"/>` + pl([[hn[0] - k * 0.03, hn[1] - k * 0.02], [hn[0] + k * 0.03, hn[1] + k * 0.02]], 0.7, INK, 0.6);
    s += pl([P(...at(sA + 0.35, top + 0.08)), P(...at(sA + L + 0.05, top + 0.12))], Math.max(1.4, k * 0.025), mix(colE, INK, 0.25)) + `<path d="M${f1(P(...at(sA + 0.35, top + 0.08))[0])} ${f1(P(...at(sA + 0.35, top + 0.08))[1])} q${f1(-k * 0.08)} ${f1(-k * 0.02)} ${f1(-k * 0.06)} ${f1(-k * 0.1)}" stroke="${mix(colE, INK, 0.25)}" stroke-width="${f1(Math.max(1.2, k * 0.02))}" fill="none"/>`;
    const dg = P(...at(sA + L + 0.05, top + 0.06)); s += cel([[dg[0] - k * 0.12, dg[1] + k * 0.06], [dg[0] + k * 0.06, dg[1] + k * 0.06], [dg[0] + k * 0.1, dg[1] - k * 0.06], [dg[0] - k * 0.02, dg[1] - k * 0.1], [dg[0] - k * 0.1, dg[1] - k * 0.04]], { Z, fill: colE, band: 1 });
    return s;
  }
  // ---- mid props for the sexton's corner and the hero side
  function rack(X, Z, shade) {
    // a wooden stand of shelves crowded with candle stubs, some burning, wax spilled down its front
    const k = K(Z); let s = boxF(X - 0.7, X + 0.7, 0.02, 0.06, Z, Z + 0.3, shade(WOOD, X, 0.5, Z));
    for (const y of [0.5, 0.9]) { s += boxF(X - 0.75, X + 0.75, y - 0.05, y, Z, Z + 0.3, shade(WOOD, X, y, Z), { tex: 'url(#mottle)' }); }
    for (const dx of [-0.72, 0.68]) s += cel([P(X + dx, 0, Z), P(X + dx + 0.05, 0, Z), P(X + dx + 0.05, 0.95, Z), P(X + dx, 0.95, Z)], { Z, fill: shade(mix(WOOD, '#000', 0.2), X, 0.5, Z), band: 1 });
    for (const y of [0.5, 0.9]) for (let i = 0; i < 7; i++) { if (R() < 0.15) continue; const c = P(X - 0.6 + i * 0.2 + (R() - 0.5) * 0.06, y, Z + 0.1); s += candle(c[0], c[1], k * (0.05 + R() * 0.12), k * (0.018 + R() * 0.008), { Z, out: R() < 0.35, gop: 0.22 }); }
    for (let i = 0; i < 4; i++) { const x0 = P(X - 0.6 + R() * 1.2, 0.9, Z)[0], y0 = P(X, 0.9, Z)[1]; s += pl([[x0, y0], [x0 + (R() - 0.5) * 2, y0 + k * (0.08 + R() * 0.2)]], Math.max(1.2, k * 0.015), mix(WAX, '#fff4dc', 0.2), 0.85); }
    s += glow(...P(X, 1.0, Z), k * 1.4, k * 0.9, AMBER, 0.3);
    return s;
  }
  function coil(X, Z, shade) { // a rat-chewed bell rope lying coiled on the flags, its frayed end out
    const c = P(X, 0.02, Z), k = K(Z); let s = '';
    for (let i = 0; i < 4; i++) { const rx = k * (0.32 - i * 0.06), ry = rx * 0.28; s += `<ellipse cx="${f1(c[0] + i * 1.5)}" cy="${f1(c[1] - i * k * 0.025)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${INK}" stroke-width="${f1(k * 0.05 + 2)}"/><ellipse cx="${f1(c[0] + i * 1.5)}" cy="${f1(c[1] - i * k * 0.025)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${shade('#8a6a44', X, 0.1, Z)}" stroke-width="${f1(k * 0.05)}"/><ellipse cx="${f1(c[0] + i * 1.5)}" cy="${f1(c[1] - i * k * 0.025)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="#3a2a18" stroke-width="${f1(k * 0.02)}" stroke-dasharray="3 3"/>`; }
    const e = [c[0] + k * 0.32, c[1]]; s += rope([e, [e[0] + k * 0.25, e[1] + k * 0.04], [e[0] + k * 0.5, e[1] + k * 0.02]], k * 0.05, shade('#8a6a44', X, 0.1, Z));
    for (let i = 0; i < 5; i++) s += pl([[e[0] + k * 0.5, e[1] + k * 0.02], [e[0] + k * (0.56 + R() * 0.08), e[1] + k * (R() - 0.4) * 0.08]], 1, shade('#a8885a', X, 0.1, Z));
    return s;
  }
  function cart(X, Z, shade) { // the sexton's wooden handcart, tipped forward on its wheel and legs, shafts on the floor
    const k = K(Z), col = shade(WOOD, X, 0.5, Z); let s = '';
    s += boxF(X - 0.55, X + 0.55, 0.38, 0.72, Z, Z + 0.6, col, { tex: 'url(#mottle)' });
    for (let i = 1; i < 4; i++) s += pl([P(X - 0.55, 0.38 + i * 0.085, Z), P(X + 0.55, 0.38 + i * 0.085, Z)], 1, INK, 0.6);
    const wc = P(X + 0.25, 0.32, Z - 0.05), wr = k * 0.32; s += `<circle cx="${f1(wc[0])}" cy="${f1(wc[1])}" r="${f1(wr)}" fill="none" stroke="${INK}" stroke-width="${f1(k * 0.05 + 2)}"/><circle cx="${f1(wc[0])}" cy="${f1(wc[1])}" r="${f1(wr)}" fill="none" stroke="${shade(mix(WOOD, '#000', 0.15), X, 0.3, Z)}" stroke-width="${f1(k * 0.05)}"/>`;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; s += pl([[wc[0] - Math.cos(a) * wr, wc[1] - Math.sin(a) * wr], [wc[0] + Math.cos(a) * wr, wc[1] + Math.sin(a) * wr]], Math.max(1.2, k * 0.02), shade(WOOD, X, 0.3, Z)); }
    s += `<circle cx="${f1(wc[0])}" cy="${f1(wc[1])}" r="${f1(k * 0.05)}" fill="${IRON}" stroke="${INK}" stroke-width="1"/>`;
    for (const dz of [0.05, 0.5]) s += pl([P(X - 0.55, 0.55, Z + dz), P(X - 1.5, 0.02, Z + dz - 0.2)], Math.max(2, k * 0.04) + 1.6, INK) + pl([P(X - 0.55, 0.55, Z + dz), P(X - 1.5, 0.02, Z + dz - 0.2)], Math.max(2, k * 0.04), col);
    return s;
  }
  function spade(X, Z, shade) { // a long-handled spade leaning against the wall, blade worn bright at the edge
    const k = K(Z), a = P(X, 0, Z), b = P(X - 0.38, 1.55, Z + 0.1);
    let s = pl([a, b], Math.max(2.4, k * 0.04) + 1.6, INK) + pl([a, b], Math.max(2.4, k * 0.04), shade(WOOD, X, 1, Z)) + pl([[b[0] - k * 0.07, b[1]], [b[0] + k * 0.07, b[1]]], Math.max(2, k * 0.035), shade(WOOD, X, 1.5, Z));
    const bl = [[a[0] - k * 0.1, a[1] - k * 0.32], [a[0] + k * 0.1, a[1] - k * 0.32], [a[0] + k * 0.11, a[1] - k * 0.04], [a[0], a[1] + k * 0.02], [a[0] - k * 0.11, a[1] - k * 0.04]];
    s += cel(bl, { Z, fill: shade(IRON, X, 0.2, Z), band: 1.2 }) + pl([[a[0] - k * 0.1, a[1] - k * 0.05], [a[0], a[1]], [a[0] + k * 0.1, a[1] - k * 0.05]], 1.4, '#b8b0a0', 0.8);
    return s;
  }
  function cage(X, Z, shade) { // a wicker cage trap on its side, the door open
    const c = P(X, 0.22, Z), k = K(Z), r = k * 0.22; let s = `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] + r * 0.2)}" rx="${f1(r * 1.3)}" ry="${f1(r)}" fill="#120c08" stroke="${INK}" stroke-width="1.4"/>`;
    const col = shade('#8a7048', X, 0.2, Z);
    for (let i = 0; i < 7; i++) { const u = -1 + i / 3; s += `<path d="M${f1(c[0] + u * r * 1.25)} ${f1(c[1] + r * 1.15)} Q${f1(c[0] + u * r * 1.3)} ${f1(c[1] - r * 0.9)} ${f1(c[0] + u * r * 0.3)} ${f1(c[1] - r * 0.85)}" stroke="${col}" stroke-width="${f1(Math.max(1.2, k * 0.016))}" fill="none"/>`; }
    for (const v of [-0.3, 0.3, 0.85]) s += pl([[c[0] - r * 1.3, c[1] + r * v], [c[0] + r * 1.3, c[1] + r * v]], Math.max(1, k * 0.012), col, 0.9);
    s += pl([[c[0] + r * 1.2, c[1] - r * 0.2], [c[0] + r * 1.7, c[1] + r * 0.6]], 1.6, '#6a5a3a');
    return s;
  }
  function sacks(X, Z, shade) { // a pile of three sacks, tied at the neck, slumped
    let s = ''; for (const [dx, dz, sz] of [[0.25, 0.25, 0.42], [-0.3, 0.12, 0.38], [0.0, -0.1, 0.36]]) { const c = P(X + dx, 0, Z + dz), k = K(Z + dz) * sz;
      const b = [[c[0] - k * 0.8, c[1]], [c[0] - k * 0.9, c[1] - k * 0.6], [c[0] - k * 0.5, c[1] - k * 1.1], [c[0] - k * 0.1, c[1] - k * 1.3], [c[0] + k * 0.15, c[1] - k * 1.5], [c[0] + k * 0.35, c[1] - k * 1.2], [c[0] + k * 0.75, c[1] - k * 0.9], [c[0] + k * 0.9, c[1] - k * 0.35], [c[0] + k * 0.7, c[1]]];
      s += cel(b, { Z, fill: shade(tone('#7a6a4c', 0.12), X, 0.3, Z), band: k * 0.18, tex: 'url(#mottle)', texOp: 0.55 }) + pl([[c[0] - k * 0.06, c[1] - k * 1.3], [c[0] + k * 0.26, c[1] - k * 1.24]], Math.max(1, k * 0.06), '#3a2a1a') + pl([[c[0] - k * 0.5, c[1] - k * 0.5], [c[0] + k * 0.1, c[1] - k * 0.3]], 0.9, INK, 0.5); }
    return s;
  }
  // ---- fore framing for the vault: a column shaft in silhouette with an iron censer hanging off a bracket; cobwebs
  function column(x0, x1, H, col) {
    let s = cel([[x0, -10], [x1, -10], [x1, H + 8], [x0, H + 8]], { Z: 3, fill: col, band: 12, tex: 'url(#mottle)', texOp: 0.45 });
    s += `<path d="M${(x0 + x1) / 2} -10 L${x1} -10 L${x1} ${H + 8} L${(x0 + x1) / 2} ${H + 8} Z" fill="${S.hatchA(3)}" opacity="0.55"/>`;
    s += pl([[x0 + (x1 - x0) * 0.2, -10], [x0 + (x1 - x0) * 0.2, H + 8]], 2.4, '#4a3e30', 0.55);
    for (let y = 60; y < H; y += 64 + R() * 18) s += `<path d="M${x0} ${f1(y)} Q${(x0 + x1) / 2} ${f1(y + 7)} ${x1} ${f1(y)}" stroke="${INK}" stroke-width="1.6" fill="none" opacity="0.7"/>`;
    return s;
  }
  function censer(x, y0, len) {
    let s = chainS([x, y0], [x, y0 + len - 24], 0, 3.2, '#3a342c');
    const t = y0 + len - 24;
    s += cel([[x - 6, t], [x + 6, t], [x + 14, t + 14], [x + 13, t + 24], [x - 13, t + 24], [x - 14, t + 14]], { Z: 3, fill: '#2a2420', band: 3 });
    s += cel([[x - 14, t + 24], [x + 14, t + 24], [x + 9, t + 38], [x - 9, t + 38]], { Z: 3, fill: '#221c18', band: 3 });
    for (const dx of [-8, -2, 4, 10]) s += `<path d="M${x + dx} ${t + 16} l2 4 l2 -4 Z" fill="#c87a30" opacity="0.8"/>`;
    s += `<g class="glow"><path d="M${x - 2} ${t - 2} q-8 -18 2 -34 q8 -16 -2 -34" stroke="#8a8070" stroke-width="3" fill="none" opacity="0.18"/></g>`;
    return s;
  }
  // a cobweb filling a top corner: spokes fanning from the corner (dir: 1 opens to the right, -1 to the left), sagging
  // threads strung across them, a few broken ends hanging
  function cornerWeb(x, y, r, dir) {
    let s = ''; const n = 6, sp = [];
    for (let i = 0; i < n; i++) { const a = (0.05 + i / (n - 1) * 0.9) * Math.PI / 2, L = r * (0.85 + R() * 0.3); sp.push([Math.cos(a) * dir, Math.sin(a), L]); s += pl([[x, y], [x + Math.cos(a) * dir * L, y + Math.sin(a) * L]], 0.7, '#c8c0b0', 0.4); }
    for (let ring = 1; ring <= 5; ring++) { const f = ring / 5.4, pts = []; for (let i = 0; i < n; i++) { const [cx, cy, L] = sp[i]; pts.push([x + cx * L * f, y + cy * L * f]); if (i < n - 1) { const [dx, dy, L2] = sp[i + 1], m = [x + (cx * L + dx * L2) / 2 * f * 0.9, y + (cy * L + dy * L2) / 2 * f * 0.9]; pts.push(m); } }
      s += `<path d="${smooth(pts, false, 0.4)}" stroke="#c8c0b0" stroke-width="0.6" fill="none" opacity="${f1(0.42 - ring * 0.04)}"/>`; }
    for (let i = 0; i < 3; i++) { const [cx, cy, L] = sp[1 + i], b = [x + cx * L * 0.9, y + cy * L * 0.9]; s += pl([b, [b[0] + (R() - 0.5) * 6, b[1] + 14 + R() * 16]], 0.6, '#c8c0b0', 0.3); }
    return s;
  }
  function webs(A, B, sag) {
    let s = ''; const n = 7;
    for (let i = 0; i <= n; i++) { const t = i / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t; s += pl([[x, y], [x + (R() - 0.5) * 10, y + sag * Math.sin(t * Math.PI) + 10 + R() * 18]], 0.6, '#c8c0b0', 0.35); }
    for (let r = 1; r <= 4; r++) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + sag * Math.sin(t * Math.PI) * (0.4 + r * 0.18) + r * 5]); } s += `<path d="${smooth(pts, false, 0.5)}" stroke="#c8c0b0" stroke-width="0.6" fill="none" opacity="${f1(0.32 - r * 0.04)}"/>`; }
    return s;
  }
  function write(OUT, ROOM) {
    fs.mkdirSync(OUT, { recursive: true });
    // the mottle overlay reads as flat light wedges where its polygons meet (art review, 2026-12-03): kept only as a
    // whisper of grain, a quarter of its strength
    // the per-stone tints: one stone hue here (no blue-grey or rust stones, a quilt on the floor), and the light and dark
    // stone washes at a third (on the nearest stones, metres across, they read as flat wedges of light)
    const HUE = ['#7a8a9a', '#46586c', '#b07a48', '#7a4a26'], WASH = ['#c8b898', '#f0e4c8', '#e8dcc0', '#b8a888', '#0a0604', '#120c08', '#100a06'];
    const calm = (svg) => svg.replace(/fill="url\(#mottle\)" opacity="([0-9.]+)"/g, (m, o) => `fill="url(#mottle)" opacity="${(+o * 0.25).toFixed(2)}"`)
      .replace(/fill="(#[0-9a-f]{6})" opacity="(0\.[0-9]+)"/g, (m, c, o) => HUE.includes(c) && +o <= 0.34 ? `fill="${c}" opacity="0"` : WASH.includes(c) && +o <= 0.4 ? `fill="${c}" opacity="${(+o * 0.33).toFixed(3)}"` : m);
    for (const l of ['far', 'mid', 'fore']) fs.writeFileSync(path.join(OUT, `${ROOM}_${l}.svg`), calm(S.svgLayer(l)));
    fs.writeFileSync(path.join(OUT, `${ROOM}.camera.json`), JSON.stringify({ w: S.W, h: S.H, shown_at: 2, camera: { horizon: 300, eye_m: 1.2, focal_px: 652, cx: 740 }, fighters: { z_m: 6.0, feet_y: 430, human_px: 190, figure_scale: +sc(6).toFixed(4) } }, null, 1));
    console.log(ROOM, 'layers written');
  }
  return { MURK, LIME, LIMED, BONE, WAX, AMBER, DAY, RED, IRON, WOOD, GILT, lit, blob, fillP, fillS, inkS, pl, flame, candle, skull, boneCourse, graveSlab, pool, veils, boxF,
    lidLeaning, boneHeap, candleTree, pot, shards, newel, rope, columnBase, hangLantern, hangRope, write,
    pier, roundArch, chainS, lamp, altar, effigy, rack, coil, cart, spade, cage, sacks, column, censer, webs, cornerWeb };
};
