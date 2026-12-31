class_name Hub
extends Control
## The abbey, played by clicking: the cloister garth with its doors, each building's interior with its keeper,
## the shop panel on each keeper's object, the company at the cross and the church that leads to the doors.
## Also the title screen: the sky above the abbey, and on Play the view sinks slowly into the garth.

var main: Node
var cam: Node2D            # holds the lit scene; slides for the title pan
var world: Node2D
var sky: Sprite2D
var ui: Control
var hud: Control
var caption: Label
var fade: ColorRect
var spots: Array = []      # [{id, poly: PackedVector2Array, label, outline: Node}] in hit priority order
var place := ""            # "garth" or a room id
var hover_id := ""
var panel: Control = null
var input_on := false
var guests: Array = []     # roster heroes resting in the Guesthouse, by rest slot
var keepers: Array = []    # the room's KeeperFigure parts (each copy), told when the player looks at the keeper
var panel_spot := ""       # the hotspot that opens this room's panel (lessons point at it)

const GARTH := "res://assets/art/hub/garth/"
const INT := "res://assets/art/hub/int/"
const SKY_H := 1400.0
## The title rests partway down the sky, where the abbey's rooftops and the smoke from its chimney rise into the
## bottom of the frame under the moon (2026-12-04: a frame of pure sky read flat).
const TITLE_PAN := 860.0
const GILT := Color("e3b65e")   # the title's one gold: hover text, lozenges, the rule
const DISCORD_INVITE := "https://discord.gg/xHvkPQNhpN"   # permanent invite to the Ostium server (2026-12-04)
const ROOM_NAMES := {"smithy": "the Smithy", "infirmarium": "the Infirmarium", "almonry": "the Almonry", "cellarium": "the Cellarium",
	"sacristy": "the Sacristy", "scriptorium": "the Scriptorium", "chapter": "the Chapter House", "guesthouse": "the Guesthouse"}
const ROOM_OF := {"undercroft": "smithy", "infirmarium": "infirmarium", "almonry": "almonry", "cellarium": "cellarium",
	"sacristy": "sacristy", "scriptorium": "scriptorium", "chapter": "chapter", "guesthouse": "guesthouse"}

func _ready() -> void:
	# lessons point at hotspots by id ("hub:guesthouse"), or at this room's panel ("hub:panel")
	Tutor.provide("hub", func(id: String) -> Rect2:
		if not visible:
			return Rect2()
		var want := panel_spot if id == "panel" else id
		if place == "garth" and ring != null:
			if want == "company_cross":
				return company_btn.get_global_rect() if company_btn != null else Rect2()
			var key: String = {"undercroft": "smithy"}.get(want, want)
			var r := ring.rect_of(key)
			if r.size == Vector2.ZERO and ring.has_method("face"):
				ring.face(key)   # turn to it; the next placement finds it in view
			elif r.size != Vector2.ZERO:
				ring.point_at(key)   # ringed along its own roofs and walls (Cole, 2026-12-30): a box never fits a church
				Tutor.traced()
			return get_global_transform() * r if r.size != Vector2.ZERO else Rect2()
		for sp in spots:
			if sp.id == want:
				var r := Rect2(sp.poly[0], Vector2.ZERO)
				for p in sp.poly:
					r = r.expand(p)
				if still_room:
					r.position += world.position
				return get_global_transform() * r
		return Rect2())
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	clip_contents = false   # its scenes are painted past the stage, to fill any window (scripts/stage.gd)
	cam = Node2D.new()
	add_child(cam)
	ui = Control.new()
	ui.size = size
	ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(ui)
	hud = Control.new()
	hud.size = size
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(hud)
	caption = Label.new()
	caption.add_theme_font_override("font", UiStyle.font_sc)
	caption.add_theme_font_size_override("font_size", 22)
	caption.add_theme_color_override("font_color", Color("f3e3c0"))
	caption.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.9))
	caption.add_theme_constant_override("shadow_offset_x", 2)
	caption.add_theme_constant_override("shadow_offset_y", 2)
	caption.add_theme_constant_override("shadow_outline_size", 6)
	caption.mouse_filter = Control.MOUSE_FILTER_IGNORE
	caption.visible = false
	add_child(caption)
	fade = ColorRect.new()
	fade.color = Color(0, 0, 0, 0)
	fade.size = size
	Stage.bleed(fade)
	fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(fade)

# ================================================================== the garth
## The yard (Cole, 2026-12-05: the abbey rebuild): the whole abbey round a green, seen from its middle (AbbeyRing, the
## baked 360-degree panorama). Drag or the arrow keys (A and D) turn the view; hovering a building lifts it and shows its
## plaque; clicking it goes in. The company is no longer stood in the yard: it lives in the UI (the Company button).
var ring: AbbeyRing = null
var yard_heading := 0.0     # where the player was facing, so leaving a building brings them back facing its door
var demo_noted := false   # the browser demo's note about the abbey, shown on the first arrival in the yard
var company_btn: Control = null   # the row of company headshots at the foot of the yard view
const RING_ROOM := {"smithy": "smithy", "almonry": "almonry", "cellarium": "cellarium", "infirmarium": "infirmarium",
	"guesthouse": "guesthouse", "scriptorium": "scriptorium", "sacristy": "sacristy", "chapter": "chapter"}

func show_garth() -> void:
	Telemetry.where("abbey: garth")
	RoomLight.clear()   # the last fight's lights are not the abbey's (relit figures fall back to their painted key)
	Run.meta_load()
	if not Run.guest and not SaveIO.exists(Run.meta_path()):
		Run.meta_save()   # a new abbey's starting company is kept, so the church shows the heroes the yard did
	_clear_scene()
	place = "garth"
	Sfx.world("abbey")
	Sfx.ambience("amb.abbey")
	Sfx.music("mus.abbey")
	ring = AbbeyRing.new()
	ring.can_input = func(): return visible and input_on and panel == null and title_ui == null
	if Demo.active():
		ring.lock = Demo.BUILDING   # the demo: the yard stays turned to the church
	ring.keep_out = _hud_rects
	world.add_child(ring)
	ring.set_heading(yard_heading)
	ring.building_pressed.connect(_ring_pressed)
	ring.saints_answered.connect(_saints_answered)
	_hud()
	if main != null and main.coop != null:
		main.coop.set_place("the garth")
	if title_ui == null and input_on and Demo.active():
		if not demo_noted:   # once a visit; clicking another building says it again
			demo_noted = true
			note(Demo.ABBEY_NOTE)
	elif title_ui == null and input_on:   # not behind the title screen: the lesson waits for the player to arrive
		Tutor.offer("abbey_garth")

func _ring_pressed(key: String) -> void:
	if not input_on or panel != null:
		return
	yard_heading = ring.heading
	if Demo.active() and key != Demo.BUILDING:
		note(Demo.ABBEY_NOTE)
		return
	if RING_ROOM.has(key):
		var room: String = RING_ROOM[key]
		Sfx.play("hub.building.enter." + room)
		_go(func(): show_room(room))
	elif key == "church":
		if main.coop.session() and not main.coop.is_host:
			note("%s leads the company through the doors and chooses the descent. You go down with it when it sets out." % main.coop.slot_name(1))
		else:
			Sfx.play("hub.church")
			_go(func(): main.open_church())

## The company at the foot of the yard view, in the courtyard only (Cole, 2026-12-05: headshots, not a text button):
## one framed oval portrait per hero who will descend, in marching order with their name beneath, and an empty oval
## for each place still open. Any of them opens the company panel.
const FACE_SZ := Vector2(100, 118)
const FACE_GAP := 20.0
const FACE_SHADER := """
shader_type canvas_item;
// the portrait cut to an oval over a dark ground, a little lifted on hover
uniform float lift = 0.0;
uniform float empty = 0.0;
uniform vec2 box = vec2(100.0, 118.0);
varying vec2 lp;   // this rect's own pixels (UV is the face's place in its whole sheet)
void vertex() {
	lp = VERTEX;
}
void fragment() {
	vec2 q = (lp / box - 0.5) * 2.0;
	float r = length(q);
	float inside = 1.0 - smoothstep(0.97, 1.0, r);
	vec4 t = texture(TEXTURE, UV);
	vec3 ground = mix(vec3(0.16, 0.13, 0.11), vec3(0.05, 0.04, 0.04), smoothstep(0.0, 1.0, r));
	vec3 c = mix(ground, t.rgb * (0.92 + 0.22 * lift), t.a * (1.0 - empty));
	c = mix(c, c * 0.55, smoothstep(0.55, 1.0, r) * 0.6);   // the oval's edge in shadow
	COLOR = vec4(c, inside);
}
"""

