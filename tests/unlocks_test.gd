extends SceneTree
# The locked card pool (Cole, 2026-12-09): "in a single fight" tasks keep a best, not a total; a descent won with a path
# opens its locked legendary; the Prior's posting pays only early and steady cards; an older save is checked against
# the pool once; and a co-op guest's own save earns cards from the same counts.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

## The id of the locked card whose task has this text.
func by_text(text: String) -> String:
	for id in Unlocks.tasks():
		if String(Unlocks.tasks()[id].text) == text:
			return id
	return ""

func blank_meta() -> Dictionary:
	return {"ostia": 0, "unlocked": [], "wins": 0, "runs": 0, "cleared": [], "roster": [], "stats": {}, "cards_unlocked": []}

func _init() -> void:
	UiStyle.settings["playtest_all"] = false
	SaveIO.dir = "user://unlocks_test/"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(SaveIO.dir))
	var T := Unlocks.tasks()

	# --- the pool
	ok(T.size() == 389, "389 cards are locked (%d)" % T.size())
	var tiers := {}
	for id in T:
		tiers[T[id].tier] = int(tiers.get(T[id].tier, 0)) + 1
	ok(tiers.keys().size() == 3, "every task has a tier: %s" % str(tiers))
	var all_paths_open := true
	for cls in Data.HEROES:
		for sub in Data.HEROES[cls].get("subclasses", {}):
			var open := 0
			for id in Data.CARDS:
				var c: Dictionary = Data.CARDS[id]
				if c.get("rarity", "") == "L" and c.get("cls", "") == cls and c.get("sub", "") == sub and not id.ends_with("+") and not T.has(id):
					open += 1
			if open != 1:
				all_paths_open = false
				print("     %s has %d open legendaries" % [sub, open])
	ok(all_paths_open, "each path keeps exactly one legendary open for the guardian")

	# --- a fight task keeps the best single fight
	Run.meta = blank_meta()
	Run.r = {}
	var sand := by_text("Apply 30 Hex in a single fight")
	ok(sand != "" and String(T[sand].kind) == "fight", "Running Sand is a single-fight task")
	Unlocks.merge({"status_hex": 20})
	Unlocks.merge({"status_hex": 20})
	ok(Unlocks.stat("status_hex") == 40 and Unlocks.progress(T[sand]) == 20, "two fights of 20 Hex: 40 in all, best 20 (%d)" % Unlocks.progress(T[sand]))
	ok(not Unlocks.check().has(sand), "two fights of 20 Hex do not earn a 30-in-one-fight task")
	Unlocks.merge({"status_hex": 31})
	ok(Unlocks.check().has(sand), "a fight of 31 Hex earns it")

	# --- a descent won with a path opens its locked legendary
	Run.meta = blank_meta()
	var crown := by_text("Win a descent with a Thornguard Bulwark in the company")
	ok(crown != "" and String(Data.CARDS[crown].rarity) == "L", "a Thornguard legendary waits on a Thornguard descent")
	ok(Unlocks.is_locked(crown), "it starts locked")
	Unlocks.add("pathruns_ironwarden")
	ok(not Unlocks.check().has(crown), "an Ironwarden win does not open it")
	Unlocks.add("pathruns_thornguard")
	ok(Unlocks.check().has(crown) and not Unlocks.is_locked(crown), "a Thornguard win opens it")

	# --- the Prior's posting: early and steady cards of the company's callings, no legendaries
	Run.meta = blank_meta()
	var pool := Unlocks.posting_pool([{"key": "duelist"}, {"key": "oracle"}])
	var clean := not pool.is_empty()
	for id in pool:
		if not String(T[id].tier) in ["early", "progress"] or String(Data.CARDS[id].rarity) == "L" or not String(T[id].cls) in ["duelist", "oracle"]:
			clean = false
			print("     the posting could pay %s (%s, %s)" % [id, T[id].tier, Data.CARDS[id].rarity])
	ok(clean, "the posting pays only locked early and steady Duelist and Oracle cards (%d)" % pool.size())

	# --- an older save is checked against the pool once, and what it earned waits for the unlock screen
	var old := blank_meta()
	old.version = 2
	old.stats = {"status_bleed": 100}
	SaveIO.write_json(Run.meta_path(), old)
	Run.guest = false
	Run.meta_load()
	var cup := by_text("Apply 30 Bleed to foes")
	var saw := by_text("Apply 900 Bleed to foes")
	ok(int(Run.meta.version) == Run.SAVE_VERSION and not Run.meta.has("unlock_recheck"), "the save is brought to version %d" % Run.SAVE_VERSION)
	ok(Run.meta.cards_unlocked.has(cup) and Run.meta.get("pending_unlocks", []).has(cup), "100 Bleed already applied opens Blood Cup at once")
	ok(Unlocks.is_locked(saw), "900 Bleed stays locked")
	Run.meta_load()
	ok(Run.meta.get("pending_unlocks", []).count(cup) == 1, "loading again does not check twice")
	var pend := Unlocks.take_pending()
	ok(pend.has(cup) and not Run.meta.has("pending_unlocks"), "the waiting cards are handed over once")

	# --- co-op: a guest's own save earns from the same counts
	var own := blank_meta()
	own.version = Run.SAVE_VERSION
	Run.meta = blank_meta()   # the host's abbey, as sent
	Unlocks.own = own
	Run.guest = true
	Unlocks.merge({"status_bleed": 40})
	ok(Unlocks.stat("status_bleed") == 40 and Unlocks.stat("status_bleed", Unlocks.own) == 40, "a count lands in the host's abbey and the guest's own save")
	var host_new := Unlocks.check()
	ok(host_new.has(cup), "the host's abbey earns Blood Cup")
	ok(Unlocks.own.cards_unlocked.has(cup) and Unlocks.own.get("pending_unlocks", []).has(cup), "so does the guest's own save, waiting for its own unlock screen")
	var on_disk := SaveIO.read_json(Run.meta_path())
	ok(on_disk.get("cards_unlocked", []).has(cup) and on_disk.get("pending_unlocks", []).has(cup), "the guest's own save is written to its file")
	Run.guest = false
	Unlocks.own = {}

	DirAccess.remove_absolute(ProjectSettings.globalize_path(Run.meta_path()))
	print("unlocks: %s" % ("all passed" if fails == 0 else "%d failed" % fails))
	quit(1 if fails > 0 else 0)
