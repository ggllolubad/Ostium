class_name UiUnit
extends Control
var _bars_ready := false
## One hero or enemy on the field: sprite, intent banner (enemies), name, HP bar with preview, statuses.

var FEET := 0.966
var main: Node
var unit_id := -1
var side := ""
var sprite: Control
var rig: Dictionary = {}
var parts := {}          # group -> Array[TextureRect]
var rig_scale := 1.0
var facing := 1.0        # +1 faces right (heroes), -1 faces left (foes)
var t_idle := 0.0
var act := {}            # current action animation: {kind, t, dur}
var hit_t := -1.0
var seed_phase := 0.0
var _phase_shown := 0   # the ruler phase whose held pose is showing
var sprite_size := Vector2(240, 288)
var bone: BoneRig = null   # Living Ink bone rig, when the unit has one
var mp: MotionPlayer = null # keyframed motion set (scripts/motion_player.gd); null keeps the procedural motion below
var li_anim := {}           # the rig's motion hints: hand bone, strike / raise bones (data/rigs_li/<key>.json `anim`)
var sunk: TextureRect       # a creature's second pose while it holds Block (rigs_li/<key>/full_sunk.webp)
var body: CanvasGroup        # the rig drawn as one picture, lit by the fight's lights (shaders/unit_lit)
var body_mat: ShaderMaterial
var ring: Control            # the ring at the feet
var _shine := 0.0            # 0..1: this hero's hand is pointed at (main.light_hero)
func shine(k: float) -> void:
	_shine = k
	if ring != null:
		ring.queue_redraw()

var shadow: ColorRect        # its shadows on the floor (shaders/unit_shadow)
var shadow_mat: ShaderMaterial
const UNIT_SH := preload("res://shaders/unit_lit.gdshader")
const SHADOW_SH := preload("res://shaders/unit_shadow.gdshader")
const SHADOW_BOX := Vector2(1200, 520)   # long low-light shadows must fade out inside it, never end on a straight edge
## Display px per stored Living Ink rig px: the rooms' camera draws figures at 0.2971 of rig px, stored at 0.6.
const LI_DISPLAY := 0.2971 / 0.6 * 1.18
## The vial hangs this far below the feet (board px): the floor with the figure's shadow and contact shows between (2026-12-23).
const PLATE_DROP := 13.0
const MAX_RISE := 400.0   # display px a figure may stand above its feet
var vial: UnitVial = null   # what is read under the figure
var effects: Control
var _fx_sig := ""
var hp := 0
var max_hp := 1
var pred_hp := -1
var block := 0
var stress := 0
var dd := false
var grit := 0
var target_mode := 0   # 0 none, 1 valid, 2 invalid
var selected := false
var hovered := false

## Set before setup(): a very wide foe that would stand on the company is drawn a little smaller (main.gd _fit_foes; never under 0.85).
var fit := 1.0
## How far the figure stands to the right of its plate's middle, board px (a wide foe's body goes back from the company; its plate stays under it).
var fig_dx := 0.0
var _home_x := 0.0
static var _reach := {}

## How far a rig's drawing reaches left and right of its middle, and up from its feet, in board px (x, y, z).
static func reach(key: String, heroes: int) -> Vector3:
	var id := "%s:%d" % [key, 4 if heroes >= 4 else 1]
	if not _reach.has(id):
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var k := LI_DISPLAY * (0.92 if heroes >= 4 else 1.0)
		var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])
		var up := float(j.ground) - float(ink[1]) + 6.0
		k = minf(k, MAX_RISE / maxf(up, 1.0))
		var mid := float(j.canvas[0]) / 2.0
		_reach[id] = Vector3((float(ink[0]) - mid) * k, (float(ink[2]) - mid) * k, up * k)
	return _reach[id]

## Moves the figure sideways over its plate.
func set_figure_dx(dx: float, animate := false) -> void:
	if is_equal_approx(dx, fig_dx):
		return
	fig_dx = dx
	if animate:
		sprite.create_tween().tween_property(sprite, "position:x", _home_x + dx, 0.3).set_trans(Tween.TRANS_SINE)
	else:
		sprite.position.x = _home_x + dx
	_place_effects()
	queue_redraw()

func setup(m: Node, u: Dictionary, sz: Vector2, feet := 0.966) -> void:
	add_to_group("fighters")
	main = m
	FEET = feet
	unit_id = u.id
	side = u.side
	facing = 1.0 if side == "hero" else -1.0
	seed_phase = float(unit_id) * 1.37
	var li_key := _li_key(u)
	if li_key != "":
		_setup_bone(u, li_key)
		return
	var rig_path := "res://data/rigs/%s.json" % u.key
	var tex: Texture2D = null
	if FileAccess.file_exists(rig_path):
		rig = Data._load_json(rig_path)
		tex = load("res://assets/art/rigs/%s/full.png" % u.key)
	else:
		tex = load(u.art)
	var aspect := float(tex.get_width()) / tex.get_height()
	sprite_size = Vector2(sz.y * aspect, sz.y)
	size = Vector2(max(sprite_size.x, 220), sprite_size.y + 110 + PLATE_DROP)
	mouse_filter = Control.MOUSE_FILTER_STOP
	sprite = Control.new()
	sprite.size = sprite_size
	sprite.position = Vector2((size.x - sprite_size.x) / 2, 0)
	sprite.pivot_offset = sprite_size * Vector2(0.5, 1)
	_home_x = sprite.position.x
	sprite.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(sprite)
	_make_body()
	if rig.is_empty():
		var tr := TextureRect.new()
		tr.texture = tex
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.size = sprite_size
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		body.add_child(tr)
		StageLight.mark(tr)
	else:
		rig_scale = sprite_size.y / float(rig.h)
		for l in rig.layers:
			if l.get("empty", false):
				continue
			var tr := TextureRect.new()
			tr.texture = load("res://assets/art/rigs/%s/%s.png" % [u.key, l.name])
			tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			tr.size = sprite_size
			tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
			var pv: Array = l.get("pivot", [rig.w / 2, rig.h])
			if pv == null or pv.is_empty():
				pv = [rig.w / 2, rig.h]
			tr.pivot_offset = Vector2(pv[0], pv[1]) * rig_scale
			var g: String = l.name.split(".")[0]
			if not parts.has(g):
				parts[g] = []
			parts[g].append(tr)
			body.add_child(tr)
			StageLight.mark(tr)
	_setup_info(u)

## Which Living Ink rig draws this unit: a hero on a path uses that path's rig when one exists.
func _li_key(u: Dictionary) -> String:
	return rig_key(u, main.s)

static func rig_key(u: Dictionary, st: Dictionary) -> String:
	if u.side == "hero" and String(u.get("sub", "")) != "" and BoneRig.has_rig("%s__%s" % [u.key, u.sub]):
		return "%s__%s" % [u.key, u.sub]
	# a foe that comes in twos (the crypt's rats) can have a second arrangement for every other one of it on the field
	if u.side != "hero" and BoneRig.has_rig(String(u.key) + "__alt"):
		var nth := 0
		for e in st.get("enemies", []):
			if e.id == u.id:
				break
			if e.key == u.key:
				nth += 1
		if nth % 2 == 1:
			return String(u.key) + "__alt"
	return u.key if BoneRig.has_rig(u.key) else ""

func _setup_bone(u: Dictionary, key: String) -> void:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var k := LI_DISPLAY * (0.92 if main.s.get("heroes", []).size() >= 4 else 1.0)
	var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])
	var gy := float(j.ground)
	var x0 := float(ink[0]) - 6.0
	var y0 := float(ink[1]) - 6.0
	var x1 := float(ink[2]) + 6.0
	var y1: float = max(float(ink[3]), gy) + 6.0
	# the tallest rulers would break the frame: cap the figure's height above its feet
	if (gy - y0) * k > MAX_RISE:
		k = MAX_RISE / (gy - y0)
	k *= fit
	sprite_size = Vector2(x1 - x0, y1 - y0) * k
	FEET = (gy - y0) / (y1 - y0)
	size = Vector2(max(sprite_size.x, 220), sprite_size.y + 110 + PLATE_DROP)
	mouse_filter = Control.MOUSE_FILTER_STOP
	sprite = Control.new()
	sprite.size = sprite_size
	# the drawing's own canvas is centred on the unit, not all its ink: art reaching past the canvas (a tail trailing
	# off, a raised arm) runs out to that side without shoving the figure over (Cole, 2026-12-09)
	var mid := (float(j.canvas[0]) / 2.0 - x0) * k
	sprite.position = Vector2(size.x / 2.0 - mid, 0)
	_home_x = sprite.position.x
	sprite.pivot_offset = Vector2(mid, sprite_size.y * FEET)
	sprite.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(sprite)
	bone = BoneRig.new()
	bone.setup(key, Vector2(j.canvas[0], j.canvas[1]) * k)
	var given := HeldWeapon.of(int(u.get("run_index", -1)), key) if u.side == "hero" else {}
	bone.hold(given)
	bone.base_offset = Vector2(-x0, -y0) * k
	# the rig's own rect is what the body's CanvasGroup draws inside (plus its margin): the whole ink, not just the
	# canvas, or art reaching past the canvas's right or bottom edge is cut off in a box (Cole, 2026-12-09)
	bone.size = Vector2(x1 - x0, y1 - y0) * k
	_make_body()
	body.add_child(bone)
	StageLight.mark(bone)
	li_anim = j.get("anim", {}) if j.get("anim") is Dictionary else {}
	var sp := "res://assets/art/rigs_li/%s/full_sunk.webp" % key
	if ResourceLoader.exists(sp):
		sunk = TextureRect.new()
		sunk.texture = load(sp)
		sunk.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		sunk.size = Vector2(j.canvas[0], j.canvas[1]) * k
		sunk.position = Vector2(-x0, -y0) * k
		sunk.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sunk.visible = false
		body.add_child(sunk)
		StageLight.mark(sunk)
	if j.has("variants"):
		bone.set_variant(Data.ELEMENTS[int(u.get("attuned", 0))])
		_make_course()
	var m := MotionPlayer.new()
	if m.setup(Motion.set_name_for(key, String(u.side)), facing, seed_phase, bone):
		mp = m
		mp.stand_in(given.get("swap", {}))
		# rulers move with more weight than their court: slower wind-ups, longer holds (effects stay in sync)
		var tier := String(Data.ENEMIES.get(String(u.key), {}).get("tier", "")) if u.side != "hero" else ""
		mp.speed = 0.82 if tier == "boss" else (0.92 if tier == "elite" else 1.0)
	_setup_info(u)

