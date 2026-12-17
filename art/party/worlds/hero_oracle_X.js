// Oracle path CONCEPTS (Cole, Dec 16 2026): the three paths read as one hooded robe with a different thing in the hand.
// Cole's picks (Dec 16): keeper, crow, notary, pushed further so each role runs through the whole figure: the keeper
// in leather and iron (bib apron, tower keys, the clock's great wheel and weight on her back), the crow-wife in black
// feathers and bone (a mantle to the elbows, the crow out of its open cage and perched on her crook), the notary in
// parchment and red (square cap, written tabard, chained ledger with pendant seals, the roll of fates to the floor,
// penner and ink horn). The other three concepts are kept for reference.
// Two role ideas per path, side by side, so he can pick; the picks get folded back into hero_paths_B.js oracle() and
// polished through review. Same woman in all: face, blindfold with its one painted eye, bare feet, the hourglass on its
// wrist chain, violet-black cloth with star charts in the lining. Only the base keeps the hood.
//   keeper   Chronomancer as the keeper of a town clock: linen coif under a flat felt cap, gown cut to mid-calf with a
//            leather work apron, near sleeve rolled; a coil of clock-weight rope over the shoulder, an iron driving
//            weight on the back; square iron dial plate (one hour hand, as on turret clocks of the period)
//   pilgrim  Chronomancer as an hour-pilgrim: wide felt pilgrim hat, shoulder cape to the elbows, full robe; a pedlar's
//            frame on the back racked with hourglasses; the broken pendulum as her walking staff
//   crow     Augur as a crow-wife: hood down, long loose grey hair with bones and feathers braided in, a mantle of rook
//            feathers over the shoulders, robe kilted up over a darker kirtle; a wicker cage on her back with a crow in
//            it; a crook-headed augur's staff
//   fowler   Augur as a bird-taker: hair bound up in a crest knot stuck with feathers, a knee-length tunic, bare legs in
//            shin wraps; a rolled fowling net and a long lime rod on the back, a brace of dead birds at the belt;
//            casting knucklebones from the open hand
//   notary   Fatebinder as the notary of fate: tall felt cap, a long pale linen tabard over the robe written over in red
//            rubric, a great ledger chained to the belt; quill held up, ink horn at the belt
//   spinner  Fatebinder as a fate-spinner: linen kerchief over the head, robe with a linen apron; a distaff stuck in the
//            belt at the back rising above her head, the red thread drawn over to her raised hand and the spindle
//            turning below it; quill tucked into the kerchief, script on her arms
'use strict';
const K = require('../kit');
const { E, B, G, INK, base, ring, rubric, chain, ragLimb, bareLeg } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const { split, side } = require('../dirAC');
const { script, BRASS, BRASS_D, BRASS_L, VERD, IRON, IRON_D } = require('./hero_paths_B');
// an iron chain from a to b: touching oval links, alternately seen flat and edge-on
function chainLinks(f, a, b, w = 4, col = IRON) {
  const L = E.len(sub(b, a)), n = Math.max(2, Math.round(L / (w * 1.5))), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, (i + 0.5) / n);
    if (i % 2) f.line([add(p, rot([-w * 0.95, 0], ang)), add(p, rot([w * 0.95, 0], ang))], w * 0.55, INK, { straight: true });
    else { const e = ell(p, w * 1.0, w * 0.62, ang, 10); f.line(e.concat([e[0]]), 2.2, INK); f.line(e.concat([e[0]]), 1.1, col); }
  }
}
function oracle(path, seed) {
  const f = new Fig(base(seed));
  const S = seed, T = n => n + S;
  const c = path;
  const KP = c === 'keeper', PG = c === 'pilgrim', CR = c === 'crow', FW = c === 'fowler', NT = c === 'notary', SP = c === 'spinner';
  const CH = KP || PG, AU = CR || FW, FB = NT || SP, STAFF = CH || CR;
  const HEM = KP ? 688 : FW ? 632 : CR ? 708 : null;   // where the outer garment ends (null: down to the feet)
  const H = 94;
  const robe = '#2f2538', robeD = '#211a29', under = '#3e3a3a', lining = '#d2c3a0', skin = '#d4c0ae', skinS = '#7a6672';
  const RB = (o = {}) => Object.assign({ fill: robe, tex: T('weave'), texOp: 0.5, shadow: '#120e18' }, o);
  const SKN = (o = {}) => Object.assign({ fill: skin, shadow: skinS, tex: T('mottle'), texOp: 0.4 }, o);
  const SN = [262, 352];
  // near arm: base lifts the hourglass by its chain; chronomancer grips the pendulum staff out in front, fatebinder holds
  // the quill up at the breast. Both wear the hourglass on its chain round the wrist (bible), so it hangs from the wrist.
  const EN = STAFF ? [326, 414] : NT ? [302, 414] : FW ? [318, 420] : SP ? [338, 322] : [316, 394];
  const WN = STAFF ? [432, 380] : NT ? [398, 382] : FW ? [404, 454] : SP ? [404, 238] : [394, 300];
  const SF = [352, 346], EF = [388, 420], WF = [428, 482];
  const HC = [328, 262], hA = 0.36;
  const BC = [296, 476];
  const AF = [350, 752], AN = [234, 754];
  const wrist = CH || FB || AU;
  const WE = SP ? EF : EN, WW = SP ? WF : WN;
  const ch0 = wrist ? lp(WE, WW, SP ? 0.62 : 0.72, SP ? -8 : 10) : add(WN, [6, 12]);
  const hg = wrist ? add(ch0, [-2, 46]) : [408, 362];

  f.joint('pelvis', [296, 490]).joint('torso', BC, 'pelvis').joint('head', [300, 330], 'torso').joint('cape', [300, 322], 'torso').joint('skirt', BC, 'pelvis');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('robe_front', WF, 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('hourglass', ch0, SP ? 'forearm_f' : wrist ? 'forearm_n' : 'hand_n');
  f.joint('thigh_f', [330, 490], 'pelvis').joint('shin_f', [340, 622], 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', [262, 490], 'pelvis').joint('shin_n', [248, 622], 'thigh_n').joint('foot_n', AN, 'shin_n');
  if (STAFF) f.joint('staff', WN, 'hand_n');
  if (NT) f.joint('quill', WN, 'hand_n');
  if (SP) f.joint('spindle', WN, 'hand_n');
  f.joint('back', [252, 400], 'torso');

  // ---- hood shell behind the head
  const hF = frame(HC, hA, H);
  const hairC = '#7a7064', hairL = '#b4a898', hairD = '#2e2822';
  const strapL = (pts, w, col = '#4a3020') => { f.line(pts, w + 2.4, INK); f.line(pts, w, col); f.line(pts, 1, mix(col, '#fff', 0.3), { op: 0.5, dash: '3 3' }); };
  const band = (pts, w = 9, col = '#3e2a1c', rivets = []) => { f.part(chain(pts, pts.map(() => w), { steps: 4 }), { fill: col, tex: T('mottle'), texOp: 0.4, shadow: '#140c06', inkW: 1.3, inkHeavy: 1.8, cast: false, hatch: false, k: 0.6 }); f.line(pts.map(q => add(q, [-1, -1.5])), 0.9, mix(col, '#fff', 0.25), { op: 0.5 }); for (const q of rivets) f.rivet(q, 2, '#8a8a86'); };
  function backKit() {
    f.bone('back');
    if (KP) {
      // the clock's great wheel, broken out of the going train and lashed on her back: an iron rim with cut teeth (a
      // stretch of rim snapped away), four spokes (one broken), a square arbor hole in the hub
      const gw = [222, 330], RX = 50, RY = 47, arc = (r0, a0, a1, n = 24) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(add(gw, [Math.cos(a) * RX * r0, Math.sin(a) * RY * r0])); } return p; };
      const A0 = -0.35, A1 = 4.9;   // the rim runs from A0 round to A1; the gap faces up and forward, toward her head
      for (let i = 0; i < 4; i++) { const a = 0.6 + i * Math.PI / 2; if (i === 3) { f.line([gw, add(gw, [Math.cos(a) * RX * 0.45, Math.sin(a) * RY * 0.45])], 7.6, INK); f.line([gw, add(gw, [Math.cos(a) * RX * 0.45, Math.sin(a) * RY * 0.45])], 5, '#4e5052'); continue; } f.line([gw, add(gw, [Math.cos(a) * RX * 0.86, Math.sin(a) * RY * 0.86])], 8, INK); f.line([gw, add(gw, [Math.cos(a) * RX * 0.86, Math.sin(a) * RY * 0.86])], 5.2, '#4e5052'); }
      for (let i = 0; i < 44; i++) { const a = A0 + (A1 - A0) * (i + 0.5) / 44; const p0 = add(gw, [Math.cos(a) * RX * 0.96, Math.sin(a) * RY * 0.96]), p1 = add(gw, [Math.cos(a) * RX * 1.1, Math.sin(a) * RY * 1.1]); f.line([p0, p1], 4.4, INK, { straight: true }); f.line([p0, p1], 2.6, '#5e6062', { straight: true }); } // teeth
      const rim = arc(0.93, A0, A1, 40);
      f.line(rim, 13, INK); f.line(rim, 10, '#4a4c4e'); f.line(arc(0.86, A0 + 0.1, A1 - 0.1, 40), 1.4, '#86888a', { op: 0.6 }); f.line(arc(1.0, 1.2, 3.6, 20), 2, '#2a2c2e', { op: 0.7 });
      for (const a of [A0, A1]) { const q = add(gw, [Math.cos(a) * RX * 0.93, Math.sin(a) * RY * 0.93]); f.part([add(q, [-7, -4]), add(q, [-2, -8]), add(q, [1, -3]), add(q, [6, -7]), add(q, [8, 2]), add(q, [3, 0]), add(q, [1, 7]), add(q, [-5, 4])], { fill: '#6a6c6e', inkW: 1.1, cast: false, sharp: true }); } // snapped ends: raw, jagged fractures
      f.part(ell(gw, 13, 12, 0, 12), { fill: '#56585a', inkW: 1.3, shade: 0.4, cast: false });
      f.part([add(gw, [-4.5, -4.5]), add(gw, [4.5, -4.5]), add(gw, [4.5, 4.5]), add(gw, [-4.5, 4.5])], { fill: '#2a2a2c', inkW: 0.8, sharp: true, cast: false, hatch: false }); // square arbor hole
      for (const a of [2.5, 3.5]) { const q = add(gw, [Math.cos(a) * RX * 0.93, Math.sin(a) * RY * 0.93]), d = [Math.cos(a), Math.sin(a)], t = [-d[1], d[0]]; for (let k = -2; k <= 2; k++) { const c = add(q, mul(t, k * 3.4)); f.line([add(c, mul(d, -9)), add(add(c, mul(d, 9)), mul(t, 2))], 3.6, INK); f.line([add(c, mul(d, -9)), add(add(c, mul(d, 9)), mul(t, 2))], 2, '#a08a5a'); } } // cord wraps binding the wheel to the pack straps
      // the clock barrel: an oak drum the driving rope winds on, stood upright on her back under the wheel, the rope wound
      // round it in turns and its end running down to the weight
      const bc = [186, 404];
      f.part([add(bc, [-24, -30]), add(bc, [24, -32]), add(bc, [24, 32]), add(bc, [-24, 34])], { fill: '#5e4430', tex: T('wood'), texOp: 0.6, shade: 0.4, inkW: 1.4 });
      for (const x of [-18, -6, 6, 18]) f.line([add(bc, [x, -30]), add(bc, [x * 1.04, 32])], 2.4, '#2a1a0e', { op: 0.9 }); // dark oak staves showing between the rope turns
      for (let k = 0; k < 9; k++) { if (k === 4) continue; const y = -24 + k * 6; f.line([add(bc, [-22, y + 1]), add(bc, [0, y + 3]), add(bc, [22, y])], 5, INK); f.line([add(bc, [-22, y + 1]), add(bc, [0, y + 3]), add(bc, [22, y])], 3.4, '#8a7650'); f.line([add(bc, [-14, y + 2]), add(bc, [-10, y])], 0.9, '#4a3a22', { op: 0.7 }); }
      f.part([add(bc, [-24, -2]), add(bc, [24, -4]), add(bc, [24, 4]), add(bc, [-24, 6])], { fill: '#3e4042', inkW: 1.1, cast: false, sharp: true }); // an iron hoop round the drum's waist
      for (const y of [-34, 34]) f.part(ell(add(bc, [0, y]), 30, 6, -0.02, 16), { fill: '#4a3424', tex: T('wood'), inkW: 1.3, shade: 0.3, cast: false }); // flanges
      for (const [a, b] of [[[176, 326], [172, 372]], [[206, 350], [204, 372]]]) { f.line([a, b], 3.6, INK); f.line([a, b], 2, '#a08a5a'); } // the wheel lashed down onto the barrel's top hoop
      const w0 = [184, 512];
      f.line([add(bc, [-2, 36]), add(w0, [-1, -44])], 5.4, INK); f.line([add(bc, [-2, 36]), add(w0, [-1, -44])], 3.6, '#8a7650'); f.line([add(bc, [-2, 36]), add(w0, [-1, -44])], 1, '#4a3a22', { dash: '2 3' }); // the rope's end off the barrel's foot
      f.line([add(w0, [-1, -44]), add(w0, [5, -40]), add(w0, [4, -34]), add(w0, [0, -32])], 3.4, INK); f.line([add(w0, [-1, -44]), add(w0, [5, -40]), add(w0, [4, -34]), add(w0, [0, -32])], 2, '#5e6062'); // iron hook
      // the iron driving weight, slung against the small of her back from the end of the clock rope
      // the driving weight: a tall cast-iron cylinder, black and heavy, on the rope's end
      f.part([add(w0, [-8, -28]), add(w0, [8, -28]), add(w0, [14, -20]), add(w0, [16, -2]), add(w0, [20, 26]), add(w0, [28, 50]), add(w0, [31, 60]), add(w0, [16, 64]), add(w0, [0, 65]), add(w0, [-16, 64]), add(w0, [-31, 60]), add(w0, [-28, 50]), add(w0, [-20, 26]), add(w0, [-16, -2]), add(w0, [-14, -20])], { fill: '#242628', tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.7 }); // cast like a bell: domed shoulder, flared foot
      for (const [y, r] of [[6, 16], [50, 28]]) f.line([add(w0, [-r, y]), add(w0, [0, y + 4]), add(w0, [r, y])], 1.8, '#1a1c1e', { op: 0.8 }); // cast rings
      f.line([add(w0, [-12, -16]), add(w0, [-18, 54])], 1.2, '#5a5c5e', { op: 0.5 });
      f.line([add(w0, [-5, -26]), add(w0, [-5, -33]), add(w0, [0, -36]), add(w0, [5, -33]), add(w0, [5, -26])], 3.6, INK); f.line([add(w0, [-5, -26]), add(w0, [-5, -33]), add(w0, [0, -36]), add(w0, [5, -33]), add(w0, [5, -26])], 2.2, '#4e5052'); // lifting eye
      band([[176, 372], [190, 336], [214, 312], [236, 302]], 9, '#3e2a1c', [[176, 372]]); band([[200, 438], [218, 452]], 9, '#3e2a1c', [[200, 438]]); // pack straps riveted to the barrel's hoops, passing clear of the wheel's hub
    }
    if (PG) {
      // a pedlar's frame on the back: two ash uprights, crossbars, hourglasses lashed between them
      const posts = [[[196, 470], [184, 150]], [[262, 360], [258, 142]]];
      for (const [a, b] of posts) { f.part(limb(a, b, 10, 9, { steps: 8, capK: 0.5 }), { fill: '#6e5236', tex: T('wood'), texOp: 0.6, inkW: 1.3 }); }
      for (const y of [168, 244, 320]) { f.part(limb([176, y + 6], [268, y - 4], 9, 9, { steps: 4, capK: 0.6 }), { fill: '#5e4630', tex: T('wood'), texOp: 0.6, inkW: 1.2 }); f.line([[186, y - 4], [194, y + 12]], 2, '#b8a888'); f.line([[250, y - 10], [258, y + 6]], 2, '#b8a888'); }
      const glass = (q, s) => {
        f.part([add(q, [-12 * s, -24 * s]), add(q, [12 * s, -24 * s]), add(q, [12 * s, -19 * s]), add(q, [-12 * s, -19 * s])], { fill: '#4a3020', sharp: true, inkW: 1.1, cast: false });
        f.part([add(q, [-12 * s, 19 * s]), add(q, [12 * s, 19 * s]), add(q, [12 * s, 24 * s]), add(q, [-12 * s, 24 * s])], { fill: '#4a3020', sharp: true, inkW: 1.1, cast: false });
        f.part([add(q, [-9 * s, -19 * s]), add(q, [9 * s, -19 * s]), add(q, [1.5 * s, 0]), add(q, [9 * s, 19 * s]), add(q, [-9 * s, 19 * s]), add(q, [-1.5 * s, 0])], { fill: '#b8c4c8', shade: 0.25, inkW: 1.1, sharp: true, hatch: false, cast: false });
        f.flat([add(q, [-8 * s, 18 * s]), add(q, [8 * s, 18 * s]), add(q, [0, 7 * s])], '#cdbb92');
        for (const x of [-10, 10]) f.line([add(q, [x * s, -19 * s]), add(q, [x * s, 19 * s])], 2, '#4a3020', { straight: true });
      };
      glass([206, 208], 1.25); glass([236, 202], 1.1); glass([204, 284], 1.2); glass([234, 280], 1.15); glass([202, 360], 1.1);
      f.part([[172, 388], [262, 394], [260, 412], [170, 406]], { fill: '#5a4430', tex: T('wood'), inkW: 1.2, cast: false }); // bottom board
    }
    if (CR) {
      // a wicker cage on the back with a crow in it: domed willow ribs, woven bands, a door pinned shut
      const cg = [196, 384];
      f.part(limb(add(cg, [-50, 62]), add(cg, [48, 62]), 6, 6, { steps: 4 }), { fill: '#6a5232', inkW: 1, cast: false }); // perch
      // ribs over the crow
      for (let i = 0; i < 8; i++) { const x = -46 + i * 13.5 + (f.r() - 0.5) * 4; const pts = [add(cg, [x, 72]), add(cg, [x * 1.04, 0]), add(cg, [x * 0.7, -40 - (1 - Math.abs(x) / 50) * 6]), add(cg, [-2, -50])]; f.line(pts, 5.6 + f.r() * 1.6, INK); f.line(pts, 3.6 + f.r() * 1.2, '#7a6440'); f.line(pts.map(q => add(q, [-1, 0])), 0.9, '#a08a5a', { op: 0.5 }); } // withy uprights, uneven
      for (const y of [64, 30, -6, -36]) { const r = y < 0 ? 48 + y * 0.3 : 50; f.part([add(cg, [-r, y - 5]), add(cg, [r, y - 5]), add(cg, [r, y + 5]), add(cg, [-r, y + 5])], { fill: '#7e6644', tex: T('hatch'), texOp: 0.8, inkW: 1.2, cast: false, k: 0.5 }); for (let x = -r + 4; x < r; x += 7) f.line([add(cg, [x, y - 4]), add(cg, [x + 4, y + 4])], 1, '#3a2c18', { op: 0.6 }); } // woven bands
      f.part([add(cg, [-50, 70]), add(cg, [50, 70]), add(cg, [48, 80]), add(cg, [-48, 80])], { fill: '#7a5e3a', tex: T('hatch'), inkW: 1.2, cast: false }); // base hoop
      // the little door hangs open on its withy hinge: the bird is out
      // the door swung open on its withy hinges, back toward her spine, sagging a little: same thick withy as the cage
      const dh = add(cg, [-48, -18]);
      const dp = [[0, 0], [-22, 6], [-24, 50], [0, 42]];
      for (const [a, b] of [[dp[0], dp[1]], [dp[1], dp[2]], [dp[2], dp[3]], [[-8, 2], [-9, 45]], [[-16, 4], [-17, 47]], [[0, 0], [0, 42]]]) { f.line([add(dh, a), add(dh, b)], 6, INK); f.line([add(dh, a), add(dh, b)], 3.8, '#7a6440'); f.line([add(dh, a), add(dh, b)].map(q => add(q, [-1, -1])), 0.9, '#a08a5a', { op: 0.5 }); }
      for (const y of [6, 36]) for (let k = 0; k < 3; k++) { const a = add(dh, [-3, y - 4 + k * 3]), b = add(dh, [5, y - 2 + k * 3]); f.line([a, b], 3, INK); f.line([a, b], 1.6, '#a08a5a'); } // twisted withy hinge wraps
      strapL([add(cg, [30, -54]), [236, 334], [262, 322]], 4); strapL([add(cg, [46, 50]), [216, 470]], 4);
    }
    if (FW) {
      // a long lime rod over the back, the rolled fowling net strapped across it
      const r0 = [150, 610], r1 = [300, 96];
      f.part(limb(r0, r1, 7, 4, { steps: 12, capK: 0.5 }), { fill: '#7a6040', tex: T('wood'), texOp: 0.5, inkW: 1.2 });
      f.line([lp(r0, r1, 0.95, 0), lp(r0, r1, 1.0, 0)], 3, '#3a3018'); // birdlime on the tip
      for (const t of [0.9, 0.94, 0.97]) f.line([lp(r0, r1, t, -2), lp(r0, r1, t, 6)], 1, '#5a5030', { op: 0.6 });
      // the fowling net gathered up and hung on the back from a cord: a loose sagging bundle of mesh, cork floats, the
      // drawline coiled through it
      const nb = [[232, 318], [212, 330], [190, 362], [168, 410], [158, 462], [166, 510], [184, 540], [214, 548], [232, 520], [236, 470], [240, 400]];
      f.part(nb, { fill: '#5a4c36', shade: 0.4, inkW: 1.4, hatch: false });
      const id = f.id('net'); f.defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(40)"><path d="M0,0 h9 M0,0 v9" stroke="#c0ad84" stroke-width="1.1" opacity="0.75"/></pattern>`);
      f.flat(nb, `url(#${id})`);
      for (const q of [[[214, 340], [190, 420], [184, 520]], [[228, 360], [214, 450], [210, 536]], [[200, 350], [172, 440], [176, 500]]]) f.stroke(q, 3, '#1e160c', { op: 0.8 });
      for (const q of [[176, 430], [196, 480], [182, 520], [220, 500]]) f.part(ell(q, 6, 4, 0.5, 8), { fill: '#a07a4a', inkW: 1, cast: false }); // cork floats
      f.line([[214, 548], [206, 572], [214, 596]], 1.2, '#c0ad84', { op: 0.7 }); f.line([[184, 540], [178, 566]], 1.2, '#c0ad84', { op: 0.7 }); // loose mesh hanging
      strapL([[232, 322], [250, 318], [268, 320]], 4);
    }
    if (NT) {
      // a leather budget (document bag) on her back, the rolled charters standing out of its mouth, seals hanging
      const bg = [[162, 398], [178, 392], [214, 392], [226, 402], [234, 446], [238, 480], [224, 502], [196, 508], [170, 502], [156, 480], [154, 440]];
      for (const [x, top, w, lean, leaf] of [[170, 314, 18, -0.28, 0], [192, 296, 22, -0.06, 1], [212, 318, 16, 0.12, 0], [182, 330, 13, -0.16, 0]]) {
        const a = [x, 404], b = add(a, rot([0, top - 404], lean));
        f.part(limb(a, b, w, w, { steps: 6, capK: 0.25 }), { fill: '#d0c4a6', tex: T('weave'), texOp: 0.2, shadow: '#7a6e62', inkW: 1.3 });
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
        f.part(ell(b, w / 2, w / 4.5, ang, 12), { fill: '#bcb092', inkW: 1.1, cast: false });
        const sp = []; for (let k = 0; k <= 14; k++) { const t = k / 14 * Math.PI * 3.2, r = (w / 2 - 1.5) * (1 - k / 16); sp.push(add(b, rot([Math.cos(t) * r, Math.sin(t) * r * 0.22], ang))); } f.line(sp, 0.9, '#7a6e62'); // the rolled end, a spiral
        f.line([lp(a, b, 0.55, -w / 2), lp(a, b, 0.58, w / 2)], 2.4, '#5a4a3a'); // tie
        if (leaf) { f.part([lp(a, b, 0.86, w / 2), lp(a, b, 0.95, w / 2 + 10), lp(a, b, 0.84, w / 2 + 14), lp(a, b, 0.74, w / 2 + 4)], { fill: '#d8ccb0', inkW: 1, cast: false }); script(f, [lp(a, b, 0.8, w / 2 + 3), lp(a, b, 0.9, w / 2 + 9)], 2.6, rubric, { w: 0.8 }); } // a loose outer leaf curling off
      }
      for (const [x, y, l] of [[188, 352, 24], [216, 360, 18]]) { f.line([[x, y], [x + 1, y + l]], 3, '#cfc4a8'); f.part(ell([x + 1, y + l + 5], 8, 4.6, 0.1, 10), { fill: '#7a2016', shade: 0.4, inkW: 1.1, cast: false }); }
      f.part(bg, { fill: '#4a3424', tex: T('mottle'), texOp: 0.5, shadow: '#1e140a', inkW: 1.5 });
      for (const q of [[[164, 470], [182, 482], [194, 500]], [[230, 462], [214, 486], [206, 504]], [[176, 440], [190, 452]]]) f.stroke(q, 1.8, '#1e140a'); // creases where it sags
      f.part([[160, 404], [228, 404], [230, 440], [214, 452], [174, 452], [158, 440]], { fill: '#3e2a1c', tex: T('mottle'), texOp: 0.4, shadow: '#140c06', inkW: 1.4, cast: false }); // the flap
      band([[194, 440], [196, 470]], 7, '#2e2014'); f.part([[188, 452], [202, 452], [202, 464], [188, 464]], { fill: IRON, inkW: 1, cast: false, sharp: true }); // flap strap and buckle
      f.line([[158, 402], [180, 410], [206, 408], [228, 400]], 2.2, '#2a1a0c'); f.line([[206, 408], [210, 424], [204, 436]], 1.6, '#8a7650'); f.line([[206, 408], [214, 430]], 1.6, '#8a7650'); // drawstring, its ends
      band([[220, 400], [230, 340], [236, 302]], 9, '#3e2a1c', [[220, 400]]); band([[226, 486], [240, 490]], 9, '#3e2a1c', [[226, 486]]);
    }
    if (SP) {
      // a distaff thrust into the girdle at the back, rising above her head; the flax hank bound on with a red ribbon
      const d0 = [240, 486], d1 = [236, 150];
      f.part(limb(d0, d1, 9, 7, { steps: 10, capK: 0.6 }), { fill: '#7a5e3e', tex: T('wood'), texOp: 0.5, inkW: 1.3 });
      const hk = [[236, 118], [252, 140], [258, 176], [254, 210], [244, 228], [230, 228], [220, 208], [216, 172], [222, 138]];
      f.part(hk, { fill: '#c4b088', tex: T('hatch'), texOp: 0.35, shadow: '#6a5a44', inkW: 1.3 });
      for (const q of [[[226, 130], [222, 170], [226, 222]], [[238, 124], [240, 176], [238, 226]], [[248, 140], [252, 180], [246, 220]]]) f.line(q, 0.9, '#8a7856', { op: 0.7 });
      for (const [y, a] of [[150, 0.1], [196, -0.1]]) f.line([[217, y + 6], [256, y - 4 + a * 10]], 2.6, rubric);
      f.line([[256, 146], [262, 168], [258, 186]], 1.4, rubric); // ribbon end
      f.line([[214, 164], [206, 176]], 0.8, '#c4b088'); f.line([[258, 200], [268, 214]], 0.8, '#c4b088'); // stray fibres
    }
  }
  function hairBehind() {
    // long uncut ash-grey hair falling down the back (the fowler binds it up; the kerchief and coif hide most of it)
    if (FW) return;
    const back = SP ? [[-0.3, -0.4], [-0.52, -0.1], [-0.56, 0.3], [-0.46, 0.5], [-0.2, 0.4]]
      : KP ? [[-0.3, -0.4], [-0.5, -0.1], [-0.6, 0.5], [-0.66, 1.1], [-0.46, 1.2], [-0.3, 0.7], [-0.2, 0.3]]
      : [[-0.2, -0.5], [-0.46, -0.4], [-0.6, -0.1], [-0.68, 0.5], [-0.76, 1.3], [-0.5, 1.5], [-0.3, 1.0], [-0.1, 0.5], [-0.1, 0.0]];
    f.part(hF(back), { fill: mix(hairC, '#000', 0.25), tex: T('mottle'), texOp: 0.5, shadow: hairD, inkW: 1.2 });
    if (!SP) for (const o of [0, 0.08, 0.16]) f.line(hF([[-0.42 + o, -0.3], [-0.56 + o, 0.3], [-0.6 + o, KP ? 1.0 : 1.3]]), 0.9, hairL, { op: 0.5 });
  }
  backKit();
  f.bone('head');
  hairBehind();
  // ---- bare feet under the hem
  if (HEM) {
    // bare shins below the short garment (split at the ankle so the foot turns on its own bone)
    const legN = () => bareLeg(f, [250, HEM - 40], AN, 1, 44, 50, { hatch: false, fill: mix(skin, '#6a5a5a', 0.15), shadow: skinS, tex: T('mottle'), texOp: 0.4 });
    const legF = () => bareLeg(f, [338, HEM - 40], AF, 1, 44, 50, { hatch: false, fill: skin, shadow: skinS, tex: T('mottle'), texOp: 0.4 });
    split(f, legN, [['shin_n', side(AN, [0, -1], 8)], ['foot_n', side(AN, [0, 1], 8)]]);
    split(f, legF, [['shin_f', side(AF, [0, -1], 8)], ['foot_f', side(AF, [0, 1], 8)]]);
    if (FW) for (const [x0, x1, a] of [[226, 262, 'n'], [320, 358, 'f']]) {
      // wound linen shin wraps, diagonal turns bowing round the shin, ankle to just under the knee
      f.bone('shin_' + a);
      const yb = 742, yt = HEM - 4, n = 7;
      for (let i = 0; i < n; i++) {
        const y = yb - (yb - yt) * i / n, y2 = y - (yb - yt) / n;
        f.part([[x0 - 1 + i * 0.6, y], [x1 + 1 - i * 0.2, y - 8], [x1 + 1 - i * 0.2, y2 - 6], [x0 - 1 + i * 0.6, y2 + 2]], { fill: '#a89c84', tex: T('weave'), texOp: 0.4, shadow: '#5a5046', inkW: 1.1, cast: false, k: 0.6 });
      }
    }
  } else {
    f.bone('foot_f');
    B.bareFoot(f, AF, 1, 44, skin, { shadow: skinS, tex: T('mottle') });
    f.bone('foot_n');
    B.bareFoot(f, AN, 1, 44, mix(skin, '#6a5a5a', 0.15), { shadow: skinS, tex: T('mottle') });
  }
  if (CR) {
    // the kirtle under the kilted robe, to the ankles: darker, plainer wool
    f.bone('skirt');
    f.part([[200, 640], [366, 640], [380, 700], [384, 756, 1], [352, 760], [320, 752, 1], [282, 760], [248, 752, 1], [214, 758], [196, 746, 1]], { fill: '#3a3236', tex: T('weave'), texOp: 0.5, shadow: '#141016' });
    for (const q of [[[236, 660], [232, 750]], [[290, 664], [292, 752]], [[340, 660], [348, 748]]]) f.stroke(q, 2, '#0e0a12');
  }
  const i0 = f.out.length;   // the outer garment from here to the far panel is cut off at HEM
  f.bone('foot_f'); f.flat(ell([380, 786], 22, 4, 0, 10), '#2a2016', { op: 0.5 });
  f.bone('foot_n'); f.flat(ell([266, 786], 22, 4, 0, 10), '#2a2016', { op: 0.5 });
  if (FB) { f.bone('foot_f'); script(f, [[362, 762], [384, 766]], 4, rubric, { w: 0.9 }); } // script on the instep
  // ---- near panel of the robe
  const near = [[296, 316], [254, 332], [228, 362], [216, 424], [212, 486], [206, 566], [196, 652], [184, 716], [164, 764], [192, 772], [222, 764, 1], [252, 772], [286, 762, 1], [318, 770], [346, 760, 1], [372, 766], [366, 640], [358, 540], [356, 470], [352, 400], [338, 330]];
  split(f, () => f.part(near, RB()), [['skirt', side([296, 440], [0, 1])], ['torso', side(BC, [0, -1])]]);
  f.bone('skirt');
  for (const q of [[[244, 500], [232, 620], [222, 760]], [[290, 520], [288, 640], [292, 762]], [[328, 520], [334, 640], [340, 760]], [[214, 600], [200, 700], [186, 760]], [[268, 560], [262, 650], [264, 740]], [[350, 560], [356, 660], [362, 760]]]) f.stroke(q, 2.4, '#0e0a12');
  f.stroke([[300, 600], [318, 612], [334, 606]], 1.8, '#0e0a12'); f.stroke([[240, 700], [262, 712], [280, 706]], 1.8, '#0e0a12');
  f.line([[300, 540], [304, 640], [306, 740]], 1, '#6a5a7a', { op: 0.5 });
  f.part([[250, 640], [276, 636], [280, 668], [252, 672]], RB({ fill: mix(robe, '#4a3a2a', 0.3), inkW: 1.1, sharp: true }));
  f.stitches([[250, 640], [276, 636], [280, 668], [252, 672], [250, 640]], '#8a7a9a', 0.8);
  f.flat([[170, 730], [372, 726], [374, 772], [168, 772]], '#1e160d', { op: 0.4 });
  if (false) {
    // red rubric script written across the skirt in sagging rows and down the front edge
    const rows = [[516, 232, 330], [532, 230, 336], [548, 228, 334], [564, 226, 322], [598, 222, 344], [614, 220, 346], [630, 218, 316]];
    for (const [y, x0, x1] of rows) script(f, [[x0 + 6, y], [(x0 + x1) / 2, y + 4], [x1, y + 1]], 6, rubric, { w: 1.5 });
    script(f, [[178, 748], [230, 754], [290, 750], [366, 752]], 7, rubric, { w: 1.6 }); // a band along the hem
    script(f, [[340, 498], [344, 600], [350, 700]], 4.5, rubric, { w: 1 }); // down the front edge
    f.flat([[300, 640], [304, 640], [305, 652], [302, 656], [300, 650]], rubric, { op: 0.8 }); // a run of ink
  }
  // ---- the opening: underdress, then the far panel turned out
  f.part([[352, 470], [384, 470], [400, 560], [410, 660], [412, 760, 1], [386, 768], [372, 766], [366, 640], [358, 540]], { fill: under, tex: T('weave'), texOp: 0.5 });
  f.stroke([[376, 520], [388, 640], [394, 750]], 1.8, '#1a1618');
  f.bone('robe_front');
  const lin = [[380, 470], [422, 478], [440, 540], [452, 620], [462, 700], [470, 750, 1], [450, 744], [432, 760, 1], [412, 750], [404, 660], [396, 560]];
  f.part(lin, { fill: lining, tex: T('weave'), texOp: 0.3, shadow: '#6a5a6a' });
  const stars = [[404, 512], [418, 530], [412, 556], [428, 574], [420, 604], [436, 628], [428, 662], [444, 688], [432, 716], [448, 734]];
  f.line(stars.slice(0, 4), 1, '#3a2a4a', { straight: true, op: 0.75 }); f.line(stars.slice(4, 7), 1, '#3a2a4a', { straight: true, op: 0.75 }); f.line(stars.slice(7), 1, '#3a2a4a', { straight: true, op: 0.75 });
  for (const st of stars) { f.line([add(st, [-3.5, 0]), add(st, [3.5, 0])], 1.2, '#2a1a3a', { straight: true }); f.line([add(st, [0, -3.5]), add(st, [0, 3.5])], 1.2, '#2a1a3a', { straight: true }); }
  ring(f, [424, 642], 14, 14, 1, '#3a2a4a', { op: 0.6 }); f.line([[410, 642], [438, 642]], 0.8, '#3a2a4a', { op: 0.5 });
  f.flat([[436, 500], [446, 508], [444, 522], [438, 512]], '#3a2a4a', { op: 0.7 });
  for (const q of [[[410, 520], [420, 600], [418, 690]], [[432, 560], [446, 650], [452, 740]]]) f.stroke(q, 1.8, '#5a4a52');
  f.part([[422, 478], [434, 476], [452, 540], [466, 620], [478, 700], [484, 752], [470, 750, 1], [462, 700], [452, 620], [440, 540]], RB({ inkW: 1.4 }));
  if (HEM) {
    // a ragged hem line across the whole garment; everything drawn since i0 is clipped above it (kilted: hitched higher at the front)
    const hp = [];
    for (let x = 120; x <= 520; x += 14) hp.push([x, HEM + (CR ? (x - 300) * -0.16 - Math.max(0, x - 330) * 0.1 : 0) + (f.r() - 0.5) * 7 + (x % 28 ? 3 : 0)]);
    const id = f.id('hem');
    f.defs.push(`<clipPath id="${id}"><path d="M0,0L600,0L600,${hp[hp.length - 1][1]}${hp.slice().reverse().map(q => 'L' + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('')}L0,${hp[0][1]}Z"/></clipPath>`);
    for (let i = i0; i < f.out.length; i++) f.out[i] = `<g clip-path="url(#${id})">${f.out[i]}</g>`;
    f.bone('skirt');
    f.line(hp.filter(q => q[0] > 192 && q[0] < 480).map(q => add(q, [0, -1])), 2.2, INK, { op: 0.9 });
    f.line(hp.filter(q => q[0] > 196 && q[0] < 474).map(q => add(q, [0, -5])), 1.4, '#120e18', { op: 0.6 });
    if (CR) for (const x of [232, 300]) f.stroke([[x, HEM - 70], [x + 6, HEM - 40], [x + 2, HEM - 6]], 2.6, '#0e0a12'); // drag folds up to where it is tucked
  }
  if (KP) {
    // a leather work apron from the waist to the knee, tied round; scuffed, oil-stained, a hammer loop
    f.bone('skirt');
    const ap = [[262, 474], [364, 470], [370, 560], [374, 656, 1], [262, 662, 1], [258, 560]];
    f.part(ap, { fill: '#46301f', tex: T('mottle'), texOp: 0.6, shadow: '#24160c', inkW: 1.5 });
    for (const q of [[[290, 490], [286, 580], [290, 656]], [[336, 488], [342, 580], [346, 654]]]) f.stroke(q, 2, '#24160c');
    f.flat(ell([314, 600], 14, 9, 0.3, 10), '#2a1a0c', { op: 0.45 }); f.flat(ell([280, 540], 7, 12, 0.1, 8), '#2a1a0c', { op: 0.35 });
    f.line([[268, 640], [300, 648], [340, 642]], 1, '#9a7a56', { op: 0.5 });
    // pocket of tools: pliers, a file, an oiling feather
    f.part(limb([292, 556], [300, 520], 4, 3, { steps: 3 }), { fill: IRON, inkW: 1, cast: false }); f.part(limb([300, 556], [312, 524], 4, 3, { steps: 3 }), { fill: IRON, inkW: 1, cast: false });
    f.part(limb([316, 560], [322, 512], 5, 4, { steps: 3 }), { fill: '#6e5236', tex: T('wood'), inkW: 1, cast: false });
    feather(f, [326, 560], -1.3, 44, '#c8c2b2', false, S);
    f.part([[280, 548], [336, 544], [338, 600], [284, 604]], { fill: '#3e2a1a', tex: T('mottle'), texOp: 0.5, shadow: '#1e1208', inkW: 1.3, sharp: true, shade: 0.15, hi: 0 });
    f.stitches([[282, 552], [334, 548], [336, 598], [286, 601], [282, 552]], '#9a7a56', 0.8);
    // the bib up to the breast, hung from a strap round the neck
    f.bone('torso');
    f.part([[282, 392], [346, 388], [356, 474], [262, 478]], { fill: '#46301f', tex: T('mottle'), texOp: 0.6, shadow: '#24160c', inkW: 1.5 });
    f.stroke([[300, 400], [296, 440], [292, 472]], 1.8, '#24160c'); f.flat(ell([328, 436], 9, 6, 0.4, 8), '#2a1a0c', { op: 0.4 });
    strapL([[284, 394], [292, 350], [300, 330]], 3.4, '#4a3020'); strapL([[344, 390], [342, 352], [336, 334]], 3.4, '#4a3020');
    // the tower keys: a great iron ring at the hip, four long keys with open bows and cut bits
    f.bone('skirt');
    const kr = [230, 504];
    band([[236, 470], [234, 496]], 7, '#3e2a1c', [[236, 476]]); // a leather tab from the belt, through the ring
    ring(f, kr, 12, 10, 5, INK); ring(f, kr, 12, 10, 3, '#5a5c5e');
    const key = (top, a, L) => {
      const F = frame(top, a, 1);
      const bw = F([[4, -8], [12, -10], [18, -6], [18, 6], [12, 10], [4, 8], [8, 0]]);
      f.line(bw.concat([bw[0]]), 5, INK); f.line(bw.concat([bw[0]]), 3, '#5a5c5e');
      f.line(F([[18, 0], [L, 0]]), 6, INK, { straight: true }); f.line(F([[18, 0], [L, 0]]), 3.6, '#5e6062', { straight: true });
      f.part(F([[L - 16, 1], [L, 1], [L, 12], [L - 6, 12], [L - 6, 8], [L - 11, 8], [L - 11, 12], [L - 16, 12]]), { fill: '#5e6062', inkW: 1.1, sharp: true, cast: false }); // bit
      f.line(F([[20, -1.4], [L - 4, -1.4]]), 0.9, '#9a9c9e', { op: 0.6, straight: true });
    };
    key(add(kr, [-6, 8]), 1.72, 62); key(add(kr, [2, 10]), 1.5, 74); key(add(kr, [8, 8]), 1.3, 56); key(add(kr, [-10, 6]), 1.95, 48);
    f.part(limb([346, 494], [348, 586], 6, 5, { steps: 4 }), { fill: '#7a5c3c', tex: T('wood'), inkW: 1.2, cast: false }); f.part([[326, 484], [364, 480], [366, 496], [328, 500]], { fill: IRON, inkW: 1.3, cast: false, sharp: true }); f.line([[328, 486], [362, 482]], 1, '#9a9c9e', { op: 0.6 }); f.part([[336, 506], [356, 504], [356, 524], [336, 526]], { fill: '#2e2014', inkW: 1.1, cast: false, sharp: true }); // the clock-hammer, head up, haft down through the loop
  }
  if (SP) {
    // a linen apron over the robe, flax tow caught on it, a red thread end
    f.bone('skirt');
    const ap = [[270, 474], [356, 472], [362, 580], [370, 700], [348, 712, 1], [318, 706], [288, 714, 1], [262, 704], [264, 580]];
    f.part(ap, { fill: '#bcb19a', tex: T('weave'), texOp: 0.25, shadow: '#6a6056', inkW: 1.4 });
    for (const q of [[[292, 490], [288, 600], [292, 706]], [[332, 490], [340, 600], [346, 704]]]) f.stroke(q, 1.8, '#6a6056');
    f.line([[300, 560], [308, 572], [304, 590]], 0.9, '#a89870'); f.line([[316, 640], [330, 660], [336, 690]], 1.2, rubric, { op: 0.85 });
  }
  if (NT) {
    // a long pale linen tabard over the robe, written over in red rubric: the fates of the company, row on row
    f.bone('skirt');
    f.part([[252, 730], [346, 728], [348, 762], [318, 768], [286, 764], [254, 768]], RB({ fill: robeD, cast: false })); // the robe's hem under the tabard, solid between her feet
    const tab = [[268, 328], [334, 330], [348, 400], [352, 470], [358, 600], [366, 748], [340, 751], [330, 755], [318, 751], [292, 753], [282, 757], [270, 753], [246, 748], [250, 600], [256, 470], [258, 400]];
    split(f, () => f.part(tab, { fill: '#cbc0a6', tex: T('weave'), texOp: 0.25, shadow: '#9a8e7e', hatch: false, grime: false, shade: 0.3 }), [['skirt', side([296, 440], [0, 1])], ['torso', side(BC, [0, -1])]]);
    f.bone('skirt');
    for (const q of [[[284, 500], [278, 620], [272, 744]], [[330, 500], [336, 620], [344, 744]]]) f.stroke(q, 1.8, '#7a6e62');
    // two long folds fall from the belt: the written rows dip and break where the linen turns
    const fold = x => 3.2 * Math.exp(-((x - 284) ** 2) / 60) + 3.2 * Math.exp(-((x - 328) ** 2) / 60);
    for (const y of [494, 511, 528, 572, 589, 606, 650, 667, 684]) { const x0 = 256 - (y - 494) * 0.03, x1 = 354 + (y - 494) * 0.03, pts = []; for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 6) pts.push([x, y + fold(x) + (x > 300 ? 1 : 0)]); script(f, pts, 5.5, rubric, { w: 1.4 }); }
    for (const x of [284, 328]) { f.flat([[x - 7, 488], [x + 3, 488], [x + 7 + (x > 300 ? 4 : -2), 734], [x - 5 + (x > 300 ? 4 : -2), 736]], '#5e5246', { op: 0.5 }); f.flat([[x + 3, 488], [x + 8, 488], [x + 12 + (x > 300 ? 4 : -2), 734], [x + 7 + (x > 300 ? 4 : -2), 734]], '#ece2cc', { op: 0.35 }); }
    f.flat([[248, 470], [264, 470], [260, 600], [258, 742], [246, 742], [250, 600]], '#4a4036', { op: 0.5 }); // the edge turning away round her side
    for (const x of [266, 282, 300, 318, 336]) f.stroke([[x, 476], [x + 1, 490], [x - 1, 504]], 1.4, '#6a5e52'); // gathered under the belt
    f.bone('torso');
    for (const y of [410, 427]) script(f, [[264, y], [304, y + 2], [344, y]], 5, rubric, { w: 1.3 });
  }
  // ---- rope belt, wax tablet, badge, knotted prayer cord
  f.bone('torso');
  f.part([[212, 466], [290, 474], [356, 470], [384, 466], [384, 476], [356, 480], [290, 484], [212, 478]], { fill: '#6e5a3a', tex: T('hatch'), texOp: 0.5, k: 0.6 });
  for (let i = 0; i < 9; i++) f.line([[218 + i * 18, 467 + (i < 4 ? i * 2 : 8)], [224 + i * 18, 478 + (i < 4 ? i * 2 : 8)]], 1, INK, { op: 0.55 });
  f.stroke([[366, 476], [370, 520], [364, 566]], 4, '#6e5a3a'); f.stroke([[372, 476], [380, 512], [382, 540]], 3.5, '#5e4a2e');
  for (const y of [500, 524, 548]) f.part(ell([368, y], 4.4, 4.4, 0, 8), { fill: '#6e5a3a', inkW: 1, cast: false });
  if (!KP && !CR) {
  if (NT) f.raw('<g transform="translate(30,2)">');
  f.line([[236, 476], [232, 500]], 2, '#3a2618');
  f.part([[208, 498], [252, 494], [256, 556], [212, 560]], { fill: '#6a4a2a', tex: T('wood'), sharp: true, inkW: 1.4 });
  f.part([[214, 504], [248, 500], [250, 550], [218, 554]], { fill: '#c09858', sharp: true, inkW: 1 });
  for (let i = 0; i < 4; i++) f.line([[220, 512 + i * 10], [244, 509 + i * 10]], 0.9, '#5a3a1a', { op: 0.8 });
  f.part(limb([200, 520], [266, 508], 4, 3, { steps: 4, capK: 2 }), { fill: '#b8b0a0', inkW: 1, inkHeavy: 1.4, cast: false });
  if (NT) f.raw('</g>');
  }
  if (CR) {
    // a dried rook's wing hung from the belt by its shoulder joint, primaries fanned, and a pair of bird feet
    f.bone('skirt');
    const wt = [228, 486];
    f.line([[232, 478], wt], 1.6, '#3a2618');
    for (let i = 0; i < 9; i++) { const a = 0.95 + i * 0.13, l = 64 + i * 4 - (i > 6 ? (i - 6) * 10 : 0); const F = frame(add(wt, [-i * 1.4, 6 + i * 1.6]), a, 1); f.part(F([[0, -2], [l * 0.6, -4], [l, -1, 1], [l * 0.6, 3], [0, 2]]), { fill: i === 0 ? '#5a5664' : i % 2 ? '#1e1c24' : '#26242e', shade: 0.3, inkW: 1, inkHeavy: 1.5, cast: false, light: '#6a6a7e' }); f.line(F([[2, 0], [l * 0.95, -0.5]]), 0.7, '#7a7a8e', { op: 0.6 }); } // the primaries fanned open, the leading edge pale
    f.part([add(wt, [-14, -4]), add(wt, [6, -8]), add(wt, [20, 14]), add(wt, [10, 36]), add(wt, [-6, 40]), add(wt, [-18, 24])], { fill: '#24222c', tex: T('mottle'), texOp: 0.5, shade: 0.35, inkW: 1.3, cast: false, sharp: true, light: '#5a5a6e' }); // the coverts: a solid dark triangle over the primaries' roots
    for (let k = 0; k < 4; k++) f.line([add(wt, [-10 + k * 6, 4 + k * 6]), add(wt, [-2 + k * 6, 30 - k * 2])], 0.8, '#5a5a6e', { op: 0.6 });
    f.part(ell(add(wt, [-2, -6]), 6, 5, 0.3, 8), { fill: '#2e2a34', inkW: 1.1, cast: false }); // the wrist
    // a pair of bird feet hung by the shanks: scaly, three toes forward and one back, hooked claws
    for (const [p0, a] of [[[252, 480], 0.08], [[262, 482], -0.12]]) {
      f.line([[p0[0], 478], p0], 1.2, '#3a2618');
      const F = frame(p0, Math.PI / 2 + a, 1);
      f.line(F([[0, 0], [26, 0]]), 3.4, INK); f.line(F([[0, 0], [26, 0]]), 2, '#6a5a44'); for (let k = 3; k < 24; k += 4) f.line(F([[k, -1.6], [k + 1, 1.6]]), 0.8, '#2a2016');
      for (const t of [-0.5, 0, 0.5]) { const toe = F([[26, 0], [26 + 14 * Math.cos(t), 14 * Math.sin(t)]]); f.line(toe, 2.6, INK); f.line(toe, 1.4, '#6a5a44'); f.line([toe[1], add(toe[1], rot([4, 0], Math.PI / 2 + a + t + 0.6))], 1.2, '#d6ccb2'); }
      const hind = F([[24, 0], [18, 8]]); f.line(hind, 2.4, INK); f.line(hind, 1.3, '#6a5a44');
    }
    for (let k = 0; k < 3; k++) f.line([add(wt, [-10, 2 + k * 3]), add(wt, [8, -2 + k * 3])], 1.6, '#a08a5a'); // cord tie
    f.line([add(wt, [-2, -2]), add(wt, [4, -4])], 3, '#d6ccb2');
    // the kilting: the robe's skirt pulled up through the belt at the front and hanging over it in a bunch
    f.part([[300, 470], [318, 450], [344, 446], [372, 454], [380, 470], [376, 494], [358, 498], [344, 490], [326, 498], [306, 492]], RB({ fill: mix(robe, '#000', 0.05) }));
    for (const q of [[[318, 456], [322, 478], [326, 494]], [[346, 452], [348, 474], [344, 488]], [[366, 458], [370, 476], [364, 494]]]) f.stroke(q, 2, '#0e0a12');
  }

  { f.line([[384, 478], [386, 494]], 1.2, '#2b2119'); G.badge(f, [386, 494], 10, '#74777b', 0.08); }
  if (AU) {
    // a pouch of knucklebones on the belt, more knucklebones knotted to its drawstring
    const pc = [338, 512];
    f.line([[334, 480], add(pc, [-4, -24])], 1.6, '#3a2618'); f.line([[342, 480], add(pc, [6, -24])], 1.6, '#3a2618');
    f.part([add(pc, [-12, -24]), add(pc, [12, -24]), add(pc, [18, -8]), add(pc, [20, 14]), add(pc, [10, 26]), add(pc, [-10, 26]), add(pc, [-19, 12]), add(pc, [-17, -10])], { fill: '#5a3e26', tex: T('mottle'), texOp: 0.6, shadow: '#1e140a' });
    f.stroke([add(pc, [-12, -16]), add(pc, [0, -12]), add(pc, [13, -16])], 2, '#1e140a');
    for (const q of [[[-8, -10], [-10, 14]], [[6, -8], [8, 18]]]) f.stroke(q.map(v => add(pc, v)), 1.6, '#1e140a');
    f.flat(ell(add(pc, [-6, 4]), 4, 6, 0.2, 8), '#7a5a3a', { op: 0.6 });
    const kb = (c, a) => { const F = frame(c, a, 1); f.part(F([[-6, -4], [-2, -6], [2, -4], [6, -6], [7, 0], [6, 5], [2, 3], [-2, 5], [-6, 4], [-7, 0]]), { fill: '#cfc4a6', inkW: 1.1, shade: 0.4, cast: false }); f.line(F([[-2, -3], [-1, 3]]), 0.9, '#7a6a50', { op: 0.8 }); };
    for (const [dx, l, a] of [[-10, 30, 0.3], [2, 40, -0.2], [12, 26, 0.6]]) { const t0 = add(pc, [dx, -20]), t1 = add(pc, [dx * 1.3, -20 + l + 18]); f.line([t0, t1], 1, '#3a2618'); kb(add(t1, [0, 5]), a); }
  }
  if (FB) {
    // ink horn of red rubric hung from the belt: a cow-horn pot, plugged, red run down its side
    const ih = [378, 482];
    if (NT) {
      // a penner (the scribe's leather pen case) hung beside the ink horn on one cord, as scribes wore them
      const p0 = [396, 486], p1 = [408, 572];
      f.line([[390, 478], p0], 1.6, '#3a2618'); f.line([add(ih, [2, 14]), [392, 482]], 1.4, '#3a2618');
      f.part(limb(p0, p1, 13, 12, { steps: 6, capK: 0.6 }), { fill: '#4a3020', tex: T('mottle'), texOp: 0.5, shade: 0.4, inkW: 1.3 });
      f.part(limb(p0, lerp(p0, p1, 0.2), 15, 15, { steps: 3, capK: 0.6 }), { fill: '#3a2418', inkW: 1.2, cast: false }); // cap
      for (const t of [0.4, 0.7]) f.line([lp(p0, p1, t, -6), lp(p0, p1, t, 6)], 1.2, '#7a5a3a');
      f.line([lp(p0, p1, 0.25, -3), lp(p0, p1, 0.95, -3)], 0.9, '#9a7a56', { op: 0.5 });
    }
    f.line([ih, add(ih, [2, 14])], 1.6, '#3a2618');
    const horn = [add(ih, [-8, 14]), add(ih, [10, 12]), add(ih, [12, 24]), add(ih, [10, 44]), add(ih, [16, 62]), add(ih, [22, 72]), add(ih, [14, 70]), add(ih, [2, 56]), add(ih, [-6, 36]), add(ih, [-10, 22])];
    f.part(horn, { fill: '#b8a888', tex: T('hatch'), texOp: 0.3, shade: 0.4, inkW: 1.3 });
    for (let i = 0; i < 4; i++) f.line([add(ih, [-8 + i, 26 + i * 9]), add(ih, [10 + i * 0.6, 24 + i * 9])], 0.9, '#6a5a40', { op: 0.6 });
    f.flat([add(ih, [16, 60]), add(ih, [22, 72]), add(ih, [14, 70]), add(ih, [10, 62])], '#2a2016', { op: 0.85 }); // dark tip
    f.part(ell(add(ih, [1, 13]), 10, 3.5, -0.1, 12), { fill: '#3a1410', inkW: 1.1, cast: false, hatch: false });
    f.flat(ell(add(ih, [1, 13]), 7, 2, -0.1, 10), rubric);
    f.flat([add(ih, [8, 14]), add(ih, [11, 15]), add(ih, [10, 30]), add(ih, [8, 34]), add(ih, [7, 24])], rubric, { op: 0.9 }); // red run
    f.line([add(ih, [-4, 16]), add(ih, [-5, 22])], 1, '#fff', { op: 0.4 });
  }
  if (NT) {
    // a great ledger chained to the belt: oak boards in black leather, brass corners, two clasps
    f.bone('skirt');
    // the roll of the company's fates unspooling from behind the ledger down to the floor, written in red
    const LF = frame([210, 546], 0.59, 1);   // hung from the ring at its top corner: it swings till its centre is under the ring
    const lb = LF([[0, 0], [70, 0], [70, 98], [0, 98]]);
    f.part(LF([[70, 4], [80, 10], [80, 106], [70, 98]]), { fill: '#d8ccb0', tex: T('hatch'), texOp: 0.2, shadow: '#8a7e68', inkW: 1.1, cast: false, sharp: true }); // the page block at the fore-edge
    f.part(LF([[0, 98], [70, 98], [80, 106], [10, 106]]), { fill: '#cfc2a4', inkW: 1.1, cast: false, sharp: true }); // and at the foot
    for (let i = 1; i < 5; i++) f.line(LF([[70 + i * 2, 6 + i], [70 + i * 2, 99 + i]]), 0.7, '#8a7e68', { op: 0.6 });
    f.part(LF([[80, 10], [84, 12], [84, 108], [80, 106]]), { fill: '#3e2e22', inkW: 1, cast: false, sharp: true }); // back board's edge
    f.part(lb, { fill: '#3a2c24', tex: T('wood'), texOp: 0.5, shade: 0.35, inkW: 1.6, sharp: true });
    f.part(LF([[2, 2], [10, 2], [10, 96], [2, 96]]), { fill: '#2a1e18', inkW: 0.8, cast: false, sharp: true }); // leather over the spine edge
    for (const y of [20, 78]) { f.part(LF([[-2, y - 5], [72, y - 5], [72, y + 5], [-2, y + 5]]), { fill: IRON, tex: T('mottle'), texOp: 0.4, inkW: 1.2, sharp: true, cast: false }); for (const x of [14, 36, 58]) f.rivet(LF([[x, y]])[0], 2, '#6a6c6e'); }
    for (const [q, d] of [[[0, 0], [1, 1]], [[70, 0], [-1, 1]], [[70, 98], [-1, -1]], [[0, 98], [1, -1]]]) f.part(LF([q, [q[0] + d[0] * 16, q[1]], [q[0], q[1] + d[1] * 16]]), { fill: '#56585a', inkW: 1.2, sharp: true, cast: false });
    f.flat(LF([[3, 40], [7, 48], [5, 62]]), '#1a120c', { op: 0.6 }); // split leather
    f.part(LF([[54, 44], [84, 46], [84, 58], [54, 56]]), { fill: '#4a3020', inkW: 1.1, cast: false, sharp: true }); f.part(LF([[48, 44], [58, 44], [58, 58], [48, 58]]), { fill: IRON, inkW: 1.1, cast: false, sharp: true }); // clasp strap and hasp
    ring(f, LF([[6, 6]])[0], 6, 5, 4.4, INK); ring(f, LF([[6, 6]])[0], 6, 5, 2.6, '#6a6c6e');
    chainLinks(f, [212, 480], LF([[6, 0]])[0], 4.6, '#5e6062');
    {
      const g = [298, 474], dv = E.norm([0.1, 1]), up = mul(dv, -1), nn = [-dv[1], dv[0]];
      const P = (u, v) => add(add(g, mul(dv, u)), mul(nn, v));
      f.part([P(4, -6), P(64, -5), P(70, 0, 1), P(64, 5), P(4, 6)], { fill: '#2a1e18', tex: T('mottle'), shade: 0.4, inkW: 1.3 }); // scabbard
      f.part([P(56, -5.5), P(70, 0), P(56, 5.5)], { fill: '#56585a', inkW: 1, cast: false, sharp: true }); // chape
      f.part(ell(P(0, 0), 3.4, 13, Math.atan2(dv[1], dv[0]), 14), { fill: '#3e4042', inkW: 1.2, cast: false, hatch: false }); f.line([P(-1, -11), P(-1, 11)], 0.9, '#8a8c8e', { op: 0.7 }); // rondel guard: a disc seen edge-on
      f.part([P(-4, -3.6), P(-30, -3), P(-30, 3), P(-4, 3.6)], { fill: '#4a3020', tex: T('hatch'), inkW: 1.1, cast: false }); // grip
      for (const u of [-10, -18, -26]) f.line([P(u, -3.4), P(u - 2, 3.4)], 0.9, '#2a1a0c');
      f.part(ell(P(-33, 0), 3.4, 11, Math.atan2(dv[1], dv[0]), 14), { fill: '#3e4042', inkW: 1.2, cast: false, hatch: false }); f.line([P(-34, -9), P(-34, 9)], 0.9, '#8a8c8e', { op: 0.7 }); // pommel disc, edge-on
    }
    // seals hanging on parchment tags from the foot of the ledger: red wax pressed with the abbey door
    const seal = (top, l, a = 0) => {
      const b = add(top, rot([0, l], a));
      f.part([add(top, [-3.5, 0]), add(top, [3.5, 0]), add(b, [3.5, -2]), add(b, [-3.5, -2])], { fill: '#cfc4a8', inkW: 0.9, cast: false, sharp: true });
      const pts = []; for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, r = 7.5 + (i % 3 === 0 ? 1.2 : 0) - (i % 4 === 1 ? 0.9 : 0); pts.push(add(b, [Math.cos(t) * r, Math.sin(t) * r * 0.5 + 2])); }
      f.part(pts, { fill: '#5e1810', shade: 0.45, inkW: 1.1, cast: false, light: '#8a3424' });
      f.line([add(b, [-4, 5]), add(b, [-4, 1]), add(b, [-2, -1]), add(b, [2, -1]), add(b, [4, 1]), add(b, [4, 5])], 1.1, '#4a0e06'); // the door, pressed
    };
    for (const [x, l] of [[14, 30], [34, 46], [54, 26]]) seal(LF([[x, 99]])[0], l);
  }
  if (FW) {
    // a brace of small birds hung by the feet from the belt, heads down, wings loose
    f.bone('skirt');
    const bird = (top, l, col, a) => {
      const F = frame(top, Math.PI / 2 + a, 1);
      f.line(F([[-8, 0], [6, 0]]), 1.4, '#3a2618');
      f.part(F([[4, -2], [14, -7], [32, -9], [46, -6], [52, 0], [46, 6], [30, 9], [14, 7], [4, 2]]).map(q => q), { fill: col, tex: T('mottle'), texOp: 0.4, shade: 0.4, inkW: 1.1, cast: false });
      f.part(F([[52, -3], [58, -3], [64, 0], [58, 3], [52, 3]]), { fill: mix(col, '#000', 0.2), inkW: 1, cast: false });
      f.part(F([[64, -1.5], [71, 0], [64, 1.5]]), { fill: '#3a3020', inkW: 0.8, cast: false, sharp: true });
      f.line(F([[57, -1], [60, -1.6]]), 1, INK); // eye shut
      f.part(F([[16, 6], [30, 10], [44, 20], [36, 22], [20, 14]]), { fill: mix(col, '#000', 0.3), inkW: 1, cast: false }); // loose wing
      f.line(F([[4, -1], [-2, -4]]), 1, '#6a5030'); f.line(F([[4, 1], [-2, 4]]), 1, '#6a5030'); // feet
    };
    f.line([[226, 478], [222, 496]], 1.8, '#3a2618');
    bird([222, 496], 1, '#6a5640', -0.12); bird([228, 498], 1, '#8a7a62', 0.08); bird([216, 500], 1, '#5a4a3c', -0.3);
  }
  const drip = ([x, y]) => f.flat([[x, y], [x + 4, y], [x + 5, y + 10], [x + 2, y + 14], [x - 1, y + 9]], '#d8d0c0', { op: 0.75 });

  // ---- far arm in its wide sleeve, fist gripping the robe's edge
  const elb = (S0, E0, W0) => E.norm(add(E.norm(sub(E0, S0)), E.norm(sub(W0, E0))));
  split(f, () => f.part(chain([SF, EF, WF], [46, 44, 40], { bq: [[1, 0.5, 0.18]] }), RB()), [['upperarm_f', side(EF, mul(elb(SF, EF, WF), -1), 22)], ['forearm_f', side(EF, elb(SF, EF, WF), 22)]]);
  f.bone('forearm_f');
  f.part([lp(EF, WF, 0.45, 22), lp(EF, WF, 0.9, 26), [WF[0] - 2, WF[1] + 18, 1], [WF[0] - 18, WF[1] + 40], [WF[0] - 36, WF[1] + 46, 1], [EF[0] + 4, EF[1] + 44], lp(EF, WF, 0.4, -20)], RB({ fill: robeD }));
  f.flat([[WF[0] - 4, WF[1] - 14], [WF[0] - 2, WF[1] + 14], [WF[0] - 14, WF[1] + 30], [WF[0] - 14, WF[1] - 6]], '#0a080c', { op: 0.85 });
  if (FB) { f.bone('upperarm_f'); script(f, [lp(SF, EF, 0.3, 10), lp(SF, EF, 0.85, 12)], 5, rubric, { w: 1.1 }); f.bone('forearm_f'); script(f, [lp(EF, WF, 0.5, 12), lp(EF, WF, 0.9, 16)], 5, rubric, { w: 1.1 }); }
  f.bone('hand_f');
  B.grip(f, WF, EF, -Math.PI / 2, 19, skin, { shadow: skinS, tex: T('mottle'), quiet: true });
  if (FB) script(f, [add(WF, [-16, -6]), add(WF, [-2, -10])], 2.2, rubric, { w: 0.6, op: 0.85 }); // a line of script along the back of the hand
  f.bone('robe_front');
  f.part([add(WF, [6, -18]), add(WF, [14, -20]), add(WF, [16, -6]), add(WF, [8, -4])], RB({ inkW: 1.1, cast: false }));
  // ---- head
  f.bone('head');
  f.part(limb([300, 330], add(HC, [-14, 32]), 30, 28), SKN());
  const hf = B.head(f, HC, H, hA, {
    skin, jaw: 0.9, chin: -0.01, nose: 1.02, hook: 0.15, mouth: 'set', squint: 0.0, blind: true, gaunt: true, lips: true, faceHatch: false,
    hairCol: '#3a302a', noEar: true, browCol: '#3a302a',
  });
  f.part(hf([[-0.3, -0.2], [0.42, -0.21], [0.45, -0.02], [-0.3, 0.02]]), { fill: '#d8ccb0', tex: T('weave'), k: 0.6, shadow: '#7a6a6a' }); // blindfold
  f.line(hf([[-0.28, -0.11], [0.44, -0.12]]), 0.9, '#8a7a6a', { op: 0.6 });
  const pe = hf([[0.17, -0.1]])[0];
  f.line(hf(ell([0.17, -0.1], 0.07, 0.04, 0, 14).concat([ell([0.17, -0.1], 0.07, 0.04, 0, 14)[0]])), 1.5, '#3a1e52');
  f.flat(ell(pe, 3.4, 3.4, 0, 8), '#3a1e52'); f.flat(ell(add(pe, [-1, -1]), 1, 1, 0, 6), '#d8ccb0');
  f.line(hf([[0.08, -0.16], [0.17, -0.18], [0.26, -0.155]]), 1.2, '#3a1e52', { op: 0.8 });
  f.flat(hf([[0.2, -0.02], [0.215, 0.06], [0.205, 0.09], [0.195, 0.05]]), '#3a1e52', { op: 0.6 });
  if (FB) { script(f, hf([[-0.24, -0.06], [-0.02, -0.05]]), 3, rubric, { w: 0.8 }); } // rubric on the blindfold band
  // blindfold ties at the back of the head (no hood hides them now)
  f.part(hf([[-0.3, -0.16], [-0.44, -0.12], [-0.5, 0.12], [-0.46, 0.3], [-0.4, 0.3], [-0.4, 0.06], [-0.32, -0.04]]), { fill: '#cec2a6', tex: T('weave'), shadow: '#7a6a6a', inkW: 1.1, cast: false });
  f.part(hf([[-0.36, -0.12], [-0.5, -0.04], [-0.6, 0.22], [-0.54, 0.26], [-0.46, 0.04]]), { fill: '#c4b89c', shadow: '#7a6a6a', inkW: 1.1, cast: false });
  headwear();
  if (false) {
    // hood front
    f.flat(hf([[-0.3, -0.42], [-0.08, -0.5], [0.24, -0.42], [0.34, -0.3], [0.1, -0.34], [-0.16, -0.3], [-0.24, 0.0], [-0.2, 0.36], [-0.34, 0.4], [-0.38, 0.0]]), '#0c0810', { op: 0.85 });
    f.part(hF([[0.52, -0.3, 1], [0.46, -0.5], [0.2, -0.72], [-0.22, -0.76], [-0.6, -0.52], [-0.76, 0.0], [-0.72, 0.5], [-0.62, 0.92], [-0.2, 1.02], [0.22, 0.88], [0.34, 0.7, 1], [0.18, 0.62], [-0.06, 0.52], [-0.22, 0.3], [-0.28, 0.0], [-0.24, -0.3], [-0.08, -0.48], [0.14, -0.5], [0.34, -0.38]]), RB());
    f.stroke(hF([[0.1, 0.72], [-0.1, 0.84], [-0.4, 0.86]]), 2, '#0e0a12'); f.stroke(hF([[-0.3, 0.5], [-0.5, 0.62], [-0.56, 0.84]]), 1.8, '#0e0a12');
    f.stroke(hF([[-0.48, -0.3], [-0.54, 0.0], [-0.5, 0.36]]), 2.4, '#0e0a12'); f.stroke(hF([[-0.1, -0.62], [0.16, -0.58], [0.34, -0.46]]), 1.8, '#0e0a12');
  }
  if (CR) {
    // feathers tucked into the hair at the brow, swept back over the crown of the hood: owl, gull, rook
    const fr = hf([[0.06, -0.44]])[0];
    f.part(hf([[-0.04, -0.47], [0.2, -0.47], [0.26, -0.36], [0.06, -0.34]]), { fill: '#7a7064', tex: T('mottle'), inkW: 1, cast: false }); // grey hair at the brow
    feather(f, add(fr, [-8, 0]), -2.55, 78, '#24222c', false, S);
    feather(f, add(fr, [2, 2]), -2.95, 96, '#4a4652', true, S);
    feather(f, add(fr, [10, 6]), -3.4, 68, '#1e1c24', false, S);
    f.line([add(fr, [-4, -2]), add(fr, [4, 6])], 2.4, '#b8a888'); // thread wound round the quills
  }

  // ---- near upper arm under the cape
  f.bone('upperarm_n');
  f.part(limb(SN, lerp(SN, EN, 0.62), 40, 40, { steps: 6 }), RB());
  // the rest of the upper arm, also under the cape: the cape hangs over the shoulder and the arm comes out from beneath it
  split(f, () => f.part(chain([lerp(SN, EN, 0.55), EN, lerp(EN, WN, 0.7)], [40, 42, 36]), RB()), [['upperarm_n', side(EN, mul(elb(SN, EN, WN), -1), 21)]]);
  // ---- shoulder cape
  f.bone('cape');
  if (PG) {
    // the pilgrim's shoulder cape, longer, to the elbows, in brown felt, a leather tag stitched on
    f.part([[300, 300], [246, 318], [204, 358], [186, 430, 1], [214, 438], [248, 446, 1], [290, 440], [330, 448, 1], [366, 438], [384, 430, 1], [380, 370], [356, 322]], { fill: '#4a3a2c', tex: T('weave'), texOp: 0.5, shadow: '#1a120c' });
    for (const q of [[[236, 340], [224, 400], [216, 436]], [[290, 334], [292, 400], [290, 440]], [[344, 340], [356, 400], [360, 434]]]) f.stroke(q, 2.2, '#1a120c');
  } else f.part([[296, 312], [252, 326], [222, 352], [208, 396, 1], [224, 386], [236, 400, 1], [262, 392], [282, 414, 1], [294, 396], [318, 402, 1], [344, 388], [360, 398, 1], [370, 360], [350, 330], [322, 314]], RB({ fill: mix(robe, '#000', 0.08) }));
  f.stroke([[250, 340], [244, 372], [240, 396]], 2, '#0e0a12'); f.stroke([[300, 334], [304, 368], [300, 392]], 2, '#0e0a12');
  if (FB) script(f, [[218, 380], [262, 380], [300, 388], [348, 380]], 5, rubric, { w: 1.1 });
  if (false) {
    // russet wool hood thrown back off the head, lying in folds over the cape
    f.part([[244, 316], [222, 336], [210, 372], [222, 398], [252, 404], [274, 386], [286, 352], [282, 322]], { fill: '#6a4a30', tex: T('weave'), texOp: 0.5, shadow: '#24160c' });
    f.stroke([[232, 344], [230, 372], [246, 392]], 2, '#24160c'); f.stroke([[262, 330], [270, 356], [266, 384]], 2, '#24160c');
  }
  if (KP) {
    // a coil of clock rope over the near shoulder and across the chest, running on round the back
    // the pack straps that carry the wheel, barrel and weight: over the near shoulder and down under the arm
    band([[236, 302], [254, 318], [258, 372], [252, 398]], 9, '#3e2a1c'); f.part([[242, 392], [262, 392], [262, 410], [242, 410]], { fill: IRON, inkW: 1.1, cast: false, sharp: true }); f.line([[246, 401], [258, 401]], 1.4, '#2a2c2e'); band([[252, 410], [236, 428], [218, 438]], 9, '#3e2a1c'); // over the shoulder, buckle, back under the arm
  }
  if (PG) { strapL([[238, 318], [262, 380], [276, 446]], 4); }
  if (NT) { band([[236, 302], [254, 318], [258, 372], [252, 398]], 9, '#3e2a1c'); f.part([[242, 392], [262, 392], [262, 410], [242, 410]], { fill: IRON, inkW: 1.1, cast: false, sharp: true }); f.line([[246, 401], [258, 401]], 1.4, '#2a2c2e'); band([[252, 410], [236, 428], [218, 438]], 9, '#3e2a1c'); }
  if (CR) {
    // a mantle of rook feathers over the shoulders: long glossy feathers in overlapping fans, quills up, tips ragged
    const rows = [[[198, 420], [366, 418], 54], [[206, 390], [358, 386], 48], [[218, 362], [350, 356], 42], [[236, 344], [338, 338], 34]];
    rows.forEach(([a, b, l], ri) => {
      const n = Math.round(E.len(sub(b, a)) / 12);
      for (let i = 0; i <= n; i++) {
        // sewn on like roof tiles: quill up under the row above, tip hanging down and a little back
        const p = lerp(a, b, i / n), ang = Math.PI / 2 + 0.28 + (i / n - 0.5) * 0.3 + (f.r() - 0.5) * 0.14, ll = l * (ri === 0 ? 0.65 + f.r() * 0.7 : 0.8 + f.r() * 0.4);
        const F = frame(sub(p, mul([Math.cos(ang), Math.sin(ang)], ll * 0.9)), ang, 1);
        f.part(F([[0, -1.5], [ll * 0.25, -5], [ll * 0.7, -6.5], [ll * 0.92, -4.5], [ll, 0], [ll * 0.92, 4.5], [ll * 0.7, 6.5], [ll * 0.25, 5], [0, 1.5]]), { fill: ri % 2 ? '#1c1a22' : '#24222c', shade: 0.3, inkW: 1, inkHeavy: 1.6, cast: false, light: '#5a5a6e' });
        f.line(F([[2, 0], [ll * 0.95, -0.5]]), 0.8, '#6a6a7e', { op: 0.6 });
      }
    });
    // the quills are sewn into a wool band at the neck: its edge is smooth, tied at the throat
    f.part([[220, 352], [246, 322], [296, 304], [342, 306], [366, 318], [366, 350], [340, 344], [296, 342], [254, 354], [228, 370]], { fill: '#2a2228', tex: T('weave'), texOp: 0.5, shadow: '#0e0a10', inkW: 1.4 });
    f.line([[234, 350], [296, 330], [354, 338]], 1, '#5a5262', { dash: '3 3', op: 0.8 });
    f.line([[356, 336], [362, 352], [358, 366]], 1.8, '#6a5a3a'); f.line([[356, 336], [366, 348]], 1.8, '#6a5a3a');
    strapL([[236, 334], [262, 328], [286, 372], [300, 420], [312, 466]], 3.4, '#6a5232'); // the cage's carrying cord, over the mantle and down to the belt
  }
  if (CR) {
    // long uncut ash-grey hair falling out of the hood's mouth in loose locks over the cape, feathers and bird bones tied in
    f.bone('head');
    const hair = '#7a7064', hairL = '#b4a898', hairD = '#2e2822';
    const lock = (p0, l, waves, w0) => {
      const pts = [p0]; for (let i = 1; i <= 5; i++) pts.push(add(p0, [waves[i - 1], l * i / 5]));
      f.part(chain(pts, [w0, w0 * 0.8, w0 * 0.95, w0 * 0.6, w0 * 0.55, 3], { steps: 6 }), { fill: hair, tex: T('mottle'), texOp: 0.5, shadow: hairD, inkW: 1.2, inkHeavy: 2, cast: false });
      for (const o of [-0.25, 0.1, 0.3]) f.line(pts.map((q, i) => add(q, [o * w0 * (1 - i / 7) + (i % 2 ? 1.5 : -1.5), 0])), 0.9, hairL, { op: 0.6 }); f.line(pts.map((q, i) => add(q, [-0.05 * w0, 0])), 1, hairD, { op: 0.5 }); // strands
      f.line([add(pts[5], [-2, -6]), add(pts[5], [-4, 4])], 1, hair); f.line([add(pts[5], [2, -6]), add(pts[5], [3, 6])], 1, hair); // split ends
      return pts;
    };
    const L1 = lock(hf([[-0.42, -0.06]])[0], 176, [-9, -2, -10, -3, -8], 18);
    const L3 = lock(hf([[-0.22, 0.38]])[0], 96, [5, -2, 4, -1, 3], 12);
    const L2 = lock(hf([[-0.34, 0.2]])[0], 150, [6, -3, 7, 0, 5], 15);
    // bird bones: vertebra beads, a wishbone, a finch skull; feathers knotted into the ends
    for (const t of [0.42, 0.5, 0.58]) f.part(ell(add(L1[0], [-2, 168 * t]), 4.4, 3.2, 0, 8), { fill: '#d6ccb2', inkW: 1, cast: false, shade: 0.3 });
    for (const [L, a, l, col, bars] of [[L1, 1.42, 52, '#8a8478', true], [L2, 1.72, 44, '#c8c2b2', false], [L3, 1.3, 38, '#2c2830', false]]) {
      const e = L[5]; feather(f, add(e, [0, -10]), a, l, col, bars, S);
      f.line([add(e, [-6, -10]), add(e, [6, -11])], 2.2, '#b8a888', { straight: true }); // thread knot over the quill
    }
    feather(f, add(L2[0], [-4, 96]), 2.5, 30, '#9a9284', true, S);
  }
  // ---- chronomancer: the brass clock face hung on the chest by a chain round the neck
  if (CH) {
    f.bone('torso');
    const cc = [318, 366], cr = 26;
    if (true) {
      f.line([[292, 312], [312, 318], [334, 314]], 3, INK); f.line([[292, 312], [312, 318], [334, 314]], 1.6, '#6a5a3a'); // cord round the neck
      chainLinks(f, [298, 316], add(cc, [-16, -22]), 3, '#6a6a66'); chainLinks(f, [330, 316], add(cc, [12, -24]), 3, '#6a6a66');
      // laid on the chest at 35 degrees: the far (right) half is narrower
      const Pq = (u, v) => add(cc, [u * (u > 0 ? 0.8 : 1) * 24 - v * 2, v * 26 + u * 3]);
      f.part([Pq(-1.08, -1.04), Pq(1.08, -1.08), Pq(1.08, 1.06), Pq(-1.08, 1.06)].map(q => add(q, [-3, 3])), { fill: IRON_D, inkW: 1.4, sharp: true });
      f.part([Pq(-1, -1), Pq(1, -1), Pq(1, 1), Pq(-1, 1)], { fill: '#4a4c4e', tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.5, sharp: true });
      f.part([Pq(-0.8, -0.8), Pq(0.8, -0.8), Pq(0.8, 0.8), Pq(-0.8, 0.8)], { fill: '#2e3a44', tex: T('mottle'), texOp: 0.4, shade: 0.3, inkW: 1.1, sharp: true, cast: false, hatch: false }); // painted blue field
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2, u = Math.cos(a), v = Math.sin(a), m = Math.max(Math.abs(u), Math.abs(v)); f.line([Pq(u / m * 0.8, v / m * 0.8), Pq(u / m * (i % 3 ? 0.62 : 0.5), v / m * (i % 3 ? 0.62 : 0.5))], i % 3 ? 2 : 3.2, '#e8dcb0', { straight: true }); }
      f.line(ell(cc, 18.5, 20, 0.06, 32).concat([ell(cc, 18.5, 20, 0.06, 32)[0]]), 1.6, '#e8dcb0', { op: 0.85 }); // chapter ring
      const I = (u, v, n) => { for (let k = 0; k < n; k++) f.line([Pq(u + (k - (n - 1) / 2) * 0.09, v - 0.1), Pq(u + (k - (n - 1) / 2) * 0.09, v + 0.1)], 1.4, '#e8dcb0', { straight: true }); };
      I(0, -0.36, 3); I(0.36, 0, 3); I(-0.36, 0, 2); f.line([Pq(-0.08, 0.26), Pq(0, 0.44), Pq(0.08, 0.26)], 1.4, '#e8dcb0'); // XII as III-strokes, III, IX-ish, the VI's V
      for (const [u, v] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) f.rivet(Pq(u, v), 2.2, '#6a6c6e');
      f.line([Pq(0, 0), Pq(0.2, -0.36)], 2.4, INK, { straight: true }); f.line([Pq(0, 0), Pq(0.2, -0.36)], 1.4, BRASS_L, { straight: true }); f.part([Pq(0.14, -0.34), Pq(0.3, -0.34), Pq(0.32, -0.66), Pq(0.18, -0.44)], { fill: BRASS_L, inkW: 1.1, cast: false, sharp: true }); f.part(ell(Pq(0, 0), 2.6, 2.6, 0, 8), { fill: BRASS, inkW: 0.8, cast: false }); // the single hour hand, spear-pointed, stopped
      f.line([Pq(-0.7, 0.1), Pq(-0.2, 0.3), Pq(0.4, 0.2)], 1, '#9a9c9e', { op: 0.5 }); // a crack across the paint
      f.flat(ell(Pq(0.6, 0.6), 4, 3, 0.3, 6), '#2a2c2e', { op: 0.5 });
    }
    if (false) {
    chainLinks(f, [300, 326], add(cc, [-14, -cr + 4]), 3, '#6a6a66'); chainLinks(f, [334, 332], add(cc, [8, -cr + 2]), 3, '#6a6a66');
    f.part(ell(add(cc, [-3, 3]), cr + 1, cr + 2, 0, 24), { fill: BRASS_D, inkW: 1.4, shade: 0.5 }); // case depth
    f.part(ell(cc, cr, cr, 0, 24), { fill: BRASS, tex: T('mottle'), texOp: 0.5, shade: 0.45, inkW: 1.5 });
    f.part(ell(cc, cr - 5, cr - 5, 0, 22), { fill: '#c4b894', tex: T('mottle'), texOp: 0.4, shade: 0.3, inkW: 1.1, cast: false, hatch: false }); // bone enamel dial
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = cr - 7, r1 = cr - (i % 3 ? 10 : 13); f.line([add(cc, [Math.cos(a) * r0, Math.sin(a) * r0]), add(cc, [Math.cos(a) * r1, Math.sin(a) * r1])], i % 3 ? 1 : 1.8, INK, { straight: true }); }
    f.line([cc, add(cc, rot([0, -15], 0.6))], 2.4, IRON_D, { straight: true }); f.line([cc, add(cc, rot([0, -9], 2.3))], 3, IRON_D, { straight: true }); // hands stopped
    f.part(ell(cc, 2.6, 2.6, 0, 8), { fill: IRON_D, inkW: 0.8, cast: false });
    f.line([add(cc, [-cr + 8, -6]), add(cc, [-4, 2]), add(cc, [6, 0]), add(cc, [cr - 8, 10])], 1, '#f0eee4', { op: 0.65 }); // cracked glass
    f.line([add(cc, [-4, 2]), add(cc, [-8, 14])], 0.9, '#f0eee4', { op: 0.55 });
    f.line([add(cc, [-cr + 4, -10]), add(cc, [-cr + 10, -cr + 6])], 1.4, BRASS_L, { op: 0.6 });
    f.flat(ell(add(cc, [16, 18]), 5, 3, 0.6, 8), VERD, { op: 0.8 }); f.flat(ell(add(cc, [-20, 12]), 3, 2, 0.2, 6), VERD, { op: 0.7 });
    f.part(ell(add(cc, [0, -cr - 3]), 4, 4, 0, 8), { fill: BRASS, inkW: 1, cast: false }); // bow
    }
  }
  // ---- near arm
  split(f, () => f.part(chain([lerp(SN, EN, 0.55), EN, lerp(EN, WN, 0.7)], [40, 42, 36]), RB()), [['forearm_n', side(EN, elb(SN, EN, WN), 21)]]); // the forearm comes out in front of the cape
  f.bone('forearm_n');
  const slv = FB ? 0.52 : KP ? 0.22 : FW ? 0.4 : 0.78; // the fatebinder's sleeve is pushed back to show the script on her forearm
  f.part(ragLimb(f, EN, lerp(EN, WN, slv), 38, 46, { depth: 5, teeth: 4 }), RB({ fill: robeD }));
  f.part(limb(lerp(EN, WN, slv - 0.08), WN, FB ? 24 : 20, 18), SKN({ cast: false }));
  if (KP) {
    // a leather bracer laced over the forearm, soot on the skin above it
    f.flat(ell(lp(EN, WN, 0.34, 2), 9, 5, 0.3, 8), '#2a2420', { op: 0.45 });
    f.part(limb(lerp(EN, WN, 0.12), lerp(EN, WN, 0.3), 44, 40, { steps: 6 }), RB({ fill: robeD, cast: false })); // the sleeve rolled thick above the elbow crook
    f.stroke([lp(EN, WN, 0.18, -18), lp(EN, WN, 0.2, 0), lp(EN, WN, 0.19, 18)], 2, '#0e0a12');
    f.line([lp(EN, WN, 0.25, -20), lp(EN, WN, 0.29, 0), lp(EN, WN, 0.26, 20)], 2.4, '#8a7650'); f.line([lp(EN, WN, 0.26, 18), lp(EN, WN, 0.36, 24)], 1.6, '#8a7650'); // cord tie and its tail
    f.flat(ell(lp(EN, WN, 0.62, -2), 12, 6, 0.3, 8), '#2a2420', { op: 0.35 }); // oil and soot on the forearm
  }
  if (FB) { script(f, [lp(EN, WN, 0.56, -4), lp(EN, WN, 0.86, -3)], 4, rubric, { w: 1 }); script(f, [lp(EN, WN, 0.58, 5), lp(EN, WN, 0.84, 4)], 4, rubric, { w: 1 }); }
  if (CR) {
    // a crook-headed augur's staff of blackthorn, the head curled over, a rook feather and a bone tied under it
    f.bone('staff');
    const s0 = [450, 786], s1 = [424, 196];
    f.part(limb(s0, s1, 11, 10, { steps: 10, capK: 0.4 }), { fill: '#3e3024', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.3 });
    for (const t of [0.2, 0.36, 0.62, 0.8]) f.part(ell(lp(s0, s1, t, 5), 3, 2.4, 0, 6), { fill: '#4a3a2c', inkW: 0.9, cast: false }); // thorn knots
    const cu = [[424, 200], [422, 170], [430, 146], [450, 134], [470, 140], [478, 158], [470, 176], [456, 178], [450, 166]];
    f.part(chain(cu, [10, 10, 10, 10, 9, 9, 8, 7, 6], { steps: 4 }), { fill: '#3e3024', tex: T('wood'), texOp: 0.5, shade: 0.4, inkW: 1.3 });
    f.line(cu.slice(1, 6).map(q => add(q, [-2, -2])), 1, '#7a6450', { op: 0.6 });
    f.line([[420, 214], [428, 222]], 3, '#b8a888'); f.line([[418, 222], [428, 230]], 3, '#b8a888');
    feather(f, [424, 222], 1.9, 46, '#24222a', false, S);
    f.part([[428, 226], [434, 230], [432, 250], [426, 250]], { fill: '#d6ccb2', inkW: 1, cast: false }); // a bird's leg bone
    for (let i = 0; i < 5; i++) f.line([lp(s0, s1, 0.48 + i * 0.012, -6), lp(s0, s1, 0.49 + i * 0.012, 6)], 1.8, '#6e5a3a', { straight: true });
    // the crow, out of its cage, perched on the crook: feet round the wood, wings half open, beak toward the foe
    const cp = [452, 134];
    const crowC = '#1e1c24', crowL = '#5a5a6e';
    f.part([add(cp, [-40, -20]), add(cp, [-58, -6]), add(cp, [-70, 4]), add(cp, [-62, 8]), add(cp, [-40, 0])], { fill: crowC, inkW: 1.1, cast: false, light: crowL }); // tail
    f.part([add(cp, [-44, -18]), add(cp, [-26, -40]), add(cp, [0, -50]), add(cp, [18, -46]), add(cp, [22, -30]), add(cp, [10, -8]), add(cp, [-10, 0]), add(cp, [-36, -4])], { fill: crowC, shade: 0.3, inkW: 1.3, cast: false, light: crowL }); // body
    // far wing raised behind, near wing half open: long fingered primaries
    for (const [base, a0, sgn, L, op] of [[add(cp, [-6, -44]), -2.3, 1, 70, 0.85], [add(cp, [-14, -36]), -2.75, 1, 78, 1]]) {
      for (let i = 0; i < 7; i++) { const a = a0 + i * 0.13 * sgn, l = L - i * 6; const F = frame(add(base, [i * 2, i * 1.5]), a, 1); f.part(F([[0, -4], [l * 0.6, -5], [l, -1, 1], [l * 0.6, 4], [0, 4]]), { fill: crowC, shade: 0.3, inkW: 1, inkHeavy: 1.4, cast: false, light: crowL, opacity: op }); f.line(F([[2, 0], [l * 0.92, -0.5]]), 0.7, '#6a6a7e', { op: 0.5 }); }
    }
    f.part([add(cp, [12, -46]), add(cp, [20, -66]), add(cp, [34, -72]), add(cp, [44, -64]), add(cp, [42, -50]), add(cp, [26, -40])], { fill: '#24222c', shade: 0.3, inkW: 1.2, cast: false, light: crowL }); // head
    f.part([add(cp, [42, -66]), add(cp, [66, -62]), add(cp, [42, -54])], { fill: '#3a3632', inkW: 1, cast: false, sharp: true }); // beak, open a little
    f.line([add(cp, [44, -60]), add(cp, [60, -60])], 1, INK);
    f.line([add(cp, [34, -64]), add(cp, [37, -64])], 1.6, '#9a9aa6'); // eye: a glint only
    for (const dx of [-6, 6]) { f.line([add(cp, [dx, -6]), add(cp, [dx + 2, 4])], 2, '#3a3632'); f.line([add(cp, [dx + 2, 4]), add(cp, [dx + 10, 8])], 1.6, '#3a3632'); f.line([add(cp, [dx + 2, 4]), add(cp, [dx - 6, 8])], 1.6, '#3a3632'); }
  }
  if (CH) {
    // the broken pendulum as a staff: an iron rod, its brass bob carried at the top, the snapped end planted
    f.bone('staff');
    const s0 = [450, 786], s1 = [423, 200], bob = [421, 170];
    f.part(limb(s0, s1, 11, 10, { steps: 10, capK: 0.4 }), { fill: IRON, tex: T('mottle'), texOp: 0.4, shade: 0.4, inkW: 1.3 });
    f.line([lp(s0, s1, 0.02, -2.5), lp(s0, s1, 0.98, -2.5)], 1, '#9a9c9e', { op: 0.55, straight: true });
    for (const t of [0.22, 0.48, 0.7]) f.flat(ell(lp(s0, s1, t, 1), 3, 6, 0, 6), '#5a3a22', { op: 0.6 }); // rust
    // snapped suspension spring at the planted end: a bent steel strip and a torn hook
    f.part([add(s0, [-5, -8]), add(s0, [6, -10]), add(s0, [8, -2]), add(s0, [12, 2]), add(s0, [3, 2]), add(s0, [-2, 0]), add(s0, [-6, 2])], { fill: '#5a5c5e', inkW: 1.1, cast: false, sharp: true });
    // rating nut under the bob
    f.part([add(bob, [-7, 26]), add(bob, [7, 26]), add(bob, [7, 38]), add(bob, [-7, 38])], { fill: BRASS, inkW: 1.1, shade: 0.4, cast: false, sharp: true });
    for (let i = 0; i < 3; i++) f.line([add(bob, [-7, 29 + i * 3.5]), add(bob, [7, 29 + i * 3.5])], 0.8, BRASS_D, { straight: true });
    // the bob: a heavy lens of brass, dented, worn bright at the rim
    f.part(ell(add(bob, [-2, 3]), 32, 29, 0, 24), { fill: BRASS_D, shade: 0.5, inkW: 1.4 });
    f.part(ell(bob, 31, 28, 0, 24), { fill: '#9a844a', tex: T('mottle'), texOp: 0.4, shade: 0.5, inkW: 1.6 });
    ring(f, bob, 19, 17, 1.2, BRASS_D, { op: 0.8 });
    f.line([add(bob, [-24, -10]), add(bob, [-16, -22]), add(bob, [-2, -27])], 2, BRASS_L, { op: 0.6 });
    f.flat(ell(add(bob, [10, 8]), 5, 3, 0.4, 8), BRASS_D, { op: 0.6 }); f.line(ell(add(bob, [10, 8]), 5, 3, 0.4, 8).slice(0, 5), 0.9, BRASS_L, { op: 0.6 }); // dent

    f.line([add(bob, [-4, -1]), add(bob, [4, 1])], 0.9, BRASS_D, { op: 0.8 }); f.line([add(bob, [0, -5]), add(bob, [0, 5])], 0.9, BRASS_D, { op: 0.8 }); // maker's cross, struck
    for (let i = 0; i < 5; i++) f.line([lp(s0, s1, 0.48 + i * 0.012, -6), lp(s0, s1, 0.49 + i * 0.012, 6)], 1.8, '#6e5a3a', { straight: true }); // cord grip
  }
  if (SP) {
    // the spindle: the red thread runs from the flax on the distaff over her head to her pinching fingers, then down to
    // the turning spindle (a wooden shaft, a cop of spun thread, a stone whorl seen edge-on)
    f.bone('spindle');
    f.line([[250, 176], [330, 172], [398, 226]], 1.2, rubric);
    const sp0 = add(WN, [2, 16]), sp1 = add(WN, [4, 136]);
    f.line([sp0, add(sp0, [1, 30])], 1.2, rubric);
    f.part(limb(add(sp0, [1, 28]), sp1, 3, 3, { steps: 6, capK: 1 }), { fill: '#8a6c46', tex: T('wood'), inkW: 1, cast: false });
    f.part(ell(lerp(add(sp0, [1, 28]), sp1, 0.3), 7, 16, 0.02, 12), { fill: '#7a2a20', tex: T('hatch'), texOp: 0.4, shade: 0.35, inkW: 1.1, cast: false }); // cop of red thread
    const wh = lerp(add(sp0, [1, 28]), sp1, 0.78);
    f.part([add(wh, [-14, -2]), add(wh, [0, -5]), add(wh, [14, -2]), add(wh, [14, 2]), add(wh, [0, 5]), add(wh, [-14, 2])], { fill: '#6a6460', inkW: 1.1, cast: false, shade: 0.4 }); // whorl
    for (const r of [22, 26]) f.line([add(wh, [-r, -10]), add(wh, [-r * 0.6, -16]), add(wh, [0, -18])], 0.9, '#c8bca0', { op: 0.45 }); // turning
    // quill tucked into the kerchief
    f.bone('head');
  }
  if (NT) {
    // the quill, held upright at the breast, its nib dipped red
    f.bone('quill');
    const qa = -1.72, qd = [Math.cos(qa), Math.sin(qa)], q0 = add(WN, mul(qd, -24));   // feather up past the wrist, clear of her face; nib down and a little forward
    f.part(limb(q0, add(WN, mul(qd, 10)), 3, 3.4, { steps: 4, capK: 1.5 }), { fill: '#d8d0bc', inkW: 1, cast: false, shade: 0.3 });
    f.part(limb(add(q0, mul(qd, -6)), q0, 1, 3, { steps: 3, capK: 2 }), { fill: rubric, inkW: 0.9, cast: false }); // red nib
    const F = frame(add(WN, mul(qd, 10)), qa, 1);
    f.part(F([[22, -1.5], [36, -6], [58, -8.5], [76, -7], [84, -3], [86, 0, 1], [76, 2.5], [58, 5], [36, 4.5], [22, 1.5]]), { fill: '#d8d2c4', tex: T('hatch'), texOp: 0.3, shade: 0.35, inkW: 1.2 });
    f.line(F([[0, 0], [50, -1], [84, -1.5]]), 1.1, '#8a8274');
    for (let i = 0; i < 6; i++) f.line(F([[28 + i * 9, -1], [36 + i * 9, -7 + (i > 4 ? 3 : 0)]]), 0.8, '#8a8274', { op: 0.7 });
    f.line(F([[46, -8], [50, -11]]), 1, '#d8d2c4'); f.line(F([[66, 4], [70, 8]]), 1, '#d8d2c4'); // split barbs
    // the sentence she has just written leaves the nib as a line of red script in the air, curling out toward the foe
    // and drawing tight round it like a cord (the Fatebinder's power: what she writes, binds)
    const nib = add(q0, mul(qd, -6));
    const path = [add(nib, [10, 8]), add(nib, [36, 16]), add(nib, [66, 20]), add(nib, [96, 20]), add(nib, [122, 14])];
    const knot = [add(nib, [122, 14]), add(nib, [140, 6]), add(nib, [150, -6]), add(nib, [142, -16]), add(nib, [130, -8]), add(nib, [138, 6]), add(nib, [154, 12]), add(nib, [166, 10])];
    f.line([nib, add(nib, [4, 5]), path[0], path[1]], 4, '#b8402a'); f.line([nib, add(nib, [4, 5]), path[0]], 1.4, '#e06a4a', { op: 0.8 }); // the lead stroke off the nib, thick and warm so it reads at game size
    f.line(path, 1.6, rubric, { op: 0.9 }); // the line the letters are joined on
    f.line(knot, 2.6, mix(rubric, '#c84a30', 0.4), { op: 0.75 }); // drawn tight into a knot: what she writes, binds
    for (let k = 0; k < path.length - 1; k++) script(f, [path[k], path[k + 1]], 12, rubric, { w: 2.8, op: k < 2 ? 1 : 0.95 - (k - 2) * 0.15 });
  }
  // the hourglass on its chain (on the wrist for the chronomancer and fatebinder, pinched in the fingers otherwise)
  f.bone('hourglass');
  if (wrist) { const wr = lp(WE, WW, SP ? 0.62 : 0.72, 0); ring(f, wr, 5, 13, 2.4, '#8a8a86', { ang: Math.atan2(WW[1] - WE[1], WW[0] - WE[0]) }); f.line([ch0, add(ch0, [1, 16]), add(hg, [0, -28])], 1.6, '#8a8a86', { dash: '3 1.5' }); }
  else f.line([ch0, add(ch0, [2, 14]), add(hg, [0, -28])], 1.6, '#8a8a86', { dash: '3 1.5' });
  f.part([add(ch0, [-3, 4]), add(ch0, [5, 6]), add(ch0, [10, 26]), add(ch0, [4, 30]), add(ch0, [6, 46]), add(ch0, [0, 46]), add(ch0, [-2, 24])], { fill: rubric, shade: 0.4, inkW: 1.1, cast: false }); // rubric strip tied on the chain
  f.part([add(hg, [-16, -28]), add(hg, [16, -28]), add(hg, [16, -21]), add(hg, [-16, -21])], { fill: '#4a3020', sharp: true, inkW: 1.2 });
  f.part([add(hg, [-16, 21]), add(hg, [16, 21]), add(hg, [16, 28]), add(hg, [-16, 28])], { fill: '#4a3020', sharp: true, inkW: 1.2 });
  f.part([add(hg, [-12, -21]), add(hg, [12, -21]), add(hg, [2, 0]), add(hg, [12, 21]), add(hg, [-12, 21]), add(hg, [-2, 0])], { fill: '#c8d4d8', shade: 0.25, inkW: 1.2, sharp: true, hatch: false });
  f.flat([add(hg, [-8, -12]), add(hg, [8, -12]), add(hg, [1, -1]), add(hg, [-1, -1])], '#cdbb92');
  f.flat([add(hg, [-10, 20]), add(hg, [10, 20]), add(hg, [0, 9])], '#cdbb92');
  f.line([add(hg, [0, -1]), add(hg, [0, 10])], 1, '#cdbb92');
  f.line([add(hg, [-9, -18]), add(hg, [-4, -8])], 1.2, '#fff', { op: 0.7 });
  for (const x of [-14, 14]) f.line([add(hg, [x, -21]), add(hg, [x, 21])], 2.2, '#4a3020', { straight: true });
  f.bone('hand_n');
  if (CH) B.grip(f, WN, EN, -Math.PI / 2, 18, skin, { shadow: skinS, tex: T('mottle'), name: 'pendulum staff' });
  else if (CR) B.grip(f, WN, EN, -Math.PI / 2, 18, skin, { shadow: skinS, tex: T('mottle'), name: 'crook staff' });
  else if (NT) B.grip(f, WN, EN, -1.72, 17, skin, { shadow: skinS, tex: T('mottle'), name: 'quill' });
  else if (FW) {
    // the open hand tipping the knucklebones out, palm turning down; the bones in the air below it
    B.hand(f, add(WN, [4, 4]), 0.9, 17, skin, { shadow: skinS, spread: 0.55, curl: 0.15 });
    const kb = (q, a) => { const F = frame(q, a, 1.2); f.part(F([[-6, -4], [-2, -6], [2, -4], [6, -6], [7, 0], [6, 5], [2, 3], [-2, 5], [-6, 4], [-7, 0]]), { fill: '#d4c8aa', inkW: 1.1, shade: 0.4, cast: false }); f.line(F([[-2, -3], [-1, 3]]), 0.9, '#7a6a50', { op: 0.7 }); };
    kb([438, 496], 0.4); kb([424, 522], -0.6); kb([450, 540], 1.2); kb([432, 566], 0.2);
    for (const [a, b] of [[[430, 480], [436, 490]], [[418, 504], [421, 514]], [[444, 520], [447, 532]]]) f.line([a, b], 1, '#cfc4a6', { op: 0.5 });
  }
  else if (SP) B.grip(f, WN, EN, -Math.PI / 2, 17, skin, { shadow: skinS, tex: T('mottle'), name: 'thread', quiet: true });
  else B.grip(f, WN, EN, -Math.PI / 2, 18, skin, { shadow: skinS, tex: T('mottle'), quiet: true });
  if (!FW) f.line(ell(add(WN, [6, -2]), 3, 4, 0, 8).concat([ell(add(WN, [6, -2]), 3, 4, 0, 8)[0]]), 1.6, '#cfc8b8'); // bone ring
  if (FB) f.flat(ell(add(WN, [10, 6]), 3, 2, 0.4, 6), rubric, { op: 0.8 }); // ink on the fingers
  return f;

  function headwear() {
    const hat = (pts, o = {}) => f.part(hf(pts), Object.assign({ fill: '#24202a', tex: T('weave'), texOp: 0.5, shadow: '#0c0a10' }, o));
    if (KP) {
      // linen coif tied under the chin, a flat felt cap over it
      hat([[-0.36, -0.2], [-0.24, -0.48], [0.04, -0.56], [0.24, -0.48], [0.3, -0.36], [0.12, -0.4], [-0.08, -0.36], [-0.2, -0.16], [-0.2, 0.14], [-0.12, 0.4], [-0.02, 0.52], [-0.14, 0.56], [-0.3, 0.4], [-0.4, 0.1]], { fill: '#bfb49c', tex: T('weave'), texOp: 0.25, shadow: '#6e6458' });
      f.line(hf([[-0.18, -0.2], [-0.24, 0.1], [-0.16, 0.36]]), 1, '#6e6458', { op: 0.7 });
      f.line(hf([[-0.04, 0.5], [0.06, 0.56], [0.1, 0.66]]), 1.6, '#bfb49c'); // tie
      hat([[-0.46, -0.42], [-0.3, -0.6], [0.04, -0.68], [0.36, -0.6], [0.44, -0.48], [0.2, -0.42], [-0.1, -0.4], [-0.36, -0.36]], { fill: '#6a4a32', shadow: '#2a1a10' }); // undyed russet felt
      hat([[-0.5, -0.42], [-0.44, -0.5], [0.4, -0.54], [0.5, -0.5], [0.46, -0.42], [0.3, -0.38], [-0.1, -0.34], [-0.46, -0.36]], { fill: '#563c28', shadow: '#2a1a10', cast: false }); // the brim, turned up a little

    }
    if (PG) {
      // a wide-brimmed felt pilgrim's hat, the brim turned up at the front, tied under the chin
      hat([[-0.36, -0.44], [-0.32, -0.74], [-0.08, -0.86], [0.2, -0.8], [0.32, -0.56], [0.3, -0.44]], { fill: '#3e3028' });
      hat([[-0.98, -0.36], [-0.7, -0.52], [-0.2, -0.6], [0.3, -0.6], [0.62, -0.7], [0.74, -0.62], [0.6, -0.44], [0.2, -0.4], [-0.3, -0.34], [-0.8, -0.24], [-1.02, -0.28]], { fill: '#4a3a2e', shadow: '#1a120c' });
      f.line(hf([[-0.34, -0.5], [0.0, -0.56], [0.3, -0.54]]), 3, '#2a1e16');
      f.line(hf([[-0.24, -0.38], [-0.2, 0.1], [-0.06, 0.5]]), 1.2, '#3a2618');
    }
    if (CR) {
      // bare head: long grey hair parted at the crown
      hat([[-0.36, -0.2], [-0.26, -0.48], [0.04, -0.56], [0.24, -0.48], [0.3, -0.36], [0.12, -0.4], [-0.1, -0.36], [-0.22, -0.16], [-0.3, 0.2], [-0.42, 0.1]], { fill: hairC, tex: T('mottle'), shadow: hairD });
      for (const q of [[[0.0, -0.52], [-0.2, -0.4], [-0.32, -0.1]], [[0.12, -0.48], [-0.1, -0.38], [-0.26, -0.06]]]) f.line(hf(q), 0.9, hairL, { op: 0.6 });
    }
    if (FW) {
      // hair drawn back tight and bound up in a knot on the crown, stuck with feathers that stand up like a crest
      hat([[-0.36, -0.2], [-0.26, -0.48], [0.04, -0.56], [0.24, -0.48], [0.3, -0.36], [0.12, -0.4], [-0.1, -0.36], [-0.22, -0.16], [-0.3, 0.1]], { fill: hairC, tex: T('mottle'), shadow: hairD });
      for (const q of [[[0.2, -0.44], [-0.02, -0.5], [-0.2, -0.56]], [[0.0, -0.38], [-0.2, -0.44], [-0.28, -0.56]], [[-0.24, -0.1], [-0.3, -0.36], [-0.26, -0.58]]]) f.line(hf(q), 0.9, hairL, { op: 0.6 });
      const kn = hf([[-0.22, -0.64]])[0];
      feather(f, add(kn, [-4, 4]), -1.95, 92, '#2c2830', false, S);
      feather(f, add(kn, [2, 2]), -1.6, 108, '#8a8478', true, S);
      feather(f, add(kn, [6, 6]), -1.28, 70, '#a07a4a', true, S);
      feather(f, add(kn, [-6, 8]), -2.3, 64, '#c8c2b2', false, S);
      f.part(ell(kn, 15, 12, 0.3, 12), { fill: hairC, tex: T('mottle'), shadow: hairD, inkW: 1.3 });
      f.line([add(kn, [-10, 6]), add(kn, [8, -8])], 2.4, '#b8a888'); f.line([add(kn, [-12, 0]), add(kn, [4, -10])], 1.2, '#d6ccb2'); // cord and a bone pin
      f.part([add(kn, [8, -12]), add(kn, [20, -22]), add(kn, [24, -18]), add(kn, [12, -8])], { fill: '#d6ccb2', inkW: 1, cast: false });
    }
    if (NT) {
      // a tall black felt cap, slightly tapering, its top dented, a red cord round the band
      // the lawyer's soft square cap (pileus quadratus) of black wool: the crown slumps to the skull, its four corners
      // pinched up into soft ridges (front, back and the far one stand up; the near one dips toward us)
      hat([[-0.42, -0.34], [-0.5, -0.5], [-0.62, -0.58], [-0.5, -0.64], [-0.24, -0.68], [-0.12, -0.74], [0.02, -0.68], [0.24, -0.66], [0.44, -0.66], [0.4, -0.56], [0.34, -0.42], [0.1, -0.4], [-0.16, -0.36]], { fill: '#1e1a22' });
      for (const q of [[-0.56, -0.58], [-0.12, -0.72], [0.4, -0.64]]) f.stroke(hf([[-0.06, -0.56], q]), 2, '#060408');
      f.line(hf([[-0.06, -0.6], [-0.08, -0.48]]), 1.4, '#060408', { op: 0.8 });
      f.line(hf([[-0.46, -0.6], [-0.2, -0.68], [0.0, -0.66], [0.3, -0.68]]), 1, '#4a4250', { op: 0.55 });
    }
    if (SP) {
      // a linen kerchief over the head, knotted at the nape, falling over the back of the neck; the quill tucked in it
      hat([[-0.34, -0.18], [-0.26, -0.48], [0.04, -0.58], [0.26, -0.48], [0.32, -0.32], [0.1, -0.36], [-0.1, -0.32], [-0.22, -0.12], [-0.28, 0.2], [-0.36, 0.56], [-0.56, 0.64], [-0.6, 0.3], [-0.52, -0.02]], { fill: '#bdb29c', tex: T('weave'), texOp: 0.25, shadow: '#6a6056' });
      for (const q of [[[-0.14, -0.4], [-0.34, -0.2], [-0.46, 0.2]], [[0.06, -0.46], [-0.24, -0.34], [-0.42, 0.0]], [[-0.3, 0.1], [-0.4, 0.4], [-0.48, 0.6]]]) f.stroke(hf(q), 1.6, '#6a6056');
      const qn = hf([[-0.2, -0.36]])[0];
      feather(f, qn, -2.6, 82, '#d8d2c4', false, S);
      f.part(limb(qn, add(qn, [12, 8]), 2.6, 1.6, { steps: 3 }), { fill: rubric, inkW: 0.8, cast: false });
    }
  }
}
// a feather from its quill end p0, pointing along ang: shaft, two vanes of uneven width, barbs, a split or two
function feather(f, p0, ang, l, col, bars, S) {
  const F = frame(p0, ang, 1), dk = mix(col, '#000', 0.45);
  f.part(F([[0, 0], [l * 0.25, -l * 0.08], [l * 0.6, -l * 0.12], [l * 0.92, -l * 0.07], [l, 0, 1], [l * 0.88, l * 0.06], [l * 0.55, l * 0.09], [l * 0.3, l * 0.06], [l * 0.12, l * 0.02]]), { fill: col, tex: 'hatch' + S, texOp: 0.25, shade: 0.35, inkW: 1.1, inkHeavy: 1.6, cast: false });
  f.line(F([[-l * 0.08, 0], [l * 0.5, -l * 0.01], [l * 0.98, 0]]), 1, mix(col, '#fff', 0.4), { op: 0.8 });
  for (let i = 1; i < 7; i++) f.line(F([[l * i * 0.13, -l * 0.005], [l * (i * 0.13 + 0.07), -l * 0.085]]), 0.7, dk, { op: 0.6 });
  if (bars) for (let i = 1; i < 5; i++) f.flat(F([[l * (i * 0.18), -l * 0.1], [l * (i * 0.18 + 0.05), -l * 0.11], [l * (i * 0.18 + 0.07), l * 0.07], [l * (i * 0.18 + 0.02), l * 0.07]]), dk, { op: 0.55 });
  f.line(F([[l * 0.55, -l * 0.115], [l * 0.6, -l * 0.15]]), 0.9, col);
}

const CONCEPTS = [['keeper', 7303], ['pilgrim', 7313], ['crow', 7304], ['fowler', 7314], ['notary', 7305], ['spinner', 7315]];
module.exports = {
  heroes: CONCEPTS.map(([c, seed]) => ({ key: `or_${c}`, name: c, tier: 'human', w: 600, h: 820, build: () => oracle(c, seed) })),
  oracle,
};
