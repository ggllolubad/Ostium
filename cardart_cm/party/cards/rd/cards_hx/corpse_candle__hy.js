'use strict';
// Corpse Candle (seen close). Chain: the Hexweaver holds the corpse candle up by its dish, close under the foe's hood ->
// it burns with the corpse-light, the sickly green flame that shows who will die: the light falls green on the foe's
// face and it rears back from it -> the flame's green smoke runs into its hood, and its wax drips green off the dish
// (Apply Doom and Toxin).
// Anchor: the foe's face (hy.foe 'recoil': F.head). The candle (trace/hx__corpse_candle.json: rimL, flameBase, dishBot)
// is placed so its traced wick stands a hand below and in front of the foe's face; her far fist is solved onto the
// dish's traced left rim; the library flame is cut away above the candle's top (clip) and the corpse-light drawn from
// the traced wick; the smoke runs from the flame's tip into the hood, and the light on the foe is clipped to its outline.
// Layers: foe -> green light on it (clipped) -> candle -> hero (far fist over the rim) -> flame and glow -> smoke ->
// wax drips under the dish.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, smooth } = K;
const WAX = { fill: '#8aa848', edge: '#1e2a0c', lite: '#e2f0a8', glint: '#f6ffd8' };
// a candle flame at its wick b, height H, leaning by lean (fraction of H): a soft outer flame, a bright core, a dark
// blue-green root at the wick, and a glow round it
function flame(C, b, H, { lean = 0.08, outer = '#6fc23a', edge = '#2c5a14', core = '#eaffc4', root = '#1e6a5a' } = {}) {
  const w = H * 0.34, tip = [b[0] + lean * H, b[1] - H];
  const shape = k => `M${f(b[0])},${f(b[1] + 2 * k)}C${f(b[0] - w * k)},${f(b[1] - H * 0.05)} ${f(b[0] - w * 0.9 * k)},${f(b[1] - H * 0.5 * k)} ${f(tip[0] - (tip[0] - b[0]) * (1 - k))},${f(b[1] - H * k)}C${f(b[0] + w * 0.8 * k)},${f(b[1] - H * 0.5 * k)} ${f(b[0] + w * k)},${f(b[1] - H * 0.05)} ${f(b[0])},${f(b[1] + 2 * k)}Z`;
  C.glow(b[0], b[1] - H * 0.45, H * 1.6, outer, 0.75);
  C.raw(`<path d="${shape(1)}" fill="${outer}" stroke="${edge}" stroke-width="1.6"/><path d="${shape(0.62)}" fill="${core}"/><path d="M${f(b[0] - w * 0.34)},${f(b[1] - 1)}Q${f(b[0])},${f(b[1] - H * 0.22)} ${f(b[0] + w * 0.34)},${f(b[1] - 1)}Z" fill="${root}" opacity="0.85"/>`);
  return tip; }
module.exports = () => {
  const C = hy.card('corpse_candle', { land: [720, 200] }); P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [800, 616], h: 520 });
  const id = 'corpse_candle', T = X.feats(id), cs = 0.15, pt = T.points, wick0 = [pt.flameBase[0], 166];
  const W = [F.head[0] - 64, F.head[1] + 96];   // the wick: a hand below and in front of its face
  const cd = X.pinPlan(id, wick0, W, -4, cs), rimL = cd.at(pt.rimL);
  // the corpse-light falling on the foe: a green wash over the front of its hood, strongest nearest the flame
  const cfo = 'fo' + C.id_(); C.def(`<clipPath id="${cfo}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath><radialGradient id="${cfo}g" cx="${f(W[0])}" cy="${f(W[1] - 24)}" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9ae05a" stop-opacity="0.75"/><stop offset="0.5" stop-color="#5aa030" stop-opacity="0.3"/><stop offset="1" stop-color="#2a5010" stop-opacity="0"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${cfo})"><rect x="0" y="0" width="1120" height="612" fill="url(#${cfo}g)"/></g>`);
  // its eyes, lit green
  for (const [dx, dy] of [[-0.033, -0.003], [0.013, -0.007]]) C.raw(`<circle cx="${f(F.head[0] + dx * 600 * F.s * 0.98)}" cy="${f(F.head[1] + dy * 600 * F.s)}" r="${f(7 * F.s * 1.0)}" fill="#e8ffc0" opacity="0.55"/>`);
  // the candle, its library flame cut away above the candle's top
  const ck = 'ck' + C.id_(); C.def(`<clipPath id="${ck}"><rect x="-50" y="152" width="900" height="1000"/></clipPath>`);
  X.pin(C, id, wick0, W, -4, cs, { clipIn: ck });
  // her far arm up and forward, the fist on the dish's left rim
  const sc = 1.42, o = { at: [468, 610], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 8, head: -8, upperarm_n: 18, forearm_n: 64 };
  const far = X.reach(base, o, 'f', [rimL[0] + 2, rimL[1] + 6], { sh: [-60, 120], el: [-120, 60] }), pose = far.pose;
  X.draw(C, pose, o);
  // the corpse-light at the wick; its smoke drawn on into the hood
  const tip = flame(C, W, 44, { lean: 0.12 });
  S.smoke(C, [[tip[0] + 2, tip[1] - 6], [tip[0] + 22, tip[1] - 30], [F.head[0] - 10, F.head[1] + 4], [F.head[0] + 24, F.head[1] - 14]], 13, { col: '#9ab878', shade: '#3a4a2a', op: 0.5 });
  // green wax gathered at the dish's lip and dripping off it
  const lip = cd.at([pt.rimR[0] - 30, pt.rimR[1] + 40]);
  X.bloodRun(C, [lip, [lip[0] + 1, lip[1] + 10], [lip[0] - 1, lip[1] + 20]], 6, 4.4, Object.assign({ bead: true }, WAX));
  { const p = [lip[0], lip[1] + 54], r = 4.2; C.raw(`<path d="M${f(p[0])},${f(p[1] - r * 2.4)}C${f(p[0] + r * 0.4)},${f(p[1] - r)} ${f(p[0] + r)},${f(p[1] - r * 0.3)} ${f(p[0] + r)},${f(p[1] + r * 0.2)}A${f(r)},${f(r)} 0 1,1 ${f(p[0] - r)},${f(p[1] + r * 0.2)}C${f(p[0] - r)},${f(p[1] - r * 0.3)} ${f(p[0] - r * 0.4)},${f(p[1] - r)} ${f(p[0])},${f(p[1] - r * 2.4)}Z" fill="${WAX.fill}" stroke="${WAX.edge}" stroke-width="1.4"/><circle cx="${f(p[0] - r * 0.35)}" cy="${f(p[1])}" r="${f(r * 0.32)}" fill="${WAX.glint}"/>`); }
  if (process.env.HXDBG) console.warn('  HY corpse_candle: ' + ['far', far.a, far.b, far.d.toFixed(1), 'rimL', rimL.map(Math.round), 'W', W.map(Math.round), 'head', F.head.map(Math.round)].join(' '));
  return C.svg();
};
