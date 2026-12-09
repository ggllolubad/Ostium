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
  if (act === 'guard') { hy.V.ward(C, id, { at: [470, 310], h: H0 * 0.92, rot: -3, R: 270 }); return C.svg(); }
  if (act === 'rise') { rise(C, o); return C.svg(); }
  if (act === 'loom') { loom(C, o); return C.svg(); }
  ({ ring, pour, swing, strike, bash, crash, bind, throw: throwIt, emit })[fam](C, o);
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

module.exports = { objCard, familyOf, actOf, FAMILY };
