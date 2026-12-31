class_name SealedCards
extends SettingOut
## The cards a descent has unsealed (Cole, 2026-12-30: "new cards look lovely, I like the wax seal"): they lie face down on the table under their own wax, as many as eight at a time. The metal brushed on the wax says how rare a card is.
## Pressed, the wax cracks and springs apart and the card turns over; on the slip below stands what the company did to earn it. Pointed at, a turned card is held up; pressed again, it shows what it becomes.
## RunUI.show_unlocks and show_unlock_summary open it. Pictures: art/abbey_mock/ink3/menus_set.py sealed, seals.py (the seal, whole and frame by frame as it breaks).

const SEALS := "res://assets/art/ui/seals/"
const FINISH := {"C": "plain", "S": "plain", "K": "plain", "N": "plain", "U": "copper", "W": "copper", "R": "silver", "X": "gold", "L": "black"}
const SAYS := {"plain": "", "copper": "copper on the wax", "silver": "silver on the wax", "gold": "gold on the wax", "black": "gold on black wax"}
const RARE := {"C": "common", "U": "uncommon", "R": "rare", "X": "path card", "L": "legendary", "S": "starter"}
const PER := 8
static var S := {}
static var Q := {}
static var _broken := {}          # which seals of this homecoming are broken already

var list: Array = []
var why := {}
var page := 0
var crumbs: Node2D                # what is left of the wax lies under the cards
var over: Node2D                  # and the whole seals over them
var papers: Control
var lies: Array = []              # [CardLie, its middle on the stage, its width, id, Wax]
var slip_words: Control
var slip_ink: LaidInk
var up_card: UiCard

static func ready_for(cards: Array) -> bool:
	return not cards.is_empty() and ResourceLoader.exists(DIR + "pack_sealed.webp") and ResourceLoader.exists(SEALS + "seal_plain_00.webp") and bool(UiStyle.settings.get("camp_view", true)) and not OS.get_cmdline_user_args().has("--old-end")

static func open(u: RunUI, cards: Array, w: Dictionary, pg := 0) -> void:
	if S.is_empty():
		S = Lighting._json(DIR + "sealed.json")
		Q = Lighting._json(SEALS + "seals.json")
	var place := "sealed:%d" % hash(cards)
	if u._next_place != place and String(u.get_meta("sealed_of", "")) != place:
		_broken = {}
	u.set_meta("sealed_of", place)
	u._next_place = place
	u._screen("", "", RunUI.CHURCH_T + "room.webp", true)
	UiFlair.wipe(u.get_tree(), place)
	var s := SealedCards.new()
	s.ui = u
	s.list = cards
	s.why = w
	s.page = clampi(pg, 0, int((cards.size() - 1) / PER))
	u.screen.add_child(s)

func _ready() -> void:
	size = Vector2(1600, 1000)
	theme = UiStyle.note_theme()
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	cam.read(S.cam)
	table = Node2D.new()
	add_child(table)
	_whole(table, "pack_sealed")
	crumbs = Node2D.new()
	add_child(crumbs)
	marks = Node2D.new()
	add_child(marks)
	begin_words()
	var shown: Array = list.slice(page * PER, mini(list.size(), page * PER + PER))
	var n := list.size()
	_say("head", [["Unsealed in the Ledger", 36, REDINK], ["%s can now be found" % SettingOutPages.plural(n, "new card"), 25, INK, true]])
	# --- the cards
	var k := shown.size()
	var cols := k if k <= 4 else ceili(k / 2.0)
	var rows := 1 if k <= 4 else 2
	var wide := 212.0 if rows == 2 else (410.0 if k == 1 else 262.0)
	var gap := 296.0
	var light := {"lamp": Vector3(MIDDLE - 1.1, 1.75, 11.0), "color": Color(1.0, 0.90, 0.76), "power": 1.35, "reach": 2.6, "fill": 0.36}
	for i in k:
		var row := int(i / cols)
		var in_row: int = cols if row < rows - 1 or rows == 1 else k - cols
		var at := Vector2(800.0 + (i % cols - (in_row - 1) * 0.5) * gap, 480.0 if rows == 1 else 308.0 + row * 344.0)
		_card_at(String(shown[i]), at, wide, i, light)
	over = Node2D.new()
	add_child(over)
	for q in lies:
		if q[4] != null:
			over.add_child(q[4])
	papers = Control.new()
	papers.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(papers)
	for nm in ["head", "why", "all", "begin"]:                    # the papers once more over the wax: what flies so far slips under them, never over what is written
		var r := HomePage._lies(S.face[nm], cam).grow(3.0)
		var t := tex("pack_sealed")
		var px := t.get_width() / DRAWN.x
		var at := AtlasTexture.new()
		at.atlas = t
		at.region = Rect2((r.position - AT) * px, r.size * px)
		var q := TextureRect.new()
		q.texture = at
		q.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		q.position = r.position
		q.size = r.size
		q.mouse_filter = Control.MOUSE_FILTER_IGNORE
		q.set_meta("no_flair", true)
		papers.add_child(q)
	# --- what is said below, and the ways on
	var a := spot("all")
	hand(ui._btn("Break every seal", a.position, a.size, break_all, hits, ""), a, 0.30)
	var b := spot("begin")
	var go := ui._btn("Return to the abbey", b.position, b.size, func(): Tutor.offer.call_deferred("ledger"); ui.main._show_menu(), hits, "")
	hand(go, b, 0.34)
	_say("begin", [["Return to the abbey", 34, GILT]], 1.08)
	var pages := ceili(n / float(PER))
	if pages > 1:
		if page > 0:
			_turn("Earlier cards", Vector2(150, 48), page - 1)
		if page < pages - 1:
			_turn("More cards", Vector2(1240, 48), page + 1)
	end_words()
	_tell("")
	if not lies.is_empty():
		(hits.get_node("card_0") as Button).set_meta("key_first", true)

