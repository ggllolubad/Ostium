// The abbey's props and animals drawn with the figure kit (Cole, 2026-12-05: "props need the most work"): the same
// shaded, hatched, rim-lit, gritty parts as the keepers and the creatures (art/party/engine.js Fig), not flat shapes.
// Every kind comes in seeded variants so no two sacks or hens are the same drawing, animals in both facings and with a
// second frame where they move, and each in two lights: 'yard' (warm key from the doors and lanterns, cool moon rim)
// and 'room' (the Almonry's lamp from above, no rim).
// Bake: node art/abbey_mock/props_kit.js <work dir>   (writes one SVG per sprite and manifest.json; props_bake.py
// renders, crops and packs them into art/abbey_mock/props/). Drawn at PPM px per metre; the scenes scale them down.
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../party/engine');
const K = require('../party/kit');
const { add, sub, mul, lerp, rot, mix, ell, Fig, rng } = E;

const PPM = 400;
const LIGHTS = {
  yard: { light: [0.6, -0.8], keyTint: '#ffcf90', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25] },
  room: { light: [0.25, -0.97], keyTint: '#ffd49a', shadowTint: '#2a1a14', rim: null },
};

// one sprite: a figure on a canvas w x h metres; P(x, y) is a point x metres right of the anchor, y metres up
function sprite(seed, set, wm, hm, dir = 1, o = {}) {
  const ppm = o.ppm || PPM, W = Math.ceil(wm * ppm) + 160, H = Math.ceil(hm * ppm) + 160, gy = o.top ? 80 : H - 60, cx = W / 2;
  const f = new Fig(K.base(seed, Object.assign({}, LIGHTS[set], { groundY: o.top ? H : gy, grimeY: o.top ? H * 2 : gy - (o.grime ?? 0.22) * ppm, wobble: 1.4, inkW: 1.5, inkHeavy: 3.2 })));
  const P = (x, y, sh) => sh ? [cx + dir * x * ppm, gy - y * ppm, 1] : [cx + dir * x * ppm, gy - y * ppm];
  const pp = a => a.map(q => P(q[0], q[1], q[2]));
  const T = n => n + f.o.seed;
  const bb = pts => { const b = E.bbox(pts); return b; };
  const over = (pts, n, op) => { const b = bb(pts); return `<rect x="${b[0] - 40}" y="${b[1] - 40}" width="${b[2] - b[0] + 80}" height="${b[3] - b[1] + 80}" fill="url(#${n}${f.o.seed})" opacity="${op}"/>`; };
  return { f, P, pp, T, over, W, H, gy, cx, ppm, dir, r: rng(seed * 7 + 3), set, anchor: [cx, gy], m: v => v * ppm };
}
const svgOf = s => { const v = s.f.svg(); return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.W}" height="${s.H}" viewBox="0 0 ${s.W} ${s.H}"><defs>${v.defs}</defs>${v.body}</svg>`; };
const jit = (r, a) => (r() - 0.5) * 2 * a;
const ring = (c, rx, ry, n = 18, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, k) => { const t = a0 + (a1 - a0) * k / n; return [c[0] + Math.cos(t) * rx, c[1] + Math.sin(t) * ry]; });

// ------------------------------------------------------------------------------------------------- SACKS
const HESS = ['#9a8466', '#8a7458', '#a89276', '#7e6a50', '#b4a284', '#8e7a5c'];
function sack(seed, set) {
  const s = sprite(seed, set, 1.1, 0.95), { f, P, pp, r, over } = s;
  const kind = ['full', 'open', 'slump', 'lying', 'full', 'open', 'slump', 'tied2'][seed % 8];
  const cloth = HESS[(seed * 5 + 1) % HESS.length], dk = mix(cloth, '#1a1210', 0.55), lt = mix(cloth, '#f4e8cc', 0.4);
  const look = { fill: cloth, tex: s.T('weave'), texOp: 0.55, shade: 0.42 };
  const twine = '#c8b080';
  const flour = r() < 0.35;
  if (kind === 'lying') {
    const L = 0.78 + r() * 0.2, h = 0.3 + r() * 0.05, x0 = -L / 2;
    const out = [[x0 + 0.04, 0, 1], [x0 + L - 0.12, 0], [x0 + L - 0.02, h * 0.25], [x0 + L + 0.02, h * 0.55], [x0 + L - 0.04, h * 0.82], [x0 + L - 0.16, h * 0.92],
      [x0 + 0.3, h + 0.01], [x0 + 0.14, h * 0.9], [x0 + 0.08, h * 0.75], [x0 - 0.02, h * 0.82, 1], [x0 - 0.12, h * 0.7], [x0 - 0.16, h * 0.86, 1], [x0 - 0.2, h * 0.5], [x0 - 0.14, h * 0.18, 1], [x0 - 0.02, h * 0.3], [x0 + 0.06, h * 0.2]];
    const pts = pp(out); f.part(pts, Object.assign({ over: over(pts, 'mottle', 0.45) }, look));
    for (let i = 0; i < 5; i++) { const x = x0 + 0.16 + i * 0.13 + jit(r, 0.03); f.stroke(pp([[x, h * 0.85], [x + 0.06, h * 0.5], [x + 0.03 + jit(r, 0.03), h * 0.15]]), 3.2, dk, { op: 0.5 }); }
    f.stroke(pp([[x0 + 0.3, h * 0.92], [x0 + L * 0.6, h * 0.97], [x0 + L - 0.2, h * 0.88]]), 3, lt, { op: 0.45 });
    f.line(pp([[x0 + 0.08, h * 0.78], [x0 + 0.1, h * 0.5], [x0 + 0.08, h * 0.22]]), 5, twine); f.line(pp([[x0 + 0.08, h * 0.78], [x0 + 0.1, h * 0.5], [x0 + 0.08, h * 0.22]]), 1.2, '#5a4628', { op: 0.6 });
    f.line(pp([[x0 + 0.1, h * 0.5], [x0 + 0.02, h * 0.3], [x0 + 0.06, 0.02]]), 2.4, twine);
    if (r() < 0.6) { const sp = [[x0 + L - 0.02, h * 0.3], [x0 + L + 0.1, 0.0, 1], [x0 + L + 0.24, 0.0], [x0 + L + 0.12, 0.03], [x0 + L + 0.04, h * 0.2]]; f.flat(pp(sp), flour ? '#e8e0d0' : '#b08a3a', { op: 0.9 });
      for (let i = 0; i < 26; i++) { const p = P(x0 + L + 0.03 + r() * 0.26, r() * 0.035); f.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${3 + r() * 3}" ry="${2 + r() * 2}" fill="${flour ? '#f0ead8' : mix('#c89a40', '#6a4a20', r())}" stroke="#1a120c" stroke-width="0.6"/>`); } }
    stencil(s, [x0 + L * 0.55, h * 0.48], 0.07, dk);
    f.line(pp([[x0 + 0.02, 0.005], [x0 + L - 0.1, 0.005]]), 6, '#0e0a08', { op: 0.45, straight: true });
    return s;
  }
  const w = 0.44 + r() * 0.1, h = kind === 'slump' ? 0.42 + r() * 0.08 : kind === 'open' ? 0.4 + r() * 0.1 : 0.56 + r() * 0.16, lean = jit(r, 0.03), bel = 0.02 + r() * 0.04;
  if (kind === 'open') {
    // rolled-down mouth showing what is in it: grain, beans or flour
    const rimY = h, rx = w / 2 - 0.02, ry = 0.06, c = [lean, rimY];
    const body = [[-w / 2 + 0.04, 0, 1], [w / 2 - 0.04, 0, 1], [w / 2 + bel, h * 0.3], [w / 2 + bel * 0.5, h * 0.7], [rx + 0.02, rimY - 0.02], [lean, rimY - ry - 0.02], [-rx - 0.02, rimY - 0.02], [-w / 2 - bel * 0.6, h * 0.65], [-w / 2 - bel, h * 0.28]];
    const pts = pp(body); f.part(pts, Object.assign({ over: over(pts, 'mottle', 0.45) }, look));
    const fill = flour ? '#ece4d2' : ['#c8a050', '#7a4a2a', '#b89060', '#d8c070'][seed % 4];
    f.part(pp(ring(c, rx, ry, 20)), { fill: mix(cloth, '#0e0a08', 0.75), shade: 0.1, inkW: 1.2, inkHeavy: 0, cast: false, hatch: false });
    const mound = [[-rx + 0.02, rimY], ...[0.2, 0.4, 0.6, 0.8].map(t => [-rx + 2 * rx * t, rimY + 0.03 + Math.sin(t * Math.PI) * 0.06 + jit(r, 0.01)]), [rx - 0.02, rimY], [rx * 0.6, rimY - ry * 0.7], [-rx * 0.6, rimY - ry * 0.7]];
    f.part(pp(mound), { fill, shade: 0.5, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: !flour });
    for (let i = 0; i < 60; i++) { const t = r(), x = -rx + 0.03 + t * (2 * rx - 0.06), y = rimY - ry * 0.4 + r() * (0.04 + Math.sin(t * Math.PI) * 0.06); const p = P(x, y);
      f.raw(flour ? `<circle cx="${p[0]}" cy="${p[1]}" r="${0.8 + r()}" fill="#fff" opacity="0.5"/>` : `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${2.6 + r() * 1.6}" ry="${1.8 + r()}" fill="${mix(fill, r() < 0.5 ? '#fff4d8' : '#2a1a0c', r() * 0.4)}" stroke="#1a120c" stroke-width="0.5"/>`); }
    if (r() < 0.5) { const sc = [[0.02, rimY + 0.06], [0.14, rimY + 0.1], [0.2, rimY + 0.08], [0.12, rimY + 0.03]]; f.part(pp(sc), { fill: '#8a6a44', shade: 0.4, inkW: 1.2, inkHeavy: 1.6, cast: false }); f.line(pp([[0.16, rimY + 0.09], [0.28, rimY + 0.2]]), 4, '#6a4a2a'); }
    // the rolled cuff: a fat band round the mouth, the front of it over the contents, folds pinched into it
    const fa = (k, dy) => ring(c, rx + k, ry + k * 0.4, 16, 0, Math.PI).map(([x, y]) => [x, 2 * rimY - y + dy]);
    const cuff = [...fa(0.035, 0.012), ...fa(0.035, -0.075).reverse()];
    f.part(pp(cuff), Object.assign({}, look, { fill: mix(cloth, '#f0e0c0', 0.12), shade: 0.55, cast: true, inkW: 1.4, inkHeavy: 2.6 }));
    f.line(pp(fa(0.03, -0.03)), 1.4, dk, { op: 0.5 });
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 * Math.PI, x = Math.cos(t) * (rx + 0.03), y = rimY - Math.sin(t) * (ry + 0.014); f.stroke(pp([[x, y + 0.005], [x + jit(r, 0.012), y - 0.04], [x + jit(r, 0.01), y - 0.075]]), 2.6, dk, { op: 0.55 }); }
  } else {
    // upright and tied: belly, shoulders, a cinched neck, the ears of cloth above the twine; a slumped one folds over
    const nk = h * 0.86, nw = 0.06 + r() * 0.03, sl = kind === 'slump';
    const top = sl ? [[nw + 0.02, nk + 0.02], [0.14, nk + 0.1], [0.24, nk + 0.06, 1], [0.2, nk - 0.02], [0.1, nk - 0.04]] : [[nw + 0.03, nk + 0.04], [0.1, nk + 0.12, 1], [0.04, nk + 0.09], [0.0, nk + 0.14, 1], [-0.05, nk + 0.08], [-0.11, nk + 0.11, 1], [-nw - 0.02, nk + 0.03]];
    const body = [[-w / 2 + 0.05, 0, 1], [w / 2 - 0.05, 0, 1], [w / 2 + 0.01, 0.05], [w / 2 + bel, h * 0.35], [w / 2 - 0.01, h * 0.62], [w * 0.3, h * 0.78], [nw, nk - 0.01],
      ...top, [-nw, nk - 0.01], [-w * 0.32, h * 0.76], [-w / 2 + 0.01, h * 0.6], [-w / 2 - bel, h * 0.32], [-w / 2 - 0.01, 0.05]].map(([x, y, k]) => [x + lean * y / h, y, k]);
    const pts = pp(body); f.part(pts, Object.assign({ over: over(pts, 'mottle', 0.45) }, look));
    // folds pulled from the neck, the belly's sag, a lit crease
    for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36 + jit(r, 0.08), L = 0.18 + r() * 0.2; const x0 = lean * nk / h + Math.sin(a) * 0.03, y0 = nk - 0.03;
      f.stroke(pp([[x0, y0], [x0 + Math.sin(a) * L * 0.5, y0 - L * 0.5], [x0 + Math.sin(a) * L, y0 - L]]), 3.2, dk, { op: 0.55 }); }
    f.stroke(pp([[-w / 2 + 0.05, h * 0.2], [0, h * 0.14 + jit(r, 0.02)], [w / 2 - 0.05, h * 0.22]]), 3, dk, { op: 0.4 });
    f.stroke(pp([[w * 0.06, nk - 0.06], [w * 0.16, h * 0.55], [w * 0.2, h * 0.3]]), 2.6, lt, { op: 0.5 });
    const ty = nk - 0.005; f.part(pp([[-nw - 0.02, ty - 0.022], [nw + 0.02, ty - 0.02], [nw + 0.025, ty + 0.02], [-nw - 0.025, ty + 0.022]]), { fill: twine, shade: 0.5, inkW: 1.1, inkHeavy: 1.4, cast: false, tex: s.T('weave'), texOp: 0.4 });
    f.line(pp([[nw + 0.02, ty], [nw + 0.08, ty - 0.1 - r() * 0.06], [nw + 0.06, ty - 0.2]]), 2.4, twine); f.line(pp([[nw + 0.02, ty], [nw + 0.03, ty - 0.12]]), 2.4, twine);
    if (kind === 'tied2') f.part(pp([[-nw - 0.02, ty - 0.08], [nw + 0.02, ty - 0.075], [nw + 0.02, ty - 0.05], [-nw - 0.02, ty - 0.055]]), { fill: '#7a2a20', shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false });
    stencil(s, [lean * 0.4, h * 0.42], 0.08, dk);
    if (r() < 0.45) { const x = jit(r, 0.08) - 0.05, y = 0.12 + r() * 0.14, pc = [[x, y], [x + 0.13, y + 0.01], [x + 0.12, y + 0.13], [x - 0.01, y + 0.12]]; f.part(pp(pc), { fill: mix(cloth, r() < 0.5 ? '#3a2a1a' : '#d8c8a0', 0.4), tex: s.T('weave'), texOp: 0.6, shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false });
      f.stitches(pp([[x + 0.01, y + 0.01], [x + 0.12, y + 0.02], [x + 0.11, y + 0.12], [x, y + 0.11], [x + 0.01, y + 0.01]]), '#e0d0a8', 1); }
    if (r() < 0.3) { const p = P(w * 0.22, h * 0.25); f.flat(ell(p, 9, 5, 0.3, 10), '#0e0a08', { op: 0.8 }); for (let i = 0; i < 9; i++) { const q = add(p, [8 + r() * 10, 4 + r() * 18]); f.raw(`<ellipse cx="${q[0]}" cy="${q[1]}" rx="3" ry="2" fill="#c8a050" stroke="#1a120c" stroke-width="0.5"/>`); } }   // a mouse hole, grain trickling
  }
  if (flour) for (let i = 0; i < 40; i++) { const p = P(jit(r, w * 0.55), r() * r() * 0.2); f.raw(`<circle cx="${p[0]}" cy="${p[1]}" r="${1 + r() * 2}" fill="#f4eee0" opacity="${0.25 + r() * 0.3}"/>`); }
  f.line(pp([[-w / 2 + 0.05, 0.004], [w / 2 - 0.05, 0.004]]), 7, '#0e0a08', { op: 0.5, straight: true });
  return s;
}
// the abbey's mark stencilled on the cloth, half worn away
function stencil(s, c, r0, dk) {
  const { f, P, r } = s, p = P(c[0], c[1]), R = r0 * s.ppm, op = 0.35 + r() * 0.2, col = mix(dk, '#1a0c08', 0.4);
  f.raw(`<g opacity="${op}" transform="rotate(${(r() - 0.5) * 16} ${p[0]} ${p[1]})"><circle cx="${p[0]}" cy="${p[1]}" r="${R}" fill="none" stroke="${col}" stroke-width="${R * 0.16}" stroke-dasharray="${R * 0.9} ${R * 0.12}"/><path d="M${p[0]} ${p[1] - R * 0.6} V${p[1] + R * 0.6} M${p[0] - R * 0.45} ${p[1] - R * 0.15} H${p[0] + R * 0.45}" stroke="${col}" stroke-width="${R * 0.18}"/></g>`);
}

