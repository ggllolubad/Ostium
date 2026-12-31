extends SceneTree
# The whole interface, screen by screen, in one run (2026-12-23): for reviewing buttons, plates, tags, text and cards.
# godot --path . --rendering-driver opengl3 --script res://tests/ui_tour.gd -- <outdir> [group ...]
# groups: title settings buttons cards abbey chapter prepare run rewards end fight dialogs paper (all when none is named; a
# group may name one of its shots, e.g. run:merchant). SHOT_SIZE=1920x1200 for the window (give xvfb-run a screen of
# that size). Pictures are JPEG, <group>_<name>.jpg.
var out := ""
var want := []
var m
var group := ""

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_tour_%d" % OS.get_process_id()
	var args := OS.get_cmdline_user_args()
	out = args[0]
	want = Array(args.slice(1))
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	_seed()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	for g in [["title", _title], ["settings", _settings], ["buttons", _buttons], ["cards", _cards], ["abbey", _abbey], ["chapter", _chapter],
			["prepare", _prepare], ["run", _run_screens], ["rewards", _rewards], ["end", _end], ["dialogs", _dialogs], ["paper", _paper], ["fight", _fight]]:
		if _wants(g[0]):
			group = g[0]
			await (g[1] as Callable).call()
	SaveIO.remove(Run.meta_path())
	print("PASS tour")
	quit()

func _wants(g: String, shot := "") -> bool:
	if want.is_empty():
		return true
	for w in want:
		var p: PackedStringArray = String(w).split(":")
		if p[0] == g and (p.size() < 2 or shot == "" or p[1] == shot):
			return true
	return false

func _shot(name: String, secs := 1.0) -> void:
	if not _wants(group, name):
		return
	for k in 3:
		await process_frame
	await create_timer(secs).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s_%s.jpg" % [out, group, name], 0.93)
	print("saved ", group, "_", name)

func _seed() -> void:
	var d: Dictionary = Run.meta
	d.tutor_off = true
	d.crypt_offered = true
	d.ostia = 340
	Unlocks.add("conj", 10)
	Run.check_callings()
	d.ostia = 340
	Abbey.recruit(0)
	d.roster[0].injuries = ["broken_ribs", "broken_arm"]
	d.roster[0].stress = 64
	d.roster[1].stress = 112
	for id in ["w_templar_hammer", "a_brigandine", "t_rosary", "w_notched_rapier", "a_hauberk"]:
		d.armoury.append({"id": id, "runes": []})
	d.armoury[0].temper = 1
	d.runes = ["r_iron", "r_blood", "r_wrath"]
	d.relics = {"rl_bell_clapper": "known", "rl_saints_finger": "known", "rl_drowned_lantern": "veiled"}
	d.carried = ["rl_bell_clapper"]
	d.provisions.food = 3
	d.provisions.light = 2
	d.provisions.belt = ["fl_heal", "fl_fire"]
	d.cleared = ["drowned"]
	d.doors = ["drowned", "mire"]
	d.vows = ["a_hp"]
	d.wins = 1
	for k in Data.WORLDS.drowned.foes:
		d.codex.foes[k] = [3, 2]
	d.ostia = 186
	Run.meta_save()

func _yard() -> void:
	m.run_ui.visible = false
	m.hub.visible = true
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub._set_pan(0.0)
	m.hub.hud.visible = true
	m.hub.input_on = true

func _title() -> void:
	if m.hub.title_ui == null:
		m.hub.show_title()
	await create_timer(2.0).timeout
	for c in m.hub.title_ui.get_children():
		c.modulate.a = 1.0
	await _shot("menu", 0.5)
	for c in m.hub.title_ui.get_children():
		if c is Button:
			c.mouse_entered.emit()
			break
	await _shot("hover", 0.5)

func _settings() -> void:
	_yard()
	m.hub.show_garth()
	for pg in ["display", "sound", "game", "controls"]:
		SettingsPanel.page = pg
		UiStyle.settings["playtest_seen"] = true
		var p := SettingsPanel.open(m)
		await _shot(pg, 0.8)
		p.queue_free()
	await process_frame