func _turn(t: String, at: Vector2, to: int) -> void:
	var b := ui._btn(t, at, Vector2(210, 46), func(): SealedCards.open(ui, list, why, to), hits, "")
	b.add_theme_font_size_override("font_size", 25)
	WrittenOn.order(b)

func spot(name: String, _from := "") -> Rect2:
	var v: Array = S.spots[name] if S.spots.has(name) else []
	if v.is_empty():
		return HomePage._lies(S.face[name], cam).grow(8.0)
	return Rect2(v[0], v[1], v[2] - v[0], v[3] - v[1])

func _say(name: String, lines: Array, tall := 1.0) -> void:
	WrittenOn.lay(words, nets, WrittenOn.net(S.face[name], cam), lines, tall, HORIZONTAL_ALIGNMENT_CENTER, name)

## What stands on the slip at the left: "Break every seal", for as long as one is whole.
func _foot() -> Array:
	if lies.any(func(q): return q[4] != null and not q[4].going):
		return ["Break every seal" if lies.size() > 1 else "Break the seal", 25, INK]
	return ["All seals broken" if lies.size() > 1 else "The seal is broken", 24, Color(INK, 0.62), true]

# ------------------------------------------------------------------ a card and its wax
func _card_at(cid: String, at: Vector2, wide: float, i: int, light: Dictionary) -> void:
	var was: bool = _broken.has(cid)
	var p := cam.at(at, float(S.top) + 0.010)
	var c := CardLie.new()
	add_child(c)
	var yaw: float = [0.030, -0.045, 0.018, -0.035, 0.052, -0.022, 0.038, -0.058][i % 8]
	c.lay(ui.main, cid, {"cam": cam, "at": p, "yaw": yaw, "w": wide / cam.scale_at(p), "light": light, "seed": hash(cid), "wear": 0.5, "thick": 0.014 * wide / cam.scale_at(p), "late": 0 if was else 3})
	if not was:
		c.turned = 0.0
		c._side()
		c._build()
	var fin := finish(cid)
	var wax: Wax = null
	if was:
		var left := Wax.new().whole(fin, at, wide * 0.205, i)
		left.gone(crumbs)
	else:
		wax = Wax.new().whole(fin, at, wide * 0.205, i)
	lies.append([c, at, wide, cid, wax, yaw, p])
	var r := Rect2(at - Vector2(wide, wide * 1.36) * 0.5, Vector2(wide, wide * 1.36))
	var b := ui._btn("A sealed card" if not was else String(Data.CARDS[cid].name), r.position, r.size, func(): press(i), hits, "")
	b.name = "card_%d" % i
	hand(b, r, 0.0)
	b.mouse_entered.connect(func(): _point(i))
	b.focus_entered.connect(func(): _point(i))
	b.mouse_exited.connect(func(): _leave(i))
	b.focus_exited.connect(func(): _leave(i))

static func finish(cid: String) -> String:
	return String(FINISH.get(String(Data.CARDS[cid].get("rarity", "C")), "plain"))

