class_name SpoilsView
extends Control
## The end of a fight, inside the room it was fought in (Cole, 2026-12-23): the camera goes down to the floor and what the fight pays lies there. Cards in the middle, this fight's gear, runes
## and relics right under them, coins and the purse at the side, the other heroes' cards waiting face down, the company at the picture's foot. No sheet of paper, one place instead of four to seven.
##
## It stands under RunUI's own screens and lives for as long as the fight still owes something. RunUI asks it at every step (`step`): what can be chosen on the floor (cards, a guardian's legends,
## talents) is laid out there with RunUI's own buttons, so co-op, telemetry and the save work as on every screen; what is long to read or a whole deck (a calling, an upgrade, a strike, making room
## for a card) is still a page, and the page lies over this floor. What nobody picks up goes into the pack with "Press on".
## Rooms: assets/art/spoils/<room> (tools/art/spoils_floors.py); a room without its floor keeps the old sheets, and so does everything with the setting "spoils_floor" off or --old-spoils.

const DIR := "res://assets/art/spoils/"
const FALL_S := 0.8
const CREAM := Color("f3e8cb")
const SOFT := Color("d6c49e")
const GILT := Color("f0c672")
const RED := Color("ef8a74")
const PAGES := ["swap", "remove", "upgrade", "subclass"]      # long reading, whole decks: a sheet over the floor
const LOOT := ["relic", "gear", "rune"]
const UNDER_CARDS := 756.0        # the foot of the buttons under the cards ("Replace a Basic")
const NEARER := 1.4             # and how much nearer it goes
const THING := Vector2(806, 170)               # where a ruler's thing lies in the floor's picture, stage px
const LIFT := 185.0             # how far the view rises to a ruler's thing once nothing is left to choose, stage px
const CARD_Y := 480.0
const CARD_W := 0.345
const PACK_W := 0.148
const PURSE := Vector2(112, 520)
const PILE := Vector2(196, 668)

var ui: RunUI
var room := ""
var J := {}
var cam := TableSet.Cam.new()
var ground := 0.0
var light := {}
var li: Image
var rect := Rect2(-400, -125, 2400, 1250)      # what the floor's picture shows
var ruler := false             # a ruler fell here: a thing of theirs lies above the cards, whole and in the light
var rx := ""                   # which thing that is (rx_<ruler>)
var rx_t: SpoilsThing
var rx_k := 1.0
var pan := 0.0                 # how far the view has risen
var purse: SpoilsThing
var sum := {}
var going := false             # the camera is on its way
var building := false
var sure := false              # "Press on" was pressed once with cards still unchosen
var held := -1                 # the piece of loot picked up to be given
var paid := false
var road := false              # nobody was fought here: an event gave it
var floor_t: TextureRect
var fall: SpoilsFall
var u := 0.0
var marks: Node2D
var things: Node2D
var lying: Node2D
var words: Control
var foot: Control
var packs := {}                # hero index -> [CardLie]
var cards: Array = []          # the cards laid out now
var loot := {}                 # the pending entry's key -> SpoilsThing
var coins: Array = []
var gold_l: Label
var gold_g: Control
var busts := {}                # hero index -> where their portrait is

static var _things := {}
## Floors that the reviewer has passed with cards on them. Every other drawn floor waits (art/process/handover/end_of_fight_and_camp.md); --all-floors shows them.
const SEEN := [
	"barrow_boss", "barrow_hall", "barrow_mound", "barrow_tomb", "baths_boss", "baths_cistern", "baths_furnace", "baths_pool", "belfry",
	"brine_grotto", "coast_boss", "coast_cliffs", "coast_cove", "coast_light", "crypt_stair", "crypt_vault", "fleet_boss", "fleet_deck",
	"fleet_hold", "fleet_ice", "foundry_boss", "foundry_floor", "foundry_mould", "foundry_roof", "garden_boss", "garden_grove", "garden_heart",
	"garden_hedge", "garden_walk", "hive_boss", "hive_brood", "hive_comb", "hive_spires", "mire_bog", "mire_boss", "mire_drown",
	"mire_hut", "nave", "ossuary", "pits_boss", "pits_chapel", "pits_shaft", "pits_vent", "pyre_boss", "pyre_crypt",
	"pyre_nave", "pyre_stake", "rime_boss", "rime_crevasse", "rime_glacier", "rime_hall", "silence_boss", "silence_camp", "silence_rift",
	"silence_shrine", "silence_tundra", "sky_boss", "sky_choir", "sky_gate", "sky_ruins", "sky_throne", "spire_boss", "spire_dome",
	"spire_orrery", "spire_stair", "spire_top", "stair", "throne"]

# ================================================================== whether, and the way in
static func on(r: String) -> bool:
	return r != "" and bool(UiStyle.settings.get("spoils_floor", true)) and not OS.get_cmdline_user_args().has("--old-spoils") and (SEEN.has(r) or OS.get_cmdline_user_args().has("--all-floors")) and ResourceLoader.exists(DIR + r + "/floor.webp")

## The floor for this fight: its room's.
static func room_of(n: Dictionary) -> String:
	return String(Data.ENCOUNTERS[Run.room_for(n)].get("room", "nave"))

## What an event or a shrine gave is laid out on the ground too: a floor of this world, always the same one for the same stop.
static func road_floor(n: Dictionary) -> String:
	var all: Array = Data.WORLDS[String(Run.r.get("world", "drowned"))].rooms.filter(func(q): return on(String(q)) and not String(q).ends_with("_boss"))
	return "" if all.is_empty() else String(all[int(n.get("layer", 0)) % all.size()])

## The thing a ruler leaves where they fell (tools/art/items3d/rulers.py), "" when none did or it is not drawn yet.
static func thing_of(n: Dictionary) -> String:
	var e: Dictionary = Data.ENCOUNTERS[Run.room_for(n)]
	if String(e.get("tier", "")) == "boss":
		for k in e.get("enemies", []):
			if String((Data.ENEMIES.get(String(k), {}) as Dictionary).get("tier", "")) == "boss" and SpoilsThing.known("rx_" + String(k)):
				return "rx_" + String(k)
	return ""

## The floor's picture loads while the fight is fought.
static func want(r: String) -> void:
	if on(r) and DisplayServer.get_name() != "headless":
		ResourceLoader.load_threaded_request(DIR + r + "/floor.webp")

## The fight is won: `s` is what Run.after_combat made of it. Returns the view, which then shows its first step by itself.
static func open(run_ui: RunUI, s: Dictionary, n: Dictionary) -> SpoilsView:
	var v := SpoilsView.new()
	v.sum = s
	v._stand(run_ui, room_of(n), thing_of(n))
	v._fall_in()
	return v

## After a reload in the middle of the spoils: the floor again, its coins already in the purse.
static func again(run_ui: RunUI) -> SpoilsView:
	if Run.r.pending.is_empty() or not Run.r.pending.any(func(p): return p.kind != "waypoint"):
		return null
	var n: Dictionary = Run.node(Run.r.at)
	var fought := ["combat", "elite", "boss", "waypoint"].has(String(n.get("type", "")))
	var r := room_of(n) if fought else road_floor(n)
	if not on(r):
		return null
	var v := SpoilsView.new()
	v.paid = true
	v.road = not fought
	v._stand(run_ui, r, thing_of(n) if fought else "")
	if v.road and not TableView.still_eye():
		v.modulate.a = 0.0
		v.create_tween().tween_property(v, "modulate:a", 1.0, 0.25)
	v.floor_t.visible = true
	v._furnish()
	return v

func _stand(run_ui: RunUI, r: String, thing := "") -> void:
	ui = run_ui
	_order()
	_ground(r, thing)
	if ruler and not _choosing():
		_risen(LIFT)
	ui.add_child(self)
	ui.move_child(self, 0)
	ui.spoils = self
	ui.visible = true

