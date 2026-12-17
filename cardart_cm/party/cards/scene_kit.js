// Card scenes (Cole, 2026-12-07; tools/art/cards/BENCHMARKS.md): a card picture built as a small set with the battle
// rooms' own kit (scenes/lik.js and the battle kits), so walls, floors, boards and light are drawn exactly as the
// reference rooms draw them, and the prop stands in it at the abbey props' scale (figure engine props through
// S.figProp). One camera per card, one key light from the upper left, warm pools only at flames.
// Ink and hatching are sized for the card's display (about 0.2x of the 1120 px drawing): minInk, minHeavy and the hatch
// gaps are several times the rooms' own, and figure-engine props are drawn with fewer figure px per metre (UM), so
// their ink lands at the same weight.
'use strict';
const path = require('path');
const fs = require('fs');
const SC = path.join(__dirname, '..', 'scenes');
const KIT = require('../kit');
const E = require('../engine');
const SOL = require('./solid');

const W = 1120, H = 612;
function card(o = {}) {
  const FL = o.FL || 1100, UM = o.UM || 300;
  const S = require(path.join(SC, 'lik'))({ W, H, HZ: o.HZ ?? 300, E: o.EYE ?? 1.2, FL, CX: o.CX ?? 560, seed: o.seed || 11, UM,
    wob: { f: 0.03, s: 1.6 }, gritF: 0.45, minInk: 1.8, minHeavy: 3.4, gaps: [6, 7.5, 9, 11], minHatchW: 1.7, minBand: 3, shadowTint: o.shadowTint || '#1c1610', keyTint: o.keyTint });
  const BK = require(path.join(SC, 'battle_li'))(S), G = require(path.join(SC, 'battle_kit_g1'))(S, BK);
  const { P, K, pp, p2, f1, INK, raw, layer, mix, R, smooth } = S;
  layer(o.float ? 'ground' : 'back');
  // ---- planes: at(s, t) maps metres on the plane to world points
  const wallAt = (X0, Y0, Z) => (s, t) => [X0 + s, Y0 + t, Z];
  const floorAt = (X0, Y, Z0) => (s, t) => [X0 + s, Y, Z0 + t];
  const sideAt = (X, Y0, Z0) => (s, t) => [X, Y0 + t, Z0 + s];
  // a stone wall facing us: ashlar (o.kind 'ashlar') or coursed masonry
  const wall = (X0, X1, Y0, Y1, Z, col, opt = {}) => raw((opt.kind === 'masonry' ? S.masonry : S.ashlar)(wallAt(X0, Y0, Z), X1 - X0, Y1 - Y0, col, Object.assign({ scale: 0.42, wscale: 0.38, joint: 0.012, lost: 0.06, spall: 0.12 }, opt)));
  // a floor of flags from Z0 back to Z1
  const flags = (X0, X1, Z0, Z1, col, opt = {}) => raw(G.flags(X0, X1, Z0, Z1, col, Object.assign({ size: 0.42, cracks: 3, vary: 0.16 }, opt)));
  // a plank top (a shelf, a table, a beam's top face) at height Y from Z0 back to Z1, planks running along X
  const planksTop = (X0, X1, Y, Z0, Z1, col, opt = {}) => raw(S.boards(floorAt(X0, Y, Z0), X1 - X0, Z1 - Z0, col, Object.assign({ bw: 0.12, knots: 0.3, stains: 0.3 }, opt)));
  // the front face of a plank edge or beam, facing us, between heights Y0 and Y1
  const planksFront = (X0, X1, Y0, Y1, Z, col, opt = {}) => raw(S.boards(wallAt(X0, Y0, Z), X1 - X0, Y1 - Y0, col, Object.assign({ bw: 0.1, knots: 0.4 }, opt)));
  // a timber: a box of oak from (x0,y0,z0) to (x1,y1,z1); front, top and the side that shows, each a cel with grain
  function timber(x0, x1, y0, y1, z0, z1, col, opt = {}) {
    let s = '';
    const vis = []; if (P(x0, 0, z0)[0] > W / 2 || x1 < 0) vis.push('r'); if (P(x1, 0, z0)[0] < W / 2 || x0 > 0) vis.push('l');
    if (y1 < S.EYE) s += S.boards(floorAt(x0, y1, z0), x1 - x0, z1 - z0, mix(col, '#e8d0a8', 0.1), { boards: 1, nails: false, knots: 0.2 });
    else s += `<path d="${pp([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]])}" fill="${mix(col, INK, 0.45)}"/>`;
    // the side faces: the right one shows when the timber is left of the eye line, and so on; they are in shadow or lit
    if (x0 > 0.02) s += `<path d="${pp([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]])}" fill="${mix(col, '#e8d0a8', 0.18)}" stroke="${INK}" stroke-width="${f1(S.inkW(z0) * 0.8)}"/>`;
    if (x1 < -0.02) s += `<path d="${pp([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]])}" fill="${mix(col, INK, 0.55)}" stroke="${INK}" stroke-width="${f1(S.inkW(z0) * 0.8)}"/>` + S.hatch3((t2, s2) => [x1, y0 + t2, z0 + s2], 0, y1 - y0, 0, z1 - z0, 0.8, { op: 0.4 });
    s += S.boards(wallAt(x0, y0, z0), x1 - x0, y1 - y0, col, { boards: 1, nails: false, knots: opt.knots ?? 0.5, vary: 0.2 });
    raw(s);
  }
  // ---- light
  const S_glow = S.glow;
  const pool = (X, Y, Z, rx, ry, col, op) => { const c = P(X, Y, Z), k = K(Z); raw(S_glow(c[0], c[1], rx * k, ry * k, col, op)); };
  // a darkening toward the frame's edges in ragged steps, as the rooms do (G.edges): never a gradient vignette
  const edges = (col = '#0a0705', opt = {}) => raw(G.edges(col, Object.assign({ l: 150, r: 150, t: 60, steps: [0.18, 0.2, 0.22, 0.26] }, opt)));
  // a cast shadow on a horizontal plane at Y from a set of world points, away from the key light (S.castOn)
  const castFloor = (pts3, Y, opt = {}) => raw(S.shadowPoly(S.castOn(pts3, [0, 1, 0], Y), opt.Z || 3, Object.assign({ op: 0.4, hop: 0.45 }, opt)));
  const castWall = (pts3, Z, opt = {}) => raw(S.shadowPoly(S.castOn(pts3, [0, 0, 1], Z), Z, Object.assign({ op: 0.38, hop: 0.45 }, opt)));
  // a soft contact shadow under a thing resting at (X, Y, Z), w metres wide
  const contact = (X, Y, Z, w, d = 0.12, op = 0.6) => { const c = P(X, Y, Z), k = K(Z); raw(`<ellipse cx="${f1(c[0] + k * w * 0.06)}" cy="${f1(c[1])}" rx="${f1(k * w * 0.55)}" ry="${f1(k * d * 0.35)}" fill="#0a0604" opacity="${op}"/>`); };
  // ---- props: the figure engine at the abbey props' scale; build(f, m, F) draws with m(x, y) metres -> figure px
  // (x right, y up from the anchor). The solid kit (cards/solid.js) inks at card px inside it.
  function prop(X, Y, Z, build, opt = {}) {
    const s = S.sc(Z) * (opt.scale || 1);
    SOL.S.px = 1 / s;
    S.figProp(X, Y, Z, (f, u) => { f.bb = null; build(f, (x, y) => [x * u, -y * u], u); }, Object.assign({ fig: Object.assign({ wobble: 1.2, inkW: 1.6, inkHeavy: 3.4, light: [-0.6, -0.8] }, opt.fig || {}) }, opt));
    SOL.S.px = 1;
  }
  // ---- out
  function svg() {
    const fit = module.exports.FIT; module.exports.FIT = null;
    const order = ['ground', 'back', 'mid', 'fxr', 'front', 'fx'];
    const parts = order.map(n => S.LAY[n] ? { n, s: S.svgLayer(n, { plain: n === 'fx' || n === 'ground' }) } : null).filter(Boolean);
    const inner = parts.map(({ n, s }) => { s = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); const m = /<defs>([\s\S]*?)<\/defs>([\s\S]*)$/.exec(s); const r2 = m ? { defs: m[1], body: m[2] } : { defs: '', body: s };
      // a floating object (o.float): the object and its effects throw one soft shadow down and right onto the backdrop
      // the object turned a little off upright (o.rot degrees about o.rotC): it and the effects fixed to it (fxr) turn
      // together; falling and rising things (fx) stay upright and are placed with rotPt
      const turn = o.rot ? ` transform="rotate(${o.rot} ${o.rotC[0].toFixed(1)} ${o.rotC[1].toFixed(1)})"` : '';
      const hole = S.HOLES.length && n === 'mid' ? ' mask="url(#kHoles)"' : '';
      if (o.float && (n === 'mid' || n === 'fxr')) r2.body = `<g filter="url(#${o.dyn && n === 'mid' ? 'dynFig' : o.epic && n === 'mid' ? 'kEpic' : 'kDrop'})"><g${turn}${n === 'mid' ? ` id="kObj" data-hang="${o.hang || ''}" data-sky="${o.sky || ''}"` : ''}><g${hole}>${r2.body}</g></g></g>`;
      // fitted into the card's window (scene_render measures the object and sets FIT): everything but the room scaled
      // about one point and moved, so the object and its effects keep together
      if (fit && n !== 'ground' && n !== 'back') r2.body = `<g transform="translate(${fit.dx.toFixed(1)} ${fit.dy.toFixed(1)}) scale(${fit.s.toFixed(4)})">${r2.body}</g>`;
      r2.body = `<g data-lay="${n}">${r2.body}</g>`;
      return r2; });
    const holes = S.HOLES.length ? `<mask id="kHoles" maskUnits="userSpaceOnUse" x="-200" y="-200" width="${W + 400}" height="${H + 400}"><rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="#fff"/>${S.HOLES.map(d => `<path d="${d}" fill="#000"/>`).join('')}</mask>` : '';
    // the epic look (o.epic, after Magic: The Gathering's artifact art): the object back-lit by a strong light behind it,
    // a hot rim along its edges on that side, its own shadow thrown forward
    const ep = o.epic || {}, rx = ep.rimDir ? ep.rimDir[0] : 1, ry = ep.rimDir ? ep.rimDir[1] : -1;
    const epic = `<filter id="kEpic" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${-rx * 26}" dy="${-ry * 18 + 14}" result="o"/><feGaussianBlur in="o" stdDeviation="16" result="b"/><feFlood flood-color="#030202" flood-opacity="0.7"/><feComposite in2="b" operator="in" result="sh"/>`
      + `<feOffset in="SourceAlpha" dx="${-rx * 7}" dy="${-ry * 7}" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="edge"/><feGaussianBlur in="edge" stdDeviation="2.2" result="eb"/><feFlood flood-color="${ep.rim || '#ffe0a8'}" flood-opacity="1"/><feComposite in2="eb" operator="in" result="rim"/><feGaussianBlur in="rim" stdDeviation="9" result="bloom"/>`
      + `<feComponentTransfer in="SourceGraphic" result="dk"><feFuncR type="linear" slope="0.78"/><feFuncG type="linear" slope="0.76"/><feFuncB type="linear" slope="0.8"/></feComponentTransfer>`
      + `<feMerge><feMergeNode in="sh"/><feMergeNode in="dk"/><feMergeNode in="bloom"/><feMergeNode in="rim"/></feMerge></filter>`;
    const drop = `<filter id="kDrop" x="-30%" y="-30%" width="160%" height="160%"><feOffset in="SourceAlpha" dx="${o.dropX ?? 26}" dy="${o.dropY ?? 22}" result="o"/><feGaussianBlur in="o" stdDeviation="14" result="b"/><feFlood flood-color="#060403" flood-opacity="0.6"/><feComposite in2="b" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const CK = require('./card_kit');   // the element FX (element_fx.js) draw with the card layer's filters
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${inner[0].defs}${CK.cardDefs((o.seed || 11) % 97, CK.COURSE[o.course] || CK.COURSE.physical)}${drop}${epic}${o.dyn ? require('./dyn_kit').subjectFilter('dynFig', o.dyn.light, { out: 3.5, halo: 16, haloOp: 0.6 }) : ''}${holes}</defs><rect width="${W}" height="${H}" fill="#0c0907"/>${inner.map(x => x.body).join('\n')}</svg>`;
  }
  S.HOLES = [];   // through-holes in a floating object (the void's): cut out of the object layer
  const rotPt = p => { if (!o.rot) return p; const a = o.rot * Math.PI / 180, c = o.rotC, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  return Object.assign(S, { rotPt, S, BK, G, W, H, wallAt, floorAt, sideAt, wall, flags, planksTop, planksFront, timber, pool, edges, castFloor, castWall, contact, prop, svg, SOL });
}
module.exports = { card, W, H, FIT: null };
