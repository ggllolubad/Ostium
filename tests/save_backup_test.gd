extends SceneTree
# Dated save backups (2026-12-10): a save that reads is copied aside at each launch, and a save that will not read is
# set aside and replaced from the newest backup, with the player told, instead of a new abbey begun in silence.
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func wipe() -> void:
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.meta_path() + ".unreadable")
	for n in SaveIO.backups_of("meta.json"):
		SaveIO.remove(SaveIO.dir.path_join(SaveIO.BACKUPS).path_join(n))
	SaveIO._backed = {}
	Run.save_notice = ""

func scribble() -> void:
	var f := FileAccess.open(Run.meta_path(), FileAccess.WRITE)
	f.store_string("{\"ostia\": 12, \"roster\": [")   # cut off mid-write
	f.close()

func _init() -> void:
	SaveIO.dir = "user://test_saves_backup"
	wipe()
	Run.meta_load()
	Run.meta.ostia = 777
	Run.meta_save()
	ok(SaveIO.backups_of("meta.json").is_empty(), "a first launch with no save makes no backup")

	# ---- the next launch backs the save up, once
	SaveIO._backed = {}
	Run.meta_load()
	Run.meta_load()
	ok(SaveIO.backups_of("meta.json").size() == 1, "a launch copies a save that reads into backups/, once")
	ok(int(SaveIO.read_backup("meta.json").v.get("ostia", 0)) == 777, "the copy holds the save as it stood")

	# ---- a save that will not read is set aside and the backup restored
	scribble()
	SaveIO._backed = {}
	Run.meta_load()
	ok(int(Run.meta.ostia) == 777, "an unreadable save is replaced from the newest backup (ostia %d)" % int(Run.meta.ostia))
	ok(Run.save_notice.contains("restored"), "the player is told what happened")
	ok(FileAccess.file_exists(Run.meta_path() + ".unreadable"), "the unreadable file is kept beside the saves")
	ok(int(SaveIO.read_json(Run.meta_path()).get("ostia", 0)) == 777, "and the save on disk reads again")
	ok(SaveIO.backups_of("meta.json").size() == 1, "the unreadable file was never copied among the backups")

	# ---- with no backup: a new abbey, and the player is still told
	wipe()
	scribble()
	Run.meta_load()
	ok(int(Run.meta.ostia) != 777 and Run.save_notice.contains("no backup"), "with no backup a new abbey begins, and the notice says so")
	ok(FileAccess.file_exists(Run.meta_path() + ".unreadable"), "the unreadable file is still kept")

	# ---- only the newest few are kept
	wipe()
	Run.meta_load()
	Run.meta_save()
	for old in ["20250101_000000", "20250102_000000", "20250103_000000", "20250104_000000"]:
		SaveIO.write_text(SaveIO.dir.path_join(SaveIO.BACKUPS).path_join("meta_%s_launch.json" % old), "{\"ostia\": 1}")
	SaveIO.write_text(SaveIO.dir.path_join(SaveIO.BACKUPS).path_join("meta_20250105_000000_coop.json"), "{\"ostia\": 2}")
	SaveIO.backup("meta.json", "launch", true)
	var left := SaveIO.backups_of("meta.json")
	var launches := left.filter(func(n): return String(n).ends_with("_launch.json"))
	ok(launches.size() == SaveIO.KEEP_BACKUPS and not left.has("meta_20250101_000000_launch.json") and not left.has("meta_20250102_000000_launch.json"), "the newest %d launch backups are kept (%d)" % [SaveIO.KEEP_BACKUPS, launches.size()])
	ok(left.has("meta_20250105_000000_coop.json"), "a co-op backup is not pushed out by launch backups")

	wipe()
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