## The floor of the room, its light, and the layers for what lies and what is written on it.
func _ground(r: String, thing := "") -> void:
	room = r
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	J = Lighting._json(DIR + r + "/floor.json")
	ground = float(J.ground)
	if J.has("rect"):
		rect = Rect2(J.rect[0], J.rect[1], J.rect[2], J.rect[3])
	if thing != "" and rect.position.y <= -LIFT:      # the view can only rise where the floor's picture goes on
		ruler = true
		rx = thing
	cam.read({"cx": J.at[0], "cz": float(J.at[1]) - 0.7264, "E": ground + 1.4256, "FL": 1400.0, "HZ": 500.0, "th": 0.0, "ph": 1.10})
	var lt: Texture2D = load(DIR + r + "/light.png")
	li = lt.get_image()
	if li != null and li.is_compressed():
		li.decompress()
	light = {"map": lt, "rect": rect, "dir": Vector2(J.dir[0], J.dir[1])}
	floor_t = TextureRect.new()
	floor_t.texture = load(DIR + r + "/floor.webp")
	floor_t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	floor_t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	floor_t.position = rect.position
	floor_t.size = rect.size
	floor_t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	floor_t.visible = false
	floor_t.set_meta("no_flair", true)
	add_child(floor_t)
	for k in 3:
		var n := Node2D.new()
		add_child(n)
	marks = get_child(1)
	things = get_child(2)
	lying = get_child(3)
	things.y_sort_enabled = true
	words = _layer()
	# the light falls off toward the picture's foot, so that what is written there reads on any ground
	var dusk := TextureRect.new()
	var gr := Gradient.new()
	gr.set_color(0, Color(0.03, 0.025, 0.03, 0.0))
	gr.set_color(1, Color(0.03, 0.025, 0.03, 0.74))
	var gt := GradientTexture2D.new()
	gt.gradient = gr
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	dusk.texture = gt
	dusk.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	dusk.position = Vector2(0, 730)
	dusk.size = Vector2(1600, 270)
	dusk.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dusk.set_meta("no_flair", true)
	words.add_child(dusk)
	Stage.bleed(dusk, Stage.LEFT | Stage.RIGHT | Stage.BOTTOM)
	foot = _layer()

func _layer() -> Control:
	var c := Control.new()
	c.size = size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(c)
	return c

## What the fight owes, in the order it is dealt with: choices first, things to carry last, the camp after everything. What lies there is known now, so it can be seen lying there.
func _order() -> void:
	var a := []
	var b := []
	var c := []
	for p in Run.r.pending:
		if p.kind == "waypoint":
			c.append(p)
		elif LOOT.has(p.kind):
			if not p.has("id"):
				# no two of the same in one haul (Cole, 2026-12-31): a thing on the floor is known by what it is
				var but: Array = Run.r.pending.filter(func(q): return q.kind == p.kind and q.has("id")).map(func(q): return String(q.id))
				match String(p.kind):
					"relic":
						p.id = ""
						if Run.r.relics.size() + b.filter(func(q): return q.kind == "relic").size() < Run.relic_cap():
							for t in 24:
								p.id = Run.relic_drop()
								if p.id == "" or not b.any(func(q): return q.get("id", "") == p.id):
									break
					"gear":
						p.it = Run.gear_drop(String(p.get("tier", "foe")), but)
						p.id = String(p.it.id)
					"rune":
						p.id = Run.pick(Run.C.runes.keys().filter(func(id): return not but.has(id)))
			if String(p.id) != "":
				b.append(p)
		else:
			a.append(p)
	Run.r.pending = a + b + c
	Run.save()

func _fall_in() -> void:
	if TableView.still_eye() or ui._lock():      # in co-op every machine must be on the same screen at once
		_arrive()
		if DisplayServer.get_name() != "headless":
			modulate.a = 0.0
			create_tween().tween_property(self, "modulate:a", 1.0, 0.15)
		return
	# the fight without what is written over it, as it stands at this moment
	going = true
	var m: Node = _main()
	# the page from before the fight (the chart) goes for good: it was asked for after _bare had already hidden RunUI, so
	# it never went, and lay over the whole way down to the floor (Cole, 2026-12-28: "map flashes at combat end")
	if ui.visible and ui.screen != null and is_instance_valid(ui.screen):
		ui.screen.visible = false
	var hid := _bare(m)
	visible = false
	m.board.visible = true
	await get_tree().process_frame
	await RenderingServer.frame_post_draw
	if not is_inside_tree():
		return
	var img := get_viewport().get_texture().get_image()
	for n in hid:
		if is_instance_valid(n):
			n.visible = true
	m.board.visible = false
	visible = true
	if img == null or img.is_empty():
		_arrive()
		return
	fall = SpoilsFall.new()
	fall.shot = ImageTexture.create_from_image(img)
	fall.shot_rect = Stage.window_in(self)
	fall.floor_tex = floor_t.texture
	fall.to = cam
	fall.ground = ground
	fall.floor_rect = seen()
	add_child(fall)
	fall.setup(m.room_root, self)
	fall.show_at(0.0)
	Sfx.play("hub.hero.select")

## Hides everything of the fight that is not the room, its light and the fighters; returns what was hidden.
func _bare(m: Node) -> Array:
	var keep := {}
	for n in [m.room_root, m.room_fore.get_parent(), m.stage_floor, m.figure_view, m.floor_ext, m.ceil_ext, m.stage_shade]:
		_mark(n, keep)
	for id in m.unit_views:
		_mark(m.unit_views[id].body, keep)
	var hid := []
	_hide(m, keep, hid)
	return hid

static func _mark(n: Node, keep: Dictionary) -> void:
	if n == null:
		return
	var p := n
	while p != null:
		if not keep.has(p):
			keep[p] = 1
		p = p.get_parent()
	keep[n] = 2

static func _hide(n: Node, keep: Dictionary, hid: Array) -> void:
	for c in n.get_children():
		if keep.get(c, 0) == 2:
			continue
		if keep.has(c):
			_hide(c, keep, hid)
		elif c is CanvasItem and c.visible:
			c.visible = false
			hid.append(c)

func _process(dt: float) -> void:
	if not going or fall == null:
		return
	u = minf(1.0, u + minf(dt, 0.05) / FALL_S)
	fall.show_at(u)
	if u >= 1.0:
		_arrive()

## Any press or key on the way ends it at once.
func _input(ev: InputEvent) -> void:
	if going and fall != null and (ev is InputEventMouseButton or ev is InputEventKey or ev is InputEventJoypadButton) and ev.is_pressed() and not ev.is_echo():
		get_viewport().set_input_as_handled()
		_arrive()

func _arrive() -> void:
	going = false
	floor_t.visible = true
	if fall != null:
		fall.queue_free()
		fall = null
	_furnish()
	_begin()

func _begin() -> void:
	ui.show_map()               # which finds that the fight still owes something, and asks `step`

## Gone: the chart, the camp or the end of the descent is next.
func leave() -> void:
	if ui != null and ui.spoils == self:
		ui.spoils = null
	queue_free()

## Whether a page that RunUI is about to draw lies over this floor (true) or replaces it.
func stays() -> bool:
	return building or (not Run.r.pending.is_empty() and PAGES.has(String(Run.r.pending[0].kind)))

