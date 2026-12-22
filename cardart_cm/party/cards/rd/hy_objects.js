'use strict';
// Hybrid object cards made by rule (HYBRID_STYLE.md §5, the logic pass in art/party/LOGIC_PASS.md). Every object card
// shows the game's own object model doing one verb that its card and its nature allow:
//   the card decides whether the act lands on foes (an attack, or anything aimed at enemies), guards (a block),
//   rises (a power, a draw, a heal, an ally's card) or looms (a curse);
//   the object's nature decides how it lands: a flask is thrown, a bucket poured, a bell rung, a censer swung on its
//   chain, a blade or tool struck, a millstone dropped, a lamp, eye, book or mirror sends its course out to the foe,
//   a cord or chain binds.
// Streams start at the object's own mouth, spout, lip or face (rd/tools/objmeta.py measures them on the cut-out).
const fs = require('fs'), path = require('path');
const hy = require('./hy');
const S = require('../samples');
const DK = require('../dyn_kit');
const OBJ = '/home/claude/ostium/build/emblem2/_objcut';
let META; const meta = id => { META = META || JSON.parse(fs.readFileSync(path.join(OBJ, 'meta.json'), 'utf8')); return META[id]; };

// how each object acts on a foe, by its name
const FAMILY = [
  ['ring', /bell(?!ows)|oliphant|(?<!ink|drinking)horn|organpipes|drum|panpipes|belfry|gong|knocker|bellwheel/],
  ['pour', /bucket|basin|ewer|kettle|cup|bowl|cauldron|wateringcan|ladle|spoon|funnel|aspergillum|cruet|amphora|chalice|jar|jug|crock|tankard|costrel|demijohn|roemer|quaich|stirrupcup|porringer|broth|font|spigot|wassail|chamberpot|matula|albarello|crucible|posnet|warmingpan|oilstock|paten|scryingbowl|drinkinghorn|cordial|casebottle|onionbottle|retort|alembic|still|athanor|pelican|ampoule|vial|dropper|squirt|inkpot|inkwell|inkhorn|reservoir|mortar|witchbottle|leechjar|cuppingglass/],
  ['swing', /thurible|plumbbob|pendulum|censer|lantern|scourge|flail|noose|weathervane|pulley/],
  ['bash', /shield|buckler|pavise|gauntlet|^hand$|boot|mitten|palm|fist|breastplate|hauberk|greathelm/],
  ['strike', /sword|knife|shears|pincers|hammer|axe|saw|razor|lancet|fleam|rapier|maingauche|tongs|fireshovel|quill|reedpen|dividers|spur|stakes|scythe|sickle|antler|shard|icicles|horseshoe|firesteel|flint|match|scabbard|caltrops|barbs|bramble|thorn|ironrose/],
  ['crash', /millstone|anvil|coffin|column|keg|door|weights|block|anchor|wheel|chair|settle|portcullis|ironmaiden|merlon|lychgate|gallows|pulpit|lectern|screwpress|steelyard|scales|cradle|hearth|firedog|yoke|drawbar|armreliquary|reliquary|chest|medchest|orb|greatbell|crown|cog|mainspring|clock|orrery|armillary|astrolabe|sundial|bonepile|ramskull|tapestry|banner/],
  ['bind', /cord|rope|chain|manacles|padlock|bandage|skein|spindle|suture|tourniquet|bound|embroidery|laundry|robe|bandolier/],
  ['throw', /flask|firepot|gourd|phial|bomb|keg|egg|stone|hagstone|pomegranate|bread|puffball|mushroom|wasp|beetle|blowfly|swallow|magpie|raven|rats|ratsack|skep|sack|purse|basket|shell|salt|herbs|barkbundle|mitten|boot|glove|gauntlet|knucklebones|astragali|dice|sixring|signet|waxseal|waxheart|poppet|twinpoppet|bone|finger|talisman|sigilstone|coin|witchball|candle|torch|coalpan|flashpan/],
  // everything else sends its course out to the foe: lamps, eyes, mirrors, books, skulls, icons
];
function familyOf(name) { for (const [f, re] of FAMILY) if (re.test(name)) return f; return 'emit'; }

