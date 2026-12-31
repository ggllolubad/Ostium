class_name BagView
extends CampView
## What the company carries (Cole, 2026-12-24: "everyone sitting at the camp with their colored blankets with their gear on them"): the company round its fire, or between two rooms round its lantern, each with
## their own things on a cloth of their colour, the satchel in the middle, what is spare before it, belt, runes, stores and relics beside it. It takes the place of the old sheet "The Company" (RunUI.show_roster).
##
## A thing is taken up (a press, or press and drag) and goes with the pointer; pressed on a hero, on a place of theirs or on the satchel it goes there. While it is held, every place it could go to says what would change.
## A hero pressed: the eye leans over the blanket, their deck is laid out as cards, their talents and wounds beside it. Runes are only shown: they are hammered in at the forge.
##
## Taking up, pointing, turning the satchel over and looking at a deck are each player's own and touch nothing. Only what changes the run (_deed) goes through RunUI's acts, so in co-op it reaches every machine,
## and only from the player whose hero it is. Off: the setting "bag_view" false, or --old-bag.

const LIVE := true                      # passed by the reviewer on 2026-12-24 (B+). "bag_view": false in settings.json, or --old-bag: the old sheet
const UP := 85.0                        # the whole scene lies this much higher than the camp's
const PER := 10                         # so many spare things lie out at once; the rest wait in the satchel
const CLOTH_X := [191.0, 547.0, 1052.0, 1408.0]         # the middle of each cloth
const AT := {"weapon": Vector2(-72, 502), "armor": Vector2(86, 502), "trinket1": Vector2(-72, 632), "trinket2": Vector2(86, 632)}      # the middle of each place
## Two of the company rest standing. The seats lie higher here than at the camp, so these are drawn smaller, by their feet, until their heads are in the picture.
const STANDS := {"rest_billman": 0.87, "rest_elementalist__prismatic": 0.77}
const SPOT := Vector2(156, 128)         # how large a place is to the pointer
const SATCHEL := Vector2(800, 636)
const RARITY := {"C": Color("f3e8cb"), "U": Color("b9cdf2"), "R": Color("f0c672")}
const RARE := {"C": "common", "U": "uncommon", "R": "rare"}
const BACK := Color(0.42, 0.42, 0.46)     # out of the light while something is held
const GOOD := Color("a9d48a")
## How far each thing leans as it lies: its settings lie with it.
const LEANS := {"w_gatebreaker": -40.0, "w_stormglass_blade": -26.0, "w_widowmaker": -30.0, "w_drowned_sceptre": -34.0, "w_prism_rod": -34.0, "w_seers_lens": -38.0, "w_coffin_nail": 28.0, "t_eel_tooth": -38.0, "a_pilgrim_robes": 5.0, "w_witch_skull": -6.0,
	"a_shroud": 3.0, "t_grave_moss": 6.0}
const METAL := ["a_brigandine", "a_hauberk", "a_thorned_mail", "a_saints_plate", "w_rusted_mace", "w_templar_hammer", "w_gatebreaker", "w_notched_rapier", "w_stormglass_blade", "w_widowmaker", "w_coffin_nail", "w_astrolabe",
	"w_brass_alembic", "w_drowned_sceptre", "w_seers_lens", "w_hedge_bill", "w_long_bill", "w_gate_hook", "w_witch_finders_bow", "w_tin_ewer", "w_empty_monstrance", "t_kings_ring", "t_rosary"]
const WORDS := [["max_hp", "max HP"], ["hp", "HP"], ["armor", "Armor"], ["might", "Might"], ["grit", "Grit"], ["block", "Block"], ["ward", "Ward"], ["dodge", "Dodge"], ["momentum", "Momentum"], ["focus", "Focus"], ["riposte", "Riposte"],
	["thorns", "Thorns"], ["regen", "Regen"], ["draw", "extra draw"], ["energy", "vigour"], ["front_block", "Block in front"], ["spanned", "Spanned"],
	["shot_pierce", "first Shot's Pierce"], ["held", "held"], ["stress_res", "stress"]]

static var _bag := {}

var back := Callable()                  # where "Back" goes
var back_word := "Back to the map"
var page := 0
var held := {}                          # what is taken up: {it, hero (its place in Run.r.heroes, -1 the satchel), slot, node}
var leaf := -1                          # whose deck is laid out, a place in Run.r.heroes; -1 nobody's
var own: Array = []                     # what lies there of the company's gear: {it, node, spot: stage px, k}
var pane: Control                       # what is written now is written on this: `base` or `sheet`
var base: Control
var sheet: Control
var spare: Control                      # the spare things' words, written anew when the satchel is turned over
var aside: Control                      # belt, runes, stores, relics: they step back while a thing is held
var aims: Array = []                  # {kind: "slot", "hero", "bag", "spare"; hero, slot, it, rect, btn, said: Control, ring: CampThing}
var seat_of := {}                       # place in Run.r.heroes -> place in seats
var give: Array = []                    # the act of each hero's player (co-op: checked by who presses it)
var _rest: Array = []                   # everything else that lies there: CampThing
var _flat_of := {}
var _hint: Control
var _line: Label
var _into: Label
var _quiet := Vector2(-999, -999)       # where the pointer was when a deed was done: nothing is told there until it has moved
var _ptr := Vector2.ZERO
var _grab := {}                         # a press that may become a drag: {place, at}
var _dragged := false
var _over_now := {}
var _swallow := 0                       # frame of a drop: the button's own "pressed" of the same press is not another one
var _names := {}                        # hero -> their name's label

static func wanted() -> bool:
	var a := OS.get_cmdline_user_args()
	if a.has("--old-bag") or not (bool(UiStyle.settings.get("bag_view", LIVE)) or a.has("--bag")) or Run.r.is_empty() or Run.living().is_empty():
		return false
	return CampScene.table().has("blanket_wide") and not bag_table().is_empty()

## What tools/art/bag_set.py drew, laid beside the camp's own things.
static func bag_table() -> Dictionary:
	if _bag.is_empty():
		_bag = Lighting._json(DIR + "bag.json")
		for k in _bag:
			CampScene.table()[k] = _bag[k]
	return _bag

## The company's things laid out: a new view, or the one that is open drawn again.
static func open(run_ui: RunUI, back_to: Callable, at_camp: bool) -> BagView:
	var v := run_ui.camp as BagView if run_ui.camp is BagView else null
	if v == null or not is_instance_valid(v) or v.is_queued_for_deletion():
		if run_ui.camp != null and is_instance_valid(run_ui.camp):
			run_ui.camp.leave()
		v = BagView.new()
		v.ui = run_ui
		v.kind = "bag"
		v.lift = UP
		v.wide = true
		run_ui.add_child(v)
		run_ui.move_child(v, 0)
		run_ui.camp = v
		run_ui.visible = true
		var w: Dictionary = CampView.places().get(String(Run.r.get("world", "drowned")), {})
		var room_ := String(w.way.room) if at_camp and w.has("way") else ""
		if CampScene.there(room_):
			v.pitch(room_)
		else:
			v.pitch_lantern(here())
			v._into_the_dark()
		v._sit_down()
		if DisplayServer.get_name() != "headless":
			v.modulate.a = 0.0
			v.create_tween().tween_property(v, "modulate:a", 1.0, 0.15 if TableView.still_eye() else 0.35)
	v.back = back_to
	v.back_word = "Back to the camp" if at_camp else "Back to the map"
	v.lay_out()
	return v

## The room the company stands in, as it was fought in; before the first fight, and where there was none, one of this world's own. Never asks Run.room_for for a room not yet drawn: that would draw one.
static func here() -> String:
	var n: Dictionary = Run.node(String(Run.r.get("at", "")))
	if n.has("room") and int(n.room) >= 0 and int(n.room) < Data.ENCOUNTERS.size() and String(Data.ENCOUNTERS[int(n.room)].tier) != "boss":      # a ruler's fight ends the descent: nobody sits down there
		var r := String(Data.ENCOUNTERS[int(n.room)].get("room", ""))
		if ResourceLoader.exists("res://assets/art/rooms/%s_far.webp" % r):
			return r
	var all: Array = Data.WORLDS[Run.r.get("world", "drowned")].rooms.filter(func(q): return ResourceLoader.exists("res://assets/art/rooms/%s_far.webp" % q))
	return "nave" if all.is_empty() else String(all[int(n.get("layer", 0)) % all.size()])

## In a wide window the room goes on to both sides and is lost in the dark, without a seam, and so does its floor beside the mat.
func _into_the_dark() -> void:
	for c in ground.get_children():
		if c is MeshInstance2D and c.modulate.r < 0.5:
			c.modulate = Color(0.80, 0.80, 0.82)
	for q in [[Rect2(1560, -130, 460, 1260), Vector2(0, 0), Vector2(1, 0), 0.94], [Rect2(-420, -130, 460, 1260), Vector2(1, 0), Vector2(0, 0), 0.94], [Rect2(-420, 440, 2440, 126), Vector2(0, 0), Vector2(0, 1), 1.0]]:
		var gr := Gradient.new()
		gr.set_color(0, Color(0.02, 0.018, 0.02, 0.0))
		gr.set_color(1, Color(0.02, 0.018, 0.02, q[3]))
		var gt := GradientTexture2D.new()
		gt.gradient = gr
		gt.fill_from = q[1]
		gt.fill_to = q[2]
		var t := TextureRect.new()
		t.texture = gt
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.position = q[0].position
		t.size = q[0].size
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.set_meta("no_flair", true)
		ground.add_child(t)

func _sit_down() -> void:
	sit(Run.living())
	for s in seats:
		var k: float = STANDS.get(s.key, 1.0)
		s.pic.scale *= k
		s.wide *= k
		s.top *= k
	_flat_of = {}
	for i in seats.size():
		spread(i)
		if not lamp:                       # so close to the fire the dyes would shout
			var c: CanvasItem = cloths["cloth_%d" % spots[i]]
			c.self_modulate = Color(c.self_modulate.r * 0.76, c.self_modulate.g * 0.76, c.self_modulate.b * 0.76)

