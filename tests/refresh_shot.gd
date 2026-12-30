extends SceneTree
# Screens drawn again in place (2026-12-23): a click must not cut. For each action: the frame before, every frame of the
# passing over, and the screen at rest. Prints, over the parts that end as they began, how far any frame strayed (still:
# 0 is perfect), and the largest share of the whole change that falls in one frame (step: 1.0 is a cut).
# godot --path . --fixed-fps 30 --rendering-driver opengl3 --script res://tests/refresh_shot.gd -- <outdir> [name ...]
const W := 320
const H := 200
var out := ""
var m

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_refresh_%d" % OS.get_process_id()
	var args := OS.get_cmdline_user_args()
	out = args[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.tutor_off = true
	Run.meta.crypt_offered = true
	Run.meta_save()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	m.hub.visible = false
	var ui = m.run_ui
	ui.visible = true
	ui.hub_world = "drowned"
	var want: Array = Array(args.slice(1))
	var go := func(name: String, build: Callable, act: Callable) -> void:
		if not want.is_empty() and not want.has(name):
			return
		build.call()
		await _wait(2.6)
		await _watch(name, act)
	await go.call("prepare_shape", func(): ui.show_prepare(), func(): ui.hub_obj = "road"; ui.show_prepare())
	await go.call("prepare_ruler", func(): ui.hub_obj = "hunt"; ui.show_prepare(), func(): ui.hub_commission = Data.COMMISSIONS.drowned[1].ruler; ui.show_prepare())
	await go.call("prepare_course", func(): ui.show_prepare(), func():
		for h in Run.meta.roster:
			if h.key == "elementalist":
				ui._set_attune(int(h.id), 2))
	ui.hub_commission = Data.COMMISSIONS.drowned[0].ruler
	ui._begin_run()
	await _wait(1.0)
	Run.r.gold = 400
	Run.r.runes = Run.C.runes.keys().slice(0, 2)
	Run.r.heroes[0].hp = int(Run.max_hp(Run.r.heroes[0]) * 0.4)
	Run.r.heroes[1].stress = 80
	Run.r.heroes[0].gear.weapon = {"id": "w_templar_hammer", "runes": []}
	Run.r.stash = [{"id": "a_hauberk", "runes": []}]
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	await go.call("map_scout", func(): ui.show_map(), func(): Run.scout(); ui.show_map())
	await go.call("event_result", func(): ui.show_event(n), func(): ui._resolve_option(n, Run.event_for(n).options[-1]))
	await go.call("merchant_buy", func(): ui.show_merchant(); ui.stall.sit_down(true), func(): ui._buy_supply("food", 10))
	await go.call("merchant_card", func(): ui.show_merchant(); ui.stall.sit_down(true), func(): ui._buy_card(Run.merchant_stock().cards[0]))
	await go.call("waypoint_heal", func(): ui.show_waypoint(), func(): ui._toast(Run.infirmary_heal(Run.r.heroes[0])); ui.show_waypoint())
	await go.call("forge_socket", func(): ui.show_forge(), func(): ui._toast(Run.socket_rune(Run.r.heroes[0], "weapon", Run.r.runes[0])); ui.show_forge())
	await go.call("roster_equip", func(): ui.show_roster(), func(): ui._toast(Run.equip(Run.r.heroes[0], Run.r.stash[0])); ui.show_roster())
	await go.call("strike_tab", func(): ui._pick_removal(50, ui.show_map), func(): ui._pick_removal(50, ui.show_map, 1))
	Run.r.outcome = "victory"
	await go.call("threshold", func(): ui.show_threshold(), func(): ui.thr_shape = "purge"; ui.show_threshold())
	Run.r.outcome = ""
	Run.r.supplies.tools = 2
	n.type = "hidden"
	await go.call("cache_pry", func(): n.erase("cache_spoils"); ui.show_cache(n), func(): ui._cache_pry_cb.call())
	var fresh: Array = Data.CARDS.keys().filter(func(k): return String(Data.CARDS[k].get("rarity", "")) == "R" and not String(k).ends_with("+")).slice(0, 5)
	await go.call("unlock_next", func(): ui.show_unlocks(fresh, {}, 0), func(): ui.show_unlocks(fresh, {}, 1, true))
	SaveIO.remove(Run.meta_path())
	print("PASS refresh")
	quit()

func _wait(s: float) -> void:
	await create_timer(s).timeout

func _grab(big := false) -> Image:
	await RenderingServer.frame_post_draw
	var im := root.get_texture().get_image()
	im.convert(Image.FORMAT_RGB8)
	if not big:
		im.resize(W, H, Image.INTERPOLATE_NEAREST)
	return im

func _watch(name: String, act: Callable) -> void:
	var a := await _grab()
	act.call()
	var fr: Array = []
	for k in 16:
		await process_frame
		fr.append((await _grab()).get_data())
		if k == 5 or (name == "cache_pry" and k == 15):
			(await _grab(true)).save_jpg("%s/%s_mid.jpg" % [out, name], 0.9)
	await _wait(1.0)
	var z := await _grab()
	var A := a.get_data()
	var Z := z.get_data()
	var still := 0
	var stray := 0
	var sum := []
	sum.resize(fr.size())
	sum.fill(0)
	var all := 0
	var ch := 0
	for i in range(0, A.size(), 3):
		var d: int = absi(A[i] - Z[i])
		if d <= 2:
			for f in fr:
				var e: int = maxi(absi(f[i] - A[i]), 0)
				if e > stray:
					stray = e
				if e > 6:
					still += 1
					break
		else:
			all += d
			ch += 1
			for k in fr.size():
				sum[k] += absi(fr[k][i] - Z[i])
	var step := 0.0
	var last := all
	for k in fr.size():
		step = maxf(step, float(last - sum[k]) / maxf(1.0, all))
		last = sum[k]
	print("%-16s changed %5.1f%%  still parts that strayed %d of %d (most %d)  largest step %.2f" % [name, 100.0 * ch / (W * H), still, W * H, stray, step])