// ------------------------------------------------------------------------------------------------- BASKETS
function basket(seed, set) {
  const s = sprite(seed, set, 0.9, 0.7), { f, P, pp, r } = s;
  const load = ['apple', 'loaf', 'egg', 'turnip', 'cloth', 'apple', 'loaf', 'onion'][seed % 8];
  const wick = ['#a8844e', '#8e6c3c', '#b8966a', '#7a5a34'][(seed * 3) % 4], dk = mix(wick, '#140c06', 0.6);
  const w = 0.5 + r() * 0.14, h = 0.2 + r() * 0.1, rx = w / 2, ry = w * 0.16, rimY = h, c = [0, rimY];
  const handle = r() < 0.45;
  // inside back wall, the far half of the rim
  f.part(pp(ring(c, rx - 0.01, ry - 0.01, 22)), { fill: mix(wick, '#0e0804', 0.7), shade: 0.2, inkW: 1, inkHeavy: 0, cast: false, hatch: false });
  f.part(pp([...ring(c, rx + 0.015, ry + 0.012, 16, Math.PI, 2 * Math.PI), ...ring(c, rx - 0.02, ry - 0.016, 16, 2 * Math.PI, Math.PI)]), { fill: wick, shade: 0.5, inkW: 1.1, inkHeavy: 1.2, cast: false, tex: s.T('weave'), texOp: 0.4 });
  // what is in it, from the back
  const items = [];
  if (load === 'cloth') {
    const cl = r() < 0.5 ? '#d8ccb0' : '#9a3a2c', cc = [[-rx - 0.03, rimY - 0.02], [-rx * 0.5, rimY + 0.07], [0, rimY + 0.1], [rx * 0.6, rimY + 0.06], [rx + 0.04, rimY - 0.03], [rx * 0.8, rimY - ry - 0.07], [rx * 0.2, rimY - ry - 0.03], [-rx * 0.4, rimY - ry - 0.08], [-rx * 0.9, rimY - ry - 0.05]];
    const pts = pp(cc); f.part(pts, { fill: cl, tex: s.T('weave'), texOp: 0.5, shade: 0.45, inkW: 1.3, inkHeavy: 2.4 });
    if (cl !== '#d8ccb0') for (let i = -3; i <= 3; i++) f.line(pp([[i * rx / 4, rimY + 0.06], [i * rx / 4 + 0.02, rimY - ry - 0.05]]), 1.6, '#e8d8b8', { op: 0.5 });
    for (let i = 0; i < 4; i++) { const x = -rx * 0.7 + i * rx * 0.45; f.stroke(pp([[x, rimY + 0.06], [x + 0.03, rimY - 0.01], [x + 0.01, rimY - ry - 0.04]]), 2.6, mix(cl, '#000', 0.5), { op: 0.5 }); }
    if (r() < 0.7) { const p = [rx * 0.35, rimY + 0.06]; loafAt(s, p, 0.07, 0.04, -0.2); }
  } else {
    const rr0 = load === 'loaf' ? 0.08 : load === 'egg' ? 0.03 : load === 'turnip' ? 0.05 : 0.045;
    for (const [zz, lift] of [[1, 0], [0.5, 0.01], [0.0, 0.0]]) { const halfw = rx * Math.sqrt(1 - (zz - 0.5) ** 2 * 1.2) - rr0 * 0.8;
      for (let x = -halfw; x <= halfw + 1e-6; x += rr0 * 1.9) items.push({ x: x + jit(r, rr0 * 0.3), z: zz, y: rimY + ry * (zz * 1.6 - 0.8) * 0.7 + lift + rr0 * 0.4 + Math.cos(x / rx * 1.4) * 0.025 }); }
    for (let x = -rx * 0.45; x <= rx * 0.45; x += rr0 * 2) items.push({ x: x + jit(r, rr0 * 0.4), z: 0.6, top: true, y: rimY + ry * 0.2 + rr0 * 1.5 + jit(r, 0.008) });
    items.sort((a, b) => (b.z - (b.top ? 0.55 : 0)) - (a.z - (a.top ? 0.55 : 0)));
    for (const it of items) {
      if (load === 'apple') { const rr = 0.04 + r() * 0.012, col = ['#9a2a20', '#b8442a', '#7a8a2a', '#c8a03a', '#8a1e1c'][Math.floor(r() * 5)]; const pc = P(it.x, it.y); const R = rr * s.ppm;
        f.part(ell(pc, R, R * 0.92, 0, 16), { fill: col, shade: 0.5, hi: 0.18, inkW: 1.1, inkHeavy: 1.8, cast: false });
        f.line([add(pc, [0, -R * 0.7]), add(pc, [R * 0.2, -R * 1.15])], 1.8, '#3a2a14'); f.flat(ell(add(pc, [-R * 0.3, -R * 0.35]), R * 0.18, R * 0.12, -0.5, 8), '#fff4e0', { op: 0.6 }); }
      else if (load === 'onion') { const rr = 0.04 + r() * 0.012, pc = P(it.x, it.y), R = rr * s.ppm; f.part([add(pc, [0, -R * 1.3]), add(pc, [R * 0.6, -R * 0.6]), add(pc, [R, 0]), add(pc, [R * 0.6, R * 0.85]), add(pc, [-R * 0.6, R * 0.85]), add(pc, [-R, 0]), add(pc, [-R * 0.6, -R * 0.6])], { fill: '#b8783a', shade: 0.5, inkW: 1, inkHeavy: 1.6, cast: false }); f.line([add(pc, [-R * 0.3, -R * 0.7]), add(pc, [-R * 0.4, R * 0.6])], 0.8, '#5a3014', { op: 0.6 }); f.line([add(pc, [R * 0.3, -R * 0.7]), add(pc, [R * 0.35, R * 0.6])], 0.8, '#5a3014', { op: 0.6 }); }
      else if (load === 'egg') { const pc = P(it.x, it.y), R = (0.026 + r() * 0.005) * s.ppm; f.part(ell(pc, R * 0.78, R, jit(r, 0.6), 14), { fill: r() < 0.5 ? '#e8dcc4' : '#c89a6a', shade: 0.45, hi: 0.2, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); }
      else if (load === 'turnip') { const pc = P(it.x, it.y), R = (0.04 + r() * 0.01) * s.ppm, a = jit(r, 0.4);
        for (let k = 0; k < 3; k++) f.stroke([add(pc, rot([0, -R * 0.8], a)), add(pc, rot([jit(r, R), -R * 2.2], a)), add(pc, rot([jit(r, R * 1.5), -R * 3], a))], 4, mix('#4a6a2a', '#2a3a18', r()), { op: 0.95 });
        f.part([add(pc, rot([0, -R * 0.9], a)), add(pc, rot([R * 0.9, -R * 0.2], a)), add(pc, rot([R * 0.5, R * 0.7], a)), add(pc, rot([0, R * 1.3], a), 1), add(pc, rot([-R * 0.5, R * 0.7], a)), add(pc, rot([-R * 0.9, -R * 0.2], a))], { fill: '#e8dcc8', shade: 0.45, inkW: 1, inkHeavy: 1.6, cast: false, over: `<ellipse cx="${pc[0]}" cy="${pc[1] - R * 0.5}" rx="${R}" ry="${R * 0.55}" fill="#8a3a6a" opacity="0.8"/>` }); }
      else loafAt(s, [it.x, it.y], 0.085 + r() * 0.02, 0.045 + r() * 0.01, jit(r, 0.35));
    }
  }
  // the front wall: stakes and weavers, then the front of the rim over everything
  const front = [...ring(c, rx, ry, 18, 0, Math.PI), [-rx * 0.86, 0.02], [-rx * 0.7, 0, 1], [rx * 0.7, 0, 1], [rx * 0.86, 0.02]].map(([x, y]) => [x, y < 0.03 ? y : 2 * rimY - y]);
  const fp = pp(front);
  let wv = ''; { const b = E.bbox(fp); for (let k = 0; k < 9; k++) { const yy = 0.03 + k * (h - 0.03) / 9; for (let x = -rx; x < rx; x += 0.045) { const tt = (x + rx) / (2 * rx), sag = ry * Math.sin(tt * Math.PI) * (yy / h) * 0.9, q0 = P(x, yy - sag), q1 = P(x + 0.045, yy - sag); wv += `<path d="M${q0[0]} ${q0[1]} Q${(q0[0] + q1[0]) / 2} ${q0[1] + ((k + Math.round(x / 0.045)) % 2 ? 5 : -5)} ${q1[0]} ${q1[1]}" fill="none" stroke="${dk}" stroke-width="1.3" opacity="0.7"/>`; } } }
  for (let x = -rx * 0.9; x <= rx * 0.9; x += 0.06) { const tt = (x + rx) / (2 * rx), q0 = P(x * 0.86, 0.01), q1 = P(x, rimY - ry * Math.sin(tt * Math.PI)); wv += `<path d="M${q0[0]} ${q0[1]} L${q1[0]} ${q1[1]}" stroke="${mix(wick, '#fff2d0', 0.3)}" stroke-width="2.2" opacity="0.45"/>`; }
  f.part(fp, { fill: wick, shade: 0.5, inkW: 1.4, inkHeavy: 2.6, over: wv, tex: s.T('mottle'), texOp: 0.35 });
  f.part(pp([...ring(c, rx + 0.018, ry + 0.014, 18, 0, Math.PI).map(([x, y]) => [x, 2 * rimY - y]), ...ring(c, rx - 0.018, ry - 0.012, 18, Math.PI, 0).map(([x, y]) => [x, 2 * rimY - y])]), { fill: mix(wick, '#fff', 0.1), shade: 0.5, inkW: 1.2, inkHeavy: 1.8, cast: false, tex: s.T('weave'), texOp: 0.45 });
  if (handle) { const hp = [[-rx * 0.92, rimY], [-rx * 0.7, rimY + h * 0.9], [0, rimY + h * 1.25], [rx * 0.7, rimY + h * 0.9], [rx * 0.92, rimY]]; const a = pp(hp), b = pp(hp.map(([x, y]) => [x * 0.93, y + 0.025]));
    f.part([...a, ...b.reverse()], { fill: mix(wick, '#2a1a0c', 0.15), shade: 0.5, inkW: 1.2, inkHeavy: 1.8, cast: false, tex: s.T('weave'), texOp: 0.5 }); }
  f.line(pp([[-rx * 0.7, 0.004], [rx * 0.7, 0.004]]), 6, '#0e0a08', { op: 0.5, straight: true });
  return s;
}
function loafAt(s, c, a, b, ang) {
  const { f, P, r } = s, pc = P(c[0], c[1]), A = a * s.ppm, B = b * s.ppm, col = mix('#b8783a', '#8a4a1e', r());
  f.part([...ell(pc, A, B, ang, 18)], { fill: col, shade: 0.5, hi: 0.15, inkW: 1.1, inkHeavy: 2, cast: false, tex: s.T('mottle'), texOp: 0.4 });
  for (let k = -1; k <= 1; k++) { const q = add(pc, rot([k * A * 0.45, -B * 0.25], ang)); f.line([add(q, rot([-A * 0.12, -B * 0.25], ang)), add(q, rot([A * 0.12, B * 0.35], ang))], 1.6, mix(col, '#f8e0a8', 0.6)); }
  f.flat(ell(add(pc, rot([-A * 0.2, -B * 0.4], ang)), A * 0.4, B * 0.18, ang, 10), '#f0c880', { op: 0.35 });
}

// ------------------------------------------------------------------------------------------------- HANGING GOODS
// anchored at the hook: y goes down from 0
function onions(seed, set) {
  const s = sprite(seed, set, 0.5, 1.0, 1, { top: true }), { f, P, pp, r } = s;
  const kind = ['onion', 'garlic', 'herb', 'onion', 'herb', 'garlic'][seed % 6], L = 0.6 + r() * 0.25;
  f.line(pp([[0, 0], [jit(r, 0.02), -0.06]]), 2.4, '#5a4628');
  if (kind === 'herb') {
    const col = ['#6a7a3a', '#8a8a4a', '#5a6a40', '#9a7a4a'][seed % 4], n = 30;
    for (let i = 0; i < n; i++) { const a = jit(r, 0.35), Lh = L * (0.6 + r() * 0.4), base = [jit(r, 0.015), -0.08]; const tip = [base[0] + Math.sin(a) * Lh * 0.5, base[1] - Lh];
      f.line(pp([base, [lerp(base, tip, 0.5)[0] + jit(r, 0.02), lerp(base, tip, 0.5)[1]], tip]), 1.4, '#4a3a20', { op: 0.8 });
      for (let k = 0; k < 6; k++) { const t = 0.25 + k * 0.12, q = lerp(base, tip, t), side = k % 2 ? 1 : -1; const lf = pp([q, [q[0] + side * 0.03, q[1] - 0.02], [q[0] + side * 0.05, q[1] - 0.06]]); f.stroke(lf, 4.4, mix(col, r() < 0.3 ? '#c8b870' : '#2a3018', r() * 0.4), { op: 0.95 }); } }
    f.part(pp([[-0.035, -0.06], [0.035, -0.06], [0.03, -0.12], [-0.03, -0.12]]), { fill: '#c8b080', shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false });
    return s;
  }
  // a braided cord, bulbs on alternate sides down it
  const cord = [[0, -0.05], [jit(r, 0.02), -L * 0.5], [jit(r, 0.02), -L]]; f.line(pp(cord), 5, '#a08860'); f.line(pp(cord), 1, '#4a3a20', { dash: '4 3', op: 0.8 });
  const n = kind === 'garlic' ? 8 : 9;
  for (let i = 0; i < n; i++) { const t = 0.08 + (i / (n - 1)) * 0.92, y = -0.05 - t * (L - 0.05), side = i % 2 ? 1 : -1, R = (kind === 'garlic' ? 0.04 : 0.045) + r() * 0.012, cx = side * R * 0.9 + jit(r, 0.01), cy = y - R * 0.3;
    const pc = P(cx, cy), Rp = R * s.ppm, a = side * 0.5 + jit(r, 0.2);
    const col = kind === 'garlic' ? mix('#ece4d4', '#c8a8b8', r() * 0.4) : mix('#b8723a', ['#8a2a3a', '#d8a050', '#a85a2a'][i % 3], 0.4 + r() * 0.3);
    const tp = add(pc, rot([0, -Rp * 1.4], a));
    f.part([tp, add(pc, rot([Rp * 0.55, -Rp * 0.65], a)), add(pc, rot([Rp, Rp * 0.1], a)), add(pc, rot([Rp * 0.7, Rp * 0.85], a)), add(pc, rot([0, Rp * 1.02], a)), add(pc, rot([-Rp * 0.7, Rp * 0.85], a)), add(pc, rot([-Rp, Rp * 0.1], a)), add(pc, rot([-Rp * 0.55, -Rp * 0.65], a))], { fill: col, shade: 0.5, hi: 0.12, inkW: 1.1, inkHeavy: 1.9, cast: i > 0 });
    for (const k of [-0.5, 0, 0.5]) f.line([add(pc, rot([k * Rp * 0.5, -Rp * 0.9], a)), add(pc, rot([k * Rp * 1.1, 0], a)), add(pc, rot([k * Rp * 0.6, Rp * 0.9], a))], 0.9, kind === 'garlic' ? '#8a7a7a' : '#5a2a10', { op: 0.6 });
    f.line([tp, P(cx * 0.2, y + 0.01)], 1.6, kind === 'garlic' ? '#d8ccb0' : '#9a7040');
    if (kind === 'garlic') f.line([add(pc, rot([-Rp * 0.3, Rp * 1.0], a)), add(pc, rot([0, Rp * 1.25], a)), add(pc, rot([Rp * 0.3, Rp * 1.0], a))], 1, '#c8b898');
  }
  f.line(pp([[jit(r, 0.02), -L], [jit(r, 0.03), -L - 0.08]]), 2.4, '#a08860');
  return s;
}
function hanging(seed, set) {
  const s = sprite(seed, set, 0.6, 0.9, 1, { top: true }), { f, P, pp, r } = s;
  const kind = ['ham', 'sausage', 'flitch', 'ham', 'sausage'][seed % 5];
  f.line(pp([[0, 0], [0, -0.1]]), 2.2, '#8a7a5a');
  if (kind === 'ham') {
    const L = 0.5 + r() * 0.12, wb = 0.17 + r() * 0.04, col = mix('#7a2a1c', '#5a2414', r());
    const out = [[-0.03, -0.12], [0.03, -0.12], [0.05, -0.22], [wb * 0.7, -L * 0.5], [wb, -L * 0.72], [wb * 0.9, -L * 0.92], [wb * 0.3, -L - 0.02], [-wb * 0.5, -L * 0.98], [-wb * 0.95, -L * 0.8], [-wb * 0.85, -L * 0.55], [-0.06, -0.26], [-0.04, -0.2]];
    const pts = pp(out); let net = ''; const b = E.bbox(pts);
    for (let k = -10; k < 14; k++) { const x0 = b[0] + k * 18; net += `<path d="M${x0} ${b[1]} L${x0 + (b[3] - b[1]) * 0.6} ${b[3]} M${x0 + (b[3] - b[1]) * 0.6} ${b[1]} L${x0} ${b[3]}" stroke="#e8dcc0" stroke-width="1.6" opacity="0.75" fill="none"/>`; }
    f.part(pts, { fill: col, shade: 0.5, hi: 0.15, inkW: 1.4, inkHeavy: 2.8, tex: s.T('mottle'), texOp: 0.5, over: net });
    f.part(pp([[-0.025, -0.07], [0.025, -0.07], [0.03, -0.15], [-0.03, -0.15]]), { fill: '#e8dcc0', shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false });
    f.flat(ell(P(-wb * 0.2, -L * 0.62), 0.05 * s.ppm, 0.12 * s.ppm, 0.3, 14), '#d8a878', { op: 0.25 });
    return s;
  }
  if (kind === 'flitch') {
    const w = 0.24 + r() * 0.06, L = 0.42 + r() * 0.1, ang = jit(r, 0.06);
    const out = [[-w / 2, -0.12], [w / 2, -0.14], [w / 2 + 0.02, -L], [-w / 2 + 0.02, -L + 0.03]].map(([x, y]) => [x + ang * y, y]);
    f.part(pp(out), { fill: '#6a3a24', shade: 0.45, inkW: 1.3, inkHeavy: 2.6, tex: s.T('mottle'), texOp: 0.5, sharp: true });
    for (let k = 0; k < 5; k++) { const y = -0.16 - k * (L - 0.18) / 5; f.line(pp([[-w / 2 + ang * y, y], [w / 2 + ang * y, y - 0.01]]), k % 2 ? 5 : 3, k % 2 ? '#e8d4b0' : '#9a4a30', { op: 0.75 }); }
    f.line(pp([[-0.02, -0.1], [0.0, -0.06], [0.02, -0.1], [0.0, -0.14]]), 3, '#3a3a40');
    return s;
  }
  // sausages: a loop of links in a long U, tied between
  const n = 9 + Math.floor(r() * 4), col = mix('#8a3424', '#5a2a1a', r()), pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = Math.PI * t; pts.push([-Math.cos(a) * 0.12 + jit(r, 0.005), -0.1 - Math.sin(a) * 0.42 - (t < 0.5 ? t : 1 - t) * 0.1]); }
  for (let i = 0; i < n; i++) { const a = P(pts[i][0], pts[i][1]), b = P(pts[i + 1][0], pts[i + 1][1]); const lk = E.limb(a, b, 0.05 * s.ppm, 0.05 * s.ppm, { steps: 6 });
    f.part(lk, { fill: mix(col, '#2a1008', r() * 0.3), shade: 0.5, hi: 0.2, inkW: 1.1, inkHeavy: 2, cast: i > 0, tex: s.T('mottle'), texOp: 0.4 });
    f.flat(ell(lerp(a, b, 0.45), 4, 2, Math.atan2(b[1] - a[1], b[0] - a[0]), 8), '#e8b090', { op: 0.5 }); f.raw(`<circle cx="${a[0]}" cy="${a[1]}" r="3" fill="#d8c8a0" stroke="#1a120c" stroke-width="0.8"/>`); }
  f.line([P(0, -0.1), P(pts[0][0], pts[0][1])], 2, '#c8b890'); f.line([P(0, -0.1), P(pts[n][0], pts[n][1])], 2, '#c8b890');
  return s;
}

