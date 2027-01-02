class_name HomePage
extends RefCounted
## The end of a descent as a place (Cole, 2026-12-30). They came home: the church table they set out from, the ruler's thing on the cushion, the Ostia in stacks, and two unrolled pages turned to whoever stands there: what came home, and what it opens.
## They fell: the world's own floor, a candle for each of them that goes out as you look, their names before them, and what they carried or what stays down there lying between the pages.
## RunUI.show_end settles the descent and hands over what there is to say: {won, turned, title, sub, ostia, home, opens, fresh, why, lost, back, more}.
## Pictures: art/abbey_mock/ink3/menus_set.py home, homeheap, spoil; menus_things.py fall_*, lit_*, out_*, tent_*, below, held.

const INK := Color("2e1c14")
const REDINK := Color("84190f")
const CREAM := Color("f0dfb4")
const SOFT := Color("d3bd8c")
const SHAPE_THING := {"road": "rl_spurred_boot", "purge": "rl_drum_of_the_charge", "delve": "rl_canary_cage", "escort": "rl_pilgrim_badge"}
static var _seen := ""            # the fall whose candles have gone out already

static func on() -> bool:
	return WrittenOn.known("fall_0") and WrittenOn.known("held") and ResourceLoader.exists(SettingOut.DIR + "desk_homes.webp") and bool(UiStyle.settings.get("camp_view", true)) and not OS.get_cmdline_user_args().has("--old-end")

static func open(ui: RunUI, e: Dictionary) -> void:
	var fell: bool = not e.won and not e.turned
	if fell:
		_fallen(ui, e)
	else:
		_table(ui, e)

static func first(h: Dictionary) -> String:
	return String(h.name).get_slice(" ", 0)

## What is said on a page, shorter where several lines say the same of different people.
static func brief(lines: Array, tents := false) -> Array:
	var out := []
	var broken := []
	var veiled := 0
	for t in lines:
		var s := String(t)
		if s.ends_with(" comes home Shattered."):
			broken.append(s.trim_suffix(" comes home Shattered.").get_slice(" ", 0))
		elif s.begins_with("A veiled relic is brought"):
			veiled += 1
		else:
			out.append(s)
	if veiled > 0:
		out.push_front("A veiled relic is brought to Sister Ide." if veiled == 1 else "%d veiled relics are brought to Sister Ide." % veiled)
	if not broken.is_empty() and not tents:
		out.push_front("[color=#84190f]%s %s home Shattered.[/color]" % [_list(broken), "comes" if broken.size() == 1 else "come"])
	return out

## As it lies on the table: the news alone, where there is much of it. Held up, a page has all of it.
static func news(lines: Array) -> Array:
	var out := []
	var hoard := lines.filter(func(t): return String(t).begins_with("From the ruler's hoard")).size()
	var called := lines.filter(func(t): return String(t).begins_with("[b]A new calling comes to the abbey: ")).map(func(t): return String(t).get_slice(": ", 1).get_slice(".[/b]", 0))
	for t in lines:
		var s := String(t)
		if s.contains(" ostia earned below, raised "):       # the slip by the Ostia says how much; how it was counted is on the page held up
			continue
		s = s.replace(" is paid their debt: ", " is paid ")
		if s.begins_with("Two descents: "):                       # the same: which two they were is said there
			continue
		if s.begins_with("[b]A new calling comes to the abbey: "):
			if not called.is_empty():
				out.append("[b]%s at the gate: %s.[/b]" % ["A new calling" if called.size() == 1 else "New callings", _list(called)])
			called = []
			continue
		if s.begins_with("From the ruler's hoard") and hoard > 1:
			out.append("%d veiled relics from the rulers' hoards." % hoard)
			hoard = -1
			continue
		if hoard < 0 and s.begins_with("From the ruler's hoard"):
			continue
		if s.contains("[/b]") and s.get_slice("[/b]", 1).length() > 26:
			s = s.get_slice("[/b]", 0).trim_suffix(":") + ("." if s.get_slice("[/b]", 0).ends_with(":") else "") + "[/b]"
		elif s.contains("Prior lends three"):
			s = "The Prior lends three wardens for the next descent."
		elif s.begins_with("From the ruler's hoard"):
			s = "A veiled relic from the ruler's hoard."
		elif lines.size() > 4 and s.find(". ") > 24 and not s.contains("["):
			s = s.substr(0, s.find(". ") + 1)
		out.append(s)
	return out