func _company_button() -> void:
	var heroes: Array = Abbey.party_heroes()
	var n_max := int(Abbey.A.party_max)
	var shown: int = clamp(max(heroes.size() + 1, int(Abbey.A.party_min)), 1, n_max)   # the company and one open place
	var w := shown * FACE_SZ.x + (shown - 1) * FACE_GAP
	# held to the window's bottom edge, not the stage's (Cole, 2026-12-05: lower): on a window taller than 16:10 the
	# yard runs on below the stage and the row follows it down
	var foot := Control.new()
	foot.position = Vector2(800 - w / 2.0, 0)
	foot.size = Vector2(w, 1000)
	foot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(foot)
	Stage.bleed(foot, Stage.BOTTOM)
	company_btn = Control.new()
	company_btn.anchor_top = 1.0
	company_btn.anchor_bottom = 1.0
	company_btn.anchor_right = 1.0
	company_btn.offset_top = -(FACE_SZ.y + 30 + 8)
	company_btn.offset_bottom = -8
	company_btn.mouse_filter = Control.MOUSE_FILTER_IGNORE
	foot.add_child(company_btn)
	var sh := Shader.new()
	sh.code = FACE_SHADER
	for i in shown:
		var h: Dictionary = heroes[i] if i < heroes.size() else {}
		var b := Button.new()
		b.flat = true
		b.focus_mode = Control.FOCUS_NONE
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.position = Vector2(i * (FACE_SZ.x + FACE_GAP), 0)
		b.size = FACE_SZ
		for st in ["normal", "hover", "pressed", "focus", "hover_pressed"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		var tr := TextureRect.new()
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		tr.size = FACE_SZ
		tr.pivot_offset = FACE_SZ / 2.0
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m := ShaderMaterial.new()
		m.shader = sh
		m.set_shader_parameter("box", FACE_SZ)
		tr.material = m
		b.add_child(tr)
		if h.is_empty():
			# an open place: an empty dark oval with a small cross of ink in it
			tr.texture = load("res://assets/art/icons/ostia.png")
			m.set_shader_parameter("empty", 1.0)
			tr.modulate = Color(1, 1, 1, 0.75)
			var plus := _shadow_label("+", 40, UiStyle.font_sc)
			plus.size = FACE_SZ
			plus.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			plus.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			plus.modulate = Color(1, 1, 1, 0.55)
			b.add_child(plus)
			b.tooltip_text = "An open place in the company: up to %d descend" % n_max
		else:
			tr.texture = UiFlair.hero_face(h)
			var hurt := not Array(h.get("injuries", [])).is_empty()
			b.tooltip_text = "%s\n%s · level %d\nStress %d%s" % [h.name, Data.HEROES[h.key].name, int(h.get("level", 1)), int(h.get("stress", 0)),
				"\nInjured: " + ", ".join(Array(h.injuries).map(func(k): return Run.C.injuries[k].name if Run.C.injuries.has(k) else String(k).replace("_", " "))) if hurt else ""]
			if h.get("lent", false):
				b.tooltip_text = "%s\n%s · level %d\nLent by the Prior for one descent." % [h.name, Data.HEROES[h.key].name, int(h.get("level", 1))]
		var frame := UiFlair.cameo(tr, 1.0, false, true, true, 4.0)
		if h.is_empty():
			frame.modulate = Color(1, 1, 1, 0.5)
		# the name on a line beneath, the first name only (the epithet is in the tooltip)
		var nl := _shadow_label(String(h.name).split(" ")[0] if not h.is_empty() else "", 19, UiStyle.font_sc)
		nl.position = Vector2(i * (FACE_SZ.x + FACE_GAP) - 20, FACE_SZ.y + 2)
		nl.size = Vector2(FACE_SZ.x + 40, 26)
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		company_btn.add_child(nl)
		b.mouse_entered.connect(func():
			m.set_shader_parameter("lift", 1.0)
			tr.create_tween().tween_property(tr, "scale", Vector2(1.06, 1.06), 0.14).set_trans(Tween.TRANS_QUAD))
		b.mouse_exited.connect(func():
			m.set_shader_parameter("lift", 0.0)
			tr.create_tween().tween_property(tr, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_QUAD))
		b.pressed.connect(func():
			if input_on and panel == null:
				Sfx.play("hub.hero.select")
				open_panel("company"))
		company_btn.add_child(b)

const BRAZIER_AT := Vector2(642, 556)   # the brazier's bowl, from grim/garth.js (BRAZIER at X -1.1, Z 5.3)

## Embers and smoke rising off the brazier, and crows crossing the sky now and then.
func _garth_life() -> void:
	var soft := GradientTexture2D.new()
	soft.fill = GradientTexture2D.FILL_RADIAL
	soft.fill_from = Vector2(0.5, 0.5)
	soft.fill_to = Vector2(1.0, 0.5)
	soft.width = 64
	soft.height = 64
	var sg := Gradient.new()
	sg.set_color(0, Color(1, 1, 1, 1))
	sg.set_color(1, Color(1, 1, 1, 0))
	soft.gradient = sg
	# smoke: slow grey puffs that widen as they climb and lean east with the forge smoke
	var sm := CPUParticles2D.new()
	sm.position = BRAZIER_AT + Vector2(0, -36)
	sm.texture = soft
	sm.amount = 14
	sm.lifetime = 6.0
	sm.preprocess = 6.0
	sm.direction = Vector2(0.15, -1)
	sm.spread = 10.0
	sm.initial_velocity_min = 22.0
	sm.initial_velocity_max = 34.0
	sm.gravity = Vector2(6, -2)
	sm.scale_amount_min = 0.5
	sm.scale_amount_max = 0.8
	var sc := Curve.new()
	sc.add_point(Vector2(0, 0.4))
	sc.add_point(Vector2(1, 2.6))
	sm.scale_amount_curve = sc
	var sgr := Gradient.new()
	sgr.set_color(0, Color(0.16, 0.14, 0.13, 0.0))
	sgr.add_point(0.15, Color(0.18, 0.16, 0.15, 0.32))
	sgr.set_color(sgr.get_point_count() - 1, Color(0.2, 0.19, 0.18, 0.0))
	sm.color_ramp = sgr
	world.add_child(sm)
	# embers: sparks lifted by the heat, flickering out on the way up
	var em := CPUParticles2D.new()
	em.position = BRAZIER_AT + Vector2(0, -22)
	em.amount = 18
	em.lifetime = 1.8
	em.preprocess = 2.0
	em.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	em.emission_rect_extents = Vector2(26, 4)
	em.direction = Vector2(0, -1)
	em.spread = 18.0
	em.initial_velocity_min = 40.0
	em.initial_velocity_max = 95.0
	em.gravity = Vector2(10, -12)
	em.scale_amount_min = 1.0
	em.scale_amount_max = 2.2
	var eg := Gradient.new()
	eg.set_color(0, Color(1.0, 0.85, 0.45, 1.0))
	eg.add_point(0.5, Color(1.0, 0.45, 0.12, 0.8))
	eg.set_color(eg.get_point_count() - 1, Color(0.6, 0.15, 0.05, 0.0))
	em.color_ramp = eg
	var add := CanvasItemMaterial.new()
	add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	em.material = add
	world.add_child(em)
	# crows: one now and then, or a few together, crossing high over the garth
	var flock := Node2D.new()
	world.add_child(flock)
	var t := Timer.new()
	t.wait_time = randf_range(3.0, 7.0)
	t.one_shot = true
	flock.add_child(t)
	t.timeout.connect(func():
		var n := 1 if randf() < 0.6 else randi_range(2, 4)
		var dir := 1.0 if randf() < 0.5 else -1.0
		var y0 := randf_range(30.0, 190.0)
		for i in n:
			_crow(flock, dir, y0 + randf_range(-30, 30), i * randf_range(0.2, 0.6))
		t.start(randf_range(9.0, 22.0)))
	t.autostart = true

func _crow(parent: Node, dir: float, y: float, delay: float) -> void:
	var frames := [Lighting.tex_at(GARTH + "crow_0.png"), Lighting.tex_at(GARTH + "crow_1.png"), Lighting.tex_at(GARTH + "crow_2.png")]
	if frames[0] == null:
		return
	var s := Sprite2D.new()
	s.texture = frames[1]
	s.flip_h = dir < 0
	var k := randf_range(0.42, 0.7)
	s.scale = Vector2(k, k)
	s.modulate = Color(0.62, 0.6, 0.58)
	s.position = Vector2(-Stage.off.x - 60 if dir > 0 else 1600 + Stage.off.x + 60, y)   # from the window's edge
	parent.add_child(s)
	var speed := randf_range(150.0, 230.0)
	var dur := 1720.0 / speed
	var tw := s.create_tween()
	tw.tween_interval(delay)
	tw.tween_property(s, "position", s.position + Vector2(dir * 1720.0, randf_range(-60, 40)), dur)
	tw.tween_callback(s.queue_free)
	# wingbeats with glides between them
	var ph := randf() * 10.0
	var beat := func(_v: float):
		var tt := Time.get_ticks_msec() / 1000.0 + ph
		var glide := fmod(tt, 3.0) > 1.9
		s.texture = frames[1] if glide else frames[[0, 1, 2, 1][int(tt * 9.0) % 4]]
	s.create_tween().set_loops().tween_method(beat, 0.0, 1.0, 0.1)

## The company at the fire (2026-12-02, Cole: they stood round the cross with nothing to do). Each slot is a place
## with something to do in it (party.json act): sit on the bench warming at the brazier, kneel at the cross, stand
## at the fire, bend over the map on the crate. Only some callings can sit or kneel in their gear (a robe or the
## Bulwark's door would go through the ground), so those places go to them first; the rest stand.
const CAN_BEND := ["alchemist", "duelist", "hexweaver"]
var cast := {}

func _cast_company(slots: Array, company: Array) -> Dictionary:
	var out := {}
	var free: Array = range(company.size())
	for want in ["sit", "kneel"]:
		for p in slots:
			if String(p.get("act", "")) != want or out.has(int(p.slot)):
				continue
			for i in free:
				if CAN_BEND.has(String(company[i].key)):
					out[int(p.slot)] = i
					free.erase(i)
					break
	for p in slots:
		if not out.has(int(p.slot)) and not free.is_empty():
			out[int(p.slot)] = free.pop_front()
	return out

func _garth_hero(p: Dictionary, company: Array) -> void:
	# the company as they look in a fight: each slot draws its hero's own figure, standing where the old painting stood
	var slot := int(p.slot)
	var hi: int = int(cast.get(slot, slot))
	if hi < company.size() and _hero_figure(company[hi], Vector2(p.feet[0], p.feet[1] + 6), float(p.h), float(p.z), String(p.get("act", "")), int(p.get("face", 1))):
		return
	var s := Sprite2D.new()
	s.centered = false
	s.texture = Lighting.tex_at(GARTH + p.png)
	s.position = Vector2(p.feet[0] - p.w / 2.0, p.feet[1] - p.h + 6)
	Lighting.light_sprite(s, Lighting.tex_at(GARTH + p.png.replace(".png", "_n.png")), p.z, false)
	world.add_child(s)

# ================================================================== an interior
func show_room(room: String) -> void:
	Telemetry.where("abbey: " + room)
	RoomLight.clear()   # the last fight's lights are not the abbey's (relit figures fall back to their painted key)
	Run.meta_load()
	_clear_scene()
	place = room
	Sfx.world("abbey")
	Sfx.ambience("amb.abbey." + room)
	Sfx.music("mus.abbey." + room)
	if FileAccess.file_exists(ROOMS + room + "/room.json"):
		_still_room(room)
		return
	var dir := INT + room + "/"
	Lighting.load_scene(dir + room + ".light.json")
	var R: Dictionary = Lighting._json(dir + "room.json")
	var sprites: Array = R.sprites.duplicate()
	sprites.sort_custom(func(a, b): return a.z > b.z)
	guests = []
	if room == "guesthouse":
		for h in Run.meta.roster:
			if not Run.meta.party.has(h.id):
				guests.append(h)
	var keeper: Dictionary = {}
	_layer(dir, "bg")
	for s in sprites:
		if s.id == "keeper":
			keeper = s
		elif str(s.id).begins_with("hero_"):
			var gi := int(str(s.id).trim_prefix("hero_"))
			if gi < guests.size():
				var old: Texture2D = Lighting.tex_at(dir + s.png)
				var w: float = old.get_width() if old else 150.0
				var hgt: float = old.get_height() if old else 300.0
				if not _hero_figure(guests[gi], Vector2(s.pos[0] + w / 2.0, s.pos[1] + hgt), hgt, float(s.z)):
					_room_sprite(dir, s, -1)
		else:
			_room_sprite(dir, s, -1)
	keepers = []
	if keeper.has("li"):
		_li_keeper(keeper, "main")
	elif keeper.has("parts"):
		_keeper_parts(dir, keeper, "main", -1)
	else:
		_room_sprite(dir, keeper, -1)
	if "mid" in R.layers:
		_layer(dir, "mid")
		if keeper.has("li") and keeper.li.has("over_mid"):
			_li_keeper(keeper, "over_mid")   # arms that reach over the desk, the body behind it
		if keeper.has("parts") and not (keeper.get("anim", {}).get("over_mid", []) as Array).is_empty():
			_keeper_parts(dir, keeper, "over_mid", -1)   # arms that reach over the desk, the body behind it
		if keeper.get("over_cut") != null and not keeper.has("li"):
			if keeper.has("parts"):
				_keeper_parts(dir, keeper, "main", int(keeper.over_cut))
			else:
				_room_sprite(dir, keeper, int(keeper.over_cut))
	if "fg" in R.layers:
		_layer(dir, "fg")
	if keeper.has("parts") and not (keeper.get("anim", {}).get("over", []) as Array).is_empty():
		_keeper_parts(dir, keeper, "over", -1)   # what the keeper holds above the counter or anvil, over the foreground
	if keeper.has("li") and keeper.li.has("over"):
		_li_keeper(keeper, "over")   # what the keeper holds above the anvil, over the foreground
	var hs: Dictionary = R.hotspots
	var order := ["keeper"]
	for k in hs:
		if str(k).begins_with("hero_") and int(str(k).trim_prefix("hero_")) < guests.size():
			order.append(k)
	order += [R.panel, "exit"]
	panel_spot = String(R.panel)
	for k in order:
		if not hs.has(k):
			continue
		var lab: String = hs[k].label
		if str(k).begins_with("hero_"):
			var g: Dictionary = guests[int(str(k).trim_prefix("hero_"))]
			lab = "%s, %s" % [g.name, Data.HEROES[g.key].name]
		spots.append({"id": k, "poly": _poly(hs[k].poly), "label": lab, "outline": _outline(dir + "hover/%s_outline.png" % k)})
	_signs(false)
	UiFlair.motes(world, Rect2(-400, -125, 2400, 1250), 60)   # dust drifting through the Abbey's light, out to the window
	_hud()
	if main != null and main.coop != null:
		main.coop.set_place(ROOM_NAMES.get(room, room))
	Tutor.event("room:" + room)
	Tutor.offer("room_" + room)

## The rebuilt interiors (Cole, 2026-12-05): one ink picture of the room at rest, drawn past the stage on every side
## (art/abbey_mock/room_bake.py), that drifts a little with the mouse as if you were looking round. The keeper stands
## in it with their work; hovering rings them in light and clicking them opens their panel. Back to the yard by the
## sign at the foot of the view, or Esc.
const ROOMS := "res://assets/art/hub/rooms/"
const DRIFT := Vector2(34, 22)   # how far the room drifts at the window's edge, px
var still_room := false

func _still_room(room: String) -> void:
	var dir := ROOMS + room + "/"
	if TableSet.has(room):      # its keeper sells over a table of their own: the room has it in it
		TableSet.enter(room)
		dir = TableSet.DIR + room + "/room/"
	var R: Dictionary = Lighting._json(dir + "room.json")
	still_room = true
	guests = []
	keepers = []
	var pic := Sprite2D.new()
	pic.centered = false
	pic.texture = Lighting.tex_at(dir + String(R.still))
	var ps := float(R.get("pic_scale", 1.0))   # drawn at 2x, shown at half (sharp at 2560 x 1440)
	pic.scale = Vector2.ONE / ps
	# plain linear, no mipmaps: between its drawn size and half of it (any window from 1600 x 1000 to 4K) the picture's
	# own pixels are sharper than a blend with its half-size copy
	pic.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	pic.position = ((Vector2(1600, 1000) - pic.texture.get_size() / ps) * 0.5).round()
	world.add_child(pic)
	Stage.shore(world, Rect2(pic.position, pic.texture.get_size() / ps))
	# the keeper live over the room drawn without them, then what stands in front of them (scripts/live_keeper.gd)
	if R.has("live") and BoneRig.has_rig(String(R.live.rig)):
		var L: Dictionary = R.live
		var bx := Rect2(L.box[0], L.box[1], L.box[2], L.box[3])
		var mb := Rect2(L.mult[0], L.mult[1], L.mult[2], L.mult[3])
		var lk := LiveKeeper.make(String(L.rig), bx, bool(L.flip), Lighting.tex_at(dir + "mult.png"), mb, L.get("lamps", []), ("table_" if TableSet.has(room) else "abbey_") + room, L.get("hide", []))
		world.add_child(lk)
		keepers.append(lk)      # looked at, they leave their work and look up
		var fr := Sprite2D.new()
		fr.centered = false
		fr.texture = Lighting.tex_at(dir + "front.webp")
		fr.scale = Vector2.ONE / ps
		fr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR   # as the room's picture, so the two match where they meet
		fr.position = Vector2(L.front[0], L.front[1])
		world.add_child(fr)
	bench = null
	_lay_bench()
	var hs: Dictionary = R.hotspots
	for k in hs:
		spots.append({"id": k, "poly": _poly(hs[k].poly), "label": String(hs[k].label), "outline": _outline(dir + "hover/%s_outline.png" % k)})
	panel_spot = String(R.panel)
	_signs(false)
	UiFlair.motes(world, Rect2(-400, -125, 2400, 1250), 60)
	_hud()
	if main != null and main.coop != null:
		main.coop.set_place(ROOM_NAMES.get(room, room))
	Tutor.event("room:" + room)
	Tutor.offer("room_" + room)

## What lies on the keeper's table, seen from the door (TableView has the same things from above).
var bench: Node2D = null
func _lay_bench() -> void:
	if not still_room or not TableSet.has(place):
		return
	if bench != null and is_instance_valid(bench):
		bench.queue_free()
	bench = Node2D.new()
	world.add_child(bench)
	var sh := Node2D.new()
	bench.add_child(sh)
	var kit := TableSet.enter(place)
	for w in (load(TableSet.SHOPS[place]) as GDScript).goods(kit):
		var p := TablePiece.new()
		bench.add_child(p)
		p.setup(kit, w.place, w.id, w.at, sh)
		p.pose(0.0)

## Out of a rebuilt room: a small board at the foot of the view (the door is behind you), like the yard's company row.
func _back_sign() -> void:
	var b := Button.new()
	b.text = "Back to the yard"
	b.add_theme_font_override("font", UiStyle.font_sc)
	b.add_theme_font_size_override("font_size", 22)
	b.add_theme_color_override("font_color", Color("2b1d12"))
	b.add_theme_color_override("font_hover_color", Color("5a2a10"))
	for st in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(st, ShopPanel.sbox("btn", 16))
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.tooltip_text = "Back out into the yard (Esc)"
	b.size = Vector2(250, 52)
	Ink.link(b, true, true)   # a hand pointing back out, written at the foot of the room (2026-12-17)
	var foot := Control.new()
	foot.position = Vector2(800 - 125, 0)
	foot.size = Vector2(250, 1000)
	foot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(foot)
	Stage.bleed(foot, Stage.BOTTOM)
	b.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM, Control.PRESET_MODE_KEEP_SIZE, 18)
	foot.add_child(b)
	b.pressed.connect(func():
		if input_on and panel == null:
			Sfx.play("hub.building.exit")
			_go(show_garth))

