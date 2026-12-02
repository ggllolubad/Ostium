// The garth's townsfolk (2026-12-02): the abbey's lay brothers and novices and the refugees it shelters, each a person
// of their own instead of one hooded robe repeated. Drawn with the keeper kit (the same faces, hands, cloth and wear as
// the keepers) on the keeper canvas (560 x 860, ground 830, facing left), in parts so the game can set them moving:
// walkers have legs that swing at the hip, workers an arm or tool that works. Written with grim/keeperrig.js.
// Usage: node grim/folk.js [name ...]  -> grim/folk/<name>.svg, __<layer>.svg, .rig.json
const { Art, G, INK, smooth, limb, poly, blob } = require('../gr');
const { mix, dark, light } = require('./kit');
const KR = require('./keeperrig');
const fs = require('fs');
const f = n => +(+n).toFixed(1);
fs.mkdirSync('grim/folk', { recursive: true });

// ------------------------------------------------------------------ shared pieces
function kit(seed) { const a = new Art(560, 860, seed); return { a, R: a.R, K: require('./keeperkit')(a) }; }
// a leg from hip to toe: hose or bare shin, a turnshoe or a wrapped foot
function leg(a, hip, knee, ank, toe, o = {}) {
  a.limb([hip, knee, ank], [o.w || 50, (o.w || 50) * 0.86, (o.w || 50) * 0.7], { fill: o.col || '#4a443c', depth: 9, mottle: 0.5, hatch: 70, tex: 'url(#weave)', texOp: 0.4, grime: 0.6 });
  if (o.wrap) for (let k = 0; k < 3; k++) a.raw(`<path d="M${f(ank[0] - 20)} ${f(ank[1] - 34 + k * 12)} q20 6 40 -2" stroke="${INK}" stroke-width="4.4" fill="none"/><path d="M${f(ank[0] - 20)} ${f(ank[1] - 34 + k * 12)} q20 6 40 -2" stroke="${o.wrap}" stroke-width="2.6" fill="none"/>`);
  a.shape({ d: smooth([[ank[0] + 18, ank[1] - 8], [ank[0] + 20, ank[1] + 22], [toe[0] - 2, toe[1] + 4], [toe[0] - 10, toe[1] - 6], [ank[0] - 18, ank[1] - 2]], true, 0.4), fill: o.shoe || '#3a2c20', depth: 6, hatch: 20, ink: 1.8, grime: 0.7, mottle: 0.4 });
}
// a hood pulled up round the face: shadow inside, the face lit at its edge
function hood(a, F, col, k = 1) {
  const p = F.p;
  a.shape({ d: smooth([p(-34, -30), p(-20, -58), p(6, -66), p(32, -56), p(48, -30), p(54, 10), p(48, 50), p(30, 70), p(4, 74), p(-24, 62), p(-14, 50), p(10, 52), p(24, 30), p(26, -8), p(14, -34), p(-8, -42), p(-26, -34)], true, 0.5),
    fill: col, depth: 16 * k, ink: 1.8, hatch: 60, mottle: 0.5, grime: 0.5, tex: 'url(#weave)', texOp: 0.35,
    lines: [{ d: smooth([p(-28, -40), p(4, -58), p(36, -44)], false, 0.5), w: 1, op: 0.6 }], decals: a.fold(...p(30, -40), ...p(40, 40), 8) });
}
// a patch sewn on cloth, a tear with frayed threads
const patch = (a, x, y, w, h, col) => a.shape({ d: smooth([[x, y], [x + w, y + 2], [x + w + 2, y + h], [x - 1, y + h - 1]], true, 0.2), fill: col, depth: 3, ink: 1.2, hatch: 60, core: false, grime: 0.4,
  lines: [{ d: `M${x} ${y + 2} l3 2 l3 -2 l3 2 l3 -2 l3 2 l3 -2`, w: 0.8, op: 0.8 }] });
const tear = (x, y, l) => `<path d="M${f(x)} ${f(y)} l${f(l * 0.3)} ${f(l)} l${f(l * 0.3)} ${f(-l * 0.8)}" fill="#0e0a08" stroke="${INK}" stroke-width="0.8"/><path d="M${f(x + 2)} ${f(y + l * 0.6)} l-3 4 M${f(x + l * 0.5)} ${f(y + l * 0.5)} l3 5" stroke="${INK}" stroke-width="0.6"/>`;
const shadow = (a, cx, w) => a.raw(a.ground(cx, 830, w, 11));

const CAST = {};

