"""Export the garth's townsfolk to the game (2026-12-02): every part of every figure in grim/folk/ as a sprite with its
normal map, at one scale on the figure's own canvas, plus folk.json with each figure's parts, pivots, work loop and
where it stands in the garth (grim/hub/garth_folk.json).

Usage: python3 grim/light/export_folk.py <game_dir>   (run node grim/folk.js first)
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
import export_godot as EG

ROOT = os.path.join(os.path.dirname(__file__), '..')
SCALE = 0.42          # canvas px -> sprite px: the nearest folk stand about 180 px tall
FIGURE = [170, 830]   # the keeper canvas: head top to ground


def main(game):
    out = os.path.join(game, 'assets', 'art', 'hub', 'garth', 'folk')
    os.makedirs(out, exist_ok=True)
    place = json.load(open(os.path.join(ROOT, 'hub', 'garth_folk.json')))
    figs = {}
    for name in sorted({p['name'] for p in place['folk']}):
        rig = json.load(open(os.path.join(ROOT, 'folk', name + '.rig.json')))
        parts = []
        for l in rig['layers']:
            png = os.path.join(out, '%s_%s.png' % (name, l['name']))
            subprocess.run(['rsvg-convert', '-z', str(SCALE), os.path.join(ROOT, 'folk', '%s__%s.svg' % (name, l['name'])), '-o', png], check=True)
            EG.sprite_normals(png)
            pv = l['pivot']
            parts.append({'name': l['name'], 'png': '%s_%s.png' % (name, l['name']), 'pivot': None if pv is None else [round(pv[0] * SCALE, 1), round(pv[1] * SCALE, 1)]})
        figs[name] = {'parts': parts, 'anim': rig.get('anim', {}), 'feet': [270 * SCALE, 830 * SCALE], 'figure_px': (FIGURE[1] - FIGURE[0]) * SCALE}
    json.dump({'scale': SCALE, 'figures': figs, 'folk': place['folk']}, open(os.path.join(out, 'folk.json'), 'w'), indent=1)
    print('folk', len(figs), 'figures,', len(place['folk']), 'placed ->', out)


if __name__ == '__main__':
    main(sys.argv[1])
