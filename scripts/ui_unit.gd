class_name UiUnit
extends Control
const SHIELD := preload("res://assets/art/ui/mark/shield.png")
static var TAB_BOX: StyleBox
var plate: Control
var plate_top: Control
var hp_bar: InkBar
var st_bar: InkBar
var _hp_rect := Rect2()
var _st_rect := Rect2()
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
## The plate hangs this far below the feet (board px): the floor with the figure's shadow and contact shows between (2026-12-23).
const PLATE_DROP := 13.0
const MAX_RISE := 400.0   # display px a figure may stand above its feet
var vial: UnitVial = null   # what is read under the figure, when the fight wears vials (main.gd vials()); else the plate below
var info: VBoxContainer
var name_l: Label
var status_r: RichTextLabel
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
	var m := MotionPlayer.new()
	if m.setup(Motion.set_name_for(key, String(u.side)), facing, seed_phase, bone):
		mp = m
		# rulers move with more weight than their court: slower wind-ups, longer holds (effects stay in sync)
		var tier := String(Data.ENEMIES.get(String(u.key), {}).get("tier", "")) if u.side != "hero" else ""
		mp.speed = 0.82 if tier == "boss" else (0.92 if tier == "elite" else 1.0)
	_setup_info(u)

func _setup_info(u: Dictionary) -> void:
	set_process(true)
	if main.vials():
		vial = UnitVial.make(self, u)
		_make_effects()
		return
	# the plate and its text sit above the room's foreground layer, which otherwise cuts across them
	plate = Control.new()
	plate.size = size
	plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
	plate.z_index = 10
	plate.draw.connect(_draw_plate)
	add_child(plate)
	# HP and stress as liquid in engraved channels (InkBar); their numbers and rims draw on a layer above them
	hp_bar = InkBar.new()
	hp_bar.setup("hp")   # foes keep their life in the same blood ampoule as the heroes (Cole, 2026-11-29)
	hp_bar.set_meta("no_flair", true)
	plate.add_child(hp_bar)
	if side == "hero":
		st_bar = InkBar.new()
		st_bar.setup("stress")
		st_bar.set_meta("no_flair", true)
		plate.add_child(st_bar)
	plate_top = Control.new()
	plate_top.size = size
	plate_top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	plate_top.draw.connect(_draw_plate_top)
	plate.add_child(plate_top)
	info = VBoxContainer.new()
	info.position = Vector2(0, sprite_size.y * FEET + 6 + PLATE_DROP)
	info.size = Vector2(size.x, 100)
	info.add_theme_constant_override("separation", 1)
	info.scale = Vector2(0.84, 0.84)   # the board is drawn at 1.2: keep the plates compact over the floor
	info.pivot_offset = Vector2(info.size.x / 2, 0)
	info.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info.z_index = 11
	add_child(info)
	name_l = UiStyle.label(u.name, 17, UiStyle.font_sc)
	name_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	info.add_child(name_l)
	var bar_space := Control.new()
	bar_space.custom_minimum_size = Vector2(size.x, 34)   # clears the HP bar (its numbers ride on it) and the stress strip drawn in _draw
	bar_space.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info.add_child(bar_space)
	status_r = UiStyle.rich(14)
	status_r.custom_minimum_size = Vector2(size.x, 20)
	status_r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info.add_child(status_r)
	_make_effects()