func _setup_info(u: Dictionary) -> void:
	set_process(true)
	vial = UnitVial.make(self, u)
	_make_effects()

func _make_effects() -> void:
	# active effects ride above the figure's head as icon chips; the vial keeps what the unit is (armor, resistances)
	effects = Control.new()
	effects.mouse_filter = Control.MOUSE_FILTER_IGNORE
	effects.z_index = 11
	add_child(effects)

func feet_y() -> float:
	return sprite_size.y * FEET

func refresh(u: Dictionary, pred: Dictionary, s: Dictionary) -> void:
	if bone != null and u.side == "hero":
		var v_now := bone.variant
		bone.set_variant(Data.ELEMENTS[int(u.get("attuned", 0))])
		if mp != null and v_now != "" and bone.variant != v_now and not mp.busy() and mp.has_clip("attune"):
			mp.play("attune")   # the Elementalist's sign turns over to the new course
	if mp != null and u.side != "hero" and int(u.get("phase", 0)) != _phase_shown:
		_phase_shown = int(u.get("phase", 0))
		mp.set_phase(_phase_shown)   # a ruler's later phases may hold it in a new pose (motion set "phase_rest")
	hp = u.hp
	max_hp = u.max_hp
	block = u.block
	if sunk != null:   # sunk into its heap while it holds Block
		sunk.visible = block > 0
		bone.visible = block <= 0
	dd = u.get("deaths_door", false)
	grit = u.get("grit", 0)
	stress = u.get("stress", 0)
	pred_hp = -1
	if not pred.is_empty():
		pred_hp = pred.hp if not pred.dead else 0
	elif main.preview_has_died(unit_id):
		pred_hp = 0
	if vial != null:
		vial.refresh(u, _bars_ready)
		_bars_ready = true
	if bone != null and not pred.is_empty() and mp != null and not mp.busy():
		bone.string_rests(int(u.st.get("spanned", 0)) > 0)   # a given bow, while the round is planned
	_build_effects(_effect_list(u))
	queue_redraw()

## Active effects as [icon id or "", label, number (-1 for none), tooltip, colour].
func _effect_list(u: Dictionary) -> Array:
	var out := []
	var tip := func(k: String, extra := "") -> String:
		return k + extra + (": " + String(Data.KEYWORDS[k]) if Data.KEYWORDS.has(k) else "")
	# Block is already the blue tally on the HP bar
	if u.ward > 0:
		out.append(["s_ward", "Ward", u.ward, "Ward %d\n%s" % [u.ward, Data.KEYWORDS.get("Ward", "")], Color("6d5a8a")])
	for e in Data.ELEMENTS:
		if u.elements[e] > 0:
			var nm: String = Data.ELEMENT_STATUS[e]
			var live := Combat.live_of(u, e)
			var how := "Sits Stable: a Volatile course landing on it sets off a Conjunction." if live <= 0 else "%s Volatile until the round ends: the next different course to land here sets off their Conjunction." % ("It is" if live >= int(u.elements[e]) else "%d of it is" % live)
			out.append(["e_" + e, nm, u.elements[e], "%s %d (%s)\n%s\n%s" % [nm, u.elements[e], e.capitalize(), Data.KEYWORDS.get(nm, ""), how], Data.ELEMENT_COLOR[e], live > 0])
	var st: Dictionary = u.st
	const FLAGS := ["stun", "taunt", "freeze", "neuro", "silence", "lockdown", "anchor", "fortify", "twice", "telltale"]
	for k in ["bleed", "stun", "mark", "vulnerable", "might", "focus", "momentum", "riposte", "thorns", "dodge", "regen", "hex", "doom", "taunt", "fortify", "anchor", "freeze", "neuro", "silence", "blight", "lockdown", "twice", "telltale"]:
		if st.get(k, 0) > 0:
			var nm: String = {"neuro": "Neurotoxin", "freeze": "Frozen", "silence": "Drowned", "anchor": "Anchored", "twice": "Laid Open"}.get(k, k.capitalize())
			var col: Color = {"hex": Color("6d5a8a"), "doom": Color("4a3a5a"), "bleed": Color("9c3d2b"), "regen": Color("62804f"), "thorns": Color("6f5036")}.get(k, UiStyle.INK)
			out.append(["s_" + k, nm, -1 if k in FLAGS else int(st[k]), _status_tip(k, nm, u), col])
	# the Pursuivant's bow and the bonuses waiting for his next Shot (2026-12-17)
	if int(st.get("spanned", 0)) > 0:
		var cap := Combat.span_cap(u)
		out.append(["", "Spanned", int(st.spanned) if cap > 1 else -1, "Spanned%s\n%s" % [(" %d of %d" % [int(st.spanned), cap]) if cap > 1 else "", Data.KEYWORDS.get("Spanned", "")], UiStyle.GOLD_D])
	var shot_more: int = int(st.get("shot_dmg", 0)) + int(st.get("shot_dmg_fight", 0))
	if shot_more > 0:
		out.append(["", "Next Shot", shot_more, "Next Shot +%d\nYour next Shot deals %d more." % [shot_more, shot_more], UiStyle.GOLD_D])
	var shot_pi: int = int(st.get("shot_pierce", 0)) + int(st.get("pierce_plus", 0)) + int(st.get("shot_pierce_fight", 0))
	if shot_pi > 0:
		out.append(["", "Shot Pierce", shot_pi, "Pierce +%d\nYour next Shot gains Pierce %d.\n%s" % [shot_pi, shot_pi, Data.KEYWORDS.get("Pierce", "")], UiStyle.GOLD_D])
	if int(st.get("fouled", 0)) > 0:
		out.append(["", "Fouled", -1, "Fouled\nA Fouled Bolt: your next Span this round fails.", Color("9c3d2b")])
	if int(st.get("unfallen", 0)) > 0:
		out.append(["", "Held Up", -1, "Held Up\nCannot fall below 1 HP this round.", UiStyle.INK])
	if int(st.get("stake", 0)) > 0:
		out.append(["", "Staked", int(st.stake), "Staked\nIf it dies this round, the foe behind it gains %d Volatile Fire." % int(st.stake), Data.ELEMENT_COLOR.fire])
	var cf: Dictionary = u.get("confess", {})
	if not cf.is_empty():
		var names := []
		for ce in cf:
			names.append("%s (%d round%s)" % ["Physical" if ce == "physical" else String(ce).capitalize(), int(cf[ce].rounds), "" if int(cf[ce].rounds) == 1 else "s"])
		out.append(["", "Confessed", -1, "Confessed: %s\n%s" % [", ".join(names), Data.KEYWORDS.get("Confess", "")], Color("6d5a8a")])
	if u.get("omen", 0) > 0:
		out.append(["", "Omen", u.omen, tip.call("Omen"), Color("6d5a8a")])
	if int(st.get("tenacity", 0)) > 0:
		out.append(["", "Tenacity", -1, "Tenacity\n%s" % Data.KEYWORDS.get("Tenacity", ""), UiStyle.INK])
	if u.get("postponed", false):
		out.append(["", "Delayed", -1, "Delayed: its action comes next round, on top of that round's own.", Color("6d5a8a")])
	if u.guarded_by != -1:
		var g := Combat.find(main.s, u.guarded_by)
		out.append(["s_block", "Guarded", -1, "Guarded%s: single-target attacks on this hero strike the guard instead." % ((" by " + String(g.name)) if not g.is_empty() else ""), UiStyle.INK])
	if u.get("hollow", false):
		out.append(["", "Hollow", -1, _status_tip("hollow", "Hollow", u), Color("6d5a8a")])
	# the two Conjunctions that leave something behind without a status of their own
	if int(u.get("cryo", 0)) > 0:
		out.append(["", "Cryo-rot", int(u.cryo), "Cryo-rot\nFrost + Toxin\nMax HP -%d for this fight." % int(u.cryo), Data.ELEMENT_COLOR.frost])
	var hz: Dictionary = main.s.get("hazards", {}).get(u.side, {})
	var rk := Combat.rank_of(main.s, u)
	if int(hz.get(rk, 0)) > 0:
		var left := int(hz[rk])
		out.append(["", "Toxic Pool", left, "Toxic Pool\nToxin + Water\nWhoever stands in this rank takes 1 Toxin at round end, %d round%s." % [left, "" if left == 1 else "s"], Data.ELEMENT_COLOR.toxin])
	return out

