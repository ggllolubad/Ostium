// The crypt beneath the church (tutorial descent, data/crypt.json): five creatures of the abbey's own undercroft. Art
// brief 2026-12-03 (claude/ostium/art-crypt-brief.md). Seeds 9701 to 9705.
// Home ground, not a world: pests and leftovers, a little comic in their grimness, never threatening; no course marks
// (nothing here is cursed or elemental), no gore, no world colours. Palette: warm candle amber, limestone grey-brown,
// bone, umber, wood, iron, the corpse greens for the Sexton only, the abbey's red nowhere but a cloth.
// Built on kit_IX_b's anatomy (arms, legs, grips, rat tails, ropes, stains), with the Barrow's palette replaced by the
// crypt's for this module (P is world IX's own object: it is overwritten in this process only) and its frost marks
// switched off (FX is a stub). Foes face left: drawn facing right with kit.foeBase and flipped.
'use strict';
const K = require('../kit');
const X = require('./kit_IX_b');
const { E, B, INK, TIERS } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const { P, ang, R } = X;
const deg = d => d * Math.PI / 180;

// ---- the crypt's palette laid over the Barrow's (same keys, so kit_IX_b's helpers draw in the crypt's colours)
Object.assign(P, {
  frost: '#b8ac90', frostS: '#7a6e58', frostD: '#4a4236', glaze: '#c8bca0', hoar: '#e8dcc0',
  skin: '#8e9682', skinS: '#3e4436', skinL: '#b2b8a2', skinD: '#5e6656',             // the long dead: grey-green
  bruise: '#6a5a4e', bruiseD: '#3a2e26', pus: '#c9b98a',
  mould: '#6a5e48', mouldD: '#3e3428', mouldL: '#8e826a', mouldW: '#c8bca0', mouldY: '#a89a6a',   // dust and grime, not mould
  bone: '#d8ccaa', boneD: '#ad9f7b', boneS: '#5e5442',
  linen: '#9a9078', linenD: '#625a48', linenL: '#c0b496',
  wool: '#5e5648', woolD: '#3c362c', woolL: '#7e7464',
  fur: '#6e5a44', furD: '#3e3024', furL: '#a08a6c',
  iron: '#4a4844', ironD: '#2a2826', ironL: '#6e6a64',
  leather: '#4a3424', leatherD: '#2a1e14', leatherL: '#6e5038',
  wood: '#6e4e32', woodD: '#3e2a1a', woodL: '#9a7450',
  stone: '#7a7262', stoneD: '#4a4438', stoneL: '#a09684',
  earth: '#3a3024', black: '#1c1814', grey: '#7a7468',
});
const WAX = '#e2d6b4', WAXD = '#a8986e', PINK = '#c89a8a', PINKD = '#7a5450', PINKL = '#e8c4b4', AMBER = '#ffb050', BRONZE = '#6e5428', BRONZED = '#2e2210', BRONZEL = '#a8884e';
// frost and rime are off in the crypt
const FX = { frost() {}, rime() {}, icicle() {}, icicles() {} };
const base = (seed, h, o = {}) => K.foeBase(seed, Object.assign({ groundY: h - 30, grimeY: h - 30 - 200, shadowTint: '#261c14', mud: '#3a3024' }, o));
const fig = (seed, h, o) => { const f = new Fig(base(seed, h, o)); X.textures(f); X.texturesB(f); return f; };
const FUR = (f, o = {}) => Object.assign({ fill: P.fur, shadow: '#20160e', shade: 0.42, tex: 'fur' + f.o.seed, texOp: 0.55, inkW: 1.4, inkHeavy: 2.6, maxShade: 14 }, o);
const PNK = (o = {}) => Object.assign({ fill: PINK, shadow: PINKD, light: PINKL, shade: 0.4, inkW: 1.0, inkHeavy: 1.4, cast: false, hatch: false }, o);

// ---- a small living flame: amber tongue, pale core, a blue root, a soft glow. h height, w width, lean
function flame(f, p, h, w, o = {}) {
  const lean = o.lean ?? 0.1, tip = [p[0] + lean * h, p[1] - h];
  if (o.glow !== false) { const gid = f.id('fg'), op = o.glowOp ?? 0.16; f.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="${AMBER}" stop-opacity="${op * 2.2}"/><stop offset="0.4" stop-color="${AMBER}" stop-opacity="${op}"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0"/></radialGradient>`); f.raw(`<g class="glow"><ellipse cx="${p[0]}" cy="${p[1] - h * 0.45}" rx="${h * 1.9}" ry="${h * 1.7}" fill="url(#${gid})"/></g>`); }
  const outer = [[p[0] - w * 0.5, p[1] - h * 0.12], [p[0] - w * 0.56, p[1] - h * 0.4], [p[0] - w * 0.2, p[1] - h * 0.78], tip, [p[0] + w * 0.3, p[1] - h * 0.7], [p[0] + w * 0.56, p[1] - h * 0.36], [p[0] + w * 0.46, p[1] - h * 0.1], [p[0], p[1] + h * 0.05]];
  const core = [[p[0] - w * 0.24, p[1] - h * 0.12], [p[0] - w * 0.22, p[1] - h * 0.42], [p[0] + lean * h * 0.5, p[1] - h * 0.7], [p[0] + w * 0.22, p[1] - h * 0.38], [p[0] + w * 0.2, p[1] - h * 0.1], [p[0], p[1]]];
  f.raw('<g class="em">'); f.flat(outer, '#f0a040'); f.flat(core, '#fff2c0'); f.flat(ell([p[0], p[1] - h * 0.05], w * 0.18, h * 0.08, 0, 8), '#6a8ab0', { op: 0.75 }); f.raw('</g>');
  f.line([outer[1], outer[2], tip], 0.9, '#8a3a10', { op: 0.5 });
}

// ======================================================================================== CRYPT RATS (fights 1 and 4)
// The first foe a player ever fights: a knot of four or five fat brown rats on and round a toppled wooden reliquary box,
// weak and obviously one group in one rank. One perched on top, two at the front, one peeking from inside the box, one
// behind with a stolen candle stub in its teeth (a warm point of light). Beady, alert, a little comic; fur umber and
// mouse-grey, hatched, pale bellies; long pink tails. Rig: box (root, static); each rat its own bone with a separate head
// and tail (rat_k, rat_k_head, rat_k_tail). Motion: idle sniff and twitch out of sync; attack the front rats lunge;
// cast the candle rat raises its head.
function cryptRats(alt) {
  const [CW, CH] = TIERS.small, seed = alt ? 9711 : 9701;
  const f = fig(seed, CH, { grimeY: 700 });
  const gy = f.o.groundY, Q = 1.24, Sx = x => 300 + (x - 300) * Q, Sd = d => d * Q;   // the group drawn 1.24x (brief: 0.45 hero high)
  f.joint('box', [300, gy - 20]);
  // ---- the toppled reliquary: a small oak chest on its side, its lid hanging open toward us, iron corner straps, a worn
  // gilt cross on its end, a spill of old linen and a few bones out of it
  const bx0 = Sx(186), bx1 = Sx(420), by0 = gy - Sd(146), by1 = gy - 4;     // the chest's side (now its front face), lying long
  // toppled askew: the whole chest tipped 12 degrees about its near bottom corner, its far end propped on spilled bones
  const TA = deg(12), TP = [bx1, by1], TR = q => add(TP, rot(sub(q, TP), TA)), TILT = `<g transform="rotate(12 ${TP[0].toFixed(1)} ${TP[1].toFixed(1)})">`;
  f.bone('box');
  f.flat(ell([300, gy + 2], 260, 9, 0, 20), '#140e0a', { op: 0.45 });
  f.raw(TILT);
  const OAK = (o = {}) => Object.assign({ fill: P.wood, shadow: P.woodD, light: P.woodL, shade: 0.42, tex: 'grain' + seed, texOp: 0.6, inkW: 1.6, maxShade: 16 }, o);
  // the inside, seen past the open lid: dark, a crumple of linen
  const inside = [[bx1 - Sd(6), by0 + Sd(8)], [bx1 + Sd(52), by0 - Sd(16)], [bx1 + Sd(52), by1 - Sd(26)], [bx1 - Sd(6), by1 - Sd(4)]];
  f.part(inside, { fill: '#1a120c', shade: 0.3, inkW: 1.4, cast: false, hatch: false });
  f.part([[bx1 + Sd(4), by1 - Sd(30)], [bx1 + Sd(24), by1 - Sd(52)], [bx1 + Sd(48), by1 - Sd(42)], [bx1 + Sd(50), by1 - Sd(26)], [bx1 + Sd(6), by1 - Sd(8)]], { fill: P.linen, shadow: P.linenD, tex: 'weave' + seed, texOp: 0.5, shade: 0.4, inkW: 1.1, cast: false });
  // the chest's top (now its far side) and its front
  f.part([[bx0, by0], [bx0 + Sd(46), by0 - Sd(22)], [bx1 + Sd(52), by0 - Sd(22)], [bx1, by0]], OAK({ fill: P.woodL }));
  const front = [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]];
  const fD = f.part(front.map(q => [...q, 1]), OAK());
  X.clipDraw(f, fD, () => { for (let i = 1; i < 4; i++) f.line([[bx0, by0 + i * 31], [bx1, by0 + i * 31 + 2]], 1.4, P.woodD, { op: 0.7 }); X.stains(f, fD, [bx0 - Sd(10), by0 - Sd(10), bx1 + Sd(10), by1 + Sd(10)], '#0b0806', 0.05, 3, -1.4, 11, 0.5);
    // a carved roundel with the cross, its gilt rubbed off all but the hollows
    const rc = [Sx(303), by0 + Sd(72)]; f.flat(ell(rc, 34, 30, 0, 18), mix(P.wood, '#000', 0.25)); f.line(ell(rc, 34, 30, 0, 18).concat([[rc[0] + 34, rc[1]]]), 1.4, INK); f.part([[rc[0] - 5, rc[1] - 24], [rc[0] + 5, rc[1] - 24], [rc[0] + 5, rc[1] - 7], [rc[0] + 20, rc[1] - 7], [rc[0] + 20, rc[1] + 3], [rc[0] + 5, rc[1] + 3], [rc[0] + 5, rc[1] + 24], [rc[0] - 5, rc[1] + 24], [rc[0] - 5, rc[1] + 3], [rc[0] - 20, rc[1] + 3], [rc[0] - 20, rc[1] - 7], [rc[0] - 5, rc[1] - 7]].map(q => [...q, 1]), { fill: '#a8873e', shadow: '#5a4418', shade: 0.4, inkW: 1, cast: false, hatch: false }); f.line([[rc[0] - 3, rc[1] - 20], [rc[0] - 3, rc[1] + 20]], 1.2, '#e8c870', { op: 0.6 }); });
  for (const [x, y, sx, sy] of [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx0, by1, 1, -1], [bx1, by1, -1, -1]]) { const st = [[x, y], [x + sx * 34, y], [x + sx * 34, y + sy * 10], [x + sx * 10, y + sy * 10], [x + sx * 10, y + sy * 34], [x, y + sy * 34]]; f.part(st.map(q => [...q, 1]), { fill: P.iron, shadow: P.ironD, shade: 0.4, inkW: 1.2, cast: false, tex: 'mottle' + seed }); f.rivet([x + sx * 6, y + sy * 6], 2.2, P.ironL); f.rivet([x + sx * 24, y + sy * 5], 2, P.ironL); }
  // the lid hanging open, hinged at the near edge, its corner gnawed
  const lid = [[bx1, by1 - Sd(2)], [bx1 + Sd(58), by1 + Sd(2)], [bx1 + Sd(92), by1 - Sd(48)], [bx1 + Sd(92), by1 - Sd(120)], [bx1 + Sd(34), by0 - Sd(6)], [bx1, by0 + Sd(2)]];
  f.part(lid.map((q, i) => i === 3 ? [...q] : [...q, 1]), OAK({ fill: mix(P.wood, '#000', 0.12) }));
  for (let i = 0; i < 5; i++) f.flat(ell([bx1 + Sd(86) + (i % 2) * 4, by1 - Sd(116) + i * 8], 4, 3, 0, 6), '#1a120c');   // the gnawed corner
  f.line([[bx1 + Sd(8), by1 - Sd(6)], [bx1 + Sd(54), by1 - Sd(4)], [bx1 + Sd(84), by1 - Sd(50)]], 1.6, P.woodD, { op: 0.6 });
  f.raw('</g>');
  // bones and linen spilled at the foot: a femur, a jaw, finger bones
  const BL = { fill: P.bone, shadow: P.boneS, shade: 0.4, inkW: 1.1, inkHeavy: 1.4, cast: false, hatch: false, tex: 'mottle' + seed, texOp: 0.4 };
  f.part(limb([160, gy - 12], [236, gy - 6], 12, 12, { steps: 6 }), BL); for (const q of [[156, gy - 12], [240, gy - 6]]) f.part(ell(q, 9, 8, 0, 8), BL);
  f.part([[470, gy - 4], [490, gy - 24], [512, gy - 22], [518, gy - 8], [500, gy - 2]], BL); for (let i = 0; i < 4; i++) f.flat(ell([494 + i * 5, gy - 16], 1.6, 2.2, 0, 5), '#3a2e20');
  for (let i = 0; i < 5; i++) f.part(ell([118 + i * 12, gy - 4 - (i % 2) * 3], 5, 3, 0.3, 6), BL);
  // the bones the far end came down on
  for (const [a0, b0] of [[[Sx(150), gy - 30], [Sx(236), gy - 18]], [[Sx(176), gy - 12], [Sx(250), gy - 40]]]) { f.part(limb(a0, b0, 13, 12, { steps: 6 }), BL); for (const q of [a0, b0]) f.part(ell(q, 9, 8, 0, 8), BL); }
  f.bone('box');
  // ---- the rats, back to front: the candle rat behind on the far side, the one on top, the one in the box, the two in front
  // each rat: kit_IX_b.bigRat with its head on its own bone (o.split) and no course marks (o.clean); a tail bone each
  const one = (k, c, sc, an, o, tail) => {
    const T = 'rat_' + k + '_tail', Bn = 'rat_' + k, H = 'rat_' + k + '_head';
    f.joint(Bn, c, 'box').joint(T, add(c, rot([-sc * 0.5, sc * 0.04], an)), Bn).joint(H, add(c, rot([sc * 0.2, -sc * 0.04], an)), Bn);
    if (tail) { f.bone(T); X.ratTail(f, [add(c, rot([-sc * 0.48, sc * 0.03], an)), ...tail.map(([u, v]) => add(c, [u * sc, v * sc]))], sc * 0.055, { col: PINK, inkW: 1, inkH: 1.3 }); }
    const r = X.bigRat(f, FX, c, an, sc, Object.assign({ split: { body: Bn, head: H }, clean: true, cast: false }, o));
    return r;
  };
  // behind, on the box's far edge: the candle rat, up on its haunches, the stub crosswise in its teeth
  if (!alt) { const r = one(1, TR([Sx(236), by0 - Sd(30)]), 150 * Q, -0.18 + TA, { pose: 'strain', coat: 0.12, tone: 1.0, ha: -0.55 }, [[-0.7, 0.2], [-0.9, 0.55], [-1.05, 0.95]]);
    const m0 = r.HF([[0.39, 0.05]])[0], cd = rot([1, 0], -0.18 + TA - 0.55 - 1.4), cn = [-cd[1], cd[0]], L2 = 58 * Q, w2 = 6.5 * Q;
    const c0 = add(m0, mul(cd, -L2 * 0.4)), c1 = add(m0, mul(cd, L2 * 0.6));
    f.part([add(c0, mul(cn, w2)), add(c1, mul(cn, w2 * 0.9)), add(c1, mul(cn, -w2 * 0.9)), add(c0, mul(cn, -w2))].map(q => [...q, 1]), { fill: WAX, shadow: WAXD, shade: 0.38, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false });
    for (let i = 0; i < 2; i++) f.line([add(c1, add(mul(cd, -6 - i * 9), mul(cn, w2 * 0.8))), add(c1, add(mul(cd, -10 - i * 9), mul(cn, w2 * 1.9)))], 2, '#f4ead0', { op: 0.9 });
    const wick = add(c1, mul(cd, 4)); f.line([c1, wick], 1.6, '#1a120a');
    flame(f, add(wick, mul(cd, 3)), 30 * Q, 13 * Q, { lean: 0.05, glowOp: 0.22 });
    f.joint('candle', wick, 'rat_1_head'); }
  else one(1, TR([Sx(236), by0 - Sd(30)]), 140 * Q, -0.1 + TA, { pose: 'strain', coat: -1, tone: 0.8, ha: -0.3 }, [[-0.7, 0.2], [-0.9, 0.55], [-1.05, 0.95]]);   // (the second group: no candle)
  f.bone('box');
  // on top of the box, crouched, tail hanging over its front
  if (!alt) one(2, TR([Sx(350), by0 - Sd(30)]), 156 * Q, 0.06 + TA, { pose: 'claw', coat: -1, tone: 0.6, ha: 0.25 }, [[-0.78, 0.25], [-0.75, 0.6], [-0.68, 0.92]]);
  else one(2, TR([Sx(260), by0 - Sd(34)]), 160 * Q, 0.1 + TA, { pose: 'bite', coat: 0.72, tone: 0.7, ha: 0.45 }, [[-0.7, 0.3], [-0.6, 0.66], [-0.5, 1.0]]);
  f.bone('box');
  // peeking out of the open box, only the head and shoulders past the lid's edge
  { const r = one(3, TR([bx1 + Sd(22), by0 - Sd(2)]), 112 * Q, -0.08 + TA, { pose: 'claw', coat: alt ? -1 : 0.2, tone: 0.95, ha: alt ? -0.1 : 0.25 }, null); }
  f.bone('box');
  // the lid in front of the peeking rat's body (redrawn so it hides the rump)
  f.raw(TILT);
  f.part(lid.map((q, i) => i === 3 ? [...q] : [...q, 1]), OAK({ fill: mix(P.wood, '#000', 0.12) }));
  for (let i = 0; i < 5; i++) f.flat(ell([bx1 + Sd(86) + (i % 2) * 4, by1 - Sd(116) + i * 8], 4, 3, 0, 6), '#1a120c');
  f.raw('</g>');
  // the two in front on the floor, nosing forward
  one(4, [Sx(alt ? 196 : 176), gy - Sd(36)], 166 * Q, 0.02, { pose: alt ? 'bite' : 'claw', coat: -1, tone: 0.9, ha: alt ? 0.4 : 0.15 }, [[-0.75, 0.12], [-1.0, 0.04], [-1.12, -0.16]]);
  one(5, [Sx(alt ? 400 : 388), gy - Sd(32)], 150 * Q, -0.03, { pose: alt ? 'claw' : 'bite', coat: alt ? -1 : 0.8, tone: 0.65, ha: alt ? 0.1 : 0.35 }, [[-0.72, 0.14], [-0.95, 0.18], [-1.1, 0.04]]);
  f.bone('root');
  for (let i = 0; i < 9; i++) f.flat(ell([120 + i * 44, gy - 1 + (i % 2)], 1.8, 1.2, 0, 5), '#1a120c');   // droppings
  return f;
}


