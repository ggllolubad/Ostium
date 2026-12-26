class_name EpicLink
extends Node
## Co-op by name instead of by address (Cole, 2026-12-26), over Epic Online Services. A host's open gate is a lobby at
## Epic that carries the host's name tag (Cole#4821); a companion who knows the tag finds the lobby and walks in. All
## traffic goes through Epic's relay, so no player ever sees another's address, no port is opened, and nobody needs an
## Epic account (this computer signs in as itself).
##
## The plugin that talks to Epic is put into a build by tools/eos/install.py and is not in the repository, so nothing
## here may name its classes: its autoloads are looked up by path, and `available()` is false without them. Co-op by
## address (ENet, scripts/coop.gd) works either way.

signal cut_off(text: String)     # the line went down by itself: not by our own leaving

const ADDON := "res://addons/epic-online-services-godot/"
const SECRET := "res://addons/epic_secret.gd"
# public identifiers of the game at Epic; the client secret comes with the build
const PRODUCT_ID := "a4a80ad8326b46ee888c327fed8409ad"
const SANDBOX_ID := "04eb3cc7b5d8484694b0b57aa5f583a6"
const DEPLOYMENT_ID := "1199b314dc874a6987959db2057943e4"
const CLIENT_ID := "xyza7891Emmg7COjnwGcneMivw41p7dy"
const BUCKET := "ostium-1"       # a new number here would keep old and new games from ever finding each other
const FORCE_RELAYS := 2          # EOS.P2P.RelayControl.ForceRelays
const TRANSPORT_EOS := 1         # HMultiplayer.Transport.EOS

var last_code := ""              # Epic's own word for the last failure, for bug reports
var _signing := false
signal _signed

static var test_there := false   # tests and pictures: as if the plugin were in

static func available() -> bool:
	if test_there:
		return true
	var t := Engine.get_main_loop() as SceneTree
	return t != null and t.root.has_node("HMultiplayer") and t.root.get_node("HMultiplayer").has_method("host_async") \
		and ClassDB.class_exists("IEOS") and ResourceLoader.exists(SECRET)

func _n(autoload: String) -> Node:
	return get_tree().root.get_node(autoload)

func signed_in() -> bool:
	return available() and _n("HPlatform").is_ready() and _n("HAuth").is_logged_in()

## Signs this computer in, once a session. "" when it worked, else what to tell the player.
func sign_in(name: String) -> String:
	if not available():
		return "This copy of the game can only join by address."
	if _signing:
		await _signed
	if signed_in():
		return ""
	_signing = true
	var ok := true
	if not _n("HPlatform").is_ready():
		var c = load(ADDON + "heos/hcredentials.gd").new()
		c.product_name = "Ostium"
		c.product_version = String(ProjectSettings.get_setting("application/config/version", "0"))
		c.product_id = PRODUCT_ID
		c.sandbox_id = SANDBOX_ID
		c.deployment_id = DEPLOYMENT_ID
		c.client_id = CLIENT_ID
		c.client_secret = load(SECRET).CLIENT_SECRET
		ok = await _n("HPlatform").setup_eos_async(c)
		if ok:
			_n("HP2P").set_relay_control(FORCE_RELAYS)
			_n("HMultiplayer").transport = TRANSPORT_EOS
			_n("HMultiplayer").join_timeout = 240.0   # the host may be asked first; scripts/coop.gd ends a knock that nobody answers
			_n("HMultiplayer").ended.connect(_on_ended)
	if ok and not _n("HAuth").is_logged_in():
		ok = await _n("HAuth").login_anonymous_async(name if name != "" else "Player")
	_signing = false
	_signed.emit()
	return "" if ok else _why("HAuth", "Epic's servers could not be reached. Check the internet connection, or play by address.")

## The four figures after a player's name: always the same on one computer, whatever name is typed before them.
func figures() -> String:
	return figures_of(String(_n("HAuth").product_user_id)) if signed_in() else ""

static func figures_of(id: String) -> String:
	return "%04d" % (id.sha256_text().substr(0, 8).hex_to_int() % 10000)

func tag(name: String) -> String:
	var f := figures()
	return "%s#%s" % [name, f] if f != "" else ""

## A tag as it is typed, or "" if it is none: "nell # 0412" and "Nell#0412" are the same.
static func plain_tag(typed: String) -> String:
	var at := typed.rfind("#")
	if at < 1:
		return ""
	var name := " ".join(typed.substr(0, at).to_lower().split(" ", false))
	var f := typed.substr(at + 1).strip_edges()
	return "%s#%s" % [name, f] if name != "" and f.length() == 4 and f.is_valid_int() and not f.contains("-") and not f.contains("+") else ""

## Opens a lobby under this name tag. `build` is the host's game version (Coop.build()).
func host(name: String, build: Dictionary, places: int, open: bool) -> String:
	_n("HMultiplayer").display_name = name
	var ok: bool = await _n("HMultiplayer").host_async({"bucket_id": BUCKET, "max_players": places, "attributes": {
		"tag": plain_tag(tag(name)), "shown": tag(name), "host": name, "build": String(build.commit), "built": String(build.built),
		"open": "yes" if open else "no", "below": "no", "shut": "no"}})
	return "" if ok else _why("HMultiplayer", "Epic's servers did not open the gate. Try again in a moment, or play by address.")