## The hover text for a status chip: its name and count, where it came from (for a Conjunction's lasting mark),
## and what it does on this side of the field, read from how the combat rules actually treat it.
func _status_tip(k: String, nm: String, u: Dictionary) -> String:
	var st: Dictionary = u.st
	var hero: bool = u.side == "hero"
	var n := int(st.get(k, 0))
	var rounds := func(x: int) -> String:
		return "%d round%s" % [x, "" if x == 1 else "s"]
	var from := func(conj: String) -> String:
		for key in Data.REACTIONS:
			if Data.REACTIONS[key].name == conj:
				var pair: String = " + ".join(Array(key.split("+")).map(func(e): return String(e).capitalize()))
				return (pair if conj == nm else "%s: %s" % [conj, pair]) + "\n"
		return ""
	var bonus := int(st.get("freeze_bonus", 0))
	match k:
		"hollow":
			return "Hollow\n" + from.call("Hollow Flame") + "Burn won't fade and ignores Block."
		"freeze":
			return "Frozen\n" + from.call("Freeze") + ("Kit and flasks only, %s. Physical hit shatters: +%d." % [rounds.call(n), bonus] if hero else ("Loses its next turn. First physical hit shatters: +%d." % bonus if bonus > 0 else "Loses its next turn. Already shattered."))
		"lockdown":
			return "Lockdown\n" + from.call("Lockdown") + "Cards resolve last in the Ordo, %s." % rounds.call(n)
		"neuro":
			return "Neurotoxin\n" + from.call("Neurotoxin") + "Next action: first effect only."
		"silence":
			return "Drowned\n" + from.call("Drown") + "Next action is a 3-damage Choked Blow."
		"blight":
			return "Blight\n" + from.call("Blight") + ("No healing, %s." % rounds.call(n) if hero else "No healing or Block, %s." % rounds.call(n))
		"regen":
			return "Regen %d\nHeals %d at round end, then -1." % [n, n]
		"anchor":
			return "Anchored\n" + String(Data.KEYWORDS.get("Anchor", ""))
		"twice":
			return "Laid Open\n" + String(Data.KEYWORDS.get("Laid Open", ""))
		"telltale":
			return "Telltale\n" + String(Data.KEYWORDS.get("Telltale", ""))
	var head: String = nm + ("" if n <= 1 and k in ["stun", "taunt", "fortify"] else " %d" % n)
	return head + ("\n" + String(Data.KEYWORDS[nm]) if Data.KEYWORDS.has(nm) else "")

## Lays the effect chips out above the head: centred rows as wide as the figure, wrapping upward, kept below the Ordo.
func _build_effects(list: Array) -> void:
	var sig := JSON.stringify(list.map(func(x): return [x[0], x[1], x[2], x.size() > 5 and x[5]]))
	if sig == _fx_sig:
		_place_effects()
		return
	_fx_sig = sig
	for c in effects.get_children():
		effects.remove_child(c)
		c.queue_free()
	if list.is_empty():
		return
	var chips := []
	for x in list:
		var tex: Texture2D = UiStyle.icon(x[0]) if x[0] != "" else null
		var chip: Control
		if tex != null:
			# an icon on a small bone token, its stack count at the foot like a die's pip (review, 2026-12-23: the
			# parchment tabs hid the heads they stood over)
			chip = Panel.new()
			chip.add_theme_stylebox_override("panel", _roundel(true) if x.size() < 6 or not x[5] else _live_ring())
			chip.custom_minimum_size = Vector2(38, 38)
			var tr := TextureRect.new()
			tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE   # before the size, or the texture's own size wins
			tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			tr.texture = tex
			tr.position = Vector2(4, 4)
			tr.size = Vector2(30, 30)
			tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
			chip.add_child(tr)
			if int(x[2]) >= 0:
				# on a small disc of ink inside the tag, so that it reads on any picture and never hangs over the edge
				var n := str(x[2])
				var disc := Panel.new()
				disc.size = Vector2(11.0 + 9.0 * n.length(), 20)
				disc.position = Vector2(37, 37) - disc.size
				disc.mouse_filter = Control.MOUSE_FILTER_IGNORE
				var ds := StyleBoxFlat.new()
				ds.bg_color = Color(UiStyle.INK, 0.88)
				ds.set_corner_radius_all(10)
				ds.set_border_width_all(1)
				ds.border_color = Color(UiStyle.CREAM, 0.7)
				disc.add_theme_stylebox_override("panel", ds)
				chip.add_child(disc)
				var l := UiStyle.label(n, 18, UiStyle.font_sc, UiStyle.HI)
				l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
				l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
				l.position = Vector2(0, -2)
				l.size = disc.size
				l.mouse_filter = Control.MOUSE_FILTER_IGNORE
				disc.add_child(l)
		else:
			chip = PanelContainer.new()
			var pill := _roundel()
			pill.content_margin_left = 11
			pill.content_margin_right = 11
			chip.add_theme_stylebox_override("panel", pill)
			var tint: Color = x[4]
			var l := UiStyle.label(String(x[1]) + ((" %d" % int(x[2])) if int(x[2]) >= 0 else ""), 16, UiStyle.font_sc, UiStyle.CREAM if tint == UiStyle.INK else tint.lerp(UiStyle.CREAM, 0.55))
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			l.mouse_filter = Control.MOUSE_FILTER_IGNORE
			chip.custom_minimum_size = Vector2(0, 38)
			chip.add_child(l)
		chip.tooltip_text = x[3]
		# the sign is pointed at by itself, not together with the figure it hangs over: one note at a time (Cole,
		# 2026-12-28). A press on it still means the figure.
		chip.mouse_filter = Control.MOUSE_FILTER_STOP
		chip.gui_input.connect(_gui_input)
		effects.add_child(chip)
		chips.append(chip)
	_place_effects()

## The same token while its course is still Volatile: a rubric rim that glows, as the word is red on the cards.
static func _live_ring() -> StyleBoxFlat:
	var b: StyleBoxFlat = _roundel(true).duplicate()
	b.border_color = Color("e0452f")
	b.set_border_width_all(3)
	b.shadow_color = Color(1.0, 0.42, 0.2, 0.75)
	b.shadow_size = 7
	b.shadow_offset = Vector2.ZERO
	return b

## A bone token under an icon (its ink lines and dark iron need a pale ground), a dark pill under a word.
static var _rd: StyleBoxFlat
static func _roundel(bone_c := false) -> StyleBoxFlat:
	if _rd == null:
		_rd = StyleBoxFlat.new()
		_rd.bg_color = Color(0.085, 0.062, 0.05, 0.84)
		_rd.set_corner_radius_all(19)
		_rd.set_border_width_all(1)
		_rd.border_width_top = 2
		_rd.border_color = Color(0.62, 0.50, 0.33, 0.85)
		_rd.shadow_color = Color(0, 0, 0, 0.35)
		_rd.shadow_size = 3
	var b: StyleBoxFlat = _rd.duplicate()
	if bone_c:
		b.bg_color = Color("bfae8c")
		b.set_border_width_all(2)
		b.border_color = Color(0.10, 0.07, 0.05, 0.95)
	return b

func _place_effects() -> void:
	var chips := effects.get_children()
	if chips.is_empty():
		return
	var maxw: float = max(130.0, room - 6.0 if room > 0.0 else sprite_size.x)
	var gap := 3.0
	var rows := [[]]
	var rw := 0.0
	for c in chips:
		var w: float = c.get_combined_minimum_size().x
		if not rows[-1].is_empty() and rw + gap + w > maxw:
			rows.append([])
			rw = 0.0
		rows[-1].append(c)
		rw += (gap if rw > 0.0 else 0.0) + w
	var rh := 38.0
	var top: float = -6.0 - rows.size() * (rh + 2.0)
	var cx := size.x / 2.0 + fig_dx
	var lid: float = main.chips_top() - position.y   # never up into the Ordo strip, however tall the figure
	if lid > top + 14.0:
		# no room over the head: one under another behind the shoulder, the side its weapon is not on
		var back := 1.0 if position.x + cx > 800.0 else -1.0
		var y := lid + 10.0
		for c in chips:
			var w: float = c.get_combined_minimum_size().x
			var x := cx + back * minf(sprite_size.x * 0.30, maxw * 0.42)
			c.position = Vector2(x if back > 0.0 else x - w, y)
			c.size = Vector2(w, rh)
			y += rh + 3.0
		return
	top = max(top, lid)
	for ri in rows.size():
		var tw := 0.0
		for c in rows[ri]:
			tw += c.get_combined_minimum_size().x
		tw += gap * (rows[ri].size() - 1)
		var x := cx - tw / 2.0
		for c in rows[ri]:
			var w: float = c.get_combined_minimum_size().x
			c.position = Vector2(x, top + ri * (rh + 2.0))
			c.size = Vector2(w, rh)
			x += w + gap

