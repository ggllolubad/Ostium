// h.js out.png S mode(b|a|ba) cols spec...   spec = key:hand_n:half  or key:x,y,w,h (script units). One browser, one picture; label over each
'use strict';
const { chromium } = require('playwright'); const fs = require('fs');
const [out, S_, mode, cols, ...r] = process.argv.slice(2), S = +S_, T = '/home/claude/team/tmp/hands2/';
const K = {}; for (const l of fs.readFileSync(__dirname + '/hands_keys.txt', 'utf8').trim().split('\n')) { const [k, m, q] = l.split(' '); K[k] = [m.replace('worlds/', ''), q]; }
(async () => { let html = '', idn = 0; const C = {};
  for (const sp of r) { const [key, a, hf] = sp.split(':'); html += `<div style="display:inline-block;color:#fff;font:13px sans-serif">${sp}<br>`;
    for (const m of mode) { const root = m === 'b' ? T + 'before/party/worlds/' : '/home/claude/ostium/art/party/worlds/'; let h; const ck = m + key; if (!C[ck]) { h = require(root + K[key][0]).heroes.find(q => q.key === K[key][1]); C[ck] = { h, s: h.build().svg() }; } h = C[ck].h; const s = C[ck].s;
      const W = h.w || 600, H = h.h || 820; let X, y, w, k;
      if (a && a.includes(',')) { const q = a.split(',').map(Number); [X, y, w, k] = q; X = h.flip ? W - X - w : X; } else { const d = JSON.parse(fs.readFileSync(`/home/claude/ostium/data/rigs_li/${key}.json`)), p = d.bones[a].pivot, f = W / d.canvas[0], R = +hf || W * 0.1; X = p[0] * f - R; y = p[1] * H / d.canvas[1] - R; w = k = 2 * R; }
      const p = 'q' + idn++ + '_', fx = t => t.replace(/id="([^"]+)"/g, (a, b) => `id="${p}${b}"`).replace(/url\(#([^)]+)\)/g, (a, b) => `url(#${p}${b})`).replace(/href="#([^"]+)"/g, (a, b) => `href="#${p}${b}"`);
      const b = h.flip ? `<g transform="translate(${W},0) scale(-1,1)">${s.body}</g>` : s.body, z = w * S > 0 ? S : 1;
      html += `<svg style="margin:2px;background:#96948e" xmlns="http://www.w3.org/2000/svg" width="${w * z}" height="${k * z}" viewBox="${X} ${y} ${w} ${k}"><defs>${fx(s.defs)}</defs>${fx(b)}</svg>`; }
    html += '</div>'; }
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: +cols, height: 300 } }); p.setDefaultTimeout(0); await p.setContent(`<html><body style="margin:0;background:#333">${html}</body></html>`, { timeout: 0 });
  await p.screenshot({ path: out, fullPage: true, timeout: 0 }); await br.close(); })().catch(e => { console.error(e); process.exit(1); });