// ------------------------------------------------------------------ Brother Odo, lay brother, sweeping the paths
// Short and bandy, sleeves pushed up, a besom of birch twigs, a coarse undyed habit kilted to the shin. He sweeps.
CAST.sweeper = () => {
  const { a, R, K } = kit(5101);
  const SKIN = '#c09070', HAB = '#6a5e4c';
  shadow(a, 270, 150);
  leg(a, [236, 620], [228, 706], [226, 790], [180, 822], { col: '#4a4238', wrap: '#7a6a52' });
  leg(a, [298, 620], [306, 706], [310, 792], [264, 826], { col: '#4a4238', wrap: '#7a6a52' });
  K.habit({ cx: 266, sh: 330, sw: 112, waist: 480, hem: 724, flare: 1.14, col: HAB, dirt: 0.35, folds: [[-0.6, -0.05], [-0.2, 0.03], [0.3, -0.03], [0.7, 0.06]] });
  patch(a, 300, 600, 30, 34, '#5a5040');
  a.raw(tear(210, 680, 20));
  K.rope(194, 340, 476, '#8a7a5a', 70);
  K.cowl(268, 326, 150, dark(HAB, 0.12));
  a.limb([[260, 334], [254, 304]], [54, 50], { fill: SKIN, depth: 9, mottle: 0.5, hatch: 120 });
  a.layer('head', [256, 312]);
  const F = K.face({ x: 240, y: 252, k: 1.0, skin: SKIN, age: 0.55, nose: 'snub', brow: 0.5, mouth: 'thin', eye: 'narrow', cheek: 0.7, jaw: 1.1, browCol: '#5a4a3a', stubble: '#6a5a48' });
  K.hair(F, 'tonsure', '#6a5a48', 1.0);
  a.layer('body');
  K.arm({ sh: [184, 350], el: [168, 444], wr: [190, 520], col: HAB, w: 1.15, skin: SKIN, rolled: true, hand: false, hatch: 120 });
  // the besom: a long ash handle, the birch head on the ground before him
  a.layer('arm', [330, 350]);
  const top = [262, 404], base = [96, 790];
  a.shape({ d: limb([top, base], [10, 12]), fill: G.wood, depth: 3, ink: 1.6, hatch: 20, core: false, tex: 'url(#grain)', texOp: 0.5 });
  let tw = '';
  for (let k = 0; k < 26; k++) { const t = (k / 25 - 0.5), x0 = base[0] + 10 + t * 12, y0 = base[1] - 30; tw += `<path d="M${f(x0)} ${f(y0)} Q${f(x0 - 18 + t * 40)} ${f(y0 + 18)} ${f(x0 - 46 + t * 110 + (R() - 0.5) * 12)} ${f(826 + (R() - 0.5) * 6)}" stroke="${k % 3 ? '#6a5236' : '#4a3a28'}" stroke-width="${f(1.2 + R())}" fill="none"/>`; }
  a.raw(tw + `<path d="M${base[0] - 2} ${base[1] - 34} l26 6 M${base[0] - 4} ${base[1] - 26} l28 6" stroke="${INK}" stroke-width="4"/><path d="M${base[0] - 2} ${base[1] - 34} l26 6 M${base[0] - 4} ${base[1] - 26} l28 6" stroke="#8a7a5a" stroke-width="2.2"/>`);
  K.arm({ sh: [330, 350], el: [318, 446], wr: [232, 484], col: HAB, w: 1.15, skin: SKIN, rolled: true, hand: false, hatch: 120 });
  K.hand([232, 484], SKIN, [-0.55, 1], 1.4, 'grip');
  K.hand([196, 556], SKIN, [-0.55, 1], 1.35, 'grip');
  return { a, anim: { loop: 'sweep' } };
};