## The ring at the feet (selected, hovered, a target): a node of its own, so that the figures' own view (StageLight) does not see it.
func _draw_ring() -> void:
	var fy := feet_y()
	var cx := size.x / 2 + fig_dx
	if _shine > 0.0:   # their hand is pointed at: a warm light on the floor round them
		var g := Vector2(maxf(sprite_size.x * 1.25, 210.0), 74.0)
		ring.draw_texture_rect(HandThing.GLOW, Rect2(Vector2(cx, fy - 2.0) - g / 2.0, g), false, Color(1.0, 0.74, 0.36, 0.72 * _shine))
	# feet ring: selection / targeting
	if target_mode == 1 or selected or hovered:
		var col := UiStyle.RED if target_mode == 1 else (UiStyle.GOLD_D if selected else UiStyle.BROWN)
		# as if painted on the floor round the feet: thin and faint where it runs behind them, full in front
		var w0 := 3.0 if target_mode == 1 else 2.4
		var rx := sprite_size.x * 0.38
		for i in 48:
			var a0 := TAU * i / 48.0
			var a1 := TAU * (i + 1) / 48.0
			var f: float = smoothstep(-0.35, 0.7, sin((a0 + a1) * 0.5))
			ring.draw_line(Vector2(cx + cos(a0) * rx, fy + sin(a0) * 12.0), Vector2(cx + cos(a1) * rx, fy + sin(a1) * 12.0),
				Color(col, lerpf(0.3 if target_mode != 1 else 0.5, 0.95, f)), lerpf(1.0, w0, f), true)

func _draw() -> void:
	if ring != null:
		ring.queue_redraw()

## The width this unit's vial may use, set by the board from the spacing to its neighbours (0 = no limit).
var room := 0.0

func set_room(r: float) -> void:
	room = r
	if vial != null:
		vial.lay()

## The vial with its row of signs, and the floor between it and the feet, in this view's own px.
func plate_rect() -> Rect2:
	var b := vial.box().grow(5.0)
	b = b.merge(Rect2(b.position.x, -3.0, b.size.x, 6.0))
	return Rect2(vial.position + b.position * vial.scale, b.size * vial.scale)

## The figure's and the plate's place on screen (the tutor's frame, co-op marks).
func frame_rect() -> Rect2:
	var r := Rect2(sprite.position, sprite_size).merge(plate_rect())
	return get_global_transform() * r

## How well a point (own px) hits this unit: 0 on its plate, else the size of the smallest part of its figure there (so that a small foe before,
## behind or under a huge one is still found), INF beside it.
func claim(p: Vector2) -> float:
	if plate_rect().has_point(p):
		return 0.0
	if not is_instance_valid(sprite) or not Rect2(sprite.position, sprite_size).grow(60.0).has_point(p):
		return INF
	if bone == null or not bone.visible:
		return sprite_size.x * sprite_size.y if Rect2(sprite.position, sprite_size).has_point(p) else INF
	return bone.part_at(p - sprite.position)

## Only the figure and its plate answer the mouse, not the empty box round them; where two figures share a place, the closer fit wins.
func _has_point(p: Vector2) -> bool:
	if main != null and main.has_method("tip_asks_for") and main.tip_asks_for(unit_id):
		return frame_rect().has_point(get_global_transform() * p)
	var c := claim(p)
	if c == INF:
		return false
	if main == null or not "unit_views" in main:
		return true
	var g := get_global_transform() * p
	for v in main.unit_views.values():
		if v != self and is_instance_valid(v) and v.is_visible_in_tree():
			var o: float = v.claim(v.get_global_transform().affine_inverse() * g)
			if o < c or (o == c and v.get_index() > get_index()):
				return false
	return true

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and ev.alt_pressed and main.coop_on():
		main.coop.ping("unit", unit_id)   # co-op: Alt+click marks this unit for the others
	elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		main.on_unit_clicked(unit_id)
	elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_RIGHT:
		main.cancel_targeting()

func _notification(what: int) -> void:
	if what == NOTIFICATION_MOUSE_ENTER:
		hovered = true
		if vial != null:
			vial.point(true)
		queue_redraw()
		main.on_unit_hover(unit_id, true)
	elif what == NOTIFICATION_MOUSE_EXIT:
		hovered = false
		if vial != null:
			vial.point(false)
		queue_redraw()
		main.on_unit_hover(unit_id, false)

# ================================================================== animation
## Idle styles and action profiles are procedural: each layer group is rotated or offset about its pivot.
func _process(delta: float) -> void:
	_light_tick()
	_held_light()
	_touch_tick(delta)
	t_idle += delta
	_struck = maxf(0.0, _struck - delta)
	if not act.is_empty():
		act.t += delta
		if act.t >= act.dur:
			act = {}
	if hit_t >= 0.0:
		hit_t += delta
		if hit_t > 0.35:
			hit_t = -1.0
	_pose()

## The stroke its weapon leaves (BlowTrail). It shows in the clips that strike, from whatever the clip strikes with ("edge").
var trail: BlowTrail = null
func _feed_trail(dt: float) -> void:
	if bone == null:
		return
	var on := mp.striking()
	if on and trail == null:
		trail = BlowTrail.new()
		trail.z_index = 1
		add_child(trail)
		var st := BlowFx.style_of(self)
		trail.tint(Color("f4f4ee"), Color("aeb3b4") if side == "hero" else Color("9a9790"))      # (a blade's stroke is steel: with the blood's colour in it every one was pink)
	if trail == null or (not on and trail.pts.is_empty()):
		return
	var said: Dictionary = mp.act.clip.get("edge", {}) if not mp.act.is_empty() else {}
	var e: Array = mp.edge(bone, String(said.get("bone", ""))).duplicate()
	if String(e[0]) == "":
		return
	# only what cuts leaves a stroke: a haft as long as its owner drew one across his own face (2026-12-31). A clip can say from where ("edge": {"from"}) and how strongly ("ink")
	var p0: Array = bone.bones()[e[0]].pivot
	var hold := Vector2(p0[0], p0[1])
	var long := hold.distance_to(e[2])
	if said.has("from") or long > 200.0:
		e[1] = hold.lerp(e[2], maxf(float(said.get("from", 0.0)), 1.0 - 130.0 / long) if not said.has("from") else float(said.from))
	trail.strength = float(said.get("ink", 1.0))
	var xf: Transform2D = Transform2D(0.0, sprite.position) * bone._root() * bone.bone_xform(String(e[0]), {})
	trail.feed(xf * (e[1] as Vector2), xf * (e[2] as Vector2), dt if mp.stop <= 0.0 else 0.0, on, dt)

## Which way its weapon was going when it last went fast: the way a cut opens and blood flies.
func blow_way(point := false) -> Vector2:
	if point and trail != null and trail.last != Vector2.INF and trail.axis.x * facing > 0.2:
		return trail.axis   # a thrust goes the way the blade points
	return trail.way if trail != null and trail.peak > 0.0 else Vector2(facing, 0.0)

## The floor between its feet (its own space).
func floor_point() -> Vector2:
	return sprite.position + Vector2(sprite.pivot_offset.x, sprite_size.y * FEET)

## Runs the clip now playing at a foe that stands `far` board px away (a clip with "dash").
func run_at(far: float) -> void:
	if mp != null:
		mp.reach_px = far

## Goes to `tv` and strikes it: the run is just as long as brings the head of the mace, the point of the sword or the claw onto its body.
var _foe: UiUnit = null
var aimed: Array = []      # everyone the move it is making is aimed at (MotionCues)
func strike_at(tv: UiUnit) -> void:
	if mp == null or bone == null or mp.act.is_empty():
		return
	_foe = null
	mp.reach_px = maxf(1.0, absf((tv.position.x + tv.floor_point().x) - (position.x + floor_point().x)))
	if tv.bone == null or not MotionPlayer.BLOWS.has(String(mp.act.clip.get("fx", ""))):
		return
	var by := (tv.position + tv.sprite.position) - (position + sprite.position)      # its own space from ours
	if mp.meet(bone, tv.bone.profile(facing), by):
		_foe = tv
		_foe_at = tv.core_point().x

## The middle of its body on the board as it stands now.
var _foe_at := 0.0
func core_point() -> Vector2:
	if bone == null:
		return position + body_point()
	return position + sprite.position + bone.bone_point("torso" if bone.bones().has("torso") else "pelvis" if bone.bones().has("pelvis") else "head")

## Where the striking part is just now (the board's space): INF when it strikes with nothing.
func strike_now() -> Vector2:
	if mp == null or mp.act.is_empty() or not mp.act.has("strike"):
		return Vector2.INF
	return position + sprite.position + mp.point_now(bone, mp.act.strike)

## A thrust goes in: what is inside the body it struck is not seen.
var _bladed := ""
func _blade_in() -> void:
	# only its own cut is taken back: wiping them all here undid, in every picture of the real game, what the motion player had just cut off at the floor for whoever goes into the ground
	# (the Leviathan's neck hung over its name; the close films, which have no UiUnit, never showed it) (2027-01-01)
	if _bladed != "":
		bone.sunk.erase(_bladed)
		_bladed = ""
	if _foe == null:
		return
	if not is_instance_valid(_foe) or _foe.bone == null or mp.act.is_empty():
		_foe = null
		return
	var c: Dictionary = mp.act.clip
	if String(c.get("fx", "")) != "pierce" or not mp.act.has("strike"):
		return
	var u: float = float(mp.act.t) / float(c.dur)
	var hits: Array = c.get("hits", [c.get("impact", 0.5)])
	if u < float(hits[0]) - 0.02 or u > float(mp.act.get("dash", [0, 0, 1, 1])[3]):
		return
	var e: Array = mp.edge(bone, String(mp.act.strike[0]))
	if String(e[0]) == "":
		return
	var B: Dictionary = bone.bones()
	var root := Vector2(B[e[0]].pivot[0], B[e[0]].pivot[1])
	var tip: Vector2 = e[2]
	var xf: Transform2D = bone._root() * bone.bone_xform(String(e[0]), {})
	var by := (_foe.position + _foe.sprite.position) - (position + sprite.position)
	var cache := {}
	var n := 26
	for i in n + 1:
		var q := root.lerp(tip, 0.25 + 0.75 * float(i) / n)
		if _foe.bone.solid_at(xf * q - by, cache):
			_bladed = String(e[0])
			bone.sunk[_bladed] = [q + (tip - root).normalized() * 4.0, (tip - root).normalized()]
			return