## What is new stands in red: of "A door unseals: the Rotmire." only the Rotmire. A number stays with what it counts.
static func _marked(t: String) -> String:
	var s := t.replace("9c3d2b", "84190f")
	if s.contains("[b]"):
		var b := s.get_slice("[b]", 1).get_slice("[/b]", 0)
		var cut := b.find(": ")
		var m := "[color=#84190f]%s[/color]" % b
		if cut > 0:
			m = b.left(cut + 2) + "[color=#84190f]%s[/color]" % b.substr(cut + 2)
		elif b.ends_with(":") or b.ends_with("Ledger."):
			m = b
		s = s.replace("[b]" + b + "[/b]", m)
	return NUM.sub(s, "$1\u00a0$2", true).replace("Sister ", "Sister\u00a0")

static var NUM := RegEx.create_from_string("(\\d) (ostia|Ostia|gold|new|rooms|worlds|veiled|in all)")

static func _list(a: Array) -> String:
	return String(a[0]) if a.size() == 1 else ", ".join(a.slice(0, a.size() - 1)) + " and " + String(a[-1])

## A page's words in the clear sheet's rectangle `r`: its head in red, then each line, as large as the page allows. -> how small they had to be written
static func write(on_: Control, r: Rect2, head: String, lines: Array, most := 30, top_at := 0) -> int:
	var h := WrittenOn.pen(on_, head, int(most * 1.45), UiStyle.font_sc, REDINK)
	h.position = r.position + Vector2(4, -4)
	var top := most * 1.62
	var b := RichTextLabel.new()
	b.bbcode_enabled = true
	b.scroll_active = false
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.set_meta("no_flair", true)
	b.add_theme_font_override("normal_font", UiStyle.font_rm)
	b.add_theme_font_override("bold_font", UiStyle.font_rm)
	b.add_theme_font_override("italics_font", UiStyle.font_it)
	b.add_theme_color_override("default_color", INK)
	b.add_theme_stylebox_override("normal", StyleBoxEmpty.new())
	on_.add_child(b)
	b.position = r.position + Vector2(6, top)
	b.size = Vector2(r.size.x - 12.0, r.size.y - top)
	var fs := most if top_at <= 0 else mini(most, top_at)
	while true:
		for k in ["normal_font_size", "bold_font_size", "italics_font_size"]:
			b.add_theme_font_size_override(k, fs)
		b.add_theme_constant_override("line_separation", -int(fs * 0.16))
		var gap := "[font_size=%d]\n\n[/font_size]" % maxi(3, int(fs * 0.24))
		b.text = gap.join(lines.map(func(t): return _marked(String(t))))
		if fs <= 15 or b.get_content_height() <= b.size.y:
			break
		fs -= 1
	for k in [1.0, 0.8, 0.62, 0.46, 0.34]:              # as far apart as the page allows: a line that runs over must not look like the next one
		b.text = ("[font_size=%d]\n\n[/font_size]" % maxi(3, int(fs * k))).join(lines.map(func(t): return _marked(String(t))))
		if b.get_content_height() <= b.size.y:
			break
		b.text = ("[font_size=%d]\n\n[/font_size]" % maxi(3, int(fs * 0.24))).join(lines.map(func(t): return _marked(String(t))))
	return fs

## A page lying there: its words, and pressed or pointed at it is held up to be read.
static func _page(ui: RunUI, words: Control, nets: Array, hits: Control, net: Array, box: Rect2, head: String, lines: Array, left: bool, tall: float, short := 1.0, fs := 0, place := Rect2(18, 440, 560, 0)) -> int:
	var leaf := WrittenOn.leaf(nets, net, tall)
	var f := WrittenOn.frame(words, leaf)
	var came := write(f, Rect2(Vector2(4, 4), leaf.size - Vector2(10, 6) - Vector2(0, leaf.size.y * (1.0 - short))), head, news(lines), 27, fs)
	var up: Array = [null]
	var show := func():
		if up[0] == null or not is_instance_valid(up[0]):
			up[0] = _hold_up(ui, head, lines, left, place)
	var hide := func():
		if up[0] != null and is_instance_valid(up[0]):
			var g: Control = up[0]
			g.create_tween().tween_property(g, "modulate:a", 0.0, 0.10).finished.connect(g.queue_free)
		up[0] = null
	var b := ui._btn(head, box.position, box.size, func(): (hide if up[0] != null else show).call(), hits, "")
	CampView._clear(b)
	b.mouse_entered.connect(func():
		await b.get_tree().create_timer(0.28).timeout              # not on the way past
		if is_instance_valid(b) and b.is_hovered():
			show.call())
	b.mouse_exited.connect(hide)
	b.focus_exited.connect(hide)
	b.tree_exiting.connect(func(): if up[0] != null and is_instance_valid(up[0]): up[0].queue_free())
	return came