func _process(dt: float) -> void:
	_sign_sway(dt)
	if not still_room or world == null:
		return
	var want := Vector2.ZERO
	if input_on and panel == null:
		var m := (get_local_mouse_position() - Vector2(800, 500)) / Vector2(800, 500)
		want = -m.clamp(Vector2(-1, -1), Vector2(1, 1)) * DRIFT
	world.position = world.position.lerp(want, clamp(dt * 2.5, 0.0, 1.0))

## A keeper drawn in parts, set to work (KeeperFigure). `cut` >= 0 draws only what lies above that screen line (the
## hands resting on a counter, drawn again over the counter).
func _keeper_parts(dir: String, p: Dictionary, which: String, cut: int) -> void:
	var k := KeeperFigure.make(dir, p, float(p.z), which, world)
	keepers.append(k)
	if cut < 0:
		world.add_child(k)
		return
	var clip := Control.new()
	clip.clip_contents = true
	clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip.size = Vector2(1600, cut)
	clip.add_child(k)
	world.add_child(clip)

## A keeper in the Living Ink manner (2026-12-02 grit pass): the rig, set to work (LiKeeper).
func _li_keeper(p: Dictionary, which: String) -> void:
	var k := LiKeeper.make(p, which, world)
	keepers.append(k)
	if which == "over_mid" and p.get("over_cut") != null:
		# only what rises above the counter or table top comes back over it
		var clip := Control.new()
		clip.clip_contents = true
		clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		clip.size = Vector2(1600, float(p.over_cut))
		clip.add_child(k)
		world.add_child(clip)
		return
	world.add_child(k)

