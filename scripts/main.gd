extends Control
## Ostium combat slice controller: UI 1 "Round Timeline + Active Hand" layout.

var party: Array = ["bulwark", "duelist", "elementalist"]
const Quarrel := preload("res://scripts/quarrel.gd")
const FEET_Y := 466.0
## The board (room, units, effects) is drawn in its own 1600x600 space and scaled up to fill the screen's width and
## most of its height (Cole, 2026-11-25: the board is the centre of attention; titles and buttons stay small).
## The numbers here are the stage as it was with the parchment plates. With the vials (Cole, 2026-12-23) it is drawn
## stage_k times larger about the middle of its top edge, and the feet line drops from y 632 to 682: _fit_stage().
const BOARD_SCALE := 1.2
const STAGE_K := 1.075
const STAGE_PIN := Vector2(800, -40)
## Full-screen world (Cole, 2026-11-25): the room fills the screen and every panel is layered over it. The room is
## scaled so its floor line (the camera's feet line, 430 of 480) sits at FLOOR_Y; units stand on that line.
## Since 2026-12-23 they stand a hand's breadth farther in (StageLight.FEET_ROOM_Y, 424 of 480), and their plates hang a little lower
## (UiUnit.PLATE_DROP), so that the floor, with their shadows on it, is seen before their shoes.
const FLOOR_Y := 632.0
const ROOM_SCALE := 1.617
const ROOM_POS := Vector2(800.0 - 800.0 * ROOM_SCALE, -40.0 - 96.0 * ROOM_SCALE)
const BOARD_POS := Vector2(800.0 - 800.0 * BOARD_SCALE, FLOOR_Y - FEET_Y * BOARD_SCALE)
const HERO_X := {1: [690.0], 2: [690.0, 450.0], 3: [690.0, 455.0, 222.0], 4: [705.0, 530.0, 355.0, 180.0]}
const ENEMY_X := {1: {1: 1110.0}, 2: {1: 1010.0, 2: 1300.0}, 3: {1: 972.0, 2: 1196.0, 3: 1414.0}}

var s: Dictionary = {}
var plan: Array = []
var preview: Dictionary = {}
var active_hero := -1
var targeting: Dictionary = {}
var valid_targets: Array = []
var offering: Dictionary = {}   # an Offer card with its target chosen, waiting for its price: cards from the hand, or its vigour
var offer_picked: Array = []    # hand indices given up so far
var resolving := false
var encounter_idx := 0
var gauntlet := false
var practice_world := "drowned"
var run_mode := false
var run_ui: RunUI
var hub: Hub
var run_seed := 0
var attempt := 0
var carry := {}

var field: Control
var board: Control
var room_root: Control
var room_low: TextureRect     # the room's floor painted on below its frame, where it has been (_set_room)
var room_lowfore: TextureRect
var room_alive: RoomAlive      # the room's water and what else moves in it by itself
var room_front: Control
var stage_k := STAGE_K        # how much larger than its old self the stage is drawn (_fit_stage)
var stage_shade: TextureRect
var floor_ext: TextureRect
var ceil_ext: TextureRect   # the room's top edge carried up to a tall window's top (scripts/stage.gd)
var room_far: TextureRect
var room_mid: TextureRect
var room_fore: TextureRect
var figure_view: SubViewport
var stage_floor: ColorRect
var flair_motes: CPUParticles2D
var gauntlet_pos := 0
var crypt := false   # the crypt beneath the church (data/crypt.json): the guided first descent
var crypt_pos := 0
var motes: CPUParticles2D
var fx_layer: Control
var unit_views := {}
var timeline_plan: HBoxContainer
var timeline_enemy: HBoxContainer
var party_box: VBoxContainer
var kit_box: HBoxContainer
var hand_layer: Control
var energy_view: Control
var commit_btn: Button
var leave_btn: Button
var settings_sheet: SettingsPanel   # the settings sheet opened over the fight (Cole, 2026-12-08), while it is open the fight takes no keys
var hint_l: Label
var title_l: Label
var round_l: Label
var log_panel: PanelContainer
var log_r: RichTextLabel
var overlay: Control
var deck_l: Label
var summary_panel: PanelContainer
## The open hand's draw deck and exhausted cards, as two piles in the bottom-right corner where the order summary
## stood (Cole, 2026-12-11). The summary is read beside the Chronicle now (_toggle_log).
var pile_draw: UiPile
var pile_exhaust: UiPile
var pile_cap: Label
var pile_labels: Array = []
var pile_subs: Array = []
var pile_hid := -1
const PILE_K := 76.0 / 70.0
## The belt is a third pile (Cole, 2026-12-11; it was a row of parchment buttons above the corner). Pointing at it
## opens the flasks on it as cards, the way pointing at a hero's hand opens the hand; away from it they go back into
## the pile. The rules have not moved: a flask is in no deck, draw or pile, costs no vigour, and the hero in the
## front rank uses it, one a round.
var pile_belt: UiPile
var belt_layer: Control
var belt_open := false
var _belt_cards: Array = []
var _belt_away := 0.0
const BELT_SCALE := 0.58
var summary_r: RichTextLabel
var slot_detail: PanelContainer
var slot_detail_r: RichTextLabel
var hovered_card: UiCard = null
var near_death: ColorRect = null   # the red-ink vignette that breathes while a hero is close to death
var _last_np := 0                  # Ordo length at the last rebuild, so a newly queued chip gets its ribbon
var coop: Coop                     # co-op multiplayer (prototype, 2026-12-02); in a fight when coop.in_fight

func _ready() -> void:
	UiFlair.install(get_tree())
	UiFeel.install(get_tree(), self)
	Tutor.install(self)
	_tutor_targets()
	UiStyle.load_settings()
	Sfx.apply_volumes()
	SettingsPanel.apply_display()
	theme = UiStyle.make_theme()
	set_anchors_preset(Control.PRESET_FULL_RECT)
	_build_static()
	coop = Coop.new()
	coop.name = "Coop"   # the same path on every machine, for its RPCs
	coop.main = self
	coop.knocks_changed.connect(_coop_knocks_changed)
	add_child(coop)
	hub = Hub.new()
	hub.main = self
	add_child(hub)
	_ensure_run_ui()
	run_ui.visible = false
	hub.show_title()
	Telemetry.session_start(get_tree())
	Telemetry.where("title")
	get_tree().create_timer(8.0).timeout.connect(func(): Telemetry.flush())   # play data left from earlier sessions

# ================================================================== static layout
func _build_static() -> void:
	var night := ColorRect.new()   # past a scene's own edges, in a very wide window: the dark, not the paper below
	night.color = Color(0.022, 0.018, 0.02)
	night.size = Vector2(1600, 1000)
	night.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Stage.bleed(night)
	add_child(night)
	var bg := TextureRect.new()
	bg.texture = load("res://assets/art/paper.png")
	bg.self_modulate = UiStyle.PAGE_TINT
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(1600, 1000)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)
	room_root = Control.new()
	room_root.size = Vector2(1600, 600)
	room_root.scale = Vector2(ROOM_SCALE, ROOM_SCALE)
	room_root.position = ROOM_POS
	room_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(room_root)
	# below the painted room: its floor carried on to the screen's foot, darkening, under the hand
	floor_ext = TextureRect.new()
	floor_ext.position = Vector2(0, 676)   # it comes up through the painting's last rows (which end at 720): no seam
	floor_ext.size = Vector2(1600, 324)
	floor_ext.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	floor_ext.stretch_mode = TextureRect.STRETCH_SCALE
	floor_ext.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(floor_ext)
	Stage.bleed(floor_ext, Stage.LEFT | Stage.RIGHT | Stage.BOTTOM)
	ceil_ext = TextureRect.new()
	ceil_ext.position = Vector2(0, -60)
	ceil_ext.size = Vector2(1600, 22)   # down to just under the painting's top edge (y -40)
	ceil_ext.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ceil_ext.stretch_mode = TextureRect.STRETCH_SCALE
	ceil_ext.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(ceil_ext)
	move_child(ceil_ext, room_root.get_index())   # under the room
	Stage.bleed(ceil_ext, Stage.LEFT | Stage.RIGHT | Stage.TOP)
	var shade := TextureRect.new()
	var gt := GradientTexture2D.new()
	var gr := Gradient.new()
	gr.set_color(0, Color(0.08, 0.06, 0.05, 0.0))
	gr.set_color(1, Color(0.08, 0.06, 0.05, 0.88))
	gr.add_point(0.35, Color(0.08, 0.06, 0.05, 0.35))
	gt.gradient = gr
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	shade.texture = gt
	shade.position = Vector2(0, 640)
	shade.size = Vector2(1600, 360)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(shade)
	stage_shade = shade
	Stage.bleed(shade, Stage.LEFT | Stage.RIGHT | Stage.BOTTOM)
	var top_shade := TextureRect.new()
	var gt2 := GradientTexture2D.new()
	var gr2 := Gradient.new()
	gr2.set_color(0, Color(0.08, 0.06, 0.05, 0.7))
	gr2.set_color(1, Color(0.08, 0.06, 0.05, 0.0))
	gt2.gradient = gr2
	gt2.fill_from = Vector2(0, 0)
	gt2.fill_to = Vector2(0, 1)
	top_shade.texture = gt2
	top_shade.size = Vector2(1600, 150)
	top_shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(top_shade)
	Stage.bleed(top_shade, Stage.LEFT | Stage.RIGHT | Stage.TOP)
	board = Control.new()
	board.size = Vector2(1600, 600)
	board.scale = Vector2(BOARD_SCALE, BOARD_SCALE)
	board.position = BOARD_POS
	board.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(board)
	field = Control.new()
	field.size = Vector2(1600, 600)
	field.mouse_filter = Control.MOUSE_FILTER_IGNORE
	room_far = _room_layer()
	room_low = _low_layer()      # opaque, over the far painting's last rows; what stands in the middle stands on it
	room_mid = _room_layer()
	room_alive = RoomAlive.new()
	room_alive.position = room_far.position
	room_alive.size = room_far.size
	room_root.add_child(room_alive)
	board.add_child(field)
	# the figures' shadows and reflections on the painted floor (scripts/stage_light.gd)
	figure_view = StageLight.make_view(self)
	stage_floor = StageLight.make_floor(figure_view)
	add_child(stage_floor)
	move_child(stage_floor, board.get_index())
	board.visibility_changed.connect(func(): StageLight.wake(stage_floor, figure_view, board.visible))
	for n in [self, board, field]:
		StageLight.mark(n)
	motes = CPUParticles2D.new()
	motes.position = Vector2(800, 560)
	motes.amount = 70
	motes.lifetime = 9.0
	motes.preprocess = 9.0
	motes.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	motes.emission_rect_extents = Vector2(740, 20)
	motes.direction = Vector2(0.15, -1)
	motes.spread = 12.0
	motes.gravity = Vector2.ZERO
	motes.initial_velocity_min = 8.0
	motes.initial_velocity_max = 22.0
	motes.scale_amount_min = 1.0
	motes.scale_amount_max = 3.0
	motes.color = Color(0.85, 0.92, 0.88, 0.35)
	board.add_child(motes)
	flair_motes = UiFlair.motes(board, Rect2(80, 120, 1440, 420), 28)   # warm dust hanging in the room's light
	room_fore = _room_layer()
	room_front = Control.new()   # the foreground layer draws in front of the units
	room_front.scale = room_root.scale
	room_front.position = room_root.position
	room_front.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(room_front)
	room_root.remove_child(room_fore)
	room_front.add_child(room_fore)
	room_lowfore = _low_layer()
	room_root.remove_child(room_lowfore)
	room_fore.add_child(room_lowfore)   # it sways with the near frame it belongs to
	room_lowfore.position -= room_fore.position
	room_alive.before.position = room_far.position
	room_front.add_child(room_alive.before)
	var frame := Panel.new()
	var fsb := StyleBoxFlat.new()
	fsb.draw_center = false
	fsb.border_color = UiStyle.GOLD_D
	fsb.set_border_width_all(5)
	frame.add_theme_stylebox_override("panel", fsb)
	frame.position = Vector2(57, 93)
	frame.size = Vector2(1486, 476)
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame.visible = false   # no cut-out frame: the world fills the screen
	board.add_child(frame)
	var frame2 := Panel.new()
	var fsb2 := StyleBoxFlat.new()
	fsb2.draw_center = false
	fsb2.border_color = UiStyle.INK
	fsb2.set_border_width_all(2)
	frame2.add_theme_stylebox_override("panel", fsb2)
	frame2.position = Vector2(54, 90)
	frame2.size = Vector2(1492, 482)
	frame2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame2.visible = false
	board.add_child(frame2)
	# top bar
	title_l = UiStyle.label("Of the Drowned Kingdom", 18, UiStyle.font_sc)
	title_l.position = Vector2(20, 6)
	add_child(title_l)
	round_l = UiStyle.label("", 16, UiStyle.font_it, Color("d8c9a4"))   # brown on the dark room read faint (2026-12-10)
	round_l.position = Vector2(620, 8)
	add_child(round_l)
	# the fight's own words, written along its top over a band of shadow so they read on any ground; laid out right
	# to left from the margin, their keys in the tooltips (2026-12-17: were boxed buttons with "(P)" in them)
	var wash := TextureRect.new()
	var wim := Image.create(64, 32, false, Image.FORMAT_RGBA8)   # darkest at the top right, gone below and toward the title
	for wy in 32:
		for wx in 64:
			wim.set_pixel(wx, wy, Color(0.03, 0.02, 0.01, 0.78 * (1.0 - (wy + 0.5) / 32.0) * smoothstep(0.0, 0.55, (wx + 0.5) / 64.0)))
	wash.texture = ImageTexture.create_from_image(wim)
	wash.position = Vector2(700, 0)
	wash.size = Vector2(900, 58)
	wash.stretch_mode = TextureRect.STRETCH_SCALE
	wash.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	wash.mouse_filter = Control.MOUSE_FILTER_IGNORE
	wash.set_meta("no_flair", true)
	add_child(wash)
	Stage.bleed(wash, Stage.RIGHT | Stage.TOP)
	var bar := [
		["Leave", "", "Return to the abbey. On a descent the fight is kept exactly as it stands: continue it from the church.", _leave],
		["Chronicle", "log", "What has happened in this fight and, beside it, the order summary: what your Ordo will do this round and what the foes still do after it.", _toggle_log],
		["Settings", "", "Volume, display and combat pacing, without leaving the fight (Esc).", _open_settings],
		["Tips", "glossary", "How courses, Conjunctions and damage are counted, with worked turns and a page to try a sum on.", _toggle_glossary],
		["Paths", "paths", "Each path's rider and mastery, and the hybrids your company has found.", _toggle_paths],
		["Deck", "deck", "Every card of each hero's deck, and which of them are out of this fight.", _toggle_deck]]
	var bx := 1584.0
	for e in bar:
		var word: String = e[0]
		var f := UiStyle.font_it
		var w: float = f.get_string_size(word, HORIZONTAL_ALIGNMENT_LEFT, -1, 17).x + (48.0 if word == "Leave" else 14.0)
		bx -= w
		var tb := _button(word, Vector2(bx, 8), Vector2(w, 28))
		tb.add_theme_font_size_override("font_size", 15)
		Ink.link(tb, word == "Leave", true)
		tb.tooltip_text = String(e[2]) + ((" (%s)" % Keys.name_of(String(e[1]))) if String(e[1]) != "" else "")
		tb.pressed.connect(e[3])
		if word == "Leave":
			leave_btn = tb
		bx -= 18.0
	# timeline
	var tl := Panel.new()
	var tsb := UiStyle.box(UiStyle.PARCH_L, UiStyle.INK, 3)
	tsb.shadow_color = UiStyle.INK
	tsb.shadow_offset = Vector2(4, 5)
	tsb.shadow_size = 1
	tl.add_theme_stylebox_override("panel", tsb)
	tl.position = Vector2(16, 606)
	tl.size = Vector2(1164, 82)
	tl.mouse_filter = Control.MOUSE_FILTER_PASS
	add_child(tl)
	var ordo := UiStyle.label("Ordo", 28, UiStyle.font_bl, UiStyle.RED_D)
	ordo.position = Vector2(16, 6)
	tl.add_child(ordo)
	var ordo2 := UiStyle.label("your plan", 14, UiStyle.font_it, UiStyle.BLUE)
	ordo2.position = Vector2(16, 48)
	tl.add_child(ordo2)
	var scroll := ScrollContainer.new()
	scroll.position = Vector2(104, 10)
	scroll.size = Vector2(560, 62)
	scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tl.add_child(scroll)
	timeline_plan = HBoxContainer.new()
	timeline_plan.add_theme_constant_override("separation", 8)
	scroll.add_child(timeline_plan)
	var div := UiStyle.label("then\nthe foe", 14, UiStyle.font_it, UiStyle.BROWN)
	div.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	div.position = Vector2(668, 16)
	div.size = Vector2(60, 50)
	tl.add_child(div)
	timeline_enemy = HBoxContainer.new()
	timeline_enemy.position = Vector2(732, 10)
	timeline_enemy.add_theme_constant_override("separation", 8)
	tl.add_child(timeline_enemy)
	# party column
	party_box = VBoxContainer.new()   # kept for older callers; the headshot row replaces it
	party_box.visible = false
	add_child(party_box)
	# order summary: what the whole Ordo will do (Cole, 2026-11-25)
	summary_panel = PanelContainer.new()
	summary_panel.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(26, 22)))
	summary_panel.z_index = 60
	summary_panel.position = Vector2(1190, 606)
	summary_panel.size = Vector2(394, 186)
	summary_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(summary_panel)
	summary_r = UiStyle.rich(14)
	summary_r.custom_minimum_size = Vector2(374, 172)
	summary_r.fit_content = false
	summary_r.scroll_active = true
	summary_r.mouse_filter = Control.MOUSE_FILTER_PASS
	summary_panel.add_child(summary_r)
	# the two piles, each with a few words to its right: whose deck and how long it lasts; what the other pile is
	pile_draw = UiPile.new("draw", PILE_K)
	add_child(pile_draw)
	pile_draw.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	pile_draw.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
			_toggle_deck())
	pile_exhaust = UiPile.new("exhaust", PILE_K)
	add_child(pile_exhaust)
	pile_belt = UiPile.new("belt", PILE_K)
	add_child(pile_belt)
	pile_cap = UiStyle.label("", 17, UiStyle.font_sc, UiStyle.CREAM)
	pile_labels = [UiStyle.label("exhausted", 17, UiStyle.font_sc, UiStyle.CREAM), UiStyle.label("belt", 17, UiStyle.font_sc, UiStyle.CREAM)]
	pile_subs = []
	for l in [pile_cap] + pile_labels:
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		l.clip_text = true
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.add_theme_color_override("font_outline_color", UiStyle.INK)
		l.add_theme_constant_override("outline_size", 5)
		add_child(l)
	belt_layer = Control.new()
	belt_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(belt_layer)
	# the detail of one Ordo slot, shown while it is hovered
	slot_detail = PanelContainer.new()
	slot_detail.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(14, 10)))
	slot_detail.visible = false
	slot_detail.z_index = 30
	slot_detail.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(slot_detail)
	slot_detail_r = UiStyle.rich(14)
	slot_detail_r.custom_minimum_size = Vector2(340, 0)
	slot_detail_r.fit_content = true
	slot_detail_r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	slot_detail.add_child(slot_detail_r)
	# kit row + hint
	kit_box = HBoxContainer.new()   # belt flasks
	kit_box.position = Vector2(1190, 800)
	kit_box.add_theme_constant_override("separation", 6)
	add_child(kit_box)
	hint_l = UiStyle.label("", 17, UiStyle.font_it, UiStyle.INK)
	hint_l.add_theme_stylebox_override("normal", UiStyle.tex_box("btn_parch", 8, Vector2(18, 6)))
	hint_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint_l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hint_l.modulate.a = 0.0
	add_child(hint_l)
	hand_layer = Control.new()
	hand_layer.position = Vector2(0, 0)
	hand_layer.size = Vector2(1600, 1000)
	hand_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(hand_layer)
	# energy + commit
	energy_view = Control.new()
	energy_view.position = Vector2(1440, 806)
	energy_view.size = Vector2(130, 130)
	energy_view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	energy_view.draw.connect(_draw_energy)
	add_child(energy_view)
	deck_l = UiStyle.label("", 14, UiStyle.font_it, UiStyle.BROWN)
	deck_l.position = Vector2(1190, 846)
	deck_l.size = Vector2(240, 80)
	add_child(deck_l)
	commit_btn = _button("Play the Ordo", Vector2(1410, 924), Vector2(176, 48))
	commit_btn.add_theme_font_size_override("font_size", 22)
	UiStyle.red_button(commit_btn)
	commit_btn.pressed.connect(_commit)
	fx_layer = Control.new()
	fx_layer.size = Vector2(1600, 1000)
	fx_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.add_child(fx_layer)
	near_death = UiFlair.death_vignette(board)
	# log panel
	log_panel = PanelContainer.new()
	log_panel.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(26, 22)))
	log_panel.z_index = 60   # over the chips above the fighters' heads
	log_panel.position = Vector2(1060, 80)
	log_panel.size = Vector2(480, 500)
	log_panel.visible = false
	add_child(log_panel)
	log_r = UiStyle.rich(15)
	log_r.fit_content = false
	log_r.scroll_active = true
	log_r.scroll_following = true
	log_r.custom_minimum_size = Vector2(460, 480)
	log_panel.add_child(log_r)
	_layout_overlay(tl)
	ordo_strip = tl
	_gather_fight()

## Everything a fight is drawn with hangs from one node, shown only while the fight itself is on show (its board is up).
## It used to lie on the main scene for good, merely covered by the other screens: for any frame that nothing covered it
## (the abbey between two rooms, the chart going) the last fight's room, title and hands flashed up (Cole, 2026-12-29).
## Whatever a later screen leaves open now shows the dark (`night`), never a fight that is over.
var fight_root: Control
func _gather_fight() -> void:
	fight_root = Control.new()
	fight_root.name = "Fight"
	fight_root.size = Vector2(1600, 1000)
	fight_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var parts := get_children().filter(func(c): return c is CanvasItem and c != get_child(0))   # the first is the night
	add_child(fight_root)
	StageLight.mark(fight_root)
	for c in parts:
		c.reparent(fight_root, false)
	board.visibility_changed.connect(func(): fight_root.visible = board.visible)
	board.visible = false

## The fight is what the player sees and plays: its keys answer only then. `s` keeps the last fight after it is over.
func fight_on_show() -> bool:
	return board != null and board.visible and not s.is_empty() and overlay == null \
		and (hub == null or not hub.visible) and (run_ui == null or not run_ui.visible)

## Every panel sits over the world (Cole, 2026-11-25): a thin title line, the Ordo across the top, the hand fans and
## headshots at the foot, and the two piles, vigour and Play in the bottom-right corner.
func _layout_overlay(tl: Panel) -> void:
	for l in [title_l, round_l]:
		l.add_theme_color_override("font_color", UiStyle.CREAM)
		l.add_theme_color_override("font_outline_color", UiStyle.INK)
		l.add_theme_constant_override("outline_size", 5)
	tl.position = Vector2(16, 36)
	tl.size = Vector2(1568, 78)
	tl.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(4, 4)))
	var sc: ScrollContainer = timeline_plan.get_parent()
	sc.position = Vector2(104, 8)
	sc.size = Vector2(840, 62)
	for c in tl.get_children():
		if c is Label and c.text.begins_with("then"):
			c.position = Vector2(950, 14)
	timeline_enemy.position = Vector2(1014, 8)
	# the order summary is read beside the Chronicle (Cole, 2026-12-11: few read it every round, and its corner now
	# holds the two piles); _toggle_log shows the two together
	# The two stand side by side, centred across the screen and in the height between the Ordo strip (its foot at
	# y 114) and the heroes' and foes' plates (their tops at y 645), covering neither (Cole, 2026-12-11: they are not
	# up for long, so they may take most of that space).
	var pw := 610.0
	var ph := 500.0
	var gap := 20.0
	var px := (1600.0 - (pw * 2.0 + gap)) / 2.0
	var py := 114.0 + (645.0 - 114.0 - ph) / 2.0
	for pair in [[summary_panel, summary_r, px], [log_panel, log_r, px + pw + gap]]:
		var pn: PanelContainer = pair[0]
		var sb: StyleBox = pn.get_theme_stylebox("panel")
		(pair[1] as Control).custom_minimum_size = Vector2(pw, ph) - sb.get_minimum_size()
		pn.position = Vector2(float(pair[2]), py)
		pn.reset_size()
	for nm in ["normal_font_size", "bold_font_size", "italics_font_size", "bold_italics_font_size"]:
		summary_r.add_theme_font_size_override(nm, 15)   # the Chronicle's size, now that they are read side by side
	summary_panel.visible = false
	move_child(summary_panel, log_panel.get_index())
	# the piles: each bottom card's foot at y 888, just above the vigour disc; a full pile's top card rises to the
	# foot of the flask belt's row (y 762)
	# three piles in a row: the belt, the open hand's draw deck, its exhausted cards (Cole, 2026-12-11). Each bottom
	# card's foot is at y 888 and each pile is named in a line above it.
	var pxs := [1200.0, 1334.0, 1468.0]
	var piles := [pile_belt, pile_draw, pile_exhaust]
	var caps := [pile_labels[1], pile_cap, pile_labels[0]]
	for i in 3:
		var pl: UiPile = piles[i]
		pl.position = Vector2(pxs[i], 888.0) - pl.card_rect().position - Vector2(0.0, pl.H)
		(caps[i] as Label).position = Vector2(pxs[i] + pl.W / 2.0 - 76.0, 751.0)
		(caps[i] as Label).size = Vector2(152, 23)
	kit_box.position = Vector2(1196, 734)
	kit_box.z_index = 12   # the belt above the foes' plates, never under them (Cole, 2026-12-06)
	deck_l.visible = false
	energy_view.position = Vector2(1188, 890)
	energy_view.scale = Vector2(0.72, 0.72)
	# Play stands level with the vigour disc (Cole, 2026-12-11): the disc's centre is at y 935 (energy_view at y 890,
	# its centre 62 down at scale 0.72), and the wax plate's visible middle is 28.5 below the button's top.
	commit_btn.position = Vector2(1290, 906)
	commit_btn.size = Vector2(294, 56)
	# its words sit in the middle of the plate: the red buttons' own margins (6 above, 10 below) left them high
	var cm := StyleBoxEmpty.new()
	cm.content_margin_left = 16
	cm.content_margin_right = 16
	cm.content_margin_top = PLAY_PAD_TOP
	cm.content_margin_bottom = 16 - PLAY_PAD_TOP
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		commit_btn.add_theme_stylebox_override(st, cm)

var room_glow: ColorRect = null

## Fight lighting (2026-11-29): the room layers are lit by the light sources painted into them, a glow layer adds
## their halos and shafts behind the figures, and the figures are lit and cast shadows (UiUnit). OSTIUM_FLAT=1 turns
## it off (for before and after comparisons).
func _light_rooms() -> void:
	var sh: Shader = load("res://shaders/room_lit.gdshader")
	var relit := RoomLight.active and RoomLight.ROOMS_RELIT
	# otherwise the painted room keeps its look and only answers the fight's own light: effects light it up as they
	# pass, its fires flicker on what is near them (Cole, 2026-12-07; shaders/room_fx)
	if not relit and RoomLight.active:
		sh = load("res://shaders/room_fx.gdshader")
	for pair in [[room_far, 0.8], [room_mid, 1.0], [room_fore, 0.7], [floor_ext, 0.75], [ceil_ext, 0.8], [room_low, 0.8], [room_lowfore, 0.7]]:
		if not RoomLight.active:
			(pair[0] as CanvasItem).material = null
			continue
		var m := RoomLight.material(sh)
		m.set_shader_parameter("depth_k", pair[1])
		if pair[0] == floor_ext:
			m.set_shader_parameter("fade", Vector2(0.0, 42.0 if not room_low.visible else 8.0))
		elif (pair[0] == room_mid and not room_low.visible) or (pair[0] == room_fore and not room_lowfore.visible):   # what stands near the eye runs down into the dark of the floor, never to a cut edge
			m.set_shader_parameter("fade", Vector2(pair[0].size.y - 1.0, pair[0].size.y - 30.0))
		(pair[0] as CanvasItem).material = m
	if room_glow != null:
		room_glow.visible = relit
		return
	if not relit:
		return
	room_glow = ColorRect.new()
	room_glow.size = Vector2(1600, 600)
	room_glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	room_glow.material = RoomLight.material(load("res://shaders/room_glow.gdshader"))
	room_glow.set_meta("no_flair", true)
	room_root.add_child(room_glow)
	RoomLight.version = 1

func board_scale() -> float:
	return BOARD_SCALE * stage_k

## How high the chips over a head may climb, in board px: never up into the Ordo strip.
func chips_top() -> float:
	return (104.0 * BOARD_SCALE + BOARD_POS.y - board.position.y) / board_scale()

## Sets the stage to its size: the room, the board the fighters stand on, the floor carried on below, the shade under the
## hands and the light's own view of the figures. In the room's own units nothing moves.
func _fit_stage() -> void:
	for p in [[room_root, ROOM_POS, ROOM_SCALE], [room_front, ROOM_POS, ROOM_SCALE], [board, BOARD_POS, BOARD_SCALE]]:
		(p[0] as Control).position = STAGE_PIN + (p[1] - STAGE_PIN) * stage_k
		(p[0] as Control).scale = Vector2.ONE * float(p[2]) * stage_k
	var fy: float = STAGE_PIN.y + (676.0 - STAGE_PIN.y) * stage_k
	Stage.rebase(floor_ext, Rect2(0, fy, 1600, 1000.0 - fy))
	var sy := 690.0
	Stage.rebase(stage_shade, Rect2(0, sy, 1600, 1000.0 - sy))
	for l in [pile_cap] + pile_labels:
		(l as Label).position.y = 761.0
	StageLight.fit_view(figure_view, stage_floor, stage_k)