// ------------------------------------------------------------------------------------------------- SHELF GOODS
function jar(seed, set) {
  const s = sprite(seed, set, 0.4, 0.5), { f, P, pp, r } = s;
  const w = 0.07 + r() * 0.05, h = 0.14 + r() * 0.14, col = ['#6a4a2e', '#4e5a3a', '#8a6a3e', '#5a3a2a', '#7a6a58', '#3e4a4a'][seed % 6], lid = Math.floor(r() * 3);
  const out = [[-w * 0.7, 0, 1], [w * 0.7, 0, 1], [w * 0.95, h * 0.18], [w, h * 0.5], [w * 0.8, h * 0.82], [w * 0.55, h * 0.9], [w * 0.6, h, 1], [-w * 0.6, h, 1], [-w * 0.55, h * 0.9], [-w * 0.8, h * 0.82], [-w, h * 0.5], [-w * 0.95, h * 0.18]];
  f.part(pp(out), { fill: col, shade: 0.5, hi: 0.2, inkW: 1.3, inkHeavy: 2.6, tex: s.T('mottle'), texOp: 0.35 });
  f.part(pp([[-w * 0.95, h * 0.5], [w * 0.98, h * 0.5], [w * 0.96, h * 0.62], [-w * 0.94, h * 0.6]]), { fill: mix(col, '#e8d8b0', 0.25), shade: 0.4, inkW: 0, inkHeavy: 0, cast: false, opacity: 0.4 });
  f.stroke(pp([[-w * 0.55, h * 0.78], [-w * 0.75, h * 0.5], [-w * 0.6, h * 0.2]]), 4, '#fff8e8', { op: 0.35 });
  if (lid === 0) { f.part(pp([[-w * 0.75, h - 0.01], [w * 0.75, h - 0.01], [w * 0.68, h + 0.04], [0, h + 0.055], [-w * 0.68, h + 0.04]]), { fill: '#d8ccb0', tex: s.T('weave'), texOp: 0.5, shade: 0.45, inkW: 1.1, inkHeavy: 1.6, cast: false });
    for (let k = 0; k < 4; k++) f.line(pp([[-w * 0.6 + k * w * 0.4, h + 0.03], [-w * 0.65 + k * w * 0.4 + jit(r, 0.01), h - 0.04]]), 1.2, '#8a7a60', { op: 0.6 });
    f.line(pp([[-w * 0.62, h - 0.005], [w * 0.62, h - 0.005]]), 2.4, '#8a3a24'); }
  else if (lid === 1) f.part(pp([[-w * 0.35, h], [w * 0.35, h], [w * 0.3, h + 0.04], [-w * 0.3, h + 0.04]]), { fill: '#8a6a44', shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: false });
  else f.part(pp([[-w * 0.62, h], [w * 0.62, h], [w * 0.5, h + 0.02], [-w * 0.5, h + 0.02]]), { fill: '#8a2a1e', shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false });
  if (r() < 0.6) { const lw = w * 0.9, ly = h * 0.32; f.part(pp([[-lw * 0.8, ly], [lw * 0.8, ly + 0.005], [lw * 0.78, ly + 0.07], [-lw * 0.8, ly + 0.065]]), { fill: '#d8c8a0', shade: 0.3, inkW: 0.9, inkHeavy: 1.1, cast: false, hatch: false });
    for (let k = 0; k < 2; k++) f.line(pp([[-lw * 0.6, ly + 0.025 + k * 0.022], [lw * (0.2 + r() * 0.4), ly + 0.025 + k * 0.022]]), 1.3, '#4a3020', { op: 0.7 }); }
  if (r() < 0.4) f.flat(pp([[w * 0.6, h * 0.95], [w * 0.75, h * 0.88], [w * 0.7, h * 0.8]]), '#e8d8b8', { op: 0.6 });   // a chip
  return s;
}
function bottle(seed, set) {
  const s = sprite(seed, set, 0.3, 0.5), { f, P, pp, r } = s;
  const w = 0.035 + r() * 0.025, h = 0.18 + r() * 0.12, nh = 0.06 + r() * 0.04, col = ['#3a5a3a', '#5a3a1e', '#2a4a5a', '#4a5a2a', '#6a4a2a', '#2e3e4e'][seed % 6], sq = r() < 0.3;
  const out = [[-w, 0, 1], [w, 0, 1], [w, h * 0.7, sq ? 1 : 0], [w * 0.4, h * 0.86], [w * 0.32, h + nh * 0.5], [w * 0.36, h + nh, 1], [-w * 0.36, h + nh, 1], [-w * 0.32, h + nh * 0.5], [-w * 0.4, h * 0.86], [-w, h * 0.7, sq ? 1 : 0]];
  f.part(pp(out), { fill: col, shade: 0.55, hi: 0.25, inkW: 1.2, inkHeavy: 2.4 });
  const lv = h * (0.3 + r() * 0.4); f.part(pp([[-w + 0.004, 0.004], [w - 0.004, 0.004], [w - 0.004, lv], [-w + 0.004, lv - 0.005]]), { fill: mix(col, '#0a0604', 0.5), shade: 0.2, inkW: 0, inkHeavy: 0, cast: false, hatch: false, opacity: 0.7 });
  f.stroke(pp([[-w * 0.55, h * 0.12], [-w * 0.6, h * 0.45], [-w * 0.5, h * 0.72]]), 4.5, '#f0faff', { op: 0.55 }); f.line(pp([[w * 0.5, h * 0.15], [w * 0.55, h * 0.55]]), 1.4, '#e0f0ff', { op: 0.4 });
  f.part(pp([[-w * 0.3, h + nh - 0.005], [w * 0.3, h + nh - 0.005], [w * 0.26, h + nh + 0.03], [-w * 0.26, h + nh + 0.03]]), { fill: r() < 0.5 ? '#a8845a' : '#8a2a1e', shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false });
  if (r() < 0.5) { f.part(pp([[-w * 0.8, h * 0.3], [w * 0.8, h * 0.3], [w * 0.8, h * 0.55], [-w * 0.8, h * 0.55]]), { fill: '#d8c8a0', shade: 0.3, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false }); f.line(pp([[-w * 0.5, h * 0.42], [w * 0.4, h * 0.42]]), 1.2, '#4a3020', { op: 0.7 }); }
  return s;
}
function cheese(seed, set) {
  const s = sprite(seed, set, 0.5, 0.35), { f, P, pp, r } = s;
  const kind = seed % 3, R = 0.1 + r() * 0.05, h = 0.07 + r() * 0.04, col = mix('#d8a848', '#b87a2a', r()), ry = R * 0.28;
  if (kind === 2) { f.part(pp([[-R, 0], [R, 0], [R * 1.05, h], [R * 0.6, h + ry], [-R * 0.6, h + ry], [-R * 1.05, h]]), { fill: '#d8ccb0', tex: s.T('weave'), texOp: 0.6, shade: 0.45, inkW: 1.2, inkHeavy: 2.2 }); f.line(pp([[-R, h * 0.6], [R, h * 0.55]]), 2.4, '#8a6a40'); f.line(pp([[0, 0.01], [0.02, h + ry]]), 2.4, '#8a6a40'); return s; }
  f.part(pp([...ring([0, h], R, ry, 12, 0, Math.PI).map(([x, y]) => [x, 2 * h - y]), [-R, 0.01], ...ring([0, 0.01], R, ry, 12, Math.PI, 0)].map(([x, y]) => [x, y])), { fill: col, shade: 0.5, inkW: 1.3, inkHeavy: 2.4, tex: s.T('mottle'), texOp: 0.5 });
  f.part(pp(ring([0, h], R, ry, 22)), { fill: mix(col, '#fff0c0', 0.35), shade: 0.3, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false });
  if (kind === 1) { f.part(pp([[0, h], [R, h], [R * 0.7, h + ry * 0.72], [0, h]]), { fill: '#3a2a1a', shade: 0, inkW: 1, inkHeavy: 0, cast: false, hatch: false });
    f.part(pp([[0, h], [R * 0.98, h], [R * 0.98, 0.012], [0, 0.012 - ry * 0.3]]), { fill: '#f0d890', shade: 0.25, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false }); }
  return s;
}
function candles(seed, set) {
  const s = sprite(seed, set, 0.3, 0.5), { f, P, pp, r } = s;
  const n = 3 + seed % 4;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.028 + jit(r, 0.004), h = 0.18 + r() * 0.1, c = mix('#e8dcc0', '#c8b080', r());
    f.part(pp([[x - 0.012, 0], [x + 0.012, 0], [x + 0.011, h], [x - 0.011, h]]), { fill: c, shade: 0.4, hi: 0.2, inkW: 1, inkHeavy: 1.4, cast: false, sharp: true, hatch: false });
    f.line(pp([[x, h], [x + 0.003, h + 0.018]]), 1.6, '#1a120c'); }
  f.line(pp([[-(n / 2) * 0.03, 0.06], [(n / 2) * 0.03, 0.065]]), 3, '#a0885a');
  return s;
}
function roll(seed, set) {
  const s = sprite(seed, set, 0.45, 0.3), { f, P, pp, r } = s;
  const kind = seed % 3;
  if (kind === 0) { const L = 0.16 + r() * 0.06, R = 0.035; f.part(pp([[-L, 0], [L, 0], [L, R * 2], [-L, R * 2]]), { fill: '#e0d2b0', shade: 0.4, inkW: 1.2, inkHeavy: 2, sharp: true });
    f.part(pp(ring([L, R], R * 0.4, R, 12)), { fill: '#c8b890', shade: 0.3, inkW: 1, inkHeavy: 1, cast: false }); f.line(pp([[0.02, 0], [0.02, R * 2]]), 3, '#8a2a20'); f.line(pp([[0.02, 0.005], [0.05, -0.03]]), 2, '#8a2a20'); }
  else { const L = 0.2 + r() * 0.06, R = 0.05 + r() * 0.02, col = kind === 1 ? ['#5a3a6a', '#3a4a6a', '#7a2a24', '#5a5a3a'][seed % 4] : '#d8c8a8';
    f.part(pp([[-L, 0], [L, 0], [L, R * 2], [-L, R * 2]]), { fill: col, tex: s.T(kind === 1 ? 'weave' : 'mottle'), texOp: 0.5, shade: 0.45, inkW: 1.2, inkHeavy: 2.2, sharp: true });
    f.part(pp(ring([-L, R], R * 0.4, R, 14)), { fill: mix(col, '#fff', 0.15), shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false });
    for (let k = 0; k < 3; k++) f.line(pp(ring([-L, R], R * 0.4 * (0.3 + k * 0.22), R * (0.3 + k * 0.22), 10)), 0.9, '#1a120c', { op: 0.5 }); }
  return s;
}

