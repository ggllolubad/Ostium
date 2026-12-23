'use strict';
// Deep Draw (redrawn 2026-12-22, new place). His own eyes, straight down: a landing stage by night, wet boards, black water past its end. The bow is level at his hip, one hand holding the stock -> four fingers of the other are hooked over the string and have hauled it back past the nut, over tooth after tooth of an iron rack, to the last and deepest -> the steel bends as far as it will go, dust and flakes of old lacquer spring off it.
// 3D: the bow lies flat under the camera, nose to the right; both arms come in from the left, where he stands. Layers: jetty -> shadow -> bow, rack -> holding hand -> string -> hauling hand -> flakes.
const K = require('../r2kit'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), X1 = require('../parts_x1'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_deep_draw', { land: [760, 300] }), lit = '#d4e4f4', r = A.rng11(5); Q6.jettyDown(C);
  const X = PR.noLash().bow(C, { butt: [96, 318], dir: [1, -0.015] }, { s: 2.12, cant: 84, draw: 1.36, span: 1.04, steel: '#a4b0bc', nutAt: 1.62 });
  C.raw(`<g opacity="0.6" filter="url(#soft)" transform="translate(26,34)"><path d="M${X.P(0, 0, 0).map(f)}L${X.P(4, 0, 0).map(f)}" stroke="#000" stroke-width="60"/><path d="M${X.tip(-1).map(f)}Q${X.P(4.2, 0, 0).map(f)} ${X.tip(1).map(f)}" stroke="#000" stroke-width="26" fill="none"/></g>`);
  // the rack: an iron strip let into the stock behind the nut, its teeth leaning forward so the string rides back over them and cannot slip
  const rack = () => { const a0 = X.sA - 0.16, a1 = 2.42, q = (a, l) => X.P(a, 20, l), n = 9; X1.body(C, G.PLc([q(a0, -9), q(a1, -9), q(a1, 9), q(a0, 9)]), { col: '#5a636b', dark: '#14181c', lite: '#e8f0f6', w: 5, r: 4 }); for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * (a1 - a0) / n, d = (a1 - a0) / n; C.raw(`<path d="${G.PLc([q(a - d * 0.34, -8), q(a + d * 0.3, -8), q(a + d * 0.12, 8), q(a - d * 0.34, 8)])}" fill="#14181c"/><path d="${G.PLc([q(a + d * 0.3, -8), q(a + d * 0.12, 8)], false)}" stroke="#eef4f8" stroke-width="3" fill="none"/>`); }
    // the nut it has left behind
    const nq = Array.from({ length: 24 }, (_, i) => X.P(2.64 + Math.cos(i / 12 * Math.PI) * 0.15, 21, Math.sin(i / 12 * Math.PI) * 11)); X1.body(C, G.PLc(nq), { col: '#e4d8b8', dark: '#5a4a30', lite: '#ffffff', w: 5, r: 5 }); X1.line(C, [X.P(2.66, 21, -9), X.P(2.66, 21, 9)], 5, '#5a4a30'); };
  const ap = X.apex(0), o = { at: [-300, 300], scale: 2.1, only: 'arms', lit: { dx: -4, dy: 4, rim: lit } };
  // body of the bow without its string first; the string goes under the hooked fingers
  G.man(C, {}, o, { f: { from: [-330, -40], to: X.P(0.36, 10, -4), hand: 'fist', grip: 0, elbow: 1, fore: [1, 1] }, n: { from: [-160, 740], to: [ap[0] - 40, ap[1] + 16], hand: 'clasp', span: 1.62, turn: 24, elbow: -1, fore: [1.1, 1.05] },
    mid: H => { H.card(() => { X.back(); rack(); X.front(); PR.lash(C, { ...X, PA: X.PA - 0.07 }, { reach: 0.12 }); }); H.arm('f'); H.back('f'); H.hand('f'); H.arm('n'); H.back('n'); H.hand('n'); } }).put();
  for (let i = 0; i < 34; i++) { const sd = r() < 0.5 ? -1 : 1, t = r(), b = V.limbAt(X, sd, t, { span: 1.04, draw: 1.36 }), p = [b[0] + 18 + r() * 60, b[1] + (r() - 0.5) * 50], w = 2 + r() * 3.4; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(w * 1.6)},${f(w * 0.5)}l${f(-w * 0.5)},${f(w * 1.2)}l${f(-w * 1.3)},${f(-w * 0.4)}Z" fill="#d8dcd8" stroke="#141a1e" stroke-width="1" opacity="0.9"/>`); }
  void INK; return C.svg();
};