## Struck: it recoils the moment the blow lands, not when the number comes up (2026-12-30: the two were a quarter of a second apart, and
## every blow read as a miss). The number's own recoil is left out when this one has just played.
var _struck := 0.0      # s it still has to run, in the game's own time: by the clock on the wall a film, or a machine that is slow, had every blow recoil twice
func struck(heavy: bool, by := 0.0) -> void:
	_struck = 0.9
	play_hit(heavy, by)

## The same by a blade that stops in it and has to be pulled out (a clip that "bites"): it is held down until then.
func pinned(secs: float) -> void:
	struck(true)
	if mp != null and mp.hit.get("name", "") != "":
		mp.play_pinned(secs)

func just_struck() -> bool:
	return _struck > 0.0

## What goes on about a figure by itself (its set's "habits"): water that runs off the drowned, breath that comes out of a helm or a mouth, frost shaken from a thing that
## jolts. {"drip": {"bones", "every" (s)}, "mist": {"bone", "at" (rig px), "every" or "when": a bone and "over": degrees it must be open, "wide"}, "frost": {"every"}}
var _habit := {}
func _habits(dt: float) -> void:
	var H: Dictionary = mp.set_d.get("habits", {})
	if H.is_empty() or hp <= 0 or main == null or main.get("fx_layer") == null or not is_visible_in_tree() or UiStyle.reduced_motion():
		return
	var here := position + sprite.position
	for k in H:
		var h: Dictionary = H[k]
		var left: float = float(_habit.get(k, randf() * 2.0)) - dt
		if left > 0.0:
			_habit[k] = left
			continue
		_habit[k] = float(h.get("every", 0.35)) * randf_range(0.6, 1.5)
		match String(k):
			"drip":
				var bs: Array = (h.bones as Array).filter(func(b): return bone.bones().has(b))
				if bs.is_empty():
					continue
				var c: Array = mp._art_corners(bone, String(bs.pick_random()))
				if c.size() < 4:
					continue
				var b2 := String(bs.pick_random())
				c = mp._art_corners(bone, b2)
				if c.size() < 4:
					continue
				var p: Vector2 = here + bone._root() * bone.bone_xform(b2, {}) * Vector2(lerpf(c[2].x, c[3].x, randf_range(0.25, 0.75)), lerpf(c[0].y, c[3].y, 0.86))
				var fy: float = position.y + sprite.position.y + sprite_size.y * FEET + randf_range(-3, 5)
				if p.y < fy - 14.0:
					Elements.drip(main.fx_layer, p, fy, 0.0)
			"mist":
				if h.has("when"):
					if absf(float(bone.angles.get(String(h.when), 0.0))) < float(h.get("over", 10.0)) or signf(float(bone.angles.get(String(h.when), 0.0))) != facing:
						_habit[k] = 0.1
						continue
				var m: Vector2 = here + bone._root() * bone.bone_xform(String(h.bone), {}) * Vector2(h.at[0], h.at[1])
				Elements.smoke(main.fx_layer, m, float(h.get("wide", 80.0)) * randf_range(0.8, 1.2), 1.5, Color(0.74, 0.80, 0.82, 0.24), {"rise": Vector2(facing * randf_range(34, 60), randf_range(-20, 6)), "from": 2.0, "thick": 0.6})
			"frost":
				var at: Vector2 = here + bone.bone_point("torso") + Vector2(randf_range(-40, 40), randf_range(-70, 20)) * bone.ds
				Elements.chips(main.fx_layer, at, 3, 0.35, position.y + sprite.position.y + sprite_size.y * FEET, 0.35, PI / 2.0, 0.8)

## A heavy one is felt through the floor as it comes.
var _steps_seen := 0
func _steps() -> void:
	if mp.footfall == _steps_seen:
		return
	_steps_seen = mp.footfall
	if mp.mass < 1.35 or main == null or main.get("fx_layer") == null:
		return
	BlowFx.step(main.fx_layer, position + sprite.position + Vector2(sprite.pivot_offset.x, sprite_size.y * FEET) + Vector2(bone.offset.x - bone.base_offset.x, 0.0), 60.0 + 26.0 * mp.mass)
	if mp.mass > 1.7:
		Vfx.shake(main.field, minf(3.5, mp.mass * 1.1), 0.12)

func freeze(sec: float) -> void:
	if mp != null and not UiStyle.reduced_motion():
		mp.freeze(sec)

func _pose() -> void:
	if mp != null:
		mp.dd = dd
		var dt := get_process_delta_time()
		if mp.life != null:
			mp.life.strain = move_toward(mp.life.strain, clampf(1.25 * (1.0 - float(hp) / maxf(1.0, float(max_hp))) - 0.25, 0.0, 1.0), dt)
		if _foe != null and is_instance_valid(_foe) and not mp.act.is_empty() and mp.act.has("to_x") and not mp.act.has("corr"):
			mp.act.slip = _foe.core_point().x - _foe_at      # they have moved since he set off
		mp.apply(bone, dt)
		_goes_to()
		_blade_in()
		_habits(dt)
		MotionCues.run(self, dt)
		# a hand that comes down on someone in front of it lies on him, not behind his door (a clip's "over": [from, to])
		var ov: Array = mp.act.clip.get("over", []) if not mp.act.is_empty() else []
		var q := float(mp.act.t) / float(mp.act.clip.dur) if not ov.is_empty() else -1.0
		z_index = 2 if q >= 0.0 and q >= float(ov[0]) and q <= float(ov[1]) else 0
		_steps()
		_tick_course(dt)
		_feed_trail(dt)
		return
	if bone != null:
		_pose_bones()
		return
	if parts.is_empty():
		return
	var tt := t_idle + seed_phase
	var style: String = rig.get("anim", {}).get("idle", "sway")
	var pose := {}   # group -> [rot_deg, dx, dy, sx, sy]
	match style:
		"heavy":
			_w(pose, "body", 0.0, 0.0, 0.0, 1.0, 1.0 + 0.008 * sin(tt * 1.6))
			_w(pose, "head", 1.2 * sin(tt * 1.1), 0.0, 1.2 * sin(tt * 1.6))
			_w(pose, "arm", 1.5 * sin(tt * 1.3 + 1.0))
			_w(pose, "back", 2.0 * sin(tt * 0.8))
			_w(pose, "shield", 0.8 * sin(tt * 1.6 + 0.5))
		"stance":
			_w(pose, "body", 0.0, 0.0, 2.0 * sin(tt * 2.2))
			_w(pose, "head", 1.0 * sin(tt * 1.4), 0.0, 2.0 * sin(tt * 2.2))
			_w(pose, "arm", 2.2 * sin(tt * 1.9), 0.0, 2.0 * sin(tt * 2.2))
			_w(pose, "farm", 3.0 * sin(tt * 1.5 + 1.0), 0.0, 2.0 * sin(tt * 2.2))
			_w(pose, "back", 3.5 * sin(tt * 1.2))
		"float":
			for g in parts:
				_w(pose, g, 0.0, 0.0, -6.0 * sin(tt * 1.4))
			_w(pose, "back", 3.0 * sin(tt * 1.0))
			_w(pose, "arm", 3.0 * sin(tt * 1.2 + 1.0))
			_w(pose, "near", 2.5 * sin(tt * 1.1 + 2.0))
			_w(pose, "head", 1.5 * sin(tt * 0.9))
		"wobble":
			_w(pose, "body", 0.0, 0.0, 0.0, 1.0 + 0.015 * sin(tt * 2.0), 1.0 - 0.012 * sin(tt * 2.0))
			_w(pose, "head", 2.0 * sin(tt * 1.3), 0.0, 2.0 * sin(tt * 2.0))
			_w(pose, "arm", 3.0 * sin(tt * 1.5))
			_w(pose, "back", 3.0 * sin(tt * 1.5 + 1.0))
		"coil", "writhe", "tentacle":
			_w(pose, "arm", 4.0 * sin(tt * 1.6))
			_w(pose, "legs", 1.2 * sin(tt * 1.1))
			_w(pose, "body", 0.8 * sin(tt * 1.3))
			_w(pose, "head", 2.5 * sin(tt * 1.7 + 0.5))
			_w(pose, "back", 3.0 * sin(tt * 1.4 + 1.0))
		"crouch":
			_w(pose, "body", 0.0, 0.0, 2.0 * sin(tt * 1.8))
			_w(pose, "head", 2.5 * sin(tt * 1.2), 0.0, 2.0 * sin(tt * 1.8))
			_w(pose, "arm", 3.0 * sin(tt * 2.0))
			_w(pose, "back", 2.0 * sin(tt * 1.6))
		"scuttle":
			_w(pose, "legs", 2.0 * sin(tt * 4.0))
			_w(pose, "body", 0.0, 0.0, 1.5 * sin(tt * 4.0))
			_w(pose, "arm", 3.0 * sin(tt * 1.5), 0.0, 1.5 * sin(tt * 4.0))
		"bell":
			_w(pose, "arm", 2.5 * sin(tt * 1.1))
		_:
			_w(pose, "body", 0.6 * sin(tt * 1.1), 0.0, 0.0, 1.0, 1.0 + 0.006 * sin(tt * 1.6))
			_w(pose, "head", 1.5 * sin(tt * 1.3 + 0.5))
			_w(pose, "arm", 2.0 * sin(tt * 1.2 + 1.0))
			_w(pose, "near", 1.5 * sin(tt * 1.25 + 2.0))
			_w(pose, "farm", 2.0 * sin(tt * 1.3 + 2.5))
			_w(pose, "back", 2.5 * sin(tt * 0.9))
	_w(pose, "fx", fmod(tt * 25.0, 360.0))
	# action overlay
	if not act.is_empty():
		var p: float = clamp(act.t / act.dur, 0.0, 1.0)
		var f := facing
		var kind: String = act.kind
		var wind := 0.0
		var strike := 0.0
		if p < 0.42:
			wind = p / 0.42
		elif p < 0.58:
			wind = 1.0 - (p - 0.42) / 0.16
			strike = (p - 0.42) / 0.16
		else:
			strike = 1.0 - (p - 0.58) / 0.42
		var lunge: float = 34.0 * strike * f
		match kind:
			"swing", "cleave", "slam":
				_w(pose, "arm", f * (-38.0 * wind + 95.0 * strike) * (-1.0 if kind == "swing" and side == "hero" else 1.0))
				for g in parts:
					_w(pose, g, 0.0, lunge, (10.0 * strike) if kind == "slam" else 0.0)
				_w(pose, "head", f * 5.0 * strike)
			"thrust", "stab":
				_w(pose, "arm", f * -6.0 * wind, f * (-14.0 * wind + 58.0 * strike))
				_w(pose, "farm", f * 8.0 * strike)
				for g in parts:
					_w(pose, g, 0.0, lunge * 1.3)
			"cast", "raise", "ring", "wail":
				_w(pose, "arm", f * -48.0 * min(1.0, p * 2.5) * (1.0 - max(0.0, (p - 0.7) / 0.3)))
				_w(pose, "near", f * -12.0 * strike)
				_w(pose, "head", f * -4.0 * strike)
				for g in parts:
					_w(pose, g, 0.0, 0.0, -8.0 * strike)
				_w(pose, "fx", 120.0 * p)
			"throw", "reel":
				_w(pose, "arm", f * (-55.0 * wind + 120.0 * strike) * -1.0)
				for g in parts:
					_w(pose, g, 0.0, lunge * 0.6)
			"claw", "pinch", "grab", "bite", "lash":
				_w(pose, "arm", f * 30.0 * strike - f * 12.0 * wind, f * 30.0 * strike)
				_w(pose, "head", f * 8.0 * strike, f * 18.0 * strike)
				for g in parts:
					_w(pose, g, 0.0, lunge)
			"block":
				_w(pose, "shield", 0.0, f * 16.0 * strike)
				_w(pose, "arm", f * -10.0 * strike)
				for g in parts:
					_w(pose, g, 0.0, -f * 4.0 * strike)
			_:
				for g in parts:
					_w(pose, g, 0.0, lunge)
	if hit_t >= 0.0:
		var k: float = 1.0 - hit_t / 0.35
		for g in parts:
			_w(pose, g, -facing * 3.0 * k, -facing * 14.0 * k)
	for g in parts:
		var p: Array = pose.get(g, [0.0, 0.0, 0.0, 1.0, 1.0])
		for tr in parts[g]:
			tr.rotation_degrees = p[0]
			tr.position = Vector2(p[1], p[2])
			tr.scale = Vector2(p[3], p[4])

