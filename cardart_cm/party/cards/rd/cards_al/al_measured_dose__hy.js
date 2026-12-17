// Dram (al_measured_dose), redo 2. A hero gains 5 Block. Dosed: a Fire Pot into their next hand.
// Chain (close two-shot, cropped at the thighs; one action, two people): the bulwark stands at the right behind his
// raised door, facing the foes (the Block) -> without turning he holds his near hand back behind his hip, a little
// pewter dram measure gripped round its stem -> the alchemist, just behind him at the left, tips his flask over it
// and pours the amber spirit in: a short stream from the flask's lip into the measure, the spirit at the brim.
// Stance SIGHT (unchanged, 1): elbow low, forearm up, the fist at shoulder height ahead of him (here tipping the
// flask over the measure, not before his eyes).
// Anchors: the bulwark's near fist solved to the farthest point it reaches back (behind his hip); the measure's stem
// runs through that measured fist; the flask's mouth is set over the measure's measured brim; the alchemist is placed
// and his far fist solved so the flask's neck sits in it; the stream runs from the measured mouth to the brim.
// Layers: the bulwark and his door -> the alchemist -> the measure -> the bulwark's fist again round its stem -> the flask ->
// his fist again round its neck -> the stream -> the spirit at the brim.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_measured_dose', { land: [640, 250] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  { const gg = 'dg' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="560" cy="400" r="300"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0.35"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="560" cy="400" rx="320" ry="300" fill="url(#${gg})"/>`); }
  // ---- the bulwark at the right, facing the foes behind his raised door; his near hand held back behind his hip
  const bo = { cls: 'bulwark', at: [720, 660], scale: 1.25, hide: ['mace'] };
  const bn = A.reach(C, {}, 'n', [560, 440], Object.assign({ bend: [-150, 0] }, bo), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const B = A.hero(C, bn.pose, bo), bf = B.fist('n');
  B.put();
  // the measure's brim, measured on a probe card first (it is drawn after the alchemist)
  const t = (() => { const pc = new (require('../kit').Card)('x', { back: false }); return A.lathe(pc, [bf[0], bf[1] + 26], [[0, 18], [8, 20], [14, 10], [24, 9], [30, 16], [70, 26], [76, 30]].map(([h, q]) => [h * 1.2, q * 1.2]), { e: 0.2, top: 'none' }).top; })();
  // ---- the alchemist: placed so his far fist, solved over the measure, holds the flask's neck there
  const bodyDir = [-Math.sin(118 * Math.PI / 180), Math.cos(118 * Math.PI / 180)], mouth = [t.c[0] - 8, t.c[1] - 62], fT = [mouth[0] - bodyDir[0] * -20 - 0, mouth[1] - bodyDir[1] * -20];
  const grip = [mouth[0] + bodyDir[0] * 22, mouth[1] + bodyDir[1] * 22];
  const scale = 1.25, base = { newRest: true, torso: 6, head: 6 }, o00 = { at: [0, 0], scale, hide: ['flask'], hand: 'hand_f' };
  const sh0 = A.hero(C, base, o00).J('upperarm_f'), o = Object.assign({}, o00, { at: [grip[0] - 120 - sh0[0], grip[1] + 40 - sh0[1]] });
  const af = A.reach(C, base, 'f', grip, Object.assign({ bend: [-150, -20] }, o), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const R = A.hero(C, af.pose, o), ff = R.fist('f');
  R.put();
  // ---- the dram measure in his fist: the foot below it, the stem through it, the bowl above
  const mBase = [bf[0], bf[1] + 26];
  const mprof = [[0, 18], [8, 20], [14, 10], [24, 9], [30, 16], [70, 26], [76, 30]].map(([h, q]) => [h * 1.2, q * 1.2]);
  const Lm = A.lathe(C, mBase, mprof, { e: 0.2, col: '#62686e', dark: '#16191c', lite: '#b8c0c6', spec: '#ffffff', sp: 40, ks: 1.0, lx: 1, top: 'none' });
  C.raw(`<path d="${smooth(Lm.ring(80, -0.95, 0.95, 20), false, 0.6)}" fill="none" stroke="#2a2e34" stroke-width="1.6" opacity="0.8"/>`);
  C.raw(`<path d="${smooth([Lm.at(44, 0.5), Lm.at(64, 0.62), Lm.at(84, 0.7)], false, 0.6)}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.75"/>`);
  B.over(['hand_n']);
  // the flask, tipped mouth-down over the measure, its neck in his fist (placed from the measured fist)
  const m2 = [ff[0] - bodyDir[0] * 22, ff[1] - bodyDir[1] * 22];
  A.flask(C, m2, 0.8, { liq: '#b06a1e', level: ff[1] - 40, cork: false, a: 118 });
  R.over(['hand_f']);
  // the pour: a short amber stream from the lip to the brim, and the spirit risen to the brim
  A.ribbon(C, [m2, [(m2[0] + t.c[0]) / 2 + 2, (m2[1] + t.c[1]) / 2], [t.c[0] + 2, t.c[1] - 2]], 6, 4, { body: '#c07a28', core: '#ffe0a0', shade: '#5a3008' });
  C.raw(`<ellipse cx="${f(t.c[0])}" cy="${f(t.c[1])}" rx="${f(t.rx)}" ry="${f(t.ry)}" fill="#a8641c" stroke="${INK}" stroke-width="2.4"/>`);
  C.raw(`<path d="M${f(t.c[0] - t.rx)},${f(t.c[1])}A${f(t.rx)},${f(t.ry)} 0 0 0 ${f(t.c[0] + t.rx)},${f(t.c[1])}" fill="none" stroke="#e8ecf0" stroke-width="3"/>`);
  C.raw(`<ellipse cx="${f(t.c[0] + 2)}" cy="${f(t.c[1])}" rx="7" ry="3" fill="#ffe0a0" opacity="0.9"/>`);
  require('fs').appendFileSync(dbg, `dram bn ${bn.d.toFixed(1)} bfist ${bf.map(Math.round)} af ${af.d.toFixed(1)} ff ${ff.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
