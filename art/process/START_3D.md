# 3D figures: start here
Everything a person or a chat that knows nothing of the earlier ones needs to build Ostium's heroes, folk and foes to the same finish. Cole, 2026-12-31: "all of these checking tools and knowledge and learning cycles and material ... needs to be saved somewhere in GitHub for us to then pull on and be able to replicate these same results in a different chat without the knowledge of this chat."
**Rule: if it is not in this repository, it is lost.** A script, a brief, a ruling of Cole's or a finding that only lives in a chat or a scratch folder goes in here the same hour.

## In one paragraph
Each figure is a solid model written in Python (metres, real gear), drawn in ink by our own pen (`pen.c`) from the fight's side-on angle, and cut into layers that the game's skeleton moves. The figure carries no light: the game's shader lights it from the room it stands in and then draws tones and hatching. The game itself stays 2D and side-on.

## Effort: check it before anything else
Cole, 2026-12-31: the Elementalist chat ran on medium effort for its first six hours, "that's kind of a problem". A chat opened by a scheduled task starts on the model's default, which is medium for Opus 5.6, and whoever opens it cannot set more.
1. **First command of a new chat:** `echo $CLAUDE_EFFORT`. It must say `high` or more.
2. If it says less: tell Cole in one line (he changes it in that chat's model picker). Until then only set-up, reading and rough bodies.
3. **Makers and graders are always started with effort `high`** (the Agent tool takes `effort`), whatever the chat itself runs on. This is a standing instruction of the project.
4. What was made or graded on less counts as a first build: it is graded again, whole list, by a grader on `high`, before it goes to Cole as finished.

## Set up (once a machine; 10 minutes, up to 25 on two busy processors)
```
git clone -b art-3d https://github.com/ggllolubad/Ostium.git && cd Ostium
bash art/process/solid/setup.sh
```

**Tried from nothing on 2026-12-31:** a fresh clone in an empty folder, own Python, own Godot, only the commands on this page. Set-up, `rough` (1.5 minutes), `full` (3 minutes) and `fights` (4 minutes) all ran; of the Bulwark's 51 pictures 46 came out the same to the last bit as those in the game, the other five differ in a few blood drops (the pen was changed after his export). **Try it again whenever tools change:** what works here may lean on something only this machine has (it did: the first try failed on a package version).

## Read, in this order
| File | What it gives |
|---|---|
| `PLAN_3D.md` | the order of work, the state now, the standing rules, open risks |
| `LESSONS_3D.md` | why faults happen, 21 rules with where they came from, **three rounds, not eight**, the learning loop, the scoreboard |
| `ART_STANDARD_3D.md` | what A+ means; the list a figure is graded by |
| `SOLID_FIGURES.md` | how to build one: units, kit, stuffs, order of steps, known faults |
| `CAST_3D.md` | what Cole has ruled on each hero and path, and the order |
| `solid/BRIEFS.md` | the instructions for the builder and for the grader, ready to use |
| `NEXT_CHAT_3_HEXWEAVER.md` | the next job, when Cole starts it |
| `grades/solid_*` | every grade so far and what was named |
| `refs/3d/` | the closed figures as pictures: the finish to match |

## The work on one calling (a hero and his three paths)
1. **Brief** (5 lines at the top of the figure's file): which lessons matter here, what is new, what the Hub's list `waits-for-3d` says this figure's motions need (pieces of their own, parts never drawn), one line of stance for each path, the real thing behind each piece of gear.
2. **Rough:** `OUT=<scratch> bash art/process/solid/make.sh rough <figure> ...` Joints right in every motion, outlines apart. No detail before that.
3. **Build** with parts of closed men from the kit (`parts.py` armour and straps, `people.py` heads, hands, arms, cloth, boots, `rough.py` fur, chain, ice).
4. **Full:** `make.sh full <figure> ...`, then `make.sh fights <figure> ...`. The maker answers every zone sheet, "clean" or the fault, and grades himself.
5. **Grade** by someone who did not make it, with the grader's brief: the whole list at once.
6. **Mend the whole list**, compare the zone sheets before and after, close. Three rounds at most, then to Cole with a picture.
7. **Show Cole every picture.** His word stands over the grader's.
8. **Learn:** a line a fault in `LESSONS_3D.md` section 3, the scoreboard, the grades file; what was named twice goes into the kit or becomes a check. New closed men: a picture into `refs/3d/`.
9. **Take the figure off the Hub's list `waits-for-3d`** once its motions have been graded again on the new figure. Its "A- for now" (GRADING.md section 0a) ends here.
10. **Commit and push to `art-3d`** (`Patch-Note:` trailer, see CLAUDE.md), bring the Ostium Hub item up to date. Never push to living-ink without asking Cole.

## Toolkit
What is not listed here does not exist for the next chat. All commands run from the repository's root; `OUT` is a scratch folder of your own.
**Model and effort (2026-12-31):** chat, makers and graders on Opus 5.6, effort `high`, started with the Agent tool. Their instructions: `solid/BRIEFS.md` (a closing look after a mend: its section 3, with the folders before and after and the list of points). Two makers at most, one grader who made none of it.
**Reference piece, first thing in a new chat:** `OUT=<scratch> bash art/process/solid/same.sh files catalyst` (about 4 minutes). It builds the Catalyst from his file and compares with what lies in the game: it must say `same`. Then look at `refs/3d/`: the Bulwarks and Duelists there are the finish to reach (A+), the Elementalists are A.

| Tool | What for |
|---|---|
| `solid/setup.sh` | a fresh machine made ready |
| `solid/make.sh rough / full / fights` | model to sheets in one command |
| `solid/look.sh fight / rooms / walk / motions / poses / loose` | pictures out of the running game |
| `solid/motions_in.sh <game copy> <out> <rig key>…` | the same figures with the motions of ANOTHER copy (the animation branch); prints what differs after copying: it must be 0 for each |
| `solid/same.sh kit <commit> <figure> ...` | `OUT=<dir>`: has a change of the shared kit changed a finished figure? Builds and exports each with the kit of that commit and with yours, compares solids, big picture, every layer. Must say `same`. 5 minutes a figure. Before every push that touches the kit, two finished figures at least |
| `solid/same.sh files <figure> ...` | `OUT=<dir>`: do the game's files come out of the code as it stands? After the last export of a figure, and as the reference piece. Must say `same` |
| `solid/sync.sh setup / in / out "message" <files>` | all git traffic through a second, light clone: for a working copy whose fetch or push hangs, or two chats on one branch. Merges what others changed, adds the trailers |
| `solid/sheet.py` | a calling side by side, as black shapes, and in four rooms |
| `solid/order.py`, `solid/figs.py` | which layer goes over which; which file a figure lives in |
| `art/party/solid/gamezones.py` | **every joint, large, in every motion, as the game draws it: judge joints here** (`make.sh full` writes it to `game_<figure>/`; `FINE=1.8` on a rough pkl touches no game file) |
| `art/party/solid/rest.py` | the whole figure at rest, large, from the game's own layers, all side by side. The large still draws a line round every piece; this is what a player gets, and what Cole is shown |
| `solid/newset.sh` | `OUT=<dir> bash art/process/solid/newset.sh <figure> ...`: every joint in the motions the animation chat is making (branch `motion-revamp`), before they are in the game. Judge both sets |
| `art/party/solid/swing.py` | every loose piece at both its limits, then all together |
| `art/party/solid/hidden.py` | what each layer has where others cover it at rest (ink, blood, dark, cut shade), found by itself: look before a swing or a bend bares it. RIGS `unseen=True` makes that part plain (SOLID_FIGURES.md, loose things, 7): on for every new figure |
| `art/party/solid/zones.py` | the same from the bare solids, without what the export mends: quick, and shows why; its lines at joints are not in the game |
| `preflight.py` | loose pieces, feet under the floor, every motion large |
| `ends.py` | straps whose end is in plain sight |
| `limbs.py` | forearm and shin against a real man's; the figure turned round with his arm bones drawn in |
| `noarm.py`, `armcheck.py` | what the near arm hides; whether it lies on the body or in it |
| `pose.py`, `zoom.py` | one figure in some motions; close-ups |
| `rig_out.py` | the model cut into the game's files |
| `mk.sh` | builds the pen; run it after any change to `pen.c` |
A finding of a check is answered with a picture, never with a sentence.

## What is where
Models and kit: `art/party/solid/`. The game's files they make: `assets/art/rigs_li/<key>/`, `data/rigs_li/<key>.json`. The light: `shaders/rig_solid.gdshader`, room light `data/rooms/*_stage.json`. Test scenes: `tests/path_fight_shot.gd`, `foe_strip.gd`, `rooms_shot.gd`, `solid_shot.gd`, `pose_dump.gd`. How characters move: Project doc `claude/ostium/movement-rules.md` and branch `motion-revamp`.
Models are the source, pictures the product: any figure can be made again from its `.py` alone.