# ================================================================== what lies there
func _say(t: String, at: Vector2, fs: int, f: FontFile, col := CREAM, al := HORIZONTAL_ALIGNMENT_CENTER, on: Control = null, w := 360.0) -> Label:
	var l := UiStyle.label(t, fs, f, col)
	l.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.86))
	l.add_theme_constant_override("outline_size", 7)
	l.horizontal_alignment = al
	l.set_meta("no_flair", true)
	(on if on != null else words).add_child(l)
	l.size = Vector2(w, fs + 8)
	l.position = at - Vector2(w * 0.5 if al == HORIZONTAL_ALIGNMENT_CENTER else (w if al == HORIZONTAL_ALIGNMENT_RIGHT else 0.0), 0)
	return l

## Written on the floor, not hung before it.
func _down(l: Label) -> Label:
	return LaidInk.paint(l, func(): return cam, 0.0, 0.8)

## A soft dark on the ground under words that must read on snow as well as on slate. It lies under the cards and things, never on them, and goes with the screen it was made for (`keep`: stays).
func _gloom(c: Vector2, sz: Vector2, a := 0.88, keep := false) -> TextureRect:
	var g := TextureRect.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.size = sz
	g.position = c - sz * 0.5
	g.self_modulate = Color(0.02, 0.018, 0.022, a)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.set_meta("no_flair", true)
	marks.add_child(g)
	if not keep:
		_page().tree_exiting.connect(g.queue_free)
	return g

func _main() -> Node:
	return ui.main

## What this step's cards, words and buttons lie on; it goes when the step is over.
func _page() -> Control:
	return ui.screen

## The company as the picture's foot shows it.
func _people() -> Array:
	return Run.r.heroes.map(func(h): return {"key": h.key, "name": String(h.name), "hp": int(h.hp), "max": Run.max_hp(h), "stress": int(h.stress), "dead": bool(h.dead), "level": int(h.level)})

## The view risen by so much: the floor, its light and the eye over it.
func _risen(v: float) -> void:
	pan = v
	cam.hz = 500.0 + pan
	light.rect = seen()
	floor_t.position = light.rect.position
	floor_t.size = light.rect.size
	if rx_t != null:
		rx_t.put(THING + Vector2(0, pan), rx_k * (1.0 + (NEARER - 1.0) * pan / LIFT))

## Where the floor's picture lies now: as the view rises it also goes nearer to the ruler's thing.
func seen() -> Rect2:
	var k := 1.0 + (NEARER - 1.0) * pan / LIFT
	return Rect2(THING + (rect.position - THING) * k + Vector2(0, pan), rect.size * k)

## Nothing is left to choose: the view rises until the ruler's thing lies in the middle. What lies on the ground goes with it.
func _rise() -> void:
	if not ruler or pan > 0.0:
		return
	var to := _purse_at(true)
	if TableView.still_eye():
		_risen(LIFT)
		purse.glide(to, purse.k * NEARER, purse.pic.modulate, 0.01)
		gold_l.position.y += LIFT
		gold_g.position.y += LIFT
		return
	var a := gold_l.position.y
	var g := gold_g.position.y
	purse.glide(to, purse.k * NEARER, purse.pic.modulate, 0.5, 0.0)
	create_tween().tween_method(func(t: float): _risen(LIFT * t); gold_l.position.y = a + LIFT * t; gold_g.position.y = g + LIFT * t, 0.0, 1.0, 0.5).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)

## The purse lies at the left edge; with a ruler's thing above the cards a little higher, so that it is still seen when the view has risen.
func _purse_at(risen: bool) -> Vector2:
	if not ruler:
		return PURSE
	return Vector2(118, PURSE.y - 120.0 + LIFT) if risen else PURSE - Vector2(0, 120)

## How the floor lights a thing that lies at this place of the stage.
func lit(p: Vector2) -> Color:
	if li == null:
		return Color(0.8, 0.8, 0.8)
	var lies: Rect2 = light.rect
	var q := (p - lies.position) / lies.size * Vector2(li.get_size())
	var c := li.get_pixelv(Vector2i(q).clamp(Vector2i.ZERO, li.get_size() - Vector2i.ONE))
	return Color(0.24 + 0.66 * c.r, 0.24 + 0.66 * c.g, 0.24 + 0.66 * c.b)

func _thing(id: String, at: Vector2, k := 1.0, turn := 0.0) -> SpoilsThing:
	var t := SpoilsThing.new()
	things.add_child(t)
	t.lay(id, at, k, turn, lit(at), marks)
	return t

## The ruler's thing: whole between the picture's upper edge and the cards, and the best lit thing there.
func _lay_rx() -> void:
	var e := SpoilsThing.extent(rx)
	rx_k = minf(minf(520.0 / e.x, 296.0 / e.y), 1.15)
	rx_t = _thing(rx, THING, rx_k)
	rx_t.pic.modulate = lit(THING).lerp(Color.WHITE, 0.45)
	_risen(pan)

func _furnish() -> void:
	var n: Dictionary = Run.node(Run.r.at)
	_gloom(Vector2(140, 44), Vector2(760, 190), 0.74, true)      # the words lie on snow as well as on slate
	_say(Run.world_name() + ("" if String(n.get("room_name", "")) == "" else "  ·  " + String(n.room_name)), Vector2(24, 14), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_LEFT, null, 900.0)
	var line := "The ruler is slain." if String(n.get("tier", "")) == "boss" else ("The guardian falls." if String(n.get("tier", "")) == "guardian" else "The room is won.")
	if int(sum.get("xp", 0)) > 0:
		line += "   +%d experience" % int(sum.xp)
	if road:
		line = "What the road has given."
	_say(line, Vector2(24, 46), 20, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_LEFT, null, 900.0)
	if rx != "":
		_lay_rx()
	_company()
	var up := Vector2(0, pan - (120.0 if ruler else 0.0))
	purse = _thing("purse_open", _purse_at(pan > 0.0), NEARER if pan > 0.0 else 1.0, 32.0)
	if pan > 0.0:
		up.y -= 116.0                          # the figure stands close under the purse it counts
	gold_g = _gloom(Vector2(PILE.x, 789) + up, Vector2(300, 110), 0.88, true)
	gold_l = _down(_say("", Vector2(PILE.x, 772) + up, 30, UiStyle.font_sc, GILT))
	if paid:
		UiFeel.seen("gold", int(Run.r.gold))
		UiFeel.count(gold_l, "gold", int(Run.r.gold), "%d gold")
	else:
		_spill(int(sum.get("gold", 0)))
	if road:                                   # no gold has changed hands here
		for q in [purse, gold_g, gold_l]:
			q.visible = false
		if purse.shade != null:
			purse.shade.visible = false
	# the cards of those who choose, face down, each hero's own
	var left := []
	for p in Run.r.pending:
		if ["card", "legendary"].has(String(p.kind)) and not Run.r.heroes[p.hero].dead:
			left.append(int(p.hero))
	for i in left.size():
		_pack(left[i], i)
	var ls := _loot()
	for i in ls.size():
		_lay_loot(ls[i], i, ls.size())

func _spot(s: Vector2) -> Vector3:
	return cam.at(s, ground)

func _pack_at(i: int) -> Array:
	return [[Vector2(1430, 282), -0.09], [Vector2(1462, 492), 0.10], [Vector2(1430, 702), -0.06], [Vector2(1300, 196), 0.08]][mini(i, 3)]

func _pack(hero: int, i: int) -> void:
	var at: Array = _pack_at(i)
	var h: Dictionary = _people()[hero]
	var who: Texture2D = load("res://assets/art/ui/portraits/%s_oval.png" % h.key)
	var a := []
	for k in 3:
		var c := CardLie.new()
		lying.add_child(c)
		c.lay(_main(), "", {"cam": cam, "at": _spot(at[0] + Vector2(k * 1.5, 0)) + Vector3(0, k * 0.0055, 0), "yaw": at[1] + [-0.05, 0.06, 0.0][k], "w": PACK_W, "light": light, "seed": hero * 7 + k, "wear": 0.5}.merged({"whose": who} if k == 2 else {}))
		a.append(c)
	packs[hero] = a