## How large a page's words can be: both pages are written in one size, or they look like two documents.
static func size_for(ui: RunUI, net: Array, lines: Array, tall: float, short: float) -> int:
	var r := WrittenOn.leaf([], net, tall)
	var tmp := Control.new()
	ui.screen.add_child(tmp)
	var fs := write(tmp, Rect2(Vector2(4, 4), r.size - Vector2(10, 6) - Vector2(0, r.size.y * (1.0 - short))), "x", news(lines))
	tmp.free()
	return fs

## The sheet itself comes up, from where it lies: it covers its own place and nothing that is written elsewhere. (It had opened over the other half, across a hero and through that page's heading.) `place`: where the left one is held, and how wide; the right one its mirror.
static func _hold_up(ui: RunUI, head: String, lines: Array, left: bool, place: Rect2) -> Control:
	var g := Control.new()
	g.size = Vector2(1600, 1000)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.z_index = 40
	g.set_meta("no_flair", true)
	ui.screen.add_child(g)
	var d: Dictionary = WrittenOn.things().held
	var k := place.size.x / float(d.w[0])
	var at := Vector2(place.position.x + place.size.x * 0.5, place.position.y + float(d.w[1]) * k * 0.5)
	if not left:
		at.x = 1600.0 - at.x
	var c := at - (Vector2(d.o[0], d.o[1]) + Vector2(d.w[0], d.w[1]) * 0.5) * k
	var sh := Sprite2D.new()
	sh.texture = load("res://assets/art/ui/shop/light.png")
	sh.position = at + Vector2(14, 22)
	sh.scale = Vector2(1.75, 1.7) * Vector2(d.w[0], d.w[1]) * k / sh.texture.get_size()
	sh.modulate = Color(0.0, 0.0, 0.0, 0.72)
	g.add_child(sh)
	var t := WrittenOn.thing("held", Color(0.93, 0.91, 0.90))
	t.position = c
	t.scale = Vector2(k, k)
	g.add_child(t)
	var near := TableSet.Cam.new()
	near.read(CampScene.table().near)
	var w := WrittenOn.sheet(g)
	var nets := []
	var leaf := WrittenOn.leaf(nets, WrittenOn.net(d.face, near, c - Vector2(d.at[0], d.at[1]), Vector2(d.at[0], d.at[1]), k), 1.0)
	write(WrittenOn.frame(w, leaf), Rect2(Vector2(10, 8), leaf.size - Vector2(24, 16)), head, lines, 34)
	var ink := LaidInk.new().setup(g, [w], LaidInk.BIT << 1)
	ink.fine = 1.5
	ink.anew = true
	ink.deaf = true
	ink.nets = nets
	g.add_child(ink)
	g.modulate.a = 0.0
	g.create_tween().tween_property(g, "modulate:a", 1.0, 0.14)
	if not UiStyle.reduced_motion():
		g.position.y = 26.0
		g.create_tween().tween_property(g, "position:y", 0.0, 0.16).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	Sfx.play("ui.press", {"vol_db": -8.0, "pitch": 1.2})
	return g