func press(i: int) -> void:
	var q: Array = lies[i]
	if q[4] != null:
		if not q[4].going:
			break_one(i, 0.0)
		return
	if up_card != null and is_instance_valid(up_card) and Data.CARDS.has(q[3] + "+"):       # what it becomes, and back
		var now := String(up_card.get_meta("cid"))
		_lower()
		_hold(i, q[3] + "+" if now == q[3] else q[3])
		Sfx.play("ui.press")

func break_all() -> void:
	var t := 0.0
	for i in lies.size():
		if lies[i][4] != null and not lies[i][4].going:
			break_one(i, t)
			t += 0.16

## The wax cracks, springs, and the card turns over under it.
func break_one(i: int, wait: float) -> void:
	var q: Array = lies[i]
	var wax: Wax = q[4]
	wax.going = true
	_broken[q[3]] = true
	var b: Button = hits.get_node("card_%d" % i)
	b.text = String(Data.CARDS[q[3]].name)
	if wait > 0.0:
		await get_tree().create_timer(wait).timeout
	if not is_inside_tree():
		return
	Sfx.play("hit.blocked", {"vol_db": -11.0, "pitch": 1.7})
	await wax.crack()
	if not is_inside_tree():
		return
	UiFeel.seal(0.0, Vector2(-1, -1), 0.05)
	Sfx.play("card.pick", {"pitch": 1.0 + 0.04 * (i % 4)})
	var c: CardLie = q[0]
	move_child(c, crumbs.get_index() + 1)                       # its wax springs over this card alone: every other card lies above it
	wax.reparent(self)
	move_child(wax, c.get_index() + 1)
	wax.fly(crumbs)
	await get_tree().create_timer(0.02 if UiStyle.reduced_motion() else 0.36).timeout        # they are off it before it turns
	if not is_inside_tree():
		return
	var tw := c.go(q[6], q[5], c._w, 0.46, true)
	await tw.finished
	if not is_inside_tree():
		return
	q[4] = null
	_foot_again()
	if b.is_hovered() or b.has_focus() or lies.size() == 1:
		_point(i)
	elif wait == 0.0:
		_tell(q[3])

func _foot_again() -> void:
	if lies.all(func(q): return q[4] == null):
		var a := spot("all")
		for b in hits.get_children():
			if b is Button and b.text == "Break every seal":
				b.disabled = true
				b.tooltip_text = "Every seal is broken. Press a card you hold up to see what it becomes."

# ------------------------------------------------------------------ held up, and what is said of it
func _point(i: int) -> void:
	var q: Array = lies[i]
	if q[4] != null:
		if not q[4].going:
			q[4].glint()
			_tell("", q[4].fin)
		return
	_tell(q[3])
	_hold(i, q[3])

func _hold(i: int, cid: String) -> void:
	_lower()
	var q: Array = lies[i]
	var sc := 1.95
	var r := Rect2(q[1] - Vector2(UiCard.W, UiCard.H) * sc * 0.5, Vector2(UiCard.W, UiCard.H) * sc)
	r.position.x = clampf(r.position.x, 30.0, 1570.0 - r.size.x)
	r.position.y = clampf(r.position.y, 122.0, 846.0 - r.size.y)          # under the title
	var cv: UiCard = ui._card(cid, r.position, sc)
	cv.get_parent().remove_child(cv)
	add_child(cv)
	RunUI._no_mouse(cv)
	RunUI._no_mouse.call_deferred(cv)
	cv.z_index = 31
	cv.set_meta("no_flair", true)
	cv.set_meta("cid", cid)
	cv.set_meta("of", i)
	up_card = cv
	if cid.ends_with("+"):
		_tell(cid)

func _lower() -> void:
	if up_card != null and is_instance_valid(up_card):
		up_card.queue_free()
	up_card = null

func _leave(i: int) -> void:
	if up_card != null and is_instance_valid(up_card) and int(up_card.get_meta("of")) == i:
		_lower()

