# Promoting Ostium: devlogs, the itch page and everything public

Rules Cole set for how Ostium is presented, collected in one place (2026-12-10 to 2026-12-12). Follow them for every devlog, every change to the itch page, the README, Discord posts and anything else that faces players. Where a rule has a reason, the reason is given so it can be weighed when things change.

- itch page: https://greylanternproductions.itch.io/ostium
- Discord: https://discord.gg/xHvkPQNhpN
- Patch notes (built from commit trailers, not written by hand): `tools/patch_notes.py`, see `docs/DEVELOPMENT.md` "Patch notes" and the trailer rules in `CLAUDE.md`.

## 1. Rules for everything

- **Ask for a rating and feedback, every time.** Every devlog, the itch page, the README, Discord announcements, forum and Reddit posts, video descriptions and the in-game end-of-demo sheet ask people to rate Ostium on itch and leave feedback, not only to view, download or play. Standard wording, cut to fit the place:
  > **Played it?** Rate Ostium on its [itch.io page](https://greylanternproductions.itch.io/ostium) and leave a comment, or tell us on the [Discord](https://discord.gg/xHvkPQNhpN) what worked and what didn't. Every rating helps other players find the game, and every note goes into the next build.

  One-line form: "Played it? Rate it on itch and tell us what you think on the Discord."
- **Numbers come from the data, counted fresh.** Card counts, worlds, rulers, events, relics, paths: count them from `data/*.json` on `origin/living-ink` at the time of writing, never from memory or an older post. Last counted 2026-12-17: 945 calling cards (cards whose `cls` is one of the nine callings), 9 callings with 3 paths each (27 paths, 27 masteries, 54 hybrid passives in `data/paths.json`), 15 worlds in 5 acts, 45 rulers (3 per world), 68 events (`data/run.json`), 506 cards locked at the start (`data/card_unlocks.json`).
- **Pictures come from the current build.** Render from `origin/living-ink`, never an older branch (the `lighting` branch has old card art).
- **Titles say what's in the update, and a big update sells itself.** Most important first, with real names and numbers ("Card unlocks, path decks, 25 new cards"). A major update leads with a hook that tells someone scrolling the feed it's big before they read the list ("The Biggest Update Yet: 2 New Heroes, 277 New Cards, 79 New Relics, All-New Art"; Cole, 2026-12-21). Never a vague teaser or a pun that hides what changed.
- **No internal names** in anything public: sims, tools, branches, take numbers, people.
- **Mac too.** Anything that names a download, a key or a folder gives the Mac equivalent (Cmd for Ctrl, the Mac zip).
- **Update notices send players back where their copy came from:** the itch app updates itch-app installs, itch downloads go to the itch page, everything else to the GitHub release. Never point an itch copy at GitHub.
- **Don't get round bot checks.** If a site shows a Cloudflare or CAPTCHA check while looking at other games for reference, stop and ask Cole.

## 2. Devlogs

Why these rules: the 2026-12-09 post got 84 views and no game page clicks or downloads. People reading itch's devlog feed have mostly never played Ostium, and that post was a change list with no pitch and no link. The patterns below come from that and from the devlogs of Shogun Showdown, Backpack Hero, Slay the Spire 2, Balatro and The Dark Horde.

### Every devlog is delivered complete, in one go
1. Title.
2. The post.
3. Cover image, made and sent with the post.
4. Post type and tags.
5. **A comment to post under it** (Cole, 2026-12-30: the page has a comments section now). A separate text, 30 to 70 words, in Cole's own voice. It asks one question a player can answer from their last run, about something in this update, and never repeats the change list. The rating ask stays in the post itself.

### Structure, in this order
1. **Pitch, two sentences, first thing in the post:**
   > Ostium is a free dark fantasy roguelike deckbuilder: lead a company of two to four heroes through fifteen worlds, reading your foes' intents and building your deck as you go. **[Play the demo in your browser](https://greylanternproductions.itch.io/ostium)** or download the full game free for Windows and Mac.
2. **One sentence summing up the update**, naming the one or two biggest changes.
3. **Headings, always in this order:** New, Changes, Art and effects, Fixes. Leave out any that are empty.
4. **Closing, three lines:**
   > **[Play Ostium free in your browser →](https://greylanternproductions.itch.io/ostium)**
   > **Played it?** Rate Ostium on its itch page and leave a comment: every rating helps other players find the game.
   > Feedback and bug reports are welcome on the [Discord](https://discord.gg/xHvkPQNhpN).

### Lines
- One change per bullet, one short line, saying what changed. Some flavour is welcome (a vivid verb, a one-line lead-in to a section, a short intro for a new hero or world) so the post is interesting to read, but never a story in place of the change (Cole, 2026-12-21: keep it more technical than storytelling, not dry jargon).
- Exact numbers wherever they exist: counts (25 new cards), levels (rider at level 4, mastery at level 10), and before → after for balance (Whip: cost 3 → 2).
- A reason only for big or contested changes, in one sentence.
- More than about six small fixes go into one catch-all line.
- 250 to 450 words for a normal update; a major one may run longer if every line is a real change.
- Write for someone who has never heard of Ostium first, current players second.

### Cover image (every post)
- 1280 x 720 PNG made from the update's own content in the current build.
- **Mix the kinds of content:** never all one type (all events, all cards). Show each big part: a redrawn room, a tray of new icons, new card art, an event picture, a new screen. Wide pictures in wide frames, square ones in square frames.
- Layout: dark warm ground; "Ostium" in the blackletter at the top; "BUILD YYYY.MM.DD" in gold small caps under it; one line of headline numbers ("28 new events · 10 new relics · Redrawn fight rooms"); two rows of three pictures in parchment frames with a slight tilt and soft shadow. A group of icons sits on one dark panel with a small gold label ("10 NEW RELICS").
- It has to read at thumbnail size: pick the pictures with the most colour and contrast.
- Past covers: 2026-12-09 (six legendary card arts), 2026-12-10 (Storm Foundry and Rime crevasse rooms, the 10 new relics, event pictures). Don't repeat a picture a recent cover used.

### Post settings (every post)
- **Type:** Major Update for a build with new systems; Patch Notes for fixes and balance only.
- **Tags:** the core five first, in this order: deck-building, roguelike, card-game, dark-fantasy, turn-based. Then up to five that fit the update: deckbuilder, patch-notes, update, co-op, free, browser, godot, indie, or one naming the main content (events, relics, new-cards, animation, art).

### Before publishing
- Title, cover image, type, tags and the comment all delivered with the post?
- Does the first screen say what the game is and link to it?
- Does the end have the play link, the rating ask and the Discord?
- Every number checked against the commits or data?
- Read aloud, does it sound like a person telling players what changed?

### Afterwards
Over the next three days, check Analytics → "Incoming visits from other sites" for the devlog's URL. Visits but no downloads: look at the game page. Neither: look at the pitch and the cover image.

## 3. The itch page

### Layout
- **Description text stays centred.** Cole's choice: it echoes the centred titles on the description pictures and fills the page more evenly. Don't suggest left-aligning it.
- **Body text is at itch's largest size.** The theme font is the only remaining lever if it needs to read bigger (Crimson Text has short lowercase letters, so it looks smaller than most fonts at the same size).
- **Headings** are itch's centred H2s, one per section, in this order: Combat: lay out the order; Nine callings, six courses; Paths and card unlocks; Five kinds of descent; Camps, merchants and spoils; Stress, injuries and death carry over; The abbey between descents; Fifteen worlds in five acts; Co-op for up to four; Browser demo and playtest; then the Discord line as a normal paragraph (it was set as a heading by mistake and showed as the biggest text on the page), the controls table and the platform line.
- **The screenshot column is hidden by the page layout**, so every picture goes in the description, one under each section.
- **The game embed is 1280 x 800.** 960 x 600 made the game too hard to read, and shrinking it did not bring the screenshot column back.
- **The README mirrors the description.** When the description changes, make the same change in `README.md` (commit with `[skip ci]` and `Patch-Note: none`).

### Opening text
The page opens with the pitch, then the demo line, then the rating ask, before any section:
> A free dark fantasy roguelike deckbuilder for one to four players. Lead a company of two to four heroes through fifteen worlds, see every enemy move before you act, and plan your cards around it. Wounds, stress and the dead come home with you.

### Description pictures
- One picture per section, rendered from the current build, framed with `tools/promo/titled_image.py`: a gold small-caps title and one italic line above the shot, on the dark warm ground with a thin gold frame, 1600 wide.
- **The line under the title must be true to the data** (prices, counts, what a choice does). Check it in `data/` before rendering.
- Pick pictures with colour and contrast that read at a glance. Event art in particular varies a lot; several were rejected as rough.
- Shots come from `tests/shot.gd` (Xvfb, `--rendering-driver opengl3 --resolution 1600x1000`, `NOLESSONS=1`). Useful modes and settings: `combat` with `ENC=<encounter index>` (bosses: 57 Drowned King, 87 Anvil Titan, 208 Shattered God), `map2` with `REVEAL=1` (the whole descent map), `scr` with `SCR=event EVENT=<id> WORLD=<world>` (set WORLD to the event's own world, or the subtitle names the wrong one), `spoils`, `prepare`, `garth`, `paths`.
- The card fan for Paths and card unlocks shows six path cards with their level-4 rider line, all with different-looking art (two near-identical arts were swapped out), under "PATHS CLAIM THE DECK · <count> CARDS TO UNLOCK".
- The Stress, injuries and death picture is the Infirmarium's treatment table with a staged hurt company (a stressed hero with injuries, a Shattered one), so the prices and treatments show.
- Current set (2026-12-24, made for the big update, copies in `docs/media`): the Drowned King fight under Combat, the nine callings in line, six path cards, the commission sheet and the Drowned Kingdom's map under Five kinds, camp / merchant / gear / spoils under Camps, the Infirmarium's table, the yard and the stone table of trophies under The abbey, four worlds' fights, the crypt under Browser demo.

### Embed background (behind "Run game")
- Set in Edit theme → Embed BG. Without it the demo is a dark box with one red button, and only 4 of 52 visitors pressed it (2026-12-10).
- 1280 x 800 JPEG, well under 3 MB: the Drowned King fight darkened and blurred (he is the demo's boss), "PLAY THE DEMO IN YOUR BROWSER" above the button, "The crypt tutorial and a Hunt for the Drowned King" and "Loads in about ten seconds. Progress saves in your browser." below it. Keep the middle clear for the button.

### Cover image (the listing thumbnail)
- The cover is "The Hand" (`art/cover/paint`, brief in the project doc `art-cover-brief.md`), 630 x 500.
- **It is an animated GIF, at most 3 MB** (itch's limit). itch shows it still in lists and plays it on hover, so the **first frame must equal the still cover** and **motion must start within the first two frames**, so a quick hover reads as animation.
- Current animation (3.4 s loop, 15 fps): the left hand lifts its card at once and the card burns away the way the game burns a played card, with sparks; a new card is drawn up into the hand; the King's eyes rise to the viewer, glow pale blue-white, drift in a small circle, his brow knots and his lids narrow a little, then he looks back down at the cards; the right hand breathes (2.5 px, 0.7°); embers drift on a seamless loop. The fan glow is held still: a moving or flickering glow repaints half the frame and breaks the 3 MB limit.
- **How the hands hold the cards (Cole, 2026-12-24):** one thumb in front, the four fingers behind the cards. When the left card burns away, its four fingers show; the right hand only ever shows its thumb.
- **Redrawn 2026-12-23, goes on itch with the big update:** the King from the front as he is in the game now, the Bulwark's gauntlets, new cards ("Hauled to Judgement" is the card being played: a king pulled off his throne). Finished files: `art/cover/hand2/final`. The one before it is still in `art/cover/the_hand` (scripts `art/cover/paint/c_the_hand.js`, `art/cover/anim`).
- Build it with `art/cover/hand2` (which card is where: `layout.json`). Run all of it again when the card frame, the card pictures or the figures change:
  ```
  python3 art/cover/hand2/cards.py  <cards> [--game <imported project>] [--ws <checkout of cardart-workspace, until its pictures are in the game>]
  python3 art/cover/hand2/cover.py  <work> <cards> <out>      # still, without the title, social preview (add --redraw after changing king_front.js or gauntlets.js)
  python3 art/cover/hand2/anim.py   <work> <cards> <out>      # the GIF, from the same scene: its first frame is the still
  python3 art/cover/hand2/banner.py <cards> <out>
  python3 art/cover/hand2/check.py  <sheet.jpg> <new 630x500> <old 630x500>
  ```
  `anim.py` takes as many colours as fit under 3 MB. If that is not enough: fewer embers, a shorter idle tail, then a lower frame rate.

### Banner
The card vortex around the abbey door, 1280 wide for the page's column: `art/cover/hand2/banner.py` (2026-12-23: over the game's own yard and church, all nine callings, four rulers behind the roofs). **Gold is the one for the itch page** (Cole, 2026-12-24); `PALETTE=night` makes the blue and violet one. The one before it: `art/cover/vortex_banner`. `tools/banner.py` makes the README's banner from the yard.

### Tags and discovery
- Most visits come from itch's own tag pages (Newest and New & Popular), not outside sites.
- **Card Battler** is the best single source: a niche tag where Ostium ranks high (about 27th of 178 on New & Popular, 2026-12-10), where the bigger tags are crowded. Keep it.
- Prefer specific tags to broad ones (Dark Fantasy over Fantasy, Medieval over 2D). The browser build puts the game on the web-game lists as well.
- The short description (shown in lists and link previews) should match the current pitch, not an old summary.

### Reading the numbers
- Funnel to watch: impressions → click-through rate (the cover's job) → views → downloads and browser plays (the page's job) → ratings.
- Baseline, 2026-12-10, last 30 days: 52 views, 24 downloads, 4 browser plays, 0 ratings, 1 collection; 693 impressions and 1.59% CTR over 7 days. The page turned about half its visitors into downloads, so the cover and listing are where to gain.
- Judge a change after a full week of data that covers only it. The animated cover, the embed background and the description pictures all went up between 2026-12-10 and 2026-12-12.

## 4. The browser demo
- Content and build: `docs/DEVELOPMENT.md` (Browser demo).
- The browser has no system fonts, so any character the game fonts lack shows as a box with a hex code. The web build adds `assets/fonts/SymbolsFallback-DejaVuSans.ttf` behind the game fonts (`UiStyle.add_symbol_fallback`); the desktop game keeps using the system's fonts. A new symbol in player-facing text must be in the game fonts or in that fallback.
