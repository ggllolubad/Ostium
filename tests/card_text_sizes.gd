extends SceneTree
# How large each card's words come out: the size its rules are set in (15 down to 10 stage px on a card 186 wide), read
# off the card itself. godot --headless --path . --script res://tests/card_text_sizes.gd -- <out.tsv>
# On a 1280 x 800 window a stage px is 0.8 of a screen px, so a card shown at scale s has letters size * s * 0.8.
func _initialize() -> void:
	UiStyle.load_fonts()
	await process_frame
	var f := FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
	f.store_line("card\tname\tcalling\trarity\trules\tline\tname_size\tletters\tflavour_kept")
	var holder := Control.new()
	root.add_child(holder)
	for id in Data.CARDS:
		var c: Dictionary = Data.CARDS[id]
		var cv := UiCard.new()
		cv.setup(null, -1, -1, id)
		var rules := 0
		var line := 0
		var labels: Array = cv._vbox.find_children("*", "Label", true, false)
		for r in cv._vbox.get_children():
			if r is RichTextLabel:
				rules = r.get_theme_font_size("normal_font_size")
		var sizes: Array = labels.map(func(l): return l.get_theme_font_size("font_size"))
		var flav: bool = String(c.get("flavour", "")) == "" or labels.any(func(l): return l.text == String(c.get("flavour", "")))
		f.store_line("\t".join([id, c.name, c.get("cls", ""), c.get("rarity", ""), str(rules), str(sizes[2] if sizes.size() > 2 else 0), str(sizes[1] if sizes.size() > 1 else 0), str(String(c.text).length()), str(flav)]))
		cv.free()
	f.close()
	quit()