func _room_sprite(dir: String, p: Dictionary, cut: int) -> void:
	if p.is_empty():
		return
	var s := Sprite2D.new()
	s.centered = false
	s.texture = Lighting.tex_at(dir + p.png)
	s.position = Vector2(p.pos[0], p.pos[1])
	if cut >= 0:
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, s.texture.get_width(), max(0, cut - p.pos[1]))
	Lighting.light_sprite(s, Lighting.tex_at(dir + p.png.replace(".png", "_n.png")), p.z, false)
	world.add_child(s)

## Draws a hero's Living Ink figure (their path's rig if they have one) with its feet at `feet`, `height` px tall,
## standing at ease (HubFigure) in a texture that keeps rendering, lit like the painted scene around it. False when the
## hero has no rig.
func _hero_figure(h: Dictionary, feet: Vector2, height: float, z: float, act := "", face := 1) -> bool:
	var key: String = h.key
	if String(h.get("subclass", "")) != "" and BoneRig.has_rig("%s__%s" % [h.key, h.subclass]):
		key = "%s__%s" % [h.key, h.subclass]
	if not BoneRig.has_rig(key):
		return false
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])
	var gy := float(j.ground)
	var k: float = height / (gy - float(ink[1]) + 4.0)
	# render the whole canvas (with a margin): a rig's recorded ink box can be tighter than its posed layers
	var pad := 40.0
	var cw := float(j.canvas[0]) + pad * 2.0
	var ch := float(j.canvas[1]) + pad * 2.0
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(ceili(cw * k), ceili(ch * k))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var bone := BoneRig.new()
	bone.setup(key, Vector2(j.canvas[0], j.canvas[1]) * k)
	bone.base_offset = Vector2(pad, pad) * k
	bone.offset = bone.base_offset
	if j.has("variants"):
		bone.set_variant(Data.ELEMENTS[0])
	vp.add_child(bone)
	# at home the company stands at ease and breathes (2026-12-02), not frozen in its fight stance
	var fig := HubFigure.new()
	vp.add_child(fig)
	fig.setup(bone, key, str(h.get("id", h.get("name", key))), k, act)
	world.add_child(vp)
	var s := Sprite2D.new()
	s.centered = false
	s.texture = vp.get_texture()
	var cx := (float(ink[0]) + float(ink[2])) / 2.0
	s.position = feet - Vector2((cx + pad) * k, (gy + pad) * k)
	if face < 0:   # turned to face left (towards the cross, the fire, the others): mirror about the same feet
		s.flip_h = true
		s.position.x = feet.x - (float(vp.size.x) - (cx + pad) * k)
	Lighting.light_sprite(s, null, z, false)
	world.add_child(s)
	return true

# ================================================================== shared scene bits
func _exit_tree() -> void:
	TableSet.leave()

func _clear_scene() -> void:
	TableSet.leave()
	if ring != null:
		yard_heading = ring.heading
	ring = null
	company_btn = null
	still_room = false
	if world:
		world.queue_free()
	world = Node2D.new()
	cam.add_child(world)
	if sky:
		cam.move_child(sky, 0)
	spots = []
	hover_id = ""
	caption.visible = false
	for c in hud.get_children():
		c.queue_free()
	Lighting.mats = []

func _layer(dir: String, name: String) -> void:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = Lighting.tex_at(dir + name + ".png")
	s.position = Lighting.frame_offset(s.texture)   # painted past the stage: its middle is the frame
	Lighting.light_layer(s, dir + name)
	world.add_child(s)

## The keeper's object glows (playtest 2026-12-01: new players did not know what to click in a room). Until it has
## been opened once, its hover outline breathes gently on its own, so the thing to click is plain without a label.
## The garth's doors are to get physical signboards painted on the buildings (an art task), not UI labels.
func _signs(garth: bool) -> void:
	if garth or Run.meta.get("panels_seen", []).has(place):
		return
	for sp in spots:
		if String(sp.id) != panel_spot or sp.outline == null:
			continue
		var glow := Sprite2D.new()
		glow.centered = false
		glow.texture = (sp.outline as Sprite2D).texture
		glow.position = (sp.outline as Sprite2D).position
		glow.modulate = Color(1, 0.92, 0.7, 0.0)
		world.add_child(glow)
		var tw := glow.create_tween().set_loops()
		tw.tween_property(glow, "modulate:a", 0.75, 0.9).set_trans(Tween.TRANS_SINE)
		tw.tween_property(glow, "modulate:a", 0.1, 0.9).set_trans(Tween.TRANS_SINE)

func _outline(path: String) -> Node:
	var t := Lighting.tex_at(path)
	if t == null:
		return null
	var s := Sprite2D.new()
	s.centered = false
	s.texture = t
	s.position = Lighting.frame_offset(t)
	s.visible = false
	world.add_child(s)
	return s

func _poly(pts: Array) -> PackedVector2Array:
	var o := PackedVector2Array()
	for p in pts:
		o.append(Vector2(p[0], p[1]))
	return o

const OSTIA_AT := Rect2(1460, 16, 136, 54)   # the dish and its count

## What the yard's own HUD covers, in stage px: a building's plaque keeps clear of it (abbey_ring.gd)
func _hud_rects() -> Array:
	var out := [OSTIA_AT]
	if presence != null and is_instance_valid(presence):
		var board: Control = presence.get_meta("board")
		out.append(Rect2(0, 0, board.position.x + board.size.x, board.position.y + board.size.y))
	return out