// ------------------------------------------------------------------ Aelfric, a novice, carrying water on a yoke
// Gangly, fifteen or so, ears sticking out, a novice's undyed tunic to the knee, bare shins, a yoke across the shoulders
// with two slopping buckets. Walks.
CAST.novice = () => {
  const { a, R, K } = kit(5203);
  const SKIN = '#cca084', TUN = '#8a8068';
  shadow(a, 270, 120);
  a.layer('leg_f', [250, 600]);
  leg(a, [250, 600], [244, 700], [244, 790], [198, 822], { col: SKIN, w: 40, shoe: '#4a3a28' });
  a.layer('leg_n', [290, 600]);
  leg(a, [290, 600], [296, 700], [300, 792], [254, 826], { col: SKIN, w: 42, shoe: '#4a3a28' });
  a.layer('body');
  K.habit({ cx: 270, sh: 320, sw: 92, waist: 470, hem: 652, flare: 1.12, col: TUN, dirt: 0.25, folds: [[-0.6, -0.04], [0.1, 0.02], [0.6, 0.05]] });
  K.rope(206, 334, 466, '#6a5a44', 50);
  a.limb([[262, 326], [256, 298]], [42, 40], { fill: SKIN, depth: 8, mottle: 0.4, hatch: 120 });
  // the yoke across the shoulders, ropes to the buckets either side
  const bucket = (x, y) => {
    a.raw(`<path d="M${x} ${y - 90} L${x - 22} ${y - 4} M${x} ${y - 90} L${x + 22} ${y - 4}" stroke="${INK}" stroke-width="2.4"/>`);
    a.shape({ d: smooth([[x - 26, y - 6], [x + 26, y - 6], [x + 22, y + 46], [x - 22, y + 46]], true, 0.15), fill: G.wood, depth: 8, ink: 2, hatch: 20, tex: 'url(#grain)', texOp: 0.5, grime: 0.4,
      lines: [{ d: `M${x - 25} ${y + 6} L${x + 25} ${y + 6} M${x - 23} ${y + 36} L${x + 23} ${y + 36}`, w: 3, col: '#3a3632' }] });
    a.raw(`<ellipse cx="${x}" cy="${y - 6}" rx="26" ry="6" fill="#3a4a4c" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 14} ${y - 6} q6 -2 12 0" stroke="#a8c0c4" stroke-width="1.4" fill="none"/>` +
      `<path d="M${x + 22} ${y + 10} q3 10 1 18" stroke="#7a9aa0" stroke-width="2" fill="none" opacity="0.7"/>`);
  };
  a.layer('yoke', [270, 318]);
  bucket(112, 470); bucket(428, 470);
  a.shape({ d: smooth([[100, 368], [270, 304], [440, 368], [436, 380], [270, 318], [104, 380]], true, 0.3), fill: G.woodD, depth: 5, ink: 1.8, hatch: 20, tex: 'url(#grain)', texOp: 0.5 });
  K.arm({ sh: [208, 340], el: [168, 400], wr: [140, 370], col: TUN, w: 0.95, skin: SKIN, rolled: true, hand: false, hatch: 120 });
  K.hand([140, 370], SKIN, [-0.4, -1], 1.2, 'grip');
  K.arm({ sh: [332, 340], el: [372, 400], wr: [398, 360], col: TUN, w: 0.95, skin: SKIN, rolled: true, hand: false, hatch: 120 });
  K.hand([398, 360], SKIN, [0.4, -1], 1.2, 'grip');
  a.layer('head', [258, 304]);
  const F = K.face({ x: 242, y: 240, k: 0.96, skin: SKIN, age: 0.0, nose: 'straight', brow: 0.2, mouth: 'set', eye: 'open', cheek: 0.5, jaw: 0.92, browCol: '#6a4a30' });
  K.hair(F, 'crop', '#7a5434', 0.96);
  // ears that stick out, a few spots
  a.raw(`<path d="${smooth([F.p(12, -12), F.p(26, -20), F.p(30, 0), F.p(18, 10)], true, 0.5)}" fill="${SKIN}" stroke="${INK}" stroke-width="1.4"/>` + [[-20, 14], [-6, 30]].map(([u, v]) => `<circle cx="${f(F.p(u, v)[0])}" cy="${f(F.p(u, v)[1])}" r="1.6" fill="#b05a4a" opacity="0.7"/>`).join(''));
  return { a, anim: { loop: 'walk', speed: 1.0 } };
};

