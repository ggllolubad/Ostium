extends SceneTree
# Layout margins (Cole, 2026-12-02: the upgrade screen's portrait sat against the left edge and read unbalanced).
# Opens every run screen drawn on the parchment sheet (the cache and the shrine have their own stage, not the sheet)
# and flags any visible element that crowds the sheet's inked
# border: the sheet's rule runs at x 78 / 1522 and y 61 / 922, and nothing may come within MARGIN of it.
# Usage: godot --path . --script res://tests/margin_test.gd -- [out_dir]   (with out_dir, saves a screenshot per screen)
const MARGIN := 28.0
# The top allowance is 10: the writ's title sits at y 72 since its cartouche was brought inside the sheet's rule
# (2026-12-10); at 14 every titled screen failed on its own title.
const SAFE := Rect2(78.0 + MARGIN, 61.0 + 10.0, 1522.0 - 78.0 - 2.0 * MARGIN, 922.0 - 61.0 - 10.0 - MARGIN)
var fails := 0
var safe := SAFE
var out_dir := ""

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	out_dir = args[0] if args.size() > 0 else ""
	root.size = Vector2i(1600, 1000)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.tutor_off = true
	Run.meta_save()   # screens reload the save; lessons stay off
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui.hub_world = "drowned"
	var ui = m.run_ui
	ui.show_prepare()
	await _check(ui, "prepare")
	ui.hub_obj = "road"
	ui.show_prepare()
	await _check(ui, "prepare_road")
	ui.hub_obj = "hunt"
	ui.hub_commission = Data.COMMISSIONS.get("drowned", [{"ruler": ""}])[0].ruler
	ui._begin_run()
	await _frames(4)
	Run.r.gold = 240
	Run.r.runes = Run.C.runes.keys().slice(0, 2)
	Run.r.heroes[1].injuries = [Run.C.injuries.keys()[0]]
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	var screens := {
		"map": func(): ui.show_map(),
		"event": func(): ui.show_event(n),
		"merchant_before": func(): ui.show_merchant(),
		"merchant": func(): ui.show_merchant(); ui.stall.sit_down(true),
		"removal": func(): ui._pick_removal(50, ui.show_map),
		"fieldcamp": func(): ui.show_field_camp(),
		"upgrade": func(): ui._pick_upgrade(Run.r.heroes[0], ui.show_map),
		"upgrade_confirm": func(): ui._confirm_upgrade(Run.r.heroes[0], 0, ui.show_map, 60),
		"waypoint": func(): ui.show_waypoint(),
		"forge": func(): ui.show_forge(),
		"roster": func(): ui.show_roster(),
	}
	for k in screens:
		screens[k].call()
		await _check(ui, k)
	for kind in ["card", "legendary", "relic", "gear", "rune", "talent", "remove", "subclass"]:
		Run.r.pending = [{"kind": kind, "hero": 0, "level": 5}]
		ui.show_reward()
		await _check(ui, "reward_" + kind)
	var hs := []
	for i in Run.r.heroes.size():
		var h: Dictionary = Run.r.heroes[i]
		hs.append({"run_index": i, "hp": Run.max_hp(h) - 5, "stress": 30, "resolve": 0, "discard": [], "draw": [], "hand": [], "exhaust": [], "deaths_door": false, "id": "h%d" % i})
	Run.r.pending = []
	Run.move_to(Run.next_nodes()[0])
	var floor_was: bool = UiStyle.settings.get("spoils_floor", true)
	UiStyle.settings["spoils_floor"] = false          # first the parchment sheets, which stay for a room without its floor
	ui.after_fight({"outcome": "victory", "heroes": hs, "enemies": [], "belt": [], "round": 4, "log": []})
	await _check(ui, "victory")
	# then the same spoils on the floor of the room, whatever room it is (scripts/spoils_view.gd)
	UiStyle.settings["spoils_floor"] = true
	ui.show_reward()
	if ui.spoils == null:
		fails += 1
		print("FAIL victory_floor    the floor of %s did not open" % SpoilsView.room_of(Run.node(Run.r.at)))
	await _check(ui, "victory_floor")
	UiStyle.settings["spoils_floor"] = floor_was
	Run.r.pending = []
	Run.r.outcome = "defeat"
	ui.show_end()
	await _check(ui, "end")
	# the unsealed cards (2026-12-21): the homecoming's two ways on, one card, the next one dealt in, the whole sheet
	var fresh: Array = Data.CARDS.keys().filter(func(k): return String(Data.CARDS[k].get("rarity", "")) == "R" and not String(k).ends_with("+")).slice(0, 17)
	Run.r.new_cards = fresh
	ui.show_end()
	await _check(ui, "end_new_cards")
	ui.show_unlocks(fresh, {}, 0)
	await _check(ui, "unlock_card")
	ui.show_unlocks(fresh, {}, 1, true)
	await _frames(40)
	await _check(ui, "unlock_card_next")
	for pg in 2:
		ui.show_unlock_summary(fresh, {}, pg)
		await _check(ui, "unlock_sheet_%d" % pg)
	ui.show_unlock_summary(fresh.slice(0, 3), {}, 0)
	await _check(ui, "unlock_sheet_three")
	print("FAILS: %d" % fails)
	quit()