## The only HUD: the ostia dish, top right, and in a room a quiet reminder that the door leads back out.
func _hud() -> void:
	var dish := TextureRect.new()
	dish.texture = load("res://assets/art/icons/ostia.png")
	dish.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	dish.size = Vector2(54, 54)
	dish.position = OSTIA_AT.position
	dish.mouse_filter = Control.MOUSE_FILTER_PASS   # so its tooltip shows (it ignored the mouse, and the count had no name, 2026-12-10)
	hud.add_child(dish)
	var l := _shadow_label("%d" % int(Run.meta.ostia), 26)
	l.position = Vector2(1516, 24)
	l.size = Vector2(80, 40)
	hud.add_child(l)
	var won := UiFeel.count(l, "ostia", int(Run.meta.ostia), "%d", 1, 0.45)
	if won > 0:
		UiFeel.earned(dish.get_global_rect(), 0.45, won)   # brought home from the road
	dish.tooltip_text = "Ostia: lead badges of the order. The abbey's coin: spent in its rooms, earned by descents."
	l.tooltip_text = dish.tooltip_text
	l.mouse_filter = Control.MOUSE_FILTER_PASS
	_presence()
	if place == "garth" and ring != null:
		_company_button()   # the company's headshots, the yard only
	elif still_room:
		_back_sign()   # a rebuilt room's way out

## Co-op: who is in the abbey and where. A sign that hangs on chains out of the top of the screen (Cole, 2026-12-26: no
## post, which would end in mid-air on a wider screen): a carved head with the host's name tag, a plank for each player
## with their heroes' likenesses, a bare lath while a place is free, and the tags one presses. It is as long as the
## company is. The host's plank is bound in brass and carries the key. Pictures: scripts/coop_wood.gd.
var presence: Control = null
var sign_place := ""              # where it was hung last
var _seen := 0.0                  # which way the view faced a moment ago
var _drifted := 0.0
var _turned := 0.0

## The sign hangs before our eyes: it lags as the view turns, and swings on when the view comes to rest (Cole, 2026-12-26).
func _sign_sway(dt: float) -> void:
	if presence == null or not is_instance_valid(presence):
		return
	var turn := 0.0
	if ring != null and is_instance_valid(ring):
		turn = angle_difference(_seen, ring.view_heading()) / maxf(dt, 0.004)
		_seen = ring.view_heading()
	elif world != null and is_instance_valid(world):      # a room: the view drifts a little after the pointer
		turn = (_drifted - world.position.x) / maxf(dt, 0.004) / 300.0
		_drifted = world.position.x
	turn = clampf(turn, -1.6, 1.6)
	var jerk := clampf(turn - _turned, -0.5, 0.5)      # it hangs back as the view sets off, and runs on as it stops
	_turned = turn
	for h in presence.get_children():
		if h is CoopHang and h.up == null:
			h.lean = clampf(-0.03 * turn, -0.018, 0.018)
			h.push(-0.022 * jerk)

## `fresh`: it comes down on its chains (on arriving in the yard); otherwise it is only written anew.
func _presence(fresh := false) -> void:
	var was := Vector2.ZERO      # written anew, it goes on swinging as it did
	if presence != null and is_instance_valid(presence):
		var h: CoopHang = presence.get_meta("swing")
		was = Vector2(h.a, h.v)
		presence.hide()      # at once: it is only gone at the end of the frame
		presence.queue_free()
	presence = null
	if main == null or main.coop == null or not main.coop.session():
		return
	var co: Coop = main.coop
	presence = Control.new()
	presence.mouse_filter = Control.MOUSE_FILTER_IGNORE
	presence.position = Vector2(4, 0)
	hud.add_child(presence)
	var swing := CoopHang.at(presence, Vector2(170, -60))      # each plank hangs from the one above, and trails it a little
	swing.a = was.x
	swing.v = was.y
	presence.set_meta("swing", swing)
	CoopWood.pic(swing, "sign_head")
	CoopWood.word(swing, "The Company", Rect2(56, 80, 228, 40), 33, "cut", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_bl)
	var tag := co.my_tag
	if tag == "":
		var ips := Coop.addresses()
		tag = "%s's abbey" % co.slot_name(1) if not co.is_host else (String(ips[0]) if not ips.is_empty() else "your address")
	var tl := CoopWood.word(swing, tag, Rect2(86, 123, 168, 32), 25, "cut")
	if co.is_host:
		CoopWood.press(swing, Rect2(74, 122, 192, 33), func():
			DisplayServer.clipboard_set(tag)
			note("Copied: %s." % tag), [tl],
			"Your name tag. Companions type it under Play Together on the title. Click to copy it." if co.online
			else "Companions knock at this address (port %d). Over the internet, share a VPN such as Tailscale, or forward the port. Click to copy it." % Coop.PORT)
	var kind := "By address" if co.my_tag == "" and co.is_host else ("Open to all" if co.open_gate else ("Private gate" if co.online else "By address"))
	CoopWood.word(swing, "%s  \u00b7  %d of %d" % [kind, co.players.size(), int(co.rules.get("places", Coop.MAX_PLAYERS))], Rect2(52, 155, 236, 26), 20, "it")
	var y := 210.0
	var n := 0
	var party: Array = Abbey.party_heroes()
	var under := func(prev: CoopHang, at_y: float) -> CoopHang:
		var h := CoopHang.at(presence, Vector2(170, at_y - 23.0), 1.0, false, prev)
		h.a = was.x
		return h
	for p in co.players:
		swing = under.call(swing, y)
		var sl := int(p.slot)
		var part: String = "sign_p0" if sl == 1 else ["sign_p1", "sign_p2"][n % 2]
		CoopWood.pic(swing, part, Vector2(0, y - {"sign_p0": 210.0, "sign_p1": 297.0, "sign_p2": 384.0}[part]))
		var mine: Array = party.filter(func(h): return co.owner_of_hero(h) == sl)
		# one or two heroes stand beside the name; more of them, or a long name, and they go small under its end
		var broad := UiStyle.font_sc.get_string_size(String(p.name), HORIZONTAL_ALIGNMENT_LEFT, -1, 23).x
		var small := mine.size() > 2 or broad > 210.0 - 40.0 * mine.size()
		var k := 0.8 if small else 1.0
		var step := 40.0 * k
		var x := (272.0 if small else 266.0) - step * maxi(mine.size() - 1, 0)
		var w := (x - 22.0 * k if not mine.is_empty() else 282.0) - 58.0
		for h in mine:      # in the order of the company
			CoopWood.face(swing, h, Vector2(x, y + (47.0 if small else 32.0)), k)
			x += step
		CoopWood.word(swing, String(p.name), Rect2(58, y + (1 if small else 5), 226.0 if small else w, 33), 27, "cut", HORIZONTAL_ALIGNMENT_LEFT)
		CoopWood.word(swing, String(co.places.get(sl, "the garth")), Rect2(58, y + 35, w, 26), 20, "it", HORIZONTAL_ALIGNMENT_LEFT)
		y += 87.0
		n += 1
	var free: int = int(co.rules.get("places", Coop.MAX_PLAYERS)) - co.players.size()
	if free > 0:
		swing = under.call(swing, y)
		CoopWood.pic(swing, "sign_free", Vector2(0, y - 471.0))
		CoopWood.word(swing, "a place is free" if free == 1 else "%s places are free" % ["", "", "two", "three"][mini(free, 3)], Rect2(58, y, 224, 38), 20, "dim", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_it)
		y += 61.0
	y += 4.0
	swing = under.call(swing, y)
	if co.is_host:
		CoopWood.button(swing, "sign_tag_l", "House rules", 20, func(): HostRules.open(main, co, co.open_gate), Vector2(0, y - 536.0), "cut", "Who comes in, and what guests may do.", Rect2(34, y, 130, 42))
		CoopWood.button(swing, "sign_tag_r", "Settings", 20, _settings, Vector2(0, y - 536.0), "cut", "Volume, display and pacing. The company stays together (Esc).", Rect2(176, y, 130, 42))
		y += 67.0      # apart from the others: what ends it
		swing = under.call(swing, y)
		CoopWood.button(swing, "sign_tag", "Close the gate", 20, _close_gate, Vector2(0, y - 449.0), "cut", "", Rect2(86, y, 168, 42))
	else:
		CoopWood.button(swing, "sign_tag_l", "Settings", 20, _settings, Vector2(0, y - 536.0), "cut", "Volume, display and pacing. You stay in the company (Esc).", Rect2(34, y, 130, 42))
		CoopWood.button(swing, "sign_tag_r", "Leave", 20, _go_home, Vector2(0, y - 536.0), "cut", "Go home to your own abbey.", Rect2(176, y, 130, 42))
	var board := Control.new()      # what it covers, for the houses' plaques to keep clear of (_hud_rects)
	board.size = Vector2(312, y + 44.0)      # a click on it goes no further, to the house behind
	presence.add_child(board)
	presence.move_child(board, 0)
	presence.set_meta("board", board)
	CoopWood.pic(CoopHang.at(presence, Vector2(361, -90), 1.0, true), "sign_lantern")
	if not is_inside_tree():
		return
	if sign_place != place:      # through a door: it swings as we come in
		sign_place = place
		CoopHang.stir(presence, 0.075)
	if not fresh or UiStyle.reduced_motion():
		return
	presence.position.y = -(y + 60.0)
	var drop := presence.create_tween()
	drop.tween_property(presence, "position:y", 0.0, 0.46).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	drop.tween_callback(func():
		Sfx.play("ui.open")
		CoopHang.stir(presence, 0.09))
	drop.tween_property(presence, "position:y", -11.0, 0.12).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	drop.tween_property(presence, "position:y", 3.0, 0.12).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	drop.tween_property(presence, "position:y", 0.0, 0.14).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)