func leave() -> void:
	held = {}
	super.leave()

# ================================================================== the words
func _w(t: String, at: Vector2, fs: int, f: FontFile, col := CREAM, al := HORIZONTAL_ALIGNMENT_CENTER, w := 360.0) -> Label:
	return _on_cloth(say(t, at, fs, f, col, al, pane, w), at)

func _cloth_top() -> float:
	return 440.0

func _gloom(c: Vector2, sz: Vector2, a := 0.7) -> void:
	super._gloom(c, sz, a)
	_onto(ui.screen.get_child(-1))

func _onto(n: Node) -> void:
	if n.get_parent() != pane:
		n.get_parent().remove_child(n)
		pane.add_child(n)

static func _wide(t: String, fs: int, f: FontFile) -> float:
	return f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x

## A name that fits: whole; else without its " of ..."; else smaller; else its last word.
static func fit(t: String, w: float, fs: int, least: int, f: FontFile) -> Array:
	for q in [t, t.get_slice(" of ", 0)]:
		for s in range(fs, maxi(least, fs - 3) - 1, -1):
			if _wide(q, s, f) <= w:
				return [q, s]
	var words := t.get_slice(" of ", 0).split(" ")
	for i in range(1, words.size()):
		var q := " ".join(words.slice(i))
		if q.length() < 4:        # "Bow" names nothing: the whole name in two lines, "Witch-Finder's / Bow"
			q = " ".join(words.slice(0, i)) + "\n" + q
		for s in range(fs, least - 1, -1):
			if _wide(q.get_slice("\n", 0), s, f) <= w:
				return [q, s]
	return [words[-1], least]

func _named(t: String, at: Vector2, w: float, fs: int, least: int, col := CREAM) -> Label:
	var q := fit(t, w, fs, least, UiStyle.font_sc)
	var l := _w(q[0], at + Vector2(0, (fs - int(q[1])) * 0.5 - (3.0 if "\n" in q[0] else 0.0)), q[1], UiStyle.font_sc, col, HORIZONTAL_ALIGNMENT_CENTER, w + 30.0)
	if "\n" in q[0]:
		l.add_theme_constant_override("line_spacing", -9)
	return l

static func count_word(n: int) -> String:
	return ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] if n <= 12 else str(n)

static func first(h: Dictionary) -> String:
	return String(h.name).get_slice(" ", 0)

static func calling(h: Dictionary) -> String:
	return String(Data.HEROES[h.key].subclasses[h.subclass]) if String(h.get("subclass", "")) != "" else String(Data.HEROES[h.key].name)

# ================================================================== what a thing would change
## What this hero's figures become with `it` ({}: nothing) in that place: [[word, before, after, better]], only what changes.
static func change(h: Dictionary, slot: String, it: Dictionary) -> Array:
	var g := h.duplicate()
	g.gear = h.gear.duplicate()
	g.gear[slot] = it
	var a := figures(h)
	var b := figures(g)
	b.hp = mini(int(h.hp), int(b.max_hp))
	var out := []
	for w in WORDS:
		var x := int(a.get(w[0], 0))
		var y := int(b.get(w[0], 0))
		if x != y:
			if w[0] == "stress_res":             # so much less stress: told as what comes off, "stress -20 → -30%"
				out.append([w[1], signed(-x), signed(-y) + "%", y > x])
			else:
				out.append([w[1], str(x), str(y), y > x])
	out.sort_custom(func(p, q): return p[3] and not q[3])      # the gains first
	return out

static func signed(n: int) -> String:
	return "0" if n == 0 else "%+d" % n

## A hero's bonuses in one line.
static func bonuses(h: Dictionary) -> String:
	var st := Run.stats(h)
	var b := []
	for k in WORDS:
		var n := int(st.get(k[0], 0))
		if n != 0 and k[0] != "max_hp":
			b.append("%s %s" % [k[1], signed(-n) + "%" if k[0] == "stress_res" else signed(n)])
	return ", ".join(b)

static func figures(h: Dictionary) -> Dictionary:
	var s := Run.stats(h)
	s.max_hp = Run.max_hp(h)
	s.hp = int(h.hp)
	s.grit = Run.grit(h)
	s.armor = maxi(0, int(Data.HEROES[h.key].armor) + int(s.get("armor", 0)))
	return s

## Who here can use it, in words.
static func for_whom(it: Dictionary) -> String:
	var g: Dictionary = Run.C.gear[it.id]
	if g.cls == null:
		return "for anyone"
	var who_can := Run.living().filter(func(h): return h.key == g.cls).map(func(h): return first(h))
	if not who_can.is_empty():
		return "for " + " or ".join(who_can)
	var n := String(Data.HEROES[g.cls].name)
	return "for %s %s: none is here" % ["an" if n.left(1) in "AEIOU" else "a", n]

static func usable(it: Dictionary) -> bool:
	return Run.living().any(func(h): return Run.can_wear(h, it))

static func text_of(it: Dictionary) -> String:
	var t := String(Run.C.gear[it.id].text).trim_suffix(".")
	var tem := Abbey.temper_stats(it)
	for k in tem:
		t += ", %s: +%d %s" % [String(Abbey.item_name(it)).get_slice(" ", 0).to_lower(), int(tem[k]), "max HP" if k == "max_hp" else String(k).capitalize()]
	return t

## The same in the fewest words, runes and all: "+1 Might, 1 Momentum".
static func brief(it: Dictionary) -> String:
	var s := {}
	for d in [Run.C.gear[it.id].stats, Abbey.temper_stats(it)] + it.runes.map(func(k): return Run.C.runes[k].stats):
		for k in d:
			s[k] = int(s.get(k, 0)) + int(d[k])
	var out := []
	for w in WORDS:
		if int(s.get(w[0], 0)) != 0:
			match w[0]:
				"stress_res": out.append("%d%% less stress" % s[w[0]])
				"draw": out.append("%d more card%s" % [s[w[0]], "" if s[w[0]] == 1 else "s"])
				"dodge": out.append("Dodge")
				"spanned": out.append("Spanned")
				"shot_pierce": out.append("first Shot Pierce +%d" % s[w[0]])
				"max_hp", "armor", "might", "grit", "energy": out.append("%+d %s" % [s[w[0]], w[1]])
				_: out.append("%d %s" % [s[w[0]], w[1]])
	return ", ".join(out)

## Broken between two things it does, never inside one.
static func in_lines(t: String, fs: int, w: float) -> String:
	var line := ""
	var out := ""
	for q in t.split(", "):
		var next: String = q if line == "" else line + ", " + q
		if line != "" and _wide(next + ",", fs, UiStyle.font_it) > w:
			out += line + ",\n"
			next = q
		line = next
	return out + line

# ================================================================== laying it out
func lay_out() -> void:
	var was_leaf := leaf
	if seats.size() != Run.living().size() or range(seats.size()).any(func(i): return not is_same(seats[i].hero, Run.living()[i])):
		if range(mini(seats.size(), Run.living().size())).any(func(i): return CampSeat.rig_of(Run.living()[i]) != seats[i].key) or seats.size() != Run.living().size():
			clear_cloth()
			_sit_down()
		else:
			for i in seats.size():
				seats[i].hero = Run.living()[i]
	_step(1)
	_grab = {}
	_dragged = false
	_over_now = {}
	aims = []
	give = []
	_hint = null
	base = _layer_of("base")
	sheet = _layer_of("sheet")
	pane = base
	for t in _rest:
		take(t)
	_rest = []
	seat_of = {}
	_names = {}
	for i in Run.r.heroes.size():
		var k := Run.living().find(Run.r.heroes[i])
		if not Run.r.heroes[i].dead:
			for q in Run.living().size():
				if is_same(Run.living()[q], Run.r.heroes[i]):
					k = q
			seat_of[i] = k
		ui.who = ui._owner(Run.r.heroes[i])
		give.append(ui._act1(func(a): _deed(i, a), "bag:%d" % i))
	ui.who = 1
	_top()
	var want := []                        # the company's gear: [it, stage px, size]
	for i in Run.r.heroes.size():
		_hero(i, want)
	_satchel(want)
	aside = _layer_of("aside")
	ui.screen.remove_child(aside)
	base.add_child(aside)
	pane = aside
	_belt()
	_runes()
	_stores()
	_relics()
	pane = base
	_line = _w("", Vector2(800, 966), 19, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, 900.0)
	_line.z_index = 12
	var was: int = ui.who
	ui.who = 1
	var l := _link(back_word, Vector2(1322, 944), back)
	ui.who = was
	_onto(l)
	_settle(want)
	if not held.is_empty():              # somebody else's press redrew the screen while this player held a thing: it stays in the hand if it still is where it was
		_still_held()
	leaf = -1
	if was_leaf >= 0 and seat_of.has(was_leaf):
		_open_leaf(was_leaf, true)
	elif u != 0.0:
		lean(0.0, Callable(), true)
	_mood()

func _layer_of(n: String) -> Control:
	var c := Control.new()
	c.name = n
	c.size = Vector2(1600, 1000)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui.screen.add_child(c)
	return c

## A thing on the mat that is only shown: stage px as it is seen.
func _lay(id: String, at: Vector2, k := 1.0, turn := 0.0) -> CampThing:
	var t := put(id, at, false, k, turn)
	_rest.append(t)
	return t

## The same with its picture's middle there, as large as fits into `room_`.
func _centred(id: String, mid: Vector2, room_: Vector2, most: float, turn := 0.0) -> CampThing:
	var d: Dictionary = CampScene.table().get(id if CampScene.table().has(id) else "far_" + id, {"o": [-62, -62], "w": [124, 124]})
	var k := minf(minf(room_.x / float(d.w[0]), room_.y / float(d.w[1])), most)
	return _lay(id, mid - ((Vector2(d.o[0], d.o[1]) + Vector2(d.w[0], d.w[1]) * 0.5) * k).rotated(deg_to_rad(turn)), k, turn)

