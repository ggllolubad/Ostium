// d.js out.png S mode(b|a|ba) key x y w h [key x y w h ...]  coords in SCRIPT units; shown flipped as in game
'use strict';
const { chromium } = require('playwright'); const fs = require('fs');
const [out, S_, mode, ...r] = process.argv.slice(2), S = +S_, T = '/home/claude/team/tmp/hands2/';
const K = {}; for (const l of fs.readFileSync(T + 'keys.txt', 'utf8').trim().split('\n')) { const [k, m] = l.split(' '); (K[k] = K[k] || []).push(m); }
const jobs = []; for (let i = 0; i < r.length; i += 5) jobs.push([r[i], ...r.slice(i + 1, i + 5).map(Number)]);
(async () => { let html = '', idn = 0;
  for (const [key, x, y, w, k] of jobs) { html += '<div style="white-space:nowrap">';
    for (const m of mode) { const root = m === 'b' ? T + 'before/party/worlds/' : '/home/claude/ostium/art/party/worlds/'; let h; for (const mod of K[key]) { h = require(root + mod).heroes.find(q => q.key === key); if (h) break; }
      const W = h.w || 600, H = h.h || 820, [xx, yy, ww, kk] = w ? [x, y, w, k] : [0, 0, W, H], s = h.build().svg(), X = h.flip ? W - xx - ww : xx, p = 'q' + idn++ + '_';
      const fx = t => t.replace(/id="([^"]+)"/g, (a, b) => `id="${p}${b}"`).replace(/url\(#([^)]+)\)/g, (a, b) => `url(#${p}${b})`).replace(/href="#([^"]+)"/g, (a, b) => `href="#${p}${b}"`);
      const b = h.flip ? `<g transform="translate(${W},0) scale(-1,1)">${s.body}</g>` : s.body;
      html += `<svg style="margin:2px;background:#96948e" xmlns="http://www.w3.org/2000/svg" width="${ww * S}" height="${kk * S}" viewBox="${X} ${yy} ${ww} ${kk}"><defs>${fx(s.defs)}</defs>${fx(b)}</svg>`; }
    html += '</div>'; }
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 400, height: 300 } }); await p.setContent(`<html><body style="margin:0;background:#333;display:inline-block">${html}</body></html>`);
  await p.locator('body').screenshot({ path: out }); await br.close(); })().catch(e => { console.error(e); process.exit(1); });