func _room_layer() -> TextureRect:
	var r := TextureRect.new()
	r.position = Vector2(60, 96)
	r.size = Vector2(1480, 470)
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_SCALE
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.pivot_offset = r.size / 2
	room_root.add_child(r)
	return r

const LOW := Vector2(468, 624)     # the rows of the painting (480 high) that <room>_low.webp holds
func _low_layer() -> TextureRect:
	var r := _room_layer()
	r.position.y = 96.0 + LOW.x * 470.0 / 480.0
	r.size.y = (LOW.y - LOW.x) * 470.0 / 480.0
	r.visible = false
	return r

func _set_room(room: String) -> void:
	# Living Ink rooms are WebP at twice the frame; the older painted rooms are PNG
	var ext := "webp" if ResourceLoader.exists("res://assets/art/rooms/%s_far.webp" % room) else "png"
	room_far.texture = load("res://assets/art/rooms/%s_far.%s" % [room, ext])
	if room_far.texture != null:
		var ft := AtlasTexture.new()
		var tw: float = room_far.texture.get_width()
		var th: float = room_far.texture.get_height()
		ft.atlas = room_far.texture
		ft.region = Rect2(tw * 0.17, th * 0.955, tw * 0.66, th * 0.04)
		floor_ext.texture = ft
		var ct := AtlasTexture.new()
		ct.atlas = room_far.texture
		ct.region = Rect2(tw * 0.17, th * 0.005, tw * 0.66, th * 0.03)
		ceil_ext.texture = ct
	room_mid.texture = load("res://assets/art/rooms/%s_mid.%s" % [room, ext])
	room_fore.texture = load("res://assets/art/rooms/%s_fore.%s" % [room, ext])
	for pair in [[room_low, "low"], [room_lowfore, "lowfore"]]:
		var lp := "res://assets/art/rooms/%s_%s.webp" % [room, pair[1]]
		(pair[0] as TextureRect).texture = load(lp) if ResourceLoader.exists(lp) else null
		(pair[0] as TextureRect).visible = (pair[0] as TextureRect).texture != null
	if room_low.visible:   # the strip only runs on under a window taller than the stage
		var lt := AtlasTexture.new()
		lt.atlas = room_low.texture
		lt.region = Rect2(room_low.texture.get_width() * 0.17, room_low.texture.get_height() * 0.93, room_low.texture.get_width() * 0.66, room_low.texture.get_height() * 0.06)
		floor_ext.texture = lt
		Stage.rebase(floor_ext, Rect2(0, 1000, 1600, 24))
	RoomLight.load_room(room, room_far)
	StageLight.set_floor(stage_floor, figure_view)
	StageLight.floor_to(stage_floor, room_low.visible)
	StageLight.set_motes(motes)
	flair_motes.modulate = StageLight.dust_colour()
	_light_rooms()
	room_alive.set_room(room, [[room_far, 0.0, 480.0], [room_low, LOW.x, LOW.y]])
	# the near layers stand still on the painted floor (2026-12-27: their slow side-to-side drift read as props sliding)
	for r in [room_mid, room_fore]:
		r.position = Vector2(60, 96)

func _button(text: String, pos: Vector2, sz: Vector2, parent: Node = null) -> Button:
	var b := Button.new()
	b.text = text
	b.position = pos
	b.size = sz
	b.focus_mode = Control.FOCUS_NONE
	(parent if parent != null else self).add_child(b)
	return b

# ================================================================== menu / encounters
func _ensure_run_ui() -> void:
	if run_ui == null:
		run_ui = RunUI.new()
		run_ui.main = self
		add_child(run_ui)
		move_child(hub, get_child_count() - 1)

## Static Callables must not outlive the nodes they point at (2026-12-10). Tutor.providers holds callbacks into this
## scene's screens and Run.meta_hook one into Coop; left in place, the engine frees them after their owners as it shuts
## down, and the game aborted with heap corruption on every exit ("double free or corruption", exit code 134).
func _exit_tree() -> void:
	Tutor.providers = {}
	Run.meta_hook = Callable()

## The Leave button. Never mid-round: the round in play must finish first.
func _leave() -> void:
	if resolving:
		return
	if coop != null and coop.in_run:
		if coop.is_host:
			_hint("The company fights on. Finish the fight, then Save and leave from the map.")
			return
		coop.leave()   # a guest leaves the company: the host takes their heroes
		coop_lost()
		return
	_show_menu()

## Back to the abbey: the garth, with the company at the cross.
func _show_menu() -> void:
	resolving = false
	if coop != null and coop.in_run:
		coop.run_over()   # the descent is over for everyone: home to the abbey together
	if _coop_ui != null and is_instance_valid(_coop_ui):
		_coop_ui.queue_free()
	if board != null:
		board.visible = false
	_clear_overlay()
	run_mode = false
	crypt = false
	_ensure_run_ui()
	run_ui.visible = false
	run_ui.watching = false
	if coop != null and coop.is_host and coop.session():
		coop.church_state({"page": "away"})
	hub.enter()

## The church: the fifteen doors, then the purpose and the descent.
func open_church() -> void:
	Telemetry.where("church")
	_ensure_run_ui()
	if Run.r.is_empty():   # no descent under way: nothing needs holding in memory for the next fight
		company_paths = []
		FightLoad.keep([])
	hub.visible = false
	run_ui.visible = true
	coop.set_place("the church")
	if coop.session() and not coop.is_host:
		run_ui.watching = true   # a guest sees the host's preparations and suggests
		coop.ask_church()
		run_ui.follow_church()
		return
	run_ui.show_hub()
	Tutor.event("place:church")
	if not run_ui.crypt_offer_open:   # the crypt's offer comes first; the doors lesson after it
		Tutor.offer("church")

## Co-op (Cole, 2026-12-08): when the host walks into the church, every other player in the abbey is brought there
## too, onto the host's page (the doors, then the expedition's writ), so the whole company can talk the descent over.
## Once per visit of the host's: a guest who steps back out to the garth stays out until the host leaves the church
## and comes in again. A guest in a fight, the crypt or a descent is left where they are.
var _gathered := false

func _coop_gather() -> void:
	if coop == null or coop.is_host or not coop.session() or coop.in_run:
		return
	if String(coop.church.get("page", "away")) == "away":
		_gathered = false   # the host left the church: the next visit gathers everyone again
		return
	if _gathered:
		return
	_gathered = true
	if run_ui != null and run_ui.visible and run_ui.watching:
		return   # already there
	if run_mode or crypt or resolving or hub == null or not hub.visible:
		return
	hub.close_panel()
	open_church()
	var host_name: String = coop.slot_name(1)
	run_ui._toast("%s has gone into the church: the company gathers to plan the descent." % host_name)

## Co-op: the host's church changed (another page, door, shape or ruler), or someone suggested something.
func coop_church_changed() -> void:
	_coop_gather()
	if run_ui == null or not run_ui.visible or coop.in_run:
		return
	if coop.is_host:
		run_ui.redraw_church()
	elif run_ui.watching:
		run_ui.follow_church()

func continue_run() -> void:
	_ensure_run_ui()
	hub.visible = false
	run_ui.visible = true
	run_ui._continue_run()

## Single rooms and the gauntlet, for development only: release builds never show it.
## A torn sheet laid on the current overlay, for words that would else be written on the dark.
func _sheet_at(r: Rect2) -> Panel:
	var p := Panel.new()
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch"))
	p.position = r.position
	p.size = r.size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p

func _show_practice() -> void:
	if not OS.is_debug_build():
		return
	resolving = false
	_clear_overlay()
	overlay = Control.new()
	overlay.size = Vector2(1600, 1000)
	add_child(overlay)
	var dim := ColorRect.new()
	dim.color = UiStyle.VEIL
	dim.size = overlay.size
	Stage.bleed(dim)
	overlay.add_child(dim)
	overlay.add_child(_sheet_at(Rect2(60, 60, 1480, 910)))
	var t := UiStyle.label("Ostium", 92, UiStyle.font_bl, UiStyle.RED_D)
	t.position = Vector2(0, 110)
	t.size = Vector2(1600, 110)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(t)
	var st := UiStyle.label("v0.3 · the fifteen doors", 22, UiStyle.font_it, UiStyle.BROWN)
	st.position = Vector2(0, 212)
	st.size = Vector2(1600, 30)
	st.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(st)
	# party: pick 2-4 of the six
	var pl := UiStyle.label("the company · choose two to four", 18, UiStyle.font_sc, UiStyle.BROWN)
	pl.position = Vector2(0, 262)
	pl.size = Vector2(1600, 24)
	pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(pl)
	for i in Data.CLASS_ORDER.size():
		var key: String = Data.CLASS_ORDER[i]
		var hd: Dictionary = Data.HEROES[key]
		var b := Button.new()
		b.toggle_mode = true
		b.button_pressed = party.has(key)
		var step: float = min(192.0, 1520.0 / Data.CLASS_ORDER.size())   # nine callings fit the width
		b.position = Vector2(800 - Data.CLASS_ORDER.size() * step / 2.0 + i * step + 4, 292)
		b.size = Vector2(step - 8, 150)
		b.focus_mode = Control.FOCUS_NONE
		b.tooltip_text = "%s · %d HP\n%s" % [hd.name, hd.hp, hd.blurb]
		var on := UiStyle.box(UiStyle.HI, UiStyle.RED, 3)
		b.add_theme_stylebox_override("pressed", on)
		b.add_theme_stylebox_override("hover_pressed", on)
		var at: Texture2D = hero_face({"key": key, "art": hd.art})
		var tr := TextureRect.new()
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.texture = at
		tr.position = Vector2(8, 6)
		tr.size = Vector2(b.size.x - 16, 112)
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(tr)
		var nl := UiStyle.label(hd.name, 18, UiStyle.font_sc)
		nl.position = Vector2(0, 120)
		nl.size = Vector2(b.size.x, 24)
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.add_child(nl)
		b.toggled.connect(func(p): _toggle_party(key, p, b))
		overlay.add_child(b)
	for wi in Data.WORLD_ORDER.size():
		var wk: String = Data.WORLD_ORDER[wi]
		var wb := _button(Data.WORLDS[wk].name.replace("The ", ""), Vector2(110 + (wi % 8) * 174, 452 + int(wi / 8) * 40), Vector2(168, 34), overlay)
		wb.add_theme_font_size_override("font_size", 14)
		wb.tooltip_text = "%s · %s" % [" + ".join(Data.WORLDS[wk].pair).capitalize(), Data.WORLDS[wk].conjunction]
		if wk == practice_world:
			wb.add_theme_stylebox_override("normal", UiStyle.box(UiStyle.HI, UiStyle.RED, 3))
		wb.pressed.connect(func(): practice_world = wk; _show_practice())
	var el := UiStyle.label("the rooms of " + Data.WORLDS[practice_world].name, 18, UiStyle.font_sc, UiStyle.BROWN)
	el.position = Vector2(0, 540)
	el.size = Vector2(1600, 24)
	el.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(el)
	var cols := 3
	var shown := 0
	for i in Data.ENCOUNTERS.size():
		var e: Dictionary = Data.ENCOUNTERS[i]
		if e.get("world", "drowned") != practice_world:
			continue
		var b := _button(e.name, Vector2(230 + (shown % cols) * 384, 570 + int(shown / cols) * 46), Vector2(370, 40), overlay)
		shown += 1
		b.add_theme_font_size_override("font_size", 19)
		b.tooltip_text = e.desc
		var idx := i
		b.pressed.connect(func(): gauntlet = false; carry = {}; attempt = 0; _start_encounter(idx))
	var gy: float = 570 + ceil(shown / float(cols)) * 46 + 6
	var g := _button("The Gauntlet  ·  every room in turn; wounds, stress and spoils carry over", Vector2(430, gy), Vector2(740, 52), overlay)
	g.add_theme_font_size_override("font_size", 19)
	g.visible = practice_world == "drowned"
	g.pressed.connect(func(): gauntlet = true; carry = {}; attempt = 0; gauntlet_pos = 0; _start_encounter(Data.GAUNTLET[0]))
	var q := _button("Back", Vector2(740, gy + 64), Vector2(120, 40), overlay)
	q.pressed.connect(_show_menu)
	var help := UiStyle.label("Pick a hero (portrait, sprite or 1-3), click cards and then a target to add them to the Ordo. Drag Ordo slots to reorder; right-click or Shift-click to remove.\nEvery number you see is exact: the field previews the whole round, foes included. Enter commits. L opens the chronicle.", 16, UiStyle.font_it, UiStyle.INK)
	help.position = Vector2(300, 900)
	help.size = Vector2(1000, 60)
	help.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	help.autowrap_mode = TextServer.AUTOWRAP_WORD
	overlay.add_child(help)

func _toggle_party(key: String, pressed: bool, b: Button) -> void:
	if pressed and not party.has(key):
		if party.size() >= 4:
			b.set_pressed_no_signal(false)
			return
		party.append(key)
	elif not pressed and party.has(key):
		if party.size() <= 2:
			b.set_pressed_no_signal(true)
			return
		party.erase(key)
	# keep the roster order stable: front-liners first
	var ordered := []
	for k in Data.CLASS_ORDER:
		if party.has(k):
			ordered.append(k)
	party = ordered

func _clear_overlay() -> void:
	if overlay != null and is_instance_valid(overlay):
		overlay.queue_free()
	overlay = null

func _start_encounter(idx: int) -> void:
	_clear_overlay()
	encounter_idx = idx
	var e: Dictionary = Data.ENCOUNTERS[idx]
	run_mode = false
	s = Combat.new_state(party, e.enemies, 1000 + idx * 17 + attempt * 131)
	for h in s.heroes:
		if carry.has(h.key):
			var c: Dictionary = carry[h.key]
			h.hp = c.hp
			h.stress = c.stress
			h.resolve = c.resolve
			h.deaths_door = c.dd
			h.deck = c.deck.duplicate()
			h.draw = c.deck.duplicate()
			Combat._shuffle(s, h.draw)
	_begin_fight(e)

## The crypt beneath the church: four easy fights with a fixed company, each lesson in its place.
func start_crypt() -> void:
	Telemetry.where("fight: crypt")
	gauntlet = false
	crypt = true
	crypt_pos = 0
	carry = {}
	attempt = 0
	_ensure_run_ui()
	for id in Tutor.data().get("crypt", {}):   # the crypt teaches afresh each time it is entered
		Tutor.done_list().erase(id)
	_start_crypt_fight()

## Entering a fight without freezing the screen (2026-12-10). The fight's pictures (`paths`, from FightLoad) load on
## background threads while ink floods the screen, which keeps drawing; once they are in and the ink is whole, `build`
## builds the fight under it, and the fight's own wipe drains the ink off. Before this the pictures were loaded one by
## one as the fight was built and the screen stood frozen on the map for a second or two.
## In co-op and without a window (tests) the fight is built at once, as before: nothing about its timing changes there.
var entering_fight := false
var entered_under_ink := false   # the last fight entered this way was built with the ink whole (tests read this)
var _fight_stop: Control = null
func enter_fight(paths: Array, build: Callable) -> void:
	if entering_fight:
		return
	if not FightLoad.background or coop_on() or (coop != null and coop.in_run):
		build.call()
		return
	entering_fight = true
	# nothing can be clicked while the ink comes in
	_fight_stop = Control.new()
	_fight_stop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fight_stop.size = Vector2(1600, 1000)
	_fight_stop.mouse_filter = Control.MOUSE_FILTER_STOP
	_fight_stop.z_index = 200
	add_child(_fight_stop)
	Stage.bleed(_fight_stop)
	FightLoad.want(paths)
	UiFlair.cover(get_tree(), 0.28)
	var t0 := Time.get_ticks_msec()
	# wait for the pictures and the ink; a picture that will not come in 8 seconds is left for the fight to load itself
	while (not FightLoad.ready(paths) or not UiFlair.covered()) and Time.get_ticks_msec() - t0 < 8000:
		await get_tree().process_frame
	if is_instance_valid(_fight_stop):
		_fight_stop.queue_free()
	_fight_stop = null
	entering_fight = false
	entered_under_ink = UiFlair.covered()
	build.call()
	FightLoad.keep(company_paths)

## The pictures every fight of this descent needs (the heroes and their decks' art), warmed while the map is up and
## held until the descent ends.
var company_paths: Array = []
func warm_company() -> void:
	if not FightLoad.background or Run.r.is_empty():
		return
	company_paths = FightLoad.for_fight("", [], Run.combat_setup().heroes)
	FightLoad.want(company_paths)

func _start_crypt_fight() -> void:
	var f0: Dictionary = Data.CRYPT.fights[crypt_pos]
	party = f0.heroes.duplicate()   # the company grows a hero at a time, front rank first
	var foes := []
	for o in f0.enemies:
		foes.append(o.key)
	var rows := []
	for k in party:
		rows.append({"key": k, "deck": (carry[k].deck if carry.has(k) else Data.HEROES[k].get("deck", []))})
	if crypt_pos < Data.CRYPT.fights.size() - 1:
		SpoilsView.want(String(f0.get("room", "nave")))   # its floor loads while the fight is fought
	enter_fight(FightLoad.for_fight(String(f0.get("room", "nave")), foes, rows), _build_crypt_fight)

func _build_crypt_fight() -> void:
	_clear_overlay()
	var f: Dictionary = Data.CRYPT.fights[crypt_pos]
	encounter_idx = -1
	run_mode = false
	var keys := []
	for o in f.enemies:
		keys.append(o.key)
	s = Combat.new_state(party, keys, 4000 + crypt_pos * 17 + attempt * 131)
	s.no_enrage = true   # the crypt teaches: a slow learner is never punished for taking their time
	s.foe_dmg = float(f.get("dmg", Data.CRYPT.get("dmg", 0.6)))
	for i in s.enemies.size():
		var o: Dictionary = f.enemies[i]
		var u: Dictionary = s.enemies[i]
		if o.has("hp"):
			u.max_hp = int(o.hp)
			u.hp = u.max_hp
		if o.has("resist"):
			u.resist = o.resist.duplicate()
	for h in s.heroes:   # full health every fight; the cards taken carry
		if carry.has(h.key):
			h.deck = carry[h.key].deck.duplicate()
			h.draw = h.deck.duplicate()
			Combat._shuffle(s, h.draw)
	visible = true
	# world "crypt" is audio only (its room echo, its fight music); the title line is the crypt's own
	_begin_fight({"name": f.name, "desc": f.get("desc", ""), "room": f.get("room", "nave"), "tier": "foe", "enemies": keys,
		"world": "crypt"})

func _crypt_next() -> void:
	for h in s.heroes:
		var deck: Array = h.deck.duplicate()
		if spoils.has(h.key):
			deck.append(spoils[h.key])
		carry[h.key] = {"deck": deck}
	attempt = 0
	crypt_pos += 1
	_start_crypt_fight()

## The cards a crypt lesson speaks of are in hand when it speaks (data/crypt.json, "hands"): each named hero's hand is
## laid from their own deck, in that order. With tips off the hands are drawn as in any fight.
func _crypt_hands() -> void:
	if not crypt or not Tutor.enabled():
		return
	var want: Dictionary = Data.CRYPT.fights[crypt_pos].get("hands", {}).get(str(int(s.round)), {})
	for h in s.heroes:
		if not want.has(h.key):
			continue
		var pool: Array = h.draw + h.hand   # what is not in the hand lies on the draw pile; what was played stays played
		var hand := []
		for cid in want[h.key]:
			for from in [pool, h.discard]:
				if from.has(cid):
					from.erase(cid)
					hand.append(cid)
					break
		h.hand = hand
		h.draw = pool

## The crypt is done: the Abbot's thanks the first time, back up to the church. A tip whose moment never came waits for
## the first real fight.
func _crypt_finish() -> void:
	Run.meta_load()
	if not bool(Run.meta.get("crypt_done", false)):
		Run.meta.ostia = int(Run.meta.get("ostia", 0)) + int(Data.CRYPT.get("gift", 30))
		Run.meta.crypt_done = true
	Run.meta.crypt_offered = true
	Run.meta_save()

func _crypt_leave() -> void:
	crypt = false
	_clear_overlay()
	board.visible = false
	open_church()

## Run mode: the run supplies heroes, gear, relics and scaling.
func start_run_fight(idx: int, setup: Dictionary, seed: int, lineup: Array = []) -> void:
	Telemetry.where("fight: " + String(Data.ENCOUNTERS[idx].get("tier", "foe")))
	_clear_overlay()
	run_mode = true
	encounter_idx = idx
	var e: Dictionary = Data.ENCOUNTERS[idx]
	s = Combat.new_state_run(setup, lineup if not lineup.is_empty() else e.enemies, seed)
	visible = true
	if coop != null and coop.in_run:
		coop.fight_begun()   # every machine begins the same fight; one Ordo from here
	_begin_fight(e)
	Run.save_fight(encounter_idx, s, [])
	if coop_on():
		_coop_build_ui()
		refresh_all()

## Run mode, from the save: the same round, hands and foes. A round that was committed before the game closed
## plays out again with the same Ordo, so leaving mid-round changes nothing.
func resume_run_fight(f: Dictionary) -> void:
	_clear_overlay()
	run_mode = true
	encounter_idx = int(f.idx)
	s = f.s
	visible = true
	if coop != null and coop.in_run:
		coop.fight_begun()
	_begin_fight(Data.ENCOUNTERS[encounter_idx], false)
	var committed: Array = f.get("plan", [])
	if coop_on():
		plan = committed   # co-op: the Ordo as it was committed, to be readied again by everyone
		_coop_build_ui()
		refresh_all()
	elif not committed.is_empty():
		plan = committed
		refresh_all()
		_commit.call_deferred()

func _begin_fight(e: Dictionary, fresh := true) -> void:
	_fit_stage()
	board.visible = true
	if hub != null:
		hub.visible = false   # the demo comes to the crypt straight from the title
	if run_ui != null:
		run_ui.visible = false
	for v in unit_views.values():
		v.queue_free()
	unit_views.clear()
	var fit: Dictionary = _fit_foes().scale
	for u in s.heroes + s.enemies:
		_make_view(u, fit.get(u.id, 1.0))
	plan = []
	targeting = {}
	_hand_seen = {}
	_hand_round = {}
	_lit = {}
	_lit_by = {}
	HandThing._was = {}
	if fresh:
		Combat.start_round(s)
		_crypt_hands()
	active_hero = s.heroes[0].id
	resolving = false
	title_l.text = "Of %s · %s" % [Data.WORLDS.get(e.get("world", "drowned"), Data.WORLDS.drowned).name.replace("The ", "the "), e.name]
	if crypt:
		title_l.text = "Beneath the Church · " + String(e.name)
	UiFlair.wipe(get_tree(), "fight:%s:%d" % [e.name, Time.get_ticks_msec()], 0.6, 2 if FightLoad.background else 0)
	_last_np = 0
	_set_room(e.get("room", "nave"))
	var wk: String = e.get("world", "drowned")
	Sfx.world(wk)
	Sfx.ambience("amb.room." + String(e.get("room", "nave")))   # the room's own ambience (falls back to the world's)
	var mus: String = {"boss": "mus.boss.", "elite": "mus.elite."}.get(String(e.get("tier", "foe")), "mus.combat.") + wk
	if String(e.get("tier", "")) == "boss":
		# each ruler has its own theme (falls back to its world's rulers, then any ruler fight)
		for k in e.get("enemies", []):
			if String((Data.ENEMIES.get(String(k), {}) as Dictionary).get("tier", "")) == "boss":
				mus = "mus.ruler." + String(k)
				break
	Sfx.music(mus)
	if fresh:
		Sfx.play("card.draw")
	log_r.text = ""
	_layout_units(false)
	refresh_all()
	_tutor_combat.call_deferred()

func _make_view(u: Dictionary, fit := 1.0) -> void:
	var v := UiUnit.new()
	v.fit = fit
	var sz := Vector2(240, 330 if s.heroes.size() < 4 else 300)
	var feet := 0.966
	if u.side == "enemy":
		var es: Array = Data.ENEMIES[u.key].size
		sz = Vector2(es[0], es[1]) * (1.0 if s.heroes.size() < 4 else 0.92)
		feet = Data.ENEMIES[u.key].feet
	v.setup(self, u, sz, feet)
	field.add_child(v)
	unit_views[u.id] = v

func _layout_units(animate := true) -> void:
	var fit := _fit_foes()
	# any unit without a figure (a foe summoned mid-fight) gets one, placed at once rather than sliding in from a corner
	var fresh_views := {}
	for u in s.heroes + s.enemies:
		if not u.dead and not unit_views.has(u.id):
			_make_view(u, fit.scale.get(u.id, 1.0))
			fresh_views[u.id] = true
			# out of the dark, not out of glass: a shape first, and then the light is on it (the Sleeper's Thrall came in as grey glass, graders, 2027-01-01)
			unit_views[u.id].modulate = Color(0.05, 0.05, 0.07, 0.0)
			var comes: Tween = unit_views[u.id].create_tween()
			comes.tween_property(unit_views[u.id], "modulate:a", 1.0, 0.10)
			comes.tween_property(unit_views[u.id], "modulate", Color.WHITE, 0.50).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	var hx: Array = HERO_X[clamp(s.heroes.size(), 1, 4)]
	var hroom: float = 0.0 if hx.size() < 2 else abs(float(hx[0]) - float(hx[1])) * LINE_K
	for i in s.heroes.size():
		_place(s.heroes[i], hx[i], animate and not fresh_views.has(s.heroes[i].id))
		if unit_views.has(s.heroes[i].id):
			unit_views[s.heroes[i].id].set_room(hroom)
	for e in s.enemies:
		_place(e, fit.x[e.id], animate and not fresh_views.has(e.id))
		if not unit_views.has(e.id):
			continue
		var v: UiUnit = unit_views[e.id]
		v.set_room(fit.room[e.id])
		v.set_figure_dx(fit.dx[e.id], animate and not fresh_views.has(e.id))
		if fit.behind.has(e.id):   # so wide that even so it reaches the company: it stands behind them, never on them
			field.move_child(v, 0)

const FOE_X := {1: [1150.0], 2: [1010.0, 1300.0], 3: [972.0, 1196.0, 1414.0], 4: [930.0, 1095.0, 1260.0, 1425.0]}
const LINE_K0 := 0.86         # the scaled board crops its edges: the lines are drawn in a little (_place)
const FOE_RIGHT0 := 1470.0    # how far right a figure may reach, board px (the screen's edge at 16:10 is 1467)
const PLATE_RIGHT0 := 1460.0
# the line keeps its width on the screen when the stage grows: only the figures do
var LINE_K: float:
	get: return LINE_K0 / stage_k
var FOE_RIGHT: float:
	get: return 800.0 + (FOE_RIGHT0 - 800.0) / stage_k
var PLATE_RIGHT: float:
	get: return 800.0 + (PLATE_RIGHT0 - 800.0) / stage_k

## Where the foes stand so that none of them covers the company at rest (2026-12-23: a mule four paces long stood on the Bulwark). In this order: the
## whole line moves right while there is room; a wide foe's body goes back from its plate, which stays under it; one that still reaches the company is
## drawn a little smaller, never under 0.85; and what still reaches the company stands behind it. {x: lines before LINE_K, room, dx, scale: by unit id, behind: ids}
func _fit_foes() -> Dictionary:
	var out := {"x": {}, "room": {}, "dx": {}, "scale": {}, "behind": {}}
	var total := 0
	for e in s.enemies:
		total += int(e.get("span", 1))
	var xs: Array = FOE_X.get(clamp(total, 1, 4))
	var step: float = 0.0 if xs.size() < 2 else abs(float(xs[1]) - float(xs[0])) * LINE_K
	var n: int = s.heroes.size()
	# the company's front: as far as whichever hero of it reaches farthest, so that nobody's step moves the foes
	var hx: Array = HERO_X[clamp(n, 1, 4)]
	var front := 0.0
	for h in s.heroes:
		var hk := UiUnit.rig_key(h, s)
		front = maxf(front, UiUnit.reach(hk, n).y if hk != "" else 80.0)
	front += 800.0 + (float(hx[0]) - 800.0) * LINE_K + 4.0
	var rows := []
	var slot := 0
	for e in s.enemies:
		var sp := int(e.get("span", 1))
		var x := 0.0
		for k in sp:
			x += xs[min(slot + k, xs.size() - 1)]
		slot += sp
		var c: float = 800.0 + (x / sp - 800.0) * LINE_K
		var key := UiUnit.rig_key(e, s)
		var r: Vector3 = UiUnit.reach(key, n) if key != "" else Vector3(-60, 60, 200)
		if unit_views.has(e.id):   # it is on the field already: its size stays
			r *= unit_views[e.id].fit
			out.scale[e.id] = unit_views[e.id].fit
		out.room[e.id] = step * sp
		rows.append({"id": e.id, "c": c, "l": r.x, "r": r.y, "sp": sp})
	if rows.is_empty():
		return out
	var need := 0.0
	var spare: float = PLATE_RIGHT - (rows[-1].c + (step * rows[-1].sp if step > 0.0 else 180.0) * 0.5 - 6.0)
	for w in rows:
		need = maxf(need, front - (w.c + w.l))
		if w.c + w.r < FOE_RIGHT:   # one that hangs over the edge already is no reason to stay
			spare = minf(spare, FOE_RIGHT - (w.c + w.r))
	var all: float = clampf(need, 0.0, clampf(spare, 0.0, 48.0))
	for w in rows:
		w.c += all
		var over: float = front - (w.c + w.l)
		var dx := 0.0
		if over > 0.0:
			# the plate stays under the body, the body on the screen
			var back := func() -> float: return clampf(front - (w.c + w.l), 0.0, maxf(0.0, minf(-w.l - 40.0, FOE_RIGHT - (w.c + w.r))))
			dx = back.call()
			if front - (w.c + w.l + dx) > 6.0 and not out.scale.has(w.id):
				var f: float = clampf((FOE_RIGHT - front) / (w.r - w.l), 0.85, 1.0)
				out.scale[w.id] = f
				w.l *= f
				w.r *= f
				dx = back.call()
			if front - (w.c + w.l + dx) > 6.0:
				out.behind[w.id] = true
		out.dx[w.id] = dx
		out.x[w.id] = 800.0 + (w.c - 800.0) / LINE_K
	return out