## Belt, relic cloth: flat on the mat, seen from the fire's side.
func _lay_flat(id: String) -> void:
	if _flat_of.has(id) and is_instance_valid(_flat_of[id]):
		_flat_of[id].visible = true
		return
	if not bag_table().has(id):
		return
	var b: Array = bag_table()[id]
	_flat_of[id] = _flat(blanket, load(DIR + id + ".webp"), Rect2(b[0], b[1], b[2], b[3]), far, _whole, true)
	_light_on_top()
	see(u)

## What they are about, over the lantern's light: the commission, the world, the doom.
func _top() -> void:
	var what: String = Run.shape().name
	if Run.shape_id() == "hunt" and Data.ENEMIES.has(String(Run.r.get("commission", ""))):
		what += ": " + Data.ENEMIES[Run.r.commission].name
	_gloom(Vector2(800, 36), Vector2(1100, 190), 0.55)
	_w(what, Vector2(800, 8), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, 700.0)
	_w(Run.world_name() + ("  ·  " + EndlessUi.where() if Endless.on() else ("  ·  second descent" if Run.pressed_on() else "")) + "  ·  doom %d (level %d)" % [int(Run.r.doom), Run.doom_level()], Vector2(800, 38), 18, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_CENTER, 800.0)
	var more := []
	if int(Run.r.supplies.light) <= 0:
		more.append("darkness: foes +1 Might")
	if Run.shape().has("pilgrim"):
		more.append("pilgrim heart %d of %d" % [int(Run.r.pilgrim), int(Run.shape().pilgrim)])
	if not more.is_empty():
		_w("  ·  ".join(more), Vector2(800, 62), 18, UiStyle.font_it, RED if int(Run.r.supplies.light) <= 0 else SOFT, HORIZONTAL_ALIGNMENT_CENTER, 800.0)

# ------------------------------------------------------------------ one of the company
func _hero(i: int, want: Array) -> void:
	var h: Dictionary = Run.r.heroes[i]
	if h.dead:
		var free := range(4).filter(func(q): return not spots.has(q))
		for q in Run.r.heroes.slice(0, i):
			if q.dead and not free.is_empty():
				free.pop_front()
		if not free.is_empty():
			var x_: float = CLOTH_X[free[0]]
			_gloom(Vector2(x_, 388), Vector2(420, 110), 0.7)
			_w(String(h.name), Vector2(x_, 366), 23, UiStyle.font_sc, SOFT)
			_w("dead", Vector2(x_, 392), 19, UiStyle.font_it, RED)
			if Run.SLOTS.any(func(q): return not h.gear[q].is_empty()):       # as Abbey.return_home has it: what they wore stays theirs and comes home with them
				_w("Their gear stays with them.", Vector2(x_, 566), 20, UiStyle.font_it, SOFT)
		return
	var s: int = seat_of[i]
	var cx: float = CLOTH_X[spots[s]]
	# the name, the wound under it, and the two ampoules: one block over their cloth
	var hurt := wounds(h)
	var sub := hurt if hurt != "" else "level %d" % int(h.level)
	var w := minf(150.0, maxf(_wide(first(h), 24, UiStyle.font_sc), _wide(sub, 17, UiStyle.font_it)) + 4.0)
	var all := w + 12.0 + 164.0
	var x: float = cx - all * 0.5
	if spots[s] == 1:                      # never into the fire's stones
		x = minf(x, 662.0 - all)
	elif spots[s] == 2:
		x = maxf(x, 943.0)
	_gloom(Vector2(x + all * 0.5, 388), Vector2(all * 1.6, 104), 0.84)
	var nm := _w(first(h), Vector2(x + w, 362), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_RIGHT, w)
	nm.clip_text = true
	_names[i] = nm
	var sl := _w(sub, Vector2(x + w, 388), 17, UiStyle.font_it, RED if hurt != "" else SOFT, HORIZONTAL_ALIGNMENT_RIGHT, w)
	sl.clip_text = true
	ampoules(h, Vector2(x + w + 8.0, 360), pane)
	# pressed, they show their cards; with a thing in the hand, they are given it
	var seat: CampSeat = seats[s]
	var at := place_of(s)
	var r := Rect2(at.x - seat.wide.x, at.y - minf(seat.top, 330.0), seat.wide.x + seat.wide.y, minf(seat.top, 330.0) + 8.0).merge(Rect2(x, 362, all, 48)).intersection(Rect2(-60, 0, 1720, 420))
	var b := _spot(String(h.name), r, func(): _press_hero(i))
	aims.append({"kind": "hero", "hero": i, "slot": "", "it": {}, "rect": r, "btn": b})
	# their four aims
	for slot in Run.SLOTS:
		var it: Dictionary = h.gear[slot]
		var p: Vector2 = Vector2(cx, 0) + AT[slot]
		var ring := _lay("nothing", p)
		ring.shade.texture = null
		var rr := Rect2(p.x - SPOT.x * 0.5, p.y - 56.0, SPOT.x, SPOT.y)
		var q := {"kind": "slot", "hero": i, "slot": slot, "it": it, "rect": rr, "ring": ring}
		if not it.is_empty():
			want.append(_fits(it, p, Vector2(142, 96), 1.05))
			q.name = _named(Abbey.item_name(it), Vector2(p.x, p.y + 42.0), 150.0, 20, 16, RARITY[Run.C.gear[it.id].rarity])
		else:
			q.name = _w({"weapon": "no weapon", "armor": "no armor"}.get(slot, "free"), Vector2(p.x, p.y - 13.0), 18, UiStyle.font_it, Color(SOFT, 0.85), HORIZONTAL_ALIGNMENT_CENTER, 150.0)
		q.btn = _spot(String(Abbey.item_name(it)) if not it.is_empty() else "%s, %s" % [first(h), slot], rr, func(): _press_place(q))
		aims.append(q)

## [it, stage px, size]: the piece with its picture's middle there, as large as fits.
func _fits(it: Dictionary, mid: Vector2, room_: Vector2, most: float) -> Array:
	var d: Dictionary = CampScene.table().get("far_" + String(it.id), {"o": [-62, -62], "w": [124, 124]})
	var k := minf(minf(room_.x / float(d.w[0]), room_.y / float(d.w[1])), most)
	return [it, mid - (Vector2(d.o[0], d.o[1]) + Vector2(d.w[0], d.w[1]) * 0.5) * k, k]

## The settings a thing has, on the thing itself, and the runes hammered into them (where: CampView.SOCKET_AT, as at the forge).
func _sockets(t: CampThing, it: Dictionary) -> void:
	for c in t.get_children():
		if c.has_meta("socket"):
			c.queue_free()
	var at_: Array = SOCKET_AT.get(it.id, [])
	for k in maxi(Abbey.sockets(it), it.runes.size()):
		var f: Array = at_[k] if k < at_.size() else [0.3 + 0.28 * k, 0.74]
		var p := t.box.position + t.box.size * Vector2(f[0], f[1])
		var turn: float = f[2] if f.size() > 2 else float(LEANS.get(it.id, 0.0))
		var big: float = f[3] if f.size() > 3 else 1.0
		_set_on(t, "near_socket", p, 22.0 * big, 1.0 if k < it.runes.size() else 1.5, turn)
		if k < it.runes.size():
			_set_on(t, "far_" + String(it.runes[k]), p, 23.0 * big, 1.0, turn)

func _set_on(t: CampThing, id: String, p: Vector2, high: float, bright: float, turn: float) -> void:
	if not ResourceLoader.exists(DIR + id + ".webp"):
		return
	var o := Sprite2D.new()
	o.texture = load(DIR + id + ".webp")
	o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	o.scale = Vector2.ONE * high / o.texture.get_size().y
	o.position = p
	o.rotation_degrees = turn
	o.set_meta("socket", bright)
	t.add_child(o)

## An unseen button of this player's own: nothing is sent when it is pressed. The others see in co-op where the pointer stands.
func _spot(text: String, r: Rect2, cb: Callable, shared := true) -> Button:
	var b := Button.new()
	b.text = text
	b.position = r.position
	b.size = r.size
	b.focus_mode = Control.FOCUS_NONE
	_clear(b)
	b.set_meta("sfx_press", "")
	b.clip_text = true
	pane.add_child(b)
	b.pressed.connect(func():
		if Engine.get_process_frames() - _swallow > 2:
			cb.call())
	if shared:
		ui._share_hover(b)
	return b

# ------------------------------------------------------------------ what is spare
func pages() -> int:
	return maxi(1, ceili(float(Run.r.stash.size()) / PER))

