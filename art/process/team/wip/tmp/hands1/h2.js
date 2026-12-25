// h2.js outdir scale key[:x,y,w,h;...][:name] ... : like h1 but librsvg, only what lies in the crop; wobble left out. env OLD=dir uses scripts of another worlds dir
'use strict';
const fs = require('fs'), cp = require('child_process'), W = process.env.WD || '/home/claude/ostium/art/party/worlds/';
const Q = require(W + 'kit_rime2.js'), log = []; let on = false, F0 = null;
const where = () => new Error().stack.split('\n').slice(3, 6).map(l => (l.match(/([\w]+\.js:\d+)/) || [])[1]).join('<');
const r = v => Array.isArray(v) ? v.map(q => +q.toFixed(0)) : v;
const wrap = (o, n) => { const g = o[n]; o[n] = function (f, ...a) { if (on) log.push({ n, a, w: where(), b: (f.marks && f.marks.length ? f.marks[f.marks.length - 1].bone : '') }); return g.call(this, f, ...a); }; };
wrap(Q, 'hand'); { const g = Q.fist; Q.fist = function (f, ...a) { if (on && !Q._in) log.push({ n: 'fist', a, w: where(), b: '' }); return g.call(this, f, ...a); }; }
const KF = require(W + 'kit_fist.js'); wrap(KF, 'grasp'); { const g = KF.regrasp; KF.regrasp = function (f, ...a) { if (on) log.push({ n: 'regrasp', a, w: where(), b: '' }); Q._in = 1; const r = g.call(this, f, ...a); Q._in = 0; return r; }; }
const mods = JSON.parse(fs.readFileSync(__dirname + '/mods.json')), own = JSON.parse(fs.existsSync(__dirname + '/own.json') ? fs.readFileSync(__dirname + '/own.json') : '{}');
const AL = { icewed_captain: 'ice_wed_captain', drum_seer: 'the_drum_seer', deck_hand: 'drowned_deckhand', rime_thrall: 'rimeburnt_thrall', great_refractor: 'the_great_refractor', hearth_grandmother: 'the_hearth_grandmother', obsidian_maiden: 'obsidian_shieldmaiden' };
const num = /-?\d+\.?\d*(?:e-?\d+)?/g;
function bb(str) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false; const re = / d="([^"]*)"|<rect [^>]*?x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"|c[xy]="|<use|<image/g; let m; while ((m = re.exec(str))) { if (m[1] !== undefined) { if (/[a-y]/.test(m[1].replace(/e-/g, ''))) return null; const n = m[1].match(num) || []; for (let i = 0; i + 1 < n.length; i += 2) { const a = +n[i], b = +n[i + 1]; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; any = true; } } else if (m[2] !== undefined) { const a = +m[2], b = +m[3], w = +m[4], h = +m[5]; x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a + w); y1 = Math.max(y1, b + h); any = true; } else return null; } return any ? [x0, y0, x1, y1] : null; }
const cnt = (s, t) => s.split(t).length - 1;
const [out, S_, ...ks] = process.argv.slice(2), S = +S_;
for (const kk of ks) { const [key0, box, nm] = kk.split(':'), key = AL[key0] || key0, D = require(W + (own[key0] || mods[key])), h = D.heroes.find(q => q.key === key) || D.heroes[0], WW = h.w || 600, H = h.h || 820; log.length = 0; on = true; const f = h.build(); on = false;
  let boxes = []; if (box === 'all') boxes = [[0, 0, WW, H]]; else if (box) boxes = box.split(';').map(b => b.split(',').map(Number));
  for (const l of log) { const [Wr, c, a, sz] = l.n === 'regrasp' ? l.a.slice(1) : l.a; if (!Wr) continue; if (!process.env.Q) console.log(key0, l.n, l.b, l.w, 'W', r(Wr).join(), l.n === 'hand' ? `ang ${(+c).toFixed(2)} L ${(+a).toFixed(0)} ${JSON.stringify(l.a[4] || {}).slice(0, 60)}` : `c ${r(c).join()} a ${(+a).toFixed(2)} s ${(+sz).toFixed(0)} wr ${(Math.hypot(c[0] - Wr[0], c[1] - Wr[1]) / sz).toFixed(2)}`);
    if (!box && l.n !== 'grasp') { const z = l.n === 'hand' ? a * 1.3 : sz * 2; boxes.push([Wr[0] - z, Wr[1] - z, 2 * z, 2 * z]); } }
  if (process.env.LOG) { fs.appendFileSync(process.env.LOG, JSON.stringify({ key: key0, W: WW, H, flip: !!h.flip, hands: log.filter(l => l.n !== 'grasp').map(l => { const [Wr, c, a, sz] = l.n === 'regrasp' ? l.a.slice(1) : l.a; return { n: l.n, b: l.b, w: l.w, W: Wr, c, a, s: sz, o: l.n === 'hand' ? undefined : Object.assign({}, l.a[5]) }; }) }) + '\n'); continue; }
  const MQ = process.env.FULL ? e => e : e => e.replace(/<(rect|path|ellipse|circle)\b[^>]*mask="[^>]*\/>/g, '').replace(/ mask="[^"]*"| filter="[^"]*"/g, '');
  const O = f.out.map(MQ).map(e => [e, cnt(e, '<g') === cnt(e, '</g>') ? bb(e) : null]), tr = f.svg(), wrapOpen = '';
  const defAll = tr.defs, defMap = {}; { const re = /<(clipPath|mask|pattern|linearGradient|radialGradient|filter) id="([^"]+)"[\s\S]*?<\/\1>/g; let m; while ((m = re.exec(defAll))) defMap[m[2]] = m[0]; }
  boxes.forEach(([x, y, w, k], i) => { const P = 40, el = O.filter(([, b]) => !b || !(b[0] > x + w + P || b[2] < x - P || b[1] > y + k + P || b[3] < y - P)).map(e => e[0]).join('\n');
    const need = new Set(), scan = s => { for (const m of s.matchAll(/url\(#([^)]+)\)/g)) if (!need.has(m[1])) { need.add(m[1]); if (defMap[m[1]]) scan(defMap[m[1]]); } }; scan(el);
    const sc = S > 0 ? S : -S / Math.max(w, k), X = h.flip ? WW - x - w : x, file = `${out}/${key0}_${nm || ''}${boxes.length > 1 || !nm ? i : ''}`;
    fs.writeFileSync(file + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w * sc}" height="${k * sc}" viewBox="${X} ${y} ${w} ${k}"><defs>${[...need].map(n => defMap[n] || '').join('\n')}</defs><rect x="${X}" y="${y}" width="${w}" height="${k}" fill="#96948e"/>${h.flip ? `<g transform="translate(${WW},0) scale(-1,1)">` : '<g>'}${el}</g></svg>`);
    const q = cp.spawnSync('rsvg-convert', ['--unlimited', '-o', file + '.png', file + '.svg']); if (q.status) console.log(String(q.stderr).slice(0, 300)); fs.unlinkSync(file + '.svg'); }); }