# ---------------------------------------------------------------- coins
## One coin for each gold up to thirty, the rest in stacks of ten.
func _spill(n: int) -> void:
	var up := Vector2(0, pan - (120.0 if ruler else 0.0))
	var r := RandomNumberGenerator.new()
	r.seed = hash(room) + n
	var stacks := maxi(0, int(ceil((n - 30) / 10.0)))
	var single := n - stacks * 10
	for i in stacks:
		var p := PILE + up + Vector2(-78 + 52 * (i % 4) + r.randf_range(-5, 5), -36 + 40 * int(i / 4.0) + r.randf_range(-4, 4))
		coins.append(_thing("coins_gold", p, 1.0, r.randf_range(-8, 8)))
	for i in single:
		var t := float(i) / maxf(1.0, single - 1)
		var p := PILE + up + Vector2(r.randfn(10.0 * t, 34), -22 + 74 * t + r.randfn(0, 15)) + Vector2(0, 44 if stacks > 0 else 0)
		p.x = minf(p.x, 300.0)
		coins.append(_thing("coin_gold_%d" % r.randi_range(1, 4), p, 1.0, r.randf_range(-25, 25)))
	gold_l.text = "+%d gold" % n
	if DisplayServer.get_name() == "headless" or n <= 0:
		paid = true
		return
	var tw := create_tween()
	tw.tween_interval(0.75)
	tw.tween_callback(_gather)

## They go into the purse, a handful at a time, and the figure rolls from what the company had to what it has.
func _gather() -> void:
	if paid:
		return
	paid = true
	var mouth: Vector2 = purse._at + Vector2(74, 62)
	var had := int(Run.r.gold) - int(sum.get("gold", 0))
	UiFeel.seen("gold", had)
	gold_l.text = "%d gold" % had
	# as many handfuls as the sum has pieces (UiFeel.pieces): each leaves the floor as its coin is seen to fly and is heard to land
	var lying := coins
	var lots := maxi(1, UiFeel.money_sound(int(sum.gold)).size())
	var froms := []
	for k in lots:
		froms.append(lying[k % lying.size()].position if not lying.is_empty() else mouth + Vector2(80, 90))
	UiFeel.send(mouth + Vector2(80, 90), mouth, int(sum.gold), {"froms": froms, "spread": Vector2(12, 7), "size": 40, "count": [gold_l, "gold", int(Run.r.gold), "%d gold"],
		"each": func(k):
			for i in range(k, lying.size(), lots):
				if is_instance_valid(lying[i]):
					lying[i].vanish(0.08)})
	coins = []

# ---------------------------------------------------------------- loot
func _loot() -> Array:
	return Run.r.pending.filter(func(p): return LOOT.has(String(p.kind)))

func _key(p: Dictionary) -> String:
	return "%s:%s" % [p.kind, p.id]

## Where a piece lies: under the cards while there are cards, in the middle once there is nothing else to look at.
func _loot_at(i: int, n: int) -> Array:
	var mid := not _choosing()
	var step := minf(300.0 if mid else 236.0, (980.0 if mid else 860.0) / maxf(1, n))
	return [Vector2(806.0 + (i - (n - 1) / 2.0) * step, (668.0 if ruler else 540.0) if mid else (800.0 if ruler else 771.0)), mid]

## How large it lies there: as large as its place allows, whatever its shape.
func _loot_k(id: String, mid: bool, n: int) -> float:
	var e := SpoilsThing.extent(id)
	var room_w := (230.0 if mid else 190.0) if n < 5 else 150.0
	return minf(minf(room_w / e.x, ((150.0 if ruler else 210.0) if mid else 94.0) / e.y), 1.5 if mid else 1.0)

func _choosing() -> bool:
	return Run.r.pending.any(func(p): return not LOOT.has(String(p.kind)) and p.kind != "waypoint")

## Where its foot goes: a tall thing stands lower, so its top stays clear of the words under the cards (2026-12-24).
func _loot_foot(id: String, a: Array, n: int) -> Vector2:
	if a[1]:
		return a[0]
	var k := _loot_k(id, false, n)
	var h := SpoilsThing.extent(id).y * k
	var mid := SpoilsThing.mid(id) * k
	return a[0] + Vector2(0, clampf(minf(h * 0.5 - mid - 46.0, 44.0 - h * 0.5 - mid), 0.0, 60.0))

func _lay_loot(p: Dictionary, i: int, n: int) -> void:
	var a: Array = _loot_at(i, n)
	loot[_key(p)] = _thing(String(p.id), _loot_foot(String(p.id), a, n), _loot_k(String(p.id), a[1], n), [6.0, -5.0, 4.0, -7.0][i % 4])

func _facts(p: Dictionary) -> Array:
	match String(p.kind):
		"gear":
			var g: Dictionary = Run.C.gear[p.id]
			return [g.name, String(g.text).trim_suffix(".") + ("" if int(g.sockets) == 0 else "  ·  %d socket%s" % [g.sockets, "" if int(g.sockets) == 1 else "s"]), "%s, %s%s" % [String(g.slot).capitalize(), {"C": "common", "U": "uncommon", "R": "rare"}[g.rarity], "" if g.cls == null else ". Only the %s can use it" % Data.HEROES[g.cls].name]]
		"rune":
			return [Run.C.runes[p.id].name, String(Run.C.runes[p.id].text).trim_suffix("."), "A rune: set it at the Forge in the Camp"]
	return [Run.C.relics[p.id].name, String(Run.C.relics[p.id].text).trim_suffix("."), "A relic: it works for the whole company"]

func _fits(p: Dictionary) -> Array:
	var g: Dictionary = Run.C.gear[p.id]
	return Run.living().filter(func(h): return g.cls == null or g.cls == h.key)

# ---------------------------------------------------------------- the company
## The heroes at the picture's foot, on the bare floor: a portrait and two ampoules, blood and stress.
func _company() -> void:
	for c in foot.get_children():
		c.free()
	var hs := _people()
	for i in hs.size():
		var h: Dictionary = hs[i]
		var x := 14.0 + 268.0 * i
		var o := TextureRect.new()
		o.texture = load("res://assets/art/ui/portraits/%s.png" % h.key)
		o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		o.size = Vector2(110, 132)
		o.position = Vector2(x, 874)
		o.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var fm := ShaderMaterial.new()
		fm.shader = load("res://shaders/foot_fade.gdshader")
		fm.set_shader_parameter("side", 0.84)          # a door or a sword that runs out of the portrait goes into the dark, it is not cut
		o.material = fm
		o.set_meta("no_flair", true)
		o.modulate = Color(0.30, 0.28, 0.28) if h.dead else Color(0.66, 0.64, 0.64)
		foot.add_child(o)
		busts[i] = Vector2(x + 55, 930)
		o.name = "bust%d" % i
		var nm := _say(said(String(h.name), 20, 152.0), Vector2(x + 112, 892), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_LEFT, foot, 158.0)
		nm.clip_text = true
		nm.name = "name%d" % i
		if h.dead:
			_say("Fallen", Vector2(x + 112, 918), 24, UiStyle.font_bl, RED, HORIZONTAL_ALIGNMENT_LEFT, foot, 158.0)
			continue
		for b in [["hp", 921.0, float(h.hp) / h.max, "%d/%d" % [h.hp, h.max]], ["stress", 948.0, float(h.stress) / 200.0, str(int(h.stress)) if int(h.stress) > 0 else "none"]]:
			var g := Panel.new()               # old glass, pale behind the liquid, as under the fighters
			var sb := StyleBoxFlat.new()
			sb.bg_color = Color(0.74, 0.68, 0.55, 0.42)
			sb.set_corner_radius_all(9)
			g.add_theme_stylebox_override("panel", sb)
			g.position = Vector2(x + 114, b[1] + 5)
			g.size = Vector2(66, 14)
			g.mouse_filter = Control.MOUSE_FILTER_IGNORE
			g.set_meta("no_flair", true)
			foot.add_child(g)
			foot.add_child(InkBar.make(b[0], Vector2(x + 110, b[1]), Vector2(104, 24), b[2], true, b[0] == "hp" and h.hp <= 0))
			_say(b[3], Vector2(x + 219, b[1]), 17, UiStyle.font_sc, CREAM if b[0] == "hp" else Color("cdb4e4"), HORIZONTAL_ALIGNMENT_LEFT, foot, 62.0)
		var note := []
		for t in sum.get("levels", []) + sum.get("injuries", []):
			if String(t).begins_with(String(h.name)):
				note.append(String(t).get_slice(": ", 1) if ": " in String(t) else "level %d" % int(h.level))
		if not note.is_empty():
			var hurt := (sum.get("injuries", []) as Array).any(func(t): return String(t).begins_with(String(h.name)))
			_say(", ".join(note), Vector2(x + 112, 973), 16, UiStyle.font_it, RED if hurt else GILT, HORIZONTAL_ALIGNMENT_LEFT, foot, 170.0)