// ======================================================================================== OSSUARY GRUB (fight 2)
// Teaches ranks and defences: it strikes the rearmost hero (it tunnels under the company) and sinks into the bones for
// Block. A pale, fat, ringed worm the colour of old candle wax, rearing out of a heap of long bones and skulls it has
// burrowed through: a blunt eyeless head ending in a round sucker mouth, a ring of small bone-coloured teeth inside it,
// two long hooked chitin jaws either side curving in toward it; stiff bristles, the breathing holes along its side.
// Semi-monstrous, not gory. Two poses: reared (the rig) and sunk among the bones with only a ridge of back and the
// head's crown showing (Block; a separate key, ossuary_grub_sunk, delivered as full_sunk). Rig: heap (root, static,
// drawn behind and again in front), seg_1..seg_6 up the body, head, jaw_n / jaw_f. Motion: idle a slow ripple up the
// segments; attack dives and bursts out with the jaws open; cast sinks into the heap.
const BONEL = (f, o = {}) => Object.assign({ fill: P.bone, shadow: P.boneS, light: '#f0e6cc', shade: 0.42, inkW: 1.3, inkHeavy: 2.2, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.45, maxShade: 8 }, o);
// a long bone (femur-like) between a and b, knobbed ends
function longBone(f, a, b, w, o = {}) {
  const d = E.norm(sub(b, a)), n = [-d[1], d[0]], col = o.col || P.bone, kind = o.kind || 'whole';
  // tapered toward b (a rib or a shin end-on), or snapped at b with a jagged end, or a whole long bone, knobbed both ends
  const wb = kind === 'taper' ? w * 0.45 : w * 0.9;
  f.part(limb(a, b, w, wb, { steps: 6, p: [[0.5, 0.0, -0.12]], q: [[0.5, 0.0, -0.12]] }), BONEL(f, { fill: col }));
  const ends = kind === 'whole' ? [[a, -1], [b, 1]] : [[a, -1]];
  for (const [e, sg] of ends) { const k1 = add(e, mul(n, w * 0.45)), k2 = add(e, mul(n, -w * 0.4)); f.part(ell(k1, w * 0.62, w * 0.55, 0, 8), BONEL(f, { fill: col, maxShade: 3 })); f.part(ell(add(k2, mul(d, sg * w * 0.15)), w * 0.55, w * 0.5, 0, 8), BONEL(f, { fill: col, maxShade: 3 })); }
  if (kind === 'broken') { const j = [add(b, mul(n, wb * 0.5)), add(add(b, mul(d, w * 0.5)), mul(n, wb * 0.1)), add(b, mul(n, -wb * 0.15)), add(add(b, mul(d, w * 0.3)), mul(n, -wb * 0.5)), add(b, mul(n, -wb * 0.5))]; f.part(j, BONEL(f, { fill: col, maxShade: 2 })); f.flat(ell(b, wb * 0.25, wb * 0.35, ang(a, b), 6), '#3a2c1a', { op: 0.8 }); }
  f.line([lp(a, b, 0.15, -w * 0.25), lp(a, b, 0.85, -w * 0.2)], Math.max(1, w * 0.12), '#f4ecd4', { op: 0.55 });
}
// a skull seen in profile or three-quarter, facing ang (0 right): cranium, the socket, the cheek, the maxilla's teeth
function skullSide(f, c, r, a, o = {}) {
  const F = frame(c, a, r), col = o.col || P.bone;
  const cr = [[-0.95, 0.15], [-0.98, -0.3], [-0.72, -0.78], [-0.2, -1.0], [0.35, -0.92], [0.78, -0.6], [0.95, -0.15], [1.0, 0.25], [0.88, 0.5], [0.7, 0.62], [0.45, 0.6], [0.2, 0.7], [-0.2, 0.62], [-0.6, 0.55], [-0.88, 0.42]];
  const d = f.part(F(cr), BONEL(f, { fill: col, maxShade: r * 0.16, inkW: o.inkW ?? 1.5 }));
  X.clipDraw(f, d, () => { X.softTone(f, d, [[F([[-1, 0.0], [1, 0.0], [1, 0.8], [-1, 0.8]]), '#3a2e1e', 0.35, r * 0.1]]); });
  // the brow ridge over the socket, the socket deep and large, the temple's hollow and the cheek arch below it
  f.flat(F([[-0.42, -0.2], [-0.02, -0.28], [0.18, -0.08], [0.12, 0.22], [-0.2, 0.3], [-0.46, 0.12]]), '#5a4a32', { op: 0.55 });
  f.line(F([[-0.38, 0.32], [-0.05, 0.3], [0.3, 0.26], [0.45, 0.34]]), Math.max(2, r * 0.07), mix(col, '#fff4dc', 0.2));
  f.line(F([[-0.38, 0.38], [0.0, 0.37], [0.32, 0.33]]), Math.max(1.2, r * 0.03), INK, { op: 0.8 });
  f.flat(F([[0.3, -0.42], [0.66, -0.46], [0.8, -0.2], [0.7, 0.1], [0.4, 0.12], [0.24, -0.12]]), '#0c0806');     // the socket
  f.line(F([[0.22, -0.46], [0.5, -0.56], [0.78, -0.48]]), Math.max(2.4, r * 0.08), mix(col, '#fff4dc', 0.25));   // the brow
  if (o.glint) { f.flat(ell(F([[0.52, -0.16]])[0], r * 0.11, r * 0.09, 0, 8), '#3a1e08', { op: 0.9 }); f.flat(ell(F([[0.53, -0.17]])[0], r * 0.06, r * 0.05, 0, 6), o.glint); f.flat(ell(F([[0.5, -0.2]])[0], r * 0.02, r * 0.02, 0, 5), '#fff4c0'); }
  f.flat(F([[0.82, -0.02], [0.98, 0.08], [0.96, 0.3], [0.84, 0.32], [0.78, 0.14]]), '#0c0806');                // the nose hole
  f.flat(F([[0.44, 0.44], [0.98, 0.4], [0.96, 0.52], [0.44, 0.58]]), '#1a120a');                               // the gap behind the teeth
  f.line(F([[-0.6, -0.65], [-0.2, -0.86], [0.3, -0.82]]), Math.max(1.4, r * 0.035), '#f4ecd4', { op: 0.6 });          // the lit crown
  f.line(F([[-0.3, -0.98], [-0.25, -0.6], [-0.4, -0.3]]), Math.max(0.8, r * 0.015), INK, { op: 0.55 });               // a suture
  return F;
}
// the heap of bones it burrows in: back half (behind the body) or front half (over its base)
function boneHeap(f, cx, gy, w, h, front) {
  const sr = E.rng(f.o.seed * 13 + (front ? 7 : 3));
  if (!front) f.part([[cx - w, gy], [cx - w * 0.85, gy - h * 0.2], [cx - w * 0.62, gy - h * 0.32], [cx - w * 0.4, gy - h * 0.5], [cx - w * 0.12, gy - h * 0.46], [cx + w * 0.15, gy - h * 0.55], [cx + w * 0.45, gy - h * 0.4], [cx + w * 0.7, gy - h * 0.3], [cx + w * 0.9, gy - h * 0.12], [cx + w, gy]], { fill: '#3e3426', shadow: '#1e160e', shade: 0.4, inkW: 1.4, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.6 });
  const n = front ? 32 : 34;
  for (let i = 0; i < n; i++) {
    const t = sr(), x = cx - w * 0.9 + t * w * 1.8, ht = Math.sin(t * Math.PI) * h * (front ? 0.55 : 0.95), y = gy - sr() * ht - (front ? 2 : 6);
    if (front && Math.abs(x - cx) < w * 0.25 && y < gy - h * 0.25) continue;
    if (sr() < 0.25) skullSide(f, [x, y - 10], 18 + sr() * 10, (sr() - 0.5) * 1.6 + (sr() < 0.5 ? Math.PI : 0), { col: mix(P.bone, '#5e5442', sr() * 0.35) });
    else { const an = (sr() - 0.5) * 1.8, L = 60 + sr() * 70, a0 = [x - Math.cos(an) * L / 2, y - Math.sin(an) * L / 2], b0 = [x + Math.cos(an) * L / 2, y + Math.sin(an) * L / 2]; const kr = sr(); longBone(f, a0, b0, 9 + sr() * 4, { col: mix(P.bone, '#5e5442', sr() * 0.35), kind: kr < 0.35 ? 'taper' : kr < 0.65 ? 'broken' : 'whole' }); }
  }
}
// the grub's body along a spine of points (bottom to top) with widths: segment bands with ridges, waxy sheen,
// breathing holes, bristles; each band on its own bone seg_1..seg_n
function grubBody(f, C, W, o = {}) {
  const n = C.length - 1, WAXC = mix(WAX, '#c8b48a', 0.25), sr = E.rng(f.o.seed * 17);
  const look = { fill: WAXC, shadow: '#7a6648', light: '#fff6e0', shade: 0.36, tex: null, inkW: 1.6, inkHeavy: 3, maxShade: 9, cast: false };
  const sideOf = (i, k) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], d = E.norm(sub(b, a)); return add(C[i], mul([-d[1], d[0]], k * W[i] / 2)); };
  for (let i = 0; i < n; i++) {
    if (o.bones) f.bone('seg_' + (i + 1));
    const bulge = 1.08, m = lerp(C[i], C[i + 1], 0.5), d = E.norm(sub(C[i + 1], C[i])), nn = [-d[1], d[0]], wm = (W[i] + W[i + 1]) / 2 * bulge;
    const band = [sideOf(i, 1), add(m, mul(nn, wm / 2)), sideOf(i + 1, 1), add(C[i + 1], mul(d, W[i + 1] * 0.08)), sideOf(i + 1, -1), add(m, mul(nn, -wm / 2)), sideOf(i, -1), add(C[i], mul(d, -W[i] * 0.1))];
    const bd = f.part(band, look);
    X.clipDraw(f, bd, () => {
      const dk = (nn[0] * -f.L[0] + nn[1] * -f.L[1]) > 0 ? -1 : 1;   // the side away from the light
      X.softTone(f, bd, [[[add(m, add(mul(nn, dk * wm), mul(d, -wm))), add(m, add(mul(nn, dk * wm * 0.12), mul(d, -wm))), add(m, add(mul(nn, dk * wm * 0.12), mul(d, wm))), add(m, add(mul(nn, dk * wm), mul(d, wm)))], '#4a3a24', 0.5, wm * 0.14],
        [[add(m, add(mul(nn, dk * wm), mul(d, -wm))), add(m, add(mul(nn, dk * wm * 0.36), mul(d, -wm))), add(m, add(mul(nn, dk * wm * 0.36), mul(d, wm))), add(m, add(mul(nn, dk * wm), mul(d, wm)))], '#2a1e10', 0.35, wm * 0.06],
        [[add(m, mul(nn, wm * 0.45)), add(m, add(mul(nn, wm * 0.15), mul(d, -wm * 0.4))), add(m, add(mul(nn, wm * 0.1), mul(d, wm * 0.4)))], '#fffaf0', 0.35, wm * 0.06]]);
      for (let k = 0; k < 5; k++) { const u = (k - 2) * 0.2; f.line([add(lerp(C[i], C[i + 1], 0.2), mul(nn, u * wm)), add(lerp(C[i], C[i + 1], 0.5), mul(nn, u * wm * 1.06)), add(lerp(C[i], C[i + 1], 0.8), mul(nn, u * wm))], 1, '#8a7a5a', { op: 0.3 }); }
    });
    // the ridge between segments: a crease with the lip catching the light
    f.line([sideOf(i + 1, 1), add(C[i + 1], mul(d, W[i + 1] * 0.06)), sideOf(i + 1, -1)], Math.max(1.6, W[i + 1] * 0.035), '#3a2c1a', { op: 0.75 });
    f.line([add(sideOf(i + 1, 0.9), mul(d, 3)), add(C[i + 1], mul(d, W[i + 1] * 0.06 + 3)), add(sideOf(i + 1, -0.6), mul(d, 3))], Math.max(1, W[i + 1] * 0.02), '#fff6e0', { op: 0.5 });
    // a breathing hole on the near side, and a few stiff bristles
    if (i % 2 === 0) { const sp = add(m, mul(nn, -wm * 0.3)); f.flat(ell(sp, wm * 0.018, wm * 0.03, ang(C[i], C[i + 1]), 8), '#4a3622', { op: 0.8 }); f.line(ell(sp, wm * 0.03, wm * 0.045, ang(C[i], C[i + 1]), 8).concat([add(sp, rot([wm * 0.03, 0], ang(C[i], C[i + 1])))]), 0.9, '#8a7656', { op: 0.6 }); }
    for (let k = 0; k < 3; k++) { const q = add(m, mul(nn, (sr() < 0.5 ? 1 : -1) * wm * (0.42 + sr() * 0.06))), out = E.norm(sub(q, m)); f.line([q, add(q, rot(mul(out, 10 + sr() * 10), (sr() - 0.5) * 0.6))], 1.2, '#5a4a32', { op: 0.85 }); }
  }
}
// the worm's head: from the neck n along direction a, length L; a blunt ringed dome flaring to a round sucker mouth
// seen three-quarter, teeth round its throat, jaws hooked either side (on their own bones when o.jaws)
const FLESH = (f, o = {}) => Object.assign({ fill: mix(WAX, '#c8b48a', 0.3), shadow: '#6a5a3e', light: '#fff6e0', shade: 0.42, inkW: 1.6, inkHeavy: 3, cast: false, tex: 'mottle' + f.o.seed, texOp: 0.12, maxShade: 7 }, o);
// a hooked chitin jaw from a base (b0, b1) out to its tip, bowed by `bend` (px, + bows to the left of its run) so it
// curves in toward the mouth, two teeth on its inner edge
function hook(f, b0, b1, tip, col, bend = 0) {
  const bm = lerp(b0, b1, 0.5), d = E.norm(sub(tip, bm)), n = [-d[1], d[0]], L = E.len(sub(tip, bm));
  const at = (t, w) => add(add(lerp(bm, tip, t), mul(n, bend * Math.sin(t * Math.PI))), mul(n, w));
  const w0 = E.len(sub(b1, b0)) / 2, pts = [b0];
  for (const t of [0.25, 0.5, 0.75, 0.92]) pts.push(at(t, w0 * (1 - t) * 1.1 + 1.5));
  pts.push(tip);
  for (const t of [0.92, 0.75, 0.5, 0.25]) pts.push(at(t, -w0 * (1 - t) * 0.8 - 1));
  pts.push(b1);
  f.part(pts, { fill: col, shadow: '#1a0e06', light: '#c8a070', shade: 0.42, inkW: 1.3, cast: false, hatch: false });
  f.line([at(0.15, w0 * 0.5), at(0.5, w0 * 0.35), at(0.85, w0 * 0.1)], 1.2, '#d8b080', { op: 0.55 });
  for (const t of [0.35, 0.55]) f.line([at(t, -w0 * (1 - t) * 0.8), at(t + 0.04, -w0 * (1 - t) * 0.8 - L * 0.06)], 1.6, '#1a0e06');
}
function wormHead(f, n, a, L, o = {}) {
  const F = frame(n, a, L / 100);
  const hd = f.part(F([[-8, -50], [22, -54], [50, -50], [74, -44], [92, -34], [102, -6], [100, 22], [90, 40], [70, 48], [42, 52], [14, 54], [-8, 50]]), FLESH(f, { maxShade: 9 }));
  X.clipDraw(f, hd, () => {
    X.softTone(f, hd, [[F([[-20, 16], [110, 16], [110, 70], [-20, 70]]), '#4a3a24', 0.45, L * 0.1], [F([[0, -40], [70, -44], [60, -24], [0, -22]]), '#fffaf0', 0.35, L * 0.06]]);
    for (const u of [24, 50, 74]) f.line(F([[u, -60], [u + 5, 0], [u, 60]]), Math.max(1.6, L * 0.02), '#3a2c1a', { op: 0.7 });
    for (const u of [28, 56]) f.line(F([[u + 2, -50], [u + 6, -20]]), Math.max(1, L * 0.012), '#fff6e0', { op: 0.5 });
  });
  // stiff bristles over the crown
  for (let k = 0; k < 7; k++) { const u = 8 + k * 11, q = F([[u, -50 - (k % 2) * 2]])[0], t = F([[u + 6, -62 - (k % 3) * 3]])[0]; f.line([q, t], 1.2, '#5a4a32', { op: 0.85 }); }
  // the sucker mouth: a fleshy lip ring facing forward and down, dark inside, small bone teeth round the throat
  const mc = F([[102, 8]])[0], rx = L * (o.open ? 0.17 : 0.1), ry = L * 0.4;
  f.part(ell(mc, rx, ry, a, 18), { fill: PINK, shadow: PINKD, light: PINKL, shade: 0.4, inkW: 1.5, inkHeavy: 2.4, cast: false, hatch: false, maxShade: 4 });
  f.flat(ell(add(mc, rot([L * 0.02, 0], a)), rx * 0.66, ry * 0.74, a, 18), '#1e0c08');
  f.flat(ell(add(mc, rot([L * 0.04, 0], a)), rx * 0.36, ry * 0.42, a, 14), '#0a0403');
  for (let k = 0; k < 14; k++) { const t = k / 14 * Math.PI * 2, e = (tt, r) => add(mc, rot([Math.cos(tt) * rx * r + L * 0.02, Math.sin(tt) * ry * r], a)); f.flat([e(t - 0.13, 0.72), e(t + 0.13, 0.72), e(t, 0.46)], '#e8dcc0'); }
  f.line(ell(mc, rx * 0.9, ry * 0.92, a, 18).slice(4, 13), Math.max(1.2, L * 0.012), PINKL, { op: 0.6 });
  // the jaws: a hooked chitin pick either side of the mouth (far one above, near one below), opening on the attack
  if (o.jaws) f.bone('jaw_f');
  hook(f, F([[80, -40]])[0], F([[96, -26]])[0], F([[150, o.open ? -46 : -22]])[0], '#4a3018', -14);
  if (o.jaws) f.bone('jaw_n');
  hook(f, F([[82, 46]])[0], F([[98, 32]])[0], F([[152, o.open ? 56 : 30]])[0], '#6a4622', 14);
  return F;
}
function ossuaryGrub(sunk) {
  const [CW, CH] = TIERS.small, seed = sunk ? 9712 : 9702;
  const f = fig(seed, CH, { grimeY: 680 });
  const gy = f.o.groundY, cx = 262;
  f.joint('heap', [cx, gy - 20]);
  f.flat(ell([cx, gy + 2], 250, 9, 0, 20), '#140e0a', { op: 0.45 });
  f.bone('heap');
  boneHeap(f, cx, gy, 240, sunk ? 140 : 190, false);
  if (!sunk) {
    // the spine of the reared body: up out of the heap, curving forward, the head bent down toward the front
    const C = [[cx - 30, gy - 60], [cx - 52, gy - 150], [cx - 40, gy - 240], [cx + 0, gy - 312], [cx + 50, gy - 358], [cx + 100, gy - 374], [cx + 140, gy - 362]];
    const W = [176, 168, 154, 138, 122, 108, 100];
    let prev = 'heap'; for (let i = 0; i < C.length - 1; i++) { f.joint('seg_' + (i + 1), C[i], prev); prev = 'seg_' + (i + 1); }
    const NK = C[C.length - 1], HA = ang(C[C.length - 2], NK) + 0.3, HF = frame(NK, HA, 1.18);
    f.joint('head', NK, prev).joint('jaw_f', HF([[88, -33]])[0], 'head').joint('jaw_n', HF([[90, 39]])[0], 'head');
    // the burrow it came up through: a black hole in the heap round its base
    f.flat(ell([cx - 30, gy - 58], 118, 30, -0.05, 20), '#0a0705'); f.line(ell([cx - 30, gy - 58], 118, 30, -0.05, 20).slice(10, 20), 2, '#3a2c1a', { op: 0.8 });
    grubBody(f, C, W, { bones: true });
    f.bone('seg_1'); for (let i = 0; i < 14; i++) { const q = [cx - 100 + (i * 37) % 150, gy - 70 - (i * 23) % 90]; f.flat(ell(q, 4 + (i % 3) * 2, 2.5, 0.3, 6), '#4a3a24', { op: 0.6 }); }
    // the tiny legs under the forepart, three pairs of stubby hooks
    f.bone('seg_6');
    for (let k = 0; k < 3; k++) { const q = lerp(C[4], C[6], 0.2 + k * 0.3), d = E.norm(sub(C[6], C[4])), dn = [d[1], -d[0]], b0 = add(q, mul(dn, -W[5] * 0.42)); for (const sg of [0, 1]) { const b1 = add(b0, add(mul(dn, -16), mul(d, sg * 8 - 4))), b2 = add(b1, [6, 10]); f.part(limb(b0, b1, 9, 7, { steps: 3 }), { fill: '#8a6a40', shadow: '#3a2814', shade: 0.4, inkW: 1, cast: false }); f.line([b1, b2], 3, '#5a4022'); } }
    f.bone('head');
    wormHead(f, NK, HA, 118, { jaws: true, open: true });
  } else {
    // sunk: a ridge of back curving through the bones and the head low at the front, its toothed mouth and one jaw
    // breaking through the heap so it still reads as the grub (drawn after the heap's front, below)
    const C = [[cx - 150, gy - 60], [cx - 80, gy - 98], [cx, gy - 112], [cx + 70, gy - 100], [cx + 120, gy - 82]];
    const W = [70, 96, 108, 100, 86];
    let prev = 'heap'; for (let i = 0; i < C.length - 1; i++) { f.joint('seg_' + (i + 1), C[i], prev); prev = 'seg_' + (i + 1); }
    f.joint('head', C[C.length - 1], prev);
    grubBody(f, C, W, { bones: true });
  }
  f.bone('heap');
  boneHeap(f, cx, gy, 250, sunk ? 120 : 150, true);
  // a few long bones lying across the body's foot, so it comes out of the pile rather than standing on it
  if (!sunk) for (const [a0, b0, w, kd] of [[[cx - 140, gy - 92], [cx + 30, gy - 62], 13, 'whole'], [[cx + 60, gy - 104], [cx - 60, gy - 46], 12, 'broken'], [[cx - 160, gy - 50], [cx - 10, gy - 96], 11, 'taper'], [[cx + 74, gy - 44], [cx - 40, gy - 82], 11, 'whole'], [[cx - 100, gy - 120], [cx - 20, gy - 70], 10, 'broken']]) longBone(f, a0, b0, w, { kind: kd, col: mix(P.bone, '#5e5442', 0.15) });
  if (sunk) { f.bone('head'); wormHead(f, [cx + 112, gy - 96], 0.15, 92, {}); }
  // dust and splinters thrown up round the heap's foot
  for (let i = 0; i < 18; i++) f.flat(ell([cx - 220 + i * 26, gy - 2 + (i % 3)], 3 + (i % 4), 1.8, 0, 6), '#4a3c2a', { op: 0.7 });
  return f;
}


