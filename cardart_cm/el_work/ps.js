// node ps.js <poses.json> <out.png> : a sheet of elementalist poses, 4 per row, each in a 1120x612 cell scaled 0.5,
// labelled, with hand_n / hand_f / grip / palm marked. poses.json: [{n, pose, hide?, key?}]
const RD = '/home/claude/cardart_cm/party/cards/rd/';
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const K = require(RD + 'r2kit'), EL = require(RD + 'parts_el'), { hy, f } = K, fs = require('fs');
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = process.argv[3];
(async () => {
  const cells = list.map(it => { const C = hy.card('el_afterglow', {}); C.tilt = 0;
    const o = { hide: it.hide || ['sign', 'book'], key: it.key }; const R = EL.hero(C, it.pose, it.at || [480, 500], it.sc || 1, o); R.put();
    const mk = (q, c, t) => C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="6" fill="${c}"/><text x="${f(q[0] + 8)}" y="${f(q[1] - 6)}" font-size="20" fill="${c}">${t}</text>`);
    try { mk(R.grip(), '#ff0', 'grip'); } catch (e) {} try { mk(R.palm(), '#0ff', 'palm'); } catch (e) {}
    C.raw(`<text x="20" y="40" font-size="30" fill="#fff">${it.n}</text>`); return C.svg(); });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 2240, height: 306 * Math.ceil(cells.length / 4) } });
  await pg.setContent(`<html><body style="margin:0;background:#000;display:flex;flex-wrap:wrap;width:2240px">${cells.map(s => `<div style="width:560px;height:306px;overflow:hidden"><div style="transform:scale(0.5);transform-origin:0 0">${s}</div></div>`).join('')}</body></html>`);
  await pg.screenshot({ path: out, fullPage: true }); await b.close();
})();
