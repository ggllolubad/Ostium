'use strict';
// Round 2 of the card art proposal mock-ups (2026-12-11): each object card gets its own idea, after Slay the Spire's
// habit of drawing the card's name literally with a spin, instead of one rule's blow on every card. Helpers only.
const hy = require('./hy');
const { f, smooth, poly, capsule, INK, fist } = require('./kit');
const PT = require('./parts');
// a scene light over a figure or an object: a touch duller and darker than the cut-out, its far side in shadow and a
// rim of the card's light on the side facing it, so the game's drawings sit in the card's light (Cole: the hero and
// the eye read as lit differently)
function lit(C, fn, { dx = -7, dy = 5, rim, solid } = {}) {   // solid: no light edge inside small gaps (between arm and body, hand and thing): there it reads as a scrap of paper
  const id = 'lit' + C.id_();
  C.def(`<filter id="${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1520" height="1012"><feColorMatrix in="SourceGraphic" type="saturate" values="0.78" result="s"/><feComponentTransfer in="s" result="d"><feFuncR type="linear" slope="0.84"/><feFuncG type="linear" slope="0.82"/><feFuncB type="linear" slope="0.8"/></feComponentTransfer><feOffset in="SourceAlpha" dx="${dx}" dy="${dy}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="${solid ? 'rim0' : 'rimA'}"/>${solid ? '<feComponentTransfer in="SourceAlpha" result="A"><feFuncA type="linear" slope="6" intercept="-4"/></feComponentTransfer><feMorphology in="A" operator="dilate" radius="20" result="q1"/><feMorphology in="q1" operator="erode" radius="29" result="q2"/><feGaussianBlur in="q2" stdDeviation="1.5" result="q3"/><feComposite in="rim0" in2="q3" operator="out" result="rimA"/>' : ''}<feGaussianBlur in="rimA" stdDeviation="1.2" result="rimB"/><feFlood flood-color="${rim || C.pal[3]}" flood-opacity="0.75"/><feComposite in2="rimB" operator="in" result="rimC"/><feMerge><feMergeNode in="d"/><feMergeNode in="rimC"/></feMerge></filter>`);
  C.raw(`<g filter="url(#${id})">`); fn(); C.raw('</g>');
}
const obj = (C, id, o) => lit(C, () => hy.obj(C, id, o), o.lit || {});
// an arrow stuck in something: its head buried at p, the shaft and fletching out along dir
function arrow(C, p, dir, L = 170) { const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]], e = [p[0] + u[0] * L, p[1] + u[1] * L];
  C.line(`M${f(p[0])},${f(p[1])}L${f(e[0])},${f(e[1])}`, { w: 9, col: INK }); C.line(`M${f(p[0])},${f(p[1])}L${f(e[0])},${f(e[1])}`, { w: 4.5, col: '#b89a6a' });
  for (const s of [1, -1]) C.fill(poly([[e[0] - u[0] * 40, e[1] - u[1] * 40], [e[0] - u[0] * 4 + n[0] * 16 * s, e[1] - u[1] * 4 + n[1] * 16 * s], [e[0] + u[0] * 6 + n[0] * 14 * s, e[1] + u[1] * 6 + n[1] * 14 * s], [e[0] - u[0] * 6, e[1] - u[1] * 6]]), '#d8d0c0', 0.95, `stroke="${INK}" stroke-width="3"`);
  PT.burstFlecks(C, p, 6, '#c8a878', 50); }
// steam: soft rounded puffs climbing from a point and spreading
function steam(C, p, n = 9, R = 70, up = 260) { for (let i = 0; i < n; i++) { const t = i / (n - 1), q = [p[0] + (C.r() - 0.5) * 80 * (1 + t * 2), p[1] - t * up], r = R * (0.5 + t * 0.9);
  C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="#e8e4dc" opacity="${f(0.5 - t * 0.3)}" filter="url(#soft2)"/>`); } }
// pairs of foe eyes in the dark, with the faint shape of a hood round each: the field has turned to look
function eyes(C, pts) { const pal = C.pal; for (const [x, y, s, a] of pts) { C.raw(`<path d="M${f(x - 34 * s)},${f(y + 60 * s)}C${f(x - 36 * s)},${f(y - 20 * s)} ${f(x - 20 * s)},${f(y - 46 * s)} ${f(x + 2 * s)},${f(y - 48 * s)}C${f(x + 26 * s)},${f(y - 44 * s)} ${f(x + 36 * s)},${f(y - 16 * s)} ${f(x + 34 * s)},${f(y + 60 * s)}Z" fill="#000" opacity="${f(0.35 * a)}"/>`);
  for (const dx of [-9, 9]) C.raw(`<circle cx="${f(x + dx * s)}" cy="${f(y)}" r="${f(5.5 * s)}" fill="${pal[3]}" opacity="${f(0.95 * a)}"/>`); } }
module.exports = { fist, lit, obj, arrow, steam, eyes, hy, f, smooth, poly, capsule, INK, PT };
const META = JSON.parse(require('fs').readFileSync('/home/claude/ostium/build/emblem2/_objcut/meta.json', 'utf8'));
module.exports.meta = id => META[id];