func _place(u: Dictionary, cx: float, animate: bool) -> void:
	var v: UiUnit = unit_views.get(u.id)
	if v == null:
		return
	cx = 800.0 + (cx - 800.0) * LINE_K
	var p := Vector2(cx - v.size.x / 2, FEET_Y - v.feet_y())
	if animate:
		if v.position.distance_to(p) > 8.0 and v.go_to(p):
			return
		var tw := v.create_tween()
		tw.tween_property(v, "position", p, 0.3).set_trans(Tween.TRANS_SINE)
	else:
		v.position = p

# ================================================================== refresh
func energy_left() -> int:
	var used := 0
	for a in plan:
		used += a.cost
	return s.energy - used

## Who this foe's intent will hit once the planned Ordo has played out (Swaps, pushes, Guard and Taunt included).
## During resolution, who it would hit right now.
func predicted_victims(eid: int) -> Array:
	var e := Combat.find(s, eid)
	if e.is_empty():
		return []
	if not resolving and preview.has("victims") and preview.victims.has(eid):
		var out := []
		for id in preview.victims[eid]:
			var u := Combat.find(s, id)
			if not u.is_empty():
				out.append(u)
		return out
	var v := Combat.victim_of(s, e)
	return [] if v.is_empty() else [v]

## The short "→ Name" tail for a foe's intent, from the prediction. Notes when the Ordo changed who it hits.
func intent_tail(e: Dictionary) -> String:
	var it := Combat.intent_of(e)
	if it.is_empty():
		return ""
	match String(it.target):
		"all_heroes": return "· all heroes"
		"self": return "· self"
		"all_allies": return "· all foes"
	var vs := predicted_victims(e.id)
	if vs.is_empty():
		return ""
	var names := []
	for v in vs:
		names.append(String(v.name).split(" ")[0] if v.side == "hero" else String(v.name).split(" ")[-1])
	var tail := "→ " + ", ".join(names)
	if vs.size() == 1 and vs[0].side == "hero":
		var now := Combat.victim_of(s, e)
		if not now.is_empty() and now.id != vs[0].id:
			tail += " (moved in)"
	return tail

## What a foe's turn will do with the Ordo as planned, read from the preview (playtest 2026-12-01: the collapsed Ordo
## shows it at a glance). {lost: "Frozen"/"Stunned"/"Waits" or "", note: "8 dmg · +2 Burn"}.
func foe_outcome(id: int) -> Dictionary:
	var out := {"lost": "", "note": ""}
	var evs: Array = preview.get("state", {}).get("events", [])
	var start := -1
	for k in evs.size():
		var ev: Dictionary = evs[k]
		if int(ev.get("unit", -2)) == id and ev.get("t", "") == "status" and String(ev.get("text", "")) in ["Frozen", "Stunned", "Waits"]:
			out.lost = String(ev.text)
			return out
		if ev.get("t", "") == "act" and int(ev.get("unit", -2)) == id and ev.has("intent"):
			start = k
	if start < 0:
		return out
	var dmg := {}
	var stress := 0
	var block := 0
	var heal := 0
	var els := {}
	for k in range(start + 1, evs.size()):
		var ev: Dictionary = evs[k]
		if ev.get("t", "") == "act":
			break
		var u := Combat.find(preview.state, int(ev.get("unit", -1)))
		var on_hero: bool = not u.is_empty() and u.side == "hero"
		match String(ev.get("t", "")):
			"dmg":
				if on_hero:
					dmg[ev.unit] = int(dmg.get(ev.unit, 0)) + int(ev.n) + int(ev.get("blocked", 0))
			"stress":
				if on_hero and int(ev.n) > 0:
					stress = max(stress, int(ev.n))
			"block":
				if not on_hero:
					block = max(block, int(ev.n))
			"heal":
				if not on_hero:
					heal += int(ev.n)
			"element":
				if on_hero:
					var nm: String = Data.ELEMENT_STATUS.get(String(ev.e), String(ev.e))
					els[nm] = max(int(els.get(nm, 0)), int(ev.n))
	var parts := []
	if not dmg.is_empty():
		var vals := dmg.values()
		var same := true
		for v in vals:
			same = same and v == vals[0]
		var total := 0
		for v in vals:
			total += int(v)
		parts.append(("%d dmg each" % vals[0]) if vals.size() > 1 and same else "%d dmg" % total)
	for nm in els:
		parts.append("+%d %s" % [els[nm], nm])
	if stress > 0:
		parts.append("+%d stress" % stress)
	if block > 0:
		parts.append("+%d Block" % block)
	if heal > 0:
		parts.append("heals %d" % heal)
	out.note = " · ".join(parts.slice(0, 3))
	return out

func refresh_all() -> void:
	if s.is_empty():
		return
	preview = Combat.simulate(s, plan)
	var pstate: Dictionary = preview.state
	for id in unit_views:
		var u := Combat.find(s, id)
		if u.is_empty():
			continue
		var pu := Combat.find(pstate, id)
		unit_views[id].refresh(u, pu, s)
		unit_views[id].selected = (id == active_hero)
		unit_views[id].target_mode = (1 if valid_targets.has(id) else 0) if not targeting.is_empty() else 0
		unit_views[id].queue_redraw()
	_stances(plan)
	_rebuild_timeline()
	_rebuild_party()
	_rebuild_hand()
	_rebuild_summary()
	energy_view.queue_redraw()
	var where: String = Data.ENCOUNTERS[encounter_idx].tier if encounter_idx >= 0 else "foe"
	if crypt:
		where = "the crypt, %d of %d" % [crypt_pos + 1, Data.CRYPT.fights.size()]
	elif run_mode and not Run.r.is_empty():
		where = "doom %d, level %d · %s" % [int(Run.r.doom), Run.doom_level(), where]
	elif gauntlet:
		where = "gauntlet %d of %d" % [gauntlet_pos + 1, Data.GAUNTLET.size()]
	round_l.text = "round %s · %s" % [_roman(s.round), where]
	if near_death != null:
		var nd := 0.0
		for h in s.heroes:
			if h.get("deaths_door", false):
				nd = 1.0
			elif float(h.hp) / max(1, h.max_hp) < 0.3:
				nd = max(nd, 0.5)
		(near_death.material as ShaderMaterial).set_shader_parameter("strength", nd)
	_tell_held()
	commit_btn.disabled = resolving
	leave_btn.disabled = resolving
	coop_refresh_ready()
	var log_lines: Array = s.log.slice(max(0, s.log.size() - 160))
	log_r.text = "\n".join(log_lines)
	if targeting.is_empty() and not resolving:
		_say("")

func preview_has_died(id: int) -> bool:
	return not preview.is_empty() and Combat.find(preview.state, id).is_empty()

func _roman(n: int) -> String:
	var r := ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"]
	return r[n] if n < r.size() else str(n)

func _rebuild_timeline() -> void:
	_clear(timeline_plan)
	_clear(timeline_enemy)
	var ordered: Array = preview.get("ordered", plan)
	# fit both chains inside the strip: shrink chips before anything can run past the divider or off the edge
	var np := plan.size()
	var nf: int = s.enemy_queue.size()
	var room := 1568.0 - 104.0 - 74.0 - 16.0
	var gap := 8.0
	var pw := 224.0   # wide enough for "-> Bulwark · +3 Block" beside the card art; the rules below narrow them as the Ordo fills
	var fw := 196.0
	# the player's chips give way first (down to art and numeral), then the foes' (down to a short title), then both
	if np * (pw + gap) + nf * (fw + gap) > room:
		pw = max(96.0, floor((room - nf * (fw + gap)) / max(1, np)) - gap)
	if np * (pw + gap) + nf * (fw + gap) > room:
		fw = max(130.0, floor((room - np * (pw + gap)) / max(1, nf)) - gap)
	var need: float = np * (pw + gap) + nf * (fw + gap)
	if need > room:
		var k: float = room / need
		pw = floor(pw * k)
		fw = floor(fw * k)
	timeline_plan.add_theme_constant_override("separation", int(gap))
	timeline_enemy.add_theme_constant_override("separation", int(gap))
	var plan_w: float = max(400.0, np * (pw + gap))
	var sc: ScrollContainer = timeline_plan.get_parent()
	sc.size = Vector2(plan_w, 62)
	var foe_x: float = 1568.0 - 16.0 - nf * (fw + gap)
	timeline_enemy.position = Vector2(foe_x, 8)
	for c in ordo_strip.get_children() if ordo_strip != null else []:
		if c is Label and c.text.begins_with("then"):
			c.position = Vector2(foe_x - 66, 14)
	for i in plan.size():
		var a: Dictionary = plan[i]
		var h := Combat.find(s, a.hero)
		var c: Dictionary = Data.CARDS[a.card]
		var t := Combat.find(s, a.get("target", -1))
		# compact: the badge colour names the hero; the line says where it goes and its main effect
		var sub := ""
		if c.target == "self":
			sub = "self"
		elif c.target == "all_enemies":
			sub = "all foes"
		elif c.target == "all_allies":
			sub = "all heroes"
		elif not t.is_empty():
			sub = "→ " + (t.name if t.side == "hero" else t.name.split(" ")[-1])
		var oi: int = ordered.find(a)
		var why := ""
		if oi >= 0 and oi < preview.reasons.size():
			why = preview.reasons[oi]
		var main_fx := _main_effect(i)
		if main_fx != "":
			sub = main_fx if sub == "self" else sub + " · " + main_fx.split(" ", true, 1)[-1]
		if not a.get("offer", []).is_empty():
			sub = "gives up " + _card_names(a.offer)   # the chip is narrow: what burns for it matters most
		var slot := UiSlot.new()
		var nm: String = c.name + ((" (X=%d)" % a.x) if c.cost < 0 else "")
		slot.setup(self, i, true, nm, sub, _roman(i + 1), Color(h.get("color", "ecdfc2")), UiStyle.INK, why, pw, "res://assets/art/cards/%s.jpg" % c.art)
		if not a.get("offer", []).is_empty():
			slot.tooltip_text = "Gives up %s, exhausted unplayed, in place of its vigour.\n" % _card_names(a.offer) + slot.tooltip_text
		# Prime (2026-12-11): a card that will take Prime says so on its chip
		var pr: Array = preview.get("primes", [])
		if why == "" and oi >= 0 and oi < pr.size() and int(pr[oi]) > 0 and Combat.takes_prime(c):
			slot.mark_primed(int(pr[oi]), c)
		# a Kept card's chip says in its tooltip whether this place in the Ordo keeps it or burns it
		var kp: Array = preview.get("kept", [])
		if oi >= 0 and oi < kp.size() and int(kp[oi]) != 0:
			slot.mark_kept(int(kp[oi]) > 0, String(c.get("keep", "")))
		# every card that will exhaust has burnt edges on its chip (Cole, 2026-12-11), as it has in the dropped-down Ordo
		var gn: Array = preview.get("gone", [])
		if oi >= 0 and oi < gn.size() and bool(gn[oi]):
			slot.mark_gone()
		timeline_plan.add_child(slot)
		if i == plan.size() - 1 and plan.size() > _last_np and not resolving:
			UiFlair.ribbon(slot, Color(h.get("color", "9c3d2b")).darkened(0.15))
			slot.modulate.a = 0.0
			slot.create_tween().tween_property(slot, "modulate:a", 1.0, 0.16)
	_last_np = plan.size()
	if plan.is_empty():
		var e := UiStyle.label("click a card, then its target, to begin the Ordo", 15, UiStyle.font_it, UiStyle.BROWN)
		e.custom_minimum_size = Vector2(400, 56)
		e.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		timeline_plan.add_child(e)
	for i in s.enemy_queue.size():
		var en := Combat.queue_view(s, i)   # the foe, or its owed (Delayed) action for a place that holds one
		if en.is_empty():
			continue
		var it := Combat.intent_of(en)
		var fo := foe_outcome(en.id)
		var sub: String
		if fo.lost == "Waits":
			sub = "Delayed · comes next round"   # owed, not lost (2026-12-10)
		elif fo.lost != "":
			sub = "%s · loses its turn" % fo.lost
		else:
			sub = intent_tail(en).trim_prefix("· ")
			if en.get("owed_place", false):
				sub = (sub + " · " if sub != "" else "") + "owed"
			if fo.note != "":
				sub = (sub + " · " if sub != "" else "") + fo.note
		var kind_col := {"attack": UiStyle.RED, "heal": UiStyle.GREEN, "debuff": UiStyle.VIOLET, "defend": UiStyle.BLUE}
		var slot := UiSlot.new()
		slot.setup(self, i, false, it.name, sub, _roman(i + 1), kind_col.get(it.kind, UiStyle.RED), UiStyle.RED_D, "", fw)
		slot.tooltip_text = "%s (%s): %s" % [it.name, en.name, it.text]
		if fo.note != "":
			slot.tooltip_text += "\nWith this Ordo: " + fo.note
		if fo.lost != "":
			slot.modulate = Color(0.62, 0.66, 0.74, 0.8)   # the ice greys it out: this blow will not come
			slot.tooltip_text += "\nDelayed: this comes next round, on top of that round's own action." if fo.lost == "Waits" else "\n%s: it loses this turn." % fo.lost
		if en.get("owed_place", false):
			slot.tooltip_text += "\nDelayed last round: it comes now, ahead of this round's own action."
		if String(it.get("target", "")) in Combat.RANK_TARGETS and not en.get("intent_lock", false):
			slot.tooltip_text += "\nHits whoever stands in that rank."
		timeline_enemy.add_child(slot)

func _rebuild_party() -> void:
	pass   # the headshot row is built with the hand fans in _rebuild_hand

func set_active(hid: int) -> void:
	if resolving:
		return
	active_hero = hid
	pile_hid = hid
	cancel_targeting()
	refresh_all()

## The hero last pointed at in the row below is the one being planned: the ring at their feet, the stroke under their name and the draw deck in the
## corner always name the same hero (2026-12-24: the deck followed the pointer alone, and the two could name two heroes at once).
func _follow_hand(hid: int) -> void:
	if active_hero == hid or resolving:
		return
	active_hero = hid
	for id in unit_views:
		if is_instance_valid(unit_views[id]):
			unit_views[id].selected = id == hid
			unit_views[id].queue_redraw()
	for c in hand_layer.get_children():
		if c is HandThing and c.what == "name":
			c.active = c.hid == hid
			c.queue_redraw()

## The bottom of the screen (Cole, 2026-11-25): each hero's drawn cards in a fan, and before it the thing they carry (their
## innate skill), their name and Swap (HandThing, 2026-12-23). A queued card leaves its fan for the Ordo.
## Hands open on hover (Cole, 2026-12-10): every hand rests as a small tight fan; the hand the mouse is on opens out,
## card beside card, and its neighbours draw in and step aside just far enough to stay in view, so one sweep of the
## mouse along the row opens each hand in turn. Hovering a card in the open hand lifts it to full size. No list and no
## panel: the cards are the menu.
const REST_SCALE := 0.5
const PLAY_PAD_TOP := 10      # Play the Ordo: space above its words (16 less this below them)
const OPEN_FAN_DEG := 2.4    # an open hand's tilt, degrees for each card away from the middle one (was 1.2)
const OPEN_FAN_DIP := 2.0    # and how far its outer cards drop, px times that distance squared (was 0.8)
const OPEN_SCALE := 0.7     # an open hand; a long hand opens smaller, down to OPEN_SCALE_MIN, before its cards overlap
const OPEN_SCALE_MIN := 0.62
const REST_W := 172.0       # how wide a resting fan may be
const HAND_X0 := 20.0
const HAND_X1 := 1164.0     # the vigour dial stands to the right of the row
const ROW_Y := 924.0
var hand_open := -1         # hero id whose hand is open
var hand_pointer := Vector2(-9, -9)   # tests: where the pointer is taken to be (x below -1: the real mouse)
var _hand_cards := {}       # hero id -> its fan cards, left to right
var _hand_cx := {}          # hero id -> centre of its column, under its headshot
var _hand_colw := 386.0
var _hand_n := {}           # hero id -> cards in its fan
var _hand_c := {}           # hero id -> where its fan is centred now
var _hand_open_sp := 0.0    # the open hand's spacing and scale
var _hand_open_sc := OPEN_SCALE
var _hand_anchor := -1.0    # the pointer's x when the hand opened: the open hand stays under it
var _hand_away := 0.0
var _hand_lesson := -1      # a lesson is pointing at a card in this hero's hand: it is held open
var _hand_lesson_frame := -10
var _hand_seen := {}   # hero id -> the hand as last drawn, so newly drawn cards can be dealt in
var _hand_round := {}  # hero id -> the round its hand was last shown in
## The Prime the next card queued would take: what the plan so far leaves waiting (0 while a round resolves).
func prime_next() -> int:
	if resolving or preview.is_empty():
		return 0
	return int(preview.get("prime_next", 0))

func _rebuild_hand() -> void:
	# where every card lay, so the hand drawn again glides from there instead of jumping (a card laid in the Ordo or
	# taken back, vigour spent)
	var lay := {}
	for c in hand_layer.get_children():
		if c is UiCard and c.hand_index >= 0 and not c.is_queued_for_deletion():
			lay["%d:%d:%s" % [c.hero_id, c.hand_index, c.card_id]] = [c.position, c.rotation, c.scale, c.dimmed()]
	_clear(kit_box)
	_clear(hand_layer)
	hovered_card = null
	var n_h: int = s.heroes.size()
	if n_h == 0:
		return
	var x0 := 20.0
	var x1 := 1180.0
	var colw := (x1 - x0) / n_h
	_hand_cards = {}
	_hand_cx = {}
	_hand_n = {}
	_hand_colw = colw
	if Combat.find(s, hand_open).is_empty():
		hand_open = -1
	for hi in n_h:
		var hh: Dictionary = s.heroes[hi]
		_hand_cx[hh.id] = x0 + colw * (n_h - 1 - hi + 0.5)
		var left: int = hh.hand.size()
		left -= _hand_taken(hh.id).size()
		_hand_n[hh.id] = max(0, left)
	_layout_hands()
	for hi in n_h:
		var h: Dictionary = s.heroes[hi]
		# hands sit under their heroes: rank I stands rightmost on the board, so its hand is rightmost too
		var cx := x0 + colw * (n_h - 1 - hi + 0.5)
		_hand_cards[h.id] = []
		HandThing.lay_out(self, h, hi, cx, colw, hand_layer)   # the thing they carry, which is their innate skill; name and Swap
		if not offering.is_empty() and h.id == int(offering.hero):
			# an Offer card is waiting for its price: where the skill and Swap are named, the button that pays its vigour instead
			var pb := Button.new()
			pb.text = "Pay %d vigour" % int(offering.cost)
			pb.position = Vector2(cx - minf(colw, 330.0) / 2.0 + 98.0, ROW_Y + 16.0)
			pb.size = Vector2(150, 48)
			pb.add_theme_font_size_override("font_size", 16)
			pb.focus_mode = Control.FOCUS_NONE
			pb.disabled = int(offering.cost) > energy_left()
			pb.tooltip_text = "Pay for %s with vigour and keep your cards." % Data.CARDS[offering.card].name
			pb.pressed.connect(_offer_pay)
			Ink.scroll(pb)   # on the fight's dark ground: a ribbon, not words alone
			pb.set_meta("offer_pay", true)
			hand_layer.add_child(pb)
		# the fan: cards still in hand (queued ones have gone up to the Ordo)
		var idxs := []
		var taken := _hand_taken(h.id)   # played, or given up to an Offer card: both have left the hand
		for i in h.hand.size():
			if not taken.has(i):
				idxs.append(i)
		# cards that were not in this hero's hand last time are dealt in, face down then turned over
		var fresh_idx := {}
		# a new round's hand is dealt in whole, but for what Retain kept (Cole, 2026-12-07: a card drawn again the
		# next round was matched to its twin from the round before and sat there, looking as if it had stayed)
		if int(s.round) != int(_hand_round.get(h.id, -1)):
			_hand_round[h.id] = int(s.round)
			_hand_seen[h.id] = (h.get("kept", []) as Array).duplicate() if int(s.round) > 1 else []
		var prev: Array = (_hand_seen.get(h.id, []) as Array).duplicate()
		for i in h.hand.size():
			var pi := prev.find(h.hand[i])
			if pi >= 0:
				prev.remove_at(pi)
			else:
				fresh_idx[i] = true
		_hand_seen[h.id] = h.hand.duplicate()
		var dealt := 0
		var n := idxs.size()
		for k in n:
			var i: int = idxs[k]
			var cv := UiCard.new()
			cv.prime = prime_next()   # Prime waiting in the Ordo: the next card played takes it, so each shows it
			cv.setup(self, h.id, i, h.hand[i])
			cv.pivot_offset = Vector2(UiCard.W / 2.0, UiCard.H)
			var pose := _hand_pose(h.id, k, n, h.id == hand_open)
			cv.fan(pose[0], pose[1], pose[2], pose[3])
			(_hand_cards[h.id] as Array).append(cv)
			var c: Dictionary = Data.CARDS[h.hand[i]]
			var ps: Dictionary = preview.state if not preview.is_empty() else s
			var cost: int = Combat.cost_of(ps, Combat.find(ps, h.id), h.hand[i]) if c.cost >= 0 else 1
			if c.cost >= 0:
				cv.set_cost(cost)
			cv.set_state(-1, (cost <= energy_left() or _can_offer_now(h.id, h.hand[i])) and c.target != "none" and h.st.freeze == 0)
			if not offering.is_empty():
				# an Offer card is waiting for its price: this hero's other cards can be given, and it can be paid for instead
				if h.id != int(offering.hero):
					cv.set_state(-1, false)
				elif i == int(offering.hand_index):
					cv.set_state(-1, int(offering.cost) <= energy_left())
				else:
					cv.set_state(-1, true)
					if offer_picked.has(i):
						cv.singe()   # chosen for the fire
			if not owns_hero(h.id):
				# a partner's hand: shown so you can plan together (it opens like your own), greyed and not yours to click
				cv.modulate = Color(0.62, 0.6, 0.57, 0.92)
				cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
			elif h.id != hand_open:
				cv.mouse_filter = Control.MOUSE_FILTER_IGNORE   # a resting hand opens first; then its cards answer
			hand_layer.add_child(cv)
			if not fresh_idx.has(i) and not lay.is_empty():
				cv.come_from(lay.get("%d:%d:%s" % [h.id, i, h.hand[i]], []))
			if fresh_idx.has(i):
				cv.deal_in(0.05 + dealt * 0.07 + hi * 0.04)
				dealt += 1
	var dl := ""
	for h in s.heroes:
		dl += "%s: draw %d · discard %d\n" % [h.name, h.draw.size(), h.discard.size()]
	deck_l.text = dl
	_refresh_piles()

## How far apart a resting fan's cards sit. While another hand is open the fan draws in further (squeezed).
## Resting hands lie open far enough to read each card's name (Cole, 2026-12-23). OSTIUM_HAND=tight: closed, as before.
static var HAND_WIDE := OS.get_environment("OSTIUM_HAND") != "tight"
func _rest_spacing(n: int, squeezed: bool) -> float:
	var cw := UiCard.W * REST_SCALE
	var sp: float = min(cw * 0.3, (min(REST_W, _hand_colw * 0.55) - cw) / max(1, n - 1))
	if HAND_WIDE and not squeezed:
		sp = min(cw * 0.58, (_hand_colw - 56.0 - cw) / max(1, n - 1))
	return max(8.0, sp * 0.6) if squeezed else sp

func _rest_width(hid: int, squeezed: bool) -> float:
	var n: int = _hand_n.get(hid, 0)
	return 0.0 if n == 0 else UiCard.W * REST_SCALE + (n - 1) * _rest_spacing(n, squeezed)

## Where each fan is centred. Resting fans sit under their heroes; an open hand takes the room its cards need, and
## its neighbours step aside just far enough to stay in view.
func _layout_hands() -> void:
	var order := []   # hero ids, left to right on screen
	for hi in range(s.heroes.size() - 1, -1, -1):
		order.append(s.heroes[hi].id)
	_hand_c = {}
	if order.is_empty():
		return
	var opened: bool = order.has(hand_open) and int(_hand_n.get(hand_open, 0)) > 0
	var w := {}
	var rest_total := 0.0
	for id in order:
		w[id] = _rest_width(id, opened) + 16.0
		_hand_c[id] = _hand_cx[id]
		if id != hand_open:
			rest_total += w[id]
	if opened:
		var n: int = _hand_n[hand_open]
		var room: float = HAND_X1 - HAND_X0 - rest_total - 16.0
		_hand_open_sc = clamp((room - (n - 1) * 6.0) / (n * UiCard.W), OPEN_SCALE_MIN, OPEN_SCALE)
		var cw := UiCard.W * _hand_open_sc
		_hand_open_sp = min(cw + 6.0, (room - cw) / max(1, n - 1))
		w[hand_open] = cw + (n - 1) * _hand_open_sp + 16.0
		var half: float = w[hand_open] / 2.0
		var cc: float = clamp(_hand_cx[hand_open], HAND_X0 + half, HAND_X1 - half)
		if _hand_anchor > -1.0:
			cc = clamp(cc, _hand_anchor - half + 30.0, _hand_anchor + half - 30.0)
			cc = clamp(cc, HAND_X0 + half, HAND_X1 - half)
		_hand_c[hand_open] = cc
		var k := order.find(hand_open)
		for j in range(k - 1, -1, -1):
			_hand_c[order[j]] = min(_hand_c[order[j]], _hand_c[order[j + 1]] - (w[order[j + 1]] + w[order[j]]) / 2.0)
		for j in range(k + 1, order.size()):
			_hand_c[order[j]] = max(_hand_c[order[j]], _hand_c[order[j - 1]] + (w[order[j - 1]] + w[order[j]]) / 2.0)
	# keep the row on the table
	if _hand_c[order[0]] - w[order[0]] / 2.0 < HAND_X0:
		_hand_c[order[0]] = HAND_X0 + w[order[0]] / 2.0
		for j in range(1, order.size()):
			_hand_c[order[j]] = max(_hand_c[order[j]], _hand_c[order[j - 1]] + (w[order[j - 1]] + w[order[j]]) / 2.0)
	var last: int = order.size() - 1
	if _hand_c[order[last]] + w[order[last]] / 2.0 > HAND_X1:
		_hand_c[order[last]] = HAND_X1 - w[order[last]] / 2.0
		for j in range(last - 1, -1, -1):
			_hand_c[order[j]] = min(_hand_c[order[j]], _hand_c[order[j + 1]] - (w[order[j + 1]] + w[order[j]]) / 2.0)

## Where card k of n sits in a hero's fan, resting or opened out: [rest position, rotation, scale, lifted position].
func _hand_pose(hid: int, k: int, n: int, open: bool) -> Array:
	var c: float = _hand_c.get(hid, _hand_cx[hid])
	var off := k - (n - 1) / 2.0
	var sc := _hand_open_sc if open else REST_SCALE
	var spacing := _hand_open_sp if open else _rest_spacing(n, hand_open >= 0 and int(_hand_n.get(hand_open, 0)) > 0)
	# a resting fan is held like cards in a hand; its whole spread stays within 18 degrees, and its outer cards dip
	# only a little, so a long hand never hangs over the buttons below it
	# an open hand keeps a little of the fan (Cole, 2026-12-11: dead upright it read as a row, not a hand of cards)
	var rot := deg_to_rad(off * (OPEN_FAN_DEG if open else min(3.0 if HAND_WIDE else 5.0, 18.0 / max(1, n - 1))))
	var dip: float = off * off * OPEN_FAN_DIP if open else min(off * off * 2.0, 5.0)
	var px := c + off * spacing - UiCard.W / 2.0
	var py: float = ROW_Y - (8.0 if open else 16.0) - UiCard.H + dip
	return [Vector2(px, py), rot, sc, Vector2(clamp(px, 4.0, 1596.0 - UiCard.W), 996.0 - UiCard.H)]

## The strip of screen a hero's fan covers, resting or opened out (with a little margin).
func _hand_rect(hid: int, open: bool) -> Rect2:
	var n: int = _hand_n.get(hid, 0)
	if n == 0 or not _hand_cx.has(hid):
		return Rect2()
	var sc := _hand_open_sc if open else REST_SCALE
	var a: Vector2 = _hand_pose(hid, 0, n, open)[0]
	var b: Vector2 = _hand_pose(hid, n - 1, n, open)[0]
	var l := a.x + UiCard.W / 2.0 - UiCard.W * sc / 2.0
	var r := b.x + UiCard.W / 2.0 + UiCard.W * sc / 2.0
	var top := ROW_Y - 8 - UiCard.H * sc
	return Rect2(l - 10.0, top - 10.0, r - l + 20.0, UiCard.H * sc + 16.0)