## Every kind of button in each of its states, side by side on parchment and on a dark ground.
func _buttons() -> void:
	var lay := CanvasLayer.new()
	lay.layer = 100
	root.add_child(lay)
	var bg := ColorRect.new()
	bg.color = Color("1c1510")
	bg.size = Vector2(1600, 1000)
	lay.add_child(bg)
	var host := Control.new()
	host.theme = UiStyle.make_theme()
	host.size = Vector2(1600, 1000)
	lay.add_child(host)
	var sheet := Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.position = Vector2(20, 20)
	sheet.size = Vector2(1010, 960)
	host.add_child(sheet)
	var states := ["normal", "hover", "pressed", "disabled"]
	for i in 4:
		var h := UiStyle.label(states[i], 16, UiStyle.font_it, UiStyle.BROWN)
		h.position = Vector2(60 + i * 240, 30)
		host.add_child(h)
	var kinds := ["scroll", "scroll_small", "scroll_tall", "banner", "link", "link_hand", "entry", "row", "row_on", "plain_theme", "plate", "tag", "slate"]
	for r in kinds.size():
		var kind: String = kinds[r]
		var lb := UiStyle.label(kind, 13, UiStyle.font_it, UiStyle.BROWN)
		lb.position = Vector2(34, 56 + r * 70)
		host.add_child(lb)
		for i in 4:
			var b := Button.new()
			b.text = "Send them down"
			b.position = Vector2(60 + i * 240, 72 + r * 70)
			b.size = Vector2(210, 40)
			match kind:
				"scroll_small": b.size = Vector2(120, 26); b.text = "Sharpen"
				"scroll_tall": b.size = Vector2(210, 52)
				"entry": b.text = "Lay it down\nlose 4 HP"; b.size.y = 56
			if kind == "plain_theme":
				b.set_meta("ink", "none")
			if kind in ["plate", "tag", "slate"]:
				b.free()
				b = Button.new()
				b.text = "Send them down"
				b.position = Vector2(60 + i * 240, 72 + r * 70)
				b.size = Vector2(210, 44)
				b.set_meta("ink", "none")
				if kind != "tag":   # as the shops letter them (shop_panel.gd): cream on iron and slate
					for fc in ["font_color", "font_hover_color", "font_pressed_color"]:
						b.add_theme_color_override(fc, Color("eadfc6"))
					b.add_theme_color_override("font_disabled_color", Color("968f83"))
				for st in ["normal", "hover", "pressed", "disabled"]:
					var suf: String = {"normal": "", "hover": "_hover", "pressed": "_down", "disabled": "_off"}[st]
					b.add_theme_stylebox_override(st, InkBox.strip(kind, suf))
			b.disabled = i == 3
			host.add_child(b)
			match kind:
				"scroll", "scroll_small", "scroll_tall": Ink.scroll(b)
				"banner": Ink.banner(b)
				"link": Ink.link(b)
				"link_hand": Ink.link(b, true)
				"entry": Ink.entry(b)
				"row": Ink.row(b, false)
				"row_on": Ink.row(b, true)
			_state(b, i)
	for i in 4:   # the same on the dark
		for r in 4:
			var b := Button.new()
			b.text = ["Leave", "Settings", "Play the Ordo", "Chronicle"][r]
			b.position = Vector2(1060 + (i % 2) * 260, 60 + r * 80 + (i / 2) * 400)
			b.size = Vector2(230, 44)
			b.disabled = i == 3
			host.add_child(b)
			match r:
				0: Ink.link(b, true, true)
				1: Ink.link(b, false, true)
				2: Ink.banner(b)
				3: Ink.scroll(b)
			_state(b, i)
	await _shot("states", 1.0)
	lay.queue_free()

func _state(b: Button, i: int) -> void:
	if i == 1 or i == 2:
		b.mouse_entered.emit()
	if i == 2:
		b.button_down.emit()
	if b.get_theme_stylebox("hover") is InkBox and i in [1, 2]:
		b.add_theme_stylebox_override("normal", b.get_theme_stylebox("hover" if i == 1 else "pressed"))