func _w(pose: Dictionary, g: String, rot := 0.0, dx := 0.0, dy := 0.0, sx := 1.0, sy := 1.0) -> void:
	var p: Array = pose.get(g, [0.0, 0.0, 0.0, 1.0, 1.0])
	pose[g] = [p[0] + rot, p[1] + dx, p[2] + dy, p[3] * sx, p[4] * sy]

## Plays a card's motion: {"impact": s, "release": s, "fx": how its effect travels, "hits": [s...], "clip": name}.
## Empty when this unit has no motion set (the caller falls back to play_action).
func play_card(card_id: String, to: UiUnit = null) -> Dictionary:
	if mp == null:
		return {}
	var n := CardMotion.clip_for(card_id, mp.set_d)
	# what is given to a friend is held out to where that friend stands: a clip that reaches back over the shoulder may have one of its own for a friend in front
	if to != null and to != self and to.side == side and (to.position.x - position.x) * facing > 0.0 and mp.has_clip(n + "_ahead"):
		n += "_ahead"
	return play_clip(n)

## The crown of its head, in the parent's px.
func crown_point() -> Vector2:
	if bone != null and bone.bones().has("head"):
		var P: Array = bone.bones().head.pivot
		return position + sprite.position + bone._root() * bone.bone_xform("head", {}) * (Vector2(P[0], P[1]) + Vector2(0, -52))
	return position + body_point() - Vector2(0, sprite_size.y * FEET * 0.5)

## Plays a clip (or a slot name) from the unit's set; same result shape as play_card.
## The clip a slot ("strike", "guard" ...) or a name stands for in this figure's set, or "".
func clip_named(n: String) -> String:
	if mp == null:
		return ""
	if not mp.has_clip(n):
		var opts: Array = mp.set_d.get("slots", {}).get(n, [])
		n = String(opts[0]) if not opts.is_empty() else ""
	return n if n != "" and mp.has_clip(n) else ""

func play_clip(n: String) -> Dictionary:
	n = clip_named(n)
	if n == "":
		return {}
	var c: Dictionary = mp.set_d[n]
	var hits: Array = []
	for h in c.get("hits", []):
		hits.append(float(h) * float(c.dur))
	var imp := mp.play(n)
	return {"clip": n, "impact": imp, "release": mp.release_time(n), "dur": mp.duration(n), "fx": String(c.get("fx", "")), "hits": hits, "at": c.get("hits", []), "late": float(mp.late.get(n, 0.0)) / mp.rate()}

## The fall when this unit dies; returns its length (0 when there is none, and the caller just fades it).
func play_death() -> float:
	if mp == null or not mp.has_clip("death"):
		return 0.0
	mp.play("death")
	return mp.duration("death")

## It changes rank: whoever has legs walks there (true: the place is reached a frame at a time, _goes_to); what has none hops or glides, and is moved by the caller.
var _to_place := {}
func go_to(p: Vector2) -> bool:
	_to_place = {}
	if mp == null or bone == null:
		return false
	if mp.shift((p.x - position.x) / maxf(bone.ds, 0.001)):
		_to_place = {"from": position, "to": p}
		return true
	if mp.has_clip("step") and not mp.busy():
		mp.play("step")
	return false

func _goes_to() -> void:
	if _to_place.is_empty():
		return
	position = (_to_place.from as Vector2).lerp(_to_place.to, mp.shift_q())
	if mp.shift_q() >= 1.0:
		_to_place = {}

## Plays an action; returns the seconds until the blow lands so callers can sync effects.
func play_action(kind: String, dur := 0.62) -> float:
	if kind == "":
		kind = rig.get("anim", {}).get("attack", "swing")
	act = {"kind": kind, "t": 0.0, "dur": dur}
	return dur * 0.5

func default_attack() -> String:
	return rig.get("anim", {}).get("attack", "swing")

func play_hit(heavy := false, by := 0.0) -> void:
	if mp != null:
		mp.play_hit(heavy, by)
	hit_t = 0.0
	var tw := sprite.create_tween()
	tw.tween_property(sprite, "modulate", Color(1.6, 1.3, 1.3), 0.05)
	tw.tween_property(sprite, "modulate", Color(1, 1, 1), 0.25)

## The art of a thing this unit holds (the Alchemist's flask), for a thrown copy of it; null when it has none.
func held_texture(bone_name: String) -> Texture2D:
	if bone == null:
		return null
	if not bone.thrown.is_empty():
		return bone.thrown[0]   # a mouthful out of the vessel; the vessel stays in the hand
	if mp != null and mp.set_d.has("throws") and ResourceLoader.exists(String(mp.set_d.throws)):
		return load(String(mp.set_d.throws))      # he throws a plain one out of the pouch, not the good glass in his hand (the Transmuter's alembic, copper head and all, 2027-01-01)
	for l in bone.rig.get("layers", []):
		if String(l.bone) == bone_name:
			return bone.layer_tex.get(l.name, [null])[0]
	return null

## How dense that picture is over the rig's own grid, so the thrown copy keeps its size.
func held_density(bone_name: String) -> float:
	if bone != null:
		if not bone.thrown.is_empty():
			return BoneRig.density(bone.thrown)
		for l in bone.rig.get("layers", []):
			var e: Array = bone.layer_tex.get(l.name, [])
			if String(l.bone) == bone_name and not e.is_empty() and e[0] != null:
				return BoneRig.density(e)
	return 1.0