func _turn_of(hero: int) -> void:
	var hs := _people()
	for i in hs.size():
		var o: Control = foot.get_node_or_null("bust%d" % i)
		if o != null and not hs[i].dead:
			o.create_tween().tween_property(o, "modulate", Color.WHITE if i == hero else Color(0.66, 0.64, 0.64), 0.2)
		var l: Label = foot.get_node_or_null("name%d" % i)
		if l != null:
			l.add_theme_color_override("font_color", GILT if i == hero else CREAM)

# ================================================================== the steps
## Shows what is owed next, if it can be chosen on the floor. False: RunUI draws it itself (a page over the floor, the camp, the chart).
func step() -> bool:
	if going:
		return true
	_late()
	var q: Array = Run.r.pending
	while not q.is_empty() and q[0].has("hero") and Run.r.heroes[q[0].hero].dead:
		q.pop_front()
	if q.is_empty():
		leave()
		ui.show_map()
		return true
	if q[0].kind == "waypoint":
		leave()
		return false
	var p: Dictionary = q[0]
	_clear_cards()
	if PAGES.has(String(p.kind)):
		_quiet_floor(true)
		return false
	_quiet_floor(false)
	if floor_t.modulate != Color.WHITE and String(p.kind) != "talent":
		_still_floor(false)
	building = true
	ui.next_who = ui._owner(Run.r.heroes[p.hero]) if p.has("hero") else 1
	ui._screen("", "", "res://assets/art/paper.png", true)
	ui.screen.theme = UiStyle.note_theme()
	match String(p.kind):
		"card", "legendary":
			_offer(p)
		"talent":
			_talents(p)
		_:
			_turn_of(-1)
			_rise()
	_loot_words()
	_foot_buttons(p)
	building = false
	return true

## A thing owed since the floor was laid out: it is told what it is and laid down with the rest.
func _late() -> void:
	if _loot().any(func(p): return not p.has("id")):
		_order()
	var ls := _loot()
	for i in ls.size():
		if not loot.has(_key(ls[i])):
			_lay_loot(ls[i], i, ls.size())

## While something is chosen from it the floor steps back: darker, a little greyer, so that the things on it are what one sees.
func _still_floor(on: bool) -> void:
	floor_t.create_tween().tween_property(floor_t, "modulate", Color(0.66, 0.66, 0.68) if on else Color.WHITE, 0.25)

func _quiet_floor(on: bool) -> void:
	for n in [things, marks, lying, words, foot]:
		n.visible = not on

func _next() -> void:
	Run.r.pending.pop_front()
	Run.save()
	ui.show_map()

func _x(i: int, n: int) -> float:
	return 806.0 + (i - (n - 1) / 2.0) * (331.0 if n <= 3 else 296.0)

## Three cards for one hero (the Purge deals four). Their pack comes to the middle and is turned over.
func _offer(p: Dictionary) -> void:
	var h: Dictionary = Run.r.heroes[p.hero]
	var kind := String(p.kind)
	Tutor.offer.call_deferred("rewards")
	var picks: Array = p.get("picks", [])
	if picks.is_empty():
		picks = Run.legendary_choices(h) if kind == "legendary" else Run.card_choices(h)
		p.picks = picks             # the same after a reload or coming back from a page
		Run.save()
	_turn_of(int(p.hero))
	var n := picks.size()
	var k := 1.0 if n <= 3 else 0.88
	var from := Vector2(1426, 296)
	if packs.has(int(p.hero)):
		from = cam.see(packs[int(p.hero)][0]._p.at)
		for c in packs[int(p.hero)]:
			c.queue_free()
		packs.erase(int(p.hero))
	_move_up()
	var bs := Run.basics(h)
	var bust: Vector2 = busts.get(int(p.hero), Vector2(70, 930))
	if road and WrittenOn.known("heading"):
		WrittenOn.heading(ui.screen, "A card for %s" % said(String(h.name), 32, 300.0), "Press the one that joins the deck. %s" % ("It may take the place of a Basic." if not bs.is_empty() else "You may also take nothing."), Vector2(_x(1, 3), 150), 0.72)
	for i in n:
		var cid: String = picks[i]
		var at := Vector2(_x(i, n), CARD_Y + [2.0, 12.0, -2.0, 8.0][i % 4])
		var yaw: float = [0.045, -0.02, -0.05, 0.03][i % 4]
		var c := CardLie.new()
		lying.add_child(c)
		var still := TableView.still_eye()
		c.lay(ui.main, cid, {"cam": cam, "at": _spot(at if still else from) + Vector3(0, 0.002, 0), "yaw": yaw, "w": CARD_W * k if still else PACK_W, "light": light, "seed": hash(cid) + i, "late": 0 if still else 2 + i * 2})
		if not still:
			c.go(_spot(at) + Vector3(0, 0.002, 0), yaw, CARD_W * k, 0.42, true, 0.07 * i)
		cards.append(c)
		var rar := String(Data.CARDS[cid].get("rarity", "C"))
		var how := String({"C": "common", "U": "uncommon", "R": "rare", "L": "legendary", "X": "path card", "N": "neutral", "W": "of this world"}.get(rar, ""))
		# on the stone itself, as after a fight: on a scrap of paper it read as a button, and the buttons below as labels
		_gloom(at + Vector2(0, -216 * k + 4), Vector2(300, 96))
		_say(how, at + Vector2(0, -216 * k - 10), 20, UiStyle.font_sc, GILT if rar in ["R", "L"] else CREAM, HORIZONTAL_ALIGNMENT_CENTER, ui.screen)
		# the real card stands ready where this one comes up to: it takes the pointer, and is seen once it is there
		var sc := 1.75 * k
		var r := Rect2(at + Vector2(-UiCard.W * sc * 0.5, -UiCard.H * sc * 0.5 - 4), Vector2(UiCard.W, UiCard.H) * sc)
		r.position.y = minf(r.position.y, 698.0 - r.size.y)
		var cv := ui._card(cid, r.position + Vector2(0, 18), sc, func():
			UiFeel.taken({"card": cid}, bust)
			Telemetry.offer(h, kind, picks, cid)
			h.deck.append(cid)
			_next())
		_ready_card(cv, c, Rect2(r.position, r.size))
		if not bs.is_empty():
			_gloom(Vector2(at.x, 711), Vector2(320, 92))
			var b := ui._btn("Replace a Basic", Vector2(at.x - 80, 698), Vector2(160, 26), func(): ui._swap_for_basic(p, h, kind, picks, cid, _next), null,
				"Take %s and replace %s with it. The deck stays at %d cards." % [Data.CARDS[cid].name, ("a " + Data.CARDS[bs[0]].name) if bs.size() == 1 else "one Basic card", h.deck.size()])
			_word_button(b, 20, true)
			WrittenOn.order(b)