// what the card does: the act lands on foes, guards, rises or looms
const SELF_T = new Set(['cap', 'apply_next', 'energy', 'self_dmg', 'attune', 'add', 'improve']);
function actOf(card, kind) {
  const fx = new Set((card.fx || []).map(f => f.t)), tgt = card.target || 'self', type = DK.typeOf(card);
  if (kind === 'curse') return 'loom';
  // aimed at enemies, and something in it actually lands on one (a card aimed at a foe whose every effect is on the
  // user, like the Brass Reservoir's, does not draw a blow)
  if ((tgt === 'enemy' || tgt === 'all_enemies') && (card.fx || []).some(f => !SELF_T.has(f.t) && (!f.to || /target|adjacent|behind|enem/.test(f.to)))) return 'foe';
  if (fx.has('block') || fx.has('ward') || fx.has('guard') || fx.has('armor')) return 'guard';
  return 'rise';
}

function objCard(id, { course } = {}) {
  const card = S.CARDS[id], d = S.describe(id).split(' '), kind = d[0], name = d[1];
  const cs0 = hy.courseOf(id, course), cs = kind === 'curse' && !hy.ELEM.includes(cs0) ? 'void' : cs0, isEl = hy.ELEM.includes(cs);
  const act = actOf(card, kind), fam = familyOf(name), many = card.target === 'all_enemies';
  const C = hy.card(id, { course: cs, land: act === 'foe' ? [820, 320] : [560, 290] });
  C.objName = name; C.verb = act === 'foe' ? fam : act;
  const M = meta(id); if (!M) throw new Error('no cut-out for ' + id);
  const asp = M.w / M.h, H0 = asp > 1.6 ? 300 : asp > 1.1 ? 380 : 460;   // wide things kept lower so they fit the window
  const o = { id, card, cs, isEl, many, M, H0, name };
  if (act === 'guard') {
    if (PROP.has('c1')) { GUARD[guardVerb(name, fam)](C, o); return C.svg(); }
    if (PROP.has('c2')) { const h = Math.min(560, H0 * 1.18); hy.V.ward(C, id, { at: [560, 306], h, rot: -3, R: Math.min(330, h * 0.62 + 40), foe: false }); return C.svg(); }
    hy.V.ward(C, id, { at: [470, 310], h: H0 * 0.92, rot: -3, R: 270 }); return C.svg(); }
  if (PROP.has('c2') && act === 'foe') C.zoom = 'auto';
  if (act === 'rise') { rise(C, o); return C.svg(); }
  if (act === 'loom') { loom(C, o); return C.svg(); }
  ({ ring, pour, swing, strike, bash, crash, bind: throwIt, /* no cord or chain is ever wrapped round a foe (Cole, 2026-12-22) */ throw: throwIt, emit })[fam](C, o);
  return C.svg();
}

// a point of the cut-out (in its own pixels) on the card, for an object placed at `at`, h tall, turned rot, flipped
function onCard(M, q, at, h, rot, flip) { const s = h / M.h, x = (q[0] - M.w / 2) * s * (flip ? -1 : 1), y = (q[1] - M.h / 2) * s, r = rot * Math.PI / 180; return [at[0] + x * Math.cos(r) - y * Math.sin(r), at[1] + x * Math.sin(r) + y * Math.cos(r)]; }
const foes = (C, o, pose = 'recoil', x = 930) => { const F = hy.foe(C, pose, { at: [x, 600], h: 520 }); if (o.many) hy.foe(C, pose === 'recoil' ? 'cower' : pose, { at: [Math.min(1040, x + 130), 580], h: 440, back: true }); return F; };
const hitOn = (C, o, F, R = 150, dir = [1, 0]) => hy.hit(C, [F.chest[0] - 10, F.chest[1] + (o.cs === 'toxin' ? 70 : 0)], R, dir, { on: F, el: o.isEl ? o.cs : undefined });