func _cards() -> void:
	var lay := CanvasLayer.new()
	lay.layer = 100
	root.add_child(lay)
	var bg := ColorRect.new()
	bg.color = Color("241b14")
	bg.size = Vector2(1600, 1000)
	lay.add_child(bg)
	var host := Control.new()   # the stage pins what hangs straight on a layer (stage.gd)
	lay.add_child(host)
	var by := {}
	var ids: Array = Data.CARDS.keys()
	for id in ids:
		var c: Dictionary = Data.CARDS[id]
		var r := String(c.get("rarity", "C"))
		if String(c.get("cls", "")) == "vessel":
			r = "vessel"
		if not String(id).ends_with("+") and ResourceLoader.exists("res://assets/art/cards/%s.jpg" % c.art) and (not by.has(r) or String(c.text).length() > String(Data.CARDS[by[r]].text).length()):
			by[r] = id
	print(by)
	var show := []
	for r in ["C", "U", "R", "L", "X", "W", "S", "Curse", "A", "vessel"]:
		if by.has(r):
			show.append(by[r])
	var x := 0
	for id in show:
		var cv := _put(host, id, Vector2(40 + (x % 7) * 220, 30 + (x / 7) * 290), 1.0)
		x += 1
		if x == 2:
			cv._set_hover_fx(true)
	for id in ["bw_brace+", String(by.get("R", "bw_brace")) + "+"]:
		if Data.CARDS.has(id):
			_put(host, id, Vector2(40 + (x % 7) * 220, 30 + (x / 7) * 290), 1.0)
			x += 1
	var g := _put(host, String(by.C), Vector2(40 + (x % 7) * 220, 30 + (x / 7) * 290), 1.0)
	g.singe()
	x += 1
	var q := _put(host, String(by.U), Vector2(40 + (x % 7) * 220, 30 + (x / 7) * 290), 1.0)
	q.set_state(-1, false)
	# the back, a queued one, small ones
	var bk := _put(host, String(by.C), Vector2(40, 610), 1.0)
	bk.back_face.visible = true
	var qd := _put(host, String(by.R), Vector2(260, 610), 1.0)
	qd.set_state(2, true)
	var pr := _put(host, "bw_brace", Vector2(480, 610), 1.0)
	for i in 6:
		_put(host, show[i % show.size()], Vector2(700 + i * 145, 640), 0.7)
	await _shot("all", 1.2)
	for c in host.get_children():
		if c is UiCard:
			c.queue_free()
	for i in 4:
		_put(host, [by.C, by.get("R", by.C), by.get("L", by.C), String(by.U) + "+"][i], Vector2(20 + i * 395, 200), 2.0)
	await _shot("large", 1.2)
	lay.queue_free()

func _put(p: Node, id: String, at: Vector2, sc: float) -> UiCard:
	var cv := UiCard.new()
	if not Data.CARDS.has(id):
		id = id.trim_suffix("+")
	cv.setup(m, -1, -1, id)
	cv.position = at
	cv.base_y = at.y
	cv.scale = Vector2(sc, sc)
	p.add_child(cv)
	return cv

func _open(shop: String) -> void:
	m.hub.open_panel(shop)
	await process_frame
	m.hub.panel.modulate.a = 1.0

func _close() -> void:
	if m.hub.panel != null:
		m.hub.panel.queue_free()
		m.hub.panel = null
	await process_frame

func _abbey() -> void:
	_yard()
	m.hub.show_garth()
	await _shot("yard", 1.0)
	m.hub.note("Mother Hild will see you now.")
	await _shot("note", 0.8)
	for shop in ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "guesthouse", "company"]:
		if not _wants("abbey", shop):
			continue
		if shop != "company":
			m.hub.show_room(shop)
		else:
			m.hub.show_garth()
		await _open(shop)
		if shop == "smithy":
			m.hub.panel.sel = {"kind": "armoury", "item": Run.meta.armoury[0]}
			m.hub.panel.refresh()
		await _shot(shop, 1.4)
		await _close()
	if _wants("abbey", "bestiary") or _wants("abbey", "scriptorium"):
		m.hub.show_room("scriptorium")
		await _open("scriptorium")
		m.hub.panel.sel = {"kind": "foe", "key": Data.WORLDS.drowned.foes[0]}
		m.hub.panel.refresh()
		await _shot("bestiary", 1.4)
		for t in ["ledger", "worlds", "truth", "chronicle", "lessons"]:
			m.hub.panel.tab = t
			m.hub.panel.sel = {}
			m.hub.panel.refresh()
			await _shot("codex_" + t, 0.8)
		await _close()
	m.hub.show_garth()