func _satchel(want: Array) -> void:
	page = clampi(page, 0, pages() - 1)
	spare = _layer_of("spare")
	ui.screen.remove_child(spare)
	base.add_child(spare)
	base.move_child(spare, 0)
	pane = spare
	var sat := _lay("satchel_full" if not Run.r.stash.is_empty() else "satchel", SATCHEL, 1.08)
	sat.set_meta("bag", true)
	var n: int = Run.r.stash.size()
	var rr := Rect2(716, 492, 168, 210)
	var q := {"kind": "bag", "hero": -1, "slot": "", "it": {}, "rect": rr, "thing": sat}
	q.btn = _spot("The satchel", rr, _press_bag, false)
	aims.append(q)
	if n == 0:
		_w("nothing spare", Vector2(800, 690), 18, UiStyle.font_it, Color(SOFT, 0.85))
	elif pages() > 1:
		var left := n - mini(n, (page + 1) * PER)       # what comes next: the rest, or the first ones again
		var tx := "%s more" % count_word(left) if left > 0 else "the first ten"
		var w_ := _wide(tx, 22, UiStyle.font_it) + 36.0
		var l := _spot(tx, Rect2(800.0 - w_ * 0.5, 682, w_, 30), _press_bag, false)
		_word_button(l, 22, GILT)
		l.clip_text = false
		l.alignment = HORIZONTAL_ALIGNMENT_LEFT
		l.icon = load("res://assets/art/ui/ink/hand_l.png")
		l.add_theme_constant_override("icon_max_width", 28)
		l.add_theme_color_override("icon_normal_color", GILT)
		l.add_theme_color_override("icon_hover_color", Color("ffe6a8"))
	var here_: Array = Run.r.stash.slice(page * PER, (page + 1) * PER)
	var m := here_.size()
	for k in m:
		var it: Dictionary = here_[k]
		var g: Dictionary = Run.C.gear[it.id]
		var no := not usable(it)
		var p := spare_at(k, m)
		var big := m <= 4
		var step := minf(230.0, 760.0 / m) if big else 156.0
		want.append(_fits(it, p, Vector2(minf(step, 200.0) - 6.0, 118.0) if big else Vector2(138, 80), 1.28 if big else 1.0))
		var ws := []
		var nm := _named(Abbey.item_name(it), Vector2(p.x, p.y + (64.0 if big else 41.0)), step - 6.0, 22 if big else 19, 16, RARITY[g.rarity])
		if big:
			var tx := _w(in_lines(brief(it), 18, step - 16.0), Vector2(p.x, p.y + 90.0), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, step - 14.0)
			tx.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			tx.add_theme_constant_override("line_spacing", -4)
			tx.size.x = step - 14.0
			ws = [tx]
			ws.append(_w(for_whom(it), Vector2(p.x, p.y + 90.0 + 21.0 * mini(tx.get_line_count(), 2)), 17, UiStyle.font_it, RED if no else SOFT, HORIZONTAL_ALIGNMENT_CENTER, step + 20.0))
		var r2 := Rect2(p.x - minf(step, 176.0) * 0.5, p.y - (62.0 if big else 42.0), minf(step, 176.0), 200.0 if big else 104.0)
		var z := {"kind": "spare", "hero": -1, "slot": "", "it": it, "index": page * PER + k, "rect": r2, "name": nm, "words": ws}
		z.btn = _spot(Abbey.item_name(it), r2, func(): _press_place(z), false)
		aims.append(z)
	pane = base

## Where the k-th of m spare things lies.
static func spare_at(k: int, m: int) -> Vector2:
	if m <= 4:
		return Vector2(812.0 + (k - (m - 1) / 2.0) * minf(230.0, 760.0 / m), 780.0)
	if k < 5:
		return Vector2(502.0 + k * 156.0, 762.0)
	return Vector2(541.0 + (k - 5) * 156.0 - (39.0 if m == 10 else 0.0), 862.0)

# ------------------------------------------------------------------ what lies at the sides
func _belt() -> void:
	var most := clampi(Run.belt_max(), 1, 5)
	most = clampi(maxi(most, Run.r.belt.size()), 1, 5)
	for k in _flat_of:
		if String(k).begins_with("bag_belt") and is_instance_valid(_flat_of[k]):
			_flat_of[k].visible = false
	_lay_flat("bag_belt_%d" % most)
	_lay_flat("bag_relics")
	_w("belt", Vector2(46, 716), 18, UiStyle.font_sc, SOFT, HORIZONTAL_ALIGNMENT_LEFT, 200.0)
	var cell: float = {4: 74.0, 5: 64.0}.get(most, 88.0)
	for i in Run.r.belt.size():
		var id := String(Run.r.belt[i])
		var x: float = 84.0 + (i + 0.5) * cell
		_centred(id, Vector2(x, 764), Vector2(cell - 6.0, 62.0), 1.5, -6.0 + 8.0 * (i % 3))
		var nm := String(Data.CARDS[id].name)
		_named(short(nm) if most > 3 else nm, Vector2(x, 813), cell - 4.0, 16, 14)
		_look(nm, Rect2(x - cell * 0.5, 742, cell, 92), [String(Data.CARDS[id].get("text", "")), "a flask on the belt, for a fight"])
	if Run.r.belt.is_empty():
		_w("empty", Vector2(106, 717), 17, UiStyle.font_it, Color(SOFT, 0.8), HORIZONTAL_ALIGNMENT_LEFT, 200.0)

func _runes() -> void:
	var n := {}
	for r in Run.r.runes:
		n[r] = int(n.get(r, 0)) + 1
	var ks := n.keys()
	if ks.is_empty():
		_w("no runes in the pack", Vector2(46, 862), 17, UiStyle.font_it, Color(SOFT, 0.8), HORIZONTAL_ALIGNMENT_LEFT, 300.0)
		return
	var few := ks.size() <= 3
	var step := 84.0 if few else minf(84.0, 372.0 / ks.size())
	for i in ks.size():
		var x: float = 86.0 + i * step if few else 40.0 + (i + 0.5) * step
		_lay(ks[i], Vector2(x, 868), 1.35 if few else 1.1, [-6.0, 5.0, -3.0, 8.0][i % 4])
		var nm := String(Run.C.runes[ks[i]].name).trim_prefix("Rune of ").trim_prefix("the ")
		_named(nm, Vector2(x, 885 if few or i % 2 == 0 else 900), step - 2.0 if few else step * 1.7, 16, 14)
		if n[ks[i]] > 1:
			_w("×%d" % n[ks[i]], Vector2(x + 17.0, 838), 17, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, 40.0)
		_look(String(Run.C.runes[ks[i]].name), Rect2(x - step * 0.5, 838, step, 66), [String(Run.C.runes[ks[i]].text), "hammered into gear at the forge"])
	if few:
		_w("runes,\nfor the forge", Vector2(86.0 + ks.size() * step - 26.0, 850), 17, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_LEFT, 150.0).add_theme_constant_override("line_spacing", -4)

func _stores() -> void:
	var s: Dictionary = Run.r.supplies
	var rows := [["food", int(s.food), "food_2" if int(s.food) >= 4 else "food", "Two make a camp."], ["light", int(s.light), "light", "Each step takes some. In the dark every foe has +1 Might."], ["medicine", int(s.medicine), "medicine", "Treats an injury at a camp."],
		["tools", int(s.get("tools", 0)), "tools", "Mends the kit at a camp, opens some caches."], ["gold", int(Run.r.gold), "coins_gold", "For merchants, and the camp behind the guardian."]]
	var x := 54.0
	for i in rows.size():
		var q: Array = rows[i]
		if q[1] > 0:
			_centred(q[2], Vector2(x, 960), Vector2(62, 50), 1.0)
		_w(str(q[1]), Vector2(x + 33.0, 936), 22, UiStyle.font_sc, (GILT if q[0] == "gold" else CREAM) if q[1] > 0 else RED, HORIZONTAL_ALIGNMENT_LEFT, 60.0)
		_w(q[0], Vector2(x + 33.0, 959), 15, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_LEFT, 60.0)
		var ww := maxf(_wide(str(q[1]), 22, UiStyle.font_sc), _wide(q[0], 15, UiStyle.font_it))
		_look(q[0], Rect2(x - 34.0, 930, 70.0 + ww, 54), ["%d %s" % [q[1], q[0]], q[3]])
		x += 33.0 + ww + 44.0

func _relics() -> void:
	var rs: Array = Run.r.relics
	_w("relics, %d of %d" % [rs.size(), Run.relic_cap()], Vector2(1402, 724), 18, UiStyle.font_sc, SOFT)
	if rs.is_empty():
		_w("none yet", Vector2(1402, 810), 18, UiStyle.font_it, Color(SOFT, 0.8))
	var cols := 2 if rs.size() <= 4 else (3 if rs.size() <= 6 else (4 if rs.size() <= 8 else (5 if rs.size() <= 10 else (6 if rs.size() <= 12 else 7))))
	var step := 352.0 / cols
	for i in rs.size():
		var id := String(rs[i])
		var d: Dictionary = Run.C.relics[id]
		var x: float = 1402.0 + (i % cols - (cols - 1) / 2.0) * step
		var y := 784.0 + 92.0 * int(i / float(cols))
		_centred(id, Vector2(x, y - 14.0), Vector2(step - 6.0, 66.0 if cols > 4 else 78.0), 1.55)
		_named(short(String(d.name)), Vector2(x, y + 17.0), step - 4.0, 17, 13)
		_look(String(d.name), Rect2(x - step * 0.5, y - 46.0, step, 84), [String(d.text), "a relic: the whole company's"])

## One word for a relic, as they would call it among themselves.
static func short(n: String) -> String:
	var t := n.get_slice(" of ", 0).split(" ")
	return n.get_slice(" of ", 0) if t.size() < 2 or t[-1].length() < 3 else String(t[-1])

## Something that only tells what it is.
func _look(name_: String, r: Rect2, lines: Array) -> void:
	var c := _spot(name_, r, func(): pass, false)          # a button, so that the keys step to it as well
	c.mouse_default_cursor_shape = Control.CURSOR_ARROW
	c.mouse_entered.connect(func(): if held.is_empty(): _tell(r, name_, CREAM, lines))
	c.mouse_exited.connect(_untell)

# ================================================================== words at the thing
## What the pointed thing is, beside it: its name, then lines ([text, colour] or text).
func _tell(r: Rect2, name_: String, col: Color, lines: Array, fs := 18) -> void:
	_untell()
	var box := Panel.new()
	box.add_theme_stylebox_override("panel", UiStyle.note_theme().get_stylebox("panel", "TooltipPanel"))
	box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.z_index = 20
	box.set_meta("no_flair", true)
	pane.add_child(box)
	var all := [] if name_ == "" else [[name_, 22, UiStyle.font_sc, col]]
	for l in lines:
		if String(l if l is String else l[0]) != "":
			var figure: bool = fs > 18 and " → " in String(l if l is String else l[0])
			all.append([l if l is String else l[0], fs if figure else 18, UiStyle.font_sc if figure else UiStyle.font_it, CREAM if l is String else l[1]])
	var w := 60.0
	for q in all:
		w = maxf(w, minf(390.0, _wide(q[0], q[1], q[2])))
	var y := 11.0
	for q in all:
		var l := UiStyle.label(q[0], q[1], q[2], q[3])
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.add_theme_constant_override("line_spacing", -3)
		l.set_meta("no_flair", true)
		box.add_child(l)
		l.position = Vector2(22, y)
		l.size = Vector2(w + 4.0, 10)
		y += l.get_line_count() * (l.get_line_height() - 3.0) + 3.0
	box.size = Vector2(w + 48.0, y + 13.0)
	var p := Vector2(r.get_center().x - box.size.x * 0.5, r.position.y - box.size.y - 6.0)
	if r.end.y < 440.0:                    # one of the company: on their own cloth, not over a companion
		p = Vector2(r.get_center().x - box.size.x * 0.5, 416.0)
	elif p.y < 96.0:                       # no room over it: beside it, on the side of the fire
		p = Vector2(r.end.x + 8.0 if r.get_center().x < 800.0 else r.position.x - box.size.x - 8.0, clampf(r.get_center().y - box.size.y * 0.5, 96.0, 800.0))
	box.position = Vector2(clampf(p.x, 8.0, 1592.0 - box.size.x), p.y).round()
	_hint = box