// ---- the verbs
function throwIt(C, o) {   // in flight on its arc, bursting on the foe
  const F = foes(C, o); hy.V.thrown(C, o.id, { at: [470, 270], h: Math.min(380, o.H0), rot: 50, from: [-1, 0.25], land: [F.chest[0] - 10, F.chest[1]], R: 150, on: F });
}
const BLOODY = card => (card.fx || []).some(f => /bleed|blood/.test(f.s || '') || f.lifesteal);   // what a bleeding card pours is blood
function pour(C, o) {   // tipped toward the foe, its contents falling from its own lip or spout onto it
  const F = foes(C, o, 'cower', 860);
  const land = [F.head[0] - 30, F.head[1] + 120];
  if (o.M.elong > 2.5) {   // a ladle, spoon or dropper: the bowl or tip is the thick or thin end of a long handle, held out and tipped
    const lead = /dropper|squirt|vial|ampoule|cruet|bottle/.test(o.name) ? 'thin' : 'thick', dir = [0.87, 0.5];
    const span = Math.hypot(o.M.endHi[0] - o.M.endLo[0], o.M.endHi[1] - o.M.endLo[1]) / o.M.h, h = Math.min(400, 330 / span);   // its long axis about 330 px
    const mouth = [Math.max(560, F.head[0] - 230), Math.min(250, F.head[1] + 30)];
    const P = aimEnd(o.M, h, lead, mouth, dir);
    hy.obj(C, o.id, { at: P.at, h, rot: P.rot });
    hy.stream(C, o.isEl ? o.cs : 'water', [mouth, [mouth[0] + 90, mouth[1] + 10], land], 30, { pour: true, source: mouth });
    hy.hit(C, land, 130, [0.6, 1], { on: F });
    return;
  }
  const flip = o.M.spout === 'l', h = Math.min(400, o.H0), at = [380, 250], rot = 50;
  const lip = onCard(o.M, o.M.spout ? (flip ? o.M.left : o.M.right) : o.M.top, at, h, rot, flip);
  hy.V.pour(C, o.id, { at, h, rot, flip, mouth: lip, land, R: 130, w: 34, on: F, col: BLOODY(o.card) ? '#a01810' : undefined });
}
function ring(C, o) {   // rung: the sound goes out in rings, the foes on both sides cover their heads
  hy.foe(C, 'cower', { at: [150, 600], h: 470, flip: true });
  const F = hy.foe(C, 'cower', { at: [980, 600], h: 490 }); if (o.many) hy.foe(C, 'cower', { at: [830, 580], h: 440, back: true });
  hy.V.ring(C, o.id, { at: [540, 290], h: Math.min(440, o.H0), rot: -24, ringAt: [580, 370] });
  if (o.isEl) hy.E.cling(C, o.cs, F);
}
function swing(C, o) {   // on its chain from a pivot above, swung into the foe
  const F = foes(C, o, 'recoil', 920), h = Math.min(400, o.H0), at = [F.chest[0] - 230, F.chest[1] - 40];
  hy.V.swing(C, o.id, { at, h, rot: -40, pivot: [at[0] - 260, 20] });
  hitOn(C, o, F, 120, [1, 0.2]);
}
// place a cut-out so one of its ends (its long axis's thin or thick end) points along `dir` and sits on `contact`
const BLUNT_TOOLS = /hammer|axe|pincers|tongs|fireshovel|antler|horseshoe|scourge|spur/;
// shears and scissors: their hollow finger loops measure thinner than the blades, so the measured thin end is the handle
const LOOPED = /shears|scissors/;
function aimEnd(M, h, lead, contact, dir) {
  const thinIsHi = M.thinHi, useHi = lead === 'thin' ? thinIsHi : !thinIsHi, end = useHi ? M.endHi : M.endLo;
  const v = [end[0] - M.w / 2, end[1] - M.h / 2], rot = Math.atan2(dir[1], dir[0]) * 180 / Math.PI - Math.atan2(v[1], v[0]) * 180 / Math.PI;
  const s = h / M.h, r = rot * Math.PI / 180, ev = [v[0] * s, v[1] * s], rv = [ev[0] * Math.cos(r) - ev[1] * Math.sin(r), ev[0] * Math.sin(r) + ev[1] * Math.cos(r)];
  return { at: [contact[0] - rv[0], contact[1] - rv[1]], rot };
}
function strike(C, o) {   // a blade or tool brought round in an arc: a blade leads with its point, a tool with its head
  const F = foes(C, o, o.card.fx && o.card.fx.some(f => f.t === 'execute') ? 'kneel' : 'recoil', 920);
  const h = Math.min(440, o.H0 * (o.M.elong > 3 ? 1.15 : 1)), contact = [F.chest[0] - 30, F.chest[1] - 20], dir = [0.85, 0.5];
  const lead0 = BLUNT_TOOLS.test(o.name) ? 'thick' : 'thin', lead = LOOPED.test(o.name) ? (lead0 === 'thin' ? 'thick' : 'thin') : lead0;
  const P = aimEnd(o.M, h, lead, contact, dir);
  const arc = hy.swingArc([contact[0] - 260, contact[1] + 120], contact, 75);
  if (o.isEl) hy.stream(C, o.cs, arc.slice(0, -1), 18); else C.smear(arc[0], contact, -120, 56, { op: 0.5 });
  hy.obj(C, o.id, { at: P.at, h, rot: P.rot });
  hitOn(C, o, F, 115, [1, 0.3]);
}
function bash(C, o) {   // a shield, gauntlet or boot driven flat into the foe's front
  const F = foes(C, o, 'recoil', 930), h = Math.min(360, o.H0), w = h * o.M.w / o.M.h, contact = [F.front[0] - 6, F.front[1] - 40], at = [contact[0] - w * 0.42, contact[1]];
  C.streaks({ from: [at[0] - w * 0.3, at[1]], dir: [1, 0], n: 12, len: 420, spread: h * 0.5, col: C.pal[3], op: 0.45 });
  hy.obj(C, o.id, { at, h, rot: 6 });
  hy.hit(C, contact, 120, [1, -0.1], { on: F, el: o.isEl ? o.cs : undefined });
}
function crash(C, o) {   // dropped from above onto the floor in front of the foe, the foe beaten to its knee
  hy.foe(C, 'kneel', { at: [930, 560], h: 470 }); if (o.many) hy.foe(C, 'cower', { at: [1040, 550], h: 400, back: true });
  hy.V.crash(C, o.id, { at: [520, 0], h: Math.min(360, o.H0 * 0.8), rot: -8, floor: 500 });
}
function bind(C, o) {   // its cord thrown out and wrapped round the foe
  const F = foes(C, o, 'pulled', 900), at = [380, 300], h = Math.min(360, o.H0);
  hy.obj(C, o.id, { at, h, rot: -10 });
  const src = [at[0] + h * 0.3, at[1]], col = '#8a6e4a';
  C.line(`M${src[0]},${src[1]}C${src[0] + 160},${src[1] - 120} ${F.chest[0] - 200},${F.chest[1] - 60} ${F.chest[0] - 40},${F.chest[1]}`, { w: 12, col: '#140a06' });
  C.line(`M${src[0]},${src[1]}C${src[0] + 160},${src[1] - 120} ${F.chest[0] - 200},${F.chest[1] - 60} ${F.chest[0] - 40},${F.chest[1]}`, { w: 6, col });
  for (const dy of [-30, 10, 50]) C.raw(`<ellipse cx="${F.chest[0] + 10}" cy="${F.chest[1] + dy}" rx="95" ry="22" fill="none" stroke="#140a06" stroke-width="11"/><ellipse cx="${F.chest[0] + 10}" cy="${F.chest[1] + dy}" rx="95" ry="22" fill="none" stroke="${col}" stroke-width="5"/>`);
  if (o.isEl) hy.E.cling(C, o.cs, F);
}
const BRUSHED = /hyssop|aspergillum|broom|brush/;   // these send it from the bushy end
const SPOUTED = /lamp|horn|pipe|bellows|snuffer|squirt|aquafortis|tube|feather|hyssop|wand|tallystick|quill|candle/;
function emit(C, o) {   // the object sends its course out of its face to the foe
  const F = foes(C, o, 'recoil', 930), h = Math.min(420, o.H0), tgt = [F.chest[0] - 10, F.chest[1] + (o.cs === 'toxin' ? 70 : 0)];
  let src;
  if (o.M.elong > 2 && SPOUTED.test(o.name)) {   // a long thing (a lamp's spout, a horn, a pipe) sends its course out of its narrow end, aimed at the foe
    const span = Math.hypot(o.M.endHi[0] - o.M.endLo[0], o.M.endHi[1] - o.M.endLo[1]) / o.M.h, hh = Math.min(h * 0.8, 400 / span);   // its long axis at most 400 px
    src = [Math.min(600, 100 + hh * span), 290]; const d = [tgt[0] - src[0], tgt[1] - src[1]], L = Math.hypot(d[0], d[1]), P = aimEnd(o.M, hh, BRUSHED.test(o.name) ? 'thick' : 'thin', src, [d[0] / L, d[1] / L]);
    hy.obj(C, o.id, { at: P.at, h: hh, rot: P.rot });
  } else { const at = [360, 300]; hy.obj(C, o.id, { at, h, rot: 4 }); src = onCard(o.M, o.M.right || [o.M.w, o.M.h / 2], at, h, 4, false); }
  if (o.isEl) hy.stream(C, o.cs, [src, [(src[0] + tgt[0]) / 2, (src[1] + tgt[1]) / 2 - 30], tgt], 26, { source: src });
  else { const mid = [(src[0] + tgt[0]) / 2, (src[1] + tgt[1]) / 2 - 30]; C.raw(`<path d="M${src[0].toFixed(1)},${src[1].toFixed(1)}Q${mid[0].toFixed(1)},${mid[1].toFixed(1)} ${tgt[0].toFixed(1)},${tgt[1].toFixed(1)}" fill="none" stroke="${C.pal[3]}" stroke-width="26" opacity="0.22" stroke-linecap="round"/><path d="M${src[0].toFixed(1)},${src[1].toFixed(1)}Q${mid[0].toFixed(1)},${mid[1].toFixed(1)} ${tgt[0].toFixed(1)},${tgt[1].toFixed(1)}" fill="none" stroke="${C.pal[3]}" stroke-width="6" opacity="0.6" stroke-linecap="round"/>`); }
  hitOn(C, o, F, 140, [1, 0.1]);
}
function rise(C, o) { hy.V.rise(C, o.id, { at: [560, 290], h: o.H0, rot: 4 }); if (o.isEl) hy.hit(C, [560, 290 + o.H0 * 0.55], 100, [0, -1], { el: o.cs }); }
function loom(C, o) {   // a curse: the object hanging over the card in a dark fume, dripping
  hy.E.burst(C, o.isEl ? o.cs : 'void', [560, 470], 110, [0, -1]);
  hy.obj(C, o.id, { at: [560, 270], h: o.H0, rot: -6 });
  for (let i = 0; i < 9; i++) { const x = 440 + C.r() * 240, y = 270 + o.H0 * 0.45 + C.r() * 40, l = 20 + C.r() * 60; C.raw(`<path d="M${x.toFixed(1)},${y.toFixed(1)}v${l.toFixed(1)}" stroke="#140a06" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`); }
}


