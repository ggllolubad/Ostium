# Hero revision pass: the pipeline and its state

Cole (Dec 16 2026): "queue up all of the characters and go in whatever order you want, doing the cycle until everything
passes", run as a mostly autonomous loop; he checks in now and then with feedback. Owner's design rules:
claude.ai project doc `claude/ostium/hero-design-lessons.md` (read it first).

## State (2026-12-16, end of session 01NL4EXxiC4gakg1fo8jr45g)
| Hero | Paths | State |
|---|---|---|
| Billman, Pursuivant | new heroes | Signed off. Rig export to the game still pending. |
| Bulwark | Last Bastion, Ironwarden, Thornguard | Signed off (all A-, 9 rounds). Rig re-export to the game still pending. |
| Duelist | Bladedancer, Executioner, Bloodletter | Signed off (all A-, 16 rounds) and exported (commit 223a634ab). Raised far arm moved to a plausible high guard on base and paths (Cole). |
| Elementalist | Accumulator, Catalyst, Prismatic | Signed off (all A-, 12 rounds) and exported with the base (Dec 16). Cole picked from six concepts: charge-porter, living ward, star-gazer; built in worlds/hero_elementalist_X.js concept(), which hero_paths_A.js's PATHS now calls (its old elementalist() is retired). Base got small course-light touches. Lessons: HERO_DESIGN_LESSONS.md, 'Path creativity and grounded magic'. |
| Alchemist | Transmuter (Gold-Maker), Plaguewright, Apothecary (fen herbalist) | Signed off (all A-, 4 rounds) and exported with the new LOW READY idle. One builder: worlds/hero_alchemist.js (hero_paths_B and dirAC2 delegate). Motions rebased to the new rest (hero_motions.py), abbey poses and card poses updated; the herbalist's spud staff is levelled and floor-clamped. Audit leaves small flask snaps (as before) and 2-6 px skull grazes overhead. |
| Oracle | Chronomancer, Augur, Fatebinder | Signed off (all A-, 6 rounds) and exported with the base (Dec 16). Cole picked from six concepts: clock keeper, crow-wife, notary; built in worlds/hero_oracle_X.js oracle() (hero_paths_B.js oracle() delegates). Base and paths: the near upper arm drawn under the shoulder cape (Cole; lesson 'Limbs come out of the body'). Brief: REVIEW_ORACLE.md. |
| Hexweaver | Pactbound, Doomsayer, Mirrorhex | Signed off (all A-, 21 rounds) and exported (Dec 17). Cole picked cut-wife, keener (huke), and for Mirrorhex the silvered buckler (after rejecting strapped-on glass; worried it was too plain, so the buckler carries wired rim glass and trophies and the jack iron points). Keener's candle plate rides the bell staff (Cole: her huke covers her back). Builder worlds/hero_hexweaver_X.js hexweaver(); hero_paths_B.js delegates. Brief: REVIEW_HEXWEAVER.md. Base motions still key the Mirrorhex's absent poppet bone; the buckler follows hand_n. |
| Vessel | Hearth, Mouth, Whole | Signed off by Cole as is after review round 4 (Dec 16; reviewer grades B-/B-/B+): Hearth = Mantle of Mercy, Mouth = Exsultet deacon, Whole = Weigher. Built in worlds/hero_vessel_X.js concept(); hero_paths_B.js registers vessel_hearth/mouth/whole. Exported (first import: render_rig.js + render_rig_lit.js, then import_living_ink.py --only vessel__<path> --rigs-only; relight_all.py covers them from now on). The cope's cloth over each forearm and the alb cuffs sit on the forearm bones so they move with the arms. |

## The cycle, per hero
1. Render the base and the three paths, build a side-by-side sheet:
   `node render.js worlds/hero_paths_B alchemist_transmuter` (key WITHOUT `.js`), then
   `python3 revision/mk_sheet.py al out/dirAC2_alchemist.png out/worlds/hero_paths_B_alchemist_*.png`.
2. Redesign so the paths read apart: each changes at least two of headwear, body garment, back kit. Keep the rig
   (joints) and the signature items the card art depends on (see bible/01_company.md and the exhaust art brief).
   Check every raised or reaching limb against real joint range. Roughly accurate to 1500-1550. Write a PATH LOOKS
   header above the function.
3. Edit with small Python scripts that assert each anchor occurs once, back up the file first.
4. Write `revision/REVIEW_<HERO>.md` from REVIEW_ELEMENTALIST.md (subject, settled decisions, the round paragraph).
5. Commit (`Patch-Note: none` while in review) and push: `git pull --rebase -q && git push -q origin living-ink`.
6. Launch one independent general-purpose review agent on the brief; it grades each path A+ to F with ranked fixes.
7. Apply the fixes, re-render, update the brief's round paragraph ("This is round N ... Since round N-1: ..."),
   commit, push, re-review. Repeat until all three paths are A-. Tell Cole the grades each round, briefly.
8. On sign-off, re-export the rigs and motions:
   `python3 tools/art/relight_all.py --only <calling>,<calling>__<path>,... --force --jobs 2`, then
   `cd tools/anim && python3 hero_motions.py && python3 lint.py` (same flags as before = fine), revert unrelated
   motion drift (`git checkout -- data/motions/hero_<other>.json`), `godot --headless --path . --import` (no Godot in the cloud workspace and a full first import runs 20+ min: skip it there, the playtest workflow imports), `git rm`
   orphaned `.import` files, commit with a player-facing `Patch-Note:` line, push.

## Known engine traps (cost rounds before)
- The part shader lays a hard level shadow band across long or tall parts (a blade's square end, a coif's face rim,
  smock skirts). Cap it with `maxShade` (5 px blade, 9 cap, 12 skirt). Never `noShade` on a figure part:
  it drops the part out of the relight passes, so the game's scene lights stop shading it.
- `f.flat` / `f.part` smooth their outline: sharp corners overshoot into spikes unless the points carry `, 1` (sharp).
- A comment pasted into a one-line replacement can swallow the code after it on that line.
- Draw order: blood on a hand must be drawn after `B.grip`; things on the back lie nearer than the far arm.

## Limits Cole set
At most 3 helpers at a time; retain quality, reduce usage; push in logical groups. Card-art helpers stay stopped
unless Cole asks.
