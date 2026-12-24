// hand_crops.js outdir cell key[:x,y,w,h;...] ... : drafts of figures' hands from their scripts, one square each round every grasp()/regrasp()/fist()/hand(), and the figure whole.
// For GitHub: cmd hc1 bash -c "node art/process/team/hand_crops.js /tmp/shots/hc1 560 wrecker ..."   Key: the script's file name in art/party/worlds/ (its first hero is drawn), or file@herokey.
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), W = path.resolve(__dirname, '../../party/worlds') + '/';
const Q = require(W + 'kit_rime2.js'), KF = require(W + 'kit_fist.js'), log = []; let on = false, inn = 0;
const wrap = (o, n) => { const g = o[n]; o[n] = function (f, ...a) { if (on && !inn) log.push({ n, a: n === 'regrasp' ? a.slice(1) : a }); inn++; try { return g.call(this, f, ...a); } finally { inn--; } }; };
wrap(Q, 'fist'); wrap(Q, 'hand'); wrap(KF, 'grasp'); wrap(KF, 'regrasp');
(async () => { const [out, C_, ...ks] = process.argv.slice(2), C = +C_; fs.mkdirSync(out, { recursive: true }); const br = await chromium.launch(), todo = ks.slice(), shot = async () => { for (let kk; (kk = todo.shift());) { try {
  const [k0, box] = kk.split(':'), [file, hk] = k0.split('@'), D = require(W + file), h = D.heroes ? D.heroes.find(q => q.key === hk) || D.heroes[0] : D, WW = h.w || 600, H = h.h || 820; log.length = 0; on = true; const s = h.build().svg(); on = false;
  const bx = box ? box.split(';').map(b => b.split(',').map(Number)) : log.map(l => { const z = l.n === 'hand' ? l.a[2] * 1.3 : l.a[3] * 1.8, c = l.n === 'hand' ? l.a[0] : l.a[1]; return [c[0] - z, c[1] - z, 2 * z, 2 * z]; });
  const p = await br.newPage({ viewport: { width: 1000, height: 1000 } }), b = h.flip ? `<g transform="translate(${WW},0) scale(-1,1)">${s.body}</g>` : s.body, name = hk || file;
  let i = 0; for (const [x, y, w, q] of [[0, 0, WW, H], ...bx]) { const sc = C / Math.max(w, q) * (i ? 1 : 2), X = h.flip ? WW - x - w : x, vw = Math.round(w * sc), vh = Math.round(q * sc); await p.setViewportSize({ width: vw, height: vh });
    await p.setContent(`<html><body style="margin:0;background:#96948e"><svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="${X} ${y} ${w} ${q}"><defs>${s.defs}</defs>${b}</svg></body></html>`); await p.screenshot({ path: `${out}/${name}_${i ? i : 'whole'}.jpg`, type: 'jpeg', quality: 90 }); i++; }
  await p.close(); console.log(name, bx.length); } catch (e) { console.log('FAILED', kk, e.message.slice(0, 200)); } } };
  await Promise.all([shot(), shot()]); await br.close(); })().catch(e => { console.error(e); process.exit(1); });