# ================================================================== home
static func _table(ui: RunUI, e: Dictionary) -> void:
	var hs: Array = Run.r.heroes
	var world := "great" if Endless.on() else String(Run.r.get("world", "drowned"))
	if not SettingOut.has(world):
		world = "drowned"
	var s := SettingOutPages._open(ui, world, "home", hs.filter(func(h): return not h.get("dead", false)))
	s.lay_table("desk_home")
	s.begin_words()
	s.write("sign", [[e.title, 24, CREAM], [e.sub, 19, SOFT, true]], 1.0)
	SettingOutPages._note(s, s.spot("sign"), "%s\n%s" % [e.title, e.said])
	# --- what they took
	var thing := ""
	if e.won:
		thing = String(Run.r.get("commission", "")) if Run.shape_id() == "hunt" or Endless.on() else String(SHAPE_THING.get(Run.shape_id(), ""))
		if Endless.on():
			thing = _last_ruler()
			if thing == "":
				thing = String(Run.r.get("commission", ""))
	var T: Dictionary = Lighting._json(SettingOut.DIR + "trophies.json")
	if T.has(thing):
		var q: Array = T[thing]
		var t := TextureRect.new()
		t.texture = SettingOut.tex("trophy_" + thing)
		t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.position = Vector2(q[0], q[1])
		t.size = Vector2(q[2], q[3])
		var bed := s.spot("pillow")
		var much := minf(1.0, bed.size.x * 0.66 / t.size.x)          # however large the thing was below, the cushion is seen round it
		if much < 1.0:
			t.position += Vector2(t.size.x * 0.5, t.size.y * 0.80) * (1.0 - much)
			t.size *= much
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.set_meta("no_flair", true)
		s.shine(bed, 0.20)
		var deep := Sprite2D.new()                       # it lies in the cushion: dark where it presses it down
		deep.texture = load("res://assets/art/ui/shop/light.png")
		deep.position = Vector2(t.position.x + t.size.x * 0.5, t.position.y + t.size.y * 0.80)
		deep.scale = Vector2(t.size.x * 1.25, t.size.y * 0.52) / deep.texture.get_size()
		deep.modulate = Color(0.05, 0.0, 0.0, 0.80)
		s.table.add_child(deep)
		s.table.add_child(t)
		var n := String(Data.ENEMIES[thing].name) if Data.ENEMIES.has(thing) else String(Run.C.relics.get(thing, {}).get("name", ""))
		SettingOutPages._note(s, s.spot("pillow").merge(Rect2(t.position, t.size)), "Taken from %s." % n if Data.ENEMIES.has(thing) else String(Run.shape().get("name", "")))
	# --- who did not walk home
	var gone: Array = hs.filter(func(h): return h.get("dead", false))
	for i in mini(4, gone.size()):
		var k: int = [1, 2, 0, 3][i]
		s.piece("gone_%d" % k)
		var fate := "fallen" if gone[i].get("lent", false) else "Shattered"
		if k in [1, 2]:
			s.write("gone_%d" % k, [[first(gone[i]), 28, INK], [fate, 23, REDINK, true]], 1.0)
		else:                                              # a card of one line, on the strip behind the page
			s.write("gone_%d" % k, [["%s, %s" % [first(gone[i]), fate], 22, REDINK, true]], 1.0)
		var r := SettingOut.join(s.spot("gone_%d" % k), s.spot("wick_%d" % k), 0.0)
		SettingOutPages._note(s, r, "%s fell below.%s" % [gone[i].name, "" if gone[i].get("lent", false) else "\nCarried home Shattered: Sister Wenna mends them while others go down."])
		var w := s.spot("wick_%d" % k)
		s.marks.add_child(Wisp.new().at(Vector2(w.get_center().x, w.position.y + 6.0), 74.0, i))
	# --- what it paid, the next door's key, the cards
	if not Run.r.get("opened", []).is_empty():
		s.piece("key")
		SettingOutPages._note(s, s.spot("key"), "The key of %s." % _list(Run.r.opened.map(func(w): return String(Data.WORLDS[w].name))))
	s.piece("won")
	s.heap(int(e.ostia), "heapc")               # over the slip's own bit of table
	s.write("won", [["+%d Ostia" % int(e.ostia), 25, REDINK], ["%d in all" % int(Run.meta.ostia), 21, INK, true]], 1.0)
	var fresh: Array = e.fresh
	if not fresh.is_empty():
		s.piece("packet")
		var r := s.spot("packet")
		s.hand(ui._btn("The new cards", r.position, r.size, e.cards, s.hits, "%s, still sealed. Press to open the wrapper." % SettingOutPages.plural(fresh.size(), "new card")), r, 0.42)
	if e.turned:
		_missing(s, e.get("lost", []))
	# --- the two pages
	var opens: Array = e.opens if not e.opens.is_empty() else ["[i]Nothing new this time. Every descent is written in Lucan\u2019s Ledger.[/i]"]
	var at_home := WrittenOn.net(SettingOut.J.home.face.home, s.cam)
	var at_opens := WrittenOn.net(SettingOut.J.home.face.opens, s.cam)
	var fs := mini(size_for(ui, at_home, brief(e.home), 1.12, 0.86), size_for(ui, at_opens, opens, 1.12, 0.86) + 2)
	_page(ui, s.words, s.nets, s.hits, at_home, _lies(SettingOut.J.home.face.home, s.cam), "What comes home", brief(e.home), true, 1.12, 0.86, fs)
	_page(ui, s.words, s.nets, s.hits, at_opens, _lies(SettingOut.J.home.face.opens, s.cam), "What it opens", opens, false, 1.12, 0.86, fs)
	_way_on(ui, s, e)
	s.end_words()