// ------------------------------------------------------------------ a pilgrim on the road, staff and scallop shell
// Weathered, broad-brimmed hat with a lead scallop badge, a long travel-stained cloak, a satchel, a staff with a gourd.
CAST.pilgrim = () => {
  const { a, R, K } = kit(5307);
  const SKIN = '#b48a6a', CLOAK = '#4e4636', HAT = '#3e362a';
  shadow(a, 270, 130);
  a.layer('leg_f', [250, 610]);
  leg(a, [250, 610], [244, 706], [244, 792], [198, 822], { col: '#3a3630', wrap: '#6a5a44' });
  a.layer('leg_n', [292, 610]);
  leg(a, [292, 610], [298, 706], [302, 792], [256, 826], { col: '#3a3630', wrap: '#6a5a44' });
  a.layer('body');
  K.habit({ cx: 270, sh: 326, sw: 104, waist: 480, hem: 716, flare: 1.2, col: CLOAK, dirt: 0.6, folds: [[-0.7, -0.06], [-0.3, 0.04], [0.2, -0.03], [0.6, 0.06], [0.85, 0.1]] });
  patch(a, 214, 560, 32, 40, '#5e5442'); a.raw(tear(330, 640, 26));
  // satchel on a strap across the body
  a.raw(`<path d="M214 336 L352 520" stroke="${INK}" stroke-width="8"/><path d="M214 336 L352 520" stroke="${G.leatherD}" stroke-width="5"/>`);
  a.shape({ d: smooth([[328, 500], [384, 500], [388, 566], [332, 570]], true, 0.3), fill: G.leather, depth: 8, ink: 1.8, hatch: 30, grime: 0.6, mottle: 0.4, lines: [{ d: 'M330 520 Q358 530 386 520', w: 1.4 }] });
  a.limb([[262, 334], [256, 304]], [48, 46], { fill: SKIN, depth: 8, mottle: 0.5, hatch: 120 });
  K.arm({ sh: [330, 350], el: [340, 450], wr: [300, 520], col: CLOAK, w: 1.1, skin: SKIN, hand: 'rest', dir: [-0.3, 1], hatch: 120, wide: 0.9 });
  a.layer('head', [258, 312]);
  const F = K.face({ x: 242, y: 250, k: 1.0, skin: SKIN, age: 0.75, nose: 'hook', brow: 0.7, mouth: 'set', eye: 'narrow', cheek: 0.5, jaw: 1.0, browCol: '#8a8278', beard: '#8a8478' });
  // the broad hat, its brim turned up at the front, the scallop pinned to it
  a.shape({ d: smooth([F.p(-70, -26), F.p(-30, -40), F.p(10, -42), F.p(58, -30), F.p(66, -20), F.p(20, -24), F.p(-30, -22), F.p(-74, -16)], true, 0.4), fill: HAT, depth: 6, ink: 1.8, hatch: 30, mottle: 0.4, grime: 0.5 });
  a.shape({ d: smooth([F.p(-28, -36), F.p(-22, -70), F.p(10, -80), F.p(36, -66), F.p(38, -34)], true, 0.4), fill: HAT, depth: 10, ink: 1.8, hatch: 30, mottle: 0.4, grime: 0.5 });
  { const c = F.p(-36, -44); a.raw(`<path d="M${f(c[0] - 8)} ${f(c[1] + 6)} Q${f(c[0])} ${f(c[1] - 12)} ${f(c[0] + 8)} ${f(c[1] + 6)} Z" fill="#a8a49a" stroke="${INK}" stroke-width="1.2"/><path d="M${f(c[0])} ${f(c[1] - 4)} L${f(c[0])} ${f(c[1] + 6)} M${f(c[0] - 4)} ${f(c[1] - 2)} L${f(c[0] - 4)} ${f(c[1] + 5)} M${f(c[0] + 4)} ${f(c[1] - 2)} L${f(c[0] + 4)} ${f(c[1] + 5)}" stroke="${INK}" stroke-width="0.8"/>`); }
  // the staff arm: planted ahead with each step
  a.layer('arm', [210, 350]);
  a.shape({ d: limb([[150, 240], [126, 828]], [10, 12]), fill: G.woodD, depth: 3, ink: 1.6, hatch: 20, core: false, tex: 'url(#grain)', texOp: 0.5 });
  a.shape({ d: blob(146, 290, 16, R, 9, 0.15), fill: '#a8884a', depth: 6, ink: 1.6, hatch: 30 });
  K.arm({ sh: [210, 350], el: [178, 440], wr: [148, 420], col: CLOAK, w: 1.1, skin: SKIN, hand: false, hatch: 120, wide: 0.9 });
  K.hand([148, 420], SKIN, [-0.05, -1], 1.3, 'grip');
  return { a, anim: { loop: 'walk', speed: 0.8, staff: true } };
};