func _untell() -> void:
	if _hint != null and is_instance_valid(_hint):
		_hint.queue_free()
	_hint = null

func _tell_place(q: Dictionary) -> void:
	if q.kind == "bag":
		var n: int = Run.r.stash.size()
		_tell(q.rect, "The satchel", CREAM, ["nothing spare in it" if n == 0 else "%d spare thing%s" % [n, "" if n == 1 else "s"], "%d to %d lie out: press it to turn over" % [page * PER + 1, mini(n, (page + 1) * PER)] if pages() > 1 else ""])
		return
	if q.kind == "hero":
		var h: Dictionary = Run.r.heroes[q.hero]
		var need: int = Run.C.xp_levels[mini(9, int(h.level))] if int(h.level) < 10 else 0
		_tell(q.rect, "%s, %s" % [h.name, calling(h)], GILT, ["level %d  ·  xp %d%s  ·  grit %d" % [int(h.level), int(h.xp), " of %d" % need if need > 0 else "", Run.grit(h)], bonuses(h),
			[", ".join(h.injuries.map(func(k): return "%s (%s)" % [Run.C.injuries[k].name, String(Run.C.injuries[k].text).trim_suffix(".")])), RED], ["press: their %d cards and their talents" % Run.full_deck(h).size(), SOFT]])
		return
	var it: Dictionary = q.it
	if it.is_empty():
		_tell(q.rect, {"weapon": "No weapon", "armor": "No armor"}.get(q.slot, "A free place"), SOFT, ["Gear comes from spoils, caches and merchants."])
		return
	var g: Dictionary = Run.C.gear[it.id]
	var ls := [text_of(it) + "."]
	for r in it.runes:
		ls.append("%s: %s" % [Run.C.runes[r].name, Run.C.runes[r].text])
	var open := Abbey.sockets(it) - int(it.runes.size())
	if open > 0:
		ls.append(["%d open socket%s, for the forge" % [open, "" if open == 1 else "s"], SOFT])
	ls.append(["%s  ·  %s" % [RARE[g.rarity], for_whom(it)], RED if not usable(it) else SOFT])
	if q.kind == "slot" and not ui._may(ui._owner(Run.r.heroes[q.hero])):
		ls.append(["%s decides for %s" % [ui.main.coop.slot_name(ui._owner(Run.r.heroes[q.hero])), first(Run.r.heroes[q.hero])], SOFT])
	_tell(q.rect, Abbey.item_name(it), RARITY[g.rarity], ls)

## A line at the picture's foot: what could not be done, and why.
func murmur(t: String, col := CREAM) -> void:
	if not is_instance_valid(_line):
		return
	_line.text = t
	_line.add_theme_color_override("font_color", col)
	_line.modulate.a = 1.0
	var tw := _line.create_tween()
	tw.tween_interval(3.2)
	tw.tween_property(_line, "modulate:a", 0.0, 0.5)

# ================================================================== the hand
func _find(it: Dictionary) -> Dictionary:
	for q in own:
		if is_same(q.it, it):
			return q
	return {}

func _press_place(q: Dictionary) -> void:
	if held.is_empty():
		if not q.it.is_empty():
			_take_up(q)
		return
	if is_same(held.it, q.it):
		_put_back()
	elif q.kind == "spare":
		_put_back(true)
		_take_up(q)
	else:
		_give_to(q)

func _press_hero(i: int) -> void:
	if held.is_empty():
		_open_leaf(i)
	else:
		_give_to({"kind": "hero", "hero": i, "slot": ""})

func _press_bag() -> void:
	if held.is_empty():
		if pages() > 1:
			page = (page + 1) % pages()
			Sfx.play("hub.hero.select")
			_turn_over()
		else:
			murmur("Nothing spare." if Run.r.stash.is_empty() else "Everything spare lies out.", SOFT)
	else:
		_give_to({"kind": "bag"})

## Another page of the satchel is this player's own business: the same screen written again, without a new step (co-op counts those).
func _turn_over() -> void:
	var want := own.filter(func(q): return q.hero >= 0).map(func(q): return [q.it, q.spot, q.k])
	for q in aims.duplicate():
		if q.kind in ["spare", "bag"]:
			aims.erase(q)
	spare.queue_free()
	for t in _rest.duplicate():
		if t.has_meta("bag"):
			_rest.erase(t)
			take(t)
	_satchel(want)
	_over_now = {}
	_settle(want)
	_mood()

func _take_up(q: Dictionary) -> void:
	var o := _find(q.it)
	if o.is_empty():
		return
	if q.kind == "slot" and not ui._may(ui._owner(Run.r.heroes[q.hero])):
		_no("%s decides what %s wears." % [ui.main.coop.slot_name(ui._owner(Run.r.heroes[q.hero])), first(Run.r.heroes[q.hero])])
		return
	_untell()
	held = {"it": q.it, "hero": int(q.hero), "slot": String(q.slot), "own": o}
	_stop(o)
	o.node.z_index = 8
	o.node.set_meta("held", true)
	Sfx.play("ui.toggle")
	if not usable(q.it):
		murmur("%s is %s." % [Abbey.item_name(q.it), for_whom(q.it)], RED)
	_mood()
	_carry(1.0)

func _no(why: String) -> void:
	Sfx.play("ui.error")
	murmur(why, RED)

func _put_back(quiet := false) -> void:
	if held.is_empty():
		return
	var o: Dictionary = held.own
	held = {}
	if is_instance_valid(o.node):
		o.node.remove_meta("held")
		o.node.tint = Color.WHITE
		_glide(o, o.spot, o.k, 0.2, 10.0)
	if not quiet:
		Sfx.play("hub.hero.select", {"vol_db": -5.0})
	_unpreview()
	_mood()

## The thing in the hand goes there, if it may.
func _give_to(q: Dictionary) -> void:
	var it: Dictionary = held.it
	var from: int = held.hero
	if q.kind in ["bag", "spare"]:
		if from < 0:
			_put_back()
			return
		_send(from, {"op": "off", "slot": held.slot})
		return
	var i: int = q.hero
	if i == from:
		_put_back()
		return
	var why := why_not(i, String(q.get("slot", "")))
	if why != "":
		_no(why)
		return
	var h: Dictionary = Run.r.heroes[i]
	var to := Run.place_for(h, it, String(q.get("slot", "")))
	if from >= 0:
		_send(from, {"op": "hand", "slot": held.slot, "to": i, "to_slot": to})
	else:
		for k in Run.r.stash.size():
			if is_same(Run.r.stash[k], it):
				_send(i, {"op": "wear", "n": k, "slot": to})
				return

## Why the thing in the hand cannot go to that hero ("": it can).
func why_not(i: int, slot := "") -> String:
	var it: Dictionary = held.it
	var h: Dictionary = Run.r.heroes[i]
	var g: Dictionary = Run.C.gear[it.id]
	if h.dead:
		return "%s is dead." % first(h)
	if not Run.can_wear(h, it):
		var n := String(Data.HEROES[g.cls].name)
		return "%s cannot use %s: it is %s %s's." % [first(h), Abbey.item_name(it), "an" if n.left(1) in "AEIOU" else "a", n]
	var his: int = ui._owner(h)
	if held.hero < 0:
		if not ui._may(his):
			return "%s decides what %s wears." % [ui.main.coop.slot_name(his), first(h)]
	elif ui._owner(Run.r.heroes[held.hero]) != his and not h.gear[Run.place_for(h, it, slot)].is_empty():
		return "%s has no free place for it: %s would have to make one." % [first(h), ui.main.coop.slot_name(his)]
	return ""

func _send(i: int, a: Dictionary) -> void:
	if _grab.has("sent"):
		return
	_grab = {"sent": true}               # one press, one deed, until the screen is written again
	if ui._lock() and not ui.may_press(ui.tags.find("bag:%d" % i)):
		_grab = {}
		_put_back()
		return
	give[i].call(a)

## What is done, on every machine: `i` is the hero whose player pressed it.
func _deed(i: int, a: Dictionary) -> void:
	var h: Dictionary = Run.r.heroes[i]
	var goes := i
	var it := {}
	var did := ""
	match String(a.get("op", "")):
		"wear":
			var n := int(a.get("n", -1))
			if n >= 0 and n < Run.r.stash.size():
				it = Run.r.stash[n]
				did = Run.equip(h, it, String(a.get("slot", "")))
		"off":
			it = h.gear.get(String(a.get("slot", "")), {})
			did = Run.take_off(h, String(a.get("slot", "")))
			goes = -1
			if did != "" and ui._may(ui._owner(h)):
				page = pages() - 1         # where it lies now
		"hand":
			goes = clampi(int(a.get("to", 0)), 0, Run.r.heroes.size() - 1)
			var to: Dictionary = Run.r.heroes[goes]
			it = h.gear.get(String(a.get("slot", "")), {})
			var full: bool = not it.is_empty() and Run.can_wear(to, it) and not to.gear[Run.place_for(to, it, String(a.get("to_slot", "")))].is_empty()
			if not (full and ui._owner(to) != ui._owner(h)):      # another player's thing is never pushed out
				did = Run.hand_on(h, String(a.get("slot", "")), to, String(a.get("to_slot", "")))
	if did != "":
		Telemetry.event("bag", "%s %s" % [a.op, it.id])
	if not held.is_empty() and is_same(held.it, it):
		held.own.node.remove_meta("held")
		held.own.node.tint = Color.WHITE
		held = {}
	lay_out()
	if did == "":
		return
	murmur(did, SOFT)
	_quiet = _ptr
	Sfx.play("armor.gain" if METAL.has(it.id) else "hub.hero.select")
	if goes >= 0 and seat_of.has(goes):
		_react(int(seat_of[goes]))
	elif goes < 0:
		var sat := _rest.filter(func(t): return t.has_meta("bag"))
		if not sat.is_empty() and not TableView.still_eye():
			var s: CampThing = sat[0]
			var tw := create_tween()
			tw.tween_interval(0.16)
			tw.tween_property(s, "lift", 0.5, 0.07)
			tw.tween_property(s, "lift", 0.0, 0.12)