// ------------------------------------------------------------------------------------------------- ANIMALS
// a hen: hackles, a wing of scalloped feathers, the fanned tail; standing (frame 0) or head down pecking (frame 1)
const PLUMAGE = { brown: ['#8a4a24', '#c88a4a', '#5a2a14'], white: ['#e4dccc', '#fff8ec', '#a8a090'], black: ['#26242e', '#5a6070', '#101018'], speckle: ['#6a6a6a', '#d8d4c8', '#2a2a2e'], buff: ['#c89a5a', '#e8c890', '#8a6030'] };
function hen(seed, set, dir, frame, plum) {
  const s = sprite(seed, set, 0.6, 0.6, dir), { f, P, pp, r } = s;
  const [c0, c1, c2] = PLUMAGE[plum], sz = 0.9 + r() * 0.2, Q = (x, y) => [x * sz, y * sz];
  const leg = '#d8a830';
  // far leg, then body
  const legAt = (x, ph) => { f.line(pp([Q(x, 0.13), Q(x + 0.005, 0.06), Q(x + ph, 0.005)]), 3.4, mix(leg, '#5a4010', 0.3)); f.line(pp([Q(x + ph - 0.03, 0.002), Q(x + ph + 0.04, 0.0)]), 2.4, mix(leg, '#5a4010', 0.3)); f.line(pp([Q(x + ph, 0.004), Q(x + ph - 0.02, 0.02)]), 2, mix(leg, '#5a4010', 0.3)); };
  legAt(-0.02, 0.01);
  const pk = frame === 1, hx = pk ? 0.17 : 0.11, hy = pk ? 0.06 : 0.32;
  const tail = [[-0.14, 0.2], [-0.2, 0.3], [-0.2, 0.38, 1], [-0.15, 0.34], [-0.13, 0.36, 1], [-0.1, 0.27]];
  const body = [[0.08, pk ? 0.18 : 0.22], [0.12, 0.17], [0.1, 0.11], [0.03, 0.08], [-0.08, 0.09], [-0.15, 0.14], [-0.18, 0.22], ...tail.slice(1), [-0.04, 0.25], [0.04, pk ? 0.22 : 0.25]];
  const bp = pp(body.map(([x, y, k]) => [...Q(x, y), k]));
  let sc = ''; { for (let i = 0; i < 26; i++) { const q = P(...Q(-0.16 + r() * 0.26, 0.1 + r() * 0.14)); sc += `<path d="M${q[0] - 6} ${q[1]} q6 7 12 0" fill="none" stroke="${c2}" stroke-width="1.2" opacity="0.6"/>`; }
    if (plum === 'speckle') for (let i = 0; i < 40; i++) { const q = P(...Q(-0.18 + r() * 0.3, 0.1 + r() * 0.2)); sc += `<circle cx="${q[0]}" cy="${q[1]}" r="${1.4 + r() * 1.4}" fill="#f0ece0" opacity="0.8"/>`; } }
  f.part(bp, { fill: c0, shade: 0.45, hi: 0.12, inkW: 1.3, inkHeavy: 2.6, over: sc, tex: s.T('mottle'), texOp: 0.3 });
  // tail feathers, sickles
  for (let k = 0; k < 4; k++) f.stroke(pp([Q(-0.12, 0.24 + k * 0.02), Q(-0.18 - k * 0.01, 0.3 + k * 0.025), Q(-0.17 - k * 0.02, 0.36 + k * 0.01)]), 4, k % 2 ? c2 : mix(c0, c2, 0.5), { op: 0.8 });
  // the wing
  const wing = [[0.05, 0.2], [0.02, 0.13], [-0.08, 0.12], [-0.15, 0.16], [-0.13, 0.2], [-0.04, 0.22]];
  f.part(pp(wing.map(([x, y]) => Q(x, y))), { fill: mix(c0, c2, 0.25), shade: 0.5, inkW: 1.1, inkHeavy: 1.8, cast: false, tex: s.T('mottle'), texOp: 0.3 });
  for (let k = 0; k < 5; k++) { const x = -0.13 + k * 0.035; f.line(pp([Q(x, 0.13 + k * 0.004), Q(x - 0.02, 0.16), Q(x - 0.005, 0.19)]), 1.2, c2, { op: 0.7 }); }
  // neck hackles and head
  const neck = pk ? [[0.06, 0.22], [0.12, 0.18], [0.16, 0.1], [0.2, 0.06], [0.14, 0.04], [0.1, 0.1], [0.06, 0.14]] : [[0.04, 0.24], [0.08, 0.3], [0.1, 0.35], [0.15, 0.34], [0.14, 0.27], [0.12, 0.19], [0.08, 0.16]];
  f.part(pp(neck.map(([x, y]) => Q(x, y))), { fill: mix(c0, c1, 0.4), shade: 0.45, inkW: 1.1, inkHeavy: 1.9, cast: false, tex: s.T('mottle'), texOp: 0.3 });
  for (let k = 0; k < 6; k++) f.line(pp([Q(neck[2][0] + jit(r, 0.02), neck[2][1] + jit(r, 0.02)), Q(neck[6][0] + jit(r, 0.02), neck[6][1] + jit(r, 0.02))]), 1.1, mix(c1, '#fff', 0.2), { op: 0.5 });
  const hd = P(...Q(hx, hy)), HR = 0.035 * sz * s.ppm, a = pk ? 0.9 : 0;
  f.part(ell(hd, HR * 1.15, HR, a, 14), { fill: mix(c0, c1, 0.3), shade: 0.45, inkW: 1.1, inkHeavy: 1.8, cast: false });
  const bk = add(hd, rot([HR * 1.1, HR * 0.1], a)); f.part([bk, add(bk, rot([HR * 0.8, HR * 0.25], a)), add(bk, rot([0, HR * 0.45], a))], { fill: '#d8a830', shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false, sharp: true, hatch: false });
  const comb = [0, 1, 2].map(k => add(hd, rot([-HR * 0.5 + k * HR * 0.45, -HR * 1.0 - (k === 1 ? HR * 0.4 : HR * 0.2)], a)));
  f.part([add(hd, rot([-HR * 0.7, -HR * 0.7], a)), ...comb, add(hd, rot([HR * 0.8, -HR * 0.6], a))], { fill: '#c02a20', shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false });
  f.part(ell(add(hd, rot([HR * 0.8, HR * 0.9], a)), HR * 0.25, HR * 0.4, a, 10), { fill: '#b02420', shade: 0.4, inkW: 0.9, inkHeavy: 1, cast: false });
  const ey = add(hd, rot([HR * 0.35, -HR * 0.15], a)); f.raw(`<circle cx="${ey[0]}" cy="${ey[1]}" r="${HR * 0.22}" fill="#e8a020" stroke="#1a120c" stroke-width="1"/><circle cx="${ey[0] + dir * 0.5}" cy="${ey[1]}" r="${HR * 0.1}" fill="#0a0604"/>`);
  legAt(0.03, pk ? 0.03 : 0.0);
  return s;
}
function cat(seed, set, dir, frame) {
  const s = sprite(seed, set, 0.5, 0.5, dir), { f, P, pp, r } = s;
  const tabby = seed % 2 === 1, col = tabby ? '#8a6a46' : '#24222a', dk = tabby ? '#3a2a1a' : '#0e0c12', lt = tabby ? '#c8a878' : '#4a4a5a';
  const tail = frame === 1 ? [[-0.1, 0.02], [0.02, -0.005], [0.12, 0.01], [0.16, 0.06, 1]] : [[-0.1, 0.02], [0.0, -0.01], [0.1, 0.0], [0.15, 0.03]];
  f.part(E.limb(P(...tail[0]), P(...tail[1]), 0.04 * s.ppm, 0.035 * s.ppm), { fill: col, shade: 0.4, inkW: 1.2, inkHeavy: 1.8 });
  const body = [[-0.12, 0.0, 1], [0.06, 0.0], [0.08, 0.04], [0.07, 0.12], [0.06, 0.2], [0.05, 0.25], [0.0, 0.27], [-0.06, 0.22], [-0.12, 0.13], [-0.15, 0.06]];
  let st = ''; if (tabby) for (let k = 0; k < 7; k++) { const q0 = P(-0.14 + k * 0.03, 0.2 - k * 0.01), q1 = P(-0.12 + k * 0.03, 0.04); st += `<path d="M${q0[0]} ${q0[1]} Q${(q0[0] + q1[0]) / 2 - 6} ${(q0[1] + q1[1]) / 2} ${q1[0]} ${q1[1]}" stroke="${dk}" stroke-width="4" fill="none" opacity="0.55"/>`; }
  f.part(pp(body), { fill: col, shade: 0.45, inkW: 1.3, inkHeavy: 2.6, over: st, tex: s.T('mottle'), texOp: 0.3 });
  f.part(E.limb(P(...tail[1]), P(...tail[2]), 0.035 * s.ppm, 0.03 * s.ppm), { fill: col, shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false });
  f.part(E.limb(P(...tail[2]), P(...tail[3]), 0.03 * s.ppm, 0.02 * s.ppm), { fill: tabby ? dk : col, shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false });
  for (const x of [0.02, 0.06]) f.part(pp([[x - 0.02, 0.0], [x + 0.025, 0.0], [x + 0.02, 0.14], [x - 0.015, 0.14]]), { fill: mix(col, lt, 0.15), shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false });
  const hd = P(0.04, 0.3), HR = 0.055 * s.ppm;
  f.part([add(hd, [-HR, -HR * 0.2]), add(hd, [-HR * 0.85, -HR * 1.25, 1]), add(hd, [-HR * 0.35, -HR * 0.75]), add(hd, [HR * 0.35, -HR * 0.75]), add(hd, [HR * 0.85, -HR * 1.25, 1]), add(hd, [HR, -HR * 0.2]), add(hd, [HR * 0.75, HR * 0.6]), add(hd, [0, HR * 0.85]), add(hd, [-HR * 0.75, HR * 0.6])].map(q => q.length === 3 ? q : [q[0] + (q === hd ? 0 : 0), q[1]]), { fill: col, shade: 0.45, inkW: 1.2, inkHeavy: 2.2, cast: false });
  for (const sx of [-1, 1]) { f.flat([add(hd, [sx * HR * 0.75, -HR * 0.35]), add(hd, [sx * HR * 0.8, -HR * 1.05]), add(hd, [sx * HR * 0.45, -HR * 0.65])], tabby ? '#c88a7a' : '#4a3040', { op: 0.8 });
    const e = add(hd, [sx * HR * 0.38 + dir * HR * 0.08, -HR * 0.05]); f.raw(`<ellipse cx="${e[0]}" cy="${e[1]}" rx="${HR * 0.2}" ry="${HR * 0.15}" fill="#c8d040" stroke="#0a0806" stroke-width="1"/><ellipse cx="${e[0]}" cy="${e[1]}" rx="${HR * 0.05}" ry="${HR * 0.13}" fill="#0a0806"/><circle cx="${e[0] - HR * 0.06}" cy="${e[1] - HR * 0.05}" r="${HR * 0.04}" fill="#fff"/>`); }
  const ns = add(hd, [dir * HR * 0.08, HR * 0.35]); f.flat([ns, add(ns, [-HR * 0.1, -HR * 0.08]), add(ns, [HR * 0.1, -HR * 0.08])], '#c88a8a');
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) f.line([add(ns, [sx * HR * 0.2, HR * 0.05]), add(ns, [sx * HR * 1.1, -HR * 0.1 + k * HR * 0.15])], 0.9, '#d8d0c0', { op: 0.6 });
  return s;
}
function crow(seed, set, dir, frame) {
  const s = sprite(seed, set, 0.6, 0.5, dir), { f, P, pp, r } = s;
  const col = '#1c1c24', sheen = '#4a5a7a';
  f.line(pp([[-0.01, 0.07], [-0.02, 0.0]]), 3, '#2a2a2e'); f.line(pp([[0.02, 0.07], [0.03, 0.0]]), 3, '#2a2a2e');
  for (const x of [-0.02, 0.03]) f.line(pp([[x - 0.03, 0.0], [x + 0.04, 0.0]]), 2.2, '#2a2a2e');
  f.part(pp([[-0.06, 0.12], [-0.2, 0.08], [-0.24, 0.07, 1], [-0.19, 0.11], [-0.05, 0.16]]), { fill: col, shade: 0.4, inkW: 1.1, inkHeavy: 1.8 });
  const body = [[0.09, 0.2], [0.08, 0.13], [0.03, 0.07], [-0.05, 0.08], [-0.1, 0.12], [-0.06, 0.18], [0.02, 0.21]];
  f.part(pp(body), { fill: col, shade: 0.4, hi: 0.1, inkW: 1.3, inkHeavy: 2.6, tex: s.T('mottle'), texOp: 0.25 });
  if (frame === 1) { const wg = [[0.0, 0.19], [-0.12, 0.3], [-0.26, 0.33, 1], [-0.2, 0.27], [-0.25, 0.25, 1], [-0.17, 0.21], [-0.21, 0.18, 1], [-0.1, 0.15]]; f.part(pp(wg), { fill: mix(col, sheen, 0.15), shade: 0.4, inkW: 1.2, inkHeavy: 2 }); }
  else { f.part(pp([[0.05, 0.19], [0.0, 0.12], [-0.09, 0.1], [-0.14, 0.11], [-0.06, 0.17]]), { fill: mix(col, sheen, 0.12), shade: 0.45, inkW: 1.1, inkHeavy: 1.8, cast: false });
    for (let k = 0; k < 4; k++) f.line(pp([[-0.12 + k * 0.03, 0.11], [-0.1 + k * 0.03, 0.15]]), 1.1, '#6a7a9a', { op: 0.5 }); }
  const hd = P(0.1, 0.23), HR = 0.035 * s.ppm;
  f.part(ell(hd, HR, HR * 0.92, 0, 14), { fill: col, shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false });
  const bk = add(hd, [dir * HR * 0.8, HR * 0.05]); f.part([add(bk, [0, -HR * 0.32]), add(bk, [dir * HR * 1.4, HR * 0.12]), add(bk, [0, HR * 0.3])], { fill: '#2a2a30', shade: 0.3, inkW: 1.1, inkHeavy: 1.3, cast: false, sharp: true });
  const ey = add(hd, [dir * HR * 0.3, -HR * 0.2]); f.raw(`<circle cx="${ey[0]}" cy="${ey[1]}" r="${HR * 0.18}" fill="#0a0a0e" stroke="#6a6a7a" stroke-width="0.8"/><circle cx="${ey[0] - HR * 0.05}" cy="${ey[1] - HR * 0.06}" r="${HR * 0.06}" fill="#fff"/>`);
  f.line([add(hd, [-HR * 0.8, -HR * 0.6]), add(hd, [HR * 0.2, -HR * 0.95])], 1.4, sheen, { op: 0.6 });
  return s;
}
// the mule: one outline from tail to muzzle (croup, back, withers, crest, poll, the long face, jowl, throat, chest,
// belly, buttock), legs as jointed tubes (forearm, knee, cannon, fetlock, pastern, hoof; gaskin and the hock's angle
// behind), the pale muzzle and eye ring a mule has, long ears, a brush of mane, collar and hames, bridle and blinker
function mule(seed, set, dir, frame) {
  const s = sprite(seed, set, 2.4, 2.0, dir), { f, P, pp, r } = s;
  const coat = '#5a4636', dk = '#2a2018', pale = '#a8967e', hoof = '#1e1810', far = mix(coat, '#0e0a10', 0.38);
  const look = (c, o = {}) => Object.assign({ fill: c, shade: 0.45, hi: 0.1, inkW: 1.4, inkHeavy: 2.8, tex: s.T('mottle'), texOp: 0.35 }, o);
  const legC = (pts, ws, col, cast) => f.part(K.chain(pp(pts), ws.map(w => w * s.ppm), { steps: 6 }), look(col, { cast, inkW: 1.3, inkHeavy: 2.4 }));
  const hoofAt = (x, col) => { f.part(pp([[x - 0.06, 0, 1], [x + 0.07, 0, 1], [x + 0.05, 0.075], [x - 0.045, 0.08]]), { fill: hoof, shade: 0.3, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false });
    f.part(pp([[x - 0.045, 0.075], [x + 0.05, 0.072], [x + 0.03, 0.12], [x - 0.04, 0.125]]), look(mix(col, pale, 0.25), { cast: false, inkW: 1, inkHeavy: 1.2 })); };
  // legs as the bones run: forearm to the flat knee, the thin cannon, the fetlock's knob, the sloped pastern; behind,
  // the gaskin angled back to the point of the hock, then straight down
  const fore = (x, col, cast, lift = 0) => { legC([[x - 0.02, 0.86], [x, 0.62], [x + 0.01, 0.45], [x + 0.012, 0.4], [x + 0.015 + lift, 0.2], [x + 0.02 + lift * 1.6, 0.15 + lift * 0.4], [x + 0.045 + lift * 2, 0.1 + lift * 0.4]], [0.19, 0.13, 0.1, 0.085, 0.07, 0.088, 0.066], col, cast);
    f.line(pp([[x - 0.03, 0.46], [x + 0.04, 0.45]]), 1.2, dk, { op: 0.5 }); hoofAt(x + 0.05 + lift * 2, col); };
  const hind = (x, col, cast) => { legC([[x + 0.08, 0.92], [x - 0.02, 0.68], [x - 0.1, 0.5], [x - 0.1, 0.45], [x - 0.08, 0.22], [x - 0.07, 0.15], [x - 0.045, 0.1]], [0.26, 0.16, 0.11, 0.095, 0.072, 0.088, 0.066], col, cast);
    f.part(pp([[x - 0.15, 0.5], [x - 0.11, 0.56], [x - 0.08, 0.5], [x - 0.11, 0.46]]), look(col, { cast: false, inkW: 1.1, inkHeavy: 1.4 })); hoofAt(x - 0.04, col); };
  // far legs
  fore(0.4, far, false, frame === 1 ? 0.015 : 0); hind(-0.48, far, false);
  hind(-0.4, coat, true); fore(0.48, coat, true);   // the near legs too: the body's lower edge laps their tops
  // tail behind the buttock
  const sw = frame === 1 ? 0.05 : 0;
  const tail = [[-0.68, 1.12], [-0.78, 1.04], [-0.84 + sw * 0.4, 0.84], [-0.86 + sw, 0.6], [-0.83 + sw * 1.2, 0.42, 1], [-0.77 + sw, 0.46], [-0.74 + sw * 0.6, 0.64], [-0.72, 0.88], [-0.66, 1.04]];
  let hair = ''; for (let k = 0; k < 16; k++) { const a0 = P(-0.74 + jit(r, 0.03), 1.0 - r() * 0.1), a1 = P(-0.83 + sw * 0.5 + jit(r, 0.04), 0.7), a2 = P(-0.82 + sw + jit(r, 0.05), 0.44 + r() * 0.05); hair += `<path d="M${a0[0]} ${a0[1]} Q${a1[0]} ${a1[1]} ${a2[0]} ${a2[1]}" fill="none" stroke="${k % 3 ? '#5a4a3c' : '#0a0806'}" stroke-width="1.3" opacity="0.6"/>`; }
  f.part(pp(tail), { fill: '#2a2018', shade: 0.45, inkW: 1.2, inkHeavy: 2.2, cast: false, over: hair });
  // the body in one outline
  const hd = frame === 1 ? -0.06 : 0, H = (x, y) => [x, y + hd * Math.max(0, Math.min(1, (x - 0.45) / 0.3))];
  const out = [[-0.7, 1.12], [-0.58, 1.2], [-0.4, 1.21], [-0.15, 1.13], [0.1, 1.15], [0.3, 1.25], H(0.46, 1.36), H(0.62, 1.52), H(0.74, 1.64), H(0.8, 1.64), H(0.86, 1.58), H(0.96, 1.42), H(1.06, 1.27), H(1.12, 1.19), H(1.12, 1.11, 1), H(1.07, 1.07), H(1.0, 1.08), H(0.9, 1.17), H(0.83, 1.26), H(0.76, 1.3), H(0.68, 1.22),
    [0.62, 1.08], [0.6, 0.94], [0.56, 0.82], [0.46, 0.74], [0.26, 0.68], [0.0, 0.67], [-0.22, 0.7], [-0.38, 0.76], [-0.46, 0.8], [-0.56, 0.84], [-0.68, 0.9], [-0.74, 1.0]];
  const bp = pp(out);
  const shadeOver = `<path d="${E.smooth(pp([[-0.4, 0.78], [0, 0.69], [0.4, 0.74], [0.3, 0.8], [-0.3, 0.84]]))}" fill="${pale}" opacity="0.12"/>` + `<path d="${E.smooth(pp([H(0.98, 1.3), H(1.12, 1.19), H(1.1, 1.08), H(0.98, 1.1), H(0.94, 1.2)]))}" fill="${pale}" opacity="0.8"/>`;
  f.part(bp, look(coat, { inkW: 1.6, inkHeavy: 3.6, over: shadeOver }));
  // muscle and bone under the hide: shoulder blade, the ribs' barrel, the hip and the round of the quarters, jaw, neck
  for (const ln of [[[0.32, 1.2], [0.42, 1.0], [0.5, 0.84]], [[0.05, 1.08], [0.1, 0.9], [0.06, 0.74]], [[-0.38, 1.16], [-0.42, 1.02], [-0.52, 0.88]], [[-0.62, 1.08], [-0.55, 0.96], [-0.5, 0.86]], [H(0.82, 1.24), H(0.86, 1.35), H(0.9, 1.4)], [[0.5, 1.28], [0.58, 1.16], [0.62, 1.04]]])
    f.stroke(pp(ln), 3, dk, { op: 0.4 });
  f.stroke(pp([[-0.3, 1.16], [0.0, 1.1], [0.25, 1.18]]), 3.4, mix(coat, '#ffe8c8', 0.35), { op: 0.45 });
  for (let k = 0; k < 4; k++) f.line(pp([[0.12 + k * 0.06, 1.02 - k * 0.01], [0.1 + k * 0.06, 0.8]]), 1.1, dk, { op: 0.3 });
  // mane, a short dark brush along the crest; ears; eye with its pale ring; nostril
  { const top = [], bot = []; for (let k = 0; k <= 12; k++) { const t = k / 12, b = lerp(H(0.3, 1.25), H(0.72, 1.63), t); top.push([b[0] - 0.035 + jit(r, 0.008), b[1] + 0.065 + jit(r, 0.01)]); bot.push([b[0] + 0.01, b[1] - 0.015]); }
    let st = ''; for (let k = 0; k < 30; k++) { const t = r(), b = P(...lerp(H(0.3, 1.25), H(0.72, 1.63), t)), q = add(b, [-0.035 * s.ppm, -0.07 * s.ppm]); st += `<path d="M${b[0]} ${b[1]} L${q[0]} ${q[1]}" stroke="${k % 2 ? '#5a4838' : '#0a0806'}" stroke-width="1.2" opacity="0.7"/>`; }
    f.part(pp([...top, ...bot.reverse()]), { fill: '#221a14', shade: 0.4, inkW: 1.2, inkHeavy: 2, cast: false, over: st }); }
  const ea = frame === 1 ? 0.1 : 0;
  for (const [ex, k] of [[0.72, 1], [0.78, 0]]) { const base = H(ex, 1.62), tip = [base[0] - 0.12 - ea * (k ? 1 : -0.4), base[1] + 0.3];
    f.part(pp([[base[0] - 0.04, base[1] - 0.01], [lerp(base, tip, 0.5)[0] - 0.06, lerp(base, tip, 0.5)[1]], [tip[0], tip[1], 1], [lerp(base, tip, 0.5)[0] + 0.04, lerp(base, tip, 0.5)[1] - 0.02], [base[0] + 0.05, base[1]]]), look(k ? far : coat, { cast: false, inkW: 1.2, inkHeavy: 2,
      over: k ? '' : `<path d="${E.smooth(pp([[base[0] - 0.015, base[1] + 0.02], [lerp(base, tip, 0.5)[0] - 0.03, lerp(base, tip, 0.5)[1]], [tip[0] + 0.01, tip[1] - 0.04], [lerp(base, tip, 0.5)[0] + 0.015, lerp(base, tip, 0.5)[1] - 0.01]]))}" fill="#d8b0a0" opacity="0.4"/>` })); }
  const ey = P(...H(0.86, 1.46)); f.raw(`<ellipse cx="${ey[0]}" cy="${ey[1]}" rx="11" ry="8" fill="${pale}" opacity="0.7"/><ellipse cx="${ey[0]}" cy="${ey[1]}" rx="6.5" ry="5" fill="#120c08" stroke="#1a120c" stroke-width="1"/><circle cx="${ey[0] - 2}" cy="${ey[1] - 2}" r="1.8" fill="#fff" opacity="0.75"/>`);
  const ns = P(...H(1.09, 1.17)); f.raw(`<path d="M${ns[0] - 6} ${ns[1] - 4} q6 -3 9 3" fill="none" stroke="#120c08" stroke-width="3"/>`);
  f.line(pp([H(1.0, 1.08), H(1.08, 1.09)]), 1.4, '#120c08', { op: 0.7 });
  // bridle: headstall, noseband, the blinker, browband; the bit ring and a rein to the hames
  const st = '#2a1a10', brass = '#b89048';
  f.line(pp([H(0.78, 1.6), H(0.84, 1.4), H(0.92, 1.18), H(0.96, 1.1)]), 5, st); f.line(pp([H(0.96, 1.22), H(1.1, 1.24)]), 5, st); f.line(pp([H(0.8, 1.58), H(0.86, 1.6)]), 4, st);
  f.part(pp([H(0.79, 1.5), H(0.84, 1.51), H(0.85, 1.41), H(0.8, 1.4)]), { fill: '#1e1410', shade: 0.3, inkW: 1.1, inkHeavy: 1.4, cast: false, hi: 0.2 });
  const bit = P(...H(1.02, 1.12)); f.raw(`<circle cx="${bit[0]}" cy="${bit[1]}" r="6" fill="none" stroke="${brass}" stroke-width="2.6"/>`);
  f.line([bit, P(0.8, 1.12), P(0.62, 1.2)], 3, st);
  // collar (stuffed leather round the base of the neck), wooden hames on it, the trace back to the cart
  const col = [[0.38, 1.27], [0.5, 1.4], [0.6, 1.36], [0.64, 1.2], [0.64, 1.0], [0.6, 0.86], [0.52, 0.84], [0.5, 1.0], [0.46, 1.16]];
  f.part(pp(col), look('#4a3020', { cast: true, inkW: 1.4, inkHeavy: 2.8, tex: s.T('mottle'), texOp: 0.5 }));
  f.part(pp([[0.44, 1.36], [0.5, 1.44], [0.55, 1.42], [0.6, 1.2], [0.6, 0.98], [0.56, 0.86], [0.53, 0.88], [0.55, 1.0], [0.54, 1.2]]), look('#8a6438', { cast: false, inkW: 1.1, inkHeavy: 1.8, tex: s.T('wood'), texOp: 0.4 }));
  for (const y of [1.3, 1.0]) f.rivet(P(0.56, y), 3.4, brass);
  f.line(pp([[0.56, 1.02], [0.2, 0.98], [-0.3, 0.96], [-0.9, 0.94]]), 5.5, st); f.line(pp([[0.56, 1.02], [0.2, 0.98], [-0.3, 0.96], [-0.9, 0.94]]), 1, '#6a4a30', { dash: '5 4', op: 0.6 });
  // the pad and its girth, the breeching strap round the quarters
  const pad = [[-0.32, 1.17], [0.12, 1.16], [0.16, 0.9], [-0.34, 0.88]];
  f.part(pp(pad), look('#7a2a22', { cast: true, tex: s.T('weave'), texOp: 0.5, inkW: 1.3, inkHeavy: 2.4 }));
  f.line(pp([[-0.34, 0.92], [0.15, 0.94]]), 3, '#c8a060', { dash: '6 4' }); f.line(pp([[-0.06, 1.16], [-0.08, 0.66]]), 6, st);
  f.line(pp([[-0.33, 1.08], [-0.55, 1.08], [-0.7, 0.98]]), 5, st);
  return s;
}
// a clipped yew: one dense dark column, its edge broken into small tufts, sprigs of needles over it brighter on the
// moon's side, deep hollows, a few red berries; red-brown trunk at its foot
function yew(seed, set) {
  const ppm = 180, s = sprite(seed, set, 2.2, 4.6, 1, { ppm, grime: 0.5 }), { f, P, pp, r } = s;
  const h = 3.2 + r() * 1.0, w = 0.62 + r() * 0.2, lean = jit(r, 0.1), pinch = 0.3 + r() * 0.4;
  f.part(pp([[-0.11, 0], [0.13, 0], [0.1, 0.55], [-0.09, 0.55]]), { fill: '#6a3624', shade: 0.45, inkW: 1.3, inkHeavy: 2.4, tex: s.T('wood'), texOp: 0.5 });
  const prof = v => { const t = v / h; return w * Math.pow(Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.92 + 0.1), 0.8) * (1 - pinch * 0.25 * Math.sin(t * 9 + seed)); };
  const side = (sg) => { const a = []; for (let v = 0.45; v <= h; v += 0.06) { const tuft = 0.035 + r() * 0.05; a.push([lean * v / h + sg * (prof(v) + tuft * (Math.floor(v / 0.06) % 2 ? 1 : 0.2)), v]); } return a; };
  const R = side(1), L = side(-1).reverse();
  const out = [...R, [lean + 0.04, h + 0.12], [lean - 0.05, h + 0.1], ...L];
  const pts = pp(out); let sp = '';
  for (let i = 0; i < 260; i++) { const v = 0.5 + r() * (h - 0.55), half = prof(v), u = jit(r, 1), x = lean * v / h + u * half; const p = P(x, v), lit = u > 0.15 ? 0.35 + u * 0.4 : 0.06, L2 = 7 + r() * 9, a = (u * 0.9 - 0.2) + jit(r, 0.5);
    const c = mix('#1c3020', '#8aa898', lit * (0.6 + r() * 0.5)), q = add(p, rot([L2, 0], -Math.PI / 2 + a));
    sp += `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="${c}" stroke-width="1.6" opacity="0.8"/>`;
    for (let k = 1; k < 4; k++) { const m = lerp(p, q, k / 4); for (const sg of [-1, 1]) { const e = add(m, rot([3.5, 0], -Math.PI / 2 + a + sg * 1.1)); sp += `<path d="M${m[0].toFixed(1)} ${m[1].toFixed(1)} L${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="${c}" stroke-width="1.1" opacity="0.7"/>`; } } }
  for (let i = 0; i < 7; i++) { const v = 0.8 + r() * (h - 1.2), c = P(lean * v / h + jit(r, prof(v) * 0.5), v); sp += `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${8 + r() * 12}" ry="${5 + r() * 7}" fill="#060a08" opacity="0.55"/>`; }
  f.part(pts, { fill: '#1e3424', shade: 0.55, inkW: 1.4, inkHeavy: 3, over: sp, tex: s.T('mottle'), texOp: 0.45, k: 0.6 });
  for (let i = 0; i < 9; i++) { const v = 0.8 + r() * (h - 1.2), p = P(lean * v / h + jit(r, prof(v) * 0.8), v); f.raw(`<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#b02a24" stroke="#1a0c08" stroke-width="0.8"/>`); }
  return s;
}