// ======================================================================================== UNDERCROFT BATS (fight 3)
// A light support foe that hits everyone a little. A small swirl of brown pipistrelles, round-eared and soft-furred,
// more mouse than demon; wings with the finger bones showing through a warm umber membrane, all on the wing in one
// tight loop so the cluster reads as one unit in a rank. No glowing eyes; one has a moth in its mouth. Unlike the
// Pyre's Belfry Bats: small, brown, round, no fire, no ragged black. Rig: swirl (root, empty); bat_k bodies;
// bat_k_wing_n / bat_k_wing_f. Motion: idle the swirl circles; attack it dives; cast they shriek (mouths open).
const BFUR = (f, o = {}) => Object.assign({ fill: '#8a6646', shadow: '#24180e', light: '#b89470', shade: 0.42, tex: 'fur' + f.o.seed, texOp: 0.5, inkW: 1.8, inkHeavy: 3, maxShade: 8, cast: false }, o);
const MEMB = '#3e2a1e', MEMBD = '#140a06', BONEW = '#1a0e08';   // membranes near black-brown, darker than the fur
// a round-eared bat face: c the face centre, r its size, a tilt, o.open mouth, o.moth
// a bat's head in profile, facing +x (toward the heroes once flipped): round skull, a short pug snout, the big
// round ear rising off the back of the head with its ridges, one beady eye; o.open the mouth open with its fangs
function batHeadSide(f, c, r, a, o = {}) {
  const F = frame(c, a, r);
  f.part(F([[-0.3, -0.32], [-0.42, -0.92], [-0.12, -0.98], [0.2, -0.62], [0.12, -0.42]]), BFUR(f, { fill: '#7a5638', tex: null, inkW: 1.5, maxShade: 3 }));   // the ear
  f.flat(F([[-0.18, -0.44], [-0.3, -0.84], [-0.12, -0.88], [0.08, -0.62], [0.06, -0.46]]), '#2a160c', { op: 0.75 });
  f.line(F([[-0.12, -0.56], [-0.26, -0.82]]), 1, '#b08a6a', { op: 0.6 });
  const hd = f.part(F([[-0.62, 0.0], [-0.56, -0.4], [-0.2, -0.6], [0.3, -0.54], [0.62, -0.3], [0.9, -0.12], [1.0, 0.08], [0.9, 0.3], [0.56, 0.42], [0.1, 0.5], [-0.36, 0.42]]), BFUR(f, { maxShade: r * 0.2 }));
  X.clipDraw(f, hd, () => { for (let i = 0; i < 10; i++) { const q = [-0.5 + (i % 5) * 0.2, -0.36 + Math.floor(i / 5) * 0.4]; f.line(F([q, [q[0] - 0.12, q[1] + 0.1]]), 1, '#2a1a10', { op: 0.5 }); } });
  X.clipDraw(f, hd, () => { X.softTone(f, hd, [[F([[-0.7, 0.1], [1.0, 0.1], [1.0, 0.6], [-0.7, 0.6]]), '#1a0e06', 0.5, r * 0.12], [F([[-0.7, -0.6], [-0.3, -0.6], [-0.3, 0.6], [-0.7, 0.6]]), '#1a0e06', 0.3, r * 0.1]]); for (let i = 0; i < 6; i++) f.line(F([[-0.4 + i * 0.16, 0.2], [-0.48 + i * 0.16, 0.44]]), 1, '#1a0e06', { op: 0.5 }); });   // shadow under the jaw and at the back of the head
  f.part(F([[0.62, -0.22], [0.94, -0.14], [1.04, 0.06], [0.92, 0.24], [0.64, 0.2]]), BFUR(f, { fill: '#5a3e2a', tex: null, maxShade: 2, inkW: 1 }));   // the snout
  f.flat(F([[0.96, -0.04], [1.02, 0.02], [0.96, 0.06]]), '#140a06');                                                                                      // the nostril
  const ey = F([[0.42, -0.14]])[0]; f.flat(ell(ey, r * 0.12, r * 0.1, a, 8), '#0a0604'); f.flat(ell(add(ey, [r * 0.03, -r * 0.03]), r * 0.04, r * 0.04, 0, 5), '#d8c8b0', { op: 0.85 });
  if (o.open) { f.flat(F([[0.5, 0.24], [0.94, 0.26], [0.86, 0.56], [0.5, 0.44]]), '#2a0e0a'); f.flat(F([[0.82, 0.26], [0.76, 0.26], [0.8, 0.44]]), '#f0e8d8'); f.flat(F([[0.62, 0.44], [0.58, 0.32], [0.66, 0.32]]), '#f0e8d8'); }
  else f.line(F([[0.5, 0.3], [0.9, 0.26]]), 1, '#140a06');
  if (o.moth) { const m = F([[1.0, 0.36]])[0], MF = frame(m, a + 0.3, r * 0.55);
    for (const sg of [-1, 1]) f.part(MF([[0, 0], [sg * 0.9, -0.5], [sg * 1.3, -0.1], [sg * 1.0, 0.35], [sg * 0.3, 0.2]]), { fill: '#5a4834', shadow: '#1e160e', shade: 0.4, inkW: 1.1, inkHeavy: 1.3, cast: false, hatch: false });
    f.line(MF([[0, -0.1], [0, 0.5]]), 2.2, '#4a3a24'); }
  return F;
}
function batHead(f, c, r, a, o = {}) {
  // turned three-quarter toward +x (the heroes, once flipped): the far half squeezed, the face slid toward the near side
  const t = o.turn || 0, F0 = frame(c, a, r), F = (pts) => F0(pts.map(([x, y, z]) => [(x < 0 ? x * (1 - 0.35 * t) : x * (1 - 0.08 * t)) + 0.16 * t * (1 - Math.min(1, Math.abs(x))), y, z]));
  for (const sg of [-1, 1]) { const e = F([[sg * 0.25, -0.5], [sg * 0.55, -1.3], [sg * 0.95, -1.45], [sg * 1.12, -1.1], [sg * 0.95, -0.45], [sg * 0.6, -0.2]]); f.part(e, BFUR(f, { fill: '#8a6448', tex: null, inkW: 1.1, maxShade: 3 })); f.flat(F([[sg * 0.4, -0.5], [sg * 0.62, -1.15], [sg * 0.92, -1.28], [sg * 1.0, -1.0], [sg * 0.82, -0.5]]), '#3a2418', { op: 0.75 }); f.line(F([[sg * 0.5, -0.7], [sg * 0.78, -1.1]]), 1, '#b08a6a', { op: 0.6 }); }
  const hd = f.part(F([[-0.72, -0.1], [-0.6, -0.55], [-0.2, -0.75], [0.2, -0.75], [0.6, -0.55], [0.72, -0.1], [0.55, 0.35], [0.22, 0.6], [-0.22, 0.6], [-0.55, 0.35]]), BFUR(f, { maxShade: r * 0.2 }));
  X.clipDraw(f, hd, () => { for (let i = 0; i < 14; i++) { const q = [-0.6 + (i % 7) * 0.2, -0.5 + Math.floor(i / 7) * 0.4]; f.line(F([q, [q[0] * 1.1, q[1] + 0.16]]), 1, '#2a1a10', { op: 0.5 }); } });
  f.part(F([[-0.24, 0.12], [0.24, 0.12], [0.3, 0.42], [0.0, 0.58], [-0.3, 0.42]]), BFUR(f, { fill: '#5a3e2a', tex: null, maxShade: 2, inkW: 1 }));   // the snout
  f.flat(F([[-0.1, 0.22], [-0.03, 0.2], [-0.05, 0.28]]), '#140a06'); f.flat(F([[0.1, 0.22], [0.03, 0.2], [0.05, 0.28]]), '#140a06');
  for (const sg of [-1, 1]) { const ey = F([[sg * 0.3, -0.12]])[0]; f.flat(ell(ey, r * 0.11, r * 0.1, 0, 8), '#0a0604'); f.flat(ell(add(ey, [r * 0.03, -r * 0.03]), r * 0.035, r * 0.035, 0, 5), '#d8c8b0', { op: 0.85 }); }
  if (o.open) { f.flat(F([[-0.24, 0.44], [0.24, 0.44], [0.16, 0.8], [-0.16, 0.8]]), '#2a0e0a'); for (const sg of [-1, 1]) f.flat(F([[sg * 0.18, 0.44], [sg * 0.12, 0.44], [sg * 0.15, 0.6]]), '#f0e8d8'); }
  else f.line(F([[-0.18, 0.48], [0, 0.52], [0.18, 0.48]]), 1, '#140a06');
  if (o.moth) { const m = F([[0.05, 0.62]])[0], MF = frame(m, a + 0.3, r * 0.55);
    for (const sg of [-1, 1]) f.part(MF([[0, 0], [sg * 0.9, -0.5], [sg * 1.3, -0.1], [sg * 1.0, 0.35], [sg * 0.3, 0.2]]), { fill: '#c8b48a', shadow: '#6a5a3a', shade: 0.4, inkW: 0.9, inkHeavy: 1, cast: false, hatch: false });
    for (const sg of [-1, 1]) f.flat(ell(MF([[sg * 0.75, -0.08]])[0], r * 0.08, r * 0.06, 0, 6), '#5a4a30'); f.line(MF([[0, -0.1], [0, 0.5]]), 2.2, '#4a3a24'); }
}
// a membrane wing: shoulder S, elbow E, wrist Wr, finger tips T[0..3] (2nd to 5th), the foot H. Four finger bones fan
// from the wrist; between each pair of tips the trailing edge is a concave scallop (a quarter of the gap inward); the
// membrane a translucent umber so overlaps show, darker along each bone, a bone-pale rim along the leading edge
function batWing(f, S, Ee, Wr, T, Hf, o = {}) {
  const sc = o.sc ?? 0.25, mem = [S, Ee, Wr, T[0]];
  const scallop = (a, b) => { const mm = lerp(a, b, 0.5), inw = mul(E.norm(sub(Wr, mm)), E.len(sub(b, a)) * sc); for (const t of [0.25, 0.5, 0.75]) mem.push(add(lerp(a, b, t), mul(inw, Math.sin(t * Math.PI)))); mem.push(b); };
  for (let i = 1; i < T.length; i++) scallop(T[i - 1], T[i]);
  scallop(T[T.length - 1], Hf); mem.push(lerp(Hf, S, 0.5));
  const d = f.part(mem, { fill: mix(o.far ? mix(MEMB, '#000', 0.3) : MEMB, '#4a4038', o.haze || 0), shadow: MEMBD, light: '#7a5a40', shade: 0.25, inkW: 1.6, inkHeavy: 2.2, maxShade: 5, cast: false, hatch: false, opacity: 0.92, k: 0.6 });
  X.clipDraw(f, d, () => {
    X.softTone(f, d, [[[S, Ee, lerp(Ee, Wr, 0.5), lerp(Hf, Wr, 0.4), Hf], '#0a0402', 0.55, 10]]);
    for (let i = 1; i < 8; i++) { const q = lerp(S, Hf, i / 8), q2 = lerp(q, Wr, 0.28); f.line([q, q2], 1, '#000', { op: 0.4 }); }   // hatching along the root of the membrane
    for (const t of T) f.line([Wr, t], Math.max(3, (o.w ?? 4.5) * 1.5), '#3a2214', { op: 0.35 });   // the darker band along each bone
    f.line([S, Ee, Wr], Math.max(4, (o.w ?? 4.5) * 1.6), '#3a2214', { op: 0.3 });
  });
  f.line([S, Ee, Wr], Math.max(2.5, o.w ?? 4.5), BONEW); f.line([add(S, [0, -1.5]), add(Ee, [0, -1.5]), add(Wr, [0, -1.5])], 1.5, '#d8ccaa', { op: o.far ? 0.35 : 0.7 });   // rim light
  for (const t of T) f.line([Wr, t], 2.5, BONEW);
  f.part(ell(Wr, 4, 3.5, 0, 6), BFUR(f, { fill: '#5a3e2a', tex: null, maxShade: 1, inkW: 0.9 }));
  f.line([Wr, add(Wr, rot([7, 0], ang(Ee, Wr) - 1.2))], 2, '#2a1a10');   // the thumb's claw
}
// a flying bat seen from below: c body centre, s size (wingspan ~ 2.6 s), wings up or down by phase u (-1 .. 1)
function flyBat(f, k, c, s, a, u, o = {}) {
  const F = frame(c, a, s), side = sg => {
    const q = sg < 0 ? (o.farK ?? 0.82) : 1, S = F([[sg * 0.18, -0.2]])[0], Ee = F([[sg * 0.62 * q, -0.38 - u * 0.3]])[0], Wr = F([[sg * 1.0 * q, -0.16 - u * 0.62]])[0];
    const T = [F([[sg * 1.3 * q, -0.66 - u * 0.78]])[0], F([[sg * 1.46 * q, -0.1 - u * 0.62]])[0], F([[sg * 1.24 * q, 0.34 - u * 0.36]])[0], F([[sg * 0.84 * q, 0.52 - u * 0.12]])[0]], Hf = F([[sg * 0.16, 0.5]])[0];
    return { S, Ee, Wr, T, Hf };
  };
  f.joint('bat_' + k, c, 'swirl').joint('bat_' + k + '_wing_f', F([[-0.18, -0.2]])[0], 'bat_' + k).joint('bat_' + k + '_wing_n', F([[0.18, -0.2]])[0], 'bat_' + k);
  f.bone('bat_' + k + '_wing_f'); { const w = side(-1); batWing(f, w.S, w.Ee, w.Wr, w.T, w.Hf, { far: true, w: s * 0.06 }); }
  f.bone('bat_' + k);
  const bd = f.part(F([[-0.2, -0.32], [0.2, -0.32], [0.26, 0.05], [0.18, 0.42], [0.0, 0.55], [-0.18, 0.42], [-0.26, 0.05]]), BFUR(f, { maxShade: s * 0.06 }));
  X.clipDraw(f, bd, () => { X.softTone(f, bd, [[F([[-0.3, 0.1], [0.3, 0.1], [0.3, 0.6], [-0.3, 0.6]]), '#c8a880', 0.35, s * 0.05]]); for (let i = 0; i < 16; i++) { const q = [-0.18 + (i % 4) * 0.12, -0.2 + Math.floor(i / 4) * 0.16]; f.line(F([q, [q[0] * 1.05, q[1] + 0.1]]), 1, '#2a1a10', { op: 0.45 }); } });
  for (const sg of [-1, 1]) { const ft = F([[sg * 0.12, 0.52]])[0]; f.line([ft, add(ft, rot([sg * 4, 9], a))], 2, '#2a1a10'); }
  f.line([F([[0, 0.55]])[0], F([[0.02, 0.78]])[0], F([[-0.04, 0.9]])[0]], 1.6, MEMBD);   // the tail in its membrane
  if (o.side) batHeadSide(f, F([[0.14, -0.5]])[0], s * 0.32, a * 0.4 - 0.1, o);   // the head in profile toward the heroes, leading
  else batHead(f, F([[0.12 * (o.turn || 0), -0.5]])[0], s * 0.3, a, o);
  f.bone('bat_' + k + '_wing_n'); { const w = side(1); batWing(f, w.S, w.Ee, w.Wr, w.T, w.Hf, { w: s * 0.06 }); }
}
// a bat flying toward +x (the heroes, once flipped), three-quarter from the side: the body long and level, the head
// at its front end, the near wing at full span in front of the body, the far wing half span behind it and darker; u
// the wingbeat (1 up, 0 mid-stroke back, -1 down); a the body's tilt; o.haze for the ones at the back of the loop
function flyBatSide(f, k, c, s, a, u, o = {}) {
  const F = frame(c, a, s), hz = o.haze || 0, HZ = (col) => mix(col, '#4a4038', hz);
  const S = F([[0.16, -0.16]])[0], Sf = F([[0.1, -0.2]])[0], Hf = F([[-0.34, 0.02]])[0];
  const wing = (Sh, ang0, sc) => {
    const D = rot([1, 0], ang0), Ee = add(Sh, add(mul(D, 0.42 * s * sc), mul(rot(D, Math.PI / 2), 0.08 * s * sc))), Wr = add(Sh, mul(D, 0.84 * s * sc));
    const back = E.norm(sub(Hf, Wr)), T = [0, 1, 2, 3].map(i => add(Wr, mul(E.norm(lerp(D, back, 0.12 + i * 0.26)), [0.72, 0.84, 0.72, 0.56][i] * s * sc)));
    return { Ee, Wr, T };
  };
  const ang = (uu) => a + (uu >= 0 ? -1.75 - (1 - uu) * 0.6 : -2.35 + uu * 2.53);   // up, back-and-up, down and a little forward
  f.joint('bat_' + k, c, 'swirl').joint('bat_' + k + '_wing_f', Sf, 'bat_' + k).joint('bat_' + k + '_wing_n', S, 'bat_' + k);
  // the far wing: behind the body, half span, a beat behind the near one, darker
  f.bone('bat_' + k + '_wing_f');
  { const w = wing(Sf, ang(Math.min(1, u + 0.25)) - 0.15, 0.55); batWing(f, Sf, w.Ee, w.Wr, w.T, Hf, { far: true, w: s * 0.05, haze: hz }); }
  f.bone('bat_' + k);
  // the tail membrane between the tucked legs at the back of the body
  f.part(F([[-0.38, -0.02], [-0.7, 0.1], [-0.62, 0.24], [-0.36, 0.16]]), { fill: HZ(MEMB), shadow: MEMBD, shade: 0.3, inkW: 1.4, inkHeavy: 1.8, cast: false, hatch: false, maxShade: 3 });
  for (const q of [[-0.5, 0.14], [-0.56, 0.2]]) f.line([F([[-0.34, 0.1]])[0], F([q])[0]], 2, BONEW);
  // the body: a long, level, furred oval, the belly paler
  const bd = f.part(F([[0.42, -0.06], [0.3, -0.2], [0.0, -0.24], [-0.3, -0.18], [-0.46, -0.02], [-0.36, 0.14], [0.0, 0.2], [0.3, 0.16]]), BFUR(f, { fill: HZ('#8a6646'), maxShade: s * 0.06 }));
  X.clipDraw(f, bd, () => { X.softTone(f, bd, [[F([[-0.5, -0.3], [0.5, -0.3], [0.5, -0.12], [-0.5, -0.12]]), '#e0c098', 0.35, s * 0.04], [F([[-0.5, 0.02], [0.5, 0.02], [0.5, 0.3], [-0.5, 0.3]]), '#1a0e06', 0.5, s * 0.05], [F([[-0.5, -0.3], [-0.2, -0.3], [-0.2, 0.3], [-0.5, 0.3]]), '#1a0e06', 0.3, s * 0.05]]);
    for (let i = 0; i < 12; i++) { const x = -0.4 + i * 0.07; f.line(F([[x, 0.02 + (i % 2) * 0.02], [x - 0.05, 0.2]]), 1, '#1a0e06', { op: 0.5 }); }   // hatch under the belly
    f.flat(F([[0.24, -0.2], [0.04, -0.22], [-0.1, -0.08], [0.1, 0.0], [0.26, -0.08]]), '#1a0e06', { op: 0.35 });   // the wing's shadow where it joins
    for (let i = 0; i < 14; i++) { const q = [-0.36 + (i % 7) * 0.11, -0.14 + Math.floor(i / 7) * 0.14]; f.line(F([q, [q[0] - 0.08, q[1] + 0.04]]), 1, '#2a1a10', { op: 0.45 }); } });
  batHeadSide(f, F([[0.5, -0.08]])[0], s * 0.27, a, o);
  // the near wing: full span, in front of the body
  f.bone('bat_' + k + '_wing_n');
  { const w = wing(S, ang(u), 1); batWing(f, S, w.Ee, w.Wr, w.T, F([[-0.3, 0.06]])[0], { w: s * 0.06, haze: hz }); }
}
function undercroftBats() {
  const [CW, CH] = TIERS.small, seed = 9703;
  const f = fig(seed, CH, { grimeY: 900 });
  const gy = f.o.groundY, mid = [300, gy - 300];
  f.joint('swirl', mid);
  // one open loop of bats flying at the heroes, back to front: the back ones three-quarter size and hazier, the near
  // ones big; two wings-up, two mid-stroke, two down-stroke
  f.bone('swirl'); flyBatSide(f, 2, [324, gy - 460], 78, 0.12, 1.0, { haze: 0.35 });
  f.bone('swirl'); flyBatSide(f, 3, [172, gy - 399], 80, -0.1, 0.0, { haze: 0.3 });
  f.bone('swirl'); flyBatSide(f, 4, [436, gy - 388], 92, 0.18, -1.0, { haze: 0.15, moth: true });
  f.bone('swirl'); flyBatSide(f, 6, [444, gy - 212], 104, -0.12, 1.0, {});
  f.bone('swirl'); flyBatSide(f, 5, [156, gy - 220], 106, 0.1, -1.0, { open: true });
  f.bone('swirl'); flyBatSide(f, 1, [300, gy - 300], 118, -0.05, 0.0, { open: true });
  return f;
}


