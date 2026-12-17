// Render card scenes (cards/scene_cards.js): node cards/scene_render.js [ids...]  (no ids: all of them)
// Each is drawn at 1120 x 612, shot with Chromium and downscaled once (Lanczos) to 560 x 306, as render.js does, into
// build/emblem2/_scene/<id>.jpg (the full-size png beside it in _full).
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const FLOAT = process.argv.includes('-float');   // the object alone on the card's backdrop (float_cards.js)
const OUT = '/home/claude/ostium/build/emblem2/' + (FLOAT ? (process.env.DYN ? '_dyn' : process.env.CARD_EPIC === '0' ? '_float' : '_epic') : '_scene');
(async () => {
  const SCN0 = require(FLOAT ? './float_cards' : './scene_cards'), SCN = Object.fromEntries(Object.entries(SCN0).filter(([k, v]) => typeof v === 'function' && !/^[a-z]+[A-Z]/.test(k) && k !== 'voidHole'));
  const ids = process.argv.slice(2).filter(a => !a.startsWith('-'));
  const list = ids.length ? ids : Object.keys(SCN);
  fs.mkdirSync(path.join(OUT, '_full'), { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 } });
  for (const id of list) {
    const t0 = Date.now(); let svg = SCN[id]();
    // the object kept inside the card's window (the card shows 168:86 of the picture, so about y 20..592 of 612):
    // measured once, then the object and its effects scaled down and moved in if they run past it (a hanging thing,
    // data-hang, may run out of the top)
    if (FLOAT) { await pg.setViewportSize({ width: 3360, height: 1836 }); await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
      // the object alone, its own pixels: everything else taken out of the picture (on a canvas three times the card's size,
      // so what runs off the card is measured too), then the opaque pixels' extent. Its top from the object alone (a
      // bolt may come down from the sky), its sides and bottom from the object and its effects (drips, sparks, a hook)
      const meas = async keep => { const hang = await pg.evaluate(keep => { const g = document.getElementById('kObj'); if (!g) return null; const sv = g.ownerSVGElement;
          sv.setAttribute('width', 3360); sv.setAttribute('height', 1836); sv.setAttribute('viewBox', '-1120 -612 3360 1836');
          for (const ch of [...sv.children]) { if (ch.tagName === 'defs') continue; const isObj = ch.contains(g), isFx = ch.dataset && ch.dataset.lay && keep && /fx/.test(ch.dataset.lay); ch.style.display = isObj || isFx ? '' : 'none'; }
          g.parentElement.removeAttribute('filter'); return (g.dataset.hang || '') + (g.dataset.sky ? 's' : ''); }, keep);
        if (hang === null) return null; const fm = path.join(OUT, '_full', '_m.png'); await pg.screenshot({ path: fm, clip: { x: 0, y: 0, width: 3360, height: 1836 }, omitBackground: true });
        const o = execFileSync('python3', ['-c', `from PIL import Image; b=Image.open('${fm}').getchannel('A').point(lambda v: 255 if v>60 else 0).getbbox(); print(b and ' '.join(map(str,b)))`]).toString().trim(); fs.unlinkSync(fm);
        if (!o || o === 'None') return null; const [x0, y0, x1, y1] = o.split(' ').map(Number); return { x0: x0 - 1120, y0: y0 - 612, x1: x1 - 1120, y1: y1 - 612, hang }; };
      const A = await meas(false); await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`); const B2 = await meas(true);
      await pg.setViewportSize({ width: 1120, height: 612 });
      if (process.env.FITDBG) console.log(JSON.stringify(A), JSON.stringify(B2));
      // the top from the object and its effects (fire and fume rise off it), but from the object alone where a bolt comes
      // down from the sky (lightning) or the thing hangs from above
      const y0 = A && B2 ? (/[1s]/.test(A.hang) ? A.y0 : Math.min(A.y0, B2.y0)) : 0;
      const bb = A && B2 ? { x: Math.min(A.x0, B2.x0), y: y0, w: Math.max(A.x1, B2.x1) - Math.min(A.x0, B2.x0), h: Math.max(A.y1, B2.y1) - y0, hang: A.hang.includes('1') } : null;
      if (bb) { const X0 = 90, X1 = 1030, Y0 = 46, Y1 = 566;
        // a hanging thing may leave by the top: only its bottom kept in
        const s = Math.min(1, (X1 - X0) / bb.w, bb.hang ? 1 : (Y1 - Y0) / bb.h);
        const cx = bb.x + bb.w / 2, cy = bb.y + bb.h / 2, nx = Math.min(Math.max(cx, X0 + bb.w * s / 2), X1 - bb.w * s / 2);
        const ny = bb.hang ? Y1 - 14 - bb.h * s / 2 : Math.min(Math.max(cy, Y0 + bb.h * s / 2), Y1 - bb.h * s / 2);
        if (s < 0.999 || Math.abs(nx - cx) > 0.5 || Math.abs(ny - cy) > 0.5) { require('./scene_kit').FIT = { s, dx: nx - cx * s, dy: ny - cy * s }; svg = SCN[id](); console.log('  fit', id, s.toFixed(2), (nx - cx).toFixed(0), (ny - cy).toFixed(0)); } } }
    const f = path.join(OUT, '_full', id.replace(/~/g, '_'));
    fs.writeFileSync(f + '.svg', svg);
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    await pg.screenshot({ path: f + '.png', clip: { x: 0, y: 0, width: 1120, height: 612 } });
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}.png').convert('RGB').resize((560,306), Image.LANCZOS).save('${path.join(OUT, id.replace(/~/g, '_'))}.jpg', quality=92)`]);
    console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