## Each frame: the hand under the mouse opens; a hand the mouse has left draws in after a moment.
func _hand_hover_tick(dt: float) -> void:
	if s.is_empty() or hand_layer == null or not hand_layer.is_visible_in_tree() or _hand_cx.is_empty():
		return
	if resolving or String(s.get("outcome", "")) != "":
		if hand_open >= 0:
			_open_hand(-1)
		return
	var lesson: bool = Engine.get_process_frames() - _hand_lesson_frame <= 2 and _hand_n.has(_hand_lesson)
	if overlay != null and not lesson:
		return
	var m := hand_layer.get_local_mouse_position() if hand_pointer.x < -1.0 else hand_pointer
	var want := -1
	if hand_open >= 0 and (_hand_rect(hand_open, true).has_point(m) or (hovered_card != null and is_instance_valid(hovered_card) and hovered_card.hero_id == hand_open)):
		want = hand_open
	else:
		for hid in _hand_n:
			if hid != hand_open and _hand_rect(hid, false).has_point(m):
				want = hid
	if want < 0 and lesson:
		want = _hand_lesson   # a lesson is pointing at a card: its hand stays open to be read
	if want == hand_open:
		_hand_away = 0.0
		return
	if want < 0:
		_hand_away += dt
		if _hand_away < 0.16:
			return
	_hand_away = 0.0
	_open_hand(want, m.x)

## A controller's shoulder buttons: the pointer goes to the hand to the left (-1) or right (+1) of the open one,
## which opens it.
func pad_step_hand(dir: int) -> void:
	if s.is_empty() or resolving or overlay != null or _hand_cx.is_empty():
		return
	var order := []
	for hi in range(s.heroes.size() - 1, -1, -1):
		if int(_hand_n.get(s.heroes[hi].id, 0)) > 0:
			order.append(s.heroes[hi].id)
	if order.is_empty():
		return
	var at := order.find(hand_open)
	var c := Vector2.ZERO
	if belt_open and dir > 0:
		return   # the belt is the last stop to the right
	if not _belt_cards.is_empty() and dir > 0 and at == order.size() - 1:
		# past the rightmost hand: on to the belt's pile, which opens under the pointer
		c = pile_belt.get_global_rect().position + pile_belt.card_rect().get_center()
	else:
		var to: int = order[order.size() - 1] if belt_open else (order[clampi(at + dir, 0, order.size() - 1)] if at >= 0 else order[0 if dir > 0 else order.size() - 1])
		c = hand_layer.get_global_transform() * _hand_rect(to, to == hand_open).get_center()
	var pad := get_node_or_null("/root/Pad")
	if pad != null:
		pad.move_pointer(c - get_viewport().get_mouse_position())

## Whose piles the two stacks show: the hero whose hand is open; with no hand open, the one shown last, then the
## hero chosen, then the first of the company.
func pile_hero() -> Dictionary:
	if s.is_empty():
		return {}
	for id in [hand_open, pile_hid, active_hero]:
		for h in s.heroes:
			if h.id == id:
				return h
	return s.heroes[0] if not s.heroes.is_empty() else {}

## The two piles in the bottom-right corner: the draw deck and the exhausted cards of pile_hero(). They say how many
## and how long the deck lasts, never which cards are left to draw (Cole, 2026-12-11: that is for the player to know).
## A click on the draw deck opens the whole deck in name order (Cole, 2026-12-29), which does not tell either.
func _refresh_piles() -> void:
	if pile_draw == null:
		return
	var h := pile_hero()
	var on: bool = not h.is_empty() and String(s.get("outcome", "")) == ""
	for c in [pile_draw, pile_exhaust, pile_belt, pile_cap] + pile_labels:
		c.visible = on
	if not on:
		return
	var same: bool = pile_hid == h.id
	pile_hid = h.id
	pile_cap.text = "%s · draw" % h.name
	pile_draw.set_count(h.draw.size(), same)
	pile_exhaust.set_count(h.exhaust.size(), same)
	var per: int = int(Combat.RULES.draw) + int(h.get("stats", {}).get("draw", 0)) + (1 if h.get("virtue", "") == "vigilant" else 0)
	var left := UiPile.rounds_left(h.draw.size(), per)
	var dt := "%s's draw deck: %d %s. Draws %d a round." % [h.name, h.draw.size(), "card" if h.draw.size() == 1 else "cards", per]
	if left == 0:
		dt += "\nEmpty: the %d discarded are shuffled back in at the next draw." % h.discard.size()
	else:
		dt += "\nIt lasts %d more %s of drawing; then the discarded cards (%d now) are shuffled back in." % [left, "round" if left == 1 else "rounds", h.discard.size()]
	pile_draw.tooltip_text = dt + "\nClick to see every card of the deck (%s)." % Keys.name_of("deck")
	var et := "%s's exhausted cards: %d, out of the fight until it ends." % [h.name, h.exhaust.size()]
	var soon: int = int(preview.get("state", {}).get("planned_out", {}).get(h.id, {}).get("exhaust", 0)) if not resolving else 0
	if soon > 0:
		et += "\n%d more when this Ordo is played." % soon
	pile_exhaust.tooltip_text = et
	_rebuild_belt()

## The places on the belt still to show as cards: every flask but the ones already queued in the Ordo.
func _belt_shown() -> Array:
	var out: Array = []
	var queued := {}
	for a in plan:
		if a.source == "belt":
			queued[a.card] = int(queued.get(a.card, 0)) + 1
	for bi in s.get("belt", []).size():
		var fid: String = s.belt[bi]
		if int(queued.get(fid, 0)) > 0:
			queued[fid] = int(queued[fid]) - 1
		else:
			out.append(bi)
	return out

## Where the k-th of n flask cards stands when the belt is open (a row across the corner, over the piles), and where
## it waits when the belt is shut (in the pile, small). The same four values as _hand_pose.
func _belt_pose(k: int, n: int, open: bool) -> Array:
	var home: Vector2 = pile_belt.position + pile_belt.card_rect().get_center()
	if not open:
		return [home - Vector2(UiCard.W / 2.0, UiCard.H) + Vector2(0.0, pile_belt.H / 2.0), 0.0, 0.3, home]
	var cw := UiCard.W * BELT_SCALE
	var sp: float = min(cw + 8.0, (396.0 - cw) / max(1, n - 1))
	var off := float(k) - (n - 1) / 2.0
	var px := 1390.0 + off * sp - UiCard.W / 2.0
	return [Vector2(px, 888.0 - UiCard.H + off * off * OPEN_FAN_DIP), deg_to_rad(off * OPEN_FAN_DEG), BELT_SCALE, Vector2(clamp(px, 4.0, 1596.0 - UiCard.W), 996.0 - UiCard.H)]

## The screen the open belt covers (its row of cards, with a little margin).
func _belt_rect() -> Rect2:
	var n: int = max(1, _belt_cards.size())
	var cw := UiCard.W * BELT_SCALE
	var sp: float = min(cw + 8.0, (396.0 - cw) / max(1, n - 1))
	var wide := cw + (n - 1) * sp
	return Rect2(1390.0 - wide / 2.0 - 8.0, 888.0 - UiCard.H * BELT_SCALE - 8.0, wide + 16.0, UiCard.H * BELT_SCALE + 16.0)

## The belt's pile and its cards: one card for each flask not yet queued, played by the hero in the front rank.
func _rebuild_belt() -> void:
	for c in belt_layer.get_children():
		c.queue_free()
	_belt_cards = []
	var shown := _belt_shown()
	pile_belt.set_count(shown.size())
	var front: Dictionary = s.heroes[0]
	var used: bool = front.get("flask_round", false)
	pile_belt.tooltip_text = "The belt: %d %s. %s uses them from the front rank, one a round, at no vigour.%s" % [shown.size(), "flask" if shown.size() == 1 else "flasks", front.name, "\nOne has been used this round." if used else ""]
	if shown.is_empty() or resolving:
		belt_open = false
		return
	for k in shown.size():
		var bi: int = shown[k]
		var fv := UiCard.new()
		fv.prime = prime_next()
		fv.setup(self, front.id, -100 - bi, s.belt[bi])
		fv.pivot_offset = Vector2(UiCard.W / 2.0, UiCard.H)
		var pose := _belt_pose(k, shown.size(), belt_open)
		fv.fan(pose[0], pose[1], pose[2], pose[3])
		fv.set_cost(0)
		fv.set_state(-1, not used)
		fv.visible = belt_open
		fv.mouse_filter = Control.MOUSE_FILTER_STOP if belt_open and owns_hero(front.id) else Control.MOUSE_FILTER_IGNORE
		belt_layer.add_child(fv)
		_belt_cards.append(fv)

## Each frame: the belt opens while the mouse is on its pile or on its opened cards, and shuts a moment after.
func _belt_tick(dt: float) -> void:
	if pile_belt == null or not pile_belt.visible or s.is_empty() or _belt_cards.is_empty():
		return
	var m := hand_layer.get_local_mouse_position() if hand_pointer.x < -1.0 else hand_pointer
	var on_card: bool = hovered_card != null and is_instance_valid(hovered_card) and _belt_cards.has(hovered_card)
	var want: bool = not resolving and overlay == null and (pile_belt.get_rect().has_point(m) or (belt_open and (_belt_rect().has_point(m) or on_card)))
	if want == belt_open:
		_belt_away = 0.0
		return
	if not want:
		_belt_away += dt
		if _belt_away < 0.16:
			return
	_belt_away = 0.0
	belt_open = want
	if want:
		Sfx.play("card.hover")
	for k in _belt_cards.size():
		var cv: UiCard = _belt_cards[k]
		if not is_instance_valid(cv):
			continue
		var pose := _belt_pose(k, _belt_cards.size(), want)
		cv.visible = true
		cv.repose(pose[0], pose[1], pose[2], pose[3])
		cv.mouse_filter = Control.MOUSE_FILTER_STOP if want and owns_hero(cv.hero_id) else Control.MOUSE_FILTER_IGNORE
		if not want:
			cv.unlift()
			var gone: UiCard = cv
			get_tree().create_timer(0.2).timeout.connect(func():
				if is_instance_valid(gone) and not belt_open:
					gone.visible = false)

## Opens one hero's hand (or none, with -1): every fan glides to its new place.
func _open_hand(hid: int, at_x := -1.0) -> void:
	var was := hand_open
	hand_open = hid
	if was != hid:
		if was >= 0:
			light_hero(was, false, "cards")
		if hid >= 0:
			light_hero(hid, true, "cards")
			_follow_hand(hid)
	_refresh_piles()
	_hand_anchor = at_x if hid >= 0 else -1.0
	_layout_hands()
	if hovered_card != null and is_instance_valid(hovered_card):
		hovered_card.unlift()
	hovered_card = null
	for id in _hand_cards:
		var cards: Array = _hand_cards[id]
		for k in cards.size():
			var cv: UiCard = cards[k]
			if not is_instance_valid(cv):
				continue
			var pose := _hand_pose(id, k, cards.size(), id == hand_open)
			cv.repose(pose[0], pose[1], pose[2], pose[3])
			cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if hid < 0 or not owns_hero(hid):
		return
	if was != hid:
		Sfx.play("card.hover")
	# its cards answer the mouse once they have spread, so the one under the pointer does not jump up mid-move
	get_tree().create_timer(0.14).timeout.connect(func():
		if hand_open != hid:
			return
		for cv in _hand_cards.get(hid, []):
			if is_instance_valid(cv):
				cv.mouse_filter = Control.MOUSE_FILTER_STOP
		if get_viewport().has_method("update_mouse_cursor_state"):
			get_viewport().call("update_mouse_cursor_state"))   # the card already under a still pointer lifts

## Hand and hero light each other up (Cole, 2026-12-23): pointing at a hero's cards, thing or name lights them on the stage, pointing at them on the stage
## lights their thing and name. The piles in the corner follow the hand that is pointed at.
var _lit := {}        # hero id -> 0..1
var _lit_by := {}     # hero id -> what points at them just now
var _lit_tw := {}
func hero_light(id: int) -> float:
	return _lit.get(id, 0.0)

func light_hero(id: int, on: bool, by := "hand") -> void:
	var u := Combat.find(s, id)
	if u.is_empty() or u.side != "hero":
		return
	var who: Dictionary = _lit_by.get(id, {})
	if on:
		who[by] = true
	else:
		who.erase(by)
	_lit_by[id] = who
	if on and by == "hand" and hand_open < 0 and pile_hid != id:
		pile_hid = id
		_follow_hand(id)
		_refresh_piles()
	var to := 0.0 if who.is_empty() else 1.0
	if _lit_tw.has(id) and (_lit_tw[id] as Tween).is_valid():
		(_lit_tw[id] as Tween).kill()
	var tw := create_tween()
	_lit_tw[id] = tw
	tw.tween_method(func(k: float):
		_lit[id] = k
		if unit_views.has(id) and is_instance_valid(unit_views[id]):
			unit_views[id].shine(k)
		for c in hand_layer.get_children():
			if c is HandThing and c.hid == id:
				c.queue_redraw(), hero_light(id), to, 0.16).set_trans(Tween.TRANS_SINE)

## A hero's face (UiFlair.hero_face).
func hero_face(h: Dictionary) -> Texture2D:
	return UiFlair.hero_face(h)

## Only one fan card is lifted at a time.
func card_hovered(cv: UiCard, on: bool) -> void:
	if coop_on() and owns_hero(cv.hero_id) and cv.hand_index >= 0:
		coop.hover(cv.hero_id, cv.hand_index, on)   # the others see this card lift in their copy of the hand
	if on:
		Sfx.play("card.hover")
		if hovered_card != null and hovered_card != cv and is_instance_valid(hovered_card):
			hovered_card.unlift()
		hovered_card = cv
	elif hovered_card == cv:
		hovered_card = null
	_tell_held()

## The courses ("physical" is one) a card would bring to a foe.
func courses_of(cid: String, hid: int) -> Array:
	var c: Dictionary = Data.CARDS.get(cid, {})
	var out := {}
	if c.is_empty() or c.get("target", "") in ["ally", "self", "all_allies"]:
		return []
	for fx in c.get("fx", []):
		if String(fx.get("to", "")) in ["self", "allies", "ally"] or fx.t in ["consume", "take", "give"]:
			continue
		if fx.t == "dmg" and c.cat == "physical":
			out["physical"] = true
		if fx.t in ["apply_attuned", "spread_attuned"] or String(fx.get("e", "")) == "attuned":
			out[UiCard._attuned_elem(self, hid)] = true
		elif Data.ELEMENTS.has(String(fx.get("e", ""))):
			out[String(fx.e)] = true
	out.erase("")
	return out.keys()

## Every foe's marks answer the card that is being aimed, or else the one under the pointer.
func _tell_held() -> void:
	var l := []
	if not resolving:
		if not targeting.is_empty():
			l = courses_of(String(targeting.get("card", "")), int(targeting.get("hero", -1)))
		elif hovered_card != null and is_instance_valid(hovered_card):
			l = courses_of(hovered_card.card_id, hovered_card.hero_id)
	for v in unit_views.values():
		if is_instance_valid(v) and v.vial != null:
			v.vial.hold(l)

## A player's first fight (the crypt's first, or a descent's): the names stay up all through it.
func first_fight() -> bool:
	var mt: Dictionary = Run.meta
	return not mt.is_empty() and not bool(mt.get("fought", false)) and not bool(mt.get("crypt_done", false)) and int(mt.get("runs", 0)) <= 1 and CardBook._book().is_empty()

# ------------------------------------------------------------------ what the Ordo will do
## A readable list of what changed between two states: damage, Block, healing, stress, statuses, elements and deaths.
func _diff_lines(a: Dictionary, b: Dictionary) -> Array:
	var out := []
	for side in ["enemies", "heroes"]:
		for ub in b[side]:
			var ua := Combat.find(a, ub.id)
			if ua.is_empty():
				out.append("%s arrives" % ub.name)
				continue
			var bits := []
			var dhp: int = int(ub.hp) - int(ua.hp)
			if ub.dead and not ua.dead:
				bits.append("[color=#9c3d2b]dies[/color]")
			elif dhp < 0:
				bits.append("[color=#9c3d2b]%d HP[/color]" % dhp)
			elif dhp > 0:
				bits.append("[color=#4f7a3a]+%d HP[/color]" % dhp)
			var db: int = int(ub.block) - int(ua.block)
			if db != 0:
				bits.append("%+d Block" % db)
			if side == "heroes":
				var ds: int = int(ub.get("stress", 0)) - int(ua.get("stress", 0))
				if ds != 0:
					bits.append("%+d stress" % ds)
				if ub.get("deaths_door", false) and not ua.get("deaths_door", false):
					bits.append("[color=#9c3d2b]Death's Door[/color]")
			for k in ub.st:
				var d: int = int(ub.st[k]) - int(ua.st.get(k, 0))
				if d != 0 and k not in ["freeze_bonus", "tenacity"]:
					bits.append("%+d %s" % [d, k.capitalize()])
			for e in ub.elements:
				var d2: int = int(ub.elements[e]) - int(ua.elements.get(e, 0))
				if d2 != 0:
					bits.append("%+d %s" % [d2, e.capitalize()])
			if int(ub.armor) != int(ua.armor):
				bits.append("%+d Armor" % (int(ub.armor) - int(ua.armor)))
			if not bits.is_empty():
				out.append("[b]%s[/b]: %s" % [ub.name, ", ".join(bits)])
	return out

func _rebuild_summary() -> void:
	if plan.is_empty():
		summary_r.text = "[i]The order summary appears here: what your whole Ordo does, then what the foes still do.[/i]"
		return
	var mine: Dictionary = Combat.simulate(s, plan, false).state
	var lines := _diff_lines(s, mine)
	var t := "[b]Your Ordo[/b] · %d of %d vigour\n" % [s.energy - energy_left(), s.energy]
	t += "\n".join(lines) if not lines.is_empty() else "[i]no effect yet[/i]"
	var after: Array = _diff_lines(mine, preview.state)
	var heroes_only := after.filter(func(l): return true)
	t += "\n[b]Then the foes[/b]\n" + ("\n".join(heroes_only) if not heroes_only.is_empty() else "[i]nothing lands[/i]")
	summary_r.text = t

## The headline of one Ordo step for its compact slot: the first change it makes, without markup ("Knight -8 HP").
func _main_effect(i: int) -> String:
	if i < 0 or i >= plan.size():
		return ""
	var before: Dictionary = Combat.simulate(s, plan.slice(0, i), false).state
	var after: Dictionary = Combat.simulate(s, plan.slice(0, i + 1), false).state
	var lines := _diff_lines(before, after)
	if lines.is_empty():
		return ""
	var t: String = lines[0]
	t = RegEx.create_from_string("\\[[^\\]]*\\]").sub(t, "", true)
	var parts := t.split(": ", true, 1)
	var who: String = parts[0].split(" ")[-1]
	var what: String = parts[1].split(", ")[0] if parts.size() > 1 else ""
	return "%s %s" % [who, what]

# ------------------------------------------------------------------ the full Ordo, shown while the strip is hovered
var ordo_full: Control = null
var ordo_strip: Panel = null

## Hovering the Ordo strip opens the whole plan as full cards in order, each with exactly what it does underneath,
## then the foes' turn (Cole, 2026-11-25).
## The dropped-down Ordo's cards can be picked up and moved (Cole, 2026-12-08): press on a card's picture and it lifts
## and follows the hand, the others part to show where it will go, and letting go sets it there (move_slot).
var ordo_slots: Array = []
var ordo_step := 0.0
var ordo_cw := 0.0
var ordo_drag := -1
var ordo_drag_to := -1
var ordo_drag_off := Vector2.ZERO

func _show_ordo_full(animate := true) -> void:
	# Hovering the Ordo strip drops the queued cards down from it, enlarged, in play order:
	# no parchment sheet, just the cards with their order, their target and any fizzle.
	if plan.is_empty() or resolving:
		return
	_hide_ordo_full()
	var k := 1.06
	var cw := UiCard.W * k
	var ch := UiCard.H * k
	var gap := 16.0
	var n := plan.size()
	var total := n * cw + (n - 1) * gap
	var fit: float = min(1.0, 1540.0 / total)
	k *= fit
	cw *= fit
	ch *= fit
	gap *= fit
	total = n * cw + (n - 1) * gap
	ordo_full = Control.new()
	ordo_full.z_index = 50
	ordo_full.mouse_filter = Control.MOUSE_FILTER_STOP
	ordo_full.position = Vector2((1600.0 - total) / 2.0, 112)
	ordo_full.size = Vector2(total, ch + 40)
	ordo_full.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	ordo_full.tooltip_text = "Pick a card up and move it to change the order. Right-click a card to take it out."
	ordo_full.gui_input.connect(_ordo_full_input)
	ordo_slots = []
	ordo_step = cw + gap
	ordo_cw = cw
	hint_l.visible = false   # the notice hangs where these cards now lie
	add_child(ordo_full)
	for i in n:
		var a: Dictionary = plan[i]
		var h := Combat.find(s, a.hero)
		var t := Combat.find(s, a.get("target", -1))
		var slot := Control.new()
		slot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var final_pos := Vector2(i * (cw + gap), 30)
		slot.position = final_pos - Vector2(0, 70) if animate else final_pos
		slot.modulate = Color(1, 1, 1, 0) if animate else Color.WHITE
		slot.pivot_offset = Vector2(cw / 2.0, ch / 2.0)
		ordo_full.add_child(slot)
		ordo_slots.append(slot)
		var cv := UiCard.new()
		cv.setup(self, a.hero, -1, a.card)
		cv.scale = Vector2(k, k)
		cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot.size = Vector2(cw, ch)
		slot.add_child(cv)
		# the card's own parts would take the press; the dropped-down view picks cards up itself (_ordo_full_input)
		RunUI._no_mouse(cv)
		RunUI._no_mouse.call_deferred(cv)
		# order and target on a small inked tag across the card's top edge
		var oi: int = preview.get("ordered", plan).find(a)
		var gone_f: Array = preview.get("gone", [])
		if oi >= 0 and oi < gone_f.size() and bool(gone_f[oi]):
			cv.singe()   # this card will exhaust: its edges are burnt, like the cards of the exhausted pile
		var why: String = preview.reasons[oi] if oi >= 0 and oi < preview.reasons.size() else ""
		var tag := PanelContainer.new()
		tag.add_theme_stylebox_override("panel", UiStyle.tex_box("slip_sel" if why != "" else "btn_parch", 10, Vector2(8, 2)))
		tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tag.position = Vector2(-4, -26)
		tag.custom_minimum_size = Vector2(cw + 8, 0)
		var who := String(h.get("name", "?"))
		if not t.is_empty() and t.id != h.get("id", -2):
			who += " → " + String(t.name)
		if not a.get("offer", []).is_empty():
			who += "\ngives up " + _card_names(a.offer)   # a second line on the tag
			tag.position.y -= 19
		var tl := UiStyle.label("%s · %s" % [_roman(i + 1), who], 14, UiStyle.font_sc, UiStyle.RED_D if why != "" else UiStyle.INK)
		tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		# a long pair of names steps down in size to fit its tag, then ends in an ellipsis
		var tfs := 14
		for ln in tl.text.split("\n"):
			tfs = mini(tfs, UiSlot._fit(ln, UiStyle.font_sc, 14, 11, cw - 10.0))
		tl.add_theme_font_size_override("font_size", tfs)
		tl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		tag.add_child(tl)
		slot.add_child(tag)
		if why != "":
			var fz := PanelContainer.new()
			fz.add_theme_stylebox_override("panel", UiStyle.tex_box("slip_sel", 10, Vector2(8, 3)))
			fz.mouse_filter = Control.MOUSE_FILTER_IGNORE
			fz.position = Vector2(-4, ch + 4)
			fz.custom_minimum_size = Vector2(cw + 8, 0)
			var fl := UiStyle.label("Fizzles: %s" % why, 13, UiStyle.font_it, UiStyle.RED_D)
			fl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			fl.custom_minimum_size = Vector2(cw - 8, 0)
			fz.add_child(fl)
			slot.add_child(fz)
		if animate:
			var tw := create_tween().set_parallel(true)
			# quick (playtest 2026-12-16: the drop took too long): 0.12 s a card, 0.015 s between them
			tw.tween_property(slot, "position", final_pos, 0.12).set_delay(i * 0.015).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
			tw.tween_property(slot, "modulate", Color.WHITE, 0.08).set_delay(i * 0.015)
	slot_detail.visible = false

func _hide_ordo_full() -> void:
	if ordo_full != null and is_instance_valid(ordo_full):
		ordo_full.queue_free()
	ordo_full = null
	hint_l.visible = true
	ordo_slots = []
	ordo_drag = -1

