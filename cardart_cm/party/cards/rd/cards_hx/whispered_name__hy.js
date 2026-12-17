'use strict';
// Whispered Name (seen close). Chain: the roll of names lies open on the stone, and her iron pin stands in it, driven
// through the one name the scribe ticked in red -> the Hexweaver, eyes on that name, holds her poppet up to her lips
// -> and whispers the name into its straw head: her breath runs from her mouth into the poppet (Hex on the one named;
// stress shed).
// Anchor: the scroll's own red tick (trace/hx__whispered_name.json: point 'tick'). The scroll lies flat on the slab (drawn
// squashed, a flat thing seen from above); the pin (the rig's own, drawn alone) is placed so its point stands ON the
// tick. The poppet is the rig's own, in her near fist, raised to her mouth; the whisper runs from her lips (a point
// of the rig's head) to the poppet's head (a point of the rig's poppet).
// Layers: slab -> scroll -> the pin's shadow -> pin -> hero -> the whisper.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('whispered_name', { land: [640, 300] }); P.inkDefs(C);
  const sc = 1.5, o = { at: [262, 566], scale: sc, rot: 0, hide: ['pin', 'upperarm_f', 'forearm_f', 'hand_f'] }, U = (x, y) => [o.at[0] + x * sc, o.at[1] + y * sc];
  // the scroll on the slab: its ticked name is the anchor
  const id = 'whispered_name', T = X.feats(id), tick0 = T.points.tick, Tk = [622, 420];
  const scr = X.pinPlan(id, tick0, Tk, -27, 0.262, { flat: 0.56 }), ctr = scr.at([680, 560]);
  S.slab(C, ctr[0] - 300, ctr[0] + 290, ctr[1] - 86, ctr[1] + 92, { inset: 46, col: '#857a66' });
  P.ground(C, ctr[0], 180, ctr[1] + 34, 0.35);
  scr.put(C);
  // the pin, standing in the ticked name: the rig's own pin, placed by its point; its shadow lies along the sheet
  const { rigFig } = require('../rig'), pinPose = { pin: -34 }, pp0 = X.probe(pinPose, { at: [0, 0], scale: sc }), tp = pp0.tip('pin'), hd = pp0.J('pin');
  const top = [Tk[0] + hd[0] - tp[0], Tk[1] + hd[1] - tp[1]];
  C.raw(`<path d="M${f(Tk[0])},${f(Tk[1])}L${f(Tk[0] + 92)},${f(Tk[1] + 22)}" stroke="#2a1c10" stroke-width="5" stroke-linecap="round" opacity="0.4"/><ellipse cx="${f(Tk[0] + 1)}" cy="${f(Tk[1] + 1)}" rx="6" ry="3" fill="#1a0f08" opacity="0.8"/>`);
  X.lit(C, () => rigFig(C, X.CLS, pinPose, { at: [Tk[0] - tp[0], Tk[1] - tp[1]], scale: sc, only: ['pin'] }));
  // near fist: the poppet up at her mouth
  const base = { torso: 2, head: -9 };
  const near = X.reach(base, o, 'n', U(170, -112), { sh: [-70, 20], el: [-70, 40] });
  const pose = Object.assign({}, near.pose, { poppet: -12 });
  const R = X.draw(C, pose, o);
  // the whisper: her breath from her lips into the poppet's head, two thin dry strokes that curl as they go
  const lips = R.P('head', [381, 389]), ear = R.P('poppet', [408, 414]), d = X.norm([ear[0] - lips[0], ear[1] - lips[1]]), n = [-d[1], d[0]], L = Math.hypot(ear[0] - lips[0], ear[1] - lips[1]);
  const wisp = (k, w, col, op) => { const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, a = Math.sin(t * Math.PI * 1.6 + k) * L * 0.13 * (1 - t * 0.5) + k * 5 * (1 - t); pts.push([lips[0] + d[0] * L * (0.06 + 0.9 * t) + n[0] * a, lips[1] + d[1] * L * (0.06 + 0.9 * t) + n[1] * a]); } C.raw(CK.drybrush(C.r, pts, w, col, { dry: 0.6, op, body: false, bristles: 3 })); };
  wisp(-1, 6, '#f4ecfa', 0.9); wisp(1, 4.5, '#dccdec', 0.75); wisp(0.2, 3, '#f4ecfa', 0.6);
  if (process.env.HXDBG) console.warn('  HY whispered_name: ' + ['near', near.a, near.b, near.d.toFixed(1), 'Fn', near.c.map(Math.round), 'lips', lips.map(Math.round), 'ear', ear.map(Math.round), 'pin top', top.map(Math.round)].join(' '));
  return C.svg();
};
