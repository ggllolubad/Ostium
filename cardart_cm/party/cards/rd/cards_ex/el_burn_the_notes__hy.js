'use strict';
// Burn the Notes (exhaust set; Elementalist, Offer). Chain: he has torn a sheaf of notes from the book in his far hand
// -> holds it up at head height in his near fingers, its top already alight (charred, curling) -> the inks written on
// those pages lift off as smoke, each in its own colour -> the coloured smoke drifts right and settles over the line of
// foes: every one of them marked (Volatile on every foe).
// Anchor: the near hand's pinch (EL.hero R.pinch), solved to a point raised before his face; the sheaf's foot is in the
// pinch; the smoke starts on the sheaf's burning top edge and ends over the foes' hoods (measured foe tops).
// Layers: glow -> foes -> him -> sheaf (in front of the hand) -> fingers again over the sheaf -> flame -> smoke.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('el_burn_the_notes', { land: [470, 220] }); P.inkDefs(C); const r = C.r;
  const at = [330, 600], sc = 1.32, o = {};
  let pose = { torso: -2, head: -10 };
  const target = [565, 290];
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.pinch(), target, { sh: [-170, 40], el: [0, 150] }).pose;
  const R = EL.hero(C, pose, at, sc, o), pin = R.pinch();
  // the foes, a line of three to the right, cut by the frame's foot
  const foes = [[760, 640, 500], [900, 650, 540], [1040, 640, 500]].map(([x, y, h]) => hy.foe(C, 'stand', { at: [x, y], h }));
  C.glow(pin[0], pin[1] - 60, 260, '#ffb050', 0.55);
  R.put();
  // the sheaf: five loose leaves fanned a little, held at their foot in the pinch, their tops burnt away to a ragged char
  const leaves = [];
  for (let i = 0; i < 5; i++) {
    const a = (-14 + i * 7 + (r() - 0.5) * 3) * Math.PI / 180, up = [Math.sin(a), -Math.cos(a)], side = [-up[1], up[0]];
    const Lh = 172 - Math.abs(i - 2) * 12 - r() * 14, w = 76, foot = [pin[0] + side[0] * (i - 2) * 3, pin[1] + 18];
    const P0 = [foot[0] - side[0] * w / 2, foot[1] - side[1] * w / 2], P1 = [foot[0] + side[0] * w / 2, foot[1] + side[1] * w / 2];
    const top = []; for (let k = 0; k <= 8; k++) { const t = k / 8, b = X.lerp(P1, P0, t), dh = Lh - (r() * 16 + Math.sin(t * 9 + i) * 8); top.push([b[0] + up[0] * dh, b[1] + up[1] * dh]); }
    // a curl: the burning top leans back a little
    const outline = [P0, X.lerp(P0, top[8], 0.5).map((v, j) => v + side[j] * -4), ...top.slice().reverse(), X.lerp(P1, top[0], 0.5).map((v, j) => v + side[j] * 3), P1];
    leaves.push({ outline, top, up, side, P0, P1, Lh });
  }
  for (const L of leaves) {
    C.raw(`<path d="${D(L.outline, true)}" fill="${C.lin('#efe2c0', '#c8b48a', 90)}" stroke="#1e140c" stroke-width="3" stroke-linejoin="round"/>`);
    // lines of notes in ink
    const cols = ['#2a2030', '#3a2a50', '#20304a'];
    for (let k = 1; k <= 6; k++) { const t = k / 8, a = X.lerp(L.P0, L.P1, 0.14), b = X.lerp(L.P0, L.P1, 0.82), off = L.Lh * t * 0.72; if (off > L.Lh - 34) continue;
      C.raw(`<path d="M${f(a[0] + L.up[0] * off)},${f(a[1] + L.up[1] * off)} L${f(b[0] + L.up[0] * off - r() * 12)},${f(b[1] + L.up[1] * off)}" stroke="${cols[k % 3]}" stroke-width="2" opacity="0.65" stroke-dasharray="${f(6 + r() * 10)} 4"/>`); }
    // the char along the burning top: a ragged black-brown band with an ember line at its edge
    S.charOn(C, L.top, 14, { inward: X.lerp(X.lerp(L.P0, L.P1, 0.5), L.top[4], 0.4) });
  }
  // his fingers over the sheaf's foot
  R.over(['hand_n']);
  // the flame along the tops
  const tops = [].concat(...leaves.map(L => L.top)); const tx = tops.map(q => q[0]), ty = tops.map(q => q[1]), tc = [(Math.min(...tx) + Math.max(...tx)) / 2, Math.min(...ty) + 18];
  X.fire(C, [tc[0], tc[1] + 18], 96, 110, { n: 5, smoke: 0, drift: 0.25, bare: true });
  C.glow(tc[0], tc[1] - 20, 120, '#ffc060', 0.6);
  // the inks lifting off as smoke, each its own colour, drifting right and sinking over the foes' hoods
  const KS = ['water', 'toxin', 'void', 'fire', 'frost'];
  const ends = [[0, 0.25], [0, 0.75], [1, 0.3], [1, 0.8], [2, 0.5]];
  KS.forEach((k, i) => {
    const F = foes[ends[i][0]], fb = F.fit ? null : null, hood = [[760, 900, 1040][ends[i][0]] - 50 + ends[i][1] * 100, 175 + (i % 3) * 22];
    const s0 = [tc[0] - 30 + i * 14, tc[1] - 30 - (i % 2) * 10], mid = [(s0[0] + hood[0]) / 2 - 20, s0[1] - 30 + (i - 2) * 22];
    const pts = X.even([s0, [s0[0] + 16 + i * 4, s0[1] - 46 - i * 5], mid, [hood[0] - 40, hood[1] - 30 + (i - 2) * 6], hood], 18);
    S.smoke(C, pts, 16 + (i % 3) * 3, { col: EL.INKC[k].body, shade: EL.INKC[k].dark, op: 0.7 });
    EL.glow(C, hood, 46, k, 0.45);
  });
  console.error('  burn notes: pinch', pin.map(Math.round), 'target', target, JSON.stringify(pose));
  C._R = R; return C.svg();
};
