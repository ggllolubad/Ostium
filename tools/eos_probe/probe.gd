extends Control
## Throwaway connection test for Epic Online Services (not part of the game). One player hosts under a name, the
## other finds that name in the list and joins. Success is a message going there and back through Epic's relay.

const BUCKET := "ostium-probe-1"
# public identifiers; the client secret is written into secret.gd by the build and is never committed
const PRODUCT_ID := "a4a80ad8326b46ee888c327fed8409ad"
const SANDBOX_ID := "04eb3cc7b5d8484694b0b57aa5f583a6"
const DEPLOYMENT_ID := "1199b314dc874a6987959db2057943e4"
const CLIENT_ID := "xyza7891Emmg7COjnwGcneMivw41p7dy"

var name_e: LineEdit
var host_b: Button
var find_b: Button
var games: VBoxContainer
var log_l: RichTextLabel

func _ready() -> void:
	var col := VBoxContainer.new()
	col.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 16)
	add_child(col)
	name_e = LineEdit.new()
	name_e.placeholder_text = "Your name"
	name_e.max_length = 18
	col.add_child(name_e)
	host_b = _button(col, "Host", _host)
	find_b = _button(col, "Find games", _find)
	games = VBoxContainer.new()
	col.add_child(games)
	log_l = RichTextLabel.new()
	log_l.size_flags_vertical = Control.SIZE_EXPAND_FILL
	log_l.scroll_following = true
	log_l.selection_enabled = true
	col.add_child(log_l)
	multiplayer.peer_connected.connect(_on_peer)
	multiplayer.peer_disconnected.connect(func(id): _say("Peer %d left." % id))
	HPlatform.operation_failed.connect(func(op, code): _say("FAILED %s: %s" % [op, EOS.result_str(code)]))

func _button(parent: Node, text: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.pressed.connect(cb)
	parent.add_child(b)
	return b

func _say(text: String) -> void:
	log_l.add_text(text + "\n")
	print(text)

func _busy(on: bool) -> void:
	host_b.disabled = on
	find_b.disabled = on

## Platform and anonymous login, once.
func _sign_in() -> bool:
	if name_e.text.strip_edges() == "":
		_say("Type a name first.")
		return false
	name_e.editable = false
	if not HPlatform.is_ready():
		var c := HCredentials.new()
		c.product_name = "Ostium"
		c.product_version = "0.1"
		c.product_id = PRODUCT_ID
		c.sandbox_id = SANDBOX_ID
		c.deployment_id = DEPLOYMENT_ID
		c.client_id = CLIENT_ID
		c.client_secret = load("res://secret.gd").CLIENT_SECRET
		_say("Starting Epic services...")
		if not await HPlatform.setup_eos_async(c):
			return false
		HP2P.set_relay_control(EOS.P2P.RelayControl.ForceRelays)   # never show one player's address to another
		HMultiplayer.transport = HMultiplayer.Transport.EOS
	if HAuth.product_user_id == "":
		_say("Signing in...")
		if not await HAuth.login_anonymous_async(name_e.text.strip_edges()):
			return false
	return true

func _host() -> void:
	_busy(true)
	if await _sign_in():
		var tag := "%s#%04d" % [name_e.text.strip_edges(), randi() % 10000]
		if await HMultiplayer.host_async({bucket_id = BUCKET, max_players = 4, attributes = {host_name = tag}}):
			_say("Hosting as %s. Keep this window open." % tag)
			return
	_busy(false)

func _find() -> void:
	_busy(true)
	if await _sign_in():
		for c in games.get_children():
			c.queue_free()
		var found: Array = await HLobbies.search_by_bucket_id_async(BUCKET)
		_say("Found %d open game(s)." % found.size())
		for lob in found:
			_button(games, "Join " + str(lob.get_attribute_value("host_name", "?")), _join.bind(lob))
	_busy(false)

func _join(lob: HLobby) -> void:
	_busy(true)
	_say("Joining...")
	if await HMultiplayer.join_async(lob):
		_say("Joined.")
	else:
		_busy(false)

func _on_peer(id: int) -> void:
	_say("Peer %d connected." % id)
	if not multiplayer.is_server() and id == 1:
		_ping.rpc_id(1, Time.get_ticks_msec())

@rpc("any_peer", "reliable")
func _ping(sent: int) -> void:
	var from := multiplayer.get_remote_sender_id()
	_say("SUCCESS: message received from peer %d." % from)
	_pong.rpc_id(from, sent)

@rpc("authority", "reliable")
func _pong(sent: int) -> void:
	_say("SUCCESS: round trip %d ms." % (Time.get_ticks_msec() - sent))