## A press on one of the dropped-down cards picks it up; a right-click (or Shift + click) takes it out of the Ordo, as
## on the strip's slots (playtest 2026-12-16), and the cards stay down without it.
func _ordo_full_input(ev: InputEvent) -> void:
	if not (ev is InputEventMouseButton and ev.pressed) or resolving or ordo_drag >= 0:
		return
	var rm: bool = ev.button_index == MOUSE_BUTTON_RIGHT or (ev.button_index == MOUSE_BUTTON_LEFT and ev.shift_pressed)
	if ev.button_index != MOUSE_BUTTON_LEFT and not rm:
		return
	var lp: Vector2 = ordo_full.get_local_mouse_position()
	var i := int(floor(lp.x / maxf(1.0, ordo_step)))
	if i < 0 or i >= ordo_slots.size() or lp.x - i * ordo_step > ordo_cw:
		return   # the gap between two cards
	if rm:
		ordo_full.accept_event()
		if coop_on() and not owns_hero(int(plan[i].hero)):
			return   # co-op: only your own cards come out (the strip's partner slots are not yours either)
		_hide_ordo_full()
		remove_slot(i)
		if not plan.is_empty():
			_show_ordo_full(false)
		return
	ordo_drag = i
	ordo_drag_to = i
	var sl: Control = ordo_slots[i]
	ordo_drag_off = lp - sl.position
	sl.z_index = 5
	ordo_full.mouse_default_cursor_shape = Control.CURSOR_DRAG
	ordo_full.tooltip_text = ""   # no hint box over the card being carried
	var tw := sl.create_tween().set_parallel(true)
	tw.tween_property(sl, "scale", Vector2(1.08, 1.08), 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(sl, "rotation_degrees", -3.0, 0.12)
	Sfx.play("card.pick")
	ordo_full.accept_event()

## While a card is held: it follows the hand, the rest close up round the place it would go; on release it is set there.
func _ordo_drag_tick() -> void:
	var n := ordo_slots.size()
	if ordo_drag < 0 or ordo_drag >= n:
		ordo_drag = -1
		return
	var lp: Vector2 = ordo_full.get_local_mouse_position()
	var held: Control = ordo_slots[ordo_drag]
	held.position = Vector2(clampf(lp.x - ordo_drag_off.x, -ordo_cw * 0.5, (n - 0.5) * ordo_step), clampf(lp.y - ordo_drag_off.y, -10.0, 90.0))
	ordo_drag_to = clampi(int(floor((held.position.x + ordo_cw * 0.5) / maxf(1.0, ordo_step))), 0, n - 1)
	var k := 0
	for j in n:
		if j == ordo_drag:
			continue
		if k == ordo_drag_to:
			k += 1
		var sl: Control = ordo_slots[j]
		sl.position = sl.position.lerp(Vector2(k * ordo_step, 30), 0.35)
		k += 1
	if not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
		var from := ordo_drag
		var to := ordo_drag_to
		ordo_drag = -1
		_hide_ordo_full()
		if from != to:
			move_slot(from, to)
		else:
			Sfx.play("card.reorder")
		_show_ordo_full(false)   # the cards stay down, in their new order

var ordo_hover_t := -1.0
func _process(dt: float) -> void:
	NoteWatch.sweep(dt)
	StageLight.tick_floor(stage_floor)
	RoomLight.tick(dt)   # the effects' lights (the fight's bolts, bursts and held flames) follow and fade
	_hand_hover_tick(dt)
	_belt_tick(dt)
	# the belt is drawn above the fight's plates (z 12), so above every other screen too: it shows only while a fight is
	# being played (Cole, 2026-12-07 and 12-08: it stayed on screen in the yard, then on the chart and the other screens)
	kit_box.visible = board.visible and not s.is_empty() and String(s.get("outcome", "")) == "" \
		and (hub == null or not hub.visible) and (run_ui == null or not run_ui.visible)
	belt_layer.visible = kit_box.visible   # the belt's opened cards: only while a fight is being played
	if ordo_strip == null:
		return
	var m := get_global_mouse_position()
	var on_strip := ordo_strip.get_global_rect().has_point(m)
	if ordo_full == null:
		# a short rest on the strip opens the full view, so passing over it on the way to a button does not
		# (0.12 s since 2026-12-16; it was 0.4 s, and the timer counted up from -1, so the drop really waited 1.4 s)
		ordo_hover_t = maxf(ordo_hover_t, 0.0) + dt if on_strip else -1.0
		if ordo_hover_t >= 0.12:
			ordo_hover_t = -1.0
			_show_ordo_full()
	elif ordo_drag >= 0:
		_ordo_drag_tick()   # a held card keeps the dropped-down Ordo open wherever the hand goes
	elif not on_strip and not ordo_full.get_global_rect().grow(6).has_point(m):
		_hide_ordo_full()

func _slot_detail(i: int) -> void:
	if i < 0 or i >= plan.size():
		slot_detail.visible = false
		return
	var before: Dictionary = Combat.simulate(s, plan.slice(0, i), false).state
	var after: Dictionary = Combat.simulate(s, plan.slice(0, i + 1), false).state
	var c: Dictionary = Data.CARDS[plan[i].card]
	var lines := _diff_lines(before, after)
	var why := ""
	var oi: int = preview.get("ordered", plan).find(plan[i])
	if oi >= 0 and oi < preview.reasons.size():
		why = preview.reasons[oi]
	var t := "[b]%s. %s[/b]\n" % [_roman(i + 1), c.name]
	if why != "":
		t += "[color=#9c3d2b]Fizzles: %s[/color]" % why
	else:
		t += "\n".join(lines) if not lines.is_empty() else "[i]no visible change[/i]"
	slot_detail_r.text = t
	slot_detail.visible = true
	slot_detail.reset_size()
	slot_detail.position = Vector2(clamp(get_global_mouse_position().x - slot_detail.size.x / 2.0, 8, 1600 - slot_detail.size.x - 8), 600 - slot_detail.size.y - 6)

func _clear(n: Node) -> void:
	for c in n.get_children():
		n.remove_child(c)
		c.queue_free()

func _kit_queued(hid: int, kid: String) -> bool:
	for a in plan:
		if a.hero == hid and a.source == "kit" and a.card == kid:
			return true
	return false

## The vigour counter: a bronze boss round a glass well of blue ink (shaders/vigour_orb) that sinks as the Ordo
## spends vigour; the figures are inked over it.
var _orb: ColorRect = null
var _orb_last := -1
func _draw_energy() -> void:
	if s.is_empty():
		return
	if _orb == null or not is_instance_valid(_orb):
		_orb = ColorRect.new()
		_orb.size = Vector2(130, 130)
		_orb.show_behind_parent = true
		_orb.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m := ShaderMaterial.new()
		m.shader = load("res://shaders/vigour_orb.gdshader")
		m.set_shader_parameter("noise", load("res://assets/art/ui/card/noise.png"))
		_orb.material = m
		_orb.set_meta("no_flair", true)
		energy_view.add_child(_orb)
	var left := energy_left()
	var om: ShaderMaterial = _orb.material
	om.set_shader_parameter("fill", float(left) / max(1, int(s.energy)))
	if _orb_last != -1 and _orb_last != left:
		var tw := _orb.create_tween()
		tw.tween_method(func(v): om.set_shader_parameter("pulse", v), 1.0, 0.0, 0.45)
	_orb_last = left
	var c := Vector2(65, 62)
	var txt := "%d/%d" % [left, s.energy]
	for o in [Vector2(2, 2), Vector2(-1, 1), Vector2(1, -1)]:
		energy_view.draw_string(UiStyle.font_sc, c + Vector2(-60, 12) + o, txt, HORIZONTAL_ALIGNMENT_CENTER, 120, 32, UiStyle.INK)
	energy_view.draw_string(UiStyle.font_sc, c + Vector2(-60, 12), txt, HORIZONTAL_ALIGNMENT_CENTER, 120, 32, UiStyle.CREAM)
	energy_view.draw_string_outline(UiStyle.font_sc, c + Vector2(-60, 78), "vigour", HORIZONTAL_ALIGNMENT_CENTER, 120, 23, 7, UiStyle.INK)
	energy_view.draw_string(UiStyle.font_sc, c + Vector2(-60, 78), "vigour", HORIZONTAL_ALIGNMENT_CENTER, 120, 23, UiStyle.CREAM)

# ================================================================== planning input
## Hand indices of this hero's cards that the Ordo has taken: played, or given up to an Offer card.
func _hand_taken(hid: int) -> Dictionary:
	var out := {}
	for a in plan:
		if a.hero == hid and a.source == "hand":
			out[int(a.hand_index)] = true
			for oi in a.get("offer_idx", []):
				out[int(oi)] = true
	return out

## True when this hero could pay for this Offer card with cards from the hand now (enough other cards, the floor of 6).
func _can_offer_now(hid: int, cid: String) -> bool:
	if int(Data.CARDS[cid].get("offer", 0)) <= 0 or resolving:
		return false
	var st: Dictionary = Combat.simulate(s, plan, false).state
	var h := Combat.find(s, hid)
	return Combat.can_offer(st, Combat.find(st, hid), cid, h.hand.size() - _hand_taken(hid).size())

## An Offer card's target is chosen: its price is next. With cards to give, the hero's other cards light up to be
## given and the card itself (or the button by the hand) pays its vigour instead; with none, it is paid for.
func _settle(a: Dictionary) -> void:
	if a.get("source", "") == "hand" and _can_offer_now(int(a.hero), String(a.card)):
		offering = a
		offer_picked = []
		hand_open = int(a.hero)
		refresh_all()
		_offer_hint()
		return
	if int(a.get("cost", 0)) > energy_left():
		_hint("Not enough vigour.")
		return
	_queue(a)

func _offer_hint() -> void:
	var c: Dictionary = Data.CARDS[offering.card]
	var n: int = int(c.offer) - offer_picked.size()
	var t := "Offer: give up %d of %s's other cards for %s, or click %s again to pay %d vigour · right-click or Esc to cancel." % [
		n, Combat.find(s, offering.hero).name, c.name, c.name, int(offering.cost)]
	_hint(t, "")
	_say(t)

func _offer_click(hid: int, idx: int) -> void:
	var a: Dictionary = offering
	var c: Dictionary = Data.CARDS[a.card]
	if hid != int(a.hero) or idx < 0:
		_hint("Only %s's own cards can be given up for %s." % [Combat.find(s, a.hero).name, c.name])
		return
	if idx == int(a.hand_index):
		_offer_pay()
		return
	if _hand_taken(hid).has(idx):
		return
	if offer_picked.has(idx):
		offer_picked.erase(idx)   # a second click takes it back out of the fire
	else:
		offer_picked.append(idx)
		Sfx.play("card.pick")
	if offer_picked.size() < int(c.offer):
		refresh_all()
		_offer_hint()
		return
	var h := Combat.find(s, hid)
	var ids := []
	for i in offer_picked:
		ids.append(String(h.hand[int(i)]))
	a.offer_idx = offer_picked.duplicate()
	a.offer = ids
	a.cost = 0   # the cards are the price
	a.thrift = false
	offering = {}
	offer_picked = []
	_queue(a)

func _offer_pay() -> void:
	if offering.is_empty():
		return
	var a: Dictionary = offering
	if int(a.cost) > energy_left():
		_hint("Not enough vigour to pay for %s: give up a card instead." % Data.CARDS[a.card].name)
		return
	offering = {}
	offer_picked = []
	_queue(a)

func on_card_clicked(hid: int, idx: int) -> void:
	if resolving or not owns_hero(hid):
		return
	if not offering.is_empty():
		_offer_click(hid, idx)
		return
	if idx <= -100:
		# a flask card from the belt (its hand_index is -100 less its place on the belt): the front hero uses it
		var bi: int = -100 - idx
		if bi < s.get("belt", []).size():
			_begin_action({"hero": hid, "card": s.belt[bi], "source": "belt", "hand_index": -1, "target": -1, "x": 0, "cost": 0})
		return
	for j in plan.size():
		if plan[j].hero == hid and plan[j].source == "hand" and plan[j].hand_index == idx:
			remove_slot(j)
			return
	var h := Combat.find(s, hid)
	var cid: String = h.hand[idx]
	var c: Dictionary = Data.CARDS[cid]
	if c.target == "none":
		_hint("%s cannot be played." % c.name)
		return
	if h.st.freeze > 0:
		_hint("%s is frozen and may only use kit skills this round." % h.name)
		return
	var ps: Dictionary = preview.state if not preview.is_empty() else s
	var cost: int = Combat.cost_of(ps, Combat.find(ps, hid), cid) if c.cost >= 0 else c.cost
	var x := 0
	if c.cost < 0:
		x = energy_left()
		cost = x
		if x < 1:
			_hint("Not enough vigour.")
			return
	if cost > energy_left() and not _can_offer_now(hid, cid):   # an Offer card can be paid for with cards instead
		_hint("Not enough vigour.")
		return
	Tutor.event("card_clicked")
	_begin_action({"hero": hid, "card": cid, "source": "hand", "hand_index": idx, "target": -1, "x": x, "cost": cost,
		"thrift": Combat.thrift_used(ps, Combat.find(ps, hid), cid)})

func on_kit_clicked(hid: int, kid: String) -> void:
	if resolving or not owns_hero(hid):
		return
	var c: Dictionary = Data.CARDS[kid]
	if c.cost > energy_left():
		_hint("Not enough vigour.")
		return
	Tutor.event("kit_clicked")
	_begin_action({"hero": hid, "card": kid, "source": "kit", "hand_index": -1, "target": -1, "x": 0, "cost": c.cost})

var course_pick: Control = null

## Any card that attunes asks which course to turn to, rather than stepping round the ring (playtest 2026-11-29).
func _needs_course(a: Dictionary) -> bool:
	if a.has("course"):
		return false
	var c: Dictionary = Data.CARDS[a.card]
	for fx in c.get("fx", []) + c.get("up", {}).get("fx", []):
		if fx.get("t", "") in ["attune", "apply_next", "hold_choice"]:   # every course change or second course is the player's choice
			return true
		if (fx.get("t", "") == "confess" and String(fx.get("e", "chosen")) == "chosen") or String(fx.get("e", "")) == "chosen":
			return true   # Confess to a course you choose (the Pursuivant)
	return false

func _close_course_pick() -> void:
	if course_pick != null and is_instance_valid(course_pick):
		course_pick.queue_free()
	course_pick = null

func _pick_course(a: Dictionary) -> void:
	_close_course_pick()
	var st: Dictionary = Combat.simulate(s, plan, false).state
	var h := Combat.find(st, a.hero)
	var now: int = int(h.get("attuned", 0))
	var kinds: Array = Data.CARDS[a.card].get("fx", []).map(func(f): return String(f.get("t", "")))
	var turning: bool = kinds.has("attune")
	# a card that also applies the attuned course asks for a different second course; one that only applies may take any
	var bar_now: bool = turning or kinds.has("apply_attuned")
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(14, 10)))
	p.z_index = 60
	var col := VBoxContainer.new()
	p.add_child(col)
	var confessing: bool = kinds.has("confess")
	var phys := false
	for f in Data.CARDS[a.card].get("fx", []):
		if String(f.get("t", "")) == "confess" and f.get("phys", false):
			phys = true
	var title := UiStyle.label("%s: %s" % [Data.CARDS[a.card].name, "turn to which course?" if turning else ("confess to which course?" if confessing else ("hold which course?" if kinds.has("hold_choice") else "apply which course?"))], 18, UiStyle.font_sc)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	col.add_child(title)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	col.add_child(row)
	for i in Data.ELEMENTS.size():
		var el: String = Data.ELEMENTS[i]
		var b := Button.new()
		b.text = el.capitalize() + ("  (attuned)" if i == now else "")
		b.icon = UiStyle.icon("e_" + el)   # each course's sigil beside its name
		b.add_theme_constant_override("icon_max_width", 26)
		b.custom_minimum_size = Vector2(110, 48)
		b.focus_mode = Control.FOCUS_NONE
		b.disabled = bar_now and i == now
		var ci := i
		b.set_meta("course", el)
		b.pressed.connect(func():
			_close_course_pick()
			var a2 := a.duplicate()
			a2.course = ci
			_begin_action(a2))
		row.add_child(b)
	if phys:
		var pb := Button.new()
		pb.text = "Physical"
		pb.custom_minimum_size = Vector2(110, 48)
		pb.focus_mode = Control.FOCUS_NONE
		pb.pressed.connect(func():
			_close_course_pick()
			var a3 := a.duplicate()
			a3.course = Data.ELEMENTS.size()   # past the six courses: physical (Under Oath)
			_begin_action(a3))
		row.add_child(pb)
	var cancel := Button.new()
	cancel.text = "Cancel"
	cancel.focus_mode = Control.FOCUS_NONE
	cancel.pressed.connect(_close_course_pick)
	col.add_child(cancel)
	add_child(p)
	course_pick = p   # held so a pick, Cancel, or Esc closes it
	p.reset_size()
	p.position = Vector2((1600.0 - p.size.x) / 2.0, 430.0)
	Tutor.event("course_asked")

func _begin_action(a: Dictionary) -> void:
	var c: Dictionary = Data.CARDS[a.card]
	if _needs_course(a):
		_pick_course(a)
		return
	if c.target in ["self", "all_enemies", "all_allies"]:
		var why := Combat.check_action(Combat.simulate(s, plan, false).state, a)
		if why != "":
			_hint("%s cannot be played: %s." % [c.name, why])
			return
		_settle(a)
		return
	var st: Dictionary = Combat.simulate(s, plan, false).state
	valid_targets = []
	var pool: Array = st.enemies if c.target == "enemy" else st.heroes
	for u in pool:
		var a2 := a.duplicate()
		a2.target = u.id
		if Combat.check_action(st, a2) == "":
			valid_targets.append(u.id)
	if valid_targets.is_empty():
		var a2 := a.duplicate()
		if pool.size() > 0:
			a2.target = pool[0].id
		_hint("No legal target for %s right now: %s." % [c.name, Combat.check_action(st, a2)])
		return
	targeting = a
	if a.get("source", "") == "hand":
		Sfx.play("card.pick")   # lifted to aim; a card with no target goes straight to the Ordo and plays only card.queue
	_hint("Choose a target for %s · right-click or Esc to cancel." % c.name, "")
	refresh_all()
	_say("Choose a target for %s · right-click or Esc to cancel." % c.name)
	_tell_held()

func on_unit_clicked(id: int) -> void:
	if resolving:
		return
	if not targeting.is_empty():
		if valid_targets.has(id):
			var a := targeting
			a.target = id
			targeting = {}
			valid_targets = []
			_settle(a)
		else:
			_hint("Not a legal target.")
		return
	var u := Combat.find(s, id)
	if not u.is_empty() and u.side == "hero":
		set_active(id)

func on_unit_hover(id: int, on: bool) -> void:
	light_hero(id, on, "stage")

func cancel_targeting() -> void:
	if course_pick != null and is_instance_valid(course_pick) and not course_pick.is_queued_for_deletion():
		Tutor.event("aim_dropped")
	_close_course_pick()   # Esc, right-click and playing the Ordo close the course picker too
	if targeting.is_empty() and offering.is_empty():
		return
	if not resolving:
		Tutor.event("aim_dropped")   # a tip that was asking for the target asks for the card again
	targeting = {}
	valid_targets = []
	offering = {}
	offer_picked = []
	refresh_all()

func _card_names(ids: Array) -> String:
	var names := []
	for id in ids:
		names.append(String(Data.CARDS[id].name))
	return " and ".join(names)

func _queue(a: Dictionary) -> void:
	if coop_on() and not coop.applying:
		coop.intent({"op": "queue", "a": a})   # the host checks it and sends the Ordo back to everyone
		return
	plan.append(a)
	Sfx.play("card.queue")
	refresh_all()
	if String(a.get("source", "")) == "kit":
		Tutor.event("kit:" + String(a.card))
	Tutor.event("queued")
	if _order_tip:
		_order_tip = false
		Tutor.offer.call_deferred("combat_order")   # after this frame, when the slot is on the board to be pointed at

func remove_slot(i: int) -> void:
	if resolving or i < 0 or i >= plan.size():
		return
	if coop_on() and not coop.applying:
		coop.intent({"op": "remove", "key": Coop.key_of(plan[i])})
		return
	plan.remove_at(i)
	Sfx.play("card.unqueue")
	# later cards may have read the removed one (cost_less, Thrift); X cards spend what is left
	_recost()
	refresh_all()

func move_slot(from: int, to: int) -> void:
	if resolving or from == to or from < 0 or from >= plan.size():
		return
	if coop_on() and not coop.applying:
		coop.intent({"op": "move", "key": Coop.key_of(plan[from]), "to": to})
		return
	var before := plan.duplicate(true)
	var a = plan.pop_at(from)
	plan.insert(clamp(to, 0, plan.size()), a)
	# costs that read the Ordo (cost_less, Thrift) change with the order: price every card again in its new place
	if not _recost():
		plan = before
		_hint("Not enough vigour for that order.")
	else:
		Sfx.play("card.reorder")
	refresh_all()

## Prices each planned card against the Ordo before it. False when the order no longer fits the round's vigour.
func _recost() -> bool:
	var total := 0
	for i in plan.size():
		var a: Dictionary = plan[i]
		var c: Dictionary = Data.CARDS[a.card]
		if a.source == "hand" and c.cost >= 0 and a.get("offer_idx", []).is_empty():   # an Offered card stays paid for in cards
			var st: Dictionary = Combat.simulate(s, plan.slice(0, i), false).state
			a.cost = Combat.cost_of(st, Combat.find(st, a.hero), a.card)
			a.thrift = Combat.thrift_used(st, Combat.find(st, a.hero), a.card)
		if c.cost >= 0:
			total += int(a.cost)
	_recompute_x()
	return total <= s.energy

func _recompute_x() -> void:
	var spent := 0
	for a in plan:
		if Data.CARDS[a.card].cost >= 0:
			spent += a.cost
	for a in plan:
		if Data.CARDS[a.card].cost < 0:
			a.x = max(1, min(a.x, s.energy - spent))
			a.cost = a.x
			spent += a.cost

func highlight_slot(i: int, on: bool) -> void:
	_slot_detail(i if on and i >= 0 and ordo_full == null else -1)
	for id in unit_views:
		unit_views[id].hovered = false
	if on:
		if i >= 0 and i < plan.size():
			var a: Dictionary = plan[i]
			for id in [a.hero, a.get("target", -1)]:
				if unit_views.has(id):
					unit_views[id].hovered = true
		elif i <= -100:
			var qi := -100 - i
			if qi < s.enemy_queue.size():
				var e := Combat.find(s, s.enemy_queue[qi])
				var ids := [e.get("id", -1)]
				for v in predicted_victims(e.get("id", -1)):
					ids.append(v.id)
				for id in ids:
					if unit_views.has(id):
						unit_views[id].hovered = true
	for id in unit_views:
		unit_views[id].queue_redraw()

## A word to the player on a slip of paper under the Ordo, as wide as what it says. "" takes it away again.
var _say_tw: Tween = null
func _say(t: String) -> void:
	if t == hint_l.text and hint_l.modulate.a >= 1.0:
		return
	if t != "":
		hint_l.text = t
		hint_l.size = Vector2.ZERO
		hint_l.size = hint_l.get_minimum_size()
		hint_l.position = Vector2(roundf(800.0 - hint_l.size.x / 2.0), 119.0)
	if _say_tw != null and _say_tw.is_valid():
		_say_tw.kill()
	if t == "" and hint_l.modulate.a <= 0.0:
		hint_l.text = ""
		return
	_say_tw = hint_l.create_tween()
	_say_tw.tween_property(hint_l, "modulate:a", 0.0 if t == "" else 1.0, 0.18)
	if t == "":
		_say_tw.tween_callback(func(): hint_l.text = "")

func _hint(t: String, sfx := "card.invalid") -> void:
	_say(t)
	if t != "":
		Sfx.play(sfx)
		if sfx == "card.invalid":
			UiFeel.card_denied()

## The Chronicle (what has happened) opens with the order summary beside it (what this round's Ordo will do and what
## the foes still do after it): the summary left the fight screen's corner on 2026-12-11.
func _toggle_log() -> void:
	log_panel.visible = not log_panel.visible
	summary_panel.visible = log_panel.visible
	if log_panel.visible:
		FightSheets.record(summary_panel, summary_r, log_panel, log_r)
		UiFlair.appear(log_panel)
		UiFlair.appear(summary_panel)

## The Tips book (Cole, 2026-12-30; it was the Conjunction glossary): scripts/tips_book.gd, open in a fight.
var glossary: Control = null
func _toggle_glossary() -> void:
	if glossary != null and is_instance_valid(glossary):
		glossary.queue_free()
		glossary = null
		return
	glossary = TipsBook.open(self, _toggle_glossary)
	Tutor.event("tips_open")

## The paths glossary (Cole, 2026-12-09): for each calling in the fight, its paths' riders and masteries, shown from
## the start, and its six hybrids, each hidden until that deck-into-path pairing has been walked once.
var paths_sheet: Control = null
func _toggle_paths() -> void:
	if paths_sheet != null and is_instance_valid(paths_sheet):
		paths_sheet.queue_free()
		paths_sheet = null
		return
	paths_sheet = FightSheets.paths(self, s.get("heroes", []), _toggle_paths)

## A hero's whole deck (Cole, 2026-12-29): the hero whose hand is open first, the others by their portraits.
var deck_sheet: Control = null
func _toggle_deck() -> void:
	if deck_sheet != null and is_instance_valid(deck_sheet):
		deck_sheet.queue_free()
		deck_sheet = null
		return
	if s.is_empty() or s.get("heroes", []).is_empty():
		return
	cancel_targeting()
	var h := pile_hero()
	deck_sheet = FightSheets.deck(self, int(h.id) if not h.is_empty() else int(s.heroes[0].id), _toggle_deck)

## The deck sheet turned to another hero.
func turn_deck(id: int) -> void:
	if deck_sheet != null and is_instance_valid(deck_sheet):
		deck_sheet.queue_free()
	deck_sheet = FightSheets.deck(self, id, _toggle_deck)

func _input(ev: InputEvent) -> void:
	if entering_fight and (ev is InputEventKey or ev is InputEventMouseButton):
		get_viewport().set_input_as_handled()   # the ink is coming in over the map: no key or click acts on it
		return
	# F11 or Alt+Enter (and the Mac's Cmd+Ctrl+F): windowed / borderless fullscreen, anywhere in the game
	if ev is InputEventKey and ev.pressed and not ev.echo and (Keys.pressed(ev, "fullscreen") or (ev.keycode == KEY_ENTER and ev.alt_pressed) \
			or (ev.keycode == KEY_F and ev.meta_pressed and ev.ctrl_pressed)) and not Demo.web() and not SettingsPanel.capturing:
		SettingsPanel.toggle_display()
		get_viewport().set_input_as_handled()

## The settings sheet over the fight: volume, display and pacing change while the fight waits underneath.
func _open_settings() -> void:
	if settings_sheet != null and is_instance_valid(settings_sheet):
		return
	cancel_targeting()
	settings_sheet = SettingsPanel.open(self, true)

func _unhandled_input(ev: InputEvent) -> void:
	if settings_sheet != null and is_instance_valid(settings_sheet):
		return   # Enter or Space on the sheet must never play the Ordo underneath
	if not fight_on_show():
		return   # a fight that is over or left answers no key in the abbey, the church or on the chart (Cole, 2026-12-29)
	if ev is InputEventKey and ev.pressed and not ev.echo and not s.is_empty() and overlay == null and ev.keycode == KEY_ESCAPE \
			and (glossary == null or not is_instance_valid(glossary)) and (deck_sheet == null or not is_instance_valid(deck_sheet)) and targeting.is_empty():
		_open_settings()   # Esc with nothing to close or cancel opens the settings
		get_viewport().set_input_as_handled()
		return
	if ev is InputEventKey and ev.pressed and not ev.echo and not s.is_empty() and overlay == null:
		# the shortcuts a player can change are asked of Keys (scripts/keys.gd); Enter, Ctrl/Cmd+Z and Esc are fixed
		for r in 4:
			if Keys.pressed(ev, "hero_%d" % (r + 1)) and r < s.heroes.size():
				set_active(s.heroes[r].id)
				return
		if Keys.pressed(ev, "play") or ev.keycode == KEY_ENTER or ev.keycode == KEY_KP_ENTER:
			_commit()
		elif Keys.pressed(ev, "take_back") or (ev.keycode == KEY_Z and (ev.ctrl_pressed or ev.meta_pressed)):
			take_back_last()
		elif ev.keycode == KEY_ESCAPE:
			if glossary != null and is_instance_valid(glossary):
				_toggle_glossary()
			if paths_sheet != null and is_instance_valid(paths_sheet):
				_toggle_paths()
			if deck_sheet != null and is_instance_valid(deck_sheet):
				_toggle_deck()
			cancel_targeting()
		elif Keys.pressed(ev, "log"):
			_toggle_log()
		elif Keys.pressed(ev, "glossary"):
			_toggle_glossary()
		elif Keys.pressed(ev, "paths"):
			_toggle_paths()
		elif Keys.pressed(ev, "deck"):
			_toggle_deck()

## Backspace or Ctrl+Z: the last card this player queued comes back out of the Ordo (in co-op, never a partner's).
## Replaces the old "strike the last" button (Cole, 2026-12-03); right-click on a slot takes back any one card.
func take_back_last() -> void:
	if resolving:
		return
	for i in range(plan.size() - 1, -1, -1):
		if not coop_on() or owns_hero(int(plan[i].hero)):
			remove_slot(i)
			return

# ================================================================== resolution
func _commit() -> void:
	if resolving or s.is_empty() or s.outcome != "":
		return
	if coop_on() and not coop.resolve_ok:
		coop.toggle_ready()   # co-op: Ready; the round plays when every player is ready
		return
	cancel_targeting()
	if deck_sheet != null and is_instance_valid(deck_sheet):
		_toggle_deck()   # the round is seen, not read over
	if run_mode:
		Run.save_fight(encounter_idx, s.duplicate(true), plan.duplicate(true))
	resolving = true
	Tutor.event("ordo_played")
	Sfx.play("ordo.commit")
	commit_btn.disabled = true
	leave_btn.disabled = true
	_say("The Ordo unfolds...")
	Combat.commit_cards(s, plan)
	var ts_before := Engine.time_scale
	Engine.time_scale = ts_before * SettingsPanel.anim_speed()   # the attack-speed option plays the round faster
	var ordered := Combat.order_plan(s, plan)
	var slots := timeline_plan.get_children()
	for i in ordered.size():
		var pi: int = plan.find(ordered[i])
		if pi >= 0 and pi < slots.size():
			_mark_slot(slots[pi])
		s.events = []
		if ordered[i].get("source", "") == "hand":
			await _card_play_fx(ordered[i])
		_stances(ordered.slice(i + 1))
		Combat.resolve_player_action(s, ordered[i])
		await _play_events()
		if s.outcome != "":
			break
	if s.outcome == "":
		s.events = []
		Combat.resolve_echoes(s)
		await _play_events()
	var eslots := timeline_enemy.get_children()
	var ei := 0
	for id in s.enemy_queue.duplicate():
		if s.outcome != "":
			break
		if ei < eslots.size():
			_mark_slot(eslots[ei])
		ei += 1
		s.events = []
		Combat.resolve_enemy_action(s, id)
		await _play_events()
	if s.outcome == "":
		s.events = []
		Combat.end_round(s)
		await _play_events()
	Engine.time_scale = ts_before
	plan = []
	if s.outcome != "":
		if not Run.meta.is_empty() and not Run.guest and not bool(Run.meta.get("fought", false)):
			Run.meta.fought = true   # the first fight is over: from now on names show only as a fight opens
			Run.meta_save()
		_sync_views()
		await get_tree().create_timer(0.5).timeout
		if run_mode:
			resolving = false
			run_ui.after_fight(s)
		else:
			_show_result()
		if coop_on():
			coop.round_done()
			coop.fight_done()
			if _coop_ui != null and is_instance_valid(_coop_ui):
				_coop_ui.queue_free()   # the callouts and the Ready roll belong to the fight
		return
	Combat.start_round(s)
	_crypt_hands()
	Sfx.play("round.start")
	Sfx.play("card.draw", {"delay": 0.15})
	if run_mode:
		Run.save_fight(encounter_idx, s, [])
	if Combat.find(s, active_hero).is_empty() and s.heroes.size() > 0:
		active_hero = s.heroes[0].id
	resolving = false
	_layout_units()
	refresh_all()
	_tutor_combat()
	if coop_on():
		coop.round_done()