// an old oak on the green: a short thick bole flaring into roots, gnarled limbs forking out of it, the crown a heap of
// lobed leaf masses, each with a scalloped edge and leaf marks, brighter on the moon's side, dark holes between them
// where the limbs show through
function oak(seed, set) {
  const ppm = 110, s = sprite(seed, set, 11, 9.5, 1, { ppm, grime: 0.6 }), { f, P, pp, r } = s;
  const bark = '#4a3a2e', barkD = '#1e1612', lean = jit(r, 0.4), H = 7.2 + r() * 1.4, Wd = 4.4 + r() * 0.8;
  const look = c => ({ fill: c, shade: 0.5, inkW: 1.5, inkHeavy: 3.2, tex: s.T('wood'), texOp: 0.45 });
  // limbs first (the crown laps over them): forking from the top of the bole
  const fork = [lean * 0.4, 2.6], limbs = [];
  for (let k = 0; k < 6; k++) { const a = -1.1 + k * 0.44 + jit(r, 0.12), L = 2.2 + r() * 1.8, m = [fork[0] + Math.sin(a) * L * 0.5 + jit(r, 0.3), fork[1] + Math.cos(a) * L * 0.45 + 0.4], e = [fork[0] + Math.sin(a) * L, fork[1] + Math.cos(a) * L * 0.8 + 0.6]; limbs.push(e);
    f.part(K.chain(pp([fork, m, e]), [0.5, 0.3, 0.12].map(w => w * ppm), { steps: 6 }), look(k % 2 ? bark : mix(bark, '#000', 0.15))); }
  // the bole: flared roots, a knot hole, bark ridges
  const bole = [[-0.9, 0], [-0.55, 0.12], [-0.42, 0.6], [-0.4, 1.6], [-0.5, 2.5], [-0.2, 2.9], [0.3, 2.95], [0.6, 2.5], [0.48, 1.6], [0.45, 0.6], [0.62, 0.12], [1.0, 0, 1], [0.3, -0.04], [-0.3, -0.04]].map(([x, y, k]) => [x + lean * 0.15 * y, y, k]);
  let ridges = ''; for (let k = 0; k < 14; k++) { const x0 = -0.4 + k * 0.065 + jit(r, 0.02), a = P(x0, 0.15), b = P(x0 + jit(r, 0.08) + lean * 0.4, 2.6); ridges += `<path d="M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2 + jit(r, 8)} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}" stroke="${barkD}" stroke-width="2" fill="none" opacity="0.6"/>`; }
  f.part(pp(bole), Object.assign(look(bark), { over: ridges, tex: s.T('mottle') }));
  f.flat(ell(P(0.1 + lean * 0.2, 1.5), 0.1 * ppm, 0.17 * ppm, 0, 12), '#0a0806');
  // the crown: lobed masses, back to front
  const masses = [];
  for (let i = 0; i < 16; i++) { const t = r(), a = (t - 0.5) * Math.PI * 1.05, rr = 0.9 + r() * 0.9, c = [fork[0] + Math.sin(a) * Wd * (0.35 + r() * 0.55), fork[1] + 1.6 + Math.cos(a) * (H - fork[1] - 2) * (0.5 + r() * 0.5)]; masses.push({ c, rr, z: r() }); }
  for (const e of limbs) masses.push({ c: [e[0], e[1] + 0.3], rr: 0.8 + r() * 0.4, z: 0.6 + r() * 0.4 });
  masses.sort((a, b) => a.z - b.z);
  for (const m of masses) { const n = 44, ph = r() * 6, pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, bump = 0.9 + 0.12 * Math.abs(Math.sin(a * 5.5 + ph)) + 0.03 * Math.sin(a * 13 + ph); pts.push([m.c[0] + Math.cos(a) * m.rr * bump, m.c[1] + Math.sin(a) * m.rr * 0.8 * bump]); }
    const moon = m.c[0] > fork[0] ? 0.3 : 0.08; let lv = ''; for (let k = 0; k < 110; k++) { const q = P(m.c[0] + jit(r, m.rr * 0.85), m.c[1] + jit(r, m.rr * 0.7)), up = (q[1] < P(m.c[0], m.c[1])[1]) ? 0.25 : 0;
      lv += `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${(2.4 + r() * 1.8).toFixed(1)}" ry="${(1.3 + r() * 0.9).toFixed(1)}" transform="rotate(${(r() * 180).toFixed(0)} ${q[0].toFixed(1)} ${q[1].toFixed(1)})" fill="${mix('#24361e', '#9ab08a', moon + up + r() * 0.12)}" opacity="0.75"/>`; }
    f.part(pp(pts), { fill: mix('#22341e', '#304a28', m.z), shade: 0.55, inkW: 1.4, inkHeavy: 3, cast: m.z > 0.3, over: lv, tex: s.T('mottle'), texOp: 0.4, k: 0.7 }); }
  for (let i = 0; i < 3; i++) { const q = P(fork[0] + jit(r, Wd * 0.6), fork[1] + 1.0 + r() * (H - fork[1] - 3)), R0 = 8 + r() * 10; f.flat(Array.from({ length: 7 }, (_, k) => add(q, rot([R0 * (0.5 + r() * 0.8), 0], k / 7 * Math.PI * 2))), '#060a06', { op: 0.5 }); }   // holes in the crown
  return s;
}
// the herb garden's plants: a low clump of sage, rue, lavender or a cabbage, in the yard's light
function herb(seed, set) {
  const s = sprite(seed, set, 0.7, 0.6), { f, P, pp, r } = s, kind = seed % 4;
  const col = ['#6a8a6a', '#4a6a3a', '#7a7aa0', '#5a7a4a'][kind];
  if (kind === 3) { for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, c = [Math.cos(a) * 0.08, 0.1 + Math.sin(a) * 0.04 + (k > 3 ? 0.02 : 0)]; f.part(ell(P(...c), 0.09 * s.ppm, 0.06 * s.ppm, a, 12), { fill: mix(col, '#a8c0a0', r() * 0.3), shade: 0.45, inkW: 1.1, inkHeavy: 1.8, cast: false }); }
    f.part(ell(P(0, 0.14), 0.07 * s.ppm, 0.06 * s.ppm, 0, 12), { fill: '#a8c098', shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false }); return s; }
  for (let k = 0; k < 26; k++) { const x = jit(r, 0.16), h = 0.15 + r() * 0.25, a = jit(r, 0.5); const tip = [x + Math.sin(a) * h * 0.6, h];
    f.stroke(pp([[x * 0.4, 0], [(x + tip[0]) / 2, h * 0.55], tip]), kind === 2 ? 3 : 5.5, mix(col, r() < 0.3 ? '#c8d0b0' : '#1a2414', r() * 0.35), { op: 0.95 });
    if (kind === 2 && r() < 0.6) f.flat(ell(P(...tip), 3, 6, a, 8), '#8a7ab8', { op: 0.9 }); }
  f.line(pp([[-0.2, 0.004], [0.2, 0.004]]), 6, '#0e0a08', { op: 0.5, straight: true });
  return s;
}


