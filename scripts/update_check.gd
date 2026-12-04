extends Node
## New-build notice (Cole, 2026-12-03). The playtest workflow packs res://patch_notes.json into each exe; its first
## build is the exe itself, so its commit stamps the build. On launch this fetches the same file from the latest
## GitHub release; if the newest build there is a different commit, a newer build is out, and the title screen
## shows the notes of every build since this one with a Download button. Exes without the notes (the editor, local
## exports, a future Steam build, which Steam updates itself, and itch-app installs, which the app updates) never check. Offline: nothing shows, nothing waits.

const REMOTE_NOTES := "https://github.com/ggllolubad/ostium/releases/latest/download/patch_notes.json"
const RELEASE_PAGE := "https://github.com/ggllolubad/ostium/releases/latest"

var local := {}     # this exe's own build entry; empty means this exe does not check
var newer := []     # builds published since this one, newest first
var _hub: Node
var _shown := false

func _ready() -> void:
	if OS.has_feature("editor"):
		return
	# installed by the itch app (it leaves a receipt in the install folder): the app updates the game itself.
	# Windows: the folder holds the exe; macOS: it holds Ostium.app, three levels above Contents/MacOS/Ostium
	var exe_dir := OS.get_executable_path().get_base_dir()
	for d in [exe_dir, exe_dir.path_join("../../..").simplify_path()]:
		if FileAccess.file_exists(String(d).path_join(".itch/receipt.json.gz")):
			return
	var mine := PatchNotes.local_builds()
	if mine.is_empty() or String(mine[0].get("commit", "")) == "":
		return
	local = mine[0]
	var http := HTTPRequest.new()
	http.timeout = 10.0
	http.max_redirects = 8   # the download link redirects to GitHub's file host
	add_child(http)
	http.request_completed.connect(_on_reply.bind(http))
	if http.request(REMOTE_NOTES, ["User-Agent: Ostium-game"]) != OK:
		http.queue_free()

func _on_reply(result: int, code: int, _h: PackedStringArray, body: PackedByteArray, http: HTTPRequest) -> void:
	http.queue_free()
	if result != HTTPRequest.RESULT_SUCCESS or code != 200:
		return
	var d = JSON.parse_string(body.get_string_from_utf8())
	if typeof(d) != TYPE_DICTIONARY or typeof(d.get("builds")) != TYPE_ARRAY or d.builds.is_empty():
		return
	var since := []
	for b in d.builds:
		if typeof(b) != TYPE_DICTIONARY:
			continue
		if String(b.get("commit", "")) == String(local.commit):
			break
		since.append(b)
	if since.is_empty():
		return
	newer = since
	_try_show()

## The title screen calls this; the notice shows there once both the title and the answer are in.
func attach(hub: Node) -> void:
	_hub = hub
	_try_show()

func _try_show() -> void:
	if _shown or newer.is_empty() or _hub == null or not is_instance_valid(_hub):
		return
	var host = _hub.get("title_ui")
	if host == null or not is_instance_valid(host) or not host.is_inside_tree():
		return   # already past the title: leave the player be
	_shown = true
	PatchNotes.open_update(host, newer, String(local.get("built", "")), func(): OS.shell_open(RELEASE_PAGE))