func _chapter() -> void:
	_yard()
	m.hub.show_room("chapter")
	await _open("chapter")
	await _shot("roster", 1.4)
	m.hub.panel.chapter_tab = "callings"
	m.hub.panel.sel = {"kind": "calling", "key": "duelist"}
	m.hub.panel.refresh()
	await _shot("callings", 0.8)
	m.hub.panel.chapter_tab = "decks"
	m.hub.panel.sel = {}
	m.hub.panel.refresh()
	await _shot("decks", 0.8)
	await _close()

func _to_run() -> void:
	m.hub.visible = false
	m.run_ui.visible = true
	if not Run.r.is_empty():
		return
	m.run_ui.hub_world = "drowned"
	m.run_ui.hub_obj = "hunt"
	m.run_ui.hub_commission = Data.COMMISSIONS.get("drowned", [{"ruler": ""}])[0].ruler
	m.run_ui._begin_run()
	await process_frame
	Run.r.gold = 240
	Run.r.runes = Run.C.runes.keys().slice(0, 2)
	Run.r.heroes[1].injuries = [Run.C.injuries.keys()[0]]
	Run.r.heroes[0].hp = int(Run.max_hp(Run.r.heroes[0]) * 0.6)
	Run.r.heroes[2].stress = 45
	Run.r.supplies.tools = 2
	Run.r.heroes[0].gear.weapon = {"id": "w_templar_hammer", "runes": []}   # gear on two of the three, so its places are seen full and empty
	Run.r.heroes[0].gear.armor = {"id": "a_brigandine", "runes": ["r_ward"]}
	Run.r.heroes[1].gear.weapon = {"id": "w_notched_rapier", "runes": []}
	for h in Run.r.heroes:
		h.hp = mini(int(h.hp), Run.max_hp(h))

func _prepare() -> void:
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui.show_hub()
	await _shot("church", 1.5)
	m.run_ui.hub_world = "drowned"
	m.run_ui.show_prepare()
	await _shot("writ", 1.6)
	if _wants("prepare", "chooser"):
		m.run_ui.deck_view = {"hero": int(Abbey.party_heroes()[0].id), "sel": ""}
		m.run_ui.show_prepare()
		await _shot("chooser", 1.2)
		m.run_ui.deck_view = {}
	m.run_ui.show_hub()
	m.run_ui._crypt_offer()
	await _shot("crypt", 1.4)

func _run_screens() -> void:
	await _to_run()
	var ui = m.run_ui
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	var e := Run.event_for(n)
	var todo := [["map", func(): ui.show_map()], ["roster", func(): ui.show_roster()], ["event", func(): ui.show_event(n)],
		["resolve", func(): ui._resolve_option(n, {"label": "Take it", "after": "You take what the dead no longer need.",
			"outcome": [{"t": "relic"}, {"t": "gear"}, {"t": "gold", "n": 30}, {"t": "stress", "n": 5, "who": "all"}]})],
		["merchant_before", func(): ui.show_merchant()], ["merchant", func(): ui.show_merchant(); ui.stall.sit_down(true)], ["removal", func(): ui._pick_removal(50, ui.show_map)],
		["shrine", func(): ui.show_shrine()], ["cache", func(): ui.show_cache(n)], ["fieldcamp", func(): ui.show_field_camp()],
		["waypoint", func(): ui.show_waypoint()], ["forge", func(): ui.show_forge()],
		["upgrade", func(): ui._pick_upgrade(Run.r.heroes[0], ui.show_map)],
		["confirm", func(): ui._confirm_upgrade(Run.r.heroes[0], 0, ui.show_map, 60)],
		["abandon", func(): ui.show_map(); ui._abandon_ask()]]
	for t in todo:
		if _wants("run", t[0]):
			(t[1] as Callable).call()
			await _shot(t[0], 1.8)