// ------------------------------------------------------------------ a porter with a sack on his shoulder
// Thick-necked, sleeveless jerkin over a shirt, a sack of grain on the near shoulder steadied by one hand. Walks.
CAST.porter = () => {
  const { a, R, K } = kit(5411);
  const SKIN = '#a87a5c', SHIRT = '#8a7e66', JERK = '#5a4632';
  shadow(a, 270, 140);
  a.layer('leg_f', [248, 590]);
  leg(a, [248, 590], [238, 700], [236, 790], [190, 822], { col: '#4a4034', w: 56 });
  a.layer('leg_n', [296, 590]);
  leg(a, [296, 590], [304, 700], [306, 792], [260, 826], { col: '#4a4034', w: 56 });
  a.layer('body');
  K.habit({ cx: 272, sh: 330, sw: 122, waist: 480, hem: 640, flare: 1.08, col: SHIRT, dirt: 0.4, folds: [[-0.5, -0.04], [0.2, 0.03], [0.65, 0.05]] });
  a.shape({ d: smooth([[176, 340], [366, 340], [374, 520], [362, 600], [180, 604], [168, 520]], true, 0.3), fill: JERK, depth: 18, ink: 2.2, hatch: 60, mottle: 0.5, grime: 0.6,
    lines: [{ d: 'M272 344 L272 600', w: 1.6 }, ...[380, 420, 460, 500].map(y => ({ d: `M266 ${y} l12 0`, w: 2.2 }))], decals: a.stain(220, 540, 26, '#1a120a', 0.5) });
  a.shape({ d: smooth([[170, 470], [372, 466], [374, 488], [172, 492]], true, 0.3), fill: G.leatherD, depth: 4, ink: 1.8, hatch: 20, core: false });
  K.arm({ sh: [184, 352], el: [168, 452], wr: [176, 540], col: SKIN, w: 1.25, skin: SKIN, hand: 'fist', dir: [-0.1, 1], hatch: 120 });
  a.limb([[264, 336], [256, 302]], [68, 62], { fill: SKIN, depth: 10, mottle: 0.5, hatch: 120 });
  a.layer('head', [256, 312]);
  const F = K.face({ x: 236, y: 252, k: 1.0, skin: SKIN, age: 0.4, nose: 'round', brow: 0.9, mouth: 'set', eye: 'narrow', cheek: 0.4, jaw: 1.2, browCol: '#3a2a1e', stubble: '#3a2a1e' });
  K.hair(F, 'crop', '#3a2a1e', 1.0);
  a.layer('sack', [330, 330]);
  a.shape({ d: smooth([[250, 300], [330, 244], [430, 250], [460, 300], [420, 352], [330, 360], [270, 344]], true, 0.5), fill: '#b8a47a', depth: 24, ink: 2.2, hatch: 60, mottle: 0.5, grime: 0.5, tex: 'url(#weave)', texOp: 0.6,
    decals: a.fold(320, 260, 340, 350, 8) + a.stain(400, 320, 20, '#5a4a2a', 0.4), lines: [{ d: 'M440 262 l14 -12 M446 270 l16 -6', w: 2.4 }] });
  K.arm({ sh: [336, 352], el: [304, 440], wr: [268, 352], col: SKIN, w: 1.2, skin: SKIN, hand: false, hatch: 120 });
  K.hand([268, 352], SKIN, [-0.15, -1], 1.35, 'grip');
  return { a, anim: { loop: 'walk', speed: 0.9 } };
};

// ------------------------------------------------------------------ Old Mag, a refugee woman, shawl and stick
// Bent with age, a headscarf and a shawl over a patched kirtle, leaning on a stick, a wooden bowl held to her chest.
CAST.crone = () => {
  const { a, R, K } = kit(5509);
  const SKIN = '#c09a82', KIRT = '#5a4a44', SHAWL = '#6a5a3e';
  shadow(a, 270, 130);
  for (const [x, t] of [[244, 204], [300, 262]]) a.shape({ d: smooth([[x + 16, 806], [x + 18, 828], [t - 6, 830], [t - 12, 820], [x - 14, 810]], true, 0.4), fill: '#3a2e24', depth: 4, hatch: 20, ink: 1.6, grime: 0.6 });
  K.habit({ cx: 270, sh: 352, sw: 100, waist: 500, hem: 816, flare: 1.18, col: KIRT, dirt: 0.5, folds: [[-0.6, -0.04], [-0.1, 0.03], [0.4, -0.02], [0.8, 0.06]] });
  patch(a, 228, 640, 36, 40, '#4a3e38'); patch(a, 310, 720, 28, 30, '#6a5a50');
  a.shape({ d: smooth([[170, 360], [270, 330], [370, 362], [380, 470], [320, 520], [270, 500], [216, 520], [164, 470]], true, 0.4), fill: SHAWL, depth: 18, ink: 2, hatch: 60, mottle: 0.5, grime: 0.5, tex: 'url(#weave)', texOp: 0.6,
    lines: Array.from({ length: 9 }, (_, i) => ({ d: `M${174 + i * 22} ${470 + (i % 2) * 6} l-2 22`, w: 1, op: 0.7 })) });
  a.limb([[262, 360], [252, 330]], [46, 44], { fill: SKIN, depth: 8, mottle: 0.5, hatch: 120 });
  a.layer('head', [254, 336]);
  const F = K.face({ x: 236, y: 282, k: 0.94, skin: SKIN, age: 1.0, nose: 'hook', brow: 0.3, mouth: 'thin', eye: 'narrow', cheek: 0.3, jaw: 0.95, browCol: '#a8a49a' });
  a.shape({ d: smooth([F.p(-30, -30), F.p(-10, -58), F.p(24, -60), F.p(46, -30), F.p(50, 20), F.p(40, 50), F.p(26, 40), F.p(24, 0), F.p(10, -36), F.p(-20, -36)], true, 0.5), fill: '#7a6a5a', depth: 8, ink: 1.6, hatch: 60, mottle: 0.4, grime: 0.4,
    lines: [{ d: smooth([F.p(-26, -40), F.p(10, -52), F.p(40, -36)], false, 0.5), w: 1, op: 0.6 }] });
  a.raw(`<path d="M${F.p(-28, -30).join(' ')} l-6 4 M${F.p(-28, -26).join(' ')} l-8 0" stroke="#a8a49a" stroke-width="1.6"/>`);
  a.layer('body');
  K.arm({ sh: [330, 372], el: [330, 456], wr: [262, 450], col: SHAWL, w: 1.0, skin: SKIN, hand: false, hatch: 120, wide: 0.8 });
  a.shape({ d: 'M214 442 Q248 470 284 442 L280 452 Q248 478 218 452 Z', fill: G.wood, depth: 4, ink: 1.6, hatch: 20, core: false, tex: 'url(#grain)', texOp: 0.4 });
  K.hand([262, 450], SKIN, [-1, 0.1], 1.1, 'rest');
  a.layer('arm', [190, 372]);
  a.shape({ d: limb([[120, 470], [104, 830]], [9, 10]), fill: G.woodD, depth: 3, ink: 1.6, hatch: 20, core: false, tex: 'url(#grain)', texOp: 0.5 });
  K.arm({ sh: [190, 372], el: [150, 444], wr: [122, 480], col: SHAWL, w: 1.0, skin: SKIN, hand: false, hatch: 120, wide: 0.8 });
  K.hand([122, 480], SKIN, [-0.05, 1], 1.15, 'grip');
  return { a, anim: { loop: 'cough' }, tilt: [-9, 280, 830] };
};

