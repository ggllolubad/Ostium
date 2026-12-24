// hand_draft.js <out.jpg> <zoom 0.9..1.3> <tile px 330> [--all] [--one] key[:hand_n[:x,y,r]] ...     before | after of a hand, straight from the scripts, in about 2 s a hand (no rig, no Godot).
//   Foes are turned as in the game. --all adds the whole figure, --one leaves the old one out. x,y,r in rig units; figures without hand bones have their boxes in hands_extra.json.
//   The 'before' comes from an older copy of art/party:  mkdir -p /tmp/old && git archive de66242c01 art/party ':!art/party/out' | tar x -C /tmp/old      (OLD=/tmp/old/art/party/ is the default)
//   NODE_PATH=$(npm root -g) node art/process/team/hand_draft.js /tmp/a.jpg 1 330 bath_mistress:hand_n       H5=1 prints how far off each wrist is (kit_hand5.close)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.resolve(__dirname, '../../..') + '/', NEW = R + 'art/party/', OLD = process.env.OLD || '/tmp/old/art/party/', T0 = require('os').tmpdir() + '/hand_draft/'; fs.mkdirSync(T0, { recursive: true });
const A = process.argv.slice(2), one = A.includes('--one'), a = A.filter(x => !x.startsWith('--')), [out, zoom, tile] = [a[0], +a[1], +a[2]], mp = JSON.parse(execFileSync('node', ['map_rigs.js'], { cwd: NEW, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().split('\n').pop()), ex = JSON.parse(fs.readFileSync(R + 'art/process/team/hands_extra.json'));
const RE = /<(filter|pattern|clipPath|linearGradient|radialGradient|mask|g|path|symbol|image|marker)\b[^>]*\bid="([^"]+)"[^>]*?(\/>|>[\s\S]*?<\/\1>)/g;
const cache = {};
function fig(root, k) { const id = root + k; if (cache[id]) return cache[id]; const d = JSON.parse(fs.readFileSync(R + `data/rigs_li/${k}.json`)), [m, l, kk] = mp[d.source.replace(/^rig\//, '')], h = require(root + m)[l].find(q => q.key === kk), f = h.build(); return cache[id] = { h, f, s: f.svg(), sc: d.scale, W: h.w || 600, H: h.h || 820 }; }
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] }), files = [], dir = fs.mkdtempSync(T0 + 'x');
  for (const [i, z] of a.slice(3).entries()) {
    const [k, hn, box] = z.split(':'), n = fig(NEW, k), J = n.f.joints; let c;
    const mir = p => n.h.flip ? [n.W - p[0], p[1]] : p;
    if (box) { const [x, y, r] = box.split(',').map(Number); c = [x / n.sc, y / n.sc, r / n.sc]; }
    else if (ex[k] && ex[k].find(q => q[0] === hn)) { const q = ex[k].find(q => q[0] === hn); c = [q[1] / n.sc, q[2] / n.sc, q[3] / n.sc]; }
    else { const w = mir(J[hn].pivot), e = mir(J[J[hn].parent].pivot), L = Math.max(Math.hypot(w[0] - e[0], w[1] - e[1]), 60), u = [(w[0] - e[0]) / L, (w[1] - e[1]) / L]; c = [w[0] + u[0] * .36 * L, w[1] + u[1] * .36 * L, L * .84]; }
    c[2] /= zoom;
    const row = [];
    for (const [q, r] of [...(one ? [] : [['old', OLD]]), ['new', NEW], ['all', NEW]]) {
      const cf = `${T0}c_${z.replace(/[:,]/g, '_')}_${zoom}_${tile}_${q}.png`; if (q === 'all' && !A.includes('--all')) continue; if (q === 'old' && fs.existsSync(cf)) { row.push([cf, `${k} ${hn} old`]); continue; }
      const g = fig(r, k), all = q === 'all', S = all ? tile / g.H : tile / (2 * c[2]), w = all ? Math.min(tile, Math.round(g.W * S)) : tile, vb = all ? [0, 0, w / S, g.H] : [c[0] - c[2], c[1] - c[2], 2 * c[2], 2 * c[2]];
      if (all && i && a[3 + i - 1].split(':')[0] === k) continue;
      const map = new Map(); let m; RE.lastIndex = 0; while ((m = RE.exec(g.s.defs))) map.set(m[2], m[0]);
      const body = g.h.flip ? `<g transform="translate(${g.W},0) scale(-1,1)">${g.s.body}</g>` : g.s.body;
      const p = await b.newPage({ viewport: { width: w, height: tile } });
      fs.writeFileSync(dir + '/t.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${tile}" viewBox="${vb}"><defs>${g.s.defs}</defs><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#96948e"/>${body}</svg>`);
      await p.goto('file://' + dir + '/t.svg'); const fn = q === 'old' ? cf : `${dir}/${i}_${q}.png`; await p.screenshot({ path: fn }); await p.close(); row.push([fn, `${k} ${hn} ${q}`]);
    }
    files.push(row);
  }
  await b.close(); fs.writeFileSync(dir + '/l.json', JSON.stringify(files));
  execFileSync('python3', [path.join(__dirname, 'hand_draft_glue.py'), dir + '/l.json', out]); fs.rmSync(dir, { recursive: true });
})().catch(e => { console.error(e); process.exit(1); });