## They have it: a movement of their own, and the light finds them for a moment.
func _react(s: int) -> void:
	var c: CampSeat = seats[s]
	c.gesture()
	c.pic.self_modulate = Color(1.0, 1.0, 1.0)
	var tw := c.create_tween()
	tw.tween_property(c.pic, "self_modulate", Color(1.42, 1.32, 1.16), 0.12)
	tw.tween_property(c.pic, "self_modulate", Color.WHITE, 0.7)

## After a screen written anew by somebody else's press.
func _still_held() -> void:
	var q := {}
	for p in aims:
		if p.kind in ["slot", "spare"] and is_same(p.it, held.it):
			q = p
	var o := _find(held.it)
	if q.is_empty() or o.is_empty():
		held = {}
		return
	held = {"it": q.it, "hero": int(q.hero), "slot": String(q.slot), "own": o}
	_stop(o)
	o.node.z_index = 8
	o.node.set_meta("held", true)

# ================================================================== how things move
func _stop(o: Dictionary) -> void:
	if o.has("tw") and o.tw != null and o.tw.is_valid():
		o.tw.kill()

## Every piece of gear at its place: what is new comes out of the satchel, what is gone goes in, the rest goes over from where it lay.
func _settle(want: Array) -> void:
	var now: bool = own.is_empty()
	var keep := []
	for q in want:
		var o := _find(q[0])
		var hero := -1
		for i in Run.r.heroes.size():
			for s in Run.SLOTS:
				if is_same(Run.r.heroes[i].gear[s], q[0]):
					hero = i
		if o.is_empty():
			o = {"it": q[0], "node": put(String(q[0].id), q[1], false, q[2]), "spot": q[1], "k": q[2], "hero": hero}
			_sockets(o.node, q[0])
			if not now and not TableView.still_eye():
				o.node.position = SATCHEL + Vector2(0, -40)
				o.node.scale = Vector2.ONE * 0.4
				_glide(o, q[1], q[2], 0.26, 34.0)
		else:
			var moved: bool = (o.spot as Vector2).distance_to(q[1]) > 0.5 or absf(o.k - q[2]) > 0.001 or o.node.position.distance_to(q[1]) > 1.0
			o.spot = q[1]
			o.k = q[2]
			o.hero = hero
			if moved and not o.node.has_meta("held"):
				_glide(o, q[1], q[2], 0.30, 46.0)
		keep.append(o)
	for o in own:
		if not keep.any(func(k): return is_same(k, o)):
			_stop(o)
			laid.erase(o.node)
			var n: CampThing = o.node
			if TableView.still_eye():
				n.gone()
			else:
				n.shade.visible = false
				var tw := n.create_tween().set_parallel()
				tw.tween_property(n, "position", SATCHEL + Vector2(0, -40), 0.2).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
				tw.tween_property(n, "scale", n.scale * 0.4, 0.2)
				tw.tween_property(n, "modulate:a", 0.0, 0.08).set_delay(0.13)
				tw.chain().tween_callback(n.gone)
	own = keep

## A thing goes over to its place in an arc, its shadow under it, and settles.
func _glide(o: Dictionary, to: Vector2, k: float, dur: float, high: float) -> void:
	_stop(o)
	var t: CampThing = o.node
	var p0 := t.position
	var s0 := t.scale.x
	t.k = k
	t.at = place(to + Vector2(0, lift))
	var done := func():
		t.z_index = 0
		t.lift = 0.0
		t.see(eye)
		_show(t)
	if TableView.still_eye():
		done.call()
		return
	t.z_index = 8
	var s1 := k * eye.scale_at(t.at) / t.from.scale_at(t.at)
	var way := func(v: float):
		var e := 1.0 - pow(1.0 - v, 2.6)
		t.lift = sin(PI * e) * 1.2
		t.scale = Vector2.ONE * lerpf(s0, s1, e)
		t.position = p0.lerp(to, e) - Vector2(0, sin(PI * e) * high)
		t.shade.transform = Transform2D(t.rotation, t.scale, 0.0, p0.lerp(to, e)) * Transform2D(0.0, t.shade.get_meta("s"), 0.0, t.shade.get_meta("o"))
	o.tw = create_tween()
	o.tw.tween_method(way, 0.0, 1.0, dur)
	o.tw.tween_callback(done)

## A soft dark behind what is held, so that it stands off from whoever it is held before.
func _backing(t: CampThing, on: bool) -> void:
	var g := t.get_node_or_null("behind")
	if on and g == null:
		var d := Sprite2D.new()
		d.name = "behind"
		d.texture = load("res://assets/art/ui/shop/light.png")
		d.show_behind_parent = true
		d.position = t.box.position + t.box.size * 0.5
		d.scale = (t.box.size * 1.7 + Vector2(40, 40)) / d.texture.get_size()
		d.self_modulate = Color(0.02, 0.015, 0.02, 0.88)
		t.add_child(d)
		t.move_child(d, 0)
	elif not on and g != null:
		g.free()

## The thing in the hand goes with the pointer.
func _carry(quick: float) -> void:
	if held.is_empty() or not is_instance_valid(held.own.node):
		return
	var t: CampThing = held.own.node
	var to := Vector2(clampf(_ptr.x, 20.0, 1580.0), clampf(_ptr.y - 26.0, 60.0, 980.0))
	if _over_now.get("kind", "") == "slot":          # over a place it hangs above it, wherever the pointer is
		to = to.lerp((_over_now.rect as Rect2).position + Vector2(SPOT.x * 0.5, 44.0), 0.85)
	to -= (t.box.position + t.box.size * 0.5) * 1.45 * 0.9      # by its middle
	t.position = t.position.lerp(to, quick)
	t.scale = t.scale.lerp(Vector2.ONE * 1.45, quick)
	t.tint = Color(1.3, 1.26, 1.2)
	t.shade.transform = Transform2D(t.rotation, t.scale, 0.0, t.position + Vector2(9, 24)) * Transform2D(0.0, t.shade.get_meta("s"), 0.0, t.shade.get_meta("o"))

func _process(dt: float) -> void:
	super._process(dt)
	for o in own:                          # what is set in a thing is lit as the thing is
		for c in o.node.get_children():
			if c.has_meta("socket"):
				var b: float = c.get_meta("socket")
				c.modulate = Color(o.node.pic.modulate.r * b, o.node.pic.modulate.g * b, o.node.pic.modulate.b * b)
	for o in own:
		if is_instance_valid(o.node):
			_backing(o.node, not held.is_empty() and is_same(o, held.own))
	if not held.is_empty() and is_instance_valid(held.own.node):       # what is in the hand: its edge warm all round
		held.own.node._lit.set_shader_parameter("edge", 1.5)
	if u < 0.5 and leaf < 0:
		_point_at(_target())
	if not held.is_empty():
		_carry(1.0 if TableView.still_eye() else 1.0 - exp(-dt * 22.0))

func _target() -> Dictionary:
	for q in aims:                        # aims first, they lie before the figures
		if q.kind != "hero" and (q.rect as Rect2).has_point(_ptr):
			return q
	for q in aims:
		if q.kind == "hero" and (q.rect as Rect2).has_point(_ptr):
			return q
	if not held.is_empty() and Rect2(420, 704, 780, 290).has_point(_ptr):
		return aims.filter(func(q): return q.kind == "bag")[0]           # dropped among the spare things: into the satchel
	return {}

func _point_at(q: Dictionary) -> void:
	if is_same(q, _over_now) or (q.is_empty() and _over_now.is_empty()):
		return
	_leave_place(_over_now)
	_over_now = q
	if q.is_empty():
		return
	if held.is_empty():
		if _ptr.distance_to(_quiet) > 6.0:
			_tell_place(q)
			_quiet = Vector2(-999, -999)
		if q.kind == "hero":
			_names[q.hero].add_theme_color_override("font_color", GILT)
			seats[seat_of[q.hero]].pic.self_modulate = Color(1.14, 1.11, 1.06)
		elif q.kind == "bag":
			q.thing.raise(true)
		elif not q.it.is_empty():
			var o := _find(q.it)
			if not o.is_empty() and not (o.has("tw") and o.tw != null and o.tw.is_valid()):
				o.node.raise(true)
	else:
		_mood()
		if q.kind == "bag":
			q.thing.raise(true)

func _leave_place(q: Dictionary) -> void:
	if q.is_empty():
		return
	_untell()
	if not held.is_empty() and (_over_now.is_empty() or is_same(q, _over_now)):
		_over_now = {}
		_mood()
	if held.is_empty() and q.kind == "hero" and _names.has(q.hero) and is_instance_valid(_names[q.hero]):
		_names[q.hero].add_theme_color_override("font_color", CREAM)
		seats[seat_of[q.hero]].pic.self_modulate = Color.WHITE
	elif q.kind == "bag" and is_instance_valid(q.thing):
		q.thing.raise(false)
	elif q.get("it", {}).size() > 0:
		var o := _find(q.it)
		if not o.is_empty() and is_instance_valid(o.node) and not o.node.has_meta("held") and not (o.has("tw") and o.tw != null and o.tw.is_valid()):
			o.node.raise(false)