func _rewards() -> void:
	await _to_run()
	var ui = m.run_ui
	for kind in ["card", "legendary", "relic", "gear", "rune", "talent", "subclass", "swap"]:
		if not _wants("rewards", kind):
			continue
		var p := {"kind": kind, "hero": 0, "level": 5}
		if kind == "swap":
			var ch := Run.card_choices(Run.r.heroes[0])
			p = {"kind": "swap", "hero": 0, "card": ch[0], "picks": ch, "from": "card"}
		Run.r.pending = [p]
		ui.show_reward()
		await _shot(kind, 1.6)
	Run.r.pending = []
	if _wants("rewards", "victory"):
		var hs := []
		for i in Run.r.heroes.size():
			var h: Dictionary = Run.r.heroes[i]
			hs.append({"run_index": i, "hp": Run.max_hp(h) - 7 * (i + 1), "stress": 20 + 15 * i, "resolve": 0, "discard": [], "draw": [], "hand": [], "exhaust": [], "deaths_door": i == 1, "id": "h%d" % i})
		Run.move_to(Run.next_nodes()[0])
		ui.after_fight({"outcome": "victory", "heroes": hs, "enemies": [], "belt": [], "round": 4, "log": []})
		await _shot("victory", 1.6)

func _end() -> void:
	await _to_run()
	var ui = m.run_ui
	Run.r.pending = []
	Run.r.outcome = "victory"
	ui.show_threshold()
	await _shot("threshold", 1.6)
	Run.r.outcome = "defeat"
	Run.r.heroes[2].dead = true
	ui.show_end()
	await _shot("defeat", 1.8)
	var cards := []
	for id in Data.CARDS:
		if String(Data.CARDS[id].get("rarity", "")) == "U" and not String(id).ends_with("+"):
			cards.append(id)
		if cards.size() == 14:
			break
	var why := {}   # as a real descent leaves it: what was done to earn each
	for id in cards:
		why[id] = String(Unlocks.tasks().get(Unlocks.base_id(id), {}).get("text", ""))
	ui.show_unlocks(cards, why, 0)
	await _shot("unlock", 1.6)
	ui.show_unlock_summary(cards, why)
	await _shot("unlock_all", 1.6)
	Run.r = {}

func _dialogs() -> void:
	_yard()
	m.hub.show_garth()
	var g := CoopGate.open(m)
	await _shot("coop", 1.0)
	g.queue_free()
	var w := Welcome.open(m, func(): pass)
	await _shot("welcome", 1.0)
	w.queue_free()
	var pn := PatchNotes.open_update(m, [{"built": "2026-12-23T12:00:00Z", "groups": [{"name": "Gameplay and interface", "items": ["Every panel, button, ribbon, tag, iron plate and slate has been redrawn, sharp up to 4K, and buttons now warm, sink and grey smoothly.", "New card backs, a shield for Block, clearer health numbers."]}, {"name": "Art", "items": ["Twenty fight rooms rebuilt."]}]}], "2026-12-10T12:00:00Z", func(): pass)
	await _shot("notes", 1.0)
	pn.queue_free()
	if _wants("dialogs", "tooltip"):   # a tooltip as the engine shows it: the pointer is laid on a switch and left there
		SettingsPanel.page = "game"
		var sp := SettingsPanel.open(m)
		await create_timer(0.6).timeout
		var mv := InputEventMouseMotion.new()
		mv.position = Vector2(root.size) * Vector2(0.5, 0.52)
		root.push_input(mv)
		root.warp_mouse(mv.position)
		await _shot("tooltip", 2.5)
		sp.queue_free()
	Tutor.quiet = false
	Run.meta.tutor_off = false
	Tutor.replay("church")
	Tutor.offer("church")
	await _shot("tip", 2.0)
	Tutor.quiet = true
	Tutor.shelve()