func _frames(n: int) -> void:
	for k in n:
		await process_frame

func _check(ui, name: String) -> void:
	await create_timer(0.75).timeout   # the page has settled (it comes in from a few px above), however slow the machine
	await _frames(2)
	var bad := []
	# the map is its own composition: a header strip above a wider chart sheet (rule at x 52 / 1548), with a caption
	# under it; there only the chart's sides are checked, and the header strip is left to its own panel
	safe = Rect2(52.0 + MARGIN, 100.0, 1548.0 - 52.0 - 2.0 * MARGIN, 900.0) if name == "map" else SAFE
	if ui.stall != null or ui.spoils != null:      # the merchant's table and the floor after a fight fill the stage: things may lie anywhere on it, but not over its edge
		safe = Rect2(0, 0, 1600, 1000)
	_walk(ui.screen, bad)
	for b in bad:
		print("FAIL %-16s %s" % [name, b])
	fails += bad.size()
	if bad.is_empty():
		print("ok   %s" % name)
	if out_dir != "":
		root.get_viewport().get_texture().get_image().save_png(out_dir.path_join(name + ".png"))

## Where a label's text is actually inked (its box is often wider than the words), else the control's rect.
func _ink_rect(c: Control) -> Rect2:
	var r := c.get_global_rect()
	if c is Label and (c as Label).autowrap_mode == TextServer.AUTOWRAP_OFF or (c is Label and (c as Label).get_line_count() <= 1):
		var l := c as Label
		var f: Font = l.get_theme_font("font")
		var w: float = min(r.size.x, f.get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x)
		match l.horizontal_alignment:
			HORIZONTAL_ALIGNMENT_CENTER: r = Rect2(r.position.x + (r.size.x - w) / 2.0, r.position.y, w, r.size.y)
			HORIZONTAL_ALIGNMENT_RIGHT: r = Rect2(r.end.x - w, r.position.y, w, r.size.y)
			_: r = Rect2(r.position, Vector2(w, r.size.y))
	return r

func _walk(n: Node, bad: Array) -> void:
	for c in n.get_children():
		if c is CanvasItem and (not (c as CanvasItem).is_visible_in_tree() or (c as CanvasItem).modulate.a < 0.02):
			continue
		if c is Control:
			var ctl := c as Control
			var r := _ink_rect(ctl)
			var full: bool = r.size.x >= 1300.0 or r.size.y >= 820.0   # backdrops, the sheet itself, veils
			var deco: bool = c is TextureRect and String((c as TextureRect).texture.resource_path if (c as TextureRect).texture else "").contains("/map/")   # cartouche, ink emblems
			if safe != SAFE and safe.position.y > 0.0 and (r.position.y < 100.0 or r.position.y > 900.0):
				continue   # the map's header strip and its caption
			if c is Label and r.position.y < 60.0:
				continue   # the writ's own title, set in the cartouche over the rule
			var meaningful: bool = (c is Label and (c as Label).text.strip_edges() != "") or c is BaseButton or (c is TextureRect and not deco) or c is UiCard or c is RichTextLabel
			if not full and meaningful and r.size.x > 2.0 and r.size.y > 2.0 and not safe.grow(0.5).encloses(r):
				var what: String = (c as Label).text.left(28) if c is Label else ((c as Button).text.left(28) if c is Button else c.get_class())
				bad.append("%s at %s (safe %s)" % [what.replace("\n", " "), str(r).replace(" ", ""), str(safe).replace(" ", "")])
				continue   # one report per element: its children share the overflow
			if c is UiCard:
				continue
		_walk(c, bad)