// a brother crossing the yard: hood up against the cold, hands folded into his sleeves, rope belt, the habit's hem
// swinging with his stride (two frames), sandalled feet under it; seen from the side, a little turned to us
function monk(seed, set, dir, frame) {
  const s = sprite(seed, set, 0.9, 1.9, dir), { f, P, pp, r } = s;
  const hab = ['#3e342c', '#4a3e30', '#3a3430', '#5a4a3a'][seed % 4], hd = mix(hab, '#000', 0.3), look = (c, o = {}) => Object.assign({ fill: c, tex: s.T('weave'), texOp: 0.5, shade: 0.45, inkW: 1.4, inkHeavy: 3 }, o);
  const st = frame ? 0.07 : -0.05;
  // feet out under the hem, the back one in shadow
  for (const [x, c] of [[-0.06 - st, mix('#2a2018', '#000', 0.3)], [0.08 + st, '#3a2a1c']]) f.part(pp([[x - 0.06, 0], [x + 0.13, 0, 1], [x + 0.12, 0.04], [x, 0.07], [x - 0.07, 0.05]]), { fill: c, shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false });
  // the habit: shoulders, the fall of cloth to a swinging hem
  const body = [[0.02, 1.42], [0.12, 1.38], [0.17, 1.2], [0.17, 0.95], [0.16, 0.7], [0.2 + st * 0.5, 0.3], [0.24 + st, 0.05, 1], [0.06, 0.07], [-0.08, 0.05], [-0.22 - st * 0.4, 0.06, 1], [-0.2, 0.3], [-0.17, 0.7], [-0.18, 1.0], [-0.16, 1.26], [-0.1, 1.4]];
  f.part(pp(body), look(hab));
  for (let k = 0; k < 5; k++) { const x = -0.14 + k * 0.07; f.stroke(pp([[x * 0.8, 0.9], [x + st * 0.3, 0.5], [x * 1.2 + st * 0.6, 0.1]]), 2.6, hd, { op: 0.55 }); }
  ropeBeltM(s, hab);
  // the sleeves joined in front, hands hidden in them
  f.part(pp([[0.04, 1.28], [0.18, 1.1], [0.24, 0.92], [0.2, 0.86], [0.04, 0.9], [-0.04, 1.05]]), look(mix(hab, '#000', 0.12), { cast: true }));
  f.flat(ell(P(0.21, 0.89), 0.04 * s.ppm, 0.03 * s.ppm, 0.3, 10), '#0a0806');
  // the hood up, the face in its shadow, a glint of the eye and the nose catching the light
  const hood = [[-0.13, 1.36], [-0.14, 1.52], [-0.08, 1.66], [0.04, 1.72, 1], [0.13, 1.64], [0.16, 1.52], [0.13, 1.4], [0.02, 1.36]];
  f.part(pp(hood), look(hd, { cast: false }));
  f.part(pp([[0.04, 1.44], [0.13, 1.47], [0.15, 1.56], [0.1, 1.62], [0.04, 1.58]]), { fill: '#7a5040', shade: 0.6, inkW: 1, inkHeavy: 1.2, cast: false, hatch: true });
  f.flat(pp([[0.04, 1.46], [0.1, 1.62], [0.03, 1.6]]), '#0a0806', { op: 0.75 });
  f.line(pp([[0.14, 1.53], [0.16, 1.51]]), 1.6, '#d8a890', { op: 0.8 });
  return s;
}
function ropeBeltM(s, hab) { const { f, pp } = s; f.line(pp([[-0.17, 0.82], [0.0, 0.8], [0.17, 0.83]]), 5, '#a08860'); f.line(pp([[0.0, 0.8], [0.02, 0.6], [0.0, 0.45]]), 3.4, '#a08860'); f.line(pp([[-0.17, 0.82], [0.17, 0.83]]), 1, '#4a3a20', { dash: '4 3', op: 0.7 }); }


// the smith's anvil on its oak stump, side on: the flat face, the horn tapering away to the right, the heel with its
// hardy and pritchel holes, the waist pinched in above the spread feet, iron bands round the stump; a hammer laid on
// the face, and (frame 1) a bar just out of the fire lying across the horn
function anvil(seed, set, dir, frame) {
  const s = sprite(seed, set, 1.6, 1.1, dir), { f, P, pp, r } = s;
  const ironC = '#3e3e48', oak = '#4a3424';
  // the stump: a short log, bark on its sides, two iron hoops
  const st = [[-0.34, 0], [0.34, 0], [0.32, 0.54], [0.3, 0.6], [-0.3, 0.6], [-0.33, 0.54]];
  let bk = ''; for (let k = 0; k < 9; k++) { const a = P(-0.3 + k * 0.075, 0.02), b = P(-0.29 + k * 0.075 + (r() - 0.5) * 0.02, 0.58); bk += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#24160e" stroke-width="2" opacity="0.6"/>`; }
  f.part(pp(st), { fill: oak, shade: 0.5, inkW: 1.5, inkHeavy: 3, tex: s.T('wood'), texOp: 0.5, over: bk });
  for (const y of [0.12, 0.46]) f.part(pp([[-0.345, y], [0.345, y], [0.34, y + 0.05], [-0.34, y + 0.05]]), { fill: '#2a2a32', shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false, sharp: true });
  // the anvil
  const body = [[-0.26, 0.6], [0.26, 0.6], [0.2, 0.66], [0.12, 0.7], [0.11, 0.78], [0.2, 0.82], [0.34, 0.83], [0.62, 0.86], [0.7, 0.88, 1], [0.52, 0.92], [0.34, 0.95], [0.3, 0.97], [-0.36, 0.97, 1],
    [-0.36, 0.89, 1], [-0.24, 0.88], [-0.12, 0.82], [-0.11, 0.72], [-0.2, 0.66]];
  f.part(pp(body), { fill: ironC, shade: 0.55, hi: 0.15, inkW: 1.6, inkHeavy: 3.4, tex: s.T('mottle'), texOp: 0.35 });
  f.part(pp([[-0.36, 0.95], [0.3, 0.95], [0.3, 0.97], [-0.36, 0.97]]), { fill: '#8a8a96', shade: 0.2, inkW: 0.8, inkHeavy: 0, cast: false, sharp: true, hatch: false });   // the polished face
  f.flat(pp([[-0.3, 0.955], [-0.26, 0.955], [-0.26, 0.97], [-0.3, 0.97]]), '#0a0a0e'); f.flat(ell(P(-0.2, 0.962), 2.4, 1.4, 0, 8), '#0a0a0e');   // hardy and pritchel holes
  f.line(pp([[0.3, 0.96], [0.62, 0.87]]), 2, '#ff9a50', { op: 0.45 }); f.line(pp([[-0.36, 0.97], [0.28, 0.97]]), 2.2, '#ffb060', { op: 0.55 });   // the fire on its edges
  // the hammer on the face
  f.part(E.limb(P(-0.28, 1.0), P(0.12, 1.02), 0.035 * s.ppm, 0.03 * s.ppm), { fill: '#6a4a2e', shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false, tex: s.T('wood'), texOp: 0.4 });
  f.part(pp([[0.1, 0.975], [0.2, 0.975], [0.21, 1.06], [0.09, 1.06]]), { fill: '#4a4a56', shade: 0.45, inkW: 1.2, inkHeavy: 1.8, cast: false, sharp: true });
  if (frame === 1) { f.part(E.limb(P(0.2, 0.93), P(0.78, 0.86), 0.04 * s.ppm, 0.035 * s.ppm), { fill: '#ffb050', shade: 0.15, inkW: 1, inkHeavy: 0, cast: false, hatch: false, noShade: false });
    f.line(pp([[0.25, 0.925], [0.76, 0.862]]), 2, '#fff2c0'); KK_glow(f, P(0.55, 0.9), 60, 30); }
  return s;
}
const KK_glow = (f, c, rx, ry) => { const id = f.id('gl'); f.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="#ff9a40" stop-opacity="0.5"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient>`); f.raw(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`); };


