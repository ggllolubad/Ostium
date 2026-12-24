class_name PatchNotes
extends Control
## Patch notes on a parchment sheet (Cole, 2026-12-03). Two uses: "Patch notes" on the title lists every build
## packed into this exe (res://patch_notes.json, written by tools/patch_notes.py in the playtest workflow), and the
## new-build notice lists what the newer builds on GitHub add, with a Download button.

const NOTES := "res://patch_notes.json"
const SHEET := Vector2(1000, 760)

var on_download := Callable()
var download_label := "Download"

## The builds packed into this exe, newest (this one) first; empty in the editor and local exports.
static func local_builds() -> Array:
	if not FileAccess.file_exists(NOTES):
		return []
	var d = JSON.parse_string(FileAccess.get_file_as_string(NOTES))
	if typeof(d) != TYPE_DICTIONARY or typeof(d.get("builds")) != TYPE_ARRAY:
		return []
	return d.builds

## Which build this is, in one line, for the title screen, the settings sheet and bug reports (2026-12-10):
## "Ostium 0.10.0 · Playtest · 10 Dec 2026 · 858b1c6". The number is the project's version; the date and the short
## commit id come from the notes the playtest workflow packs into each build, so a copy run from the editor or a local
## export says "local build" instead.
static func version_line() -> String:
	var parts := ["Ostium " + String(ProjectSettings.get_setting("application/config/version", ""))]
	parts.append("Demo" if Demo.active() else "Playtest")
	var builds := local_builds()
	if builds.is_empty():
		parts.append("local build")
	else:
		var d := String(builds[0].get("built", "")).split("T")[0].split("-")
		if d.size() == 3:
			var months := ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
			parts.append("%d %s %s" % [int(d[2]), months[clampi(int(d[1]) - 1, 0, 11)], d[0]])
		var c := String(builds[0].get("commit", ""))
		if c != "":
			parts.append(c.substr(0, 7))
	return " \u00b7 ".join(parts)

## The title's Patch Notes page.
static func open_history(host: Control) -> PatchNotes:
	var p := PatchNotes.new()
	host.add_child(p)
	var builds := local_builds()
	p._build("Patch Notes", "What each playtest build brought, newest first.", builds,
		"Patch notes come with the playtest builds downloaded from GitHub." if builds.is_empty() else "", true)
	return p

## The new-build notice: `newer` are the builds published since this one, newest first.
static func open_update(host: Control, newer: Array, mine: String, download: Callable, source := "github") -> PatchNotes:
	var p := PatchNotes.new()
	p.on_download = download
	p.download_label = "Open itch.io" if source == "itch" else "Download"
	host.add_child(p)
	var when := nice_date(String(newer[0].get("built", ""))) if not newer.is_empty() else ""
	var sub := "A newer build of Ostium was published%s." % ((" on " + when) if when != "" else "")
	if mine != "":
		sub += " Yours was built on %s." % nice_date(mine)
	if source == "itch_app":
		sub += " The itch app installs it for you: quit Ostium and update it in the app (a new build can take a few minutes to reach itch). Saves and settings carry over."
	elif source == "itch":
		sub += " Download it again from Ostium's itch.io page, or install Ostium with the itch app and it updates itself. Saves and settings carry over."
	elif OS.has_feature("macos"):
		sub += " Download the new Ostium_mac.zip, quit this one and open the new Ostium.app; saves and settings carry over."
	else:
		sub += " Download the new Ostium.exe, close this one and run the new one; saves and settings carry over."
	p._build("A New Build Awaits", sub, newer, "", false)
	return p