## The card that lies there and the one that is read are two: this ties them together.
func _ready_card(cv: UiCard, c: CardLie, up: Rect2) -> void:
	cv.modulate.a = 0.0
	cv.set_meta("keys_reach", true)
	cv.set_meta("no_flair", true)
	var show := func(yes: bool):
		if not is_instance_valid(c) or not is_instance_valid(cv):
			return
		c.z_index = 6 if yes else 0
		_dim(c if yes else null)
		var tw := c.raise(up if yes else Rect2(), 0.13 if yes else 0.16)
		if yes:
			tw.tween_callback(func(): if is_instance_valid(cv) and cv._hover: cv.modulate.a = 1.0)
		else:
			cv.modulate.a = 0.0
	# bound, not wrapped in another lambda: the card outlives this floor by a moment when it is taken, and a bound call goes with the floor
	cv.mouse_entered.connect(show.bind(true))
	cv.mouse_exited.connect(show.bind(false))

## The others step back while one is read.
func _dim(but: Node) -> void:
	for c in cards:
		if is_instance_valid(c):
			c.create_tween().tween_property(c, "modulate", Color(0.62, 0.60, 0.60) if but != null and c != but else Color.WHITE, 0.12)
	var k := Color(0.72, 0.70, 0.70) if but != null else Color.WHITE
	things.create_tween().tween_property(things, "modulate", k, 0.12)

func _clear_cards() -> void:
	for c in cards:
		if is_instance_valid(c):
			var tw: Tween = c.create_tween()
			tw.tween_property(c, "modulate:a", 0.0, 0.16)
			tw.tween_callback(c.queue_free)
	cards = []
	things.modulate = Color.WHITE

## The packs still waiting take the first places.
func _move_up() -> void:
	var i := 0
	for p in Run.r.pending:
		if packs.has(int(p.get("hero", -1))) and ["card", "legendary"].has(String(p.kind)):
			var at: Array = _pack_at(i)
			var a: Array = packs[int(p.hero)]
			for k in a.size():
				a[k].go(_spot(at[0] + Vector2(k * 1.5, 0)) + Vector3(0, k * 0.0055, 0), at[1] + [-0.05, 0.06, 0.0][k], PACK_W, 0.3)
			var nm := String(Run.r.heroes[p.hero].name).get_slice(" ", 0)
			_gloom(at[0] + Vector2(0, 102), Vector2(260, 84))
			_say(("%s is next" if i == 0 else "then %s") % nm, at[0] + Vector2(0, 90), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, ui.screen)
			i += 1

## A level: three talents, one of them for good. Written on cards of their own and laid where the cards lay.
func _talents(p: Dictionary) -> void:
	var h: Dictionary = Run.r.heroes[p.hero]
	Tutor.offer.call_deferred("talents", {"hero": String(h.name)})
	var picks: Array = p.get("picks", [])
	if picks.is_empty():
		var keys: Array = Run.C.talents.keys().filter(func(k): return not Run.C.talents[k].has("retired"))
		while picks.size() < 3:
			var k: String = Run.pick(keys)
			if not picks.has(k):
				picks.append(k)
		p.picks = picks
		Run.save()
	_turn_of(int(p.hero))
	if picks.all(func(k): return TALENT.has(k) and WrittenOn.known(TALENT[k][0])) and WrittenOn.known("note"):
		_talent_things(p, h, picks)
		return
	_gloom(Vector2(806, 364 if ruler else 256), Vector2(820, 110))
	_say("%s reaches level %d:  +4 max HP, and one of these" % [h.name, int(p.level)], Vector2(806, 346 if ruler else 238), 26, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, ui.screen, 1000.0)
	for i in 3:
		var k: String = picks[i]
		var t: Dictionary = Run.C.talents[k]
		var tw := CARD_W * (0.75 if ruler else 1.0)
		var at := Vector2(806.0 + (i - 1) * (260.0 if ruler else 331.0), (566.0 if ruler else CARD_Y) + [4.0, 12.0, 0.0][i])
		var c := CardLie.new()
		lying.add_child(c)
		c.lay(ui.main, "", {"cam": cam, "at": _spot(at) + Vector3(0, 0.002, 0), "yaw": [0.04, -0.02, -0.05][i], "w": tw, "light": light, "seed": hash(k), "face": _talent_face(k, t)})
		cards.append(c)
		if not TableView.still_eye():
			c.go(_spot(at) + Vector3(0, 0.002, 0), [0.04, -0.02, -0.05][i], tw, 0.4, true, 0.07 * i)
		var up := 1.45 if ruler else 1.75
		var r := Rect2(at - Vector2(UiCard.W, UiCard.H) * up * 0.5, Vector2(UiCard.W, UiCard.H) * up)
		var b := ui._btn(String(t.name), r.position, r.size, func():
			UiFeel.seal(74.0, Vector2(-1, -1), 0.06)
			Sfx.play("levelup")
			h.talents.append(k)
			if t.has("remove"):
				Run.r.pending.insert(1, {"kind": "remove", "hero": p.hero})
			_next(), null, "")
		_clear_button(b)
		b.mouse_entered.connect(func(): if is_instance_valid(c): c.z_index = 6; _dim(c); c.raise(r, 0.13))
		b.mouse_exited.connect(func(): if is_instance_valid(c): c.z_index = 0; _dim(null); c.raise(Rect2(), 0.16))

## What each talent is, as a thing that lies there: [the thing, its size, how far it lies from its middle].
const TALENT := {"tough": ["rope", 1.04], "grit": ["shield", 1.0], "iron_hide": ["cuirass", 0.98], "steady": ["still_light", 0.98], "sharp": ["mark", 0.92], "studied": ["book", 1.0], "quick": ["quick", 0.96]}