// ------------------------------------------------------------------ a beggar sat against the almonry wall
// A one-legged ex-soldier: an old gambeson gone grey, the empty hose knotted at the knee, a crutch laid by, bowl out.
CAST.beggar = () => {
  const { a, R, K } = kit(5613);
  const SKIN = '#a8866e', GAMB = '#6e6a5a';
  a.raw(a.ground(280, 830, 190, 12));
  // the crutch laid along the ground behind him
  a.shape({ d: limb([[470, 818], [130, 806]], [9, 9]), fill: G.woodD, depth: 3, ink: 1.6, hatch: 20, core: false });
  a.shape({ d: limb([[460, 812], [476, 790]], [16, 16]), fill: G.wood, depth: 3, ink: 1.6, hatch: 20, core: false });
  // seated: the good leg drawn up, the stump laid forward
  a.limb([[300, 760], [200, 738], [176, 818]], [70, 58, 46], { fill: '#4e4a40', depth: 10, mottle: 0.5, hatch: 70, tex: 'url(#weave)', texOp: 0.4, grime: 0.6 });
  a.shape({ d: smooth([[196, 800], [198, 826], [130, 830], [124, 818], [160, 806]], true, 0.4), fill: '#3a2c20', depth: 6, hatch: 20, ink: 1.8, grime: 0.7 });
  a.limb([[310, 800], [236, 806]], [70, 62], { fill: '#4e4a40', depth: 10, mottle: 0.5, hatch: 70, tex: 'url(#weave)', texOp: 0.4, grime: 0.6 });
  a.raw(`<path d="M232 790 q-12 14 2 30" stroke="${INK}" stroke-width="2" fill="none"/><path d="M228 800 l-8 -4 M228 808 l-10 2" stroke="${INK}" stroke-width="1.6"/>`);
  // the body against the wall: gambeson quilted in diamonds, torn at the shoulder
  a.shape({ d: smooth([[236, 520], [292, 500], [356, 512], [372, 600], [364, 790], [290, 806], [230, 790], [224, 640]], true, 0.4), fill: GAMB, depth: 22, ink: 2.2, hatch: 60, mottle: 0.5, grime: 0.7,
    decals: Array.from({ length: 8 }, (_, i) => `<path d="M${234 + i * 18} 520 L${234 + i * 18 - 60} 800 M${234 + i * 18 - 40} 520 L${234 + i * 18 + 20} 800" stroke="${INK}" stroke-width="0.8" opacity="0.5"/>`).join('') + tear(330, 520, 24) + a.stain(300, 700, 30, '#1a140e', 0.5) });
  a.limb([[290, 512], [282, 484]], [48, 46], { fill: SKIN, depth: 8, mottle: 0.5, hatch: 120 });
  K.arm({ sh: [350, 530], el: [356, 630], wr: [320, 700], col: GAMB, w: 1.0, skin: SKIN, hand: 'rest', dir: [-0.5, 1], hatch: 120, wide: 0.8 });
  a.layer('head', [284, 496]);
  const F = K.face({ x: 266, y: 434, k: 0.98, skin: SKIN, age: 0.6, nose: 'round', brow: 0.6, mouth: 'frown', eye: 'narrow', cheek: 0.6, jaw: 1.05, browCol: '#4a3e30', beard: '#5a4a3a', scars: [[[-26, -20], [-16, -6], [-14, 8]]] });
  hood(a, F, '#4a4234', 1);
  a.layer('arm', [240, 540]);
  K.arm({ sh: [240, 540], el: [190, 610], wr: [130, 620], col: GAMB, w: 1.0, skin: SKIN, hand: false, hatch: 120, wide: 0.8 });
  a.shape({ d: 'M84 604 Q118 642 156 604 L152 616 Q118 652 88 616 Z', fill: G.wood, depth: 4, ink: 1.6, hatch: 20, core: false, tex: 'url(#grain)', texOp: 0.4 });
  K.hand([130, 620], SKIN, [-1, 0.2], 1.15, 'rest');
  return { a, anim: { loop: 'beg' } };
};