## Out of the game. An open gate is taken down at Epic first, so that nobody finds it standing with no one behind it.
func _quit_game() -> void:
	Telemetry.session_end("quit")
	if main != null and main.coop != null and main.coop.online:
		get_tree().create_timer(2.0, true, false, true).timeout.connect(get_tree().quit)
		await main.coop.link.leave()
	get_tree().quit()

## With guests in the abbey a second press is asked for: it sends them all home.
func _close_gate(b: Button) -> void:
	if main.coop.players.size() < 2 or CoopWood.sure(b, "Send all home?"):
		_leave_company()

func _go_home(b: Button) -> void:
	if CoopWood.sure(b, "Leave them?"):
		_leave_company()

## The settings, over the abbey, while a company is together (Cole, 2026-12-26: the title, where they stand, would end it).
func _settings() -> void:
	if main.settings_sheet == null or not is_instance_valid(main.settings_sheet):
		main.settings_sheet = SettingsPanel.open(main)   # not as in a fight: the playtest switch belongs on it here

func _leave_company() -> void:
	var co: Coop = main.coop
	var was_host := co.is_host
	co.leave()
	if was_host:
		note("The gate is closed. The abbey is yours alone again.")
		show_garth()
	else:
		main.coop_lost()

## The seven saints over the church door touched in their order (scripts/abbey_ring.gd SAINT_ORDER): the playtest
## switch shows in Settings from now on, on this computer (kept with the settings, not the save). Cole, 2026-12-20.
func _saints_answered() -> void:
	var first := not bool(UiStyle.settings.get("playtest_seen", false))
	UiStyle.settings["playtest_seen"] = true
	if first:
		UiStyle.settings["playtest_new"] = true
	UiStyle.save_settings()
	Sfx.play("hub.saint.answer")   # the heads turn and a great bell answers (tools/audio/saints.py)
	if first:
		note("High over the door, seven stone heads turn to you. Something has opened in Settings, under Game.", 7.0)
	else:
		note("The seven saints know you already. Settings, under Game.", 4.0)

## A short line on a parchment slip at the foot of the view, fading after a while.
## `hold`: seconds it stays before it fades (longer for something the player must not miss).
func note(text: String, hold := 4.0) -> void:
	var box := PanelContainer.new()
	box.add_theme_stylebox_override("panel", ShopPanel.sbox("btn", 18))
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", UiStyle.font_it)
	l.add_theme_font_size_override("font_size", 19)
	l.add_theme_color_override("font_color", Color("2b1d12"))
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.custom_minimum_size = Vector2(620, 0)
	box.add_child(l)
	box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.z_index = 30
	box.add_to_group("yard_note")
	add_child(box)
	box.reset_size()
	box.position = Vector2(800 - box.size.x / 2, 1000 - box.size.y - (190 if place == "garth" and panel == null else 40))   # in the yard, over the company's faces
	var tw := box.create_tween()
	tw.tween_interval(hold)
	tw.tween_property(box, "modulate:a", 0.0, 0.8)
	tw.tween_callback(box.queue_free)

func _shadow_label(t: String, fs: int, font: FontFile = null) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_override("font", font if font else UiStyle.font_sc)
	l.add_theme_font_size_override("font_size", fs)
	l.add_theme_color_override("font_color", Color("f3e3c0"))
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.9))
	l.add_theme_constant_override("shadow_offset_x", 2)
	l.add_theme_constant_override("shadow_offset_y", 2)
	l.add_theme_constant_override("shadow_outline_size", 6)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l

# ================================================================== input
func _gui_input(ev: InputEvent) -> void:
	if not input_on or panel != null:
		return
	if ev is InputEventMouseMotion:
		_hover(ev.position)
	elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		_hover(ev.position)
		if hover_id != "":
			_click(hover_id)

func _unhandled_key_input(ev: InputEvent) -> void:
	if not visible or not input_on or (main.settings_sheet != null and is_instance_valid(main.settings_sheet)):
		return
	if ev is InputEventKey and ev.pressed and not ev.echo and ev.keycode == KEY_ESCAPE:
		get_viewport().set_input_as_handled()   # one press does one thing: it also opened the settings over the way back (Cole, 2026-12-29)
		if panel != null:
			close_panel()
		elif place != "garth":
			_go(show_garth)
		elif not main.coop.session():
			back_to_title()   # Esc in the courtyard: the view rises back to the sky and the title (2026-12-03)
		else:
			_settings()      # in company Esc opens the settings, as in a fight; the gate is closed, or left, from the sign

func _hover(p: Vector2) -> void:
	var hit := ""
	var lab := ""
	var q := p - (world.position if still_room else Vector2.ZERO)   # the room's polygons drift with it
	for s in spots:
		if Geometry2D.is_point_in_polygon(q, s.poly):
			hit = s.id
			lab = s.label
			break
	if hit != hover_id:
		# silent, like every plain button (Cole, 2026-12-04: the hiss over the shop doors)
		for s in spots:
			if s.outline:
				s.outline.visible = s.id == hit
		hover_id = hit
		for k in keepers:
			if is_instance_valid(k):
				k.attending = hit == "keeper" or (still_room and hit == panel_spot)
		mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if hit != "" else Control.CURSOR_ARROW
	caption.visible = hit != ""
	if hit != "":
		caption.text = lab
		caption.reset_size()
		caption.position = (p + Vector2(18, 14)).clamp(Vector2(8, 8), size - caption.size - Vector2(8, 8))

func _click(id: String) -> void:
	caption.visible = false
	if place == "garth":
		if Demo.active() and ROOM_OF.has(id):
			note(Demo.ABBEY_NOTE)
		elif ROOM_OF.has(id):
			var room: String = ROOM_OF[id]
			Sfx.play("hub.building.enter." + room)
			_go(func(): show_room(room))
		elif id == "church":
			if main.coop.session() and not main.coop.is_host:
				note("%s leads the company through the doors and chooses the descent. You go down with it when it sets out." % main.coop.slot_name(1))
			else:
				Sfx.play("hub.church")
				_go(func(): main.open_church())
		elif id.begins_with("company"):
			Sfx.play("hub.hero.select")
			open_panel("company")
		return
	if id == "exit":
		Sfx.play("hub.building.exit")
		_go(show_garth)
	elif id == "keeper" and not still_room:
		_speak()
	elif id.begins_with("hero_"):
		Sfx.play("hub.hero.select")
		open_panel("company", int(guests[int(id.trim_prefix("hero_"))].id))
	else:
		Sfx.play("ui.open")
		open_panel(place)

## A keeper's line, in a little scroll beside them.
func _speak() -> void:
	var k: Dictionary = Abbey.A.keepers.get(place, {})
	if k.is_empty():
		return
	var poly: PackedVector2Array = spots.filter(func(s): return s.id == "keeper")[0].poly
	var top := Vector2(INF, INF)
	for v in poly:
		if v.y < top.y:
			top = v
	var box := PanelContainer.new()
	box.add_theme_stylebox_override("panel", ShopPanel.sbox("btn", 18))
	var l := Label.new()
	l.text = "%s:  \"%s\"" % [k.name, Abbey.pick(k.hello)]
	l.add_theme_font_override("font", UiStyle.font_it)
	l.add_theme_font_size_override("font_size", 19)
	l.add_theme_color_override("font_color", Color("2b1d12"))
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(360, 0)
	box.add_child(l)
	box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(box)
	box.reset_size()
	box.position = (top + Vector2(-190, -box.size.y - 20)).clamp(Vector2(10, 70), size - box.size - Vector2(10, 10))
	var tw := box.create_tween()
	tw.tween_interval(3.5)
	tw.tween_property(box, "modulate:a", 0.0, 0.8)
	tw.tween_callback(box.queue_free)

# ================================================================== panels
## The rooms that act on the company's heroes. While a descent of your own is saved and unfinished the company is still
## below, so these keep their hands off them until it is finished or given up at the church (Cole, 2026-12-08).
const AWAY_SHUT := ["company", "guesthouse", "infirmarium", "smithy"]