## A level's three talents as things on the floor, each with a slip of paper before it (Cole, 2026-12-30). Pressed, it is taken.
func _talent_things(p: Dictionary, h: Dictionary, picks: Array) -> void:
	var small := 0.72 if ruler else 1.0
	var top := 350.0 if ruler else 156.0
	_still_floor(true)
	var under := _purse_at(pan > 0.0).y + 108.0       # the figure close under the purse it counts
	gold_g.position.y += under - gold_l.position.y
	gold_l.position.y = under
	WrittenOn.heading(ui.screen, "%s reaches level %d" % [h.name, int(p.level)], "+4 max HP, and one of these", Vector2(836 if ruler else 856, top), 0.60 if ruler else 0.74)
	var sheet := WrittenOn.shared(ui.screen)
	var words: Control = sheet[0]
	var nets: Array = sheet[1]
	var note: Dictionary = WrittenOn.things().note
	var near := TableSet.Cam.new()
	near.read(CampScene.table().near)            # the eye those things were drawn for: it looks down as this floor's does
	for i in 3:
		var k: String = picks[i]
		var t: Dictionary = Run.C.talents[k]
		var w: Array = TALENT[k]
		var x := (836.0 if ruler else 856.0) + (i - 1) * (322.0 if ruler else 398.0)
		var at := Vector2(x, 496.0 if ruler else 404.0)
		var c := lit(at).lerp(Color.WHITE, 0.08)                  # in the floor's own light
		var glow := Sprite2D.new()
		glow.texture = load("res://assets/art/ui/shop/light.png")
		glow.material = SettingOut._add()
		glow.position = at
		glow.scale = Vector2(560, 420) * small / glow.texture.get_size()
		glow.modulate = Color(1.0, 0.70, 0.34, 0.0)
		ui.screen.add_child(glow)
		_gloom(at + Vector2(10, 40), Vector2(400, 260) * small, 0.7)
		if w[0] == "still_light":                                    # it burns: the floor round it is lit
			var fl := glow.duplicate() as Sprite2D
			fl.position = at + Vector2(0, 30)
			fl.scale *= 1.25
			fl.modulate.a = 0.30
			ui.screen.add_child(fl)
		var g := WrittenOn.thing(w[0], c)
		var td: Dictionary = WrittenOn.things()[w[0]]                # as large as its place allows, its middle over the slip
		var tk := minf(372.0 / float(td.w[0]), (268.0 if ruler else 300.0) / float(td.w[1])) * float(w[1]) * small
		g.scale = Vector2(tk, tk)
		g.position = at - (Vector2(td.o[0], td.o[1]) + Vector2(td.w[0], td.w[1]) * 0.5) * tk
		ui.screen.add_child(g)
		var na := Vector2(x + 2, (664.0 if ruler else 626.0))
		var nk := 0.98 if ruler else 1.18
		_gloom(na + Vector2(8, 12), Vector2(470, 210) * nk * 0.9, 0.62)
		var sl := "slip_%d" % i if WrittenOn.known("slip_%d" % i) else "note"
		note = WrittenOn.things()[sl]
		var s := WrittenOn.thing(sl, c * Color(0.98, 1.0, 1.04))
		s.position = na
		s.scale = Vector2.ONE * nk
		ui.screen.add_child(s)
		WrittenOn.lay(words, nets, WrittenOn.net(note.face, near, na - Vector2(note.at[0], note.at[1]), Vector2(note.at[0], note.at[1]), nk), [[String(t.name), 31 if ruler else 38, Color("84190f")], [String(t.text).trim_suffix("."), 26 if ruler else 32, Color("2e1c14"), true]], 1.0)
		var r := WrittenOn.box(w[0], g.position, tk).merge(WrittenOn.box(sl, na, nk)).grow(6.0)
		var b := ui._btn(String(t.name), r.position, r.size, func():
			UiFeel.seal(74.0, Vector2(-1, -1), 0.06)
			Sfx.play("levelup")
			h.talents.append(k)
			if t.has("remove"):
				Run.r.pending.insert(1, {"kind": "remove", "hero": p.hero})
			_next(), null, "%s\n%s\nIt lasts for good." % [t.name, t.text])
		_clear_button(b)
		var pic: Sprite2D = g.get_node("pic")
		var sh: Sprite2D = g.get_node("shade")
		var rest := pic.position
		b.mouse_entered.connect(func():
			var tw := g.create_tween().set_parallel()
			tw.tween_property(pic, "position", rest + Vector2(-2, -12), 0.12)
			tw.tween_property(pic, "modulate", Color(1.06, 1.02, 0.96), 0.12)
			tw.tween_property(glow, "modulate:a", 0.34, 0.12)
			(sh.material as ShaderMaterial).set_shader_parameter("lift", 1.0))
		b.mouse_exited.connect(func():
			var tw := g.create_tween().set_parallel()
			tw.tween_property(pic, "position", rest, 0.16)
			tw.tween_property(pic, "modulate", c, 0.16)
			tw.tween_property(glow, "modulate:a", 0.0, 0.2)
			(sh.material as ShaderMaterial).set_shader_parameter("lift", 0.0))

## A name as long as there is room for it: the whole of it, or the first.
static func said(n: String, fs: int, wide: float) -> String:
	return n if UiStyle.font_sc.get_string_size(n, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x <= wide else n.get_slice(" ", 0)

func _talent_face(k: String, t: Dictionary) -> Control:
	var f := Panel.new()
	f.size = Vector2(UiCard.W, UiCard.H)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color("d9c9a2")
	sb.border_color = Color("5a2a1c")
	sb.set_border_width_all(3)
	sb.set_corner_radius_all(3)
	f.add_theme_stylebox_override("panel", sb)
	f.set_meta("no_flair", true)
	var g := TextureRect.new()
	g.texture = load("res://assets/art/ui/box/leaf_s.png")
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.position = Vector2(7, 7)
	g.size = Vector2(UiCard.W - 14, UiCard.H - 14)
	f.add_child(g)
	f.add_child(UiStyle.icon_rect(k, Vector2(45, 26), 96))
	for w in [[String(t.name), 134.0, 19, UiStyle.font_sc, UiStyle.RED_D, 44.0], [String(t.text), 182.0, 15, UiStyle.font_rm, UiStyle.INK, 56.0]]:
		var l := UiStyle.label(w[0], w[2], w[3], w[4])
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.position = Vector2(14, w[1])
		l.size = Vector2(UiCard.W - 28, w[5])
		l.set_meta("no_flair", true)
		f.add_child(l)
	return f

# ---------------------------------------------------------------- the loot's words and buttons
func _loot_words() -> void:
	var ls := _loot()
	var was: int = ui.who
	ui.who = 1
	for i in ls.size():
		var p: Dictionary = ls[i]
		var a: Array = _loot_at(i, ls.size())
		var t: SpoilsThing = loot.get(_key(p))
		var at := _loot_foot(String(p.id), a, ls.size())
		if t != null and t.position.distance_to(at) > 2.0:
			t.glide(at, _loot_k(String(p.id), a[1], ls.size()), lit(at))
		var f := _facts(p)
		var big: bool = a[1]
		var y: float = a[0].y + ((86.0 if ruler else 118.0) if big else 48.0)
		_gloom(Vector2(a[0].x, y + (44 if big else 30)), Vector2(430, 200) if big else Vector2(350, 150), 0.96)
		var nm := _down(_say(f[0], Vector2(a[0].x, y), 26 if big else 20, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, ui.screen, 300.0))
		var w := 284.0 if big else minf(226.0, 860.0 / maxf(1, ls.size()) - 12.0)
		var said := String(f[1])
		if ruler and not big and UiStyle.font_it.get_string_size(said, HORIZONTAL_ALIGNMENT_CENTER, -1, 17).x > w:
			said = ""           # there is one line's room above the company: whole or not at all, never cut off (it is on the tip, and whole at the end)
		var ln := _lines(said, Vector2(a[0].x, y + (32 if big else 22)), 19 if big else 17, w, 6 if big else (1 if ruler else 2))
		var me := i
		var give: Array = []
		if p.kind == "gear":
			# whose it is to be: names under it, once it is picked up
			var who := _fits(p)
			var x: float = a[0].x - 46.0 * (who.size() - 1)
			for h in who:
				var hh: Dictionary = h
				var idx: int = Run.r.heroes.find(hh)
				var b := ui._btn("Give to " + String(h.name).get_slice(" ", 0), Vector2(x - 45, y + (30 if big else 22)), Vector2(90, 26), func():
					UiFeel.taken({"icon": p.id, "at": a[0], "px": 150.0}, busts.get(idx, Vector2(-1, -1)))
					Run.r.stash.append(p.it)
					ui._toast(Run.equip(hh, p.it))
					_drop_loot(p)
					Run.save()
					ui.show_map())
				b.text = String(h.name).get_slice(" ", 0)
				_word_button(b, 18, true)
				b.visible = false
				give.append(b)
				x += 92.0
		elif p.kind == "relic":
			var b := ui._btn("Leave it here", Vector2(a[0].x - 60, y + (30 if big else 22)), Vector2(120, 26), func():
				_drop_loot(p)
				Run.save()
				ui.show_map(), null, "The company walks on without it.")
			_word_button(b, 18, true)
			b.visible = false
			give.append(b)
		var hit := Button.new()
		hit.focus_mode = Control.FOCUS_NONE
		_clear_button(hit)
		var d := 190.0 if big else 128.0
		hit.position = a[0] - Vector2(d * 0.62, d * 0.62)
		hit.size = Vector2(d * 1.24, d * 1.0)
		if not big:     # from under the buttons of the cards down over its own name: it took the presses meant for "Replace a Basic" (Cole, 2026-12-29)
			hit.position.y = UNDER_CARDS
			hit.size.y = y + 21.0 - UNDER_CARDS
		hit.tooltip_text = "%s\n%s.\n%s.%s" % [f[0], f[1], f[2], "\nPress it to choose who takes it; left alone it goes into the pack." if p.kind == "gear" else ("\nPress it to leave it behind." if p.kind == "relic" else "")]
		ui.screen.add_child(hit)
		hit.mouse_entered.connect(func(): if is_instance_valid(t): t.raise(true))
		hit.mouse_exited.connect(func(): if is_instance_valid(t) and held != me: t.raise(false))
		if not give.is_empty() and ui._may(1):
			hit.pressed.connect(func():
				held = -1 if held == me else me
				Sfx.play("ui.toggle")
				ln.visible = held != me
				for b in give:
					b.visible = held == me)
	held = -1
	ui.who = was

## What a thing does, wrapped to its place. Under the cards two lines are all there is room for: the rest is on its tip, and whole once the cards are gone.
func _lines(t: String, at: Vector2, fs: int, w: float, most: int) -> Label:
	# no single word left over in the last line: as narrow as the same number of lines allows
	var tall := UiStyle.font_it.get_multiline_string_size(t, HORIZONTAL_ALIGNMENT_CENTER, w, fs).y
	while w > 120.0 and UiStyle.font_it.get_multiline_string_size(t, HORIZONTAL_ALIGNMENT_CENTER, w - 10.0, fs).y <= tall:
		w -= 10.0
	w += 6.0
	var l := UiStyle.label(t, fs, UiStyle.font_it, CREAM)
	l.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.86))
	l.add_theme_constant_override("outline_size", 7)
	l.add_theme_constant_override("line_spacing", -3)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.max_lines_visible = most
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_WORD_ELLIPSIS
	l.set_meta("no_flair", true)
	l.position = at - Vector2(w * 0.5, 0)
	l.size = Vector2(w, most * (fs + 7))
	ui.screen.add_child(l)
	_down(l)
	l.size = Vector2(w, most * (fs + 7))
	return l

