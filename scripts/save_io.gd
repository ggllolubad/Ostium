class_name SaveIO
extends RefCounted
## Crash-safe save files. A write goes to <path>.tmp first and is checked; the old file is kept as <path>.bak until
## the new one is in place, so a crash or a full disk mid-write never leaves a half-written save. Reads fall back to
## the .bak (or a finished .tmp) when the main file is missing or will not parse.

## Every save path is relative to this folder. Tests point it somewhere else so they never touch a player's saves.
## Exported Windows and Mac builds move it to a named Ostium folder on first use (see _settle).
static var dir := "user://"
static var _settled := false

## The files that make up a player's saves (each may have .bak / .tmp beside it).
const FILES := ["meta.json", "run.json", "settings.json"]

static func path(file: String) -> String:
	if not _settled:
		_settle()
	return dir.path_join(file)

## The save folder as a real path on disk, for showing it to the player.
static func folder() -> String:
	if not _settled:
		_settle()
	var p := ProjectSettings.globalize_path(dir)
	return p.replace("/", "\\") if OS.has_feature("windows") else p

## Saves live where players look for them (Cole, 2026-12-03): %USERPROFILE%\Saved Games\Ostium, the Windows folder
## for game saves, instead of AppData\Roaming\Godot\app_userdata\Ostium. The first time, saves are copied over from
## the old folder (left there untouched as a backup). On a Mac the same goes for ~/Library/Application Support/Ostium.
## Only exported Windows and Mac builds move; the editor and tests keep
## user://, and a folder that cannot be made or written keeps user:// too.
static func _settle() -> void:
	_settled = true
	if dir != "user://" or not OS.has_feature("template"):
		return
	var target := ""
	if OS.has_feature("windows") and OS.get_environment("USERPROFILE") != "":
		target = OS.get_environment("USERPROFILE").path_join("Saved Games").path_join("Ostium")
	elif OS.has_feature("macos") and OS.get_environment("HOME") != "":
		target = OS.get_environment("HOME").path_join("Library/Application Support/Ostium")   # the Mac's place for app data
	if target == "":
		return
	if not DirAccess.dir_exists_absolute(target) and DirAccess.make_dir_recursive_absolute(target) != OK:
		return
	var probe := target.path_join(".write_test")
	var f := FileAccess.open(probe, FileAccess.WRITE)
	if f == null:
		return
	f.close()
	DirAccess.remove_absolute(probe)
	var fresh := true
	for n in FILES:
		if exists(target.path_join(n)):
			fresh = false
	if fresh:   # first run here: bring the whole set over, so a run never pairs with someone else's progress
		for n in FILES:
			for ext in ["", ".bak", ".tmp"]:
				var old := ProjectSettings.globalize_path("user://" + n + ext)
				if FileAccess.file_exists(old):
					DirAccess.copy_absolute(old, target.path_join(n + ext))
	dir = target

## Writes text atomically. Returns false (and logs why) if any step fails; the previous file is then left intact.
static func write_text(p: String, text: String) -> bool:
	var base := p.get_base_dir()
	if base != "" and not DirAccess.dir_exists_absolute(base):
		DirAccess.make_dir_recursive_absolute(base)
	var tmp := p + ".tmp"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		push_error("SaveIO: cannot open %s for writing (%s)" % [tmp, error_string(FileAccess.get_open_error())])
		return false
	f.store_string(text)
	f.flush()
	var werr := f.get_error()
	f.close()
	if werr != OK:
		push_error("SaveIO: writing %s failed (%s)" % [tmp, error_string(werr)])
		DirAccess.remove_absolute(_abs(tmp))
		return false
	# the write must read back whole before it replaces anything
	if FileAccess.get_file_as_string(tmp) != text:
		push_error("SaveIO: %s did not read back intact" % tmp)
		DirAccess.remove_absolute(_abs(tmp))
		return false
	var bak := p + ".bak"
	if FileAccess.file_exists(p):
		if FileAccess.file_exists(bak):
			DirAccess.remove_absolute(_abs(bak))
		if DirAccess.rename_absolute(_abs(p), _abs(bak)) != OK:
			push_error("SaveIO: cannot set aside %s" % p)
			DirAccess.remove_absolute(_abs(tmp))
			return false
	if DirAccess.rename_absolute(_abs(tmp), _abs(p)) != OK:
		push_error("SaveIO: cannot move %s into place" % tmp)
		if FileAccess.file_exists(bak) and not FileAccess.file_exists(p):
			DirAccess.rename_absolute(_abs(bak), _abs(p))
		return false
	if FileAccess.file_exists(bak):
		DirAccess.remove_absolute(_abs(bak))
	return true