// a barrel: staves bulging out to the belly and in to the chimes, each stave its own tone, iron hoops (two at each end),
// the head's rim lit, a bung; upright (kinds 0-2, one with its head off and full of something) or lying on its side
// chocked with a wedge (kinds 3-4), its round head to us at an angle
function barrel(seed, set) {
  const s = sprite(seed, set, 1.2, 1.1), { f, P, pp, r } = s, kind = seed % 5;
  const wood = ['#6a4a2e', '#5a3e26', '#7a5636', '#644630', '#4e3622'][seed % 5], dk = mix(wood, '#100804', 0.6), hoop = '#2e2e36';
  if (kind < 3) {
    const h = 0.86 + r() * 0.12, rb = 0.3 + r() * 0.04, re = rb * 0.82, ey = 0.075;   // ey: how round the ends look from a little above
    const side = t => re + (rb - re) * Math.sin(t * Math.PI);
    const arc = (cy, rx, ry, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    // the body: up the right side, round the back of the top rim, down the left, round the front of the foot
    const out = [];
    for (let k = 0; k <= 12; k++) { const t = k / 12; out.push([side(t), t * h]); }
    out.push(...arc(h, re, ey, 0, Math.PI).slice(1, -1));
    for (let k = 12; k >= 0; k--) { const t = k / 12; out.push([-side(t), t * h]); }
    out.push(...arc(0, re, ey, Math.PI, 2 * Math.PI).slice(1, -1));
    // staves follow the barrel's round: each line bows with the belly and meets the rims on their front arcs
    let st = ''; for (let j = 1; j < 8; j++) { const ang = Math.PI + j / 8 * Math.PI, cu = Math.cos(ang), pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10, w = side(t); pts.push(P(cu * w, t * h + Math.sin(ang) * ey * (1 - 2 * Math.abs(t - 0.5)) * 0 + (t === 0 ? Math.sin(ang) * ey : t === 1 ? Math.sin(ang) * ey : Math.sin(ang) * ey * 0.5))); } st += `<path d="M${pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L')}" fill="none" stroke="${j % 2 ? dk : mix(wood, '#e8c898', 0.2)}" stroke-width="${j % 2 ? 1.6 : 1}" opacity="0.7"/>`; }
    f.part(pp(out), { fill: wood, shade: 0.55, hi: 0.15, inkW: 1.5, inkHeavy: 3.2, tex: s.T('wood'), texOp: 0.35, over: st });
    // the hoops: bands that curve round the front with the barrel, not straight bars
    for (const t of [0.07, 0.2, 0.8, 0.93]) { const y = t * h, w = side(t) + 0.008, lo = arc(y - 0.025, w, ey, Math.PI, 2 * Math.PI), hi = arc(y + 0.025, w, ey, 2 * Math.PI, Math.PI);
      f.part(pp([...lo, ...hi]), { fill: hoop, shade: 0.45, hi: 0.25, inkW: 1, inkHeavy: 1.4, cast: false }); }
    // the top: the chime (staves standing proud of the head) as a ring, its inner wall a dark crescent at the back,
    // the head set down inside it
    const rim = arc(h, re, ey, 0, 2 * Math.PI, 28), inner = arc(h, re * 0.9, ey * 0.9, 0, 2 * Math.PI, 28);
    f.part(pp(rim), { fill: mix(wood, '#e8c898', 0.22), shade: 0.2, inkW: 1.4, inkHeavy: 1.6, cast: false, hatch: false });
    f.part(pp(inner), { fill: mix(wood, '#0a0604', 0.65), shade: 0, inkW: 1, inkHeavy: 0, cast: false, hatch: false });
    const headY = h - 0.035, head = arc(headY, re * 0.9, ey * 0.9, 0, Math.PI, 14).concat(arc(h, re * 0.9, ey * 0.9, Math.PI, 0, 14).reverse().slice(0, 0)), headFull = arc(headY, re * 0.88, ey * 0.86, 0, 2 * Math.PI, 28);
    const clipId = f.id('bh'); f.defs.push(`<clipPath id="${clipId}"><path d="${E.smooth(pp(inner))}"/></clipPath>`);
    if (kind === 2) { const fill = ['#c8a050', '#e8e0d0', '#3a2a1a'][seed % 3]; let g = `<path d="${E.smooth(pp(arc(h - 0.05, re * 0.9, ey * 0.86, 0, 2 * Math.PI, 28)))}" fill="${fill}"/>`;
      for (let k = 0; k < 40; k++) { const q = P((r() - 0.5) * re * 1.6, h - 0.05 + (r() - 0.5) * ey * 1.4); g += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(1 + r() * 1.5).toFixed(1)}" fill="${mix(fill, r() < 0.5 ? '#fff4d8' : '#2a1a0c', 0.35)}"/>`; }
      f.raw(`<g clip-path="url(#${clipId})">${g}</g>`); }
    else { let g = `<path d="${E.smooth(pp(headFull))}" fill="${mix(wood, '#e8c898', 0.12)}" stroke="#14100c" stroke-width="1.2"/>`;
      for (const yy of [-0.33, 0, 0.33]) { const xw = re * 0.86 * Math.sqrt(1 - yy * yy), a1 = P(-xw, headY + yy * ey * 0.86), a2 = P(xw, headY + yy * ey * 0.86); g += `<path d="M${a1[0].toFixed(1)} ${a1[1].toFixed(1)} L${a2[0].toFixed(1)} ${a2[1].toFixed(1)}" stroke="${dk}" stroke-width="1" opacity="0.6"/>`; }
      f.raw(`<g clip-path="url(#${clipId})">${g}</g>`); }
    f.line(pp(arc(h, re, ey, Math.PI, 2 * Math.PI, 14)), 2.2, mix(wood, '#ffe0b0', 0.5), { op: 0.55 });   // the front of the chime catching the light
    f.flat(ell(P(0.06, h * 0.5), 0.022 * s.ppm, 0.03 * s.ppm, 0, 8), '#140a06');
    return s;
  }
  // lying on its side, its head to us at an angle: the body a bulging drum running away to the right, the far end
  // rounding off as the back of an ellipse, the hoops wrapping round toward us, the head set down inside its chime
  const L = 0.9, R = 0.32, Re = R * 0.84, hx = -L / 2, ex = Re * 0.3;   // ex: the ends' half-width as we see them
  const rr = t => Re + (R - Re) * Math.sin(t * Math.PI), arcX = (cx, rx, ry, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + Math.cos(a) * rx, R + Math.sin(a) * ry]; });
  const body = [];
  for (let k = 0; k <= 12; k++) { const t = k / 12; body.push([hx + t * L, R + rr(t)]); }
  body.push(...arcX(hx + L, ex, Re, Math.PI / 2, -Math.PI / 2).slice(1, -1));
  for (let k = 12; k >= 0; k--) { const t = k / 12; body.push([hx + t * L, R - rr(t)]); }
  let st = ''; for (let j = 1; j < 6; j++) { const v = -1 + j / 3; const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(P(hx + t * L - ex * Math.sqrt(Math.max(0, 1 - v * v)) * (1 - t) * 0.0, R + v * rr(t))); } st += `<path d="M${pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L')}" fill="none" stroke="${dk}" stroke-width="1.3" opacity="0.6"/>`; }
  f.part(pp(body.map(([x, y]) => [x, Math.max(0.005, y)])), { fill: wood, shade: 0.55, hi: 0.15, inkW: 1.5, inkHeavy: 3.2, tex: s.T('wood'), texOp: 0.35, over: st });
  for (const t of [0.08, 0.22, 0.78, 0.92]) { const x = hx + t * L, r0 = rr(t) + 0.008, a = arcX(x - 0.022, ex, r0, -Math.PI / 2, -3 * Math.PI / 2), c = arcX(x + 0.022, ex, r0, -3 * Math.PI / 2, -Math.PI / 2);
    f.part(pp([...a, ...c].map(([xx, y]) => [xx, Math.max(0.005, y)])), { fill: hoop, shade: 0.45, hi: 0.25, inkW: 1, inkHeavy: 1.4, cast: false }); }
  const rim = arcX(hx, ex, Re, 0, 2 * Math.PI, 28), inner = arcX(hx, ex * 0.9, Re * 0.9, 0, 2 * Math.PI, 28);
  f.part(pp(rim), { fill: mix(wood, '#e8c898', 0.2), shade: 0.25, inkW: 1.4, inkHeavy: 1.8, cast: false, hatch: false });
  f.part(pp(inner), { fill: mix(wood, '#0a0604', 0.65), shade: 0, inkW: 1, inkHeavy: 0, cast: false, hatch: false });
  const cid = f.id('lh'); f.defs.push(`<clipPath id="${cid}"><path d="${E.smooth(pp(inner))}"/></clipPath>`);
  let g = `<path d="${E.smooth(pp(arcX(hx + 0.03, ex * 0.88, Re * 0.88, 0, 2 * Math.PI, 28)))}" fill="${mix(wood, '#e8c898', 0.12)}" stroke="#14100c" stroke-width="1.2"/>`;
  for (const v of [-0.33, 0, 0.33]) { const yw = Re * 0.86 * Math.sqrt(1 - v * v), a1 = P(hx + 0.03 + v * ex * 0.86, R - yw), a2 = P(hx + 0.03 + v * ex * 0.86, R + yw); g += `<path d="M${a1[0].toFixed(1)} ${a1[1].toFixed(1)} L${a2[0].toFixed(1)} ${a2[1].toFixed(1)}" stroke="${dk}" stroke-width="1" opacity="0.6"/>`; }
  const th = P(hx + 0.03, R - Re * 0.4); g += `<ellipse cx="${th[0].toFixed(1)}" cy="${th[1].toFixed(1)}" rx="${(0.012 * s.ppm).toFixed(1)}" ry="${(0.026 * s.ppm).toFixed(1)}" fill="#140a06"/>`;
  f.raw(`<g clip-path="url(#${cid})">${g}</g>`);
  f.part(pp([[hx + 0.12, 0], [hx + 0.3, 0], [hx + 0.22, 0.07]]), { fill: '#7a5a38', shade: 0.4, inkW: 1, inkHeavy: 1.2, cast: false, sharp: true });   // the chock
  f.line(pp([[hx, 0.004], [hx + L, 0.004]]), 6, '#0e0a08', { op: 0.5, straight: true });
  return s;
}


// a traveller seated at the guesthouse table, side on, facing the table (dir): cloaked, a hood up or thrown back (face,
// hair, beard), the near arm forward on the board with a cup (kind 0, 2) or folded (1), or slumped asleep on the
// arms (3); boots on the floor, the cloak spreading on the bench. Anchor: the floor under the seat; seat 0.46, board 0.76
const CLOAKS = ['#4a5a3a', '#6a3a2a', '#3a3e4e', '#5a4a32', '#4a3a4a', '#3a4a4a'];
function traveller(seed, set, dir) {
  const s = sprite(seed, set, 1.1, 1.6, dir), { f, P, pp, r } = s, kind = seed % 4, col = CLOAKS[seed % CLOAKS.length], dk = mix(col, '#0a0806', 0.5), lt = mix(col, '#ffd8a8', 0.25);
  const skin = ['#c89474', '#b07a5e', '#d8a888', '#9a6448'][seed % 4], hair = ['#3a2a1e', '#6a5a4a', '#2a2018', '#8a6a3a'][(seed >> 1) % 4], hoodUp = seed % 3 !== 1;
  const look = (c, o = {}) => Object.assign({ fill: c, tex: s.T('weave'), texOp: 0.45, shade: 0.45, inkW: 1.4, inkHeavy: 2.8 }, o);
  const slump = kind === 3;
  // legs, far then near: thigh along the bench, shin down, boot
  for (const [dx, c, lc] of [[-0.025, '#241a12', mix(col, '#0a0806', 0.7)], [0.03, '#3a2a1c', mix(col, '#0a0806', 0.5)]]) {
    f.part(K.chain(pp([[-0.08 + dx, 0.48], [0.22 + dx, 0.48], [0.25 + dx, 0.12]]), [0.15, 0.13, 0.1].map(w => w * s.ppm), { steps: 6 }), look(lc, { tex: s.T('mottle'), cast: false }));
    f.part(pp([[0.18 + dx, 0], [0.38 + dx, 0, 1], [0.37 + dx, 0.05], [0.31 + dx, 0.08], [0.3 + dx, 0.15], [0.2 + dx, 0.15]]), { fill: c, shade: 0.45, hi: 0.15, inkW: 1.2, inkHeavy: 2, cast: false }); }
  // the torso and the cloak hanging from the shoulders down the back to the bench; a slumped sleeper leans to the board
  const sh = slump ? [0.16, 0.98] : [0.02, 1.13], back = slump ? [[-0.06, 1.02], [-0.18, 0.75], [-0.22, 0.48]] : [[-0.14, 1.12], [-0.2, 0.82], [-0.21, 0.5]];
  const body = [[sh[0] - 0.1, sh[1] + 0.02], [sh[0] + 0.1, sh[1] + 0.01], [sh[0] + 0.15, sh[1] - 0.18], slump ? [0.26, 0.72] : [0.15, 0.82], [0.17, 0.6], [0.2, 0.49], [-0.02, 0.44], [-0.2, 0.4], [-0.23, 0.44], ...back.slice().reverse()];
  f.part(pp(body), look(col));
  for (let k = 0; k < 3; k++) f.stroke(pp([[sh[0] - 0.05 + k * 0.04, sh[1] - 0.06], [-0.12 + k * 0.05, 0.7], [-0.2 + k * 0.04, 0.36]]), 2.6, dk, { op: 0.5 });
  f.stroke(pp([[sh[0] + 0.06, sh[1] - 0.04], [sh[0] + 0.12, sh[1] - 0.2], [0.15, 0.66]]), 2.4, lt, { op: 0.45 });
  // the near arm: forward onto the board; the sleeper's arms folded under his head
  const hand = slump ? [0.44, 0.82] : kind === 1 ? [0.32, 0.8] : [0.46, 0.83];
  f.part(K.chain(pp([[sh[0] + 0.02, sh[1] - 0.06], slump ? [0.26, 0.85] : [sh[0] + 0.1, 0.88], hand]), [0.13, 0.11, 0.09].map(w => w * s.ppm), { steps: 6 }), look(mix(col, '#000', 0.12), { cast: true }));
  f.part(ell(P(hand[0] + 0.035, hand[1] - 0.005), 0.045 * s.ppm, 0.035 * s.ppm, 0, 10), { fill: skin, shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: false });
  if (kind === 0 || kind === 2) { const c = [hand[0] + 0.07, hand[1] + 0.01]; f.part(pp([[c[0] - 0.035, c[1]], [c[0] + 0.035, c[1]], [c[0] + 0.03, c[1] + 0.1], [c[0] - 0.03, c[1] + 0.1]]), { fill: kind ? '#8a8a84' : '#6a5a44', shade: 0.45, inkW: 1.1, inkHeavy: 1.6, cast: false, sharp: true }); }
  // the head in profile, facing the table: skin, the nose and brow, an eye, a beard on some, hair
  const hd = slump ? [0.36, 0.95] : [sh[0] + 0.05, sh[1] + 0.16], ang = slump ? 0.9 : 0, H = (x, y) => { const c = Math.cos(ang), sn = Math.sin(ang); return [hd[0] + x * c + y * sn, hd[1] - x * sn + y * c]; };
  const face = [H(-0.08, -0.09), H(0.05, -0.1), H(0.09, -0.04), H(0.1, -0.01), H(0.125, 0.02), H(0.1, 0.04), H(0.1, 0.09), H(0.04, 0.13), H(-0.06, 0.12), H(-0.1, 0.03)];
  f.part(pp(face), { fill: skin, shade: 0.45, inkW: 1.3, inkHeavy: 2, cast: false, tex: s.T('mottle'), texOp: 0.4 });
  if (!slump) { f.flat(ell(P(...H(0.06, 0.04)), 2.2, 1.6, 0, 6), '#0a0806'); f.line(pp([H(0.035, 0.065), H(0.085, 0.07)]), 1.3, mix(skin, '#000', 0.5)); }
  if (seed % 2 === 0) f.part(pp([H(-0.04, -0.06), H(0.05, -0.1), H(0.1, -0.05), H(0.09, -0.02), H(0.02, -0.03), H(-0.04, 0.0)]), { fill: mix(hair, '#8a8a84', (seed % 5) * 0.12), shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false });   // a beard
  if (hoodUp) {
    // the hood over the back and top of the head, its rim curving down in front of the brow; the upper face in its shadow
    const hood = [H(-0.16, -0.12), H(-0.17, 0.06), H(-0.09, 0.17, 1), H(0.05, 0.18), H(0.12, 0.12), H(0.09, 0.1), H(0.02, 0.12), H(-0.04, 0.06), H(-0.05, -0.06), H(-0.02, -0.14)];
    f.part(pp(hood), look(mix(col, '#000', 0.1), { cast: false }));
    f.flat(pp([H(0.02, 0.1), H(0.11, 0.1), H(0.11, 0.03), H(0.03, 0.04)]), '#0a0806', { op: 0.55 });
    f.line(pp([H(0.11, 0.115), H(0.03, 0.125), H(-0.04, 0.07)]), 1.6, lt, { op: 0.7 });
  } else {
    f.part(pp([H(-0.1, 0.0), H(-0.11, 0.08), H(-0.04, 0.14, 1), H(0.06, 0.14), H(0.1, 0.1), H(0.03, 0.1), H(-0.03, 0.06), H(-0.05, -0.02)]), { fill: hair, shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false });
    f.part(pp([[sh[0] - 0.13, sh[1] + 0.0], [sh[0] + 0.08, sh[1] + 0.02], [sh[0] + 0.06, sh[1] + 0.09], [sh[0] - 0.14, sh[1] + 0.07]]), look(mix(col, '#000', 0.15), { cast: false }));   // the hood lying back
  }
  return s;
}
const INK_K = '#14100c';