func _fight() -> void:
	m.hub.visible = false
	m.run_ui.visible = false
	m.party = ["bulwark", "hexweaver", "elementalist"]
	m._start_encounter(3)
	await _shot("open", 2.5)
	var h = m.s.heroes
	var e = m.s.enemies
	h[0].block = 9; h[0].st.bleed = 3; h[0].st.mark = 1; h[0].ward = 2
	h[1].st.stun = 1; h[1].elements.frost = 2; h[1].st.might = 2
	h[2].st.regen = 3
	h[2].hp = int(h[2].hp * 0.4)
	for en in e:
		en.elements.fire = 3; en.st.vulnerable = 2; en.st.hex = 4
	e[0].block = 12
	m.refresh_all()
	await _shot("effects", 0.8)
	for hi in [2, 0]:
		m.set_active(h[hi].id)
		m.on_card_clicked(h[hi].id, 0)
		if not m.targeting.is_empty():
			m.on_unit_clicked(m.valid_targets[0])
	m.set_active(h[1].id)
	await _shot("ordo", 0.8)
	for c in m.hand_layer.get_children():
		if c is UiCard and c.hero_id == h[1].id:
			c._notification(Control.NOTIFICATION_MOUSE_ENTER)
			break
	await _shot("hover", 0.8)
	m.highlight_slot(0, true)
	await _shot("slot", 0.8)
	m.highlight_slot(0, false)
	m.on_card_clicked(h[1].id, 0)
	await _shot("target", 0.8)
	m.cancel_targeting()
	var keep = m.ordo_strip
	m.ordo_strip = null
	m._show_ordo_full()
	await _shot("ordofull", 0.8)
	m.ordo_strip = keep
	m._hide_ordo_full()
	m._toggle_log()
	await _shot("log", 0.8)
	m._toggle_log()
	m._toggle_glossary()
	await _shot("glossary", 0.8)
	m._toggle_glossary()
	m._toggle_paths()
	await _shot("paths", 0.8)
	m._toggle_paths()
	for id in m.s.heroes[2].hand.duplicate():
		if String(Data.CARDS[id].text).contains("ttune to"):
			m._pick_course({"hero": h[2].id, "card": id})
			await _shot("course", 0.8)
			m._close_course_pick()
			break
	m.s.outcome = "defeat"
	m._show_result()
	await _shot("defeat", 1.5)
	m._clear_overlay()
	if _wants("fight", "plates"):   # the longest lines under a bar on the narrowest plates
		var foes := ["barrow_thane", "barrow_king", "great_copper", "plague_wolf"]
		for i in m.s.enemies.size():
			var d: Dictionary = Data.ENEMIES[foes[i]]
			m.s.enemies[i].resist = d.resist.duplicate()
			m.s.enemies[i].armor = 12
			m.s.enemies[i].plate = 12
		m.s.outcome = ""
		m.refresh_all()
		var n := 0
		for id in m.unit_views:
			if m.unit_views[id].side == "enemy":
				n += 1
				m.unit_views[id].set_room([150.0, 180.0, 215.0, 150.0][n - 1])
		await _shot("plates", 0.8)
	m.s.outcome = "victory"
	m._show_result()
	await _shot("won", 1.5)

## The sheets the other groups do not reach: a card struck, the merchant's upgrade, a lost fight, a rout, the practice list,
## the demo's end, an event without gifts (2026-12-30, the search for screens that are still parchment).
func _paper() -> void:
	Run.r = {}
	await _to_run()
	var ui = m.run_ui
	var h: Dictionary = Run.r.heroes[0]
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	var ch := Run.card_choices(h)
	for kind in ["remove", "cull", "upgrade"]:
		if _wants("paper", kind):
			var p := {"kind": "remove" if kind != "upgrade" else "upgrade", "hero": 0}
			if kind == "remove":
				p.instead = ch
			Run.r.pending = [p]
			ui.show_reward()
			await _shot(kind, 1.6)
	Run.r.pending = []
	if _wants("paper", "buyup"):
		ui._pick_upgrade(h, ui.show_map, 60)
		await _shot("buyup", 1.6)
	if _wants("paper", "buyupsure"):
		ui._confirm_upgrade(h, 0, ui.show_map, 60)
		await _shot("buyupsure", 1.6)
	if _wants("paper", "eventplain"):
		ui._resolve_option(n, {"label": "Walk on", "after": "You leave it where it lies, and the water closes over the stair behind you.", "outcome": [{"t": "stress", "n": 5, "who": "all"}]})
		await _shot("eventplain", 2.0)
	if _wants("paper", "demoend"):
		ui.show_map()
		ui._demo_complete()
		await _shot("demoend", 1.6)
	if _wants("paper", "lost"):
		var hs := []
		for i in Run.r.heroes.size():
			hs.append({"run_index": i, "hp": 0, "stress": 90, "resolve": 0, "discard": [], "draw": [], "hand": [], "exhaust": [], "deaths_door": false, "id": "h%d" % i})
		Run.move_to(Run.next_nodes()[0])
		ui.after_fight({"outcome": "defeat", "heroes": hs, "enemies": [], "belt": [], "round": 6, "log": []})
		await _shot("lost", 1.6)
	if _wants("paper", "practice"):
		m.run_ui.visible = false
		m._show_practice()
		await _shot("practice", 1.2)
		m._clear_overlay()
	Run.r = {}