// ------------------------------------------------------------------ a woman kneeling in prayer at the church porch
CAST.kneeler = () => {
  const { a, R, K } = kit(5719);
  const SKIN = '#c4a088', DRESS = '#4e4a52', VEIL = '#8a8274';
  a.raw(a.ground(290, 830, 150, 11));
  // kneeling: thighs down to the knee on the flags, shins laid back, soles up
  a.limb([[320, 640], [300, 790]], [84, 70], { fill: DRESS, depth: 12, mottle: 0.5, hatch: 70, grime: 0.6 });
  a.limb([[300, 800], [420, 808]], [56, 44], { fill: DRESS, depth: 10, mottle: 0.5, hatch: 70, grime: 0.6 });
  a.shape({ d: smooth([[416, 784], [446, 790], [452, 820], [420, 826]], true, 0.4), fill: '#3a2c20', depth: 5, hatch: 20, ink: 1.6 });
  a.shape({ d: smooth([[238, 420], [300, 398], [364, 420], [374, 560], [372, 700], [330, 820], [262, 824], [244, 700], [234, 560]], true, 0.4), fill: DRESS, depth: 24, ink: 2.2, hatch: 60, mottle: 0.5, grime: 0.5,
    decals: a.fold(270, 560, 262, 800, 8) + a.fold(340, 560, 350, 800, 8) + a.stain(300, 800, 30, '#1a140e', 0.5) });
  a.limb([[296, 410], [288, 380]], [44, 42], { fill: SKIN, depth: 8, mottle: 0.4, hatch: 120 });
  a.layer('head', [290, 392]);
  const F = K.face({ x: 270, y: 330, k: 0.92, skin: SKIN, age: 0.35, nose: 'straight', brow: 0.3, mouth: 'thin', eye: 'closed', cheek: 0.4, jaw: 0.95, browCol: '#5a4a3a' });
  K.wimple(F, '#b8b0a0', VEIL, 0.92);
  a.layer('arm', [330, 430]);
  K.arm({ sh: [254, 430], el: [222, 500], wr: [214, 430], col: DRESS, w: 0.95, skin: SKIN, hand: false, hatch: 120, wide: 0.8 });
  K.arm({ sh: [340, 432], el: [300, 512], wr: [222, 440], col: DRESS, w: 0.95, skin: SKIN, hand: false, hatch: 120, wide: 0.8 });
  K.hand([220, 436], SKIN, [-0.2, -1], 1.1, 'open');
  // a rosary of wooden beads hanging from the joined hands
  a.raw(Array.from({ length: 9 }, (_, i) => `<circle cx="${f(214 + Math.sin(i * 0.6) * 8)}" cy="${f(454 + i * 9)}" r="3.4" fill="#6a4a2a" stroke="${INK}" stroke-width="1"/>`).join(''));
  return { a, anim: { loop: 'pray' } };
};

