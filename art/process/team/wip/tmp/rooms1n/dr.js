// node dr.js <module file> <key> <scale> <out.png>: a figure as drawn, on clear ground; also <out>_arm.png: only the bones named in OVER
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const [mod, key, ss, out] = process.argv.slice(2), D = require(path.resolve(mod)), h = D.heroes.find(q => q.key === key), f = h.build(), W = 600, H = 820;
  const defs = f.sharedDefs() + f.defs.join('\n'), g = b => h.flip ? `<g transform="translate(${W},0) scale(-1,1)">${b}</g>` : b, runs = f.runs();
  const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ deviceScaleFactor: +ss, viewport: { width: W, height: H } });
  const hide = (process.env.HIDE || '').split(',').filter(Boolean), over = (process.env.OVER || '').split(',').filter(Boolean);
  const shot = async (rs, o) => { fs.writeFileSync(o + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${g(rs.map(r => r.body).join(''))}</svg>`); await p.goto('file://' + path.resolve(o + '.svg')); await p.screenshot({ path: o, omitBackground: true }); fs.unlinkSync(o + '.svg'); };
  const vis = runs.filter(r => !hide.includes(r.bone)); await shot(vis, out); if (over.length) await shot(vis.filter(r => over.includes(r.bone)), out.replace('.png', '_arm.png')); await b.close(); console.log(runs.map((r, i) => i + r.bone).join(' ')); })();