// ---- PROPOSAL MOCK-UP ONLY (card art proposal, 2026-12-11): guard cards drawn by what the object is (Change 1), with
// the attacker off the card and the camera closer (Change 2). Switched on by RD_PROP=c1,c2; off, nothing here runs.
const PROP = new Set((process.env.RD_PROP || '').split(',').filter(Boolean));
const { poly: POLY, smooth: SMOOTH, capsule: CAPS } = require('./kit');
const PT = require('./parts');
const STREWN = /caltrops|thorn|barbs|ironrose/;
const GARMENT = /hood|pelt|robe|mantle|cloak|mitten|fur/;
function guardVerb(name, fam) {
  if (fam === 'pour') return 'dose';
  if (fam === 'crash') return 'takes';
  if (GARMENT.test(name)) return 'shed';
  if (fam === 'bash') return 'raised';
  if (fam === 'ring') return 'sound';
  if (fam === 'bind') return 'strung';
  if (fam === 'strike') return STREWN.test(name) ? 'strewn' : /stakes|bramble|shard|hedge/.test(name) ? 'takes' : 'raised';
  return 'held';
}
const fx = n => n.toFixed(1);
// the shared sign of a guard, drawn small: a faint dashed ring round the thing that guards
const smallRing = (C, at, rx, ry) => C.raw(`<ellipse cx="${fx(at[0])}" cy="${fx(at[1])}" rx="${fx(rx)}" ry="${fx(ry)}" fill="none" stroke="${C.pal[3]}" stroke-width="3" opacity="0.4" stroke-dasharray="22 14"/>`);
// the top edge of a cut-out at a fraction across its width (its own pixels), read off its alpha
const TOPC = {};
function topAt(id, fxr) { const k = id + fxr; if (TOPC[k]) return TOPC[k]; const { execFileSync } = require('child_process');
  const out = execFileSync('python3', ['-c', `from PIL import Image\nim=Image.open('/home/claude/ostium/build/emblem2/_objcut/${id}.png').getchannel('A')\nw,h=im.size\nx=int(w*${fxr})\ny=next((y for y in range(h) if im.getpixel((x,y))>128),0)\nprint(x,y)`]).toString().trim().split(' ').map(Number);
  return (TOPC[k] = out); }