// ---- the guesthouse's table and pegs: bread, bowls of pottage, tankards, a jug; cloaks hung by their hoods
function loaf(seed, set) {   // a round cob scored across, or a long loaf, or one cut open on its board showing the crumb
  const s = sprite(seed, set, 0.5, 0.3), { f, P, pp, r } = s, kind = seed % 3, crust = mix('#b07030', '#7a4418', r() * 0.6), crumb = '#e8d8b0';
  if (kind === 2) { f.part(pp([[-0.2, 0], [0.2, 0], [0.2, 0.025], [-0.2, 0.025]]), { fill: '#7a5636', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, sharp: true, tex: s.T('wood'), texOp: 0.4 }); }
  const y0 = kind === 2 ? 0.025 : 0, W = kind === 1 ? 0.16 : 0.1, Hh = kind === 1 ? 0.07 : 0.08;
  const out = Array.from({ length: 22 }, (_, k) => { const a = Math.PI + k / 21 * Math.PI; return [Math.cos(a) * W, y0 + Math.max(0, -Math.sin(a)) * Hh]; });
  f.part(pp(out), { fill: crust, shade: 0.55, hi: 0.18, inkW: 1.3, inkHeavy: 2.2, tex: s.T('mottle'), texOp: 0.45 });
  for (let k = -1; k <= 1; k++) { const x = k * W * 0.45; f.stroke(pp([[x - W * 0.12, y0 + Hh * 0.55], [x + W * 0.02, y0 + Hh * 0.95], [x + W * 0.12, y0 + Hh * 0.7]]), 3.4, mix(crust, '#f8e0a8', 0.6), { op: 0.9 }); }
  f.flat(pp([[-W * 0.5, y0 + Hh * 0.75], [-W * 0.1, y0 + Hh * 0.98], [-W * 0.25, y0 + Hh * 0.6]]), '#f8d898', { op: 0.35 });
  if (kind === 2) { const cx = W * 0.85; f.part(pp([[cx, y0], [cx + 0.008, y0 + Hh * 0.9], [cx + 0.04, y0 + Hh * 0.6], [cx + 0.045, y0]]), { fill: crumb, shade: 0.25, inkW: 1.1, inkHeavy: 1.2, cast: false, hatch: false });
    for (let k = 0; k < 8; k++) f.flat(ell(P(cx + 0.012 + r() * 0.025, y0 + 0.01 + r() * Hh * 0.6), 1.4, 1, 0, 5), '#c8b080'); f.part(pp([[0.12, 0.026], [0.19, 0.026], [0.19, 0.034], [0.12, 0.034]]), { fill: '#8a8a94', shade: 0.3, inkW: 0.8, inkHeavy: 1, cast: false, sharp: true }); }
  return s;
}
function bowl(seed, set) {   // a turned wooden bowl of pottage, steam off it, a horn spoon in it
  const s = sprite(seed, set, 0.4, 0.25), { f, P, pp, r } = s, wood = ['#7a5232', '#6a4428', '#8a6040'][seed % 3], R0 = 0.085, ry = 0.025, h = 0.055;
  const rim = Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; return [Math.cos(a) * R0, h + Math.sin(a) * ry]; });
  f.part(pp([[-R0, h], [-R0 * 0.8, h * 0.4], [-R0 * 0.45, 0.004, 1], [R0 * 0.45, 0.004, 1], [R0 * 0.8, h * 0.4], [R0, h]]), { fill: wood, shade: 0.5, hi: 0.2, inkW: 1.3, inkHeavy: 2, tex: s.T('wood'), texOp: 0.4 });
  f.part(pp(rim), { fill: mix(wood, '#ffe0b0', 0.2), shade: 0.2, inkW: 1.2, inkHeavy: 1.4, cast: false, hatch: false });
  f.part(pp(rim.map(([x, y]) => [x * 0.86, h - 0.004 + (y - h) * 0.82])), { fill: ['#8a5a2a', '#6a6a3a', '#9a6a3a'][seed % 3], shade: 0.3, inkW: 0.9, inkHeavy: 0, cast: false, hatch: false });
  for (let k = 0; k < 6; k++) f.flat(ell(P((r() - 0.5) * R0 * 1.3, h + (r() - 0.5) * ry * 1.2), 2 + r() * 2, 1.4, 0, 6), ['#c8a050', '#6a8a3a', '#e8d8b8'][k % 3], { op: 0.9 });
  f.line(pp([[R0 * 0.2, h + 0.004], [R0 * 1.3, h + 0.05]]), 3.2, '#d8c8a0'); f.flat(ell(P(R0 * 0.15, h + 0.002), 4, 2.4, 0, 8), '#d8c8a0');
  for (let k = 0; k < 2; k++) f.line(pp([[(k - 0.5) * R0 * 0.6, h + 0.03], [(k - 0.5) * R0 * 0.6 + 0.01, h + 0.08], [(k - 0.5) * R0 * 0.6 - 0.005, h + 0.12]]), 2.4, '#e8e4dc', { op: 0.35 });
  return s;
}
function tankard(seed, set) {   // a staved wooden tankard bound with two hoops, or a pewter cup; a handle; ale in it
  const s = sprite(seed, set, 0.3, 0.3), { f, P, pp, r } = s, pewter = seed % 3 === 2, c = pewter ? '#8a8e96' : ['#7a5232', '#6a4428'][seed % 2], w = 0.045, h = 0.13;
  f.part(pp([[w + 0.005, h * 0.75], [w + 0.045, h * 0.7], [w + 0.05, h * 0.35], [w + 0.005, h * 0.25], [w + 0.005, h * 0.35], [w + 0.03, h * 0.4], [w + 0.028, h * 0.62], [w + 0.005, h * 0.65]]), { fill: mix(c, '#000', 0.15), shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false });
  f.part(pp([[-w * 1.08, 0, 1], [w * 1.08, 0, 1], [w, h, 1], [-w, h, 1]]), { fill: c, shade: 0.55, hi: 0.25, inkW: 1.3, inkHeavy: 2.2, tex: s.T(pewter ? 'mottle' : 'wood'), texOp: 0.4 });
  if (!pewter) { for (const y of [0.025, h - 0.025]) f.line(pp([[-w * 1.06, y], [w * 1.06, y]]), 3, '#2a2a30'); for (let k = -1; k <= 1; k++) f.line(pp([[k * w * 0.5, 0.03], [k * w * 0.48, h - 0.03]]), 0.9, '#1a100a', { op: 0.6 }); }
  else f.stroke(pp([[-w * 0.6, 0.01], [-w * 0.65, h * 0.5], [-w * 0.55, h - 0.01]]), 3, '#e8ecf4', { op: 0.5 });
  f.part(ell(P(0, h), w * s.ppm, w * 0.3 * s.ppm, 0, 14), { fill: '#6a4a1e', shade: 0.2, inkW: 1.1, inkHeavy: 0, cast: false, hatch: false });
  f.flat(ell(P(-w * 0.2, h + 0.002), w * 0.6 * s.ppm, w * 0.16 * s.ppm, 0, 10), '#e8dcc0', { op: 0.7 });
  return s;
}
function jug(seed, set) {   // a glazed earthenware jug, its lip pinched to a spout, a strap handle, the glaze run short of the foot
  const s = sprite(seed, set, 0.4, 0.45), { f, P, pp, r } = s, gl = ['#5a6a3a', '#8a5a2a'][seed % 2], w = 0.07, h = 0.26;
  f.part(pp([[w * 0.7, h * 0.85], [w * 1.6, h * 0.78], [w * 1.7, h * 0.4], [w * 0.9, h * 0.28], [w * 0.9, h * 0.38], [w * 1.35, h * 0.45], [w * 1.3, h * 0.7], [w * 0.7, h * 0.72]]), { fill: mix(gl, '#000', 0.15), shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false });
  // a full belly, a narrow neck, the rim a little flared and pinched out into a short beak on the side away from the handle
  const out = [[-w * 0.6, 0, 1], [w * 0.6, 0, 1], [w * 0.98, h * 0.2], [w * 1.1, h * 0.42], [w * 0.92, h * 0.64], [w * 0.56, h * 0.78], [w * 0.52, h * 0.9], [w * 0.64, h, 1], [-w * 0.45, h], [-w * 0.98, h * 0.985, 1], [-w * 0.62, h * 0.9], [-w * 0.56, h * 0.78], [-w * 0.92, h * 0.64], [-w * 1.1, h * 0.42], [-w * 0.98, h * 0.2]];
  f.part(pp(out), { fill: gl, shade: 0.55, hi: 0.25, inkW: 1.3, inkHeavy: 2.4, tex: s.T('mottle'), texOp: 0.35 });
  // the mouth seen from a little above: a dark oval inside the rim, the rim's far lip lit
  const mo = []; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; mo.push([0.06 * w + Math.cos(a) * w * 0.5, h - 0.004 + Math.sin(a) * w * 0.16]); }
  f.part(pp(mo), { fill: '#140c06', shade: 0, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false });
  f.stroke(pp([[-w * 0.4, h + w * 0.1], [0.06 * w, h + w * 0.16], [w * 0.5, h + w * 0.08]]), 2.4, '#fff4d8', { op: 0.35 });
  f.stroke(pp([[-w * 0.95, h * 0.62], [w * 0.95, h * 0.62]]), 1.6, mix(gl, '#000', 0.4), { op: 0.5 });   // the throwing ridge
  f.part(pp([[-w * 0.6, 0.003], [w * 0.6, 0.003], [w * 0.82, h * 0.14], [w * 0.3, h * 0.17], [-w * 0.2, h * 0.12], [-w * 0.82, h * 0.15]]), { fill: '#b8885a', shade: 0.4, inkW: 0, inkHeavy: 0, cast: false, hatch: false });
  f.stroke(pp([[-w * 0.6, h * 0.25], [-w * 0.75, h * 0.5], [-w * 0.5, h * 0.75]]), 4, '#fff4d8', { op: 0.4 });
  return s;
}
function cloak(seed, set) {   // a cloak hung by its hood on a peg: the hood a deep sagging pocket at the top, the cloth falling in heavy folds to an uneven hem, one edge turned to show the lining
  const s = sprite(seed, set, 0.9, 1.4, 1, { top: true }), { f, P, pp, r } = s, col = ['#3e5034', '#5a2e24', '#3a3e4e', '#5a4a32', '#4a3a4a'][seed % 5], dk = mix(col, '#0a0806', 0.55), lt = mix(col, '#ffd8a8', 0.3), lin = ['#a89070', '#7a6a50', '#8a3a2a'][seed % 3];
  const L = 1.0 + r() * 0.2, W0 = 0.2, W1 = 0.34 + r() * 0.06;
  f.line(pp([[0, 0.02], [0, -0.06]]), 4, '#4a3420');   // the peg
  const hem = []; for (let k = 0; k <= 10; k++) { const t = k / 10; hem.push([W1 - t * 2 * W1, -L - 0.03 * Math.sin(t * 13 + seed) - (t > 0.8 ? (t - 0.8) * 0.2 : 0)]); }
  const body = [[-0.05, -0.04], [0.05, -0.04], [W0, -0.2], [W1 * 0.9, -0.6], ...hem, [-W1 * 0.9, -0.6], [-W0, -0.22]];
  f.part(pp(body), { fill: col, tex: s.T('weave'), texOp: 0.5, shade: 0.5, hi: 0.15, inkW: 1.5, inkHeavy: 3 });
  // folds: deep troughs from the neck to the hem, lit ridges between
  for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6, xb = -W1 + t * 2 * W1, xt = (t - 0.5) * 0.08; f.stroke(pp([[xt, -0.08], [xt + (xb - xt) * 0.5, -L * 0.5], [xb, -L + 0.02]]), k % 2 ? 6 : 4, k % 2 ? dk : lt, { op: k % 2 ? 0.7 : 0.45 }); }
  // the turned edge showing the lining down one side
  f.part(pp([[W0 * 0.8, -0.2], [W1 * 0.9, -0.6], [W1, -L * 0.98], [W1 * 0.78, -L * 0.95], [W1 * 0.72, -0.62], [W0 * 0.55, -0.24]]), { fill: lin, shade: 0.4, inkW: 1.1, inkHeavy: 1.6, cast: false, tex: s.T('weave'), texOp: 0.4 });
  // the hood hanging from the peg: a soft pocket folded flat against the cloak, its rim a lit roll, a crease down it
  f.part(pp([[-0.1, -0.03], [0.1, -0.03], [0.14, -0.12], [0.11, -0.26], [0.02, -0.34], [-0.07, -0.3], [-0.13, -0.16]]), { fill: mix(col, '#000', 0.08), tex: s.T('weave'), texOp: 0.5, shade: 0.55, inkW: 1.4, inkHeavy: 2.6, cast: true });
  f.stroke(pp([[-0.09, -0.05], [-0.02, -0.04], [0.08, -0.06], [0.12, -0.12]]), 5, lt, { op: 0.6 });
  f.stroke(pp([[0.0, -0.08], [0.03, -0.2], [0.02, -0.32]]), 3, dk, { op: 0.7 });
  f.stroke(pp([[-0.08, -0.12], [-0.06, -0.24]]), 2.4, dk, { op: 0.5 });
  if (seed % 2) { f.line(pp([[0.02, -0.3], [0.05, -0.55]]), 2.2, '#c8b080'); f.line(pp([[-0.02, -0.3], [-0.06, -0.5]]), 2.2, '#c8b080'); }   // the ties
  return s;
}

// ------------------------------------------------------------------------------------------------- BAKE LIST
const KINDS = {
  sack: { n: 8, fn: sack, sets: ['yard', 'room'] }, barrel: { n: 10, fn: barrel, sets: ['yard', 'room'] }, basket: { n: 8, fn: basket, sets: ['yard', 'room'] },
  onions: { n: 6, fn: onions, sets: ['yard', 'room'], top: true }, hanging: { n: 5, fn: hanging, sets: ['room', 'yard'], top: true },
  jar: { n: 6, fn: jar, sets: ['room'] }, loaf: { n: 3, fn: loaf, sets: ['room'] }, bowl: { n: 3, fn: bowl, sets: ['room'] }, tankard: { n: 3, fn: tankard, sets: ['room'] }, jug: { n: 2, fn: jug, sets: ['room'] }, cloak: { n: 5, fn: cloak, sets: ['room'], top: true }, bottle: { n: 6, fn: bottle, sets: ['room'] }, cheese: { n: 3, fn: cheese, sets: ['room'] },
  candles: { n: 4, fn: candles, sets: ['room'] }, roll: { n: 4, fn: roll, sets: ['room'] },
  yew: { n: 4, fn: yew, sets: ['yard'] }, oak: { n: 3, fn: oak, sets: ['yard'] }, herb: { n: 8, fn: herb, sets: ['yard'] },
  hen: { anim: true, plums: Object.keys(PLUMAGE), frames: 2, fn: hen, sets: ['yard'] },
  cat: { anim: true, n: 2, frames: 2, fn: cat, sets: ['yard', 'room'] },
  crow: { anim: true, n: 1, frames: 2, fn: crow, sets: ['yard'] },
  mule: { anim: true, n: 1, frames: 2, fn: mule, sets: ['yard'] },
  monk: { anim: true, n: 4, frames: 2, fn: monk, sets: ['yard'] },
  traveller: { anim: true, n: 8, frames: 1, fn: (seed, set, dir) => traveller(seed, set, dir), sets: ['room'] },
  anvil: { anim: true, n: 1, frames: 2, fn: anvil, sets: ['room', 'yard'] },
};
function bake(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const man = {};
  const put = (name, s, top, ppm) => { fs.writeFileSync(path.join(dir, name + '.svg'), svgOf(s)); man[name] = { anchor: s.anchor, ppm: ppm || s.ppm, top: !!top, W: s.W, H: s.H }; };
  for (const [kind, k] of Object.entries(KINDS)) for (const set of k.sets) {
    if (!k.anim) for (let i = 0; i < k.n; i++) put(`${kind}_${set}_${i}`, k.fn(1000 + i * 37 + kind.length * 101, set), k.top);
    else if (kind === 'hen') k.plums.forEach((pl, i) => { for (const d of [1, -1]) for (let fr = 0; fr < k.frames; fr++) put(`hen_${set}_${pl}_${d > 0 ? 'r' : 'l'}_${fr}`, hen(2000 + i * 13, set, d, fr, pl)); });
    else for (let i = 0; i < k.n; i++) for (const d of [1, -1]) for (let fr = 0; fr < k.frames; fr++) put(`${kind}_${set}_${i}_${d > 0 ? 'r' : 'l'}_${fr}`, k.fn(3000 + i * 17 + (kind === 'cat' ? i * 2 : 0), set, d, fr));
  }
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(man, null, 1));
  console.log(Object.keys(man).length, 'sprites');
}
if (require.main === module) bake(process.argv[2] || '/tmp/props');
module.exports = { KINDS, bake };