function chainLinks(f, A, Bp, link, col = '#5a4a30') {
  const L = E.len(sub(Bp, A)), n = Math.max(2, Math.round(L / (link * 1.55))), an = ang(A, Bp);
  for (let i = 0; i < n; i++) { const c = lerp(A, Bp, (i + 0.5) / n), side = i % 2 === 0, e = ell(c, link * 0.95, side ? link * 0.55 : link * 0.18, an, 12);
    f.line(e.concat([e[0]]), link * 0.5, INK); f.line(e.concat([e[0]]), link * 0.26, side ? col : mix(col, '#000', 0.3)); if (side) f.line([add(c, rot([-link * 0.5, -link * 0.35], an)), add(c, rot([link * 0.2, -link * 0.45], an))], 1, '#c8a870', { op: 0.6 }); }
}

// ======================================================================================== THE VOTIVE SKULL (fight 3)
// The course lesson: it cannot be burned (it is fire) and lights itself again every round unless it is Soaked. Cole's
// direction (2026-12-03): the old Candle Wraith's idea (a skull with candles melting on its head, hovering on flames) made
// into the crypt's own: a reliquary skull someone set votive candles on, generation after generation, until the wax
// buried its crown and the flames took it up. Grim, not cute: a big skull in three-quarter, jaw hanging a little open,
// embers deep in the sockets; four candles of different heights burning on its crown, wax run down over the brow and
// cheek in thick runs and hanging off the jaw in long threads; beneath it no body, a ragged fire it rides on, streaming
// back and down, soot rising. A length of the old lamp's chain still hangs from the back of the skull. The water
// weakness: cold beads sweating on the skull's shaded underside. Rig: skull (root), jaw, candles, fire, mane.
const WAXO = '#f2d68c', WAXOD = '#a07c3c';   // creamy, warmer than the bone
function waxRun(f, top, L, w, a = 0, o = {}) {
  // a drip of wax from `top` down (bent by a): thin where it leaves its source, running down, swelling at its end into a
  // teardrop bead (art review: taper at the origin, bead at the tip)
  const d = rot([0, 1], a), n = [-d[1], d[0]], wb = (t) => Math.sin(t * 7 + L) * w * 0.06, at = (t, k) => add(add(top, mul(d, L * t)), mul(n, k + wb(t)));
  const pts = [at(0, -w * 0.36), at(0.3, -w * 0.26), at(0.62, -w * 0.28), at(0.78, -w * 0.46), [...at(0.92, -w * 0.52), 1], [...at(1.04, 0), 1], [...at(0.92, w * 0.52), 1], at(0.78, w * 0.46), at(0.62, w * 0.26), at(0.3, w * 0.24), at(0, w * 0.36)];
  f.part(pts, { fill: o.col || WAXO, shadow: WAXOD, light: '#fff8e4', shade: 0.4, inkW: 1.1, inkHeavy: 1.5, maxShade: 3, cast: false, hatch: false });
  f.line([at(0.04, -w * 0.12), at(0.5, -w * 0.1)], Math.max(0.8, w * 0.12), '#fff8e4', { op: 0.6 });
  f.flat(ell(at(0.86, -w * 0.16), w * 0.12, w * 0.16, 0, 6), '#fffaf0', { op: 0.85 });
}
function votiveSkull() {
  const [CW, CH] = TIERS.small, seed = 9704;
  const f = fig(seed, CH, { grimeY: 900 });
  // an upright human skull in three-quarter view, facing +x: built from anatomical landmarks in units of R from the
  // cranium centre (art review 2026-12-03): 2.6R from vertex to menton, taller than wide; a real midface (nasal
  // aperture and maxilla between the orbit and the teeth); a straight zygomatic arch and a separate vertical ramus
  const gy = f.o.groundY, SC = [298, 296], R = 98;   // raised: clear air under it (it floats)
  // the vault above the brow is drawn a little low (Cole: a shorter forehead): everything above v = 0 is pressed down
  const vz = (v) => v < 0 ? v * 0.84 : v;
  const Fk = (pts) => pts.map(([u, v, k]) => k ? [SC[0] + u * R, SC[1] + vz(v) * R, 1] : [SC[0] + u * R, SC[1] + vz(v) * R]);
  const at = (u, v) => [SC[0] + u * R, SC[1] + vz(v) * R];
  const CON = at(-0.39, 0.58), JA = 0.05;                                // the condyle (jaw hinge) and how far it hangs open
  const J = (pts) => Fk(pts).map(q => q.length > 2 ? [...add(CON, rot(sub(q, CON), JA)), 1] : add(CON, rot(sub(q, CON), JA)));
  f.joint('skull', SC).joint('jaw', CON, 'skull').joint('candles', at(0, -0.95), 'skull').joint('mane', at(-0.7, -0.2), 'skull').joint('flare', at(-0.7, 0.1), 'skull');
  const IV = '#cfc8b4', IVS = '#4a4438', IVL = '#f0ece0',   // cool ivory-grey bone, so the warm wax reads against it
  HOLE = '#100a06';
  const BN = (o = {}) => Object.assign({ fill: IV, shadow: IVS, light: IVL, shade: 0.42, inkW: 1.8, inkHeavy: 3, maxShade: 10, cast: false, tex: 'mottle' + seed, texOp: 0.12 }, o);
  const hatchIn = (pts, ang0, gap, op, col = '#3a2a16') => { const b = E.bbox(pts); X.clipDraw(f, E.smooth(pts), () => { const d = [Math.cos(ang0), Math.sin(ang0)], n = [-d[1], d[0]], c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], L = Math.hypot(b[2] - b[0], b[3] - b[1]); for (let s = -L / 2; s < L / 2; s += gap) { const o0 = add(c, mul(n, s)); f.line([add(o0, mul(d, -L / 2)), add(o0, mul(d, L / 2))], 1, col, { op }); } }); };
  // the floor under it, lit by its fire
  { const gid = f.id('fp'); f.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="#ff8a30" stop-opacity="0.32"/><stop offset="0.6" stop-color="#ff8a30" stop-opacity="0.08"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>`); f.raw(`<g class="glow"><ellipse cx="300" cy="${gy}" rx="200" ry="26" fill="url(#${gid})"/></g>`); }
  const FIRE = (o = {}) => Object.assign({ fill: '#c8401a', shadow: '#6a1408', light: '#f07a28', shade: 0.3, inkW: 1.7, inkHeavy: 2.4, maxShade: 8, cast: false, hatch: false, grime: false, gritOp: 0 }, o);
  // a tongue of fire, drawn like the light licks over the head (Cole: the same look throughout): a soft see-through
  // orange body, a pale gold heart, a thin oxblood edge on one side only; S-curved, leaning; o.op its strength
  const fireT = (p, h, w, lean, o = {}) => {
    const op = o.op ?? 0.8, ht = o.heat ?? 1, sk = o.s ?? 1, X0 = (u, v) => [p[0] + u * w + lean * h * (-v) + Math.sin(-v * Math.PI * 1.4) * w * 0.3 * sk + sk * w * 1.4 * Math.pow(Math.max(0, -v - 0.55), 2), p[1] + v * h];   // the tip curls
    const ol = [X0(-0.5, 0), X0(-0.5, -0.3), X0(-0.3, -0.62), [...X0(-0.14, -0.86), 1], X0(0.02, -1.0), [...X0(0.12, -0.8), 1], X0(0.34, -0.5), X0(0.5, -0.2), [...X0(0, 0.08), 1]];
    f.raw(`<path d="${E.smooth(ol)}" fill="#f08a30" opacity="${op}"/>`);
    f.raw(`<path d="${E.smooth([X0(-0.28, -0.02), X0(-0.24, -0.36), X0(-0.04, -0.66), X0(0.16, -0.4), X0(0.26, -0.08)])}" fill="#ffd27a" opacity="${(op * 0.9 * ht).toFixed(2)}"/>`);
    f.raw(`<path d="${E.smooth([X0(-0.12, 0), X0(-0.1, -0.18), X0(0.02, -0.3), X0(0.1, -0.16), X0(0.1, 0)])}" fill="#fff2c8" opacity="${(op * 0.7 * ht).toFixed(2)}"/>`);
    f.line([X0(-0.5, -0.04), X0(-0.42, -0.4), X0(-0.16, -0.84), X0(0.02, -1.0)], 1.1, '#8a2c14', { op: op * 0.8 });
  };
  // ---- the fire it rides on (Cole, 2026-12-03): it pours out of the back of the skull, the occiput and the base behind
  // the ear, and rises, nothing burning downward; what keeps it in the air is this fire. Drawn behind the skull here, and again in front over its back third (below).
  f.bone('mane');
  f.raw('<g class="em">');
  // (only rising fire, as in Cole's reference: from low behind the jaw up the back of the skull to past its crown)
  for (const [u, v, h, w, ln, sk] of [[-0.62, 0.66, 150, 50, -0.42, 1], [-0.84, 0.32, 172, 54, -0.3, -1], [-0.92, -0.04, 166, 54, -0.18, 1], [-0.84, -0.4, 140, 50, -0.08, -1], [-0.6, -0.7, 108, 42, 0.0, 1], [-0.3, -0.9, 74, 34, 0.04, -1]]) fireT(at(u, v), h, w, ln, { s: sk, heat: 0.5 });   // separate tongues with dark gaps between
  f.raw('</g>');
  // ---- the mandible: ramus near-vertical from the condyle down to the angle, the coronoid tucked under the arch, a deep
  // body to a squared chin with its triangle; the lower teeth just behind the upper ones; hinged at the condyle
  f.bone('jaw');
  const md = J([[-0.4, 0.55], [-0.32, 0.6], [-0.26, 0.76], [-0.2, 0.8], [-0.12, 0.7], [-0.08, 0.64], [-0.03, 0.72], [-0.02, 1.08], [0.1, 1.12], [0.4, 1.14], [0.7, 1.15], [0.82, 1.18], [0.85, 1.28], [0.88, 1.36], [0.84, 1.44, 1], [0.72, 1.48], [0.4, 1.47], [0.07, 1.45], [-0.22, 1.34], [-0.32, 1.24, 1], [-0.4, 1.0], [-0.44, 0.7]]);   // body ~20% shallower, a chin bump
  const mdD = f.part(md, BN({ maxShade: 12 }));
  X.clipDraw(f, mdD, () => {
    X.softTone(f, mdD, [[J([[-0.5, 0.5], [-0.3, 0.6], [-0.3, 1.5], [-0.5, 1.5]]), '#f08a38', 0.25, 6], [J([[0.5, 1.1], [0.95, 1.1], [0.95, 1.6], [0.5, 1.6]]), '#2a2018', 0.35, 6]]);   // fire-warm behind, the cool shadow on the chin
    f.flat(J([[0.66, 1.44], [0.84, 1.42], [0.76, 1.3]]), IVL, { op: 0.45 });                         // the chin's triangle
    f.flat(ell(J([[0.5, 1.3]])[0], 3, 2.4, 0, 6), HOLE, { op: 0.7 });                                // the mental foramen
    f.line(J([[-0.36, 0.7], [-0.32, 0.96], [-0.26, 1.16]]), 1.4, '#4a3820', { op: 0.5 });              // the masseter's ridge
  });
  // the lower teeth: narrow, set along the arch, closer together toward the molars, one gone
  for (let k = 0; k < 9; k++) { if (k === 3) continue; const u = 0.12 + k * 0.083 - k * k * 0.002, w = 0.032 + k * 0.003, top = 1.04, bot = 1.15; f.part(J([[u - w, bot], [u - w * 0.9, top + 0.02], [u, top], [u + w * 0.9, top + 0.02], [u + w, bot]]), BN({ fill: mix(IV, '#fff8e8', 0.2), inkW: 0.9, inkHeavy: 1.1, maxShade: 2, hatch: false })); }
  // fire-light from below: one thin orange rim along the underside of the jaw and the chin
  f.line(J([[-0.44, 0.72], [-0.4, 1.0], [-0.32, 1.25], [-0.22, 1.35]]), 2.4, '#f08a38', { op: 0.8 });   // the fire behind it lights the back of the jaw
  // ---- the cranium with the upper face: vault, forehead, the far orbit's rim and far cheekbone on the silhouette, the
  // maxilla down to the tooth row
  f.bone('skull');
  const cr = Fk([[0.09, -1.01], [0.4, -0.92], [0.68, -0.6], [0.8, -0.3], [0.84, -0.06], [0.8, 0.1], [0.92, 0.04], [0.96, 0.22], [0.94, 0.44], [0.97, 0.6], [0.9, 0.74], [0.86, 0.88], [0.84, 0.96], [0.5, 0.97], [0.2, 0.96], [0.06, 0.86], [-0.08, 0.68], [-0.42, 0.66], [-0.5, 0.84, 1], [-0.62, 0.74], [-0.76, 0.42], [-0.86, 0.0], [-0.78, -0.46], [-0.44, -0.88]]);
  const crD = f.part(cr, BN({ maxShade: 16 }));
  X.clipDraw(f, crD, () => {
    // form: the vault turning away behind into shadow, the temporal fossa, the canine fossa beside the nose
    X.softTone(f, crD, [[Fk([[-1, -1], [-0.56, -0.7], [-0.5, 0.8], [-1, 0.9]]), '#f08a38', 0.24, 10], [Fk([[0.62, 0.44], [1.0, 0.44], [1.0, 1.0], [0.62, 1.0]]), '#2a2018', 0.32, 8], [Fk([[0.0, -1.1], [0.7, -0.7], [0.4, -0.5], [-0.1, -0.7]]), '#fffaf0', 0.3, 10], [Fk([[0.5, 0.62], [0.72, 0.62], [0.74, 0.86], [0.5, 0.88]]), '#2a1c0c', 0.4, 6]]);
    // soot up the back from the fire, the crown browned under the wax
    // sutures and the temporal line; the temporal fossa hatched inside it
    f.line(Fk([[0.2, -1.0], [0.16, -0.8], [0.2, -0.62], [0.12, -0.42], [0.14, -0.24], [0.04, -0.1], [-0.05, 0.05]]), 1, INK, { op: 0.7 });
    f.line(Fk([[-0.7, -0.6], [-0.66, -0.4], [-0.72, -0.2], [-0.68, 0.0], [-0.74, 0.2]]), 1, INK, { op: 0.6 });
    X.crease(f, Fk([[0.19, 0.1], [0.0, -0.4], [-0.26, -0.66], [-0.6, -0.56], [-0.8, -0.3], [-0.78, 0.1], [-0.72, 0.41]]), 1.6, { col: '#4a3820', lit: IVL, op: 0.55 });
  });
  hatchIn(Fk([[0.16, 0.12], [-0.02, -0.36], [-0.26, -0.58], [-0.58, -0.48], [-0.74, -0.2], [-0.7, 0.36], [-0.44, 0.5], [-0.1, 0.5]]), 0.75, 4.5, 0.3);
  // ear hole, mastoid, the zygomatic arch: a straight bar from the cheekbone back to the ear, shadow under it
  f.part(Fk([[-0.46, 0.6], [-0.36, 0.62], [-0.38, 0.8], [-0.43, 0.83, 1], [-0.48, 0.72]]), BN({ maxShade: 4, inkW: 1.2 }));   // the mastoid
  f.flat(Fk([[-0.2, 0.62], [0.14, 0.64], [0.1, 0.74], [-0.18, 0.7]]), '#1e140a', { op: 0.55 });
  f.line(Fk([[-0.22, 0.6], [-0.04, 0.6], [0.14, 0.58]]), 1.2, '#4a3820', { op: 0.55 });   // the arch: slim, a little curved, read by its lit top and its shadow, no outline
  f.line(Fk([[-0.22, 0.54], [-0.04, 0.51], [0.14, 0.51]]), 1.6, IVL, { op: 0.7 });
  f.flat(ell(at(-0.31, 0.56), R * 0.045, R * 0.045, 0, 8), HOLE, { op: 0.85 });   // the ear hole, where the arch ends
  // the cheekbone body under the orbit, its key ridge, the light on its top
  f.flat(Fk([[0.12, 0.48], [0.36, 0.5], [0.48, 0.58], [0.4, 0.72], [0.27, 0.8], [0.14, 0.7]]), mix(IV, IVL, 0.2));
  f.line(Fk([[0.27, 0.8], [0.4, 0.74], [0.48, 0.6]]), 1.4, '#4a3820', { op: 0.6 });
  f.line(Fk([[0.16, 0.5], [0.36, 0.52], [0.46, 0.6]]), 2.2, IVL, { op: 0.75 });
  // the far orbit: a sliver past the bridge of the nose
  f.part(Fk([[0.84, 0.12], [0.93, 0.08], [0.95, 0.3], [0.92, 0.47], [0.86, 0.42], [0.83, 0.26]]), { fill: HOLE, shade: 0.2, inkW: 1.3, inkHeavy: 1.8, cast: false, hatch: false, maxShade: 2 });
  // the near orbit: a rounded square, its outer corner lower than the inner; deep, with a dim warm floor from the fire
  // and a small ember low and far down in it; the brow shelf over it casting its shadow across the top
  const orb = Fk([[0.24, 0.1, 1], [0.46, 0.05], [0.64, 0.12, 1], [0.68, 0.3], [0.62, 0.45, 1], [0.44, 0.5], [0.28, 0.46, 1], [0.2, 0.3]]);
  f.part(orb, { fill: HOLE, shade: 0.2, inkW: 2.2, inkHeavy: 3, cast: false, hatch: false, maxShade: 2 });
  f.flat(Fk([[0.3, 0.36], [0.6, 0.34], [0.58, 0.44], [0.32, 0.45]]), '#4a2410', { op: 0.55 });
  f.raw('<g class="em">'); f.flat(ell(at(0.44, 0.38), 2.8, 2.2, 0, 6), '#ff8a30'); f.flat(ell(at(0.44, 0.38), 1.2, 1, 0, 5), '#fff0c0'); f.raw('</g>');
  f.flat(Fk([[0.16, 0.04], [0.48, -0.04], [0.74, 0.0], [0.86, -0.06], [0.84, 0.06], [0.66, 0.12], [0.46, 0.08], [0.22, 0.14]]), mix(IV, IVL, 0.1));   // the brow shelf, of a piece with the skull
  hatchIn(Fk([[0.22, 0.1], [0.46, 0.06], [0.66, 0.1], [0.66, 0.2], [0.24, 0.2]]), 0.6, 3, 0.5);   // its shadow under the rim
  f.line(Fk([[0.93, 0.06], [0.97, 0.26], [0.94, 0.48]]), 1.6, IVL, { op: 0.6 });   // the far orbit's rim
  f.line(Fk([[0.18, 0.04], [0.48, -0.03], [0.82, -0.04]]), 1.4, IVL, { op: 0.5 });
  f.line(Fk([[0.21, 0.14], [0.19, 0.3], [0.24, 0.46]]), 2.6, mix(IV, IVL, 0.5), { op: 0.8 });   // the lateral orbital rim, a raised ridge
  // the nasal aperture: an upside-down pear, the nasal bones over it, the spine below; fire-light on its lower lip
  f.part(Fk([[0.86, 0.42], [0.9, 0.5], [0.9, 0.62], [0.87, 0.72], [0.8, 0.73], [0.72, 0.64], [0.74, 0.52]]), { fill: HOLE, inkW: 1.5, inkHeavy: 2, cast: false, hatch: false, maxShade: 2 });
  f.line(Fk([[0.8, 0.12], [0.85, 0.28], [0.87, 0.42]]), 1.8, IVL, { op: 0.7 }); f.line(Fk([[0.84, 0.62], [0.85, 0.72]]), 1, mix(IV, IVL, 0.4), { op: 0.8 });
  f.line(Fk([[0.74, 0.7], [0.86, 0.74]]), 1.4, '#f08a38', { op: 0.6 });
  // the upper teeth along the maxilla: narrow and tall, following the arch (closer toward the molars), tight dark gaps, a
  // scalloped gum line with a root or two showing, one gone
  f.flat(Fk([[0.22, 0.98], [0.84, 0.98], [0.82, 1.06], [0.24, 1.04]]), HOLE);
  for (let k = 0; k < 10; k++) { if (k === 6) continue; const u = 0.22 + k * 0.068 - k * k * 0.0015, w = 0.026 + k * 0.0025, top = 0.94 - (k % 2) * 0.01, bot = k > 6 ? 1.04 : 1.02 + k * 0.003;
    f.part(Fk([[u - w, top], [u + w, top], [u + w * 0.85, bot - 0.02], [u, bot], [u - w * 0.85, bot - 0.02]]), BN({ fill: mix(IV, '#fff8e8', 0.25), inkW: 0.9, inkHeavy: 1.1, maxShade: 2, hatch: false }));
    if (k % 3 === 1) f.line(Fk([[u, top - 0.01], [u + 0.004, top - 0.07]]), 1, '#4a3820', { op: 0.5 }); }
  f.line(Fk([[0.2, 0.92], [0.4, 0.9], [0.6, 0.91], [0.84, 0.92]]), 1.4, '#4a3820', { op: 0.7 });
  // the occiput's lower edge caught by the fire
  f.line(Fk([[-0.86, 0.1], [-0.8, 0.4], [-0.66, 0.66]]), 2, '#f08a38', { op: 0.55 });
  // the water weakness: a cold damp sheen along the cheekbone
  f.line(Fk([[0.18, 0.6], [0.32, 0.66], [0.42, 0.66]]), 1.6, '#b8ccd4', { op: 0.5 });
  // ---- the fire over the back of the skull: a body of flame wrapped round the occiput and the base behind the ear,
  // its roots inside the bone's edge, tongues leaving it back and up (so the skull sits in its fire, not before it)
  f.bone('flare');
  f.raw('<g class="em">');
  for (const [u, v, h, w, ln, sk] of [[-0.7, -0.16, 120, 42, -0.12, -1], [-0.64, 0.08, 150, 44, -0.2, 1], [-0.78, 0.12, 130, 40, -0.32, -1], [-0.56, -0.62, 80, 34, -0.02, 1], [-0.6, 0.5, 110, 38, -0.3, 1]]) fireT(at(u, v), h, w, ln, { s: sk });   // tongues rising out of the hole
  // its source: a ragged burnt hole in the back of the skull, the fire's white-hot heart at its mouth
  const hole = Fk([[-0.84, -0.26], [-0.74, -0.2], [-0.7, -0.3], [-0.64, -0.12], [-0.58, -0.08], [-0.64, 0.04], [-0.6, 0.16], [-0.72, 0.12], [-0.78, 0.24], [-0.82, 0.08], [-0.9, 0.02]].map(q => [...q, 1]));
  f.raw('</g>'); f.flat(hole, '#2a0c04', { op: 0.9 }); f.raw('<g class="em">');   // jagged-edged, no ring: a breach, not an ear
  f.raw(`<path d="${E.smooth(Fk([[-0.78, -0.14], [-0.66, -0.18], [-0.6, 0.0], [-0.66, 0.14], [-0.78, 0.12]]))}" fill="#ffd27a" opacity="0.85"/>`);
  f.raw(`<path d="${E.smooth(Fk([[-0.74, -0.08], [-0.66, -0.08], [-0.64, 0.04], [-0.72, 0.06]]))}" fill="#fff6dc" opacity="0.95"/>`);
  f.raw('</g>');
  // thin, light flame licking up over the side of the skull, the temple, the cheek's arch and the crown (never over the
  // face): see-through tongues so the bone shows through them and the whole head reads as engulfed
  const lick = (p, h, w, lean, op) => fireT(p, h, w, lean, { op, heat: 0.35 });
  // fire rising off the crown behind the candle stubs, peeking up between and over them (drawn before the candles)
  for (const [u, v, h, w, ln, op] of [[-0.44, -0.74, 96, 44, -0.06, 0.62], [-0.22, -0.88, 112, 46, -0.04, 0.66], [0.0, -0.96, 104, 44, -0.02, 0.6], [0.2, -0.9, 116, 46, 0.0, 0.66], [0.42, -0.78, 92, 40, 0.02, 0.58]]) fireT(at(u, v), h, w, ln, { op, s: u < 0 ? 1 : -1, heat: 0.5 });
  for (const [u, v, h, w, ln, op] of [[-0.3, -0.18, 100, 40, -0.06, 0.36], [-0.44, -0.52, 90, 38, -0.04, 0.4], [-0.12, -0.6, 70, 34, 0.0, 0.36], [0.1, -0.36, 80, 34, -0.04, 0.34], [0.38, -0.62, 64, 28, 0.0, 0.3], [0.62, -0.5, 56, 24, 0.02, 0.28]]) lick(at(u, v), h, w, ln, op);
  // its light on the bone just in front of the fire
  f.bone('skull');
  X.clipDraw(f, crD, () => { f.flat(Fk([[-0.5, -0.7], [-0.36, -0.2], [-0.4, 0.4], [-0.5, 0.7], [-0.7, 0.6], [-0.7, -0.6]]), '#f08a38', { op: 0.18 }); });
  // ---- the wax and the candles: a ring of short stubs round the crown in a pool of wax, an iron spike through it,
  // drips tapering from their source and swelling to a bead, wrapping the skull's form, pooling on the brow and the arch
  f.bone('candles');
  const cap = Fk([[-0.62, -0.62], [-0.36, -0.9], [0.06, -1.06], [0.44, -0.94], [0.7, -0.66], [0.6, -0.6], [0.36, -0.74], [0.0, -0.8], [-0.36, -0.72], [-0.58, -0.54]]);
  f.part(cap, { fill: WAXO, shadow: WAXOD, light: '#fff8e4', shade: 0.38, inkW: 1.5, inkHeavy: 2, maxShade: 5, cast: false, hatch: false });
  // drips: [u, v on the skull, length px, width px, sideways drift]
  for (const [u, v, L, w, a] of [[0.62, -0.62, 44, 10, -0.2], [0.34, -0.74, 26, 9, -0.05], [0.12, -0.78, 18, 8, 0], [-0.12, -0.78, 32, 9, 0.12], [-0.36, -0.72, 22, 8, 0.2], [-0.56, -0.56, 14, 8, 0.4], [0.5, -0.68, 16, 7, -0.1]]) waxRun(f, at(u, v), L, w, a);
  f.part(Fk([[0.2, 0.02], [0.5, -0.06], [0.8, -0.06], [0.76, 0.0], [0.5, 0.0], [0.24, 0.06]]), { fill: WAXO, shadow: WAXOD, shade: 0.38, inkW: 1.1, cast: false, hatch: false, maxShade: 2 });   // pooled on the brow
  // the iron spike driven down through the crown that once held it on a pricket
  f.line([at(-0.08, -1.3), at(-0.04, -0.82)], 6, INK); f.line([at(-0.08, -1.3), at(-0.04, -0.82)], 3.4, '#4a4440'); f.line([at(-0.1, -1.28), at(-0.07, -1.0)], 1, '#8a847c', { op: 0.7 });
  // the stubs: a ring round the crown (back ones first), short and burnt down, one taller, one snuffed
  const STUBS = [[-0.5, -0.7, 26, 15, -0.18, 0], [-0.24, -0.86, 40, 16, -0.06, 0], [0.08, -0.92, 58, 17, 0.0, 1], [0.34, -0.84, 30, 15, 0.1, 0], [0.56, -0.68, 22, 14, 0.2, 0], [0.22, -0.74, 18, 16, 0.08, 0]];
  STUBS.forEach(([u, v, h, w, a, out], i) => {
    const b = at(u, v), up = rot([0, -1], a), n = [-up[1], up[0]], t = add(b, mul(up, h));
    f.part([add(b, mul(n, -w / 2)), add(t, mul(n, -w / 2)), add(add(t, mul(up, 3)), mul(n, -w * 0.25)), add(add(t, mul(up, -2)), mul(n, w * 0.1)), add(t, mul(n, w / 2)), add(b, mul(n, w / 2))],
      { fill: mix(WAXO, ['#f4ead0', '#b89a5a', '#f4ead0', '#8a8070', '#f4ead0', '#d8c090'][i], 0.3), shadow: WAXOD, light: '#fffaf0', shade: 0.38, inkW: 1.3, inkHeavy: 1.7, maxShade: 5, cast: false, hatch: false });
    f.line([add(b, mul(n, -w * 0.22)), add(t, mul(n, -w * 0.22))], 1.8, '#fffaf0', { op: 0.5 });
    waxRun(f, add(t, mul(n, (i % 2 ? 0.3 : -0.3) * w)), h * 0.5 + 6, w * 0.34, a);
    f.line([add(t, mul(up, -1)), add(t, mul(up, 7))], 2, '#1a120a');
    if (out) { const w0 = add(t, mul(up, 7)); f.line([w0, add(w0, [6, -14]), add(w0, [-4, -30]), add(w0, [8, -48]), add(w0, [0, -66])], 3, '#b8b4ac', { op: 0.35 }); f.line([w0, add(w0, [6, -14]), add(w0, [-4, -30])], 1.2, '#d8d4cc', { op: 0.5 }); }
    else flame(f, add(t, mul(up, 6)), 40 + h * 0.3, w * 0.95 + 4, { lean: a * 0.8 + 0.04, glowOp: 0.1 });
  });
  // wax hanging off the jaw in short threads
  f.bone('jaw');
  for (const [u, Ln, w, c] of [[0.3, 30, 10, WAXO], [0.52, 46, 9, '#d8b870'], [0.74, 22, 10, WAXO]]) waxRun(f, J([[u, 1.46]])[0], Ln, w, -0.05, { col: c });   // short, staggered, a bulb on each
  return f;
}


// ======================================================================================== THE OLD SEXTON (fight 4, last)
// The crypt's boss: a gravedigger who never stopped digging, the abbey's sexton, dead a century, still keeping the crypt
// and its rats. Grim and a little sad, not frightening; putting him to rest. Human-sized. A stooped, gaunt old man in a
// patched grey-brown habit with a leather apron and a rope belt, the hood pushed back off a bald, liver-spotted head, a
// wispy white beard; skin the grey-green of the long dead; deep-set eyes with two faint candle-gold glints. Near hand:
// a long-handled spade (he leans on it), the blade worn bright at the edge. Far hand: a hooded lantern (a second warm
// light). At his belt a ring of iron keys and a wicker rat-cage with a rat in it; at his feet one fat old rat that
// follows him like a dog. Rig: standard humanoid + spade (hand_n), lantern (hand_f), hood (torso), skirt (pelvis),
// keys and cage (pelvis), rat (root). Motion: idle leans on the spade, the lantern swings; attack a two-handed spade
// swing at the front hero; cast holds the lantern high (he calls his rats).
function oldSexton() {
  const [CW, CH] = TIERS.human, seed = 9705;
  const f = fig(seed, CH, { grimeY: 600 });
  const H = 96, gy = f.o.groundY;
  const SKIN = '#8e9682', SKd = (o = {}) => X.SK(f, Object.assign({ fill: SKIN, shadow: '#3a4234' }, o));
  const HAB = (o = {}) => Object.assign({ fill: '#6a6050', shadow: '#221e16', tex: 'weave' + seed, texOp: 0.14, shade: 0.42, maxShade: 7 }, o);   // (hatch carries the shade side; the weave only a whisper)
  const LTH = (o = {}) => Object.assign({ fill: P.leather, shadow: P.leatherD, tex: 'mottle' + seed, texOp: 0.6, shade: 0.42, maxShade: 16 }, o);
  // the stoop: shoulders rounded forward over the spade, the head carried low and forward
  const N = [352, 300], C = [298, 376], Pv = [286, 474];
  const S = B.spine(N, C, Pv, H);
  const SN = S.at(-0.1, 0.15), SF = S.at(0.24, 0.1);
  const spB = [486, gy - 2], spT = [446, 392], spA = ang(spB, spT);
  const WN = lerp(spB, spT, 0.93), EN = X.ik(SN, WN, 120, 108, 1)[0];     // near hand on the top of the shaft, leaning on it
  const WF = [150, 520], EF = X.ik(SF, WF, 118, 104, 1)[0];              // far arm hanging back, the lantern in the fist
  const HN = [300, 476], AN = [356, 752], KN = X.ik(HN, AN, 150, 132, -1)[0];
  const HF = [276, 472], AF = [232, 758], KF = X.ik(HF, AF, 150, 132, -1)[0];
  const neck0 = S.at(0.2, -0.05), HC = [394, 262], hA = 0.3;
  X.humanJoints(f, { P: Pv, T: S.at(0, 0.86), N: neck0, SN, EN, WN, SF, EF, WF, HN, KN, AN, HF, KF, AF });
  f.joint('spade', WN, 'hand_n').joint('lantern', WF, 'hand_f').joint('hood', S.at(-0.3, 0.05), 'torso').joint('skirt', S.at(0, 0.82), 'pelvis')
   .joint('keys', S.at(0.5, 0.86), 'pelvis').joint('cage', S.at(-0.5, 0.88), 'pelvis').joint('rat', [130, gy - 30]);

  // ---- the rat at his heel: fat, old, grey at the muzzle, sitting like a dog and looking up at him
  f.bone('rat');
  X.ratTail(f, [[86, gy - 20], [50, gy - 6], [24, gy - 18], [10, gy - 40]], 9, { col: PINK, inkW: 1, inkH: 1.3 });
  X.bigRat(f, FX, [128, gy - 40], -0.35, 150, { pose: 'strain', clean: true, cast: false, coat: 0.6, tone: 0.55, ha: -0.35 });

  // ---- the lantern in the far hand, behind him: a hooded iron lantern, horn panes glowing, a ring handle
  f.bone('lantern');
  { const lc = add(WF, [4, 64]), w = 32, h = 58;
    f.line([add(WF, [0, 4]), add(lc, [0, -h * 0.62])], 3, INK); f.line([add(WF, [0, 4]), add(lc, [0, -h * 0.62])], 1.6, P.ironL);
    { const gid = f.id('lg'); f.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="${AMBER}" stop-opacity="0.4"/><stop offset="0.45" stop-color="${AMBER}" stop-opacity="0.14"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0"/></radialGradient>`); f.raw(`<g class="glow"><ellipse cx="${lc[0]}" cy="${lc[1]}" rx="120" ry="110" fill="url(#${gid})"/></g>`); }
    f.part([[lc[0] - w * 0.55, lc[1] - h * 0.48], [lc[0], lc[1] - h * 0.78], [lc[0] + w * 0.55, lc[1] - h * 0.48]].map(q => [...q, 1]), { fill: P.iron, shadow: P.ironD, shade: 0.4, inkW: 1.4, cast: false, tex: 'mottle' + seed });
    f.raw('<g class="em">'); f.part([[lc[0] - w * 0.48, lc[1] - h * 0.45], [lc[0] + w * 0.48, lc[1] - h * 0.45], [lc[0] + w * 0.44, lc[1] + h * 0.36], [lc[0] - w * 0.44, lc[1] + h * 0.36]].map(q => [...q, 1]), { fill: '#e8a448', shadow: '#a86a28', light: '#fff0c0', shade: 0.25, inkW: 1.3, cast: false, hatch: false, grime: false, gritOp: 0 });
    f.flat(ell([lc[0], lc[1] - 2], 6, 12, 0, 10), '#fff6d8'); f.raw('</g>');
    for (const dx of [-0.48, -0.16, 0.16, 0.48]) f.line([[lc[0] + w * dx, lc[1] - h * 0.46], [lc[0] + w * dx * 0.92, lc[1] + h * 0.36]], 2.4, P.ironD);
    f.part([[lc[0] - w * 0.6, lc[1] + h * 0.36], [lc[0] + w * 0.6, lc[1] + h * 0.36], [lc[0] + w * 0.5, lc[1] + h * 0.5], [lc[0] - w * 0.5, lc[1] + h * 0.5]].map(q => [...q, 1]), { fill: P.iron, shadow: P.ironD, shade: 0.4, inkW: 1.3, cast: false });
    f.part(ell(add(lc, [0, -h * 0.8]), 7, 5, 0, 8), { fill: P.ironL, shade: 0.4, inkW: 1, cast: false }); }

  // ---- far arm in its habit sleeve, the bony grey-green hand round the lantern's ring
  X.arm(f, SF, EF, WF, '_f', { ws: [38, 30, 22], skin: SKd({ fill: mix(SKIN, '#000', 0.15) }), sleeve: { look: HAB({ fill: '#5a5244' }), to: 1.7, slack: 1.5, roll: true } });
  // ---- far leg under the habit: only the shin and a worn shoe show
  X.leg(f, FX, HF, KF, AF, '_f', { ws: [50, 36, 26], look: { fill: '#3a342a', shadow: '#16120c', tex: 'weave' + seed, texOp: 0.4, shade: 0.4 }, foot: 'shoe', fs: 44, shoe: P.leatherD });

  // ---- the habit: skirt to the ankles, patched, frayed at the hem, dust caked low; the back panel first
  f.bone('skirt');
  const sk = [S.at(-0.72, 0.8), S.at(0.62, 0.78), add(S.at(0.7, 1.0), [30, 60]), [...add(AN, [40, -36]), 1], add(AN, [8, -20]), add(lerp(AN, AF, 0.5), [0, -10]), add(AF, [-12, -18]), [...add(AF, [-44, -40]), 1], add(S.at(-0.9, 1.1), [-30, 40])];
  const skD = f.part(sk, HAB());
  X.clipDraw(f, skD, () => {
    X.stains(f, skD, [150, 560, 460, 790], '#1c160e', 0.04, 3, -1.0, 21, 0.8);
    for (let i = 0; i < 6; i++) f.stroke([S.at(-0.5 + i * 0.22, 0.9), lerp(S.at(-0.5 + i * 0.24, 1.0), add(AF, [0, -60]), 0.3 + i * 0.1), add(lerp(AF, AN, i / 5), [0, -26])], 3, '#16120c', { op: 0.45 });    // the folds hanging straight
    // patches sewn on, a different cloth each
    for (const [q, w2, h2, col] of [[[246, 650], 46, 40, '#7a6e58'], [[340, 700], 36, 30, '#5a4c3a']]) { const pt = [[q[0] - w2 / 2, q[1] - h2 / 2], [q[0] + w2 / 2, q[1] - h2 / 2 + 3], [q[0] + w2 / 2 - 2, q[1] + h2 / 2], [q[0] - w2 / 2 + 2, q[1] + h2 / 2 - 2]].map(p => [...p, 1]); f.part(pt, HAB({ fill: col, inkW: 1.1, cast: false, maxShade: 4 })); f.stitches(pt.concat([pt[0]]), '#c8b890', 0.8); }
  });
  for (let i = 0; i < 9; i++) { const q = lerp(add(AF, [-44, -40]), add(AN, [40, -36]), i / 8); f.line([q, add(q, [(i % 2 ? 4 : -3), 10 + (i % 3) * 5])], 2.2, '#4a4034'); }   // the frayed hem

  // ---- torso: the habit over a gaunt stooped chest, the leather apron over it, the rope belt
  f.bone('torso');
  const torso = S.shape([[-0.08, 0.32, 0.34], [0.04, 0.66, 0.5], [0.18, 0.76, 0.6], [0.34, 0.7, 0.6], [0.5, 0.6, 0.54], [0.66, 0.54, 0.5], [0.82, 0.56, 0.52], [0.96, 0.6, 0.56]]);
  const tD = f.part(torso, HAB());
  X.clipDraw(f, tD, () => { X.softTone(f, tD, [[[S.at(-0.9, 0.1), S.at(-0.2, 0.1), S.at(-0.2, 0.9), S.at(-0.9, 0.9)], '#000', 0.35, 12]]); for (let i = 0; i < 4; i++) f.stroke([S.at(-0.6 + i * 0.25, 0.15), S.at(-0.55 + i * 0.25, 0.5), S.at(-0.6 + i * 0.26, 0.8)], 2.8, '#16120c', { op: 0.45 });
    const pt = [S.at(-0.5, 0.3), S.at(-0.2, 0.32), S.at(-0.18, 0.55), S.at(-0.48, 0.52)].map(q => [...q, 1]); f.part(pt, HAB({ fill: '#7e7260', inkW: 1.1, cast: false, maxShade: 4 })); f.stitches(pt.concat([pt[0]]), '#c8b890', 0.8); });
  // the apron: hide, darkened and scuffed, tied round the neck and the waist, hanging to the knee in front
  const ap = [S.at(0.12, 0.18), S.at(0.5, 0.22), S.at(0.6, 0.5), S.at(0.62, 0.8), add(S.at(0.64, 1.0), [22, 50]), [...add(S.at(0.56, 1.0), [30, 120]), 1], [...add(S.at(0.1, 1.0), [0, 120]), 1], add(S.at(0.06, 1.0), [-4, 40]), S.at(0.08, 0.8), S.at(0.06, 0.4)];
  const aD = f.part(ap, LTH());
  X.stains(f, aD, [260, 300, 480, 640], '#120c08', 0.05, 3, -1.2, 31, 0.6);
  for (let i = 0; i < 3; i++) f.stroke([lerp(S.at(0.2, 0.4), S.at(0.5, 0.4), i / 2), lerp(S.at(0.2, 0.7), S.at(0.55, 0.7), i / 2), lerp(add(S.at(0.2, 1.0), [0, 90]), add(S.at(0.55, 1.0), [20, 100]), i / 2)], 2.4, P.leatherD, { op: 0.5 });
  f.line([S.at(0.14, 0.2), S.at(0.0, 0.0), S.at(-0.1, -0.08)], 2.4, P.leatherD);   // the neck tie
  // the rope belt, knotted, the ends hanging
  X.rope(f, [S.at(-0.72, 0.8), S.at(-0.2, 0.83), S.at(0.3, 0.82), S.at(0.66, 0.8)], 5, '#9a8a64');
  X.rope(f, [S.at(0.36, 0.82), add(S.at(0.36, 0.82), [6, 40]), add(S.at(0.36, 0.82), [2, 80])], 4, '#9a8a64');
  X.rope(f, [S.at(0.42, 0.82), add(S.at(0.42, 0.82), [14, 36]), add(S.at(0.42, 0.82), [18, 64])], 4, '#9a8a64');
  // ---- the ring of keys at his belt
  f.bone('keys');
  { const kc = add(S.at(0.5, 0.86), [-4, 26]); f.line(ell(kc, 16, 14, 0, 14).concat([add(kc, [16, 0])]), 4, INK); f.line(ell(kc, 16, 14, 0, 14).concat([add(kc, [16, 0])]), 2.2, P.ironL);
    for (const [a0, L] of [[1.2, 52], [1.6, 60], [2.0, 46], [0.9, 40]]) { const k0 = add(kc, rot([14, 0], a0)), k1 = add(k0, rot([L, 0], a0)); f.line([k0, k1], 5, INK); f.line([k0, k1], 3, P.ironL); f.part(ell(k0, 7, 6, a0, 8), { fill: P.iron, shadow: P.ironD, shade: 0.4, inkW: 1, cast: false }); f.flat(ell(k0, 3, 2.5, 0, 6), '#1a1410'); f.part([add(k1, rot([-10, 0], a0)), add(k1, rot([-10, 8], a0)), add(k1, rot([-2, 8], a0)), add(k1, rot([-2, 4], a0)), add(k1, rot([0, 4], a0)), add(k1, rot([0, 0], a0))].map(q => [...q, 1]), { fill: P.iron, shadow: P.ironD, shade: 0.4, inkW: 1, cast: false }); } }
  // ---- the wicker rat-cage at his far hip, a rat inside, its nose at the bars
  f.bone('cage');
  { const cc = add(S.at(-0.5, 0.88), [-26, 56]), w = 40, h = 48;
    X.rope(f, [S.at(-0.4, 0.82), add(cc, [0, -h * 0.7])], 3, '#9a8a64');
    const bell = [[cc[0] - w, cc[1] + h * 0.5], [cc[0] - w * 1.02, cc[1] - h * 0.1], [cc[0] - w * 0.7, cc[1] - h * 0.6], [cc[0], cc[1] - h * 0.72], [cc[0] + w * 0.7, cc[1] - h * 0.6], [cc[0] + w * 1.02, cc[1] - h * 0.1], [cc[0] + w, cc[1] + h * 0.5]];
    f.part(bell, { fill: '#1a140e', shade: 0.3, inkW: 1.4, cast: false, hatch: false });
    X.clipDraw(f, bell, () => { const rr = X.bigRat(f, FX, [cc[0] + 4, cc[1] + 12], 0.1, 70, { pose: 'claw', clean: true, cast: false, coat: 0.15, tone: 0.8, ha: 0.1, lite: true });
      for (let i = 0; i < 7; i++) { const u = -1 + i / 3; f.line([[cc[0] + u * w, cc[1] + h * 0.5], [cc[0] + u * w * 1.02, cc[1] - h * 0.1], [cc[0] + u * w * 0.4, cc[1] - h * 0.72]], 3.4, '#9a7a4a'); }
      for (const yb of [-0.5, -0.05, 0.3]) f.line([[cc[0] - w * 1.1, cc[1] + h * yb + 4], [cc[0], cc[1] + h * yb], [cc[0] + w * 1.1, cc[1] + h * yb + 4]], 3, '#b08a58'); });
    f.part([[cc[0] - w * 1.08, cc[1] + h * 0.44], [cc[0] + w * 1.08, cc[1] + h * 0.44], [cc[0] + w * 1.04, cc[1] + h * 0.6], [cc[0] - w * 1.04, cc[1] + h * 0.6]].map(q => [...q, 1]), { fill: P.wood, shadow: P.woodD, shade: 0.4, tex: 'grain' + seed, texOp: 0.6, inkW: 1.2, cast: false }); }

  // ---- the hood pushed back, lying in folds on the shoulders behind the neck
  f.bone('hood');
  { const hb = S.at(-0.3, 0.06), hood = [add(hb, [-40, 24]), add(hb, [-46, -6]), add(hb, [-24, -32]), add(hb, [12, -30]), add(hb, [34, -8]), add(hb, [30, 18]), add(hb, [0, 28])];
    const hD = f.part(hood, HAB({ fill: '#5e5648' })); X.clipDraw(f, hD, () => { for (let i = 0; i < 3; i++) f.stroke([add(hb, [-46 + i * 26, -30]), add(hb, [-40 + i * 26, 0]), add(hb, [-36 + i * 24, 24])], 3, '#16120c', { op: 0.5 }); }); f.flat([add(hb, [-22, -28]), add(hb, [10, -26]), add(hb, [2, -14]), add(hb, [-16, -16])], '#16120c', { op: 0.7 }); }

  // ---- the head: bald, liver-spotted, a long grey-green face, deep-set eyes with a faint candle glint, wispy beard
  f.bone('head');
  const HH = H * 1.15;   // the head a little larger than the kit's, so it reads at fighting size
  const hF = frame(HC, hA, HH);
  f.part(K.chain([add(neck0, [-6, 12]), hF([[-0.06, 0.42]])[0]], [40, 32]), SKd({ maxShade: 6 }));
  for (let i = 0; i < 3; i++) X.crease(f, [add(neck0, [6 + i * 4, -2 + i * 6]), add(neck0, [16 + i * 4, 2 + i * 6]), add(neck0, [24 + i * 3, 8 + i * 6])], 1.6, { col: '#1e1c18', lit: P.skinL, op: 0.6 });
  X.deadHead(f, FX, HC, HH, hA, { skin: SKIN, head: { jaw: 1.08, chin: 0.05, nose: 1.12, hook: 0.35, mouth: 'set', noEar: false, hairCol: '#d8d4c8' }, lid: 0.2 });
  // the bald crown: liver spots, the lit dome
  for (const [u, v, r] of [[-0.1, -0.44, 0.05], [0.06, -0.42, 0.035], [-0.2, -0.32, 0.04], [0.14, -0.34, 0.025], [-0.02, -0.3, 0.02]]) f.flat(ell(hF([[u, v]])[0], HH * r, HH * r * 0.75, hA, 8), '#5a5a36', { op: 0.5 });
  f.line(hF([[-0.26, -0.42], [-0.08, -0.5], [0.12, -0.48]]), 2.2, '#dfe4d0', { op: 0.55 });
  for (let i = 0; i < 5; i++) { const p0 = hF([[-0.32 + i * 0.03, -0.12 + i * 0.04]])[0]; X.hairClump(f, [p0, add(p0, [-6, 14]), add(p0, [-4, 30])], 3.4, { pal: ['#b8b4a8', '#e8e4d8'], n: 2 }); }
  // deep-set eyes: dark hollows under the brow, two faint candle-gold glints
  for (const [u, v, r] of [[0.115, -0.05, 0.075], [0.292, -0.058, 0.04]]) { const e = hF([[u, v]])[0]; f.flat(ell(e, HH * r * 1.1, HH * r * 0.8, hA, 10), '#141810', { op: 0.55 }); f.flat(ell(add(e, [HH * 0.006, HH * 0.004]), HH * r * 0.26, HH * r * 0.22, 0, 6), '#f0b850', { op: 0.9 }); }
  // the wispy white beard, thin and long off the chin and jaw, a few strands lifting
  for (let i = 0; i < 9; i++) { const p0 = hF([[0.0 + i * 0.035, 0.36 + (i % 3) * 0.04]])[0]; X.hairClump(f, [p0, add(p0, [-2 + i * 0.5, 22 + (i % 4) * 6]), add(p0, [-6 + i, 44 + (i % 3) * 10])], 3 + (i % 3), { pal: ['#c8c4b8', '#eeeae0', '#a8a498'], n: 2 }); }
  X.crease(f, hF([[0.06, 0.18], [0.1, 0.3], [0.14, 0.4]]), 1.8, { col: '#1e1c18', lit: P.skinL, op: 0.6 });

  // ---- near leg under the habit (shin and shoe showing below the hem), then the habit's front fold over it
  X.leg(f, FX, HN, KN, AN, '_n', { ws: [52, 38, 27], look: { fill: '#3e382c', shadow: '#16120c', tex: 'weave' + seed, texOp: 0.4, shade: 0.4 }, foot: 'shoe', fs: 46, shoe: P.leatherD });
  f.bone('skirt');
  const fr = [S.at(0.2, 0.9), S.at(0.66, 0.86), add(S.at(0.7, 1.0), [32, 64]), [...add(AN, [42, -38]), 1], add(AN, [0, -30]), add(lerp(AN, KN, 0.4), [-14, 0]), S.at(0.1, 1.05)];
  f.part(fr, HAB({ fill: '#625a4a' })); f.stroke([S.at(0.5, 0.95), add(S.at(0.6, 1.0), [10, 60]), add(AN, [24, -46])], 3, '#16120c', { op: 0.5 });
  // the apron's lower edge again over the skirt front
  f.part([S.at(0.08, 0.86), S.at(0.62, 0.84), add(S.at(0.64, 1.0), [22, 50]), [...add(S.at(0.56, 1.0), [30, 120]), 1], [...add(S.at(0.1, 1.0), [0, 120]), 1], add(S.at(0.06, 1.0), [-4, 40])], LTH());
  for (let i = 0; i < 4; i++) f.line([add(S.at(0.12 + i * 0.12, 1.0), [i * 6, 112]), add(S.at(0.12 + i * 0.12, 1.0), [i * 6 + 2, 122])], 2, P.leatherD);

  // ---- the spade, planted, the blade worn bright at its edge, the T-grip under his near hand
  f.bone('spade');
  { const tl = [spB[0] - 22, spB[1] - 84], tr = [spB[0] + 20, spB[1] - 88], bl = [spB[0] - 19, spB[1] + 2], br = [spB[0] + 18, spB[1] + 2];
    const face = [[spB[0] - 6, tl[1] - 10], [...tr, 1], [...br, 1], [...bl, 1], [...tl, 1]];
    const fD = f.part(face, { fill: P.iron, shadow: P.ironD, light: '#a8a49a', tex: 'mottle' + seed, texOp: 0.6, shade: 0.42, maxShade: 10, inkW: 1.6 });
    X.stains(f, fD, [tl[0] - 10, tl[1] - 20, tr[0] + 20, gy + 10], P.earth, 0.06, 3, -1.0, 21, 0.8);
    f.line([[bl[0] + 2, bl[1] - 6], [br[0] - 2, br[1] - 6]], 3, '#d8d4c8', { op: 0.9 }); f.line([[bl[0] + 2, bl[1] - 10], [br[0] - 2, br[1] - 10]], 1, '#f0ece0', { op: 0.6 });   // the edge worn bright
    f.part(limb(add(spB, [-1, -84]), spT, 18, 16, { steps: 10 }), { fill: mix(P.wood, P.woodL, 0.3), shadow: P.woodD, tex: 'grainv' + seed, texOp: 0.7, maxShade: 6 });
    f.line([lp(spB, spT, 0.25, 6), lp(spB, spT, 0.97, 5)], 1.4, '#c8b48a', { op: 0.5 });
    f.part(plate(add(spB, [-1, -84]), spT, 0, 0.08, 24, 22), { fill: P.iron, shadow: P.ironD, shade: 0.4, inkW: 1.1, cast: false });
    const d = E.norm(sub(spT, spB)), n = [-d[1], d[0]];
    f.part([add(spT, mul(n, 30)), add(spT, mul(n, -30)), add(add(spT, mul(n, -30)), mul(d, 14)), add(add(spT, mul(n, 30)), mul(d, 14))].map(q => [...q, 1]), { fill: mix(P.wood, P.woodL, 0.2), shadow: P.woodD, tex: 'grain' + seed, texOp: 0.6, shade: 0.4, inkW: 1.3, cast: false });
    for (let i = 0; i < 8; i++) f.flat(ell([spB[0] + (i - 4) * 14, gy - 2], 6, 2.5, 0, 6), '#3a3024', { op: 0.8 }); }

  // ---- near arm in its sleeve, both hands last
  X.arm(f, SN, EN, WN, '_n', { ws: [40, 32, 24], skin: SKd(), sleeve: { look: HAB(), to: 1.72, slack: 1.5, roll: true } });
  f.bone('forearm_n'); X.veins(f, lerp(EN, WN, 0.8), 10, 6, 2);
  f.bone('hand_f');
  X.grip(f, WF, EF, -Math.PI / 2, 22, mix(SKIN, '#000', 0.12), 'sexton far');
  f.bone('hand_n');
  X.grip(f, WN, EN, spA, 24, SKIN, 'sexton near');
  { const d = E.norm(sub(WN, EN)), n = [-d[1], d[0]]; for (let k = 0; k < 3; k++) { const q = add(add(WN, mul(d, 8 + k * 0.5)), mul(n, -10 + k * 9)); f.line([q, add(q, mul(d, 9))], 1.4, '#1e1c18', { op: 0.75 }); f.flat(ell(add(q, mul(n, 4)), 3, 2.4, 0, 6), mix(SKIN, '#fff', 0.25), { op: 0.7 }); } }   // the knuckles
  // the lantern's warm light along the top of the rat at his heel
  f.bone('rat');
  f.line([[160, gy - 72], [140, gy - 68], [110, gy - 65], [80, gy - 62], [58, gy - 55]], 2.2, '#e8a050', { op: 0.6 });
  f.bone('root');
  f.flat(ell([300, gy + 2], 200, 7, 0, 16), '#1a140c', { op: 0.45 });
  return f;
}