## Hand point in this view's local coordinates (projectile origin).
func hand_point() -> Vector2:
	# whoever holds a course casts out of that hand, out of the course itself (Cole, 2026-12-31: "anything that the elementalist casts should come out of his hand
	# with the course in it")
	if course != null and course.visible:
		return sprite.position + _palm() + Vector2(7.0 * facing, -15.0) * bone.ds      # out of the middle of what he holds
	if mp != null and bone != null and not mp.act.is_empty():
		var o: Array = mp.cast_from(bone)
		if mp.set_d.get("carries_bow", false) and String(mp.act.clip.get("fx", "")).begins_with("bolt") and bone.bones().has("crossbow"):
			var pv := Vector2(bone.bones().crossbow.pivot[0], bone.bones().crossbow.pivot[1])
			o = ["crossbow", pv.lerp(mp._far_point(bone, "crossbow"), 0.94)]      # at the nose of the bow, where it lay: not at the hand under the stock
		if not o.is_empty():
			return sprite.position + bone._root() * bone.bone_xform(String(o[0]), {}) * (o[1] as Vector2)
	# a clip can throw from another hand than its set's (the Pursuivant flings from his free hand)
	if mp != null and bone != null and not mp.act.is_empty() and mp.act.clip.has("hand") and bone.bones().has(String(mp.act.clip.hand)):
		return sprite.position + bone.bone_point(String(mp.act.clip.hand))
	if mp != null and mp.set_d.has("hand") and bone.bones().has(String(mp.set_d.hand)):
		return sprite.position + bone.bone_point(String(mp.set_d.hand))
	if bone != null:
		for b in [String(li_anim.get("hand", "")), "hand_f", "forearm_f", "hand_n", "head"]:
			if bone.bones().has(b):
				return sprite.position + bone.bone_point(b)
		return sprite.position + sprite_size * Vector2(0.5 + 0.25 * facing, 0.35)
	var hp: Array = rig.get("anim", {}).get("hand", [])
	if hp.is_empty():
		return sprite.position + sprite_size * Vector2(0.5 + 0.25 * facing, 0.35)
	return sprite.position + Vector2(hp[0], hp[1]) * rig_scale

func body_point() -> Vector2:
	return sprite.position + Vector2(sprite_size.x * 0.5, sprite_size.y * FEET * 0.55)


# ================================================================== Living Ink bone rigs
const ARM_F := ["upperarm_f", "forearm_f", "hand_f"]
const ARM_N := ["upperarm_n", "forearm_n", "hand_n"]
const REACH := ["arm", "claw", "jaw", "tail", "tentacle", "wing", "neck", "head", "pincer", "hand", "fist", "weapon", "sword", "axe",
	"spear", "hook", "mace", "staff", "blade", "scythe", "hammer", "censer", "lantern", "trunk", "tusk", "stinger", "tongue"]

## Idle breathing, the current action and the hit recoil, as bone angles. Humanoid bones get named motions; any other
## bone (tentacles, wings, tails) sways a little on its own phase, so every creature lives without hand-made tracks.
func _pose_bones() -> void:
	var B: Dictionary = bone.bones()
	var tt := t_idle + seed_phase
	var ang := {}
	var i := 0
	for b in B:
		i += 1
		var amp := 1.2 if B[b].parent != null else 0.0
		for r in REACH:
			if String(b).contains(r):
				amp = 2.2
				break
		ang[b] = amp * sin(tt * (0.9 + 0.13 * (i % 5)) + i * 0.7)
	ang["torso"] = ang.get("torso", 0.0) + 0.8 * sin(tt * 1.1)
	ang["head"] = ang.get("head", 0.0) + 1.4 * sin(tt * 1.3 + 0.5)
	var off := Vector2.ZERO
	var lean := 0.0
	var squash := 1.0 + 0.006 * sin(tt * 1.6)
	if not act.is_empty():
		var p: float = clamp(act.t / act.dur, 0.0, 1.0)
		var f := facing
		var wind := 0.0
		var strike := 0.0
		if p < 0.42:
			wind = p / 0.42
		elif p < 0.58:
			wind = 1.0 - (p - 0.42) / 0.16
			strike = (p - 0.42) / 0.16
		else:
			strike = 1.0 - (p - 0.58) / 0.42
		var kind: String = act.kind
		match kind:
			"cast", "raise", "ring", "wail":
				var lift: Array = li_anim.get("raise", ARM_F)
				for b in lift:
					if B.has(b):
						ang[b] = ang.get(b, 0.0) - f * 55.0 * min(1.0, p * 2.5) * (1.0 - max(0.0, (p - 0.7) / 0.3)) / (1 + lift.find(b))
				ang["head"] = ang.get("head", 0.0) - f * 6.0 * strike
				off.y -= 8.0 * strike
			"block":
				for b in ARM_N + ARM_F:
					if B.has(b):
						ang[b] = ang.get(b, 0.0) - f * 18.0 * strike
				off.x -= f * 4.0 * strike
			_:
				var swing := f * (-40.0 * wind + 95.0 * strike)
				var any_arm := false
				var arm: Array = li_anim.get("strike", ARM_F)
				for b in arm:
					if B.has(b):
						any_arm = true
						ang[b] = ang.get(b, 0.0) + swing * [1.0, 0.45, 0.2, 0.1][min(3, arm.find(b))]
				if not any_arm:
					for b in B:
						for r in REACH:
							if String(b).contains(r):
								ang[b] = ang.get(b, 0.0) + swing * 0.35
								break
				ang["torso"] = ang.get("torso", 0.0) + f * (-6.0 * wind + 9.0 * strike)
				lean = f * (-3.0 * wind + 5.0 * strike)
				off.x += f * 30.0 * strike
	if hit_t >= 0.0:
		var k: float = 1.0 - hit_t / 0.35
		lean -= facing * 4.0 * k
		off.x -= facing * 12.0 * k
		ang["torso"] = ang.get("torso", 0.0) - facing * 6.0 * k
		ang["head"] = ang.get("head", 0.0) - facing * 8.0 * k
	bone.angles = ang
	bone.offset = bone.base_offset + off
	bone.lean = lean
	bone.squash = squash
	bone.queue_redraw()

## What an Elementalist holds is alive (HandCourse): it stands in the palm, behind the fingers, in place of the picture on the "sign" bone.
var course: HandCourse = null
var _over: CanvasGroup = null
func _make_course() -> void:
	var z := INF
	for l in bone.rig.layers:
		if String(l.bone) == "sign" and not l.has("file"):
			z = minf(z, float(l.z))
	if z == INF or not bone.bones().has("hand_n"):
		return      # a given thing is in that hand
	bone.gone_bones = ["sign"]
	bone.split = z
	course = HandCourse.new()
	course.scale = Vector2.ONE * bone.ds
	sprite.add_child(course)
	_over = CanvasGroup.new()
	_over.fit_margin = 32.0
	_over.clear_margin = 32.0
	_over.material = body.material
	sprite.add_child(_over)
	var o := BoneRig.Over.new(bone)
	_over.add_child(o)
	for n in [_over, o]:
		StageLight.mark(n)

## The course he casts now: what is in his hand turns into it before it is thrown, and back when the arm has come home.
var _casting := ""
func begin_cast(e: String) -> void:
	if course != null:
		_casting = e

## Where what he holds stands, in the sprite: worked out from the hand as it is this moment.
func _palm() -> Vector2:
	var B: Dictionary = bone.bones()
	return bone._root() * bone.bone_xform("hand_n", {}) * (Vector2(B.sign.pivot[0], B.sign.pivot[1]) + Vector2(1, 13))

func held_course() -> String:
	return _casting if _casting != "" else (bone.variant if bone.variant != "" else "fire")

const TIPS := [Vector2(23, -21), Vector2(29, -20), Vector2(34, -13), Vector2(9, -18)]    # the fingertips and the thumb's, from the wrist (grid px)
func _tick_course(dt: float) -> void:
	if course == null:
		return
	if _casting != "" and (mp == null or mp.act.is_empty()):
		_casting = ""
	course.set_course(held_course())
	var B: Dictionary = bone.bones()
	var wrist := Vector2(B.hand_n.pivot[0], B.hand_n.pivot[1])
	var palm := Vector2(B.sign.pivot[0], B.sign.pivot[1]) + Vector2(1, 21)
	var xf: Transform2D = bone._root() * bone.bone_xform("hand_n", {})
	course.position = xf * palm
	course.tips = TIPS.map(func(q): return (xf * (wrist + q) - course.position) / bone.ds)
	var want := 1.0
	if mp != null:
		var life_act: Dictionary = mp.life.act if mp.life != null else {}
		var src: Dictionary = mp.act if not mp.act.is_empty() else life_act
		var keys: Array = src.clip.get("power", []) if not src.is_empty() else []
		if not keys.is_empty():
			var u: float = float(src.t) / float(src.clip.dur)
			for i in keys.size() - 1:
				if u >= float(keys[i][0]) and u <= float(keys[i + 1][0]):
					want = lerpf(float(keys[i][1]), float(keys[i + 1][1]), smoothstep(float(keys[i][0]), float(keys[i + 1][0]), u))
		elif mp.life != null and mp.life.stance != "":
			want = 1.3
	course.power = lerpf(course.power, want, 1.0 - exp(-dt / 0.05))
	course.visible = hp > 0 or mp == null or not mp.busy()
	if course.spent > 0.0:      # he has just thrown it: his palm is empty, and then it grows there again
		course.spent = maxf(0.0, course.spent - dt)
		course.scale = Vector2.ONE * bone.ds * (0.02 + 0.98 * smoothstep(0.42, 0.0, course.spent))
		if course.spent <= 0.0:
			course.scale = Vector2.ONE * bone.ds
	course.tick(dt, position + sprite.position + course.position)