## The slip below: how a card was earned and whose it is.
func _tell(cid: String, fin := "") -> void:
	if slip_ink != null and is_instance_valid(slip_ink):
		slip_ink.visible = false          # not both for the frame until it is gone
		slip_words.visible = false
		slip_ink.queue_free()
		slip_words.queue_free()
	slip_words = WrittenOn.sheet(self)
	var lines := [["Press %s to break its seal" % ("a card" if lies.size() > 1 else "the card"), 29, INK]] if lies.any(func(q): return q[4] != null) else [["Point at a card to hold it up", 29, INK]]
	if fin != "":
		var r := ""
		for k in FINISH:
			if FINISH[k] == fin and RARE.has(k):
				r = RARE[k]
				if k != "S":
					break
		lines = [["Press to break the seal", 29, INK], [("%s: %s" % [r, SAYS[fin]]) if SAYS[fin] != "" else "plain wax: common", 24, REDINK, true]]
	if cid != "":
		var c: Dictionary = Data.CARDS[cid]
		var base := cid.trim_suffix("+")
		var who := String(Data.HEROES[c.cls].name) if Data.HEROES.has(c.get("cls", "")) else ""
		var t: Dictionary = Unlocks.tasks().get(Unlocks.base_id(base), {})
		var earned := String(why.get(base, t.get("text", "")))
		var kind := String(RARE.get(String(c.get("rarity", "")), ""))
		var sub := String(c.get("sub", ""))
		if sub != "" and Data.HEROES.has(c.get("cls", "")) and Data.HEROES[c.cls].subclasses.has(sub):
			kind += ", " + String(Data.HEROES[c.cls].subclasses[sub])
		if cid.ends_with("+"):
			lines = [["%s, upgraded" % String(c.name).trim_suffix("+"), 31, REDINK], ["Press again for the card as it is found.", 24, INK, true]]
		else:
			lines = [[String(c.name), 31, REDINK]]
			if earned != "":
				lines.append(["Earned: %s" % (earned.substr(0, 1).to_lower() + earned.substr(1)), 25, INK, UiStyle.font_rm])
			lines.append(["%s, %s. Found from now on. Press for its upgrade." % [who, kind] if Data.CARDS.has(cid + "+") else "%s, %s. Found from now on." % [who, kind], 22, INK, true])
	var N := []
	WrittenOn.lay(slip_words, N, WrittenOn.net(S.face.why, cam), lines, 1.0)
	WrittenOn.lay(slip_words, N, WrittenOn.net(S.face.all, cam), [_foot()], 1.0)
	slip_ink = LaidInk.new().setup(self, [slip_words], LaidInk.BIT << 1)
	slip_ink.fine = 1.6
	slip_ink.deaf = true
	slip_ink.nets = N
	add_child(slip_ink)
	move_child(slip_words, papers.get_index() + 1)
	move_child(slip_ink, papers.get_index() + 2)