# ------------------------------------------------------------------ while something is held
## Who can use it is in the light, the rest steps back; every place it could go to says what would change.
func _mood() -> void:
	var it: Dictionary = held.get("it", {})
	var any := not it.is_empty()
	var over_: int = _over_now.get("hero", -1) if any else -1      # the one it is held over is in the light, the others back a little
	if over_ >= 0 and (over_ == held.hero or why_not(over_) != ""):
		over_ = -1
	for i in seat_of:
		var can: bool = not any or ((i == held.hero or why_not(i) == "") and (over_ < 0 or i == over_))
		seats[seat_of[i]].dim(0.0 if can else 0.85)
		var cl := cloths.get("cloth_%d" % spots[seat_of[i]]) as CanvasItem
		if cl != null:
			cl.modulate = Color(1, 1, 1, cl.modulate.a) if can else Color(0.5, 0.5, 0.52, cl.modulate.a)
		if _names.has(i):
			_names[i].add_theme_color_override("font_color", GILT if any and i == over_ else (CREAM if can else Color(SOFT, 0.5)))
	for q in aims:
		if q.kind == "slot":
			var out: bool = any and is_same(held.it, q.it)
			var can: bool = not any or q.hero == held.hero or why_not(q.hero) == ""
			var lit: bool = can and (over_ < 0 or q.hero == over_)
			if q.ring != null:
				q.ring.visible = q.it.is_empty() or out
				q.ring.tint = Color.WHITE
			if q.has("name") and is_instance_valid(q.name):
				q.name.modulate.a = (0.35 if out else 1.0) if lit else 0.5
			var o := _find(q.it) if not q.it.is_empty() else {}
			if not o.is_empty():
				o.node.set_meta("dull", not can)
				o.node.tint = Color.WHITE if lit else Color(0.55, 0.55, 0.58)
		elif q.kind == "spare":
			var o := _find(q.it)
			if not o.is_empty():
				o.node.set_meta("dull", not usable(q.it))
				o.node.tint = BACK if any and not is_same(held.it, q.it) else Color.WHITE
			for l in [q.name] + q.words:
				l.modulate.a = 0.45 if any and not is_same(held.it, q.it) else 1.0
	for t in _rest:
		if not t.has_meta("bag") and t.id != "nothing":
			t.tint = BACK if any else Color.WHITE
	aside.modulate.a = 0.5 if any else 1.0
	for k in _flat_of:
		if is_instance_valid(_flat_of[k]):
			_flat_of[k].self_modulate = Color(0.6, 0.6, 0.62) if any else Color.WHITE
	_preview()

func _unpreview() -> void:
	if not held.is_empty():
		_untell()
	for q in aims:
		if q.has("said") and is_instance_valid(q.said):
			q.said.queue_free()
			var o := _find(q.it) if not q.it.is_empty() else {}
			if not o.is_empty() and is_instance_valid(o.node):
				o.node.tint = Color.WHITE
		if q.has("name") and is_instance_valid(q.name):
			q.name.visible = true
		q.erase("said")
	if is_instance_valid(_into):
		_into.queue_free()

func _preview() -> void:
	_unpreview()
	if held.is_empty():
		return
	var it: Dictionary = held.it
	var kind_: String = Run.C.gear[it.id].slot
	if held.hero >= 0 and _over_now.get("kind", "") in ["bag", "spare"]:
		_into = say("into the satchel", Vector2(800, 688), 19, UiStyle.font_it, GILT, HORIZONTAL_ALIGNMENT_CENTER, base, 200.0)
		_into.z_index = 10
	for q in aims:
		if q.kind != "slot":
			continue
		var h: Dictionary = Run.r.heroes[q.hero]
		var over_it: bool = not _over_now.is_empty() and is_same(q, _over_now)
		if q.hero == held.hero and q.slot == held.slot:
			var back_ := {}                    # what would come back for it
			if not _over_now.is_empty() and _over_now.get("hero", -1) >= 0 and _over_now.hero != held.hero and why_not(_over_now.hero, _over_now.slot) == "":
				var o: Dictionary = Run.r.heroes[_over_now.hero]
				var old: Dictionary = o.gear[Run.place_for(o, it, _over_now.slot)]
				if not old.is_empty() and Run.can_wear(h, old):
					back_ = old
			_say_change(q, change(h, q.slot, back_), false)
			continue
		if q.hero == held.hero or not Run.can_wear(h, it) or not (String(q.slot).begins_with(kind_)):
			continue
		var goes := Run.place_for(h, it, String(_over_now.slot) if not _over_now.is_empty() and _over_now.get("hero", -1) == q.hero else "")
		if goes != q.slot or why_not(q.hero, q.slot) != "":
			continue
		var here_: bool = over_it or (not _over_now.is_empty() and _over_now.get("hero", -1) == q.hero)
		var ch := change(h, q.slot, it)
		_say_change(q, ch, here_)
		if here_:
			_say_all(q, h, ch)

## At a place it could go to: the change itself while it is short, else whether it is better or worse.
func _say_change(q: Dictionary, ch: Array, lit: bool) -> void:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.z_index = 7
	base.add_child(c)
	q.said = c
	var o := _find(q.it) if not q.it.is_empty() and not is_same(q.it, held.it) else {}
	if not o.is_empty():
		o.node.tint = Color(0.34, 0.34, 0.37)
	elif q.has("name") and q.it.is_empty():
		q.name.visible = false              # "free"
	if q.ring != null:
		q.ring.visible = true
		q.ring.tint = Color(2.2, 1.7, 0.95) if lit else Color(1.25, 1.12, 0.85)
	if lit:
		return
	var r: Rect2 = q.rect
	var mid := Vector2(r.get_center().x, r.position.y + 56.0)
	var g := TextureRect.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.size = Vector2(230, 150)
	g.position = mid - g.size * 0.5
	g.self_modulate = Color(0.03, 0.025, 0.03, 0.86)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.set_meta("no_flair", true)
	c.add_child(g)
	var good := ch.filter(func(w): return w[3]).size()
	var ls := ch.map(func(w): return ["%s  %s → %s" % [w[0], w[1], w[2]], GOOD if w[3] else RED])
	var long: bool = ls.any(func(q): return _wide(q[0], 18, UiStyle.font_sc) > 112.0)
	if ch.is_empty() or ch.size() > 2 or (ch.size() == 2 and long):
		var tx: String = "no change" if ch.is_empty() else ("better" if good == ch.size() else ("worse" if good == 0 else "mixed"))
		say(tx, mid - Vector2(0, 15), 20, UiStyle.font_it, SOFT if ch.is_empty() or (good > 0 and good < ch.size()) else (GOOD if good > 0 else RED), HORIZONTAL_ALIGNMENT_CENTER, c, 200.0)
		return
	if long:                                 # its word over its figures, inside the ring
		ls = [[ch[0][0], ls[0][1]], ["%s → %s" % [ch[0][1], ch[0][2]], ls[0][1]]]
	for k in ls.size():
		say(ls[k][0], mid + Vector2(0, (k - ls.size() * 0.5) * 22.0 - 3.0), 18 if ls.size() > 1 else 20, UiStyle.font_sc, ls[k][1], HORIZONTAL_ALIGNMENT_CENTER, c, 220.0)

## At the place it is held over: everything that would change, on a dark ground of its own beneath the thing.
func _say_all(q: Dictionary, h: Dictionary, ch: Array) -> void:
	var r: Rect2 = q.rect
	var ls := []
	for w in ch:
		ls.append(["%s  %s → %s" % [w[0], w[1], w[2]], GOOD if w[3] else RED])
	if ls.is_empty():
		ls.append(["nothing changes", SOFT])
	if not q.it.is_empty():
		var goes: String = "back to %s" % first(Run.r.heroes[held.hero]) if held.hero >= 0 and Run.can_wear(Run.r.heroes[held.hero], q.it) else "into the satchel"
		ls.append(["%s: %s" % [Abbey.item_name(q.it), goes], SOFT])
	_tell(r, "", GILT, ls, 21)               # whose it is stands lit above
	var aside_ := {1: 34.0, 2: -34.0}.get(spots[seat_of[q.hero]], 0.0) as float      # the two inner ones: over the satchel's side
	_hint.position = Vector2(clampf(r.get_center().x + aside_ - _hint.size.x * 0.5, 8.0, 1592.0 - _hint.size.x), r.position.y + 134.0).round()       # under the name of what lies there

# ================================================================== mouse, keys, gamepad
func _input(ev: InputEvent) -> void:
	super._input(ev)
	if ev is InputEventMouse:
		_ptr = (make_input_local(ev) as InputEventMouse).position
	if u >= 0.5 or leaf >= 0 or not is_visible_in_tree():
		return
	if ev is InputEventMouseMotion and not _grab.is_empty() and _grab.has("at") and _ptr.distance_to(_grab.at) > 12.0:
		var q: Dictionary = _grab.place
		_grab = {}
		if held.is_empty():
			_take_up(q)
			_dragged = not held.is_empty()
	elif ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		if ev.pressed:
			var q := _target()
			if held.is_empty() and not q.is_empty() and q.kind in ["slot", "spare"] and not q.it.is_empty() and not _covered():
				_grab = {"place": q, "at": _ptr}
		else:
			if not _grab.has("sent"):
				_grab = {}
			if _dragged:
				_dragged = false
				_swallow = Engine.get_process_frames()
				var q := _target()
				if q.is_empty():
					_put_back()
				else:
					_give_to(q)
	elif not held.is_empty() and ((ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_RIGHT and ev.pressed) or (ev is InputEventKey and ev.keycode == KEY_ESCAPE and ev.pressed)):
		get_viewport().set_input_as_handled()
		_dragged = false
		_put_back()

## Something of the game lies over this screen (the settings, a lesson).
func _covered() -> bool:
	var m := ui.main
	return m != null and KeyWalk_over(m)

static func KeyWalk_over(m: Node) -> bool:
	for c in m.get_children():
		if c is SettingsPanel and not c.is_queued_for_deletion():
			return true
	return false