func _make_effects() -> void:
	# active effects ride above the figure's head as icon chips; the plate keeps what the unit is (armor, resistances)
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
	_make_shield_room()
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
	if hp_bar != null:
		var pf := -1.0
		if pred_hp >= 0 and pred_hp < hp:
			pf = float(pred_hp) / max(1, max_hp)
		hp_bar.set_value(float(hp) / max(1, max_hp), pf, _bars_ready)
		if side == "hero":
			hp_bar.set_broken(dd, _bars_ready)   # Death's Door: the ampoule is shattered and empty
		if st_bar != null:
			st_bar.set_value(clamp(stress / 100.0, 0.0, 1.0), -1.0, _bars_ready)
		_bars_ready = true
	if vial != null:
		vial.refresh(u, _bars_ready)
		_bars_ready = true
	_status_parts = _status_text(u)
	_fit_status()
	_build_effects(_effect_list(u))
	if side == "enemy":
		var it := Combat.intent_of(u)
		var tip: String = ("%s intends %s: %s" % [u.name, it.name, it.text]) if not it.is_empty() else String(u.name)
		# its traits, the rules it always plays by (2026-12-03: the lessons tell players to read them here)
		for t in Data.ENEMIES.get(String(u.get("key", "")), {}).get("traits", []):
			var tt: String = t.get("text", "")
			if t.get("on", "") == "hit":
				tt = tt.trim_suffix(".") + " (at most %d times a round)." % Combat.TRIGGER_LIMIT
			tip += "\n%s: %s" % [t.get("name", ""), tt]
		tooltip_text = tip if vial == null else ""   # the vial has a slip of its own
	queue_redraw()

var _status_parts := []
static var _tag_re: RegEx = null