## The wax on one card. Its pictures are measured in radii of the seal (seals.json).
class Wax extends Node2D:
	var fin := "plain"
	var rad := 45.0
	var pic: Sprite2D
	var frame := -1
	var going := false
	var _glints: Array = []
	var seed_ := 0
	func whole(f: String, at: Vector2, r: float, s: int) -> Wax:
		fin = f
		rad = r
		seed_ = s
		position = at
		pic = Sprite2D.new()
		pic.centered = false
		pic.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		add_child(pic)
		show_frame(0)
		if fin != "plain":
			for i in 5:
				_glints.append([Vector2.from_angle(s * 1.7 + i * 1.26) * r * [0.88, 0.66, 0.92, 0.5, 0.80][i], randf() * 5.0, 2.6 + randf() * 2.4])
		return self
	func show_frame(f: int) -> void:
		if f == frame:
			return
		frame = f
		var q: Array = SealedCards.Q.rect["%s_%02d" % [fin, f]]
		pic.texture = load(SealedCards.SEALS + "seal_%s_%02d.webp" % [fin, f])
		pic.position = Vector2(q[0], q[1]) * rad
		pic.scale = Vector2(q[2], q[3]) * rad / pic.texture.get_size()
	## The metal catches the light of the candle, here and there.
	func _process(dt: float) -> void:
		if _glints.is_empty() or UiStyle.reduced_motion():
			return
		for g in _glints:
			g[1] += dt
			if g[1] > g[2]:
				g[1] = 0.0
		queue_redraw()
	func glint() -> void:
		for i in _glints.size():
			_glints[i][1] = -0.07 * i
	func _draw() -> void:
		if frame > 5 or UiStyle.reduced_motion():
			return
		for g in _glints:
			var t: float = g[1] / 0.42
			if t > 0.0 and t < 1.0:
				_star(g[0], rad * 0.30 * sin(t * PI), Color(1.0, 0.95, 0.80, sin(t * PI)))
	func _star(p: Vector2, r: float, c: Color) -> void:
		if r < 0.5:                                             # too small to be a shape
			return
		for a in [0.0, PI * 0.5]:
			var d := Vector2.from_angle(a + 0.12)
			var n := d.orthogonal()
			var k: float = 1.0 if a == 0.0 else 0.72
			draw_colored_polygon(PackedVector2Array([p - d * r * k, p + n * r * 0.075, p + d * r * k, p - n * r * 0.075]), c)
		draw_circle(p, r * 0.13, c)
	## To the end of the cracking: it gapes, and holds for a breath.
	func crack() -> void:
		var n := int(SealedCards.Q.crack)
		if UiStyle.reduced_motion():
			show_frame(n)
			return
		var t := create_tween()
		t.tween_property(self, "scale", Vector2(0.94, 0.94), 0.06)
		t.tween_property(self, "scale", Vector2.ONE, 0.05)
		for f in range(1, n + 1):
			t.tween_callback(show_frame.bind(f))
			t.tween_interval(0.050 if f < n else 0.13)
		await t.finished
	## Its pieces spring away over the card, and once they are down they lie under everything.
	func fly(under: Node2D) -> void:
		var n := int(SealedCards.Q.n)
		var a := int(SealedCards.Q.crack)
		if fin != "plain" and not UiStyle.reduced_motion():
			get_parent().add_child(Glitter.new().burst(position, rad, fin))
		var r := RandomNumberGenerator.new()                    # no two of them fall alike
		r.seed = hash(seed_ * 7919 + int(position.x) * 31 + int(position.y))
		_twist(r.randf_range(-1.25, 1.25), r.randf_range(0.84, 0.97), (n - a) / float(SealedCards.Q.fps) * 0.62)
		var t := create_tween()
		for f in range(a + 1, n):
			t.tween_callback(show_frame.bind(f))
			t.tween_interval(1.0 / float(SealedCards.Q.fps))
			if f == a + 8:
				t.tween_callback(func(): reparent(under))
		await t.finished
	func _twist(by: float, k: float, dur: float) -> void:
		var t := create_tween().set_parallel()
		t.tween_property(self, "rotation", by, dur).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		t.tween_property(self, "scale", Vector2(k, k), dur)
	func gone(under: Node2D) -> void:
		var r := RandomNumberGenerator.new()
		r.seed = hash(seed_ * 7919 + int(position.x) * 31 + int(position.y))
		rotation = r.randf_range(-1.25, 1.25)
		var z := r.randf_range(0.84, 0.97)
		scale = Vector2(z, z)
		show_frame(int(SealedCards.Q.n) - 1)
		going = true
		under.add_child(self)

## The brushed metal's dust, bright for a moment.
class Glitter extends Node2D:
	const TINT := {"copper": Color("ffb486"), "silver": Color("eef4ff"), "gold": Color("ffdc78"), "black": Color("ffd45c")}
	var bits: Array = []
	var age := 0.0
	var col := Color.WHITE
	func burst(at: Vector2, r: float, fin: String) -> Glitter:
		position = at
		col = TINT.get(fin, Color.WHITE)
		material = SettingOut._add()
		for i in {"copper": 26, "silver": 38, "gold": 46, "black": 64}.get(fin, 30):
			var a := randf() * TAU
			bits.append([Vector2.from_angle(a) * r * randf_range(0.2, 0.9), Vector2.from_angle(a) * r * randf_range(1.2, 6.5), randf_range(0.45, 1.15), randf() * TAU, randf_range(0.05, 0.13) * r])
		return self
	func _process(dt: float) -> void:
		age += dt
		if age > 1.25:
			queue_free()
		queue_redraw()
	func _draw() -> void:
		for b in bits:
			var t: float = age / b[2]
			if t >= 1.0:
				continue
			var p: Vector2 = b[0] + b[1] * (1.0 - pow(1.0 - t, 2.4)) * 0.62 + Vector2(0, 26.0 * t * t)
			var k := (0.55 + 0.45 * sin(age * 26.0 + b[3])) * (1.0 - t)
			var s: float = b[4] * (0.7 + 0.6 * k)
			if s < 0.3:
				continue
			draw_colored_polygon(PackedVector2Array([p + Vector2(0, -s * 1.5), p + Vector2(s * 0.45, 0), p + Vector2(0, s * 1.5), p + Vector2(-s * 0.45, 0)]), Color(col, k))
			draw_colored_polygon(PackedVector2Array([p + Vector2(-s, 0), p + Vector2(0, s * 0.3), p + Vector2(s, 0), p + Vector2(0, -s * 0.3)]), Color(col, k * 0.8))