module.exports = { votiveSkull,
  heroes: [
    { key: 'crypt_rats__alt', name: 'Crypt Rats (second group)', tier: 'small', w: TIERS.small[0], h: TIERS.small[1], flip: true, anim: { idle: 'sniff and twitch', attack: 'the front rats lunge together', cast: 'the top rat rears', hand: 'rat_2_head', raise: ['rat_2_head', 'rat_2'] }, build: () => require('./crypt_rats').cryptRats(true) },
    { key: 'crypt_rats', name: 'Crypt Rats', tier: 'small', w: TIERS.small[0], h: TIERS.small[1], flip: true, anim: { idle: 'sniff and twitch, heads bob out of sync', attack: 'the front rats lunge together', cast: 'the candle rat raises its head', hand: 'candle', raise: ['rat_1_head', 'rat_1'] }, build: () => require('./crypt_rats').cryptRats(false) },
    { key: 'ossuary_grub', name: 'Ossuary Grub', tier: 'small', w: TIERS.small[0], h: TIERS.small[1], flip: true, anim: { idle: 'slow breathing ripple down the segments', attack: 'dives and bursts out, pincers open (hits the back rank)', cast: 'sinks into the heap (full_sunk)', hand: 'head', raise: ['seg_4', 'seg_5', 'seg_6', 'head'], strike: ['head', 'jaw_n', 'jaw_f'] }, build: () => require('./ossuary_grub').ossuaryGrub(false) },
    { key: 'undercroft_bats', name: 'Undercroft Bats', tier: 'small', w: TIERS.small[0], h: TIERS.small[1], flip: true, anim: { idle: 'the fliers circle, the hanging ones sway', attack: 'the swirl dives forward', cast: 'they shriek', hand: 'bat_1' }, build: () => require('./undercroft_bats').undercroftBats() },
    { key: 'votive_lamp', name: 'Votive Skull', tier: 'small', w: TIERS.small[0], h: TIERS.small[1], flip: true, anim: { idle: 'bobs on its fire, the candles flicker', attack: 'lunges, the jaw snapping, wax spattering', cast: 'the candles gutter, then flare back (its relighting)', hand: 'candles' }, build: () => require('./votive_lamp').votiveSkull() },
    { key: 'old_sexton', name: 'Old Sexton', tier: 'human', w: TIERS.human[0], h: TIERS.human[1], flip: true, anim: { idle: 'leans on the spade, the lantern swings', attack: 'two-handed spade swing at the front hero', cast: 'holds the lantern high (calls his rats)', hand: 'lantern', strike: ['upperarm_n', 'forearm_n', 'hand_n'] }, build: () => require('./old_sexton').oldSexton() },
    { key: 'ossuary_grub_sunk', name: 'Ossuary Grub (sunk)', tier: 'small', w: TIERS.small[0], h: TIERS.small[1], flip: true, build: () => require('./ossuary_grub').ossuaryGrub(true) },
  ],
};