# ================================================================== a hero's cards
func _open_leaf(i: int, now := false) -> void:
	if not seat_of.has(i):
		return
	var h: Dictionary = Run.r.heroes[i]
	_put_back(true)
	_leave_place(_over_now)
	_over_now = {}
	leaf = i
	sel = seat_of[i]
	for c in cards:
		if is_instance_valid(c):
			c.queue_free()
	cards = []
	for c in sheet.get_children():
		c.queue_free()
	base.visible = false
	sheet.visible = true
	pane = sheet
	take_all(true)
	clear_cloth("cloth_near")
	Telemetry.where("descent: roster, a deck")
	var ids := []
	var n := {}
	for cid in Run.full_deck(h):
		if not ids.has(cid):
			ids.append(cid)
		n[cid] = int(n.get(cid, 0)) + 1
	ids.sort_custom(func(x, y): return String(Data.CARDS[x].name) < String(Data.CARDS[y].name) if String(Data.CARDS[x].name) != String(Data.CARDS[y].name) else x < y)
	_about(h, Run.full_deck(h).size())
	_foot()
	_show_cards(ids, n)
	var l := _spot("Back to their things", Rect2(1296, 930, 290, 44), _shut_leaf, false)
	_word_button(l, 26)
	l.alignment = HORIZONTAL_ALIGNMENT_LEFT
	l.icon = load("res://assets/art/ui/ink/hand_l.png")
	l.add_theme_constant_override("icon_max_width", 34)
	l.add_theme_color_override("icon_normal_color", CREAM)
	l.add_theme_color_override("icon_hover_color", GILT)
	if now or is_equal_approx(u, 1.0):
		_painted(pane)
		lean(1.0, Callable(), true)
	else:
		Sfx.play("hub.hero.select")
		var s := sheet
		s.modulate.a = 0.0
		_painted(pane)
		lean(1.0, func():
			if is_instance_valid(s):
				s.create_tween().tween_property(s, "modulate:a", 1.0, 0.16))

## The others at the picture's foot, in the order they sit in: press one for their cards.
func _foot() -> void:
	var hs := Run.living()
	var order := range(hs.size())
	order.sort_custom(func(a, b): return spots[a] < spots[b])
	for n in order.size():
		var k: int = order[n]
		var h: Dictionary = hs[k]
		var x := 14.0 + 268.0 * n
		var mine := k == sel
		var o := TextureRect.new()
		o.texture = load("res://assets/art/ui/portraits/%s.png" % h.key)
		o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		o.size = Vector2(110, 132)
		o.position = Vector2(x, 874)
		o.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var fm := ShaderMaterial.new()
		fm.shader = load("res://shaders/foot_fade.gdshader")
		o.material = fm
		o.set_meta("no_flair", true)
		o.modulate = Color.WHITE if mine else Color(0.58, 0.56, 0.56)
		pane.add_child(o)
		var nq := fit(String(h.name), 144.0, 21, 17, UiStyle.font_sc)
		var nm := say(nq[0], Vector2(x + 112, 890 + (21 - nq[1])), nq[1], UiStyle.font_sc, GILT if mine else CREAM, HORIZONTAL_ALIGNMENT_LEFT, pane, 150.0)
		nm.clip_text = true
		ampoules(h, Vector2(x + 110, 919), pane)
		if not h.injuries.is_empty():
			say(wounds(h), Vector2(x + 112, 971), 16, UiStyle.font_it, RED, HORIZONTAL_ALIGNMENT_LEFT, pane, 160.0).clip_text = true
		if mine:
			continue
		var to: int = seat_of.keys().filter(func(q): return seat_of[q] == k)[0]
		var b := _spot(String(h.name), Rect2(x, 880, 254, 116), func(): Sfx.play("hub.hero.select"); _open_leaf(to, true), false)
		b.mouse_entered.connect(func(): o.modulate = Color(0.86, 0.84, 0.82); nm.add_theme_color_override("font_color", GILT))
		b.mouse_exited.connect(func(): if is_instance_valid(o): o.modulate = Color(0.58, 0.56, 0.56); nm.add_theme_color_override("font_color", CREAM))

## The deck as real cards on the blanket, one of each with how many there are; pointed at, one comes up to the eye.
func _show_cards(ids: Array, count: Dictionary) -> void:
	var g := grid(ids.size(), Rect2(404, 56, 1130, 806))
	var w: float = minf(g[1] * 0.95, 236.0)
	if _light.is_empty():
		_light = {"lamp": fire_at + Vector3(0, 1.0, -0.1), "color": Color(1.0, 0.86, 0.68).lerp(tone, 0.25), "power": 1.25, "reach": 2.1, "fill": 0.30}
	for i in ids.size():
		var cid: String = ids[i]
		var r := RandomNumberGenerator.new()
		r.seed = hash(cid) + i * 7
		var at: Vector2 = g[0][i] + Vector2(r.randf_range(-4, 4), r.randf_range(-4, 4))
		var spot := near.at(at, 0.016)
		var c := CardLie.new()
		above.add_child(c)
		c.lay(ui.main, cid, {"cam": near, "at": spot, "yaw": r.randf_range(-0.05, 0.05), "w": w / near.scale_at(spot), "light": _light, "seed": hash(cid) + i, "wear": 0.7, "late": 0 if DisplayServer.get_name() == "headless" else 1 + i})
		cards.append(c)
		var sz := Vector2(UiCard.W, UiCard.H) * 1.56
		var up := Rect2(Vector2(clampf(at.x - sz.x * 0.5, 404.0, 1580.0 - sz.x), clampf(at.y - sz.y * 0.5, 20.0, 866.0 - sz.y)), sz)
		var cv := UiCard.new()
		cv.setup(ui.main, -1, -1, cid)
		cv.scale = Vector2.ONE * (w / UiCard.W)
		cv.position = at - Vector2(UiCard.W, UiCard.H) * cv.scale.x * 0.5
		cv.base_y = cv.position.y
		cv.reward_cb = func(): pass
		cv.modulate.a = 0.0
		cv.set_meta("no_flair", true)
		cv.set_meta("keys_reach", true)
		pane.add_child(cv)
		_lift_card(cv, c, up, "", at.x > 995.0)
		cv.mouse_exited.connect(_bright.bind(c.get_instance_id()))
		if int(count.get(cid, 1)) > 1:
			_w("×%d" % int(count[cid]), at + Vector2(w * 0.5 - 14.0, -w * UiCard.H / UiCard.W * 0.5 + 6.0), 24, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, 60.0).z_index = 1

func _bright(card: int) -> void:
	if is_instance_id_valid(card):
		(instance_from_id(card) as CanvasItem).modulate = Color.WHITE

func _shut_leaf() -> void:
	leaf = -1
	sheet.visible = false
	for c in sheet.get_children():
		c.queue_free()
	for c in cards:
		if is_instance_valid(c):
			c.queue_free()
	cards = []
	pane = base
	Telemetry.where("descent: roster")
	Sfx.play("hub.hero.select")
	var b := base
	lean(0.0, func():
		if is_instance_valid(b):
			b.visible = true
			b.modulate.a = 1.0 if TableView.still_eye() else 0.0
			b.create_tween().tween_property(b, "modulate:a", 1.0, 0.14))

## Who they are, at the left of their cards.
func _about(h: Dictionary, n: int) -> void:
	var gr := Gradient.new()                 # the light is on the cards; toward the left it falls off evenly
	gr.offsets = PackedFloat32Array([0.0, 0.62, 1.0])
	gr.colors = PackedColorArray([Color(0.03, 0.02, 0.02, 0.66), Color(0.03, 0.02, 0.02, 0.54), Color(0.03, 0.02, 0.02, 0.0)])
	var gt := GradientTexture2D.new()
	gt.gradient = gr
	var t := TextureRect.new()
	t.texture = gt
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.position = Vector2(-60, 0)
	t.size = Vector2(620, 1000)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	pane.add_child(t)
	Stage.bleed(t, Stage.LEFT | Stage.TOP | Stage.BOTTOM)
	_w(String(h.name), Vector2(30, 24), 32, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_LEFT, 380.0)
	var need: int = Run.C.xp_levels[mini(9, int(h.level))] if int(h.level) < 10 else 0
	_w("%s, level %d" % [calling(h), int(h.level)], Vector2(30, 66), 22, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_LEFT, 380.0)
	_w("xp %d%s  ·  grit %d  ·  %d cards" % [int(h.xp), " of %d" % need if need > 0 else "", Run.grit(h), n], Vector2(30, 95), 19, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_LEFT, 380.0)
	var y := 138.0
	if bonuses(h) != "":
		y = _part(y, "from gear and talents", [["", bonuses(h)]], CREAM)
	y = _part(y, "wounds", h.injuries.map(func(k): return [String(Run.C.injuries[k].name), String(Run.C.injuries[k].text)]), RED, "none")
	y = _part(y, "talents", h.talents.map(func(k): return [String(Run.C.talents[k].name), String(Run.C.talents[k].text)]), GILT, "none yet")
	if String(h.get("subclass", "")) != "":
		var tx: Array = Run.C.subclass_text.get(h.subclass, [])
		var lv := Paths.passive_level(h)
		var ps := []
		for k in mini(3, tx.size()):
			if lv >= [4, 7, 10][k]:
				ps.append(["", String(tx[k])])
		if not ps.is_empty():
			_part(y, "the way of the " + calling(h), ps, CREAM)

func _part(y: float, head: String, rows: Array, col: Color, none := "") -> float:
	_w(head, Vector2(30, y), 18, UiStyle.font_sc, SOFT, HORIZONTAL_ALIGNMENT_LEFT, 370.0)
	y += 25.0
	if rows.is_empty():
		_w(none, Vector2(30, y), 18, UiStyle.font_it, Color(SOFT, 0.8), HORIZONTAL_ALIGNMENT_LEFT, 370.0)
		y += 24.0
	for q in rows:
		if q[0] != "":
			_w(q[0], Vector2(30, y), 20, UiStyle.font_sc, col, HORIZONTAL_ALIGNMENT_LEFT, 370.0)
			y += 24.0
		var l := _w(q[1], Vector2(30, y), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_LEFT, 356.0)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.add_theme_constant_override("line_spacing", -3)
		l.size = Vector2(356, 10)
		y += l.get_line_count() * (l.get_line_height() - 3.0) + 7.0
	return y + 14.0