## The card being played rises over its hero with an ink splatter; an exhausting card then burns away, any other lifts
## off and turns away. Waits only for the rise, so the hero's own animation follows straight on.
func _card_play_fx(a: Dictionary) -> void:
	var v: UiUnit = unit_views.get(a.hero)
	if v == null or not Data.CARDS.has(a.card):
		return
	# the card's sound goes with the card rising over its hero, a beat before the hero moves (see _act_sound)
	Sfx.play("card." + String(a.card).trim_suffix("+"), {"pos": _unit_pos(v), "delay": 0.1})   # clear of ordo.commit on the first card
	_card_sounded = String(a.card)
	var k := 0.56
	var cv := UiCard.new()
	cv.setup(self, a.hero, -1, a.card)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bp := v.position + v.body_point()
	cv.position = Vector2(clamp(bp.x - UiCard.W * k / 2.0, 8.0, 1592.0 - UiCard.W * k), clamp(bp.y - UiCard.H * k - 120.0, 8.0, 600.0))
	cv.pivot_offset = Vector2(UiCard.W / 2.0, UiCard.H / 2.0)
	cv.scale = Vector2(k, k) * 0.6
	cv.z_index = 40   # over the status chips above the heads (z 11), so the played card can be read (Cole, 2026-12-09)
	fx_layer.add_child(cv)
	cv.turned(1.0)      # it turns to us as it rises, and turns away when it has been read
	cv._halo.self_modulate.a = 0.0
	_offer_fx(a, cv, k)
	var tw := cv.create_tween().set_parallel(true)
	tw.tween_property(cv, "scale", Vector2(k, k), 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_method(cv.turned, 0.97, 0.0, 0.24).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(cv._halo, "self_modulate:a", 1.0, 0.08).set_delay(0.20)
	tw.tween_property(cv, "position:y", cv.position.y - 24.0, 0.18).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	await get_tree().create_timer(0.16).timeout
	if not is_instance_valid(cv):
		return
	cv.play_burst(fx_layer)
	# a Kept card played in its place does not burn: it lifts off like any card that goes back to the deck
	var gone: bool = Combat.exhausts(s, a)
	var out := cv.create_tween()
	# the card-speed option: how long the card stays up to be read (kept apart from the attack speed)
	var hold := SettingsPanel.card_hold() * SettingsPanel.anim_speed()
	out.tween_interval(0.45 * hold)
	if gone:
		out.tween_callback(func(): cv.burn_away(0.8))
	else:
		out.tween_property(cv, "position:y", cv.position.y - 70.0, 0.3).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
		# it turns its edge to us and is gone, as it turned over when it was dealt. It does not fade: a card half seen through is a pane of grey glass, whatever lies under it (2026-12-31)
		out.parallel().tween_property(cv._halo, "self_modulate:a", 0.0, 0.10).set_delay(0.06)
		out.parallel().tween_method(cv.turned, 0.0, 0.95, 0.24).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN).set_delay(0.10)
		out.tween_method(cv.turned, 0.955, 0.985, 0.06)      # (its edge is seen for a moment: without that it blinked out)
		out.tween_callback(cv.queue_free)
	await get_tree().create_timer(0.14 * hold).timeout

## Offer (exhaust update): the cards given up for an Offer card burn as it rises. They come up behind it fanned out,
## already singed at the edges, and burn away before it is read, so the price is paid first, as the rules have it.
## An ordinary Exhaust card burns after it has been read; these never are.
func _offer_fx(a: Dictionary, over: UiCard, k: float) -> void:
	var given: Array = a.get("offer", [])
	if given.is_empty():
		return
	var n := given.size()
	for i in n:
		var g := UiCard.new()
		g.setup(self, a.hero, -1, String(given[i]))
		g.mouse_filter = Control.MOUSE_FILTER_IGNORE
		g.pivot_offset = Vector2(UiCard.W / 2.0, UiCard.H / 2.0)
		var side := (float(i) - (n - 1) / 2.0) * 1.6 if n > 1 else -1.0
		g.position = over.position + Vector2(side * UiCard.W * k * 0.95, 26.0)   # clear of the Offer card, so they can be read
		g.rotation_degrees = side * 12.0
		g.scale = Vector2(k, k) * 0.92
		g.z_index = over.z_index - 1
		fx_layer.add_child(g)
		g.show_by(0.0)
		g.singe()
		var t := g.create_tween()
		t.tween_method(g.show_by, 0.0, 1.0, 0.08)
		t.parallel().tween_property(g, "position:y", g.position.y - 18.0, 0.18).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		t.tween_interval(0.06 + 0.05 * i)
		t.tween_callback(func(): g.burn_away(0.55))

func _mark_slot(n: Node) -> void:
	if is_instance_valid(n) and n is Panel:
		UiFlair.burn_mark(n)

func _sync_views() -> void:
	for id in unit_views.keys():
		var u := Combat.find(s, id)
		if u.is_empty():
			continue
		unit_views[id].refresh(u, {}, s)
		unit_views[id].selected = false
		unit_views[id].target_mode = 0
	_layout_units()
	log_r.text = "\n".join(s.log.slice(max(0, s.log.size() - 160)))

var _hurt := {}   # unit id -> the damage the act now playing deals it
func _play_events() -> void:
	var evs: Array = s.events.duplicate()
	s.events = []
	for i in evs.size():
		var ev: Dictionary = evs[i]
		if ev.t == "act":   # what this act is about to do to whom, so that the blow is shown as heavy as it is
			_hurt = {}
			for k in range(i + 1, evs.size()):
				if evs[k].t == "act":
					break
				if evs[k].t == "dmg":
					_hurt[evs[k].unit] = int(_hurt.get(evs[k].unit, 0)) + int(evs[k].n)
		var v: UiUnit = unit_views.get(ev.get("unit", -1))
		_event_sound(ev, v)
		match ev.t:
			"act":
				if v != null:
					await _act_anim(ev, v)
			"dmg":
				if v != null:
					if ev.n > 0:
						_float(v, "-%d" % ev.n, UiStyle.RED_D, 30, 40)
						if v.just_struck():
							v._struck = 0.0   # one recoil a blow: the next number is another blow
						else:
							v.play_hit(ev.n >= 12 or ev.n * 3 >= max(1, int(v.max_hp)))
						Vfx.blood(fx_layer, v.position + v.body_point(), clamp(8 + ev.n, 10, 40))
						if ev.n >= 15:
							Vfx.shake(field, 7.0, 0.25)
					elif ev.blocked > 0:
						_float(v, "blocked %d" % ev.blocked, UiStyle.BLUE, 20, 40)
					else:
						_float(v, "0", UiStyle.BROWN, 20, 40)
				_sync_views()
				await get_tree().create_timer(0.22).timeout
			"block":
				if v != null:
					Vfx.shield(fx_layer, v.position + v.body_point())      # (not again where a guard has just been shown)
					_float(v, "+%d block" % ev.n, UiStyle.BLUE, 20, 60)
				_sync_views()
				await get_tree().create_timer(0.14).timeout
			"heal":
				if v != null:
					Vfx.heal(fx_layer, v.position + v.body_point())
					_float(v, "+%d" % ev.n, UiStyle.GREEN, 26, 50)
				_sync_views()
				await get_tree().create_timer(0.2).timeout
			"element":
				if v != null:
					Vfx.element(fx_layer, v.position + v.body_point(), ev.e)
					if ev.get("vol", false):
						# Volatile lands with its own look (playtest 2026-12-01): it spits sparks of its colour, and stays live until the round ends
						Elements.sparks(fx_layer, v.position + v.body_point(), 16, v.position.y + v.floor_point().y + 6.0, 0.7, Vector2(0, -1), Elements.glow_of(ev.e))
						_float(v, "+%d %s · Volatile" % [ev.n, Data.ELEMENT_STATUS[ev.e]], Data.ELEMENT_COLOR[ev.e], 20, 80)
					else:
						_float(v, "+%d %s" % [ev.n, Data.ELEMENT_STATUS[ev.e]], Data.ELEMENT_COLOR[ev.e], 20, 80)
				_sync_views()
				await get_tree().create_timer(0.14).timeout
			"reaction":
				if v != null:
					var sfx_id := String(ev.get("sfx", ""))
					if sfx_id.begins_with("conj."):
						# each Conjunction has its own look (Vfx.conjunction)
						Vfx.conjunction(fx_layer, v.position + v.body_point(), sfx_id.substr(5), v.position + v.sprite.position + Vector2(v.sprite_size.x * 0.5, v.sprite_size.y * v.FEET))
					else:
						Vfx.ring(fx_layer, v.position + v.body_point(), UiStyle.GOLD, 10, 110, 0.5, 6)
						Vfx.burst(fx_layer, v.position + v.body_point(), Color("f6d27a"), {"amount": 40, "vmax": 320.0, "gravity": Vector2(0, 120)})
					Vfx.shake(field, 9.0, 0.3)
					_float(v, ev.text + "!", UiStyle.GOLD_D, 34, 10, true)
					var tw := v.create_tween()
					tw.tween_property(v.sprite, "modulate", Color(1.4, 1.2, 0.8), 0.08)
					tw.tween_property(v.sprite, "modulate", Color(1, 1, 1), 0.3)
				await get_tree().create_timer(0.45).timeout
			"stress":
				if v != null and ev.n > 0:
					Vfx.stress(fx_layer, v.position + v.body_point(), int(ev.n))
				if v != null:
					_float(v, "+%d stress" % ev.n, Color("cdb0f2"), 20, 100)   # pale on a dark edge: violet on white was lost on snow and linen
				_sync_views()
				await get_tree().create_timer(0.1).timeout
			"dd":
				if v != null:
					_float(v, "DEATH'S DOOR", UiStyle.RED_D, 30, 0, true)
				_sync_views()
				await get_tree().create_timer(0.5).timeout
			"death":
				if v != null:
					Vfx.blood(fx_layer, v.position + v.body_point(), 50)
					Elements.pool(fx_layer, v, v.position + v.floor_point() + Vector2(-10.0 * v.facing, 3), 190.0, Elements.BLOOD, {"late": 0.45, "hold": 1.2})      # and it runs out under him as he lies
					unit_views.erase(ev.unit)
					v.mouse_filter = Control.MOUSE_FILTER_IGNORE   # the fallen are pointed at no more: their slip (its last words on Grit) goes with them
					if v.vial != null:
						v.vial.point(false)
					var fall := v.play_death()   # the knees go and the body sinks while it fades
					var tw := v.create_tween()
					tw.tween_interval(fall * 0.45)
					tw.tween_property(v, "modulate", Color(1, 1, 1, 0), 0.5 + fall * 0.35)
					tw.tween_callback(v.queue_free)
				await get_tree().create_timer(0.4).timeout
				_layout_units()
			"move":
				if v != null:      # feet that are dragged or hurried over stones
					for puff in 4:
						Elements.smoke(fx_layer, v.position + v.floor_point() + Vector2(randf_range(-30, 30), 3), 120.0, 0.9, Color(0.62, 0.58, 0.50, 0.42), {"delay": 0.05 * puff, "flat": 0.38, "thick": 0.8, "rise": Vector2(randf_range(-20, 20), -6), "from": 2.0})
				_layout_units()
				await get_tree().create_timer(0.25).timeout
			"summon":
				_layout_units()
				var sv: UiUnit = unit_views.get(ev.unit)
				if sv != null:
					_float(sv, ev.text, UiStyle.BROWN, 17, 120)
				_sync_views()
				await get_tree().create_timer(0.35).timeout
			"status", "fizzle":
				if v != null:
					_float(v, ev.text, UiStyle.BROWN if ev.t == "status" else UiStyle.DISABLED_INK, 17, 120)
				_sync_views()
				await get_tree().create_timer(0.12).timeout
	_sync_views()

# ------------------------------------------------------------------ sound
## The element of the action now resolving, so the damage it deals can sound like its course.
var _sfx_elem := ""
## The weapon class of the unit now acting, so its physical hits sound like what struck (Audio.weapon_of).
var _sfx_weapon := ""
## The card whose sound already played as it rose (_card_play_fx), so its action does not play it again.
var _card_sounded := ""

func _unit_pos(v: UiUnit) -> Vector2:
	return v.global_position + v.body_point() if v != null and is_instance_valid(v) else Vector2(800, 500)

## A combat event's sound. Model events carry an "sfx" id where the sound is specific (Conjunctions, Ward, statuses);
## the rest are read from the event's type and numbers here.
func _event_sound(ev: Dictionary, v: UiUnit) -> void:
	var at := {"pos": _unit_pos(v)}
	var u := Combat.find(s, ev.get("unit", -1))
	var foe: bool = u.get("side", "") == "enemy"
	var voice: String = "voice.%s." % (Sfx.voice_of(String(u.get("key", ""))) if foe else Sfx.hero_voice(String(u.get("key", ""))))
	match ev.t:
		"dmg":
			if ev.n > 0:
				if ev.get("magic", false) and _sfx_elem != "":
					Sfx.play("hit." + _sfx_elem, at)
				else:
					# heavy blows land lower and louder, light ones higher and softer
					var hit := {"pos": at.pos}
					if ev.n >= 15:
						hit.merge({"pitch": 0.9, "vol_db": 2.0})
					elif ev.n < 8:
						hit.merge({"pitch": 1.07, "vol_db": -2.5})
					Sfx.play(("hit." + _sfx_weapon) if _sfx_weapon != "" else "hit.physical", hit)
				Sfx.play(voice + "hurt", {"pos": at.pos, "delay": 0.06})
			elif ev.get("blocked", 0) > 0:
				Sfx.play("hit.blocked", at)
			else:
				Sfx.play("hit.zero", at)
		"block":
			Sfx.play("block.gain", at)
		"heal":
			Sfx.play("heal", at)
		"element":
			pass   # a course added plays nothing (Cole, 2026-12-04): the hit and hurt carry it. A Volatile course that
			# meets another course reacts at once (its Conjunction plays) and never reaches here; one that meets nothing
			# settles Stable like any other, so it plays nothing either. element.apply.* and element.volatile stay unplayed.
		"reaction":
			Sfx.play(String(ev.get("sfx", "conj")), at)
		"stress":
			Sfx.play("stress.gain" if ev.n > 0 else "stress.relief", at)
		"dd":
			Sfx.play("deaths_door", at)
		"death":
			Sfx.play("death.foe" if foe else "death.hero", at)
			Sfx.play(voice + "death", at)
		"move":
			Sfx.play("move", at)
		"summon":
			Sfx.play("summon", at)
		"fizzle":
			Sfx.play("fizzle", at)
		"status":
			Sfx.play(String(ev.get("sfx", "")), at)

## A motion with a sound of its own: the wind-up it plays instead of the generic one, and what its blow sounds like
## when it lands. The Billman's long bill and the Pursuivant's crossbow; his thrown and spoken cards keep the generic ones.
const CLIP_SOUNDS := {
	"billman": {"thrust": ["act.bill", "bill"], "hew": ["act.bill", "bill"], "hook": ["act.hook", "bill"]},
	"pursuivant": {"shoot": ["act.bolt", "bolt"], "heavy_shot": ["act.bolt", "bolt"], "span": ["act", ""]},   # winding a crossbow is no spell: status.spanned is its sound
}

## The acting unit's wind-up: the card's own sound (falling back to its calling's), the motion, a cast, a foe's voice.
func _act_sound(ev: Dictionary, v: UiUnit, kind: String, effect: String, elem: String, clip := "") -> void:
	_sfx_elem = elem
	var actor := Combat.find(s, ev.get("unit", -1))
	var rk := String(v.rig.get("key", "")) if v != null and is_instance_valid(v) else ""
	if rk == "":
		rk = String(actor.get("key", actor.get("cls", "")))
	_sfx_weapon = Sfx.weapon_of(rk)
	var own: Array = CLIP_SOUNDS.get(String(actor.get("key", "")).get_slice("__", 0), {}).get(clip, [])
	if not own.is_empty() and own[1] != "":
		_sfx_weapon = String(own[1])
	var at := {"pos": _unit_pos(v)}
	if ev.has("card") and String(ev.card) != _card_sounded:
		Sfx.play("card." + String(ev.card).trim_suffix("+"), at)   # Echoes and other cards that do not rise from the hand
	_card_sounded = ""
	var u := Combat.find(s, ev.get("unit", -1))
	if u.get("side", "") == "enemy":
		# a foe: its voice, plus one sound for what it does. An attack is the weapon's motion; anything else is the
		# intent's own tell (buff, curse), which says more than a generic cast. Never all three at once.
		Sfx.play("voice.%s.attack" % Sfx.voice_of(String(u.get("key", ""))), at)
		var ik := String(ev.get("intent", {}).get("kind", "attack"))
		if ik != "attack" and Sfx.has_sound("intent." + ik):
			Sfx.play("intent." + ik, at)
			return
	else:
		# a hero's voice: men grunt on a physical blow (not when casting); the Oracle and Hexweaver are casters, so their
		# voice is an incantation, heard on every attack they make (Cole, 2026-12-03)
		var hv := Sfx.hero_voice(String(u.get("key", "")))
		if (hv == "hero_female" and effect in ["hit", "spell"]) or (effect == "hit" and kind != "cast") or (not own.is_empty() and own[1] != ""):   # a hook that only pulls is still a man's effort
			Sfx.play("voice.%s.attack" % hv, at)
		elif effect == "spell" or (effect == "hit" and kind == "cast"):
			Sfx.play("voice.%s.cast" % hv, at)   # a man casting murmurs his own incantation
	if not own.is_empty():
		Sfx.play(String(own[0]), at)
	elif effect == "spell" or (effect != "hit" and elem != ""):
		Sfx.play(("cast." + elem) if elem != "" else "cast", at)
	elif effect == "shield":
		Sfx.play("act.block", at)
	else:
		Sfx.play("act." + kind, at)

## The acting unit's animation and the effect that travels to its target(s).
func _act_anim(ev: Dictionary, v: UiUnit) -> void:
	_powder = String(ev.get("card", "")).trim_suffix("+")
	_powder = _powder if POWDER.has(_powder) else ""
	_float(v, ev.text, UiStyle.INK, 20, -40)
	var targets: Array = []
	if ev.has("targets"):
		for id in ev.targets:
			if unit_views.has(id):
				targets.append(unit_views[id])
	elif unit_views.has(ev.get("target", -1)):
		targets.append(unit_views[ev.target])
	var kind := ""
	var elem := ""
	var effect := "hit"
	if ev.has("card"):
		var c: Dictionary = Data.CARDS[ev.card]
		var types := []
		for f in c.fx:
			types.append(f.t)
		elem = c.cat if Data.ELEMENTS.has(c.cat) else ""
		if c.cat == "attuned":
			var hu := Combat.find(s, ev.unit)
			elem = Data.ELEMENTS[hu.get("attuned", 3)]
		if c.target == "all_enemies":
			targets = []
			for e in s.enemies:
				if unit_views.has(e.id):
					targets.append(unit_views[e.id])
		elif c.target in ["self", "all_allies"]:
			targets = [v] if c.target == "self" else s.heroes.map(func(h): return unit_views.get(h.id)).filter(func(x): return x != null)
		if types.has("dmg") or types.has("coup") or types.has("dmg_per_element"):
			kind = v.default_attack()
			effect = "spell" if elem != "" and v.default_attack() in ["cast", "throw"] else "hit"
		elif types.has("block") or types.has("self_block") or types.has("guard") or types.has("armor"):
			kind = "block" if v.parts.has("shield") else "cast"
			effect = "shield"
		elif types.has("heal") or (types.has("stress") and c.target != "enemy"):
			kind = "cast"
			effect = "heal"
		else:
			kind = "cast"
			effect = "spell" if elem != "" or c.target in ["enemy", "all_enemies"] else "buff"
	else:
		var it: Dictionary = ev.get("intent", {})
		match it.get("kind", "attack"):
			"attack":
				kind = v.default_attack()
				effect = "hit"
			"heal":
				kind = "cast"
				effect = "heal"
			"defend":
				kind = "cast"
				effect = "shield"
			"buff", "charge", "summon":      # for itself: the dark puff of dread went up over its own face (eight rulers, 2026-12-31)
				kind = "cast"
				effect = "buff"
			_:
				kind = "cast"
				effect = "dread"
		for f in it.get("fx", []):
			if f.t == "apply":
				elem = f.e
	v.aimed = targets.duplicate()
	# a unit with a motion set plays the card's own motion and its effect travels the way the motion throws it
	var res: Dictionary = {}
	if ev.has("card"):
		res = v.play_card(ev.card, targets[0] if targets.size() == 1 else null)
	elif v.mp != null:
		var it: Dictionary = ev.get("intent", {})
		# a ruler's own motion for this move, if its set names one; else the move's kind
		var own: String = String(v.mp.set_d.get("intents", {}).get(String(it.get("name", "")), ""))
		res = v.play_clip(own if own != "" else _intent_slot(it))
	if v.side != "hero" and v.mp != null and v.mp.life != null:
		v.mp.life.stance = ""   # it has done what it stood ready for
	if not res.is_empty() and v.mp.goes():
		_run_at(v, targets)
		var lead := float(v.mp.act.get("lead", 0.0))
		if lead > 0.0:      # it set off early, for the steps it needs (MotionPlayer._pace_out): everything that is timed to the blow waits as long
			for k in ["impact", "release", "dur", "late"]:
				res[k] = float(res.get(k, 0.0)) + lead
			res.hits = (res.get("hits", []) as Array).map(func(h): return float(h) + lead)
	if not res.is_empty() and String(res.fx) != "":
		if float(res.get("late", 0.0)) > 0.0:   # a heavy weapon: it is heard when it comes down
			get_tree().create_timer(float(res.late)).timeout.connect(_act_sound.bind(ev, v, kind, effect, elem, String(res.clip)))
		else:
			_act_sound(ev, v, kind, effect, elem, String(res.clip))
		await _motion_fx(res, v, targets, effect, elem)
		return
	var strike := v.play_action(kind)
	_act_sound(ev, v, kind, effect, elem)
	if not res.is_empty():
		strike = float(res.impact) / 0.8
	await get_tree().create_timer(strike * 0.8).timeout
	var from := v.position + v.hand_point()
	for tv in targets:
		var to: Vector2 = tv.position + tv.body_point()
		match effect:
			"hit":
				Vfx.slash(fx_layer, to, UiStyle.CREAM if elem == "" else Vfx.EL[elem], v.facing, kind in ["cleave", "slam", "swing"])
				if elem != "":
					Vfx.element(fx_layer, to, elem)
			"spell":
				if tv == targets[0]:
					if elem == "lightning":
						Vfx.bolt(fx_layer, from, to, Vfx.EL.lightning)
					else:
						Sfx.play("projectile", {"pos": from})
						if elem in Data.ELEMENTS:
							await SpellFx.fly(fx_layer, from, to, elem)
						else:
							await Vfx.projectile(fx_layer, from, to, Color("c8b8e8"))
				Vfx.element(fx_layer, to, elem if elem != "" else "void")
			"shield":
				Vfx.shield(fx_layer, to)
			"heal":
				Vfx.heal(fx_layer, to)
			"buff":
				Vfx.buff(fx_layer, to, UiStyle.GOLD)
			"dread":
				Vfx.stress(fx_layer, to)
				if elem != "":
					Vfx.element(fx_layer, to, elem)
	await get_tree().create_timer(0.22).timeout

## The slot a foe's intent plays from its motion set.
func _intent_slot(it: Dictionary) -> String:
	var tg := String(it.get("target", "front"))
	match String(it.get("kind", "attack")):
		"attack":
			if tg == "all_heroes":
				return "sweep"
			var n := 0
			for f in it.get("fx", []):
				if String(f.get("t", "")) == "dmg":
					n = max(n, int(f.get("n", 0)))
			return "heavy" if n >= 12 else "strike"
		"heal":
			return "aid"
		"defend":
			return "guard" if tg == "self" else "protect"
		"buff", "charge":
			return "self" if tg == "self" else "aid"
		"summon":
			return "focus"
	return "sweep" if tg == "all_heroes" else "hex"

## Heroes stand behind the foes in the drawing order, so the head of a weapon used to vanish behind the one it struck. From the top of the swing (`t0`)
## until the arm is back (`t1`) the hero who strikes is drawn last; then the line is as it was. Several may overlap: each goes back to its own place.
var _strikers := []
var _line_order := []
func _strike_in_front(v: UiUnit, t0: float, t1: float) -> void:
	await get_tree().create_timer(t0).timeout
	if not is_instance_valid(v) or v.get_parent() != field or _strikers.has(v):
		return
	if _strikers.is_empty():
		_line_order = field.get_children()
	_strikers.append(v)
	field.move_child(v, -1)
	await get_tree().create_timer(maxf(0.0, t1 - t0)).timeout
	_strikers = _strikers.filter(func(x): return is_instance_valid(x) and x != v)
	var at := 0
	for c in _line_order:
		if is_instance_valid(c) and c.get_parent() == field and not _strikers.has(c):
			field.move_child(c, at)
			at += 1

## A clip that closes on the foe is told which it goes to ("to": "far" runs at the last of the line, else the nearest).
func _run_at(v: UiUnit, targets: Array) -> void:
	var c: Dictionary = v.mp.act.clip
	var best := -1.0
	var who: UiUnit = null
	for tv in targets:
		if (tv as UiUnit).side == v.side:
			continue
		var d := absf((tv.position.x + tv.floor_point().x) - (v.position.x + v.floor_point().x))
		if best < 0.0 or (d > best if String(c.get("to", "")) == "far" else d < best):
			best = d
			who = tv
	if who != null:
		v.strike_at(who)

## The stance each hero comes into for the first card they have in the Ordo, so the line shows what it is about to do (MotionLife).
func _stances(list: Array) -> void:
	var first := {}
	for a in list:
		if not first.has(a.get("hero", -1)) and Data.CARDS.has(a.get("card", "")):
			first[a.hero] = CardMotion.slot_for(Data.CARDS[a.card])
	# a foe shows what it means to do as well (its stance goes when its turn has come)
	for id in unit_views:
		var v: UiUnit = unit_views[id]
		if v.mp == null or v.mp.life == null:
			continue
		if v.side != "hero":
			var it: Dictionary = Combat.intent_of(Combat.find(s, id)) if s.enemy_queue.has(id) and not Combat.find(s, id).is_empty() else {}
			v.mp.life.stance = "" if it.is_empty() else String({"attack": "attack", "defend": "guard", "guard": "guard"}.get(String(it.get("kind", "")), "cast"))
			if not it.is_empty():
				var own := String(v.mp.set_d.get("intents", {}).get(String(it.get("name", "")), ""))
				v.mp.life.coming = v.clip_named(own if own != "" else _intent_slot(it))
			continue
		var slot := String(first.get(id, ""))
		v.mp.life.stance = "" if slot == "" else ("attack" if slot in ["strike", "heavy", "sweep"] else ("guard" if slot in ["guard", "protect"] else "cast"))

## What a blow lands as: a weight, a point or an edge, by the clip and by the weapon's class.
func _blow_kind(fx: String, v: UiUnit) -> String:
	if fx in ["pierce", "crush"]:
		return fx
	if v.mp != null and v.mp.bites_for() > 0.0:
		return "cut"      # an edge, whatever else the figure is made of
	var w := Sfx.weapon_of(String(v.bone.key) if v.bone != null else "")
	return "crush" if w == "blunt" else ("pierce" if w == "pierce" else "cut")

## Both figures hang where they are as it lands, longer for a heavier blow, and whoever is wounded recoils in that very moment. The view leans in for
## the heaviest only.
func _hang(v: UiUnit, targets: Array, heavy: bool) -> void:
	var worst := 0
	for tv in targets:
		if (tv as UiUnit).side == v.side:
			continue
		var n := int(_hurt.get(tv.unit_id, 0))
		worst = maxi(worst, n)
		if n > 0 and v.mp.bites_for() > 0.0:
			tv.pinned(v.mp.bites_for())
		elif n > 0:
			tv.struck(heavy or n >= 12 or n * 3 >= maxi(1, int(tv.max_hp)), v.mp.mass)
		elif tv.mp != null:
			tv.mp.play_hit(false, v.mp.mass * 0.6)      # it took it on its guard: that jolts it too
	heavy = heavy or worst >= 12
	var sec := 0.1 if heavy else 0.055
	v.freeze(sec)
	for tv in targets:
		(tv as UiUnit).freeze(sec * 0.6)
	if heavy and worst > 0 and not targets.is_empty():
		BlowFx.punch(field, targets[0].position + targets[0].body_point(), 0.03)
		Vfx.shake(field, 5.0, 0.2)

## What is thrown or willed at someone lands: they reel in that moment; whoever sent it goes on with what he is doing.
func _recoil(v: UiUnit, targets: Array, heavy: bool) -> void:
	for tv in targets:
		var n := int(_hurt.get(tv.unit_id, 0))
		if (tv as UiUnit).side != v.side and n > 0:
			tv.struck(heavy or n >= 12 or n * 3 >= maxi(1, int(tv.max_hp)))

## Waits until the figure itself has come to the point u (0 to 1) of what it is doing. By the figure and not by a clock (2026-12-31): a blow that hangs for a moment as it lands, a
## heavy one who moves at his own pace or a step taken early put the two some frames apart, and the wound was there before the pin. secs: how long it ought to take.
func _till(v: UiUnit, u: float, secs: float) -> void:
	if v.mp == null or v.mp.act.is_empty():
		await get_tree().create_timer(secs).timeout
		return
	var act: Dictionary = v.mp.act
	var left := secs * 1.6 + 0.6
	while left > 0.0:
		var dt := get_process_delta_time()
		if not is_instance_valid(v) or v.mp == null or not is_same(v.mp.act, act) or float(act.t) + (dt * v.mp.rate() if v.mp.stop <= 0.0 else 0.0) >= u * float(act.clip.dur):
			return
		left -= dt
		await get_tree().process_frame

## Powder: one blast between those it reaches, not a pop of glass on each of them.
const POWDER := {"fl_blast": 0.8, "al_powder_pot": 0.9, "al_powder_charge": 1.15, "w_pits_blasting_charge": 1.3}
var _powder := ""
func _powder_goes(targets: Array) -> void:
	var mid := Vector2.ZERO
	var foot := Vector2.ZERO
	for tv in targets:
		mid += tv.position + tv.body_point()
		foot += tv.position + tv.floor_point()
	mid /= targets.size()
	foot /= targets.size()
	var big: float = POWDER[_powder]
	Elements.blast(fx_layer, mid + Vector2(0, 24), foot, big)
	Vfx.shake(field, 9.0 * big, 0.32)
	Sfx.play("act.blast" if Sfx.has_sound("act.blast") else "hit.fire", {"pos": mid})