## The Elementalist's attuned course held in the hand lights the hand, the face and whoever stands near (Cole,
## 2026-12-07): a light of the course's colour that follows the hand (RoomLight fx; fire flickers).
func _held_light() -> void:
	if bone == null or not bone.rig.has("variants") or bone.variant == "":
		return
	var id := "held%d" % get_instance_id()
	if not RoomLight.active or not is_visible_in_tree() or hp <= 0:
		RoomLight.fx_clear(id)
		return
	var e := held_course()
	var I: float = {"fire": 1.25, "frost": 0.45, "lightning": 1.0, "water": 0.22, "toxin": 0.34, "void": -0.5}.get(e, 0.5)
	var at := hand_point()
	if course != null:      # the light is the thing in the hand itself: as bright as it is now, and where it is
		I *= course.glow * course.power * clampf(course.scale.x / maxf(0.01, bone.ds), 0.0, 1.0)      # (an empty palm gives no light: a black cloud stood over his hand after he had given the void away)
		at = sprite.position + course.position + Vector2(0, -34.0 * bone.ds)
	RoomLight.fx_set(id, get_global_transform() * at, Elements.glow_of(e), I, 330.0 if e in ["fire", "lightning"] else 210.0, 6.0)

## An element has touched them (Elements.hit): it spreads over them from there, holds, and goes (shaders/fx_touch.gdshaderinc).
const TOUCH := {"fire": [1, 3.0, 120.0], "frost": [2, 2.6, 125.0], "lightning": [3, 2.3, 230.0], "water": [4, 4.0, 150.0], "toxin": [5, 3.2, 115.0], "void": [6, 2.6, 135.0], "mend": [7, 1.25, 190.0], "glint": [8, 0.62, 240.0],
	"blight": [9, 4.2, 190.0], "foul": [10, 3.4, 170.0], "scald": [11, 3.6, 150.0]}   # kind, seconds, how far
var _touch := {}
func touched(e: String, at: Vector2, m := 1.0) -> void:
	if e == "glint" and not _touch.is_empty():
		return      # (what burns or is wet stays so)
	if TOUCH.has(e):
		if not _touch.is_empty() and _touch.k != TOUCH[e]:
			_touch_old = _touch
			_touch_old["gone"] = 0.0
			_touch_old["slow"] = 9.0 if e == "lightning" else 1.0      # (a charge runs over what is on them and does not wash it off)
		if body != null and body.material is ShaderMaterial:
			(body.material as ShaderMaterial).set_shader_parameter("touch_seed", float(randi() % 900))
		_touch = {"k": TOUCH[e], "at": at, "t": 0.0, "m": m * (pow(clampf(sprite_size.y / 300.0, 1.0, 1.8), 2.0) if e != "glint" and e != "mend" else 1.0)}      # (on a giant it ended at the knees)

var _touch_old := {}
func _touch_tick(dt: float) -> void:
	if not _touch_old.is_empty() and body != null and body.material is ShaderMaterial:      # what the new one drives out goes in half a second
		var o := _touch_old
		o.t += dt
		o.gone += dt / (0.5 * float(o.get("slow", 1.0)))
		var m2: ShaderMaterial = body.material
		if o.gone >= 1.0:
			_touch_old = {}
			m2.set_shader_parameter("touch_kind2", 0)
		else:
			m2.set_shader_parameter("touch_kind2", int(o.k[0]))
			m2.set_shader_parameter("touch_at2", (get_parent() as CanvasItem).get_global_transform() * (o.at as Vector2) if get_parent() is CanvasItem else o.at)
			m2.set_shader_parameter("touch_r2", float(o.k[2]) * sqrt(float(o.m)))
			m2.set_shader_parameter("touch_k2", (1.0 - smoothstep(0.45, 1.0, float(o.t) / float(o.k[1]))) * (1.0 - float(o.gone)))
			m2.set_shader_parameter("touch_t2", o.t)
	if _touch.is_empty() or body == null or not body.material is ShaderMaterial:
		return
	_touch.t += dt
	var u: float = _touch.t / float(_touch.k[1])
	var sm: ShaderMaterial = body.material
	if u >= 1.0:
		sm.set_shader_parameter("touch_kind", 0)
		_touch = {}
		return
	sm.set_shader_parameter("touch_kind", int(_touch.k[0]))
	sm.set_shader_parameter("touch_at", (get_parent() as CanvasItem).get_global_transform() * (_touch.at as Vector2) if get_parent() is CanvasItem else _touch.at)
	sm.set_shader_parameter("touch_r", float(_touch.k[2]) * sqrt(float(_touch.m)) * (1.0 - pow(1.0 - minf(1.0, _touch.t / 0.30), 2.0)))
	sm.set_shader_parameter("touch_k", 1.0 - smoothstep(0.45, 1.0, u))
	sm.set_shader_parameter("touch_t", _touch.t)

func _exit_tree() -> void:
	RoomLight.fx_clear("held%d" % get_instance_id())

# ------------------------------------------------------------------ light and shadow (2026-11-29)
## The rig is drawn into one group so the fight's lights can shade it as a single figure, and a shadow node is laid
## on the floor behind it.
func _make_body() -> void:
	body = CanvasGroup.new()
	# a wide margin: the group is drawn only inside its children's bounds plus this, and the lit shader's rim reads
	# beyond the outline, so a thin margin cropped raised weapons and swings into a box (playtest 2026-12-01)
	body.fit_margin = 32.0
	body.clear_margin = 32.0
	if RoomLight.active:
		body_mat = RoomLight.material(UNIT_SH)
		body_mat.set_shader_parameter("relit", bone != null and bone.relit())
		body.material = body_mat
	sprite.add_child(body)
	for n in [self, sprite, body]:
		StageLight.mark(n)
	ring = Control.new()
	ring.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ring.draw.connect(_draw_ring)
	add_child(ring)
	move_child(ring, 0)
	shadow = ColorRect.new()
	shadow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	shadow.show_behind_parent = true
	shadow.size = SHADOW_BOX
	shadow_mat = ShaderMaterial.new()
	shadow_mat.shader = SHADOW_SH
	shadow_mat.set_shader_parameter("box", SHADOW_BOX)
	shadow_mat.set_shader_parameter("feet", SHADOW_BOX / 2.0)
	shadow.material = shadow_mat
	add_child(shadow)
	move_child(shadow, 0)

## Each frame: where the figure stands in the light, which way its shadows fall and how long and dark they are.
func _light_tick() -> void:
	if shadow == null or not is_inside_tree():
		return
	shadow.visible = RoomLight.active and not StageLight.on   # a measured room has its shadows on the floor itself (stage_floor)
	# the figure's views are made before the fight's room (and its lights) is set: take up the lit material when the
	# room's lights arrive, drop it when they go
	if RoomLight.active and body_mat == null and body != null:
		body_mat = RoomLight.material(UNIT_SH)
		body_mat.set_shader_parameter("relit", bone != null and bone.relit())
		body.material = body_mat
	elif not RoomLight.active and body_mat != null:
		body.material = null
		body_mat = null
	if _over != null and _over.material != body.material:
		_over.material = body.material
	if not RoomLight.active or StageLight.on:
		return
	var feet_l := sprite.position + Vector2(sprite_size.x * 0.5, sprite_size.y * FEET - 6.0)
	shadow.position = feet_l - SHADOW_BOX / 2.0
	var xf := get_global_transform()
	var gs: float = xf.get_scale().x
	var feet_g: Vector2 = xf * feet_l
	var hgt: float = sprite_size.y * FEET * gs
	var mid_g := feet_g - Vector2(0, hgt * 0.5)
	if body_mat != null:
		body_mat.set_shader_parameter("unit_c", mid_g)
		body_mat.set_shader_parameter("unit_half", Vector2(sprite_size.x * 0.32, hgt / gs * 0.5) * gs)
	shadow_mat.set_shader_parameter("width", sprite_size.x * 0.2)
	var top := RoomLight.strongest(mid_g, 2)
	# a shadow is as dark as its light is the room's main light: one fire throws a hard shadow, an even sky barely any
	var tot := maxf(RoomLight.total_reach(mid_g), 0.001)
	for i in 2:
		var s := Vector4.ZERO
		if i < top.size():
			var l: Dictionary = top[i].l
			var f: float = top[i].f
			var v: Vector2 = feet_g - l.pos
			var up: float = max(feet_g.y - l.pos.y, hgt * 0.4)
			# lights stand behind the company on the room's back wall: shadows fall away from them and toward us
			# along the floor, away from the light (the plates hide anything falling toward us)
			var dir := Vector2(v.x if abs(v.x) > 1.0 else 1.0, abs(v.x) * 0.06 + 4.0).normalized()
			var len_px: float = hgt * clamp(abs(v.x) / up + 0.35, 0.35, 1.5)
			if l.kind in ["moon", "sky"]:
				len_px = hgt * 0.9
			s = Vector4(dir.x, dir.y, len_px / gs, clamp(maxf(f * 0.8, 1.6 * f / tot), 0.0, 0.85) * (1.0 if i == 0 else 0.7))
		shadow_mat.set_shader_parameter("sh%d" % i, s)
	shadow_mat.set_shader_parameter("strength", RoomLight.look.shadow)
	# a relit figure is edged by the room's main light, which stands behind it in the painting (unit_lit back_*)
	if body_mat != null and bone != null and bone.relit():
		var bc := Color(0, 0, 0)
		var bdir := Vector2(0, -1)
		if not top.is_empty():
			var l0: Dictionary = top[0].l
			bdir = (l0.pos - mid_g).normalized()
			var share: float = clampf(1.6 * float(top[0].f) / tot, 0.0, 1.0)
			bc = l0.col * (0.25 + 0.75 * share) * RoomLight.look.get("back_rim", 0.9)
		body_mat.set_shader_parameter("back_dir", bdir)
		body_mat.set_shader_parameter("back_col", Vector3(bc.r, bc.g, bc.b))
