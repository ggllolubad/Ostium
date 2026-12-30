# Surface pass (trial, 2026-12-30)
Re-shades a figure that is already drawn so its parts read as their real material, by the same light rules as the rebuilt heroes (`../solid`). Outlines, places, bones and rig stay the same.
- Try one: `bash surf/try.sh worlds/world_XIV thorn_knight` (before and after in `/tmp/surf_<key>.png`).
- A figure needs a colour to material table, `f.stuff = {'#hex': 'steel', ...}`, and its old painted streaks skipped while the pass is on (see `worlds/thorn_knight.js`).
- With `FIG_SURF` unset nothing changes.
- It cannot fix a pose, proportions or a design. Those need a redraw.
- Still to do: `render_rig_lit.js` (the light maps the game uses) does not know the pass yet; trims and raised lines drawn as old overlays need a look per figure (Talos lost his greave ridge).
Cole's choices the same day: no bold dark border; the middle contrast (heroes a touch down, foes a touch up).