## The line under the bar, always inside its plate: on one line where it fits, else Armor on one and the resistances on
## the next (a foe has no stress strip, so there is room for both), a size smaller where the plate is narrow.
func _fit_status() -> void:
	if status_r == null:
		return
	if _tag_re == null:
		_tag_re = RegEx.create_from_string("\\[img=(\\d+)x\\d+\\][^\\[]*\\[/img\\]|\\[[^\\]]*\\]")
	var w := size.x * 0.78
	if room > 0.0:
		w = min(w, room - 48.0)
	var avail := (w + 36.0 - 16.0) / 0.84
	var wide := func(t: String, fs: int) -> float:
		var icons := 0.0
		for m in _tag_re.search_all(t):
			icons += float(m.get_string(1)) if m.get_string(1) != "" else 0.0
		return UiStyle.font_rm.get_string_size(_tag_re.sub(t, "", true), HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + icons
	var lines := [" · ".join(_status_parts)]
	var fs := 14
	while fs > 12 and wide.call(lines[0], fs) > avail:
		fs -= 1
	if wide.call(lines[0], fs) > avail:
		lines = _status_parts
		fs = 14
		while fs > 10 and lines.any(func(l): return wide.call(l, fs) > avail):
			fs -= 1
	status_r.autowrap_mode = TextServer.AUTOWRAP_OFF
	status_r.add_theme_font_size_override("normal_font_size", fs)
	status_r.add_theme_constant_override("line_separation", -2 if lines.size() > 1 else 0)
	(info.get_child(1) as Control).custom_minimum_size.y = 34.0 if side == "hero" or lines.size() < 2 else 25.0
	if block > 0 and lines.size() > 1:   # Armor stands beside the shield's foot
		lines = ["\u2003\u2003" + String(lines[0])] + lines.slice(1)
	status_r.text = "[center]" + "\n".join(lines) + "[/center]"

func _status_text(u: Dictionary) -> Array:
	## What the unit is, not what is on it: Armor, resistances and weaknesses, the Elementalist's attunement.
	## Everything that comes and goes (Block, Ward, element stacks, statuses) is an icon above the head.
	var parts := []
	if u.armor > 0:
		parts.append(UiStyle.icon_tag("s_armor", 18) + "Armor %d/%d" % [int(u.get("plate", 0)), Combat.armor_cap(u)])
	var rs: Dictionary = u.get("resist", {})
	if not rs.is_empty():
		var groups := {"immune": [], "resist": [], "weak": []}
		for k in rs:
			groups[rs[k]].append("phys" if k == "physical" else (UiStyle.icon_tag("e_" + k, 16) if UiStyle.icon("e_" + k) != null else k))
		var bits := []
		for g in ["immune", "resist", "weak"]:
			if not groups[g].is_empty():
				# commas between kinds, so "res phys, water" never reads as "res phys(water)" (playtest 2026-12-01)
				bits.append("[color=%s]%s %s[/color]" % ["#62804f" if g == "weak" else "#9c3d2b", {"immune": "imm", "resist": "res", "weak": "weak"}[g], ", ".join(groups[g])])
		parts.append(" · ".join(bits))
	if u.side == "hero" and u.key in ["elementalist"]:
		var e: String = Data.ELEMENTS[u.attuned]
		parts.append("[color=#%s]attuned: %s[/color]" % [Data.ELEMENT_COLOR[e].to_html(false), e])
	return parts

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
			out.append(["e_" + e, nm, u.elements[e], "%s %d (%s)\n%s\nSits Stable: a Volatile course landing on it sets off a Conjunction." % [nm, u.elements[e], e.capitalize(), Data.KEYWORDS.get(nm, "")], Data.ELEMENT_COLOR[e]])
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
	var shot_pi: int = int(st.get("shot_pierce", 0)) + int(st.get("pierce_plus", 0))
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
	var sig := JSON.stringify(list.map(func(x): return [x[0], x[1], x[2]]))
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
			chip.add_theme_stylebox_override("panel", _roundel(true))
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
		chip.mouse_filter = Control.MOUSE_FILTER_PASS
		effects.add_child(chip)
		chips.append(chip)
	_place_effects()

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
	# the plate (HP, block, stress) draws on its own child above the room's foreground layer
	if plate != null:
		plate.queue_redraw()

## The width this unit's plate may use, set by the board from the spacing to its neighbours (0 = no limit).
var room := 0.0

func set_room(r: float) -> void:
	room = r
	if vial != null:
		vial.lay()
	if info == null:
		return
	var iw: float = size.x if room <= 0.0 else min(size.x, (room - 8.0) / 0.84)
	# narrow the children first: a container can never be set narrower than its children's minimum width,
	# and a box left wider than intended sits off-centre once it is shifted by the intended width
	for c in info.get_children():
		if c is Control:
			c.custom_minimum_size.x = min(c.custom_minimum_size.x, iw)
	if name_l != null:
		name_l.clip_text = true
		name_l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		name_l.add_theme_font_size_override("font_size", 17 if iw >= 200.0 else 15)
	_fit_status()
	info.size = Vector2(iw, info.size.y)
	var aw: float = info.size.x   # the width it actually took
	info.position.x = (size.x - aw) / 2.0
	info.pivot_offset = Vector2(aw / 2.0, 0)
	plate.queue_redraw()

var _shield := -1.0     # 0..1: how far the bars have made room for the Block shield
var _shield_tw: Tween
func _make_shield_room() -> void:
	if plate == null:
		return
	var to := 1.0 if block > 0 else 0.0
	if _shield < 0.0 or not is_inside_tree():
		_shield = to
		return
	if _shield_tw != null and _shield_tw.is_valid():
		_shield_tw.kill()
	if is_equal_approx(_shield, to):
		return
	_shield_tw = create_tween()
	_shield_tw.tween_method(func(v: float): _shield = v; plate.queue_redraw(), _shield, to, 0.15)

func _draw_plate() -> void:
	var fy := feet_y()
	var cx := size.x / 2
	# hp bar on a parchment tablet so it reads over the floor; never wider than the gap to the next unit
	var w := size.x * 0.78
	if room > 0.0:
		w = min(w, room - 48.0)
	# compact (Cole, 2026-12-06: the plates ran over the tops of the hands and hid the belt): name, the bar with its
	# numbers on it, the stress strip, then what the unit is, in 80 px
	fy += PLATE_DROP
	var tab := Rect2(cx - w / 2 - 18, fy, w + 36, 80)
	if TAB_BOX == null:
		TAB_BOX = UiStyle.tex_box("btn_parch")
	plate.draw_style_box(TAB_BOX, tab)
	# the Block shield stands inside the plate, never over its edge where a neighbour's plate would cover it: the bars
	# give it room at their left end while there is Block
	var give := 22.0 * maxf(0.0, _shield)
	var r := Rect2(cx - w / 2 + give, fy + 22, w - give, 18)
	_hp_rect = r
	if hp_bar != null:
		hp_bar.position = r.position
		hp_bar.size = r.size
	if side == "hero":
		_st_rect = Rect2(r.position.x, r.end.y + 2, r.size.x, 5)
		if st_bar != null:
			st_bar.position = _st_rect.position
			st_bar.size = _st_rect.size
	if plate_top != null:
		plate_top.size = plate.size
		plate_top.queue_redraw()

## What sits over the bars: the value, Death's Door, the predicted result and the Block badge.
func _draw_plate_top() -> void:
	var r := _hp_rect
	var cx := size.x / 2
	var f := UiStyle.font_sc
	var txt := "%d / %d" % [hp, max_hp]
	if dd:
		txt = "DEATH'S DOOR · grit %d" % grit
	if pred_hp >= 0 and pred_hp != hp:
		txt += "  →  %s" % (str(pred_hp) if pred_hp > 0 else "✝")
	# the numbers on the bar itself, cream ringed in ink so they read over blood and empty glass alike
	# centred on the glass's body, clear of its neck (2 bar heights and a bit, shaders/ink_bar)
	var tcol := Color("ffc6b4") if (pred_hp >= 0 and pred_hp < hp) or dd else Color("fff6e2")
	var bw := r.size.x - clampf(r.size.y * 2.0, 9.0, 56.0) - r.size.y * 0.3
	var fs := 17
	while fs > 12 and f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > r.size.x - 8.0:
		fs -= 1
	var tw := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var at := Vector2(maxf(r.position.x + 4.0, r.position.x + (bw - tw) / 2.0), r.position.y + r.size.y / 2.0 + fs * 0.27)
	plate_top.draw_string_outline(f, at, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 6, Color(UiStyle.INK, 0.92))
	plate_top.draw_string(f, at, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, tcol)
	if block > 0:
		# the shield before the bars, the Block on it (tools/art/ui/marks.py)
		var b := Rect2(r.position.x - 35, r.position.y - 2, 32, 36)
		plate_top.draw_texture_rect(SHIELD, b, false, Color(1, 1, 1, maxf(0.0, _shield)))
		var bfs := 17 if block < 100 else 13
		var bat := Vector2(b.position.x, b.position.y + 21)
		plate_top.draw_string_outline(f, bat, str(block), HORIZONTAL_ALIGNMENT_CENTER, 32, bfs, 5, Color(0.05, 0.07, 0.11, 0.95))
		plate_top.draw_string(f, bat, str(block), HORIZONTAL_ALIGNMENT_CENTER, 32, bfs, Color("fff6e2"))

## The plate, with the floor between it and the feet, in this view's own px.
func plate_rect() -> Rect2:
	if vial != null:
		var b := vial.box().grow(5.0)
		b = b.merge(Rect2(b.position.x, -3.0, b.size.x, 6.0))
		return Rect2(vial.position + b.position * vial.scale, b.size * vial.scale)
	var w := size.x * 0.78
	if room > 0.0:
		w = minf(w, room - 48.0)
	return Rect2(size.x / 2 - w / 2 - 18, feet_y() - 4.0, w + 36, 84.0 + PLATE_DROP)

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
	t_idle += delta
	if not act.is_empty():
		act.t += delta
		if act.t >= act.dur:
			act = {}
	if hit_t >= 0.0:
		hit_t += delta
		if hit_t > 0.35:
			hit_t = -1.0
	_pose()

func _pose() -> void:
	if mp != null:
		mp.dd = dd
		mp.apply(bone, get_process_delta_time())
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
func play_card(card_id: String) -> Dictionary:
	if mp == null:
		return {}
	return play_clip(CardMotion.clip_for(card_id, mp.set_d))

## Plays a clip (or a slot name) from the unit's set; same result shape as play_card.
func play_clip(n: String) -> Dictionary:
	if mp == null:
		return {}
	if not mp.has_clip(n):
		var opts: Array = mp.set_d.get("slots", {}).get(n, [])
		n = String(opts[0]) if not opts.is_empty() else ""
	if n == "" or not mp.has_clip(n):
		return {}
	var c: Dictionary = mp.set_d[n]
	var hits: Array = []
	for h in c.get("hits", []):
		hits.append(float(h) * float(c.dur))
	var imp := mp.play(n)
	return {"clip": n, "impact": imp, "release": mp.release_time(n), "dur": mp.duration(n), "fx": String(c.get("fx", "")), "hits": hits}

## The fall when this unit dies; returns its length (0 when there is none, and the caller just fades it).
func play_death() -> float:
	if mp == null or not mp.has_clip("death"):
		return 0.0
	mp.play("death")
	return mp.duration("death")

## A small hop when the unit changes rank.
func play_step() -> void:
	if mp != null and mp.has_clip("step") and not mp.busy():
		mp.play("step")

## Plays an action; returns the seconds until the blow lands so callers can sync effects.
func play_action(kind: String, dur := 0.62) -> float:
	if kind == "":
		kind = rig.get("anim", {}).get("attack", "swing")
	act = {"kind": kind, "t": 0.0, "dur": dur}
	return dur * 0.5

func default_attack() -> String:
	return rig.get("anim", {}).get("attack", "swing")

func play_hit(heavy := false) -> void:
	if mp != null:
		mp.play_hit(heavy)
	hit_t = 0.0
	var tw := sprite.create_tween()
	tw.tween_property(sprite, "modulate", Color(1.6, 1.3, 1.3), 0.05)
	tw.tween_property(sprite, "modulate", Color(1, 1, 1), 0.25)

## The art of a thing this unit holds (the Alchemist's flask), for a thrown copy of it; null when it has none.
func held_texture(bone_name: String) -> Texture2D:
	if bone == null:
		return null
	for l in bone.rig.get("layers", []):
		if String(l.bone) == bone_name:
			return bone.layer_tex.get(l.name, [null])[0]
	return null

## How dense that picture is over the rig's own grid, so the thrown copy keeps its size.
func held_density(bone_name: String) -> float:
	if bone != null:
		for l in bone.rig.get("layers", []):
			var e: Array = bone.layer_tex.get(l.name, [])
			if String(l.bone) == bone_name and not e.is_empty() and e[0] != null:
				return BoneRig.density(e)
	return 1.0

## Hand point in this view's local coordinates (projectile origin).
func hand_point() -> Vector2:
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

## The Elementalist's attuned course held in the hand lights the hand, the face and whoever stands near (Cole,
## 2026-12-07): a light of the course's colour that follows the hand (RoomLight fx; fire flickers).
func _held_light() -> void:
	if bone == null or not bone.rig.has("variants") or bone.variant == "":
		return
	var id := "held%d" % get_instance_id()
	if not RoomLight.active or not is_visible_in_tree() or hp <= 0:
		RoomLight.fx_clear(id)
		return
	var c: Color = Vfx.EL.get(bone.variant, Color.WHITE)
	var I := 0.55 if bone.variant != "void" else 0.3
	if bone.variant == "fire":   # a flame breathes
		var t := Time.get_ticks_msec() / 1000.0 + float(get_instance_id() % 97)
		I *= 1.0 + 0.12 * sin(t * 7.3) + 0.07 * sin(t * 13.1)
	RoomLight.fx_set(id, get_global_transform() * hand_point(), c, I, 240.0)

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