## Where the weapon is when it lands, if that is on the body; else the middle of the body.
func _wound_at(v: UiUnit, tv: UiUnit) -> Vector2:
	var mid: Vector2 = tv.position + tv.body_point()
	var met := v.strike_now()
	if v._foe == tv and met != Vector2.INF:
		var half := clampf(tv.sprite_size.x * 0.34, 46.0, 130.0)
		if absf(met.x - mid.x) > half + 24.0:      # the head of it is still on its way through somebody nearer: it shows on whom it is for
			return Vector2(mid.x + signf(met.x - mid.x) * half, clampf(met.y, mid.y - 80.0, mid.y + 50.0))
		return met
	if v.trail == null or v.trail.last == Vector2.INF:
		return mid
	var tip: Vector2 = v.position + v.trail.last
	if absf(tip.x - mid.x) > 90.0:   # it swept past this one on its way to another
		return mid
	return Vector2(clampf(tip.x, mid.x - 14.0, mid.x + 14.0), clampf(tip.y, mid.y - 70.0, mid.y + 4.0))   # on the body, whatever the weapon did after

## Effects for a keyframed motion: timed to the clip's impact (or the moment a thrown thing leaves the hand), and
## shaped by how the clip delivers it (data/motions/*.json "fx").
func _motion_fx(res: Dictionary, v: UiUnit, targets: Array, effect: String, elem: String) -> void:
	var fx: String = res.fx
	# a motion shared between kinds of card: what lands follows whom it lands on (a taunt on the Bulwark himself
	# marks no one; a whisper aimed at a foe lands as a curse)
	var on_own_side := true
	for tv in targets:
		if (tv as UiUnit).side != v.side:
			on_own_side = false
	var hostile := fx in ["melee", "crush", "pierce", "hex", "hex_all", "flask", "flask_high", "bolt", "bolt_big", "sand", "sand_big", "sand_wave", "light", "light_big", "light_wave", "wave", "quake"]
	if hostile and on_own_side and not targets.is_empty() and fx != "flask_ally":
		fx = "buff"
	elif not hostile and not on_own_side and fx in ["buff", "ward", "heal"]:
		fx = "hex"
	var col: Color = Vfx.EL.get(elem, Color("c8b8e8")) if elem != "" else UiStyle.CREAM
	var thrown := fx.begins_with("flask") or fx.begins_with("bolt") or fx.begins_with("sand") or fx.begins_with("light") or fx == "wave"
	var land_u := 0.5
	var free_u := 0.5
	if v.mp != null and not v.mp.act.is_empty():
		land_u = float(v.mp.act.clip.get("impact", 0.5))
		free_u = float(v.mp.act.clip.get("release", land_u))
	var fx_done := false
	if v.side == "hero" and fx in ["melee", "crush", "pierce"]:
		_strike_in_front(v, float(res.impact) * (0.5 if v.mp != null and v.mp.reach_px > 0.0 else 0.75), float(res.dur) * 0.94)
	var own: Dictionary = BlowFx.style_of(v)
	if v.mp == null or not (v.mp.act.get("clip", {}) as Dictionary).has("cues"):      # (a move with effects of its own: the common puff lay on its face or its breast, a violet smudge, 2026-12-31)
		BlowFx.cast(fx_layer, v, own, float(res.impact))
	# a foe's course is gathered and thrown like a hero's (2026-12-30: the Siren's spray was a few pale dots)
	var spell: bool = (v.side != "hero" or String(own.get("guard", "")) == "circle") and elem != "" and fx in ["bolt", "bolt_big", "wave"]
	var holds := v.course != null
	var with := elem if elem in Data.ELEMENTS else (v.held_course() if holds else "")
	if holds:
		v.begin_cast(with)      # it is in his hand already: that is what he throws
	elif spell:
		SpellFx.gather(fx_layer, func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else Vector2.ZERO, elem, float(res.release), fx == "bolt_big")
	if holds and not thrown:
		# a mark on a foe, a ward on a friend: it goes to them from his hand too
		var there := targets.filter(func(tv): return tv != v)
		if not there.is_empty():
			await _till(v, free_u if fx.begins_with("hex") else land_u, float(res.release) if fx.begins_with("hex") else float(res.impact))      # his arm is out
			for i in range(1, there.size()):
				_send(v, there[i], with)
			await _send(v, there[0], with)
		else:
			await _till(v, land_u, float(res.impact))
	elif BlowFx.sends(own, fx, v, targets, on_own_side) >= 0.0 and (res.get("hits", []) as Array).size() < 2:
		# what the other heroes will on someone crosses the room too (2027-01-01)
		var early := BlowFx.sends(own, fx, v, targets, on_own_side)
		await _till(v, maxf(0.0, land_u - early / maxf(0.1, float(res.dur))), maxf(0.0, float(res.impact) - early))
		if elem != "":
			own = own.duplicate()
			own.elem = elem
		await BlowFx.send(fx_layer, v, targets, own, on_own_side)
	elif thrown:
		await _till(v, free_u, float(res.release))
		var from := v.position + v.hand_point()
		if holds:
			v.course.spent = 0.55
		var first: UiUnit = targets[0] if not targets.is_empty() else null
		if first != null:
			var to: Vector2 = first.position + first.body_point()
			Sfx.play("projectile", {"pos": from})
			if spell:
				for i in range(1, targets.size()):   # a wave goes to every one of them at once
					SpellFx.fly(fx_layer, from, targets[i].position + targets[i].body_point(), elem, false)
				await SpellFx.fly(fx_layer, from, to, elem, fx == "bolt_big", 1.0, func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else from)
				fx_done = true
			match "" if fx_done else fx:
				"flask", "flask_high", "flask_ally":
					await Vfx.thrown(fx_layer, from, to, v.held_texture("flask"), 0.42 if fx == "flask" else 0.55, 90.0 if fx == "flask" else 190.0, v.held_density("flask"))
				"bolt", "bolt_big":
					if elem == "lightning":
						Vfx.bolt(fx_layer, from, to, col)
						await get_tree().create_timer(0.08).timeout
					else:
						if elem in Data.ELEMENTS:
							await SpellFx.fly(fx_layer, from, to, elem, fx == "bolt_big")
						else:
							if v.mp != null and v.mp.set_d.get("carries_bow", false):
								await Quarrel.shoot(fx_layer, from, to, clampf(from.distance_to(to) / 3200.0, 0.14, 0.26), fx == "bolt_big")
							else:
								await Vfx.projectile(fx_layer, from, to, col, 0.22 if fx == "bolt" else 0.3)
				"sand", "sand_big", "sand_wave":
					for tv in targets.slice(1):      # every one of them has his own
						Vfx.sand(fx_layer, from, tv.position + tv.body_point(), 0.36, true)
					await Vfx.sand(fx_layer, from, to, 0.36, fx != "sand")
				"light", "light_big", "light_wave":
					for tv in targets.slice(1):
						Vfx.light(fx_layer, from, tv.position + tv.body_point(), 0.34, true)
					if fx == "light_big":      # both hands: the second a breath later and higher
						Vfx.light(fx_layer, from + Vector2(-16.0 * v.facing, -10), to + Vector2(0, -22), 0.36, true)
					await Vfx.light(fx_layer, from, to, 0.30, fx != "light")
					for tv in targets:
						if is_instance_valid(tv) and (tv as UiUnit).side != v.side and int(_hurt.get(tv.unit_id, 0)) > 0:
							Vfx.seared(tv)
				"":
					pass
				_:
					await Vfx.projectile(fx_layer, from, to, col)
	else:
		# melee: the blow lands on the clip's impact; a flurry lands on each of its hits
		var hits: Array = res.get("hits", [])
		if hits.size() > 1:
			for i in hits.size():
				await _till(v, float((res.at as Array)[i]), float(hits[i]))
				var last: bool = i == hits.size() - 1
				for tv in targets:
					if fx.begins_with("hex") and BlowFx.prick(fx_layer, v, tv, own, i == 0):
						if not last:
							(tv as UiUnit).play_hit(false)
						continue
					BlowFx.land(fx_layer, _blow_kind(fx, v), _wound_at(v, tv), v.blow_way(_blow_kind(fx, v) == "pierce"), tv.position + tv.floor_point(), own, Vfx.EL[elem] if elem != "" else Color(0, 0, 0, 0), last, int(_hurt.get(tv.unit_id, 0)), tv)
					if not last:
						(tv as UiUnit).play_hit(false)
			_hang(v, targets, true)
			_motion_impact(fx, v, targets, effect, elem, col, true)
			await get_tree().create_timer(0.22).timeout
			return
		if v.mp != null and not v.mp.act.is_empty() and v.mp.act.clip.get("through", false) and v.mp.reach_px > 0.0:
			await _cut_through(v, targets, fx, own, elem)
			_motion_impact(fx, v, targets, effect, elem, col, true)
			await get_tree().create_timer(0.12).timeout
			return
		await _till(v, land_u, float(res.impact))
	if fx == "quake":
		Vfx.shake(field, 8.0, 0.3)
	if fx in ["melee", "pierce", "crush", "quake"]:
		_hang(v, targets, fx in ["crush", "quake"] or bool(v.mp.act.get("clip", {}).get("big", false)))
	elif spell:
		_hang(v, targets, fx == "bolt_big")
	elif hostile and not on_own_side:      # a bolt, a flask, a pin in a doll: whoever has it feels it as it lands, not when the number comes up
		_recoil(v, targets, fx.ends_with("_big"))
	if fx.begins_with("flask") and _powder != "" and not targets.is_empty():
		_powder_goes(targets)
	_motion_impact(fx, v, targets, effect, elem, col, false)
	await get_tree().create_timer(0.1 if hostile and not on_own_side else 0.22).timeout   # the number comes up with the blow, not after it

## What he holds, to someone: thrown small at a foe, given to a friend.
func _send(v: UiUnit, tv: UiUnit, e: String) -> void:
	var from := SpellFx.held_at(v)
	if v.course != null:
		v.course.spent = 0.55
	var to: Vector2 = tv.position + tv.body_point()
	if tv.side == v.side:
		# it comes to his side, never into his back
		var side_ := signf(v.position.x + v.body_point().x - to.x)
		var feet: Vector2 = tv.position + tv.floor_point()
		var wide := clampf(tv.sprite_size.x * 0.30, 62.0, 96.0)
		var tall := clampf(tv.sprite_size.y * 0.62, 130.0, 230.0)
		await SpellFx.gift(fx_layer, from, Elements.ring_at(feet, wide, tall, side_), e, v.crown_point())
	else:
		await SpellFx.fly(fx_layer, from, to, e, false, 0.62)
		tv.touched(e, to, 0.7)

## He goes through the whole line: each of them is cut as the blade comes to them.
func _cut_through(v: UiUnit, targets: Array, fx: String, own: Dictionary, elem: String) -> void:
	var line := targets.filter(func(tv): return tv.side != v.side)
	line.sort_custom(func(a, b): return absf(a.position.x - v.position.x) < absf(b.position.x - v.position.x))
	for tv in line:
		var mid: float = tv.position.x + tv.body_point().x
		while is_instance_valid(v) and is_instance_valid(tv) and v.mp != null and not v.mp.act.is_empty() and float(v.mp.act.t) / float(v.mp.act.clip.dur) < float(v.mp.act.clip.dash[1]) \
				and (v.strike_now().x - mid) * v.facing < 0.0:
			await get_tree().process_frame
		if not is_instance_valid(v) or not is_instance_valid(tv):
			return
		var at := Vector2(mid, clampf(v.strike_now().y if v.strike_now() != Vector2.INF else tv.position.y + tv.body_point().y, tv.position.y + tv.body_point().y - 60.0, tv.position.y + tv.body_point().y + 40.0))
		BlowFx.land(fx_layer, _blow_kind(fx, v), at, Vector2(v.facing, -0.12), tv.position + tv.floor_point(), own, Vfx.EL[elem] if elem != "" else Color(0, 0, 0, 0), false, int(_hurt.get(tv.unit_id, 0)), tv)
		var n := int(_hurt.get(tv.unit_id, 0))
		if n > 0:
			tv.struck(n >= 12, v.mp.mass)
		elif tv.mp != null:
			tv.mp.play_hit(false, v.mp.mass * 0.6)
		v.freeze(0.03)

## What stands on them when a foe's blow comes in: the element of the blow, or what the clip says it "lands" as, where that is another thing to look at than to reckon with:
## "black" (the heretics' fire), "steam" (hot water, breath), "none" (its own cues show it). The Saint's black fire went off as orange balls (2027-01-01).
func _lands(v: UiUnit, tv: UiUnit, at_: Vector2, elem: String, big: bool) -> void:
	var as_ := ""
	if v.side != "hero" and v.mp != null and not v.mp.act.is_empty():
		as_ = String(v.mp.act.clip.get("lands", ""))
	if as_ == "" or elem != "fire":
		Vfx.element(fx_layer, at_, elem, big)
		return
	var was: Dictionary = tv.get_meta("had", {})      # the count that comes up later does not show it a second time
	was[elem] = RoomLight.clock
	tv.set_meta("had", was)
	var way := float(-tv.facing)
	match as_:
		"black":
			tv.touched("void", at_, 0.6)
			Elements.fireburst(fx_layer, at_ + Vector2(way * randf_range(0.0, 10.0), randf_range(-8.0, 14.0)), randf_range(104.0, 150.0), 1.0, {"way": way, "hue": 1.0})
			var on: Array = Elements.skin(tv, way, 5, at_)
			for i in range(1, 5):
				MotionCues._flame(fx_layer if i % 2 == 0 else Elements.behind(tv), (on[i] as Vector2) + Vector2(way * randf_range(0.0, 9.0), 4.0), randf_range(34.0, 70.0), randf_range(0.6, 1.2), Vector2(way * 0.16, 0.0), true, 0.25)
		"steam":
			tv.touched("water", at_, 0.5)
			for i in 4:
				Elements.smoke(fx_layer if i % 2 == 0 else Elements.behind(tv), at_ + Vector2(randf_range(-22.0, 22.0), 10.0 + 16.0 * i), randf_range(100.0, 150.0), 1.4, Color(0.82, 0.84, 0.85, 0.5), {"delay": 0.05 * i, "rise": Vector2(way * randf_range(10.0, 40.0), -randf_range(40.0, 80.0)), "from": 2.0, "thick": 0.6})

func _motion_impact(fx: String, v: UiUnit, targets: Array, effect: String, elem: String, col: Color, quiet: bool) -> void:
	var own: Dictionary = BlowFx.style_of(v)
	var own_col: Color = Vfx.EL[elem] if elem != "" else (Data.ELEMENT_COLOR[Data.ELEMENTS[int(Combat.find(s, v.unit_id).get("attuned", 0))]] if String(own.guard) == "circle" and v.side == "hero" else UiStyle.GOLD)
	if elem != "":
		own = own.duplicate()
		own.elem = elem
	if v.side == "hero" and String(own.get("act", "")).begins_with("taunt"):      # he beats on the door, whatever else the card does
		BlowFx.beat(fx_layer, v, unit_views.values().filter(func(o: UiUnit) -> bool: return is_instance_valid(o) and o.side != v.side))
	# a foe's own curse that brings what it does with it (cues) is not given the stock one as well: it came up over all four at once while the ring was still on its way (2026-12-31)
	var brings: bool = v.side != "hero" and v.mp != null and not v.mp.act.is_empty() and (v.mp.act.clip.get("cues", []) as Array).any(func(q: Dictionary) -> bool: return String(q.get("on", "")) == "foe" or String(q.get("do", "")) == "send")
	for tv in targets:
		var to: Vector2 = tv.position + tv.body_point()
		# each calling's own guard, power and mark, where it has one (BlowFx.STYLE)
		if (effect == "shield" or fx == "ward") and tv.side == v.side and BlowFx.guard(fx_layer, v, tv, own, own_col):
			continue
		if effect != "heal" and (effect == "buff" or fx == "buff") and tv.side == v.side and BlowFx.boon(fx_layer, v, tv, own, own_col):
			continue
		if fx in ["hex", "hex_all"] and tv.side != v.side and BlowFx.bane(fx_layer, tv, own, own_col, v.facing, v):
			if elem != "" and effect in ["hit", "spell", "dread"]:
				Vfx.element(fx_layer, to, elem, false)
			continue
		if brings and fx in ["hex", "hex_all"] and tv.side != v.side:
			if v.mp.act.clip.has("lands"):      # what it does has been seen: the mark it leaves (a burn, rime) is not shown as a second burst when it is counted
				var was: Dictionary = tv.get_meta("had", {})
				for q in ["fire", "frost", "water", "lightning", "void", "toxin"]:
					was[q] = RoomLight.clock + float(v.mp.act.clip.get("lands_for", 0.5))
				tv.set_meta("had", was)
			continue
		if fx in ["melee", "pierce", "crush", "quake"] and tv.side != v.side and effect != "buff":
			if not quiet:
				BlowFx.land(fx_layer, _blow_kind(fx, v), _wound_at(v, tv), v.blow_way(_blow_kind(fx, v) == "pierce"), tv.position + tv.floor_point(), own, Vfx.EL[elem] if elem != "" else Color(0, 0, 0, 0), fx in ["crush", "quake"] or int(_hurt.get(tv.unit_id, 0)) >= 12, int(_hurt.get(tv.unit_id, 0)), tv)
			if elem != "" and effect in ["hit", "spell", "dread"]:
				_lands(v, tv, _wound_at(v, tv), elem, fx.ends_with("_big"))      # where it struck
			continue
		match effect:
			"shield":
				Vfx.shield(fx_layer, to)
				continue
			"heal":
				Vfx.heal(fx_layer, to)
				continue
			"buff":
				Vfx.buff(fx_layer, to, UiStyle.GOLD)
				continue
			"dread":
				Vfx.stress(fx_layer, to)
		match fx:
			"pierce":
				if not quiet:
					Vfx.pierce(fx_layer, to, col, v.facing)
			"melee":
				Vfx.slash(fx_layer, to, col, v.facing, true)
			"crush":
				Vfx.crush(fx_layer, to + Vector2(-0.1 * v.facing, -0.24) * tv.sprite_size, col, v.facing)   # an overhand weight lands on the head and shoulders
			"quake":
				# a ruler's blow that lands on the whole line at once (a breach, a broadside, the axe in the floor)
				Vfx.slash(fx_layer, to, col, v.facing, true)
				Vfx.ring(fx_layer, to, col.lightened(0.2), 12, 84, 0.45, 5)
			"flask", "flask_high", "flask_ally":
				Vfx.shatter(fx_layer, to, elem, fx == "flask_ally" or tv.side == v.side)
			"hex", "hex_all":
				Vfx.hex_mark(fx_layer, to, col if elem != "" else Color("9a7ab8"))
			"sand", "sand_big", "sand_wave":
				pass      # the grains scatter where they land
			"light", "light_big", "light_wave":
				pass      # the threads bloom where they go in
			"ward":
				Vfx.shield(fx_layer, to)
			"buff":
				Vfx.buff(fx_layer, to, UiStyle.GOLD)
			"heal":
				Vfx.heal(fx_layer, to)
		if elem != "" and effect in ["hit", "spell", "dread"] and tv.side != v.side:      # (never on a friend: a ward of the void's own opened a hole in whoever it was for)
			Vfx.element(fx_layer, to, elem, fx.ends_with("_big"))

func _float(v: UiUnit, text: String, col: Color, size: int, dy: float, big := false) -> void:
	# numbers are stamped over an ink blot; words (statuses, elements, what a unit does) ride on a strip of parchment
	var at := v.position + Vector2(v.size.x / 2 + v.fig_dx, v.feet_y() * 0.35 + dy * 0.6 + 20)
	# what is said over one figure in the same moment stands line under line, never one word on another
	var now := Time.get_ticks_msec()
	var said: Array = v.get_meta("said", [0, 0])
	said = [now, int(said[1]) + 1 if now - int(said[0]) < int(520.0 / maxf(Engine.time_scale, 0.2)) else 0]
	v.set_meta("said", said)
	at.y += 34.0 * (int(said[1]) % 4)
	var numeric := text.length() > 0 and (text.is_valid_int() or ((text[0] == "-" or text[0] == "+") and text.substr(1).split(" ")[0].is_valid_int()))
	if numeric or big:
		var st := UiFlair.stamp(fx_layer, at, text, col, size + (6 if big else 4), 60.0 if big else 40.0, numeric and text[0] == "-")
		if col.get_luminance() > 0.4:
			st.add_theme_color_override("font_outline_color", UiStyle.INK)
		return
	if text.strip_edges() != "":
		UiFlair.ribbon_note(fx_layer, at, text, col, max(15, size - 2), 50.0)
		return
	var l := UiStyle.label(text, size, UiStyle.font_sc, col)
	l.add_theme_color_override("font_outline_color", UiStyle.HI)
	l.add_theme_constant_override("outline_size", 6)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.size = Vector2(320, 40)
	l.position = v.position + Vector2(v.size.x / 2 + v.fig_dx - 160, v.feet_y() * 0.35 + dy * 0.6)
	fx_layer.add_child(l)
	var tw := l.create_tween()
	tw.set_parallel(true)
	tw.tween_property(l, "position:y", l.position.y - (60 if big else 40), 0.9 if big else 0.7)
	tw.tween_property(l, "modulate:a", 0.0, 0.9 if big else 0.7).set_delay(0.35)
	tw.chain().tween_callback(l.queue_free)

func _shake(v: UiUnit) -> void:
	if UiStyle.reduced_motion():
		return
	var p := v.sprite.position
	var tw := v.create_tween()
	for i in 4:
		tw.tween_property(v.sprite, "position:x", p.x + (6 if i % 2 == 0 else -6), 0.03)
	tw.tween_property(v.sprite, "position:x", p.x, 0.03)

# ================================================================== results
func _show_result() -> void:
	resolving = false
	_clear_overlay()
	if crypt and s.outcome == "victory" and crypt_pos < Data.CRYPT.fights.size() - 1:
		# straight down to the cards on the floor, as after any other fight (Cole, 2026-12-27): no sheet to press first
		Sfx.play("victory")
		_spoils_steps(_crypt_next)
		Tutor.offer.call_deferred("rewards")
		return
	overlay = Control.new()
	overlay.size = Vector2(1600, 1000)
	overlay.z_index = 40   # above the fight's HP plates
	add_child(overlay)
	var dim := ColorRect.new()
	dim.color = UiStyle.VEIL
	dim.size = overlay.size
	Stage.bleed(dim)
	overlay.add_child(dim)
	var win: bool = s.outcome == "victory"
	overlay.add_child(_sheet_at(Rect2(400, 222, 800, 480 if win else 370)))   # a defeat has only its rounds to tell
	UiFlair.appear(overlay, 0.3)
	Sfx.play("victory" if win else "defeat")
	var t := UiStyle.label("Victory" if win else "The company is lost", 72, UiStyle.font_bl, UiStyle.RED_D)
	t.position = Vector2(0, 260)
	t.size = Vector2(1600, 100)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(t)
	var sub := "in %d round%s" % [s.round, "" if int(s.round) == 1 else "s"]
	if win:
		var lines := []
		for h in s.heroes:
			lines.append("%s %d/%d HP · stress %d%s" % [h.name, h.hp, h.max_hp, h.stress, " · at Death's Door" if h.deaths_door else ""])
		sub += "\n" + "\n".join(lines)
	var sl := UiStyle.label(sub, 20, UiStyle.font_it, UiStyle.BROWN)
	sl.position = Vector2(0, 370)
	sl.size = Vector2(1600, 120)
	sl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(sl)
	var y := 520 if win else 430
	if crypt:
		_crypt_result(win, y)
		return
	if win and gauntlet and gauntlet_pos < Data.GAUNTLET.size() - 1:
		var nb := _button("Spoils, then onward: " + Data.ENCOUNTERS[Data.GAUNTLET[gauntlet_pos + 1]].name, Vector2(500, y), Vector2(600, 56), overlay)
		nb.pressed.connect(func(): _spoils_steps(_gauntlet_next))
		y += 70
	elif win and gauntlet:
		var done := UiStyle.label("The Drowned King is dead. The gauntlet is won.", 22, UiStyle.font_sc, UiStyle.GREEN)
		done.position = Vector2(0, y)
		done.size = Vector2(1600, 40)
		done.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		overlay.add_child(done)
		y += 60
	if not win or not gauntlet:
		var rb := _button("Try again", Vector2(660, y), Vector2(280, 50), overlay)
		rb.pressed.connect(func(): attempt += 1; carry = carry if gauntlet else {}; _start_encounter(encounter_idx))
		y += 64
	var mb := _button("To the title", Vector2(660, y), Vector2(280, 50), overlay)
	mb.pressed.connect(_show_menu)

## The crypt's last sheet: the Abbot's thanks at the bottom, or another try. (A fight won on the way there has none: its
## cards lie on the floor at once, _show_result.)
func _crypt_result(win: bool, y: int) -> void:
	if win:
		var first: bool = not bool(Run.meta.get("crypt_done", false))
		_crypt_finish()
		var t := "The crypt is quiet. You know the Ordo now; the doors above are the real thing."
		if first:
			t += "\nThe Abbot sends the order's thanks: %d Ostia%s." % [int(Data.CRYPT.get("gift", 30)), "" if Demo.active() else ", enough to sign a recruit"]
		var done := UiStyle.label(t, 22, UiStyle.font_sc, UiStyle.GREEN)
		done.position = Vector2(0, y)
		done.size = Vector2(1600, 70)
		done.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		overlay.add_child(done)
		var ub := _button("Up to the church", Vector2(660, y + 90), Vector2(280, 50), overlay)
		ub.pressed.connect(_crypt_leave)
		return
	var rb := _button("Try again", Vector2(660, y), Vector2(280, 50), overlay)
	rb.pressed.connect(func(): attempt += 1; _start_crypt_fight())
	var lb := _button("Leave the crypt", Vector2(660, y + 64), Vector2(280, 50), overlay)
	lb.pressed.connect(_crypt_leave)

var spoils := {}

## Spoils after a crypt or Gauntlet fight, laid out like a descent's (RunUI._spoils_pick): one hero at a time, their
## portrait on the left, the three offered cards large in the middle, Take nothing beneath. Replaces a row of small
## cards under "Victory" that was too hard to read (Cole, 2026-12-04). One of three calling cards per hero (C/U/R
## weighted by depth), deterministic per room; `done` runs after the last hero.
func _spoils_steps(done: Callable) -> void:
	spoils = {}
	var f: Dictionary = Data.CRYPT.fights[crypt_pos] if crypt else Data.ENCOUNTERS[encounter_idx]
	var r := String(f.get("room", "nave"))
	if SpoilsView.on(r):             # on the floor of the room, as in a descent
		SpoilsHall.open_hall(self, r, ("The crypt  ·  " if crypt else "The Gauntlet  ·  ") + String(f.get("name", "")), _spoils_picks, done)
		return
	_spoils_step(0, done)

func _spoils_picks(hi: int) -> Array:
	return _reward_picks(s.heroes[hi].key, (encounter_idx if not crypt else 900 + crypt_pos) * 31 + hi * 7 + attempt)

func _spoils_step(hi: int, done: Callable) -> void:
	if hi >= s.heroes.size():
		done.call()
		return
	var h: Dictionary = s.heroes[hi]
	var key: String = h.key
	var after := func(cid: String):
		if cid != "":
			spoils[key] = cid
		_spoils_step(hi + 1, done)
	_clear_overlay()
	overlay = Control.new()
	overlay.size = Vector2(1600, 1000)
	overlay.z_index = 40
	add_child(overlay)
	var dim := ColorRect.new()
	dim.color = Color(0.06, 0.04, 0.03, 0.86)
	dim.size = overlay.size
	Stage.bleed(dim)
	overlay.add_child(dim)
	var sheet := Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sheet.position = Vector2(60, 60)
	sheet.size = Vector2(1480, 880)
	overlay.add_child(sheet)
	var t := UiStyle.label("Spoils", 56, UiStyle.font_bl, UiStyle.RED_D)
	t.position = Vector2(0, 84)
	t.size = Vector2(1600, 70)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(t)
	var sub := UiStyle.label("One card into %s's deck, or none.   (%d of %d)" % [h.name, hi + 1, s.heroes.size()], 22, UiStyle.font_it, UiStyle.BROWN)
	sub.position = Vector2(0, 156)
	sub.size = Vector2(1600, 32)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay.add_child(sub)
	var pp := "res://assets/art/ui/portraits/%s_oval.png" % key
	if ResourceLoader.exists(pp):
		var por := TextureRect.new()
		por.texture = load(pp)
		por.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		por.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		por.position = Vector2(140, 300)
		por.size = Vector2(200, 240)
		por.mouse_filter = Control.MOUSE_FILTER_IGNORE
		overlay.add_child(por)
	var lines := [[h.name, 24, UiStyle.font_sc, UiStyle.INK, 552], ["%d cards in the deck" % h.deck.size(), 18, UiStyle.font_it, UiStyle.BROWN, 618]]
	if String(Data.HEROES[key].name) != String(h.name):   # the crypt's heroes go by their calling: no need to say it twice
		lines.append([Data.HEROES[key].name, 18, UiStyle.font_it, UiStyle.BROWN, 590])
	for ln in lines:
		var l := UiStyle.label(String(ln[0]), int(ln[1]), ln[2], ln[3])
		l.position = Vector2(105, float(ln[4]))
		l.size = Vector2(270, 32)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		overlay.add_child(l)
	var picks := _spoils_picks(hi)
	var sc := 1.75
	var cw: float = UiCard.W * sc
	var gap := 48.0
	var n := picks.size()
	var x0 := 390.0 + (1110.0 - (n * cw + (n - 1) * gap)) / 2.0
	for i in n:
		var cid: String = picks[i]
		var x := x0 + i * (cw + gap)
		var rar := String(Data.CARDS[cid].get("rarity", "C"))
		var tag := UiStyle.label({"C": "common", "U": "uncommon", "R": "rare", "L": "legendary"}.get(rar, ""), 19, UiStyle.font_sc, UiStyle.RED_D if rar in ["R", "L"] else UiStyle.BROWN)
		tag.position = Vector2(x, 206)
		tag.size = Vector2(cw, 26)
		tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		overlay.add_child(tag)
		var cv := UiCard.new()
		cv.setup(self, h.id, -1, cid)
		cv.scale = Vector2(sc, sc)
		cv.position = Vector2(x, 238)
		cv.base_y = 238
		cv.reward_cb = func(): after.call(cid)
		overlay.add_child(cv)
	var nb := _button("Take nothing", Vector2(1110, 838), Vector2(300, 56), overlay)
	nb.add_theme_font_size_override("font_size", 22)
	nb.pressed.connect(func(): after.call(""))
	var hint := UiStyle.label("Click a card to take it into the deck.", 19, UiStyle.font_it, UiStyle.BROWN)
	hint.position = Vector2(400, 852)
	hint.size = Vector2(600, 30)
	overlay.add_child(hint)