## They turned back: the cushion is empty, and a slip beside it says how much they left there (pointed at: what).
static func _missing(s: SettingOut, lost: Array) -> void:
	var known := lost.filter(func(q): return SpoilsThing.known(_id_of(q)) or UiStyle.icon(_id_of(q)) != null)
	if known.is_empty():
		return
	s.piece("lost", "turned")
	s.write("lost", [["%s left below" % SettingOutPages.plural(lost.size(), "find"), 24, REDINK, true]], 1.0, HORIZONTAL_ALIGNMENT_CENTER, "turned")
	SettingOutPages._note(s, s.spot("pillow").merge(s.spot("lost", "turned")), "Left below: %s." % ", ".join(lost.map(func(q): return String(q.name))))

static func _id_of(q: Dictionary) -> String:
	return String(q.id) if q.has("id") else String(q.get("item", {}).get("id", ""))

static func _way_on(ui: RunUI, s: SettingOut, e: Dictionary) -> void:
	var has_cards: bool = not e.fresh.is_empty()
	var t := "Open the new cards" if has_cards else "Return to the abbey"
	s.write("begin", [[t, 38, Color("f0c672")]], 1.12)
	var r := s.spot("begin")
	var b := ui._btn(t, r.position, r.size, e.cards if has_cards else e.back, s.hits, "")
	b.set_meta("key_first", true)
	s.hand(b, r, 0.34)
	if has_cards:
		SettingOutPages._link(ui, "Return to the abbey", Vector2(24, 954), e.back, "The new cards can be found from now on, seen or not.")
	if e.has("more"):
		SettingOutPages._link(ui, e.more[0], Vector2(1300, 954), e.more[1], e.more[2])

static func _last_ruler() -> String:
	var n: Dictionary = Run.node(String(Run.r.get("at", "")))
	if n.has("room") and int(n.room) >= 0 and int(n.room) < Data.ENCOUNTERS.size():
		for f in Data.ENCOUNTERS[int(n.room)].get("enemies", []):
			var k := String(f.key) if f is Dictionary and f.has("key") else String(f)
			if SettingOut.data() != null and ResourceLoader.exists(SettingOut.DIR + "trophy_%s.webp" % k):
				return k
	return ""

## The rectangle a face takes on the stage.
static func _lies(face: Array, cam: TableSet.Cam) -> Rect2:
	var r := Rect2(cam.see(Vector3(face[0][0], face[0][1], face[0][2])), Vector2.ZERO)
	for q in face:
		r = r.expand(cam.see(Vector3(q[0], q[1], q[2])))
	return r

# ================================================================== they fell
const CARRIED := [[-88.0, 674.0], [52.0, 672.0], [-50.0, 760.0], [80.0, 762.0]]
const FOUND := [[1232.0, 462.0], [1346.0, 440.0], [352.0, 446.0], [1440.0, 474.0], [240.0, 470.0], [1290.0, 398.0]]

