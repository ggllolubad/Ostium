'use strict';
// The Measured Thread (hybrid, legendary): the fatebinder draws a red thread from a spindle and measures it against
// each companion in turn, an arm's length at a time. The thread is held against people, and it sags a little between
// her hands.
const hy = require('../hy');
const S = require('../scene2');
const { capsule, f } = require('../kit');
module.exports = () => {
  const C = hy.card('or_measured_thread', { land: [560, 260] });
  // the companions facing her (drawn turned about their own feet), the nearest with his arm held out along the thread
  const turn = (R, x) => ({ draw: () => C.g(`translate(${2 * x},0) scale(-1,1)`, () => R.draw()), J: j => { const p = R.J(j); return [2 * x - p[0], p[1]]; } });
  const D = turn(hy.heroProbe(C, 'duelist', { torso: 0, head: 0, upperarm_n: 20, forearm_n: 0, thigh_n: -6, shin_n: 4, thigh_f: 8 }, { at: [960, 440], scale: 0.7, hide: ['dagger', 'rapier'] }), 960);
  const B = turn(hy.heroProbe(C, 'bulwark', { torso: 0, head: 10, upperarm_n: -62, forearm_n: 96, thigh_n: -6, shin_n: 4, thigh_f: 8 }, { at: [720, 420], scale: 0.76, hide: ['mace', 'door'] }), 760);
  D.draw();
  const sh = B.J('upperarm_n'), wr = B.J('hand_n');
  // the fatebinder: spindle in one hand at the companion's shoulder, the thread's run in the other at his fingertips
  const RIG = 'oracle_fatebinder', O = { at: [280, 420], scale: 0.82, hide: ['quill', 'hourglass', 'robe_front'] };
  let pose = { torso: 4, head: 10, thigh_n: -10, shin_n: 6, thigh_f: 12, shin_f: 2 };
  const pB = [wr[0] - 20, wr[1] + 10], pA = [390, 380];
  pose = S.ik(C, RIG, pose, O, 'n', pB);
  pose = S.ik(C, RIG, pose, O, 'f', pA);
  const R = hy.heroProbe(C, RIG, pose, O);
  B.draw(); R.draw();
  const hA = R.J('hand_f'), hB = R.J('hand_n');
  // the spindle: a turned shaft through a whorl, wound fat with red thread
  const sp0 = [hA[0] - 4, hA[1] - 70], sp1 = [hA[0] + 4, hA[1] + 60];
  C.raw('<g filter="url(#fig)">');
  C.cel(capsule(sp0, sp1, 4, 4), '#8a6a44', { w: 3, rough: false });
  C.cel(`M${f(sp0[0] - 16)},${f(sp0[1] + 40)}C${f(sp0[0] - 22)},${f(sp0[1] + 70)} ${f(sp0[0] + 26)},${f(sp0[1] + 70)} ${f(sp0[0] + 18)},${f(sp0[1] + 40)}C${f(sp0[0] + 12)},${f(sp0[1] + 20)} ${f(sp0[0] - 10)},${f(sp0[1] + 20)} ${f(sp0[0] - 16)},${f(sp0[1] + 40)}Z`, '#a81c14', { w: 3.5, rough: false });
  C.raw(`<ellipse cx="${f(sp1[0])}" cy="${f(sp1[1] - 10)}" rx="20" ry="7" fill="#6a4a2c" stroke="#16100a" stroke-width="3"/>`);
  C.raw('</g>');
  // the thread: from the spindle up to her pinch at his fingertips, sagging between, then laid along his arm to the
  // shoulder, where a knot marks the length taken
  const a = [sp0[0] + 10, sp0[1] + 42], b = hB, mid = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 26];
  const th = (d, w1, w2) => C.raw(`<path d="${d}" stroke="#16100a" stroke-width="${w1}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#d02a1c" stroke-width="${w2}" fill="none" stroke-linecap="round"/>`);
  th(`M${f(a[0])},${f(a[1])}Q${f(mid[0])},${f(mid[1])} ${f(b[0])},${f(b[1])}`, 6, 3);
  th(`M${f(b[0])},${f(b[1])}L${f(wr[0])},${f(wr[1] + 6)}Q${f((wr[0] + sh[0]) / 2)},${f((wr[1] + sh[1]) / 2 + 16)} ${f(sh[0])},${f(sh[1] + 10)}`, 6, 3);
  C.raw(`<circle cx="${f(sh[0])}" cy="${f(sh[1] + 10)}" r="6" fill="#d02a1c" stroke="#16100a" stroke-width="2"/>`);
  return C.svg();
};