// a foe's cleaver come in from off the frame on the right: the haft runs out of the frame, the edge at `tip`, the
// steel catching the light along its edge so it reads on the dark ground
function cleaverIn(C, tip, dir, { len = 560, k = 1.4 } = {}) {
  const L = Math.hypot(dir[0], dir[1]), u = [dir[0] / L, dir[1] / L], n = [-u[1], u[0]], D = '#1a1412', rim = C.pal[3];
  const tail = [tip[0] - u[0] * len, tip[1] - u[1] * len], heel = [tip[0] - u[0] * 120 * k, tip[1] - u[1] * 120 * k];
  C.line(`M${fx(tail[0])},${fx(tail[1])}L${fx(heel[0])},${fx(heel[1])}`, { w: 30, col: '#140a06' }); C.line(`M${fx(tail[0])},${fx(tail[1])}L${fx(heel[0])},${fx(heel[1])}`, { w: 20, col: '#4a3220' });
  C.line(`M${fx(tail[0] + n[0] * 5)},${fx(tail[1] + n[1] * 5)}L${fx(heel[0] + n[0] * 5)},${fx(heel[1] + n[1] * 5)}`, { w: 4, col: rim, op: 0.5 });
  const W1 = 12 * k, B = 64 * k, b = [[heel[0] - n[0] * W1, heel[1] - n[1] * W1], [tip[0] - n[0] * W1, tip[1] - n[1] * W1], [tip[0] + n[0] * B + u[0] * 8, tip[1] + n[1] * B + u[1] * 8], [heel[0] + n[0] * (B - 6) - u[0] * 10, heel[1] + n[1] * (B - 6) - u[1] * 10], [heel[0] + n[0] * W1, heel[1] + n[1] * W1]];
  C.fill(POLY(b), D, 1, `stroke="#140a06" stroke-width="6" stroke-linejoin="round"`);
  C.fill(POLY([[heel[0] - n[0] * W1 + n[0] * 8, heel[1] - n[1] * W1 + n[1] * 8], [tip[0] - n[0] * W1 + n[0] * 8, tip[1] - n[1] * W1 + n[1] * 8], [tip[0] + n[0] * 14, tip[1] + n[1] * 14], [heel[0] + n[0] * 6, heel[1] + n[1] * 6]]), '#6a6a6e', 0.9);   // the flat of the blade
  C.line(`M${fx(b[1][0])},${fx(b[1][1])}L${fx(b[2][0])},${fx(b[2][1])}`, { w: 5, col: '#e8e4dc', op: 0.85 });   // the edge
  return { u, n };
}
// what comes at the company, breaking on a guard: a few streaks driven in from the right and the spray where they stop
function blowsOn(C, pts, R = 70, dir = [1, -0.08]) { for (const p of pts) { C.streaks({ from: [p[0] + 50, p[1]], dir, n: 3, len: 240, spread: 10, col: C.pal[3], op: 0.55 }); C.burst(p, R, { dir: [-1, 0] }); } }
const GUARD = {
  // vessels: the dose poured out, and what it pours becoming the guard: a shell of it standing over the floor, the
  // blow turned aside on the shell's flank
  dose(C, o) {
    const flip = o.M.spout === 'l', h = Math.min(380, o.H0), at = [250, 170], rot = 62;
    const lip = onCard(o.M, o.M.spout ? (flip ? o.M.left : o.M.right) : o.M.top, at, h, rot, flip);
    const dc = [740, 600], rx = 300, ry = 300, col = o.isEl ? null : C.pal[3];
    const g = 'dm' + C.id_(); C.def(`<radialGradient id="${g}" cx="0.5" cy="1" r="1"><stop offset="0.55" stop-color="${C.pal[3]}" stop-opacity="0.05"/><stop offset="1" stop-color="${C.pal[3]}" stop-opacity="0.32"/></radialGradient>`);
    C.raw(`<path d="M${dc[0] - rx},${dc[1]}A${rx},${ry} 0 0 1 ${dc[0] + rx},${dc[1]}Z" fill="url(#${g})"/><path d="M${dc[0] - rx},${dc[1]}A${rx},${ry} 0 0 1 ${dc[0] + rx},${dc[1]}" fill="none" stroke="${C.pal[3]}" stroke-width="10" opacity="0.6"/><path d="M${dc[0] - rx + 24},${dc[1]}A${rx - 24},${ry - 24} 0 0 1 ${dc[0] + rx - 24},${dc[1]}" fill="none" stroke="${C.pal[3]}" stroke-width="3" opacity="0.6" stroke-dasharray="20 12"/>`);
    const top = [dc[0] - 110, dc[1] - ry * 0.96];
    if (o.isEl) hy.stream(C, o.cs, [lip, [lip[0] + 90, lip[1] + 20], [top[0] - 30, top[1] - 50], top], 34, { pour: true, source: lip });
    else { const d = `M${fx(lip[0])},${fx(lip[1])}C${fx(lip[0] + 110)},${fx(lip[1] + 10)} ${fx(top[0] - 40)},${fx(top[1] - 90)} ${fx(top[0])},${fx(top[1])}`; C.line(d, { w: 40, col: '#140a06', op: 0.85 }); C.line(d, { w: 30, col, op: 0.9 }); C.line(d, { w: 8, col: '#ffffff', op: 0.3 });
      // it runs down the shell's flank in two sheets
      C.drops([[top[0] - 30, top[1] - 40, 1], [top[0] + 20, top[1] - 26, 0.8], [top[0] - 60, top[1] - 10, 0.7], [top[0] + 40, top[1] + 6, 0.6]], col, { r: 9, dir: [0.2, 1] });
      for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + C.r() * 0.7), d = 20 + C.r() * 50; C.raw(`<circle cx="${fx(top[0] + Math.cos(a) * d)}" cy="${fx(top[1] + Math.sin(a) * d * 0.6)}" r="${fx(3 + C.r() * 5)}" fill="${col}" opacity="0.8"/>`); }
      for (const t of [-0.15, 0.35]) { const a0 = Math.PI / 2 + 0.28 + t * 0.2, a1 = a0 + 0.55; C.raw(`<path d="M${fx(dc[0] + Math.cos(a0) * rx)},${fx(dc[1] - Math.sin(a0) * ry)}A${rx},${ry} 0 0 0 ${fx(dc[0] + Math.cos(a1) * rx)},${fx(dc[1] - Math.sin(a1) * ry)}" fill="none" stroke="${col}" stroke-width="12" opacity="0.55" stroke-linecap="round"/>`); } }
    hy.obj(C, o.id, { at, h, rot, flip });
    const hitP = [dc[0] + Math.cos(0.75) * rx, dc[1] - Math.sin(0.75) * ry]; cleaverIn(C, [hitP[0] + 14, hitP[1] - 8], [-0.75, 0.66], { k: 1.3 }); C.burst(hitP, 90, { dir: [1, -0.5] });
  },
  // heavy things: standing square in the middle, a blade bitten into its top from off the frame, chips flying, a crack
  takes(C, o) {
    const h = Math.min(500, o.H0 * 1.2), at = [520, 330], w = h * o.M.w / o.M.h, rot = -3;
    smallRing(C, at, w * 0.62 + 40, h * 0.58 + 30);
    hy.obj(C, o.id, { at, h, rot });
    const q = topAt(o.id, 0.72), contact = onCard(o.M, [q[0], q[1] + o.M.h * 0.03], at, h, rot, false);
    const { u } = cleaverIn(C, [contact[0] + 4, contact[1] + 10], [-0.55, 0.84], { len: 600, k: 1.5 });
    C.line(`M${fx(contact[0] - 4)},${fx(contact[1] + 8)}l-14,34l12,26l-18,36l6,20`, { w: 5, col: '#140a06', op: 0.9 });
    PT.burstFlecks(C, [contact[0] - 6, contact[1] - 4], 22, '#d8b888', 150);
    C.burst([contact[0] - 2, contact[1] - 6], 100, { dir: [-0.6, -0.8] });
  },
  // shields and gauntlets: held up into the blow by an armoured arm come in from the lower left of the frame, the
  // blow caught on its face
  raised(C, o) {
    const h = Math.min(470, o.H0 * 1.15), at = [540, 290], w = h * o.M.w / o.M.h, rot = -8;
    smallRing(C, at, w * 0.6 + 60, h * 0.56 + 40);
    // the arm comes up from the lower left and its gloved fist grips the shield's near rim
    const grip = onCard(o.M, [o.M.left[0] + o.M.w * 0.03, o.M.left[1]], at, h, rot, false);
    PT.sleeveArm(C, [-30, 800], [170, 600], [grip[0] + 10, grip[1] + 30], { r: 58, col: '#2e2428', cuff: '#4a3a30', glove: '#3a2a22', fistS: 0.01, rim: [-6, -6] });
    hy.obj(C, o.id, { at, h, rot });
    require('./kit').fist(C, [grip[0] + 8, grip[1] + 6], -75, 0.95, { glove: '#3a2a22' });
    const hitP = [at[0] + w * 0.32, at[1] - h * 0.18]; cleaverIn(C, [hitP[0] + 6, hitP[1] - 6], [-0.7, 0.72], { k: 1.4 });
    PT.burstFlecks(C, hitP, 14, C.pal[3], 120); C.burst(hitP, 95, { dir: [1, -0.6] });
  },
  // garments: worn as cover, what comes at it shed round its edges
  shed(C, o) {
    const h = Math.min(520, o.H0 * 1.2), at = [540, 300], w = h * o.M.w / o.M.h;
    smallRing(C, at, w * 0.62 + 60, h * 0.56 + 40);
    hy.obj(C, o.id, { at, h, rot: -4 });
    const el = o.isEl ? o.cs : null, edgeR = [at[0] + w * 0.42, at[1] - h * 0.05];
    for (const [dy, bend] of [[-h * 0.32, -1], [h * 0.05, 1], [h * 0.3, 1]]) { const s0 = [1160, at[1] + dy * 1.4], c0 = [edgeR[0] + 40, at[1] + dy], e0 = [edgeR[0] - 60, at[1] + dy + bend * h * 0.45];
      if (el) hy.stream(C, el, [s0, [(s0[0] + c0[0]) / 2, (s0[1] + c0[1]) / 2], c0, e0], 22);
      else C.line(`M${fx(s0[0])},${fx(s0[1])}Q${fx(c0[0])},${fx(c0[1])} ${fx(e0[0])},${fx(e0[1])}`, { w: 10, col: C.pal[3], op: 0.6 });
      C.burst(c0, 55, { dir: [1, 0] }); }
  },
  // bells and horns: the sound goes out in rings toward the foes' side, and what comes at the company breaks on them
  sound(C, o) {
    const h = Math.min(440, o.H0 * 1.05), at = [320, 300], rot = -20; hy.obj(C, o.id, { at, h, rot });
    const mouth = onCard(o.M, [o.M.w / 2, o.M.h * 0.92], at, h, rot, false);
    for (const [r, w, op] of [[200, 11, 0.6], [290, 9, 0.48], [380, 7, 0.36], [470, 5, 0.26]]) C.raw(`<path d="M${fx(mouth[0] + Math.cos(-1.0) * r)},${fx(mouth[1] + Math.sin(-1.0) * r * 0.85)}A${r},${fx(r * 0.85)} 0 0 1 ${fx(mouth[0] + Math.cos(0.75) * r)},${fx(mouth[1] + Math.sin(0.75) * r * 0.85)}" fill="none" stroke="${C.pal[3]}" stroke-width="${w}" opacity="${op}"/>`);
    blowsOn(C, [-0.45, 0.2].map(t => [mouth[0] + Math.cos(t) * 470, mouth[1] + Math.sin(t) * 470 * 0.85]), 70);
  },
  // cords and chains: pulled taut across the frame from where it is made fast, a blade caught on the line and the
  // line bent under it
  strung(C, o) {
    const h = Math.min(340, o.H0 * 1.05), at = [200, 330], src = [at[0] + h * 0.28, at[1] - 20], kink = [700, 360], end = [1180, 250];
    for (const [w, col] of [[38, '#140a06'], [26, '#8a6e4a']]) C.line(`M${fx(src[0])},${fx(src[1])}L${kink[0]},${kink[1]}L${end[0]},${end[1]}`, { w, col, cap: 'butt' });
    for (const [a, b] of [[src, kink], [kink, end]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 12; t < L; t += 16) { const p = [a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]; C.raw(`<path d="M${fx(p[0] - 8)},${fx(p[1] - 10)}l16,20" stroke="#4a3620" stroke-width="4"/>`); } }
    hy.obj(C, o.id, { at, h, rot: -10 });
    cleaverIn(C, [kink[0] + 6, kink[1] - 10], [-0.35, 0.94], { k: 1.4 });
    PT.burstFlecks(C, kink, 12, '#c8a878', 110); C.burst([kink[0], kink[1] - 6], 85, { dir: [0, -1] });
  },
  // small sharp things: strewn along the floor in front of the company, the blow pulling back from them
  strewn(C, o) {
    const floor = 470; C.fill(`M0,${floor + 30}L1120,${floor + 18}L1120,612L0,612Z`, 'rgba(10,6,4,0.55)');
    const xs = [260, 400, 540, 680, 820, 960], hh = Math.min(190, o.H0 * 0.42);
    xs.forEach((x, i) => hy.obj(C, o.id, { at: [x + (C.r() - 0.5) * 40, floor + (i % 2 ? 6 : -4)], h: hh * (0.8 + C.r() * 0.35), rot: (C.r() - 0.5) * 90, flip: i % 2 === 1 }));
    smallRing(C, [610, floor + 4], 470, 70);
    cleaverIn(C, [760, 300], [-0.5, 0.86], { len: 560, k: 1.4 });
    C.streaks({ from: [760, 280], dir: [0.5, -0.86], n: 6, len: 260, spread: 60, col: C.pal[3], op: 0.5 });
    C.burst([750, floor - 40], 80, { dir: [0.4, -1] });
  },
  // lamps, icons, books: held up, its light pushing the dark back (the ring stays, the attacker goes)
  held(C, o) { const h = Math.min(560, o.H0 * 1.18); hy.V.ward(C, o.id, { at: [560, 306], h, rot: -3, R: Math.min(330, h * 0.62 + 40), foe: false }); },
};
module.exports = { objCard, familyOf, actOf, FAMILY };