static func _fallen(ui: RunUI, e: Dictionary) -> void:
	var hs: Array = Run.r.heroes
	var id := "%s:%s" % [str(Run.r.get("seed", 0)), str(Run.r.get("at", ""))]
	var place := "fell:" + id
	ui._next_place = place
	ui._screen("", "", "res://assets/art/paper.png", true)
	ui.screen.theme = CampView._note_theme()
	UiFlair.wipe(ui.get_tree(), place)
	var c := CampScene.new()
	ui.screen.add_child(c)
	c.pitch_lantern(BagView.here())
	c._into_the_dark(86.0)
	c.ground.modulate = Color(0.62, 0.66, 0.78)
	if hs.size() % 2 == 1:                           # between two of their things, not before the middle one
		c.fire.position.x = 931.0
	var T := WrittenOn.things()
	var words := WrittenOn.sheet(ui.screen)
	var hits := WrittenOn.sheet(ui.screen)
	var nets := []
	# --- where it was
	var g := WrittenOn.thing("sign", Color(0.86, 0.88, 0.95), false)
	var high: Vector2 = StopPage.SIGN
	g.position += high
	g.scale = Vector2(0.84, 0.84)
	c.shadows.add_child(g)
	WrittenOn.lay(words, nets, WrittenOn.net(T.sign.face, c.far, high, Vector2(T.sign.at[0], T.sign.at[1]), 0.84), [[e.title, 25, CREAM], [e.sub, 18, SOFT, true]], 1.0)
	WaystonePage._note(hits, WrittenOn.box("sign", g.position, 0.84), "%s\n%s" % [e.title, e.said])
	# --- a candle for each of them, and their name before it
	var n := mini(4, hs.size())
	var dx := (4 - n) * 131.0
	var ground := Node2D.new()                 # the pages' shadows lie on the cloth, under the name cards: over them they were smudges beside the word
	c.shadows.add_child(ground)
	var still: bool = _seen == id or UiStyle.reduced_motion()
	_seen = id
	var out := 0
	for i in n:
		var h: Dictionary = hs[i]
		var dead: bool = h.get("dead", false) or h.get("routed", false)
		var off := Vector2(dx, 0)
		var lit := WrittenOn.thing("lit_%d" % i)
		var cold := WrittenOn.thing("out_%d" % i, Color(0.88, 0.88, 0.92))
		for q in [cold, lit]:
			q.position += off
			c.shadows.add_child(q)
		var b := WrittenOn.box("lit_%d" % i, lit.position)
		var glow := SettingOut.glow_at(Rect2(b.get_center() - Vector2(150, 90), Vector2(300, 200)))
		glow.modulate.a = 0.42
		c.shadows.add_child(glow)
		var card := WrittenOn.thing("tent_%d" % i, Color(0.96, 0.94, 0.92))
		card.position += off
		c.shadows.add_child(card)
		var fate := "comes home"
		if dead:
			fate = "fallen" if h.get("lent", false) else "Shattered"
		if dead:                                            # who they were, until the candle is out and it says what became of them
			WrittenOn.lay(words, nets, WrittenOn.net(T["tent_%d" % i].face, c.far, off), [[" ", 32, INK], [String(Data.HEROES[h.key].name), 23, INK, true]], 1.0, HORIZONTAL_ALIGNMENT_CENTER, "was")
		var was: Array = [words.get_child(words.get_child_count() - 1).get_node_or_null("was_1")] if dead else []
		var had: int = words.get_child_count()
		WrittenOn.lay(words, nets, WrittenOn.net(T["tent_%d" % i].face, c.far, off), [[first(h), 32, INK], [fate, 23, REDINK if dead else INK, true]], 1.0, HORIZONTAL_ALIGNMENT_CENTER, "fate")
		var verdict: Array = words.get_children().slice(had).map(func(q): return q.get_node_or_null("fate_1"))          # written only once the candle is out
		WaystonePage._note(hits, WrittenOn.box("tent_%d" % i, card.position).merge(b), "%s, %s of level %d.\n%s" % [h.name, String(Data.HEROES[h.key].name), int(h.level),
			("A warden of the abbey, lent by the Prior." if h.get("lent", false) else "Fell below, and is carried home Shattered. Sister Wenna mends them while others go down.") if dead else "Walks home."])
		if dead:
			var tip := Vector2(b.get_center().x + 1.0, WrittenOn.box("out_%d" % i, cold.position).position.y + 5.0)
			var gone := func():
				lit.visible = false
				glow.visible = false
				c.shadows.add_child(Wisp.new().at(tip, 118.0, i))
				for q in was:
					if is_instance_valid(q):
						q.create_tween().tween_property(q, "modulate:a", 0.0, 0.0 if still else 0.16)
				for q in verdict:
					if is_instance_valid(q) and q.modulate.a < 1.0:
						q.create_tween().tween_property(q, "modulate:a", 1.0, 0.3).set_delay(0.17)      # never one word through the other
			if still:
				gone.call()
			else:
				for q in verdict:
					if q != null:
						q.modulate.a = 0.0
				var t := lit.create_tween()
				t.tween_interval(1.1 + out * 0.62)
				t.tween_callback(func(): Sfx.play("ui.press", {"vol_db": -14.0, "pitch": 0.6}))
				t.tween_property(lit, "modulate", Color(0.8, 0.7, 0.62), 0.10)
				t.parallel().tween_property(glow, "modulate:a", 0.0, 0.22)
				t.tween_callback(gone)
			out += 1
	# --- what stays there, or what they carried
	_pile(ui, c, words, nets, hits, hs, e.lost, dx, e)
	# --- the two pages
	for i in 2:
		var leaf := WrittenOn.thing("fall_%d" % i, Color(1.0, 0.98, 0.96))
		c.shadows.add_child(leaf)
		var sh: Node2D = leaf.get_node("shade")
		leaf.remove_child(sh)
		sh.position += leaf.position
		ground.add_child(sh)
	var came: Array = ([] if e.lost.is_empty() else ["[color=#84190f]%s left below, out of reach.[/color]" % SettingOutPages.plural(e.lost.size(), "find")]) + brief(e.home, true)
	var opens: Array = e.opens if not e.opens.is_empty() else ["[i]Nothing this time. The door still stands open.[/i]"]
	var fs := mini(size_for(ui, WrittenOn.net(T.fall_0.face, c.far), came, 1.12, 0.86), size_for(ui, WrittenOn.net(T.fall_1.face, c.far), opens, 1.12, 0.86) + 2)
	_page(ui, words, nets, hits, WrittenOn.net(T.fall_0.face, c.far), _lies(T.fall_0.face, c.far), "What comes home", came, true, 1.12, 0.86, fs, Rect2(34, 440, 612, 0))
	_page(ui, words, nets, hits, WrittenOn.net(T.fall_1.face, c.far), _lies(T.fall_1.face, c.far), "What it opens", opens, false, 1.12, 0.86, fs, Rect2(34, 440, 612, 0))
	var has_cards: bool = not e.fresh.is_empty()
	var go := ui._btn("Open the new cards" if has_cards else "Return to the abbey", Vector2.ZERO, Vector2(376, 54), e.cards if has_cards else e.back, hits)
	go.set_meta("key_first", true)
	WrittenOn.ribbon(go, Vector2(800, 938), c.shadows, words, nets, c.far, 0.80, 30.0)
	var links := []
	if has_cards:
		links.append(["Return to the abbey", Vector2(40, 948), e.back, "The new cards can be found from now on, seen or not."])
	if e.has("more"):
		links.append([e.more[0], Vector2(1290, 948), e.more[1], e.more[2]])
	for q in links:
		var b := ui._btn(q[0], q[1], Vector2(300, 40), q[2], null, q[3])
		b.add_theme_font_size_override("font_size", 25)
		Ink.link(b, true, true)
		b.size.x = b.get_combined_minimum_size().x + 16
	var ink := LaidInk.new().setup(ui.screen, [words])
	ink.fine = 1.6
	ink.anew = true
	ink.nets = nets
	ui.screen.add_child(ink)
	hits.move_to_front()

