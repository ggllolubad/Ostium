// node -r hook.js render_rig.js ... : the figure's own drawing script, run again for the depth. D3 = ids | alb | hatch | paint
//   ids    every body (outline with its own curve) as one flat number; items.json + grids.bin say what curve each has
//   alb    colours and ink with the painted light taken out (one tone a stuff, no hatching)
//   hatch  the pen's hatching everywhere it could stand, white on black
'use strict';
const Module = require('module'), fs = require('fs'), path = require('path');
const MODE = process.env.D3 || 'paint', PATCH = process.env.D3_PATCH ? require(process.env.D3_PATCH) : {};
let items = [], grids = [], gridN = 0, last = null, E = null; const pathOf = new Map();
const col = n => { const h = v => (v * 8 + 4).toString(16).padStart(2, '0'); return '#' + h(n >> 10 & 31) + h(n >> 5 & 31) + h(n & 31); };
const bb = P => { let a = [1e9, 1e9, -1e9, -1e9]; for (const p of P) { a[0] = Math.min(a[0], p[0]); a[1] = Math.min(a[1], p[1]); a[2] = Math.max(a[2], p[0]); a[3] = Math.max(a[3], p[1]); } return a; };
const nums = d => { const v = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), r = []; for (let i = 0; i + 1 < v.length; i += 2) r.push([v[i], v[i + 1]]); return r; };
function item(o) { o.id = items.length + 1; items.push(o); return o; }
const body = (id, d) => `<path d="${d}" fill="${col(id)}" shape-rendering="crispEdges"/>`;
const rngOf = s0 => { let s = s0 >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const D3 = global.__D3 = {
  MODE, items, stats: { relief: 0, part: 0, tube: 0, plate: 0 },
  relief(orig, surf, f, region, B, masses, tones, o = {}) {
    D3.stats.relief++; if (process.env.CENSUS) return () => 0.5;
    const n0 = f.out.length, lam = orig(f, region, B, masses, tones, o);
    if (MODE === 'paint') return lam;
    const got = f.out.splice(n0).join('\n'), cid = (got.match(/clip-path="url\(#([^)]+)\)"/) || [])[1], wrap = s => f.raw(cid ? `<g clip-path="url(#${cid})">${s}</g>` : s);
    const H = typeof masses === 'function' ? masses : surf(masses, o.soft), pad = 2, x0 = B[0] - pad, y0 = B[1] - pad, x1 = B[2] + pad, y1 = B[3] + pad, R = `x="${B[0] - 40}" y="${B[1] - 40}" width="${B[2] - B[0] + 80}" height="${B[3] - B[1] + 80}"`;
    if (MODE === 'ids') {
      const s = Math.max(1, Math.min(3, Math.min(x1 - x0, y1 - y0) / 40)), nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1, g = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = H(x0 + i * s, y0 + j * s);
      const it = item({ kind: 'mass', d: typeof region === 'string' ? region : null, pts: typeof region === 'string' ? null : region.map(p => [p[0], p[1]]), g: [gridN, nx, ny, x0, y0, s] }); grids.push(Buffer.from(g.buffer)); gridN += nx * ny; it.bone = f.marks[f.marks.length - 1].bone; wrap(`<rect ${R} fill="${col(it.id)}" shape-rendering="crispEdges"/>`);
    } else if (MODE === 'alb') wrap(`<rect ${R} fill="${E.mix(tones[1], tones[2], 0.5)}"/>`);
    else { // hatch: as relief() hatches, wherever the light might leave a shade; its own dice
      const r = rngOf(9 + D3.stats.relief), hg = o.hatch ?? 9; let s = `<rect ${R} fill="#000"/>`; const e = 2;
      if (hg) for (let y = B[1]; y < B[3]; y += hg) for (let x = B[0]; x < B[2]; x += hg * 1.6) { const px = x + (r() - 0.5) * hg, py = y + (r() - 0.5) * hg, hx = H(px + e, py) - H(px - e, py), hy = H(px, py + e) - H(px, py - e); let l0 = Math.hypot(hx, hy), dir = l0 < 0.02 ? [0.4, 0.9] : [hx / l0, hy / l0]; if (!isFinite(dir[0])) dir = [0.4, 0.9]; const l = (o.hl || hg * 2) * (0.7 + r() * 0.6), n = [-dir[1], dir[0]], w = (o.hw || 1.6) * (0.8 + r() * 0.5) / 2, k = l * 0.09;
        const a = [px - dir[0] * l / 2, py - dir[1] * l / 2], b = [px + n[0] * k, py + n[1] * k], c = [px + dir[0] * l / 2, py + dir[1] * l / 2], q = v => v.map(z => z.toFixed(1)).join(','); s += `<path d="M${q(a)}Q${q([b[0] + n[0] * w, b[1] + n[1] * w])} ${q(c)}Q${q([b[0] - n[0] * w, b[1] - n[1] * w])} ${q(a)}Z" fill="#fff"/>`; }
      wrap(s);
    }
    return lam;
  },
  mute: null,   // fur: its locks are painted light and dark by the drawing's lamp; their tones are drawn together, their shapes and dice left alone
  fur(draw, pal) { if (MODE !== 'alb') return draw(); D3.mute = E.mix(pal[1], pal[2], 0.4); const r = draw(); D3.mute = null; return r; },
};
function patchEngine(X) {
  E = X; const F = X.Fig.prototype, o_ = { part: F.part, flat: F.flat, line: F.line, stroke: F.stroke, rivet: F.rivet, raw: F.raw, sharedDefs: F.sharedDefs };
  if (MODE === 'paint') return;
  if (MODE === 'alb') X.Fig.passOpts = { flat: true, rim: null };
  const mk = () => { }, blind = MODE !== 'alb', put = (f, s) => f.out.push(s);
  F.part = function (pts, o = {}) {
    if (!blind) return o_.part.call(this, pts, o);
    const n0 = this.out.length, d = o_.part.call(this, pts, o); this.out.length = n0; D3.stats.part++; last = null;
    if (MODE === 'ids') { const it = item({ kind: 'part', d, bone: this.marks[this.marks.length - 1].bone, soft: o.tex || null }); put(this, body(it.id, d)); } else put(this, `<path d="${d}" fill="#000"/>`);
    return d;
  };
  F.flat = function (pts, fill, o = {}) {
    if (!blind) return o_.flat.call(this, pts, D3.mute && fill && fill[0] === '#' && fill !== X.INK ? X.mix(fill, D3.mute, 0.5) : fill, o);
    if (!o.stroke || (o.op ?? 1) < 0.7) return; const n0 = this.out.length; o_.flat.call(this, pts, fill, o); const d = (this.out[n0].match(/ d="([^"]+)"/) || [])[1]; this.out.length = n0; last = null;
    if (MODE === 'ids') { D3.stats.plate++; put(this, body(item({ kind: 'plate', d, bone: this.marks[this.marks.length - 1].bone }).id, d)); } else put(this, `<path d="${d}" fill="#000"/>`);
  };
  F.line = function (pts, w = 1.4, c, o = {}) {
    if (!blind) return o_.line.call(this, pts, w, c, o);
    if (w < 3.6 || (o.op ?? 1) < 0.9 || o.dash || !c || c === X.INK || parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16) < 100) return;
    if (last && last.n === pts.length && Math.hypot(pts[0][0] - last.p[0], pts[0][1] - last.p[1]) < last.w * 0.5) return;   // the light on the strap just drawn
    const n0 = this.out.length; o_.line.call(this, pts, w, c, o); const d = (this.out[n0].match(/ d="([^"]+)"/) || [])[1]; this.out.length = n0; last = { n: pts.length, p: pts[0], w }; D3.stats.tube++;
    const s = i => `<path d="${d}" fill="none" stroke="${i}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" shape-rendering="crispEdges"/>`;
    put(this, s(MODE === 'ids' ? col(item({ kind: 'tube', d, w, bone: this.marks[this.marks.length - 1].bone }).id) : '#000'));
  };
  F.stroke = function (...a) { if (!blind) return o_.stroke.apply(this, a); };
  F.rivet = function (p, r = 3, c) { if (!blind) return o_.rivet.call(this, p, r, c); const d = `M${p[0] - r},${p[1]}L${p[0]},${p[1] - r}L${p[0] + r},${p[1]}L${p[0]},${p[1] + r}Z`; put(this, MODE === 'ids' ? `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${col(item({ kind: 'rivet', d, w: r }).id)}" shape-rendering="crispEdges"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#000"/>`); };
  F.raw = function (s) { if (!blind || s.includes('clip-path') || /^<\/?g[ >]/.test(s)) this.out.push(s.replace(/ opacity="[^"]*"/g, blind ? '' : '$&')); };
  F.sharedDefs = function () { const s = o_.sharedDefs.call(this); return MODE === 'ids' ? s.replace(/<filter id="wob/, '<filter color-interpolation-filters="sRGB" id="wob').replace(/(<filter color-interpolation-filters="sRGB" id="wob[^>]*><feTurbulence )/, '$1color-interpolation-filters="linearRGB" ') : s; };
}
const old = Module._extensions['.js'];
Module._extensions['.js'] = function (m, file) {
  if (!file.includes(path.sep + 'party' + path.sep)) return old(m, file);
  let s = fs.readFileSync(file, 'utf8'); const b = path.basename(file);
  if (/function relief\(f, region, bb, masses/.test(s)) s = s.replace(/function relief\(/, 'function relief(...a) { return global.__D3.relief(relief__o, typeof surface === "function" ? surface : null, ...a); }\nfunction relief__o(');
  if (b === 'kit_rime2.js') s = s.replace('coat(f, dense(pts, 8), o);', 'global.__D3.fur(() => coat(f, dense(pts, 8), o), pal);');
  if (MODE === 'alb' && PATCH[b]) for (const [x, y] of PATCH[b]) { if (!s.includes(x)) console.error('patch missed', b, x.slice(0, 40)); s = s.split(x).join(y); }
  m._compile(s, file); if (b === 'engine.js') patchEngine(m.exports);
};
process.on('exit', () => { if (MODE === 'ids' && process.env.D3_OUT) { fs.writeFileSync(process.env.D3_OUT + '/items.json', JSON.stringify({ items, stats: D3.stats })); fs.writeFileSync(process.env.D3_OUT + '/grids.bin', Buffer.concat(grids)); } });