## The host's gate has changed: open or private, shut to newcomers for now, the company below, how many places.
func describe(open: bool, shut: bool, below: bool, places: int) -> void:
	var l = _n("HMultiplayer").lobby if available() else null
	if l != null:
		l.set_attribute("open", "yes" if open else "no")
		l.set_attribute("below", "yes" if below else "no")
		l.set_attribute("shut", "yes" if shut else "no")
		l.max_members = maxi(places, l.members.size())
		await l.update_async()

## The open gates under a name tag: {"err", "lobbies"}. Usually one; a host whose game crashed can leave an old one
## standing for a short while.
func find(typed: String) -> Dictionary:
	var t := plain_tag(typed)
	if t == "":
		return {"err": "A name tag is a name and four figures, like Nell#0412.", "lobbies": []}
	var f := await _search([{"key": "tag", "value": t}])
	if f.err == "" and f.lobbies.is_empty():   # a gate opened this very moment takes Epic a second or two to list
		await get_tree().create_timer(2.0, true, false, true).timeout
		f = await _search([{"key": "tag", "value": t}])
	if f.err == "" and f.lobbies.is_empty():
		f.err = "No gate stands open under %s. Check the tag, and that they have opened their abbey." % typed.strip_edges()
	return f

func _search(filters: Array) -> Dictionary:
	var all := [{"key": "bucket", "value": BUCKET}]
	all.append_array(filters)
	var found: Array = await _n("HLobbies").search_by_attribute_async(all)
	if int(_n("HLobbies").last_result) != 0:
		return {"err": _why("HLobbies", "Epic's servers did not answer. Try again in a moment."), "lobbies": []}
	return {"err": "", "lobbies": found}

const ANY_OF := 7                # EOS.ComparisonOp.AnyOf: the value is a list, parted by semicolons

## For the lists on the "Play together" sheet: {"err", "mates": {plain tag: lobby}, "open": [lobby]}. `tags`: the companions'.
func browse(tags: Array) -> Dictionary:
	var o := {"err": "", "mates": {}, "open": []}
	var plain := tags.map(func(t): return plain_tag(String(t))).filter(func(t): return t != "")
	if not plain.is_empty():
		var f := await _search([{"key": "tag", "value": ";".join(plain), "comparison": ANY_OF}])
		o.err = f.err
		for l in f.lobbies:
			o.mates[plain_tag(tag_of(l))] = l
	if o.err == "":
		var g := await _search([{"key": "open", "value": "yes"}])
		o.err = g.err
		o.open = g.lobbies.filter(func(l): return String(l.owner_product_user_id) != String(_n("HAuth").product_user_id) and not o.mates.has(plain_tag(tag_of(l))))
	return o

static func host_of(lobby) -> String:
	return Coop.clean_name(String(lobby.get_attribute_value("host", "")))

## The tag as its host writes it. What another player's game says about itself is never shown unchecked.
static func tag_of(lobby) -> String:
	var t := String(lobby.get_attribute_value("shown", ""))
	return "%s#%s" % [Coop.clean_name(t.substr(0, t.rfind("#"))), t.right(4)] if plain_tag(t) != "" else ""

static func is_open(lobby) -> bool:
	return String(lobby.get_attribute_value("open", "no")) == "yes"

static func is_below(lobby) -> bool:
	return String(lobby.get_attribute_value("below", "no")) == "yes"

## Takes nobody new until the company is home.
static func is_shut(lobby) -> bool:
	return String(lobby.get_attribute_value("shut", "no")) == "yes"

static func players_in(lobby) -> int:
	return maxi(1, int(lobby.max_members) - int(lobby.open_slots))

## Epic's id of the computer behind a peer; "" when it cannot be told.
func id_of(peer: MultiplayerPeer, id: int) -> String:
	return String(peer.get_peer_user_id(id)) if peer != null and peer.has_method("get_peer_user_id") else ""

## The build a found gate's host plays: {"commit", "built"}.
static func build_of(lobby) -> Dictionary:
	return {"commit": String(lobby.get_attribute_value("build", "")), "built": String(lobby.get_attribute_value("built", ""))}

static func full(lobby) -> bool:
	return int(lobby.open_slots) <= 0

func join(lobby, name: String) -> String:
	_n("HMultiplayer").display_name = name
	var ok: bool = await _n("HMultiplayer").join_async(lobby)
	return "" if ok else _why("HMultiplayer", "The gate is there, but nobody answered. Try again in a moment.")

## Ends the game at Epic, or stops an attempt still under way. The connection closes at once; the lobby a moment later.
func leave() -> void:
	if available():
		var m := _n("HMultiplayer")
		if m.is_active() or m._starting:
			await m.leave_async()

func _on_ended(reason: int) -> void:
	if reason != 0:   # EndReason.LEFT is our own doing
		cut_off.emit("The line to your companions was lost.")

func _why(autoload: String, plain: String) -> String:
	last_code = String(load(ADDON + "eos.gd").result_str(_n(autoload).last_result))
	push_warning("co-op: Epic says %s" % last_code)
	return plain