func _build(title: String, sub: String, builds: Array, empty_text: String, history: bool) -> void:
	size = Vector2(1600, 1000)
	z_index = 90
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.62)
	dim.size = size
	Stage.bleed(dim)
	add_child(dim)
	var sheet := Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.size = SHEET
	sheet.position = (size - SHEET) / 2.0
	add_child(sheet)
	_lbl(sheet, title, Vector2(0, 30), Vector2(SHEET.x, 60), 46, UiStyle.font_bl, UiStyle.RED_D)
	_lbl(sheet, sub, Vector2(80, 96), Vector2(SHEET.x - 160, 70), 18, UiStyle.font_it, UiStyle.BROWN)
	var rule := ColorRect.new()
	rule.color = Color(0.17, 0.11, 0.07, 0.35)
	rule.position = Vector2(90, 178)
	rule.size = Vector2(SHEET.x - 180, 1)
	sheet.add_child(rule)
	# the notes: a scrolling column of builds, each a dated heading, its sections in red small caps, then the lines
	var scroll := ScrollContainer.new()
	scroll.position = Vector2(90, 196)
	scroll.size = Vector2(SHEET.x - 170, 430)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sheet.add_child(scroll)
	var r := RichTextLabel.new()
	r.bbcode_enabled = false
	r.fit_content = true
	r.scroll_active = false
	r.selection_enabled = false
	r.custom_minimum_size = Vector2(SHEET.x - 190, 0)
	r.size.x = SHEET.x - 190
	r.mouse_filter = Control.MOUSE_FILTER_PASS
	scroll.add_child(r)
	if builds.is_empty():
		_push(r, UiStyle.font_it, 19, UiStyle.BROWN, empty_text)
	for i in builds.size():
		_write_build(r, builds[i], i == 0 and history)
	# a short list gets a short sheet: everything under the notes comes up to them
	var h := clampf(r.get_content_height() + 14.0, 190.0, 430.0)
	scroll.size.y = h
	sheet.size.y = SHEET.y - (430.0 - h)
	sheet.position.y = (size.y - sheet.size.y) / 2.0
	var by := 652.0 - (430.0 - h)
	# buttons, centred under the notes
	if on_download.is_valid():
		var dl := ShopPanel.make_button(download_label, Vector2(SHEET.x / 2 - 300, by), Vector2(280, 58), _download, 24)
		UiStyle.red_button(dl)
		sheet.add_child(dl)
		var nn := ShopPanel.make_button("Not now", Vector2(SHEET.x / 2 + 20, by), Vector2(280, 58), _close, 24)
		Ink.link(nn, true)
		sheet.add_child(nn)
	else:
		var ok := ShopPanel.make_button("Got it" if not history else "Close", Vector2(SHEET.x / 2 - 140, by), Vector2(280, 58), _close, 24)
		if history:
			Ink.link(ok, true)
		else:
			Ink.banner(ok)
		sheet.add_child(ok)
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 0.45)
	Sfx.play("ui.open")

func _write_build(r: RichTextLabel, b: Dictionary, this_build: bool) -> void:
	var head := nice_time(String(b.get("built", "")))
	if head == "":
		head = "A build"
	_push(r, UiStyle.font_sc, 27, UiStyle.INK, head + ("  ·  this build" if this_build else ""))
	var groups: Array = b.get("groups", [])
	if groups.is_empty():
		_push(r, UiStyle.font_it, 18, UiStyle.BROWN, "Behind-the-scenes fixes and tidying.")
	for g in groups:
		_push(r, UiStyle.font_sc, 20, UiStyle.RED_D, String(g.get("name", "")), 6)
		for it in g.get("items", []):
			r.push_paragraph(HORIZONTAL_ALIGNMENT_LEFT)
			r.push_indent(1)
			r.push_font(UiStyle.font_it, 18)
			r.push_color(UiStyle.INK)
			r.add_text("•  " + String(it))
			r.pop()
			r.pop()
			r.pop()
			r.pop()
			r.newline()
	if int(b.get("more", 0)) > 0:
		_push(r, UiStyle.font_it, 17, UiStyle.BROWN, "...and %d earlier changes." % int(b.more), 4)
	r.add_text("\n")

func _push(r: RichTextLabel, font: FontFile, fs: int, col: Color, text: String, gap_above := 0) -> void:
	if gap_above > 0:
		r.push_font_size(gap_above)
		r.add_text("\n")
		r.pop()
	r.push_font(font, fs)
	r.push_color(col)
	r.add_text(text)
	r.pop()
	r.pop()
	r.newline()

func _download() -> void:
	on_download.call()
	_close()

func _close() -> void:
	Sfx.play("ui.close")
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tw := create_tween()
	tw.tween_property(self, "modulate:a", 0.0, 0.3)
	tw.tween_callback(queue_free)

func _lbl(parent: Control, tx: String, pos: Vector2, sz: Vector2, fs: int, font: FontFile, col: Color) -> Label:
	var l := UiStyle.label(tx, fs, font, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.position = pos
	l.size = sz
	parent.add_child(l)
	return l

## A build's heading: its date and time on the player's clock ("3 December 2026, 14:54"), since several builds can
## land in one day.
static func nice_time(iso: String) -> String:
	if iso.length() < 19:
		return nice_date(iso)
	var unix := Time.get_unix_time_from_datetime_string(iso.substr(0, 19))
	if unix <= 0:
		return nice_date(iso)
	unix += int(Time.get_time_zone_from_system().get("bias", 0)) * 60
	var local := Time.get_datetime_string_from_unix_time(unix)
	return "%s, %s" % [nice_date(local), local.substr(11, 5)]

## "2026-12-03T19:54:33Z" -> "3 December 2026"; anything unreadable -> "".
static func nice_date(iso: String) -> String:
	var p := iso.substr(0, 10).split("-")
	if p.size() != 3 or not p[1].is_valid_int() or not p[2].is_valid_int():
		return ""
	var months := ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
	var m := int(p[1])
	if m < 1 or m > 12:
		return ""
	return "%d %s %s" % [int(p[2]), months[m - 1], p[0]]