func open_panel(shop: String, focus := -1) -> void:
	if AWAY_SHUT.has(shop) and Run.descent_underway():
		note("The company is still below, where you left them. Continue the descent from the church, or abandon it there, before you change the company, tend them or re-arm them.")
		return
	if panel != null:
		panel.queue_free()
	caption.visible = false
	for s in spots:
		if s.outline:
			s.outline.visible = false
	hover_id = ""
	hud.visible = false
	for n in get_tree().get_nodes_in_group("yard_note"):   # a note from the yard does not lie across the panel
		n.queue_free()
	var table := still_room and place == shop and TableSet.has(shop)
	panel = TableView.make(shop) if table else ShopPanel.new()
	panel.hub = self
	panel.shop = shop
	panel.focus = focus
	ui.add_child(panel)
	if not table:
		_set_down()
	Tutor.event("panel:" + shop)
	if not Run.meta.has("panels_seen"):
		Run.meta.panels_seen = []
	if not Run.meta.panels_seen.has(place):
		Run.meta.panels_seen.append(place)
		Run.meta_save()
	if shop == "company":
		Tutor.offer("company")

func _set_down() -> void:
	# the object is set down in front of you (2026-12-02): it comes in a little large and high, tilted, and settles
	panel.modulate.a = 0.0
	panel.pivot_offset = Vector2(800, 560)
	panel.scale = Vector2(1.05, 1.05)
	panel.position = Vector2(0, -26)
	panel.rotation_degrees = -0.7
	var tw := panel.create_tween().set_parallel()
	tw.tween_property(panel, "modulate:a", 1.0, 0.16)
	tw.tween_property(panel, "scale", Vector2.ONE, 0.34).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(panel, "position", Vector2.ZERO, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_property(panel, "rotation_degrees", 0.0, 0.38).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func close_panel() -> void:
	if panel == null:
		return
	var p := panel
	panel = null
	Sfx.play("ui.close")
	hud.visible = true
	if p is TableView:            # the camera goes back; the room is already as it is now
		_lay_bench()
		for c in hud.get_children():
			c.queue_free()
		_hud()
		if not TableView.still_eye():
			hud.modulate.a = 0.0
			hud.create_tween().tween_property(hud, "modulate:a", 1.0, 0.2).set_delay(TableView.OUT_S - 0.15)
		(p as TableView).leave()
		return
	# and taken away: it lifts off and slides down out of the light
	p.pivot_offset = Vector2(800, 560)
	var tw := p.create_tween().set_parallel()
	tw.tween_property(p, "modulate:a", 0.0, 0.2)
	tw.tween_property(p, "position", Vector2(0, 30), 0.22).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_property(p, "scale", Vector2(0.97, 0.97), 0.22)
	tw.chain().tween_callback(p.queue_free)
	# the room may have changed: a new guest in the beds, a hero gone into the company
	if place == "guesthouse" or place == "garth":
		if place == "garth":
			show_garth()
		else:
			show_room(place)
	else:
		for c in hud.get_children():
			c.queue_free()
		_hud()

func go_church() -> void:
	main.open_church()

# ================================================================== transitions
func _go(then: Callable) -> void:
	if not input_on:
		return
	input_on = false
	# ink floods the view, the room changes beneath it, and the ink drains off the new room
	UiFlair.ink_through(get_tree(), then, "hub:%d" % Time.get_ticks_msec(), 0.3, 0.5, func(): input_on = true)

func enter() -> void:
	visible = true
	input_on = true
	hud.visible = true
	show_garth()
	if Telemetry.on() and not bool(UiStyle.settings.get("play_data_told", false)):
		# said once, the first time the yard is entered (2026-12-10: sharing was on from the start with only a toggle
		# in Settings to say so)
		UiStyle.settings["play_data_told"] = true
		UiStyle.save_settings()
		note("Ostium shares anonymous play data to help balance the game: the cards offered, taken and played, and the time spent in each place. No names and nothing from your machine. You can turn it off in Settings.", 14.0)
	if Run.save_notice != "":
		note(Run.save_notice, 16.0)   # a save that would not read: said once, where the player will see it
		Run.save_notice = ""

# ================================================================== title
var title_ui: Control

func show_title() -> void:
	Telemetry.where("title")
	RoomLight.clear()   # the last fight's lights are not the abbey's (relit figures fall back to their painted key)
	visible = true
	input_on = false
	show_garth()
	_ensure_sky()
	_set_pan(TITLE_PAN)
	hud.visible = false
	_title_ui()

## From the courtyard back to the title: the reverse of "Enter the abbey", the view drawing back from the yard.
func back_to_title() -> void:
	if title_ui != null:
		return
	input_on = false
	hud.visible = false
	caption.visible = false
	Tutor.shelve()
	for s in spots:
		if s.outline:
			s.outline.visible = false
	hover_id = ""
	mouse_default_cursor_shape = Control.CURSOR_ARROW
	_ensure_sky()
	var pan := create_tween()
	pan.tween_method(_set_pan, 0.0, TITLE_PAN, 3.0).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	pan.tween_callback(_title_ui)

func _ensure_sky() -> void:
	if ring != null:
		return
	if sky == null:
		sky = Sprite2D.new()
		sky.centered = false
		sky.texture = load("res://assets/art/hub/title_sky.png")
		sky.position = Vector2(-400, -SKY_H)   # painted 400 px past the frame on each side (scripts/stage.gd)
		cam.add_child(sky)
		cam.move_child(sky, 0)
		# the sky's last rows carried on down behind the courtyard's rooftops, so no seam shows where the two paintings
		# meet (the title rests right on it since 2026-12-04)
		var tail := Sprite2D.new()
		tail.centered = false
		tail.texture = sky.texture
		tail.region_enabled = true
		tail.region_rect = Rect2(0, SKY_H - 4, sky.texture.get_width(), 4)
		tail.position = Vector2(0, -2)
		tail.scale = Vector2(1, 120)
		sky.add_child(tail)
		tail.position = Vector2(0, SKY_H - 2)

## The title: the abbey's roofs under the moon, the name and a typeset menu down the left, held by a dusk shadow.
## (2026-12-04: replaces a centred stack of parchment buttons over plain sky, which read unfinished.)
func _title_ui() -> void:
	if title_ui != null:
		return
	Sfx.music("mus.title", 2.5)
	title_ui = Control.new()
	title_ui.size = size
	title_ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(title_ui)
	move_child(title_ui, get_child_count() - 2)
	# real darkness down the left for the lettering and the menu, gone before the moon by the bell tower; the ground just
	# dims at the foot, so the line of small print holds over the wet stones (2026-12-23)
	for w in [[Rect2(1, 0, 759, 1000), Vector2(0, 0.5), Vector2(1, 0.5), [[0.0, 0.97], [0.46, 0.94], [0.72, 0.60], [0.88, 0.16], [1.0, 0.0]], Stage.TOP | Stage.BOTTOM],
			[Rect2(0, 800, 1600, 200), Vector2(0.5, 0), Vector2(0.5, 1), [[0.0, 0.0], [0.7, 0.26], [1.0, 0.48]], Stage.LEFT | Stage.RIGHT | Stage.BOTTOM]]:
		var wash := TextureRect.new()
		var wg := GradientTexture2D.new()
		wg.gradient = Gradient.new()
		wg.gradient.offsets = PackedFloat32Array(w[3].map(func(p): return p[0]))
		wg.gradient.colors = PackedColorArray(w[3].map(func(p): return Color(0.020, 0.022, 0.036, p[1])))
		wg.fill_from = w[1]
		wg.fill_to = w[2]
		wg.width = 256
		wg.height = 256
		wash.texture = wg
		wash.position = w[0].position
		wash.size = w[0].size
		Stage.bleed(wash, w[4])
		wash.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		wash.mouse_filter = Control.MOUSE_FILTER_IGNORE
		title_ui.add_child(wash)
	var far := ColorRect.new()   # and the same dark on past the stage's edge, in a wide window
	far.color = Color(0.020, 0.022, 0.036, 0.97)
	far.size = Vector2(1, 1000)
	far.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Stage.bleed(far, Stage.LEFT | Stage.TOP | Stage.BOTTOM)
	title_ui.add_child(far)
	# the rose window and the open door burning: their light on the air round them (added, so nothing under it is veiled)
	for g in [[Vector2(1085, 500), 250.0, 0.30], [Vector2(1085, 762), 190.0, 0.24]]:
		var glow := TextureRect.new()
		var gg := GradientTexture2D.new()
		gg.gradient = Gradient.new()
		gg.gradient.offsets = PackedFloat32Array([0.0, 0.28, 0.6, 1.0])
		gg.gradient.colors = PackedColorArray([1.0, 0.62, 0.18, 0.0].map(func(k): return Color(1.0, 0.52, 0.20, k * g[2])))
		gg.fill = GradientTexture2D.FILL_RADIAL
		gg.fill_from = Vector2(0.5, 0.5)
		gg.fill_to = Vector2(1.0, 0.5)
		gg.width = 256
		gg.height = 256
		glow.texture = gg
		glow.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		glow.size = Vector2.ONE * g[1] * 2.0
		glow.position = g[0] - glow.size / 2.0
		glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var add := CanvasItemMaterial.new()
		add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		glow.material = add
		title_ui.add_child(glow)
	var L := 130.0   # the left margin the title and menu share
	# the name, cut and gilded like the boards over the abbey's doors (art/abbey_mock/yard3d/title_art.py: drawn at three
	# pixels to a stage pixel, so it is sharp on a 4K screen)
	var t := TextureRect.new()
	t.texture = load("res://assets/art/hub/title_word.webp")
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.position = Vector2(L - 46, 74)
	t.size = Vector2(620, 230)
	title_ui.add_child(t)
	var st := _shadow_label("The Abbey of the Threshold", 32, UiStyle.font_it)
	st.position = Vector2(L - 4, 250)
	st.size = Vector2(700, 46)
	st.add_theme_color_override("font_color", Color("cdb27a"))
	title_ui.add_child(st)
	title_ui.add_child(_title_rule(Vector2(L, 312), 320.0))
	var y := 352.0
	if Demo.active():
		# the browser demo says what it is before anything else (Cole, 2026-12-06)
		var dl := _shadow_label("Demo · the first of fifteen worlds", 24, UiStyle.font_it)
		dl.position = Vector2(L - 2, 324)
		dl.size = Vector2(700, 34)
		dl.add_theme_color_override("font_color", UiStyle.GOLD)
		dl.tooltip_text = Demo.LOCKED_NOTE
		dl.mouse_filter = Control.MOUSE_FILTER_PASS
		title_ui.add_child(dl)
		y += 44.0
	var items := [["Enter the abbey", _play]]
	if Run.has_save():
		items.push_front(["Continue the descent", _continue])
	if Demo.active():
		items.append(["Get the full game (free)", Demo.open_full_game])
	elif not Demo.web():
		items.append(["Play together", func(): CoopGate.open(main)])   # co-op: open your gate or knock at another's (2026-12-02)
	items.append(["Patch notes", func(): PatchNotes.open_history(title_ui if title_ui != null else self)])   # 2026-12-03
	items.append(["Settings", func(): SettingsPanel.open(title_ui if title_ui != null else self)])
	if not Demo.web():   # a browser tab is closed by the player, not by the game
		items.append(["Leave", _quit_game])
	# two tiers: the ways into the game large, then the utilities smaller and quieter after a gap
	var primary := (3 if Run.has_save() else 2) - (1 if Demo.web() and not Demo.active() else 0)
	for i in items.size():
		var it: Array = items[i]
		if i == primary:
			y += 22.0
		var fs := 38 if i == 0 else (30 if i < primary else 24)
		title_ui.add_child(_title_item(String(it[0]), Vector2(L, y), it[1], fs, i == 0, false, i >= primary))
		y += (70.0 if i == 0 else 62.0) if i < primary else 44.0
	# the community server, small in the lower right (Cole, 2026-12-04); opens in the browser
	var dc := _title_item("Join the Discord", Vector2(1600 - 64 - 300, 944 - 21), func(): OS.shell_open(DISCORD_INVITE), 20, false, true, true)
	dc.tooltip_text = "The Ostium community: bug reports, feedback, co-op partners and every build's patch notes"
	title_ui.add_child(dc)
	# which build this is, quietly, lower left: version, build date and commit (PatchNotes.version_line)
	var stamp := PatchNotes.version_line()
	var sl := _shadow_label(stamp, 20, UiStyle.font_it)
	sl.position = Vector2(L, 944 - 15)
	sl.size = Vector2(500, 30)
	sl.add_theme_color_override("font_color", Color("9c8d70"))
	title_ui.add_child(sl)
	var k := 0
	for c in title_ui.get_children():
		c.modulate.a = 0.0
		c.create_tween().tween_property(c, "modulate:a", 1.0, 1.2).set_delay(0.08 * k if c is Button else 0.0)
		k += 1
	var uc := get_node_or_null("/root/UpdateCheck")   # a newer playtest build on GitHub: notice over the title (2026-12-03)
	if uc:
		uc.attach(self)

## A menu line on the title: cream small capitals on the dusk, gold with a lozenge beside it under the cursor.
func _title_item(text: String, pos: Vector2, cb: Callable, fs := 30, lead := false, right := false, quiet := false) -> Button:
	var b := Button.new()
	b.text = text
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.alignment = HORIZONTAL_ALIGNMENT_RIGHT if right else HORIZONTAL_ALIGNMENT_LEFT
	b.position = pos
	b.size = Vector2(300 if right else 520, fs + 22)
	for st in ["normal", "hover", "pressed", "focus", "disabled"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.add_theme_font_override("font", UiStyle.font_sc)
	b.add_theme_font_size_override("font_size", fs)
	var cream := Color("f0e2c2") if lead else (Color("b5a688") if quiet else Color("e2d4b4"))
	b.add_theme_color_override("font_color", Color("9c8d70") if right else cream)
	b.add_theme_color_override("font_hover_color", GILT)
	b.add_theme_color_override("font_pressed_color", Color("c9973f"))
	b.add_theme_color_override("font_outline_color", Color(0.05, 0.03, 0.02, 0.85))
	b.add_theme_constant_override("outline_size", 8)
	# the lozenge that slides in beside the hovered line
	var lz := ColorRect.new()
	lz.color = GILT
	var lzs := 8.0 if quiet else 10.0
	lz.size = Vector2(lzs, lzs)
	lz.pivot_offset = Vector2(lzs / 2, lzs / 2)
	lz.rotation = PI / 4
	lz.position = Vector2(b.size.x + 14, b.size.y / 2 - lzs / 2) if right else Vector2(-30, b.size.y / 2 - lzs / 2)
	lz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lz.modulate.a = 0.0
	b.add_child(lz)
	var rest := lz.position
	b.mouse_entered.connect(func():
		var tw := lz.create_tween().set_parallel(true)
		tw.tween_property(lz, "modulate:a", 1.0, 0.14)
		tw.tween_property(lz, "position:x", rest.x + (-6.0 if right else 6.0), 0.14))
	b.mouse_exited.connect(func():
		var tw := lz.create_tween().set_parallel(true)
		tw.tween_property(lz, "modulate:a", 0.0, 0.18)
		tw.tween_property(lz, "position:x", rest.x, 0.18))
	b.pressed.connect(cb)
	return b

## A thin gilt rule with a lozenge at its centre, under the title.
func _title_rule(pos: Vector2, w: float) -> Control:
	var c := TextureRect.new()
	c.texture = load("res://assets/art/hub/title_rule.webp")   # a penman's rule (title_art.py)
	c.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size = Vector2(340, 30) * (w / 320.0)
	c.position = pos - Vector2(10, 8) * (w / 320.0)
	return c

func _set_pan(v: float) -> void:
	if ring != null:   # the title stands back from the yard (AbbeyRing.title; the old painted sky is not used with it)
		ring.title = v / TITLE_PAN
		cam.position.y = 0.0
		Lighting.set_shift(Vector2.ZERO)
		return
	cam.position.y = v
	Lighting.set_shift(Vector2(0, v))

func _play() -> void:
	if title_ui == null:
		return
	var tu := title_ui
	title_ui = null
	var tw := create_tween()
	tw.tween_property(tu, "modulate:a", 0.0, 0.6)
	tw.tween_callback(tu.queue_free)
	if Demo.active() and Welcome.due():   # the browser demo's first visit: from the title straight down to the crypt (Cole, 2026-12-30)
		Welcome.open(self, _demo_begin)
		return
	_to_yard()

## With tips, the demo opens on the crypt's first fight: neither the yard nor the church has to load, and there is one
## thing to do. They are met on the way back up. Without tips, the yard as always.
func _demo_begin() -> void:
	if not Tutor.enabled():
		_to_yard()
		return
	Run.meta.crypt_offered = true
	Run.meta_save()
	main.start_crypt()

func _to_yard() -> void:
	var pan := create_tween()
	pan.tween_method(_set_pan, TITLE_PAN, 0.0, 4.2).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	pan.tween_callback(arrive_in_yard)

## In the yard, by whichever way (down from the title, or through the gate under "Play Together").
func arrive_in_yard() -> void:
	hud.visible = true
	# the company board, now: the garth's HUD was built before the gate opened or the host's abbey arrived, so the
	# board only appeared after a building was entered and left (Cole, 2026-12-08)
	_presence(true)
	if Welcome.due():   # a new save: what this is, and whether to have tips (Cole, 2026-12-23)
		Welcome.open(self, _arrived)
	else:
		_arrived()

## The yard is the player's: the first tip, or the demo's word about the other buildings.
func _arrived() -> void:
	input_on = true
	if Demo.active():
		demo_noted = true
		if not Tutor.enabled() or Tutor.is_done("abbey_garth"):   # the demo's first tip says the same
			note(Demo.ABBEY_NOTE)
	Tutor.offer("abbey_garth")

func _continue() -> void:
	if title_ui:
		title_ui.queue_free()
		title_ui = null
	_set_pan(0.0)
	hud.visible = true
	main.continue_run()