func _drop_loot(p: Dictionary) -> void:
	Run.r.pending.erase(p)
	var t: SpoilsThing = loot.get(_key(p))
	if t != null:
		t.vanish(0.14)
	loot.erase(_key(p))

func _foot_buttons(p: Dictionary) -> void:
	var was: int = ui.who
	if ["card", "legendary"].has(String(p.kind)):
		var h: Dictionary = Run.r.heroes[p.hero]
		var picks: Array = p.picks
		var nb := ui._btn("Take nothing", Vector2(1156, 850), Vector2(150, 34), func(): Telemetry.offer(h, String(p.kind), picks, ""); _next())
		_word_button(nb, 22, true)
		WrittenOn.order(nb)
		if p.kind == "card":
			var ok := Run.can_strike(h)
			var sb := ui._btn("Strike one instead", Vector2(1364, 850), Vector2(190, 34), func():
				Run.r.pending[0] = {"kind": "remove", "hero": p.hero, "instead": picks}
				Run.save()
				ui.show_map(), null,
				"Take no card; remove one card from %s's deck instead." % h.name if ok else "%s's deck is down to %d cards: nothing more can be struck." % [h.name, Run.MIN_DECK])
			_word_button(sb, 22, true)
			WrittenOn.order(sb)
			sb.disabled = sb.disabled or not ok
	elif p.kind == "talent":
		return                       # a level is chosen before the company goes on
	if road and Run.r.pending.size() == 1 and ["card", "legendary"].has(String(p.kind)):
		ui.who = was                 # an event's one card: to take nothing is to go on, and it is said once
		return
	ui.who = 1
	var go := ui._go("Press on", Vector2(1246, 926), Vector2(318, 56), _press_on)
	go.add_theme_font_size_override("font_size", 26)
	ui.who = was

## On: the loot goes into the pack. Cards nobody has chosen from are left lying, after one word about it.
func _press_on() -> void:
	var open: Array = Run.r.pending.filter(func(p): return ["card", "legendary"].has(String(p.kind)))
	if ui._lock():                  # another player's cards are theirs to leave
		for p in open:
			var o: int = ui._owner(Run.r.heroes[p.hero])
			if o != 1 and ui.main.coop.present(o):
				ui._toast("%s has not chosen yet." % ui.main.coop.slot_name(o))
				return
	if not open.is_empty() and not sure:
		var names: Array = open.map(func(p): return String(Run.r.heroes[p.hero].name).get_slice(" ", 0))
		ui._toast("%s %s not chosen. Press on again to leave the cards." % [" and ".join(names) if names.size() < 3 else ", ".join(names.slice(0, -1)) + " and " + names[-1], "has" if names.size() == 1 else "have"])
		sure = true
		return
	for p in open:
		Telemetry.offer(Run.r.heroes[p.hero], String(p.kind), p.get("picks", []), "")
		Run.r.pending.erase(p)
	if not paid:
		_gather()
	var any := false
	for p in _loot():
		match String(p.kind):
			"relic":
				if Run.r.relics.size() < Run.relic_cap():
					Run.r.relics.append(p.id)
			"gear":
				Run.r.stash.append(p.it)
			"rune":
				Run.r.runes.append(p.id)
		var t: SpoilsThing = loot.get(_key(p))
		UiFeel.taken({"icon": p.id, "at": t.position if t != null else Vector2(800, 700), "px": 150.0})
		_drop_loot(p)
		any = true
	Run.save()
	if any and not TableView.still_eye() and not ui._lock():
		ui.screen.create_tween().tween_property(ui.screen, "modulate:a", 0.0, 0.25)
		# a breath, so that what is packed is seen to be packed
		for b in ui.screen.find_children("*", "Button", true, false):
			b.disabled = true
		await get_tree().create_timer(0.45).timeout
		if not is_inside_tree():
			return
	ui.show_map()

# ---------------------------------------------------------------- buttons that are not boxes
func _clear_button(b: Button) -> void:
	b.flat = true
	for st in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
		b.add_theme_color_override(k, Color(0, 0, 0, 0))
	b.set_meta("no_flair", true)
	b.set_meta("ink", "link")
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND

## Words on the floor: cream, gilt under the pointer, with an outline that holds on any ground.
func _word_button(b: Button, fs: int, loud: bool) -> void:
	_clear_button(b)
	b.add_theme_font_override("font", UiStyle.font_it)
	b.add_theme_font_size_override("font_size", fs)
	b.add_theme_color_override("font_color", CREAM if loud else Color(SOFT, 0.8))
	b.add_theme_color_override("font_hover_color", GILT)
	b.add_theme_color_override("font_pressed_color", Color("c9973f"))
	b.add_theme_color_override("font_disabled_color", Color(SOFT, 0.4))
	b.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.86))
	b.add_theme_constant_override("outline_size", 7)
	b.add_theme_stylebox_override("hover", _under())

static func _under() -> StyleBox:
	var s := StyleBoxLine.new()
	s.color = Color("f0c672", 0.8)
	s.thickness = 2
	s.grow_begin = -10.0
	s.grow_end = -10.0
	var f := StyleBoxFlat.new()
	f.draw_center = false
	f.border_color = Color("f0c672", 0.75)
	f.border_width_bottom = 2
	f.expand_margin_left = -8
	f.expand_margin_right = -8
	return f