func _reward_picks(cls: String, seed: int) -> Array:
	var pool := Data.pool(cls)
	var by := {"C": [], "U": [], "R": []}
	for id in pool:
		by[Data.CARDS[id].rarity].append(id)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7919 + seed
	var out := []
	var guard := 0
	while out.size() < 3 and guard < 50:
		guard += 1
		var roll := rng.randf()
		var rar := "R" if roll < 0.08 + 0.04 * encounter_idx else ("U" if roll < 0.40 else "C")
		var arr: Array = by[rar]
		if arr.is_empty():
			continue
		var id: String = arr[rng.randi() % arr.size()]
		if not out.has(id):
			out.append(id)
	return out

func _gauntlet_next() -> void:
	carry = {}
	for h in s.heroes:
		var deck: Array = h.deck.duplicate()
		var dreads := 0
		for c in h.discard + h.draw + h.hand + h.exhaust:
			if c == "dread":
				dreads += 1
		for i in max(0, dreads - deck.count("dread")):
			deck.append("dread")
		if spoils.has(h.key):
			deck.append(spoils[h.key])
		carry[h.key] = {"hp": max(1, h.hp), "stress": h.stress, "resolve": h.resolve, "dd": h.deaths_door, "deck": deck}
	attempt = 0
	gauntlet_pos += 1
	_start_encounter(Data.GAUNTLET[gauntlet_pos])

# ================================================================== lessons (Tutor)
## What the combat lessons point at, found fresh each frame.
func _tutor_targets() -> void:
	Tutor.provide("card", func(cid: String) -> Rect2:
		for c in hand_layer.get_children():
			if c is UiCard and c.card_id == cid and c.visible:
				# the lesson is about this card: its hand is held open so the card can be read and clicked
				_hand_lesson = (c as UiCard).hero_id
				_hand_lesson_frame = Engine.get_process_frames()
				return c.get_global_rect()
		return Rect2())
	Tutor.provide("unit", func(id: String) -> Rect2:
		return _tip_at(int(id)))
	Tutor.provide("foe", func(key: String) -> Rect2:   # by what it is, the first of them still standing
		for e in s.get("enemies", []):
			if e.key == key and not e.dead:
				return _tip_at(int(e.id))
		return Rect2())
	Tutor.provide("hero", func(key: String) -> Rect2:
		for h in s.get("heroes", []):
			if h.key == key:
				return _tip_at(int(h.id))
		return Rect2())
	Tutor.provide("course", func(el: String) -> Rect2:   # a course on the sheet that asks for one
		if course_pick != null and is_instance_valid(course_pick):
			for b in course_pick.find_children("*", "Button", true, false):
				if String(b.get_meta("course", "")) == el:
					return b.get_global_rect()
		return Rect2())
	Tutor.provide("foes", func(_x: String) -> Rect2: return _units_rect(s.get("enemies", [])))
	Tutor.provide("heroes", func(_x: String) -> Rect2: return _units_rect(s.get("heroes", [])))
	Tutor.provide("ordo", func(_x: String) -> Rect2: return (timeline_plan.get_parent() as Control).get_global_rect())
	Tutor.provide("intents", func(_x: String) -> Rect2:   # the chips themselves: the strip measures nothing once it has been written anew
		var r := Rect2()
		for c in timeline_enemy.get_children():
			if not c.is_queued_for_deletion():
				r = (c as Control).get_global_rect() if r.size == Vector2.ZERO else r.merge((c as Control).get_global_rect())
		return r)
	Tutor.provide("stacks", func(id: String) -> Rect2:   # a fighter and what rides over their head
		var v = unit_views.get(int(id))
		if v == null or not is_instance_valid(v):
			return Rect2()
		var r: Rect2 = v.frame_rect()
		for c in v.effects.get_children():
			if c is Control and c.visible and not c.is_queued_for_deletion():
				r = r.merge((c as Control).get_global_rect())
		return r)
	Tutor.provide("bar", func(word: String) -> Rect2:   # a word of the bar over the fight
		var c := _bar_word(word)
		return c.get_global_rect() if c != null and c.is_visible_in_tree() else Rect2())
	TutorSpots.install(self)
	Tutor.provide("vigour", func(_x: String) -> Rect2: return energy_view.get_global_rect())
	Tutor.provide("commit", func(_x: String) -> Rect2: return commit_btn.get_global_rect())
	Tutor.provide("kit", func(_x: String) -> Rect2:
		var r := Rect2()
		for c in hand_layer.get_children():
			if c is Button and c.has_meta("kit"):
				r = c.get_global_rect() if r.size == Vector2.ZERO else r.merge(c.get_global_rect())
		return r)
	Tutor.provide("swap", func(_x: String) -> Rect2:   # the rearmost hero's Swap (the hands are built from rank I back)
		var r := Rect2()
		for c in hand_layer.get_children():
			if c is Button and String(c.get_meta("kit", "")) == "swap":
				r = c.get_global_rect()
		return r)
	Tutor.provide("belt", func(_x) -> Rect2: return pile_belt.get_global_rect())   # the belt's pile
	Tutor.provide("kitof", func(kid: String) -> Rect2:   # one calling's kit: the thing before their hand and the words beside it
		var r := Rect2()
		var of := -1
		for c in hand_layer.get_children():
			if c is HandThing and String(c.get_meta("kit", "")) == kid:
				r = c.get_global_rect()
				of = c.hid
		for c in hand_layer.get_children():
			if of >= 0 and c is HandThing and c.hid == of and c.what == "name":
				r = r.merge(c.get_global_rect())
		return r)

## The fighter a tip rings. While it waits for them to be clicked, anywhere in the ring will do (ui_unit.gd _has_point):
## the Skull floats over its cart, and a click between the two is a click on the Skull to whoever was told to click it.
var _tip_unit := -1
var _tip_unit_frame := -9
func _tip_at(id: int) -> Rect2:
	var v = unit_views.get(id)
	if v == null or not is_instance_valid(v):
		return Rect2()
	_tip_unit = id
	_tip_unit_frame = Engine.get_process_frames()
	return v.frame_rect()

func tip_asks_for(id: int) -> bool:
	return id == _tip_unit and Engine.get_process_frames() - _tip_unit_frame <= 2 and not targeting.is_empty()

func _units_rect(units: Array) -> Rect2:
	var r := Rect2()
	for u in units:
		var v = unit_views.get(u.id)
		if v != null and is_instance_valid(v):
			r = v.frame_rect() if r.size == Vector2.ZERO else r.merge(v.frame_rect())
	return r

## Offers the combat lessons whose moment has come: the first fight, the first course on a foe, a Conjunction ready in
## hand, guarded foes, a fraying or dying hero, the first elite and ruler.
var _order_tip := false
func _tutor_combat() -> void:
	if s.is_empty() or s.outcome != "" or resolving or not Tutor.enabled() or coop_on():   # lessons are off in co-op
		return
	_order_tip = false
	if Tutor.busy():
		return
	if crypt and _crypt_lesson():
		return
	# one tip a round (2026-12-23), whichever matters most now; the rest keep until a later round. Each is [id, context]
	var due := []
	for h in s.heroes:
		if h.get("deaths_door", false):
			due.append(["combat_dd", {"hero": h.name, "hero_id": h.id}])
	var pick := ""
	for h in s.heroes:
		for c in h.hand:
			if pick == "" and Data.CARDS[c].target == "enemy" and Combat.cost_of(s, h, c) <= energy_left():
				pick = c
	if pick == "":
		for h in s.heroes:
			if pick == "" and not h.hand.is_empty():
				pick = h.hand[0]
	if pick != "" and not Tutor.is_done("combat_basics"):
		due.append(["combat_basics", {"card": Data.CARDS[pick].name, "card_id": pick}])
	if plan.is_empty():   # a blow a card in hand can blunt: the number under the hero, then the card, then the number again
		for h in s.heroes:
			var guard := _guard_card(h)
			if guard != "":
				due.append(["combat_answer", {"hero": h.name, "hero_id": h.id, "hp": int(h.hp), "left": unit_views[h.id].pred_hp,
					"card": Data.CARDS[guard].name, "card_id": guard}])
				break
	var tier: String = Data.ENCOUNTERS[encounter_idx].tier if encounter_idx >= 0 and encounter_idx < Data.ENCOUNTERS.size() else "foe"
	if tier == "elite":
		due.append(["combat_elite", {}])
	elif tier == "boss":
		due.append(["combat_ruler", {}])
	for e in s.enemies:
		for el in Data.ELEMENTS:
			if not e.dead and e.elements[el] > 0:
				var conj := _conj_card(e, el)
				if not conj.is_empty():
					due.append(["combat_conj", {"foe": e.name, "foe_id": e.id, "elem": el.capitalize(), "elem2": conj[1].capitalize(),
						"card": Data.CARDS[conj[0]].name, "card_id": conj[0]}])
				due.append(["combat_courses", {"foe": e.name, "foe_id": e.id, "elem": el.capitalize()}])
				break
		if not e.dead and (e.block > 0 or e.ward > 0 or int(e.get("plate", 0)) > 0):
			due.append(["combat_defences", {"foe": e.name, "foe_id": e.id}])
	for h in s.heroes:
		if int(h.stress) >= 50 and not h.get("deaths_door", false):
			due.append(["combat_stress", {"hero": h.name, "hero_id": h.id}])
	for e in s.enemies:
		if not e.dead and (not e.get("resist", {}).is_empty() or not Data.ENEMIES.get(String(e.key), {}).get("traits", []).is_empty()):
			due.append(["combat_foes", {"foe": e.name, "foe_id": e.id}])
			break
	due.append(["combat_order", {}])
	if pick != "":
		due.append(["combat_ranks", {"card_id": pick}])
	due.append(["combat_swap", {}])
	for h in s.heroes:
		if int(h.hp) > 0:
			due.append(["calling_" + String(h.key), {"hero": h.name, "hero_id": h.id}])
	if not s.get("belt", []).is_empty():
		due.append(["combat_flask", {}])
	if crypt:   # each fight of the crypt has its own few tips, in its own order (data/crypt.json); an earlier fight's come first
		var plan_of := []
		for i in crypt_pos + 1:
			plan_of.append_array(Data.CRYPT.fights[i].get("teach", []))
		var by_id := {}
		for d in due:
			if not by_id.has(d[0]):
				by_id[d[0]] = d
		due = []
		for id in plan_of:
			if by_id.has(id):
				due.append(by_id[id])
	for d in due:
		if not Tutor.is_done(d[0]) and not Tutor.lesson_of(d[0]).is_empty():
			if d[0] == "combat_order" and plan.is_empty():
				_order_tip = true   # it is about a card in the Ordo: this round's tip waits for one (_queue)
			else:
				Tutor.offer(d[0], d[1])
			return

func _bar_word(word: String) -> Button:
	for c in fight_root.get_children() if fight_root != null else get_children():
		if c is Button and c.text == word:
			return c
	return null

## The crypt's own lesson for this round (data/crypt.json, "lessons"), about the newest hero of the fight.
func _crypt_lesson() -> bool:
	var id := String(Data.CRYPT.fights[crypt_pos].get("lessons", {}).get(str(int(s.round)), ""))
	if id == "" or Tutor.is_done(id):
		return false
	var h: Dictionary = s.heroes[0]
	for x in s.heroes:
		if x.key == Data.CRYPT.fights[crypt_pos].heroes[-1]:
			h = x
	var laid: Dictionary = s.enemies[0]
	for e in s.enemies:
		if Data.ELEMENTS.any(func(el): return e.elements[el] > 0):
			laid = e
	Tutor.offer(id, {"hero": h.name, "hero_id": h.id, "hp": int(h.hp), "left": unit_views[h.id].pred_hp, "foe": laid.name, "foe_id": laid.id,
		"tips": "Tips" if _bar_word("Tips") != null else "Conjunctions",
		"tips_say": "Every rule is in it." if _bar_word("Tips") != null else "All fifteen pairs are in it."})   # the book's name on the bar, once it is there
	return true

## A Block card this hero can play on themselves when the round is about to cost them something, or "".
func _guard_card(h: Dictionary) -> String:
	var v = unit_views.get(h.id)
	if v == null or not is_instance_valid(v) or int(v.pred_hp) <= 0 or int(h.hp) - int(v.pred_hp) < 3:
		return ""
	for c in h.hand:
		var card: Dictionary = Data.CARDS[c]
		if card.target == "self" and String(card.fx[0].t) == "block" and Combat.cost_of(s, h, c) <= energy_left():
			return c
	return ""

## A card in hand that would lay a different, Volatile course on this foe: [card id, its course], or [].
func _conj_card(e: Dictionary, held: String) -> Array:
	for h in s.heroes:
		for cid in h.hand:
			var c: Dictionary = Data.CARDS[cid]
			if c.target != "enemy" or Combat.cost_of(s, h, cid) > energy_left():
				continue
			for f in c.get("fx", []):
				var el := ""
				if f.get("t", "") == "apply":
					el = String(f.get("e", ""))
				elif f.get("t", "") == "apply_attuned":
					el = Data.ELEMENTS[int(h.get("attuned", 0)) % Data.ELEMENTS.size()]
				if el != "" and el != held and String(f.get("attr", c.get("attr", "stable"))) == "volatile":
					return [cid, el]
	return []

# ================================================================== co-op (prototype, 2026-12-02; scripts/coop.gd)
func coop_on() -> bool:
	return coop != null and coop.in_fight

## True when this machine's player controls the hero (always, outside co-op).
func owns_hero(hid: int) -> bool:
	if not coop_on():
		return true
	var h := Combat.find(s, hid)
	return h.is_empty() or coop.owns(h)

var _coop_ui: Control = null

## A guest: the host has let us in. Walk into the host's garth (from the title, or from wherever we were).
func coop_welcomed() -> void:
	var gate: CoopGate = null
	for c in get_children():
		if c is CoopGate and not c.is_queued_for_deletion():
			gate = c
	_clear_overlay()
	if board != null:
		board.visible = false
	run_mode = false
	_ensure_run_ui()
	run_ui.visible = false
	if gate != null:
		hub.show_garth()   # the host's abbey, behind the gate
		gate.welcomed()    # which opens, and we walk in
	elif hub.title_ui != null:
		hub.show_garth()   # the host's abbey, drawn behind the sky
		hub._play()   # the view sinks from the sky into the host's garth
	else:
		hub.enter()

func coop_roster_changed() -> void:
	if hub != null and hub.visible:
		hub._presence()
		if hub.panel != null and hub.panel.shop == "company":
			hub.panel.refresh()
	if coop_on():
		refresh_all()

## The abbey changed under us (another player's purchase, a hero moved at the cross, the host's descent come home).
func coop_meta_changed(note: String) -> void:
	if run_ui != null and run_ui.visible and not coop.in_run and run_ui.church_page == "prepare":
		run_ui.redraw_church() if coop.is_host else run_ui.follow_church()   # a hero's course changed by its player
		return
	if hub == null or not hub.visible:
		return
	if hub.panel != null:
		if note != "":
			hub.panel.msg = note
		hub.panel.refresh()
	else:
		for c in hub.hud.get_children():
			c.queue_free()
		hub._hud()
		if note != "":
			hub.note(note)
		if hub.place == "garth" and hub.input_on and hub.title_ui == null:
			hub.show_garth()   # the company at the cross may have changed
		elif hub.place == "guesthouse" and hub.input_on:
			hub.show_room("guesthouse")

## Every machine: the company sets out (or carries on a saved descent). Screens from here are pressed in lockstep.
func coop_enter_run(serial: int, resume: bool) -> void:
	_clear_overlay()
	hub.visible = false
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	if hub.panel != null:
		hub.panel.queue_free()
		hub.panel = null
	_ensure_run_ui()
	run_ui.visible = true
	run_ui.serial = serial
	if resume:
		run_ui.resume_screen()
	else:
		run_ui.show_map()

## A player who joins in the middle of a fight: the fight as it stands, with the run around it.
func coop_join_fight(serial: int, state: Dictionary, idx: int, p: Array) -> void:
	_clear_overlay()
	hub.visible = false
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	_ensure_run_ui()
	run_ui.serial = serial
	run_ui.visible = false
	run_mode = true
	gauntlet = false
	crypt = false
	encounter_idx = idx
	s = state
	visible = true
	_begin_fight(Data.ENCOUNTERS[idx], false)
	plan = p
	_coop_build_ui()
	refresh_all()

func coop_plan_changed() -> void:
	if not targeting.is_empty():
		refresh_all()
		return
	refresh_all()

func coop_owners_changed() -> void:
	refresh_all()

## The Play button becomes Ready: who has readied shows on it, and in each player's ink on the strip.
func coop_refresh_ready() -> void:
	if not coop_on() or commit_btn == null:
		if commit_btn != null and commit_btn.text != "Play the Ordo":
			commit_btn.text = "Play the Ordo"
		return
	var mine: bool = coop.ready_slots.has(coop.my_slot)
	var n: int = coop.players.size()
	commit_btn.text = ("Ready (%d of %d)" % [coop.ready_slots.size(), n]) if not mine else ("Waiting (%d of %d)" % [coop.ready_slots.size(), n])
	commit_btn.tooltip_text = "The round plays when every player is ready. Changing the Ordo asks everyone again.\n" + "\n".join(coop.players.map(func(pl): return "%s: %s" % [pl.name, "ready" if coop.ready_slots.has(int(pl.slot)) else "planning"]))
	if _coop_ui != null:
		var roll: RichTextLabel = _coop_ui.find_child("Roll", true, false)
		if roll != null:
			var lines := []
			for pl in coop.players:
				var col: Color = Coop.INKS[(int(pl.slot) - 1) % 4]
				lines.append("[color=#%s]%s %s[/color]" % [col.to_html(false), "\u2713" if coop.ready_slots.has(int(pl.slot)) else "\u2022", pl.name])
			roll.text = "   ".join(lines)

## The co-op strip: who is in the company and who is ready, and the quick callouts.
func _coop_build_ui() -> void:
	if _coop_ui != null and is_instance_valid(_coop_ui):
		_coop_ui.queue_free()
	_coop_ui = Control.new()
	_coop_ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_coop_ui.size = Vector2(1600, 1000)
	_coop_ui.z_index = 20
	add_child(_coop_ui)
	# the players on a parchment slip under the Ordo, each in their ink, ticked when ready
	var slip := PanelContainer.new()
	slip.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(12, 4)))
	slip.position = Vector2(20, 120)
	slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_coop_ui.add_child(slip)
	var roll := UiStyle.rich(16)
	roll.name = "Roll"
	roll.fit_content = true
	roll.autowrap_mode = TextServer.AUTOWRAP_OFF
	roll.custom_minimum_size = Vector2(150, 0)
	roll.mouse_filter = Control.MOUSE_FILTER_IGNORE
	slip.add_child(roll)
	# the callouts lie folded under one word (Cole, 2026-12-27): a press opens them, and saying one folds them away again
	var says := Control.new()
	says.name = "Says"
	says.mouse_filter = Control.MOUSE_FILTER_IGNORE
	says.visible = false
	_coop_ui.add_child(says)
	var head := _button("Call out", Vector2(20, 162), Vector2(170, 30), _coop_ui)
	head.name = "SaysHead"
	head.add_theme_font_size_override("font_size", 14)
	head.tooltip_text = "Say a word to the company. Alt+click a foe, card or Ordo slot to point at it."
	head.pressed.connect(func(): says.visible = not says.visible)
	var y := 196.0
	for i in Coop.CALLOUTS.size():
		var b := _button(Coop.CALLOUTS[i], Vector2(20, y), Vector2(170, 30), says)
		b.add_theme_font_size_override("font_size", 14)
		b.tooltip_text = "Say it to the company."
		var k: int = i
		b.pressed.connect(func():
			says.visible = false
			coop.callout(k))
		y += 34
	coop_refresh_ready()

## A partner's hand card lifts as their mouse moves through it.
func coop_remote_hover(slot: int, hid: int, idx: int, on: bool) -> void:
	for c in hand_layer.get_children():
		if c is UiCard and (c as UiCard).hero_id == hid and (c as UiCard).hand_index == idx:
			(c as UiCard).remote_hover(on, Coop.COLORS[(slot - 1) % 4])

## A ping: a ring in the player's ink on what they pointed at, with their name, for a few seconds.
func coop_show_ping(slot: int, kind: String, id: int) -> void:
	var col: Color = Coop.COLORS[(slot - 1) % 4]
	var at := Vector2(-1, -1)
	match kind:
		"unit":
			var v: UiUnit = unit_views.get(id)
			if v != null:
				at = v.position + v.body_point()
		"slot":
			var strip: Node = timeline_plan if id >= 0 else timeline_enemy
			var i: int = id if id >= 0 else -100 - id
			if i < strip.get_child_count():
				at = (strip.get_child(i) as Control).get_global_rect().get_center()
		"card":
			for c in hand_layer.get_children():
				if c is UiCard and (c as UiCard).hero_id == id / 100 and (c as UiCard).hand_index == id % 100:
					at = (c as UiCard).get_global_rect().get_center()
	if at.x < 0:
		return
	Vfx.ring(fx_layer, at, col, 14, 64, 0.9, 5)
	Vfx.ring(fx_layer, at, col.lightened(0.3), 8, 40, 0.7, 3)
	var tag := UiStyle.label(coop.slot_name(slot), 16, UiStyle.font_sc, col)
	tag.add_theme_constant_override("outline_size", 6)
	tag.add_theme_color_override("font_outline_color", UiStyle.CREAM)
	tag.position = at + Vector2(-60, -64)
	tag.size = Vector2(120, 24)
	tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	tag.z_index = 60
	add_child(tag)
	var tw := tag.create_tween()
	tw.tween_interval(2.2)
	tw.tween_property(tag, "modulate:a", 0.0, 0.6)
	tw.tween_callback(tag.queue_free)

## A quick callout: a parchment slip over that player's first hero, in their ink.
func coop_show_callout(slot: int, text: String) -> void:
	var col: Color = Coop.INKS[(slot - 1) % 4]
	var at := Vector2(800, 200)
	for h in s.heroes:
		if coop.owner_of_hero(h) == slot and unit_views.has(h.id):
			var v: UiUnit = unit_views[h.id]
			at = v.position + v.body_point() + Vector2(0, -150)
			break
	var slip := PanelContainer.new()
	slip.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(12, 4)))
	slip.z_index = 60
	slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l := UiStyle.label("%s: %s" % [coop.slot_name(slot), text], 17, UiStyle.font_sc, col)
	slip.add_child(l)
	add_child(slip)
	slip.reset_size()
	slip.position = (at - slip.size / 2.0).clamp(Vector2(8, 8), Vector2(1592, 992) - slip.size)
	var tw := slip.create_tween()
	tw.tween_interval(2.6)
	tw.tween_property(slip, "modulate:a", 0.0, 0.6)
	tw.tween_callback(slip.queue_free)

func coop_note(text: String) -> void:
	if coop_on():
		_hint(text, "")
	elif run_ui != null and run_ui.visible:
		run_ui._toast(text)
	elif hub != null and hub.visible and hub.title_ui == null:
		hub.note(text)

## A word over whatever screen is up, for a player who is home again, on a slip as the abbey's own notes; it goes by itself.
var _gate_slips := {}             # "word", or the peer that knocks -> what hangs at the top of the screen
func _gate_slip(key, text: String) -> void:
	_gate_slip_away(key)
	var p := PanelContainer.new()
	p.theme = theme
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(24, 12)))
	p.z_index = 98
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(UiStyle.label(text, 21, UiStyle.font_it, UiStyle.INK))
	add_child(p)
	_gate_slips[key] = p
	_lay_gate_slips()
	var tw := p.create_tween()
	tw.tween_interval(6.0)
	tw.tween_property(p, "modulate:a", 0.0, 0.6)
	tw.tween_callback(func(): _gate_slip_away(key))

## What hangs there is pressed first, also when a sheet is opened after it came: the last child of a node takes the click.
func _raise_gate_slips() -> void:
	for k in _gate_slips:
		if is_instance_valid(_gate_slips[k]) and _gate_slips[k].get_parent() == self:
			move_child(_gate_slips[k], -1)

func _lay_gate_slips() -> void:
	if not child_entered_tree.is_connected(_on_child):
		child_entered_tree.connect(_on_child)
	var y := 18.0
	var hung := 0
	for k in _gate_slips:
		var p: Control = _gate_slips[k]
		if typeof(k) == TYPE_INT:      # planks hang side by side from the top
			p.position = Vector2(roundf(800.0 - p.size.x / 2.0 + 300.0 * hung), -6.0)
			hung += 1
			y = maxf(y, p.size.y + 8.0)
			continue
		p.size = p.get_combined_minimum_size()
		p.position = Vector2(roundf(800.0 - p.size.x / 2.0), y)
		y += p.size.y + 8.0

func _gate_slip_away(key) -> void:
	if _gate_slips.has(key):
		if is_instance_valid(_gate_slips[key]):
			_gate_slips[key].queue_free()
		_gate_slips.erase(key)
		_lay_gate_slips()

## Host: someone stands at the gate and has to be let in: a plank comes down on its chains, whatever screen is up, with
## a tally under it for each answer.
func coop_knock(k: Dictionary) -> void:
	var id := int(k.peer)
	_gate_slip_away(id)
	var p := Control.new()
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.z_index = 98      # over the house rules too
	add_child(p)
	var slip := CoopWood.at("sign_slip")      # its chains reach far up, for a taller window
	var at := Vector2(slip.position.x, 40)      # the plank's own top left
	var plank := CoopHang.at(p, Vector2(140, -60))
	CoopWood.pic(plank, "sign_slip", Vector2(-at.x, -20))
	var tl := CoopWood.at("sign_tag_l")
	var foot := slip.end.y - 20.0 - 8.0
	CoopWood.word(plank, k.tag if k.tag != "" else k.name, Rect2(26, 23, 228, 33), 26, "cut")
	CoopWood.word(plank, "knocks at your gate", Rect2(26, 54, 228, 28), 20, "it")
	var tags := CoopHang.at(p, Vector2(140, foot), 1.0, false, plank)
	for w in [["sign_tag_l", "Let in", true, Vector2(-at.x, foot - tl.position.y)], ["sign_tag_r", "Turn away", false, Vector2(-at.x, foot - CoopWood.at("sign_tag_r").position.y)]]:
		var yes: bool = w[2]
		var r := Rect2(CoopWood.at(w[0]).position + w[3], CoopWood.at(w[0]).size)
		CoopWood.button(tags, w[0], w[1], 21, func(): coop.answer(id, yes), w[3], "gilt", "", Rect2(r.position + Vector2(0, r.size.y - 44.0), Vector2(r.size.x, 40)))
	p.size = Vector2(slip.size.x, foot + tl.size.y)
	_gate_slips[id] = p
	Sfx.play("ui.open")
	_lay_gate_slips()
	var y := p.position.y
	p.position.y = -p.size.y
	var tw := p.create_tween()
	tw.tween_property(p, "position:y", y, 0.0 if UiStyle.reduced_motion() else 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	CoopHang.stir(p, 0.09)

func _on_child(c: Node) -> void:
	if c is HostRules or c is SettingsPanel:
		_raise_gate_slips.call_deferred()

func _coop_knocks_changed() -> void:
	for key in _gate_slips.keys():
		if typeof(key) == TYPE_INT and not coop.knocks.any(func(k): return int(k.peer) == key):
			_gate_slip_away(key)   # answered, or gone again

func coop_told(text: String) -> void:
	_gate_slip("word", text)

## The host's own gate fell shut (the line to Epic was lost) while the company stood in the abbey: the abbey is theirs alone.
func coop_gate_fell(text: String) -> void:
	if hub != null and hub.visible:
		coop_roster_changed()
		if hub.title_ui == null:
			hub.note(text, 7.0)
	elif run_ui != null and run_ui.visible:
		run_ui._toast(text)

## Out of the company (the host closed the gate, or we left): home to our own abbey, at the title.
func coop_lost() -> void:
	resolving = false
	if _coop_ui != null and is_instance_valid(_coop_ui):
		_coop_ui.queue_free()
	if hub.panel != null:
		hub.panel.queue_free()
		hub.panel = null
	for c in get_children():      # let in, and lost again on the way through the gate
		if c is CoopGate and c._going or c is HostRules:
			c.queue_free()
	_show_menu()
	hub.show_title()