// ------------------------------------------------------------------ a gravedigger at the far end of the garth
// Stripped to his shirt, a wooden spade shod with iron. He digs.
CAST.digger = () => {
  const { a, R, K } = kit(5821);
  const SKIN = '#b08468', SHIRT = '#8a8270';
  shadow(a, 260, 170);
  // a heap of turned earth before him
  a.shape({ d: smooth([[20, 830], [50, 796], [100, 786], [150, 800], [176, 830]], true, 0.4), fill: '#3a2e22', depth: 8, ink: 1.6, hatch: 30, mottle: 0.6, grime: 0.8 });
  leg(a, [244, 600], [236, 700], [236, 790], [190, 822], { col: '#4a4238', wrap: '#6a5a44' });
  // the near leg raised, his foot on the spade's tread
  leg(a, [298, 600], [236, 650], [196, 718], [150, 722], { col: '#4a4238', wrap: '#6a5a44' });
  K.habit({ cx: 268, sh: 330, sw: 104, waist: 480, hem: 640, flare: 1.1, col: SHIRT, dirt: 0.6, folds: [[-0.5, -0.04], [0.2, 0.03], [0.6, 0.05]] });
  a.raw(tear(300, 560, 22));
  a.shape({ d: smooth([[176, 470], [362, 466], [364, 486], [178, 490]], true, 0.3), fill: G.leatherD, depth: 4, ink: 1.8, hatch: 20, core: false });
  a.limb([[262, 336], [256, 304]], [52, 48], { fill: SKIN, depth: 8, mottle: 0.5, hatch: 120 });
  a.layer('head', [256, 312]);
  const F = K.face({ x: 240, y: 252, k: 1.0, skin: SKIN, age: 0.7, nose: 'round', brow: 0.7, mouth: 'set', eye: 'narrow', cheek: 0.5, jaw: 1.1, browCol: '#6a6258', stubble: '#7a7268' });
  K.hair(F, 'crop', '#8a8278', 1.0);
  // the spade and both arms on its handle: the game drives it down and levers it back
  a.layer('arm', [270, 360]);
  a.shape({ d: limb([[176, 410], [150, 760]], [11, 13]), fill: G.wood, depth: 3, ink: 1.6, hatch: 20, core: false, tex: 'url(#grain)', texOp: 0.5 });
  a.shape({ d: smooth([[124, 740], [178, 744], [172, 826], [150, 836], [128, 826]], true, 0.3), fill: G.wood, depth: 6, ink: 1.8, hatch: 20, tex: 'url(#grain)', texOp: 0.5,
    lines: [{ d: 'M128 826 L172 828', w: 4, col: G.iron }, { d: 'M120 740 L182 744', w: 3, col: G.iron }] });
  a.raw(`<path d="M156 404 L196 410" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M156 404 L196 410" stroke="${G.wood}" stroke-width="6" stroke-linecap="round"/>`);
  K.arm({ sh: [208, 350], el: [176, 400], wr: [170, 410], col: SHIRT, w: 1.1, skin: SKIN, rolled: true, hand: false, hatch: 120 });
  K.hand([170, 412], SKIN, [-1, 0.1], 1.3, 'grip');
  K.arm({ sh: [330, 352], el: [270, 440], wr: [176, 500], col: SHIRT, w: 1.1, skin: SKIN, rolled: true, hand: false, hatch: 120 });
  K.hand([174, 500], SKIN, [-0.1, 1], 1.3, 'grip');
  return { a, anim: { loop: 'dig' } };
};

// ------------------------------------------------------------------ a wounded man on a pallet in the refugees' corner
CAST.wounded = () => {
  const { a, R, K } = kit(5927);
  const SKIN = '#b49a84';
  a.raw(a.ground(280, 830, 240, 12));
  a.shape({ d: smooth([[40, 830], [60, 800], [500, 798], [520, 830]], true, 0.2), fill: '#6a5e46', depth: 6, ink: 1.8, hatch: 60, mottle: 0.5, grime: 0.6, tex: 'url(#weave)', texOp: 0.5 });
  // the blanket over him, feet raised in a lump at the right, a dark stain at the side
  a.layer('chest', [300, 800]);
  a.shape({ d: smooth([[110, 800], [160, 744], [250, 726], [340, 734], [420, 752], [470, 742], [496, 770], [490, 802]], true, 0.45), fill: '#5a4a40', depth: 18, ink: 2.2, hatch: 60, mottle: 0.5, grime: 0.6, tex: 'url(#weave)', texOp: 0.6,
    decals: a.stain(280, 770, 26, G.blood, 0.55) + a.fold(200, 750, 260, 800, 8) + a.fold(380, 750, 420, 800, 7) });
  a.layer('head', [120, 760]);
  a.shape({ d: smooth([[70, 790], [110, 770], [150, 784], [140, 806], [80, 808]], true, 0.4), fill: '#8a8270', depth: 8, ink: 1.6, hatch: 60, mottle: 0.4 });
  const F = K.face({ x: 104, y: 742, k: 0.78, skin: SKIN, age: 0.4, nose: 'straight', brow: 0.4, mouth: 'open', eye: 'closed', cheek: 0.1, jaw: 1.0, browCol: '#4a3a2a', stubble: '#4a3a2a' });
  // the head bandage, blood through it at the brow
  a.shape({ d: smooth([F.p(-30, -30), F.p(-10, -48), F.p(24, -46), F.p(36, -24), F.p(30, -16), F.p(-26, -18)], true, 0.4), fill: '#c8c0ac', depth: 4, ink: 1.4, hatch: 60, decals: a.stain(...F.p(-14, -28), 8, G.blood, 0.6),
    lines: [{ d: smooth([F.p(-28, -24), F.p(0, -32), F.p(32, -22)], false, 0.5), w: 0.8, op: 0.6 }] });
  return { a, anim: { loop: 'breathe' } };
};

const only = process.argv.slice(2);
for (const [name, make] of Object.entries(CAST)) {
  if (only.length && !only.includes(name)) continue;
  const { a, anim, tilt } = make();
  KR.write(a, `grim/folk/${name}`, anim, tilt || null);
  console.log('folk', name);
}
