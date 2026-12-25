// h1.js outdir scale key[:x,y,w,h] ... : logs fists/grasps, crops round each hand (or box), figure
'use strict';
const { chromium } = require('/usr/lib/node_modules/playwright'.replace('/usr/lib/node_modules', process.env.NODE_PATH));
const fs = require('fs'), W = '/home/claude/ostium/art/party/worlds/';
const Q = require(W + 'kit_rime2.js'), log = []; let on = false;
const where = () => new Error().stack.split('\n').slice(3, 6).map(l => (l.match(/([\w]+\.js:\d+)/) || [])[1]).join('<');
const r = v => Array.isArray(v) ? v.map(q => +q.toFixed(0)) : v;
const wrap = (o, n) => { const g = o[n]; o[n] = function (f, ...a) { if (on) log.push({ n, a, w: where(), b: f.cur || f.bones && '' }); return g.call(this, f, ...a); }; };
wrap(Q, 'fist'); wrap(Q, 'hand');
const KF = require(W + 'kit_fist.js'); wrap(KF, 'grasp'); wrap(KF, 'regrasp');
const mods = JSON.parse(fs.readFileSync(__dirname + '/mods.json'));
const AL = { icewed_captain: 'ice_wed_captain', drum_seer: 'the_drum_seer', deck_hand: 'drowned_deckhand', rime_thrall: 'rimeburnt_thrall', great_refractor: 'the_great_refractor', hearth_grandmother: 'the_hearth_grandmother' };
(async () => { const [out, S_, ...ks] = process.argv.slice(2), S = +S_; const br = await chromium.launch(), p = await br.newPage();
  for (const kk of ks) { const [key0, box, nm] = kk.split(':'), key = AL[key0] || key0, D = require(W + mods[key]), h = D.heroes.find(q => q.key === key), WW = h.w || 600, H = h.h || 820; log.length = 0; on = true; const fig = h.build(), s = fig.svg(); on = false;
    const seen = []; let boxes = [];
    if (box === 'all') boxes = [[0, 0, WW, H]]; else if (box) boxes = box.split(';').map(b => b.split(',').map(Number));
    for (const l of log) { const [Wr, c, a, sz] = l.n === 'regrasp' ? l.a.slice(1) : l.a; if (!Wr) continue; console.log(key, l.n, l.w, 'W', r(Wr).join(), l.n === 'hand' ? `ang ${(+c).toFixed(2)} L ${(+a).toFixed(0)}` : `c ${r(c).join()} a ${(+a).toFixed(2)} s ${(+sz).toFixed(0)} wr ${(Math.hypot(c[0] - Wr[0], c[1] - Wr[1]) / sz).toFixed(2)}`);
      if (!box && l.n !== 'grasp') { const z = l.n === 'hand' ? a * 1.4 : sz * 2; boxes.push([Wr[0] - z, Wr[1] - z, 2 * z, 2 * z]); } }
    const sc = S > 0 ? S : 1, b = h.flip ? `<g transform="translate(${WW},0) scale(-1,1)">${s.body}</g>` : s.body;
    await p.setViewportSize({ width: 1000, height: 800 });
    await p.setContent(`<html><body style="margin:0;background:#96948e"><svg xmlns="http://www.w3.org/2000/svg" width="${WW * sc}" height="${H * sc}" viewBox="0 0 ${WW} ${H}"><defs>${s.defs}</defs>${b}</svg></body></html>`);
    let i = 0; for (const [x, y, w, k] of boxes) { const X = Math.max(0, h.flip ? WW - x - w : x), Y = Math.max(0, y); await p.screenshot({ path: `${out}/${key}_${nm || ''}${i++}.png`, fullPage: true, clip: { x: X * sc, y: Y * sc, width: Math.min(w, WW - X) * sc, height: Math.min(k, H - Y) * sc } }); } }
  await br.close(); })().catch(e => { console.error(e); process.exit(1); });