# ------------------------------------------------------------------ dated backups (2026-12-10)
## write_text keeps the old file only until the new one is in place, so a save damaged later (a disk fault, a sync
## tool, a hand edit) had nothing behind it, and a save that would not read was silently replaced by a new abbey.
## A save that reads whole is now copied into backups/ under a dated name at each launch (and when a co-op gate
## opens); the newest KEEP_BACKUPS of each kind are kept.
const BACKUPS := "backups"
const KEEP_BACKUPS := 3
static var _backed := {}

static func backup(file: String, tag := "launch", again := false) -> void:
	var src := path(file)
	var key := src + "|" + tag
	if (_backed.has(key) and not again) or not FileAccess.file_exists(src):
		return
	_backed[key] = true
	var text := FileAccess.get_file_as_string(src)
	if typeof(JSON.parse_string(text)) != TYPE_DICTIONARY:
		return   # never set an unreadable file among the good backups
	var stamp := Time.get_datetime_string_from_system(false, false).replace("-", "").replace(":", "").replace("T", "_")
	write_text(dir.path_join(BACKUPS).path_join("%s_%s_%s.json" % [file.get_basename(), stamp, tag]), text)
	var mine := backups_of(file).filter(func(n): return String(n).ends_with("_%s.json" % tag))
	for n in mine.slice(KEEP_BACKUPS):
		remove(dir.path_join(BACKUPS).path_join(n))

## The backups of a save file, newest first (their names sort by date).
static func backups_of(file: String) -> Array:
	var out := []
	var d := dir.path_join(BACKUPS)
	if not DirAccess.dir_exists_absolute(_abs(d)):
		return out
	for n in DirAccess.get_files_at(d):
		if n.begins_with(file.get_basename() + "_") and n.ends_with(".json"):
			out.append(n)
	out.sort()
	out.reverse()
	return out

## The newest backup of a save file that still reads: {v: its contents, name: the backup's file name}, or {} if none.
static func read_backup(file: String) -> Dictionary:
	for n in backups_of(file):
		var v = JSON.parse_string(FileAccess.get_file_as_string(dir.path_join(BACKUPS).path_join(n)))
		if typeof(v) == TYPE_DICTIONARY and not v.is_empty():
			return {"v": v, "name": n}
	return {}

## Moves a save that will not read out of the way (as <file>.unreadable) so nothing writes over it, and clears the
## leftovers beside it. Returns false if there was nothing to move.
static func set_aside(p: String) -> bool:
	var moved := false
	for cand in [p, p + ".bak", p + ".tmp"]:
		if not FileAccess.file_exists(cand):
			continue
		if not moved:
			var dest := p + ".unreadable"
			if FileAccess.file_exists(dest):
				DirAccess.remove_absolute(_abs(dest))
			moved = DirAccess.rename_absolute(_abs(cand), _abs(dest)) == OK
		if FileAccess.file_exists(cand):
			DirAccess.remove_absolute(_abs(cand))
	return moved

static func write_json(p: String, v: Variant) -> bool:
	return write_text(p, JSON.stringify(v))

## Reads a JSON dictionary, trying the file, then its .bak, then a finished .tmp. Returns {} if none parse.
static func read_json(p: String) -> Dictionary:
	for cand in [p, p + ".bak", p + ".tmp"]:
		if not FileAccess.file_exists(cand):
			continue
		var v = JSON.parse_string(FileAccess.get_file_as_string(cand))
		if typeof(v) == TYPE_DICTIONARY:
			if cand != p:
				push_warning("SaveIO: %s was unreadable; recovered from %s" % [p, cand])
			return v
	return {}

static func exists(p: String) -> bool:
	return FileAccess.file_exists(p) or FileAccess.file_exists(p + ".bak") or FileAccess.file_exists(p + ".tmp")

## Deletes a save and any leftovers beside it.
static func remove(p: String) -> void:
	for cand in [p, p + ".bak", p + ".tmp"]:
		if FileAccess.file_exists(cand):
			DirAccess.remove_absolute(_abs(cand))

## Packs any Variant (int keys, typed numbers and all) into a string that survives a JSON save exactly.
## Objects are never encoded or decoded.
static func pack(v: Variant) -> String:
	return Marshalls.raw_to_base64(var_to_bytes(v))

static func unpack(s: String) -> Variant:
	if s == "":
		return null
	var raw := Marshalls.base64_to_raw(s)
	if raw.is_empty():
		return null
	return bytes_to_var(raw)

static func _abs(p: String) -> String:
	return ProjectSettings.globalize_path(p)