## Where each one's own things lie: on the floor behind their candle, beside the lantern.
static func _pile(ui: RunUI, c: CampScene, words: Control, nets: Array, hits: Control, hs: Array, lost: Array, dx: float, e: Dictionary) -> void:
	var n := 0
	var who := -1
	for h in hs:                                        # what each of them carried lies where it was dropped
		who += 1
		if not (h.get("dead", false) or h.get("routed", false)) or who > 3:
			continue
		var k := String(h.key)
		if k == "elementalist":
			k += "_" + String(Data.ELEMENTS[clampi(int(h.get("attuned", 0)), 0, Data.ELEMENTS.size() - 1)])
		if not WrittenOn.known("carry_" + k):
			continue
		var d0: Dictionary = WrittenOn.things()["carry_" + k]
		var g := WrittenOn.thing("carry_" + k, Color(0.84, 0.86, 0.94))
		var z := minf(1.12, minf(168.0 / float(d0.w[0]), 118.0 / float(d0.w[1])))
		var tb := WrittenOn.box("tent_%d" % who, Vector2(WrittenOn.things()["tent_%d" % who].at[0] + dx, 0))
		var x := tb.get_center().x + 6.0
		g.position = Vector2(x, 524.0) - Vector2(float(d0.o[0]) + float(d0.w[0]) * 0.5, float(d0.o[1]) + float(d0.w[1])) * z
		g.scale = Vector2(z, z)
		c.shadows.add_child(g)
		c.shadows.move_child(g, 0)                        # behind the candles and the names
		WaystonePage._note(hits, WrittenOn.box("carry_" + k, g.position, z), "What %s carried. It is brought home with them." % first(h))
		n += 1
	n = 0
	for q in lost:
		var k := String(q.id) if q.has("id") else String(q.item.get("id", ""))
		if n >= FOUND.size() or not CampThing.known(k, false):
			continue
		var at := Vector2(FOUND[n][0], FOUND[n][1])      # out there where they fell, past the blanket and the light: nobody can carry them
		var t := c.put(k, at, false, 1.0, [-8.0, 6.0, 2.0, -4.0, 9.0, -3.0][n])
		t.k = clampf(98.0 / maxf(t.box.size.x, t.box.size.y), 0.8, 2.1)      # a ring as large as a belt: each one is to be known again
		t.see(c.eye)
		t.tint = Color(0.86, 0.90, 1.02)                  # no light falls on it any more, and if it was a flame it is a cold one
		var b := WaystonePage._note(hits, Rect2(at - Vector2(50, 36), Vector2(100, 72)), "%s stays below." % q.name)
		b.mouse_entered.connect(func(): t.raise(true))
		b.mouse_exited.connect(func(): t.raise(false))
		n += 1
	var slip := WrittenOn.thing("below", Color(0.96, 0.94, 0.90))
	slip.position.y -= 22.0                              # clear of the way on
	c.shadows.add_child(slip)
	var d: Dictionary = WrittenOn.things().below
	if true:                                            # what the descent paid stands in the middle
		var all: Dictionary = Lighting._json(SettingOut.DIR + "heapcs.json")
		var best := ""
		for k in all:
			if best == "" or absf(log(float(k)) - log(maxf(1.0, e.ostia))) < absf(log(float(best)) - log(maxf(1.0, e.ostia))):
				best = k
		if best != "" and int(e.ostia) > 0:
			var b: Array = all[best]
			var t := TextureRect.new()
			t.texture = load(SettingOut.DIR + "heapc_%s.webp" % best)
			t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
			t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			t.size = Vector2(b[2] - b[0], b[3] - b[1])
			t.position = Vector2(800.0 - t.size.x * 0.5, 792.0 - t.size.y)
			t.mouse_filter = Control.MOUSE_FILTER_IGNORE
			t.set_meta("no_flair", true)
			t.modulate = Color(0.96, 0.92, 0.88)
			var sh := Sprite2D.new()
			sh.texture = load("res://assets/art/ui/shop/light.png")
			sh.position = Vector2(802, t.position.y + t.size.y - 34.0)        # right under the nearest stacks
			sh.scale = Vector2(t.size.x * 1.45, 62) / sh.texture.get_size()
			sh.modulate = Color(0.02, 0.012, 0.01, 0.8)
			c.shadows.add_child(sh)
			c.shadows.add_child(t)
	WrittenOn.lay(words, nets, WrittenOn.net(d.face, c.far, Vector2(0, -22)), [["%d Ostia, %d in all" % [int(e.ostia), int(Run.meta.ostia)], 31, REDINK]], 1.05)

