'use strict';
// fx_common.js: SHARED tools promoted from passed cards, so a fault fixed once stays fixed (director only edits this).
// Every helper may call these; never copy-paste them. Added 2026-12-17 (session 3).
const K = require('./r2kit'), P = require('./r2parts'), A = require('./parts_al'), { INK } = K;
const g = v => Math.round(v * 100) / 100;
// the outer silhouette of a real flame (the first body path fx_real.fire draws)
function flameD(C, base, W, H) { const s = A.FXR.fire(C.r, base, W, H, { n: 3, smoke: 0, embers: 0 }); const m = s.match(/<path d="([^"]+)" fill="url\(#[^)]*b\)"/); return m[1]; }
// a flame frozen solid: a real flame's silhouette, but hard clear ice: no ragged edge, a cold gradient (deep blue at
// the root to near white at the tips), a lit rim inside its left edge, a dark band of thickness inside its right edge,
// two straight internal fractures, catch-lights, and a crust of rime at its foot
function iceFlame(C, base, W, H) {
  const d = flameD(C, base, W, H), id = 'if' + C.id_(), cid = 'ic' + C.id_();
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(base[1])}" x2="0" y2="${g(base[1] - H)}"><stop offset="0" stop-color="#6aa8cc"/><stop offset="0.45" stop-color="#b4e0f2"/><stop offset="1" stop-color="#f4fcff"/></linearGradient><clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="#a8dcf0" opacity="0.4" filter="${A.blurF(C, 12)}"/>`);
  C.raw(`<path d="${d}" fill="url(#${id})" opacity="0.62"/>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${d}" fill="none" stroke="#2a6a90" stroke-width="12" opacity="0.55" transform="translate(${g(-W * 0.07)},${g(-2)})"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.9" transform="translate(${g(W * 0.06)},${g(3)})"/>`);
  const r = C.r; for (let i = 0; i < 4; i++) { const x0 = base[0] - W * (0.28 - i * 0.18), y0 = base[1] - H * (0.12 + r() * 0.1);
    C.raw(`<path d="M${g(x0)},${g(y0)}L${g(x0 + W * (0.1 + r() * 0.08))},${g(y0 - H * (0.22 + r() * 0.12))}L${g(x0 + W * 0.03)},${g(y0 - H * 0.44)}" stroke="#eaf8ff" stroke-width="1.6" fill="none" opacity="0.85"/>`); }
  C.raw(`</g><path d="${d}" fill="none" stroke="#163a52" stroke-width="1.8" stroke-linejoin="round"/>`);
  P.rime(C, [[base[0] - W * 0.42, base[1] + 2], [base[0], base[1] - 2], [base[0] + W * 0.4, base[1] + 2]], 8);
  return d;
}
// a jet of real fire travelling from st toward en (a flame thrown or blown along a line): fx_real fire turned so its
// tongues point at the target, rooted at st; len = how far it reaches (defaults to the gap). Passed: al_solve_et_coagula.
function flameJet(C, st, en, { w = 46, len, n = 3 } = {}) {
  const dv = [en[0] - st[0], en[1] - st[1]], L = len || Math.hypot(dv[0], dv[1]), rot = Math.atan2(dv[1], dv[0]) * 180 / Math.PI + 90;
  C.raw(`<g transform="rotate(${g(rot)} ${g(st[0])} ${g(st[1])})">`); A.fireO(C, [st[0], st[1] + 10], w, L + 30, { n, smoke: 0, embers: 0 }); C.raw('</g>');
}
// liquid poured or flung: thin at the lip, swelling, twisting, then breaking into beads (never an even-width rod).
// pts from the lip to where it lands. Passed: al_transmute.
function pourDrops(C, pts, { w0 = 7, wMax = 24, breakAt = 0.66, nb = 5, col } = {}) {
  return A.glassStream(C, pts, w0, wMax, { breakAt, nb, twists: 1.5, col: col || { body: '#b4dcee', core: '#ffffff', shade: '#4a7c98', edge: '#1c3646' } });
}
module.exports = { iceFlame, flameD, flameJet, pourDrops, glassVessel: A.glassVessel, glassShard: A.glassShard };
