"""Export where the garth's townsfolk stand (2026-12-02 grit pass): folk.json with each placement from
grim/hub/garth_folk.json. The figures themselves are Living Ink rigs (art/party/worlds/folk_li.js, imported to
data/rigs_li/folk_<name>.json by tools/art/import_living_ink.py at RS 0.45); the game draws and animates them
(scripts/folk_figure.gd).

Usage: python3 grim/light/export_folk.py <game_dir>
"""
import json, os, sys

ROOT = os.path.join(os.path.dirname(__file__), '..')


def main(game):
    out = os.path.join(game, 'assets', 'art', 'hub', 'garth', 'folk')
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.endswith('.png') or f.endswith('.png.import'):
            os.remove(os.path.join(out, f))
    place = json.load(open(os.path.join(ROOT, 'hub', 'garth_folk.json')))
    json.dump({'folk': place['folk']}, open(os.path.join(out, 'folk.json'), 'w'), indent=1)
    print('folk', len(place['folk']), 'placed ->', out)


if __name__ == '__main__':
    main(sys.argv[1])