## A thread of smoke off a wick that has just gone out: thick at first, then a thin one that stays.
class Wisp extends Node2D:
	var tall := 100.0
	var seed_ := 0
	var age := 0.0
	var line: Line2D
	func at(p: Vector2, h: float, s: int) -> Wisp:
		position = p
		tall = h
		seed_ = s
		line = Line2D.new()
		line.joint_mode = Line2D.LINE_JOINT_ROUND
		line.begin_cap_mode = Line2D.LINE_CAP_ROUND
		line.antialiased = true
		var w := Curve.new()
		w.max_value = 1.0
		w.add_point(Vector2(0, 0.14))
		w.add_point(Vector2(0.45, 0.42))
		w.add_point(Vector2(1, 1.0))
		line.width_curve = w
		var g := Gradient.new()
		g.set_color(0, Color(0.80, 0.82, 0.90, 0.60))
		g.set_color(1, Color(0.70, 0.73, 0.84, 0.0))
		line.gradient = g
		add_child(line)
		_process(0.0)
		return self
	func _process(dt: float) -> void:
		age += dt
		var P := PackedVector2Array()
		var t := 0.0 if UiStyle.reduced_motion() else age
		var h := tall * (0.55 + 0.45 * smoothstep(0.0, 1.6, age if t > 0.0 else 9.0))
		for i in 26:
			var u := i / 25.0
			P.append(Vector2((sin(u * 6.0 - t * 1.5 + seed_ * 2.1) * 9.0 + sin(u * 2.6 - t * 0.7 + seed_) * 12.0) * u * u + sin(u * 11.0 - t * 2.4) * 2.0 * u, -h * u))
		line.points = P
		line.width = 15.0
		modulate.a = lerpf(1.0, 0.55, smoothstep(0.6, 3.5, age))
