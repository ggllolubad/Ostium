class_name Data
extends RefCounted
## Static content for the combat slice: elements, heroes, cards, enemies, encounters.

const ELEMENTS := ["fire", "frost", "lightning", "water", "toxin", "void"]
const ELEMENT_STATUS := {"fire": "Burn", "frost": "Weaken", "lightning": "Static", "water": "Soak", "toxin": "Toxin", "void": "Erode"}
const ELEMENT_COLOR := {
	"fire": Color("c4573f"), "frost": Color("5a78a6"), "lightning": Color("5546c0"),
	"water": Color("3f6fa0"), "toxin": Color("62804f"), "void": Color("6d5a8a"), "physical": Color("6f5036"),
}

# Conjunction table keyed by sorted pair "a+b" (alphabetical).
const REACTIONS := {
	"fire+frost": {"name": "Thermal Shock", "desc": "Shatters the target's Armor plating at once (none left this round, so every hit after goes straight through) and lowers its Armor, then deals damage."},
	"fire+lightning": {"name": "Plasma", "desc": "Heavy damage; splashes Burn to adjacent ranks."},
	"fire+water": {"name": "Scald", "desc": "Damage and Vulnerable for 1 round."},
	"fire+toxin": {"name": "Combust", "desc": "Toxin detonates as damage."},
	"fire+void": {"name": "Hollow Flame", "desc": "Adds Burn and leaves the target Hollow: its Burn stops fading."},
	"frost+lightning": {"name": "Lockdown", "desc": "Target's action is delayed to the end of the queue."},
	"frost+water": {"name": "Freeze", "desc": "Target loses its next turn. The first physical hit on it shatters for bonus damage."},
	"frost+toxin": {"name": "Cryo-rot", "desc": "Max HP reduced for the fight."},
	"frost+void": {"name": "Absolute Zero", "desc": "Executes a weakened foe. On anyone else it deals damage, and on a hero twice as much."},
	"lightning+water": {"name": "Electrocute", "desc": "Damage chains to every Soaked unit."},
	"lightning+toxin": {"name": "Neurotoxin", "desc": "Target's next action loses its secondary effects."},
	"lightning+void": {"name": "Discharge", "desc": "Heavy damage past Block (Armor still soaks it)."},
	"toxin+water": {"name": "Toxic Pool", "desc": "Rank hazard: 1 Toxin to its occupant each round for 3 rounds."},
	"void+water": {"name": "Drown", "desc": "Silence: next action is only a basic attack (Tenacity turns it away). Heroes take stress."},
	"toxin+void": {"name": "Blight", "desc": "No healing or Block for 2 rounds (heroes: no healing)."},
}

const KEYWORDS := {
	"Temporary": "Gone once played, or at the end of the round if it is not.",
	"Thrift": "Each Thrift makes this hero's next card cost 1 less vigour (never below 0).",
	"Bank": "Vigour left unspent this round, up to the number given, carries over to next round.",
	"Handoff": "This card is played straight after a card from a different hero in the Ordo.",
	"Vigour": "The company's shared energy for the round. Cards spend it when the Ordo is set.",
	"Block": "Absorbs physical damage only. A hero's Block clears at the start of each round, a foe's when it next acts, unless Fortified.",
	"Armor": "Plating that soaks 3 damage per point from anything: physical, magical and courses alike. Refills at the start of each round.",
	"Ward": "Negates the next N course stacks as they land. Does not stop damage.",
	"Conjunction": "Two different elements meeting on one target. Each pair has its own effect (Thermal Shock, Plasma, Freeze...).",
	"Resist": "Resistant foes take half the stacks of that element (rounded down) and halve Conjunctions with it. Physical resistance cuts physical hits by 30%.",
	"Weak": "Weak foes take 50% more stacks of that element, Conjunctions with it are 50% stronger, and physical weakness adds 30% to physical hits.",
	"Immune": "Immune foes ignore that element entirely.",
	"Stable": "Element stacks pile up. Forms a Conjunction only with a Volatile course.",
	"Volatile": "On hit, forms a Conjunction at once with every other element on the target. If there is none, it stays Volatile until the round ends: the next different course to land there sets off their Conjunction. After that it is Stable.",
	"Burn": "Fire. Takes damage equal to stacks at the start of its turn (less any Soak). Goes past Block; Armor soaks it.",
	"Weaken": "Frost. Each stack reduces this unit's hit damage by 1.",
	"Static": "Lightning. Takes damage equal to stacks whenever it acts. Goes past Block; Armor soaks it.",
	"Soak": "Water. Each stack takes 1 off the bearer's Burn; feeds Conjunctions.",
	"Toxin": "Reduces healing received and Armor by its stacks.",
	"Erode": "Void. Reduces Block and Ward gained by its stacks.",
	"Bleed": "Takes damage equal to stacks at the start of its turn, then -1. Nothing stops it.",
	"Stun": "Skips its next action. Grants Tenacity after.",
	"Tenacity": "Cannot be Stunned, Frozen, Drowned or Delayed until the end of its next round. Gained by any hero or foe that loses its turn to Stun or Freeze, by a foe whose action is lost to Drown, and by a foe that is Delayed.",
	"Mark": "On a foe: mark cards do more to it. On a hero: a foe has singled them out, and its marked strikes go to them or hit them harder. Wears off by 1 each round.",
	"Vulnerable": "Takes 50% more damage.",
	"Might": "Each stack adds 1 damage to hits.",
	"Enrage": "A fight that runs long turns against the company: from round 10 (round 15 against a midpoint guardian or a ruler) every foe gains 1 Might at the start of each round.",
	"Focus": "Each stack adds 1 to the next element application, then is spent.",
	"Momentum": "Gained when the same hero acts twice in a row. Spent by finishers. Loses 1 each round end; at most 12.",
	"Riposte": "When hit by an attack, strike back for its stacks; -1 per trigger.",
	"Taunt": "Enemy single-target attacks must target this hero.",
	"Guard": "Attacks aimed at the guarded ally hit the guardian instead.",
	"Prime": "Adds to every number on the next card in the Ordo, whichever hero plays it: each hit, Block, healing, course stacks, a Conjoin and an Execute. Hex, Bleed and other statuses are not raised.",
	"Echo": "Replays at half power at the end of your plan.",
	"Sly": "If this hero takes no action this round, it plays for free at the end of the Ordo, at the foremost foe it can reach.",
	"Laid Open": "The next hero action against this foe this round resolves twice.",
	"Telltale": "This round, every hero hit on this foe applies 1 Bleed to it.",
	"Exhaust": "Removed for the rest of the fight when played.",
	"Retain": "Stays in hand at round end.",
	"Basic": "A plain starting card. When this hero takes a card from the spoils, it can replace a Basic card instead of joining the deck.",
	"Offer": "Pay this card's vigour, or instead give up that many other cards from the same hero's hand. Cards given up are exhausted unplayed. A hero cannot Offer if it would leave fewer than 6 cards in their deck.",
	"Wake": "Costs 1 less for each card exhausted before it in this Ordo, by any hero. At most 2 less.",
	"Kindled": "Plays only if a card has been exhausted before it in this Ordo, by any hero. Otherwise it fizzles.",
	"Death's Door": "At 0 HP. Each further loss of HP spends 1 Grit, whether from a hit or from a tick of Burn, Bleed or Static; at 0 Grit the next is fatal.",
	"Grit": "Hits a hero can survive at Death's Door. Refreshes each fight.",
	"Thorns": "An attacker takes this much damage each time it hits. Halves at round end.",
	"Fortify": "Block is kept one more round instead of clearing (a hero's clears at the start of the round, a foe's when it next acts).",
	"Tithe": "The Vessel's calling: whenever another hero lays a course on a foe, the Vessel holds 1 stack of it.",
	"Anchor": "Cannot be moved while Anchor lasts.",
	"Dodge": "Avoids the next hit. Each stack is one hit; clears at round end.",
	"Attuned": "The Elementalist's current course. Attuned cards apply it.",
	"Hex": "Deals 1 less damage per 2 Hex. Never fades. Hexweaver cards spend it.",
	"Doom": "Never fades. Every execute check treats this foe's HP as lower by its Doom. Before the foes act, if Doom meets its HP, it dies (a ruler drops to its next phase).",
	"Execute": "A foe at that much HP or less dies. A ruler with phases left drops to its next phase instead.",
	"Scars": "HP this hero has lost this fight. Healing does not lower it.",
	"Shatter": "The first physical hit on a Frozen unit deals bonus damage. A frozen foe still loses its turn; a frozen hero is freed.",
	"Finisher": "Spends all your Momentum for its effect.",
	"Follow-up": "Happens only if this card strikes the same target as the action just before it in the Ordo, whichever hero played that one.",
	"Conjoin": "One Stable stack on the target turns Volatile, so its Conjunctions happen now.",
	"Spectrum": "The number of different courses on a unit.",
	"Ailment": "Any harmful status or course stack on a hero.",
	"Fresh": "A brewed or refilled flask. It spoils when the fight ends.",
	"Dosed": "Its bonus applies if any hero has used a flask this round before it resolves.",
	"Omen": "The Augur's stored foresight, spent by Fulfil cards.",
	"Rite": "Sets a lasting effect for the rest of the fight. Exhausts.",
	"Delay": "The foe's action is put off to the next round, when it comes on top of that round's own action: Delay buys time and never takes a blow away. A Delayed foe gains Tenacity.",
	"Swarm": "Takes half damage from single-target hits and 50% more from hits on every foe.",
	"Charge": "A visible count building toward something. Watch the intent.",
	"Flask": "A belt item. Costs no vigour; the hero in rank I uses it, one flask a round. Used up when played.",
	"Regen": "Heals its stacks at the end of the round, then -1.",
	"Empower": "The next hit deals that much more, then it is spent.",
	"Lockdown": "This hero's cards resolve last in the Ordo while it lasts; -1 each round.",
	"Blight": "No healing while it lasts (a foe gains no Block either); -1 each round.",
	"Push": "Moves the target back that many ranks.",
	"Span": "The Pursuivant loads his crossbow: his bow becomes Spanned. A bow holds one Span; spanning it again does nothing unless the card says so.",
	"Spanned": "The Pursuivant's crossbow is loaded. It stays loaded across rounds until a Shot uses it or the fight ends.",
	"Shot": "Needs the bow Spanned when it resolves in the Ordo, and uses the Span. A Span earlier in the same Ordo loads it in time. With no Span, the Shot fizzles.",
	"Pierce": "After the hit, the foe directly behind the target takes that much too, plus whatever the target could not take because it died. Block stops it. Pierce all reaches every foe behind.",
	"Confess": "The foe's resistance to the chosen course (or physical) steps down one level for 2 rounds: immune to resists, resists to normal, normal to weak. Confessing the same course again refreshes it.",
	"Pull": "Moves the target forward that many ranks.",
	"Advance": "Moves this hero forward that many ranks. Counts as moving this round.",
	"Retreat": "Moves this hero back that many ranks. Counts as moving this round.",
	"Brew": "Puts a Fresh flask on the belt for next round.",
	"Swap": "Trade places with the hero next to you. Kit: once a round, 1 vigour.",
}

# Heroes and cards live in data/*.json, edited by hand (the only source); tools/content/check_data.py checks them.
# Entries marked "wip" (the Pursuivant and Billman, 2026-12-12) are in the data for the art team ahead of their engine
# work. The game leaves them out unless it is started with --wip after "--" (godot --path . -- --wip), so nothing
# unfinished reaches a fight, a reward or the roster.
static var HEROES: Dictionary = _drop_wip(_load_json("res://data/heroes.json"))
static var CARDS: Dictionary = _drop_wip(_load_json("res://data/cards.json"))
static var _UPGRADES_MADE: bool = _make_upgrades()

## Upgraded cards (Rules v2, rule 19) live beside their base card as "<id>+". A card's "up" block overrides its fields
## (usually "fx", "cost", "text"). Cards with no "up" block get a provisional upgrade for the balance sim only: every
## positive amount up by a third, rounded up. Stage 3 writes the real upgrades.
static func _make_upgrades() -> bool:
	for id in CARDS.keys():
		var c: Dictionary = CARDS[id]
		if id.ends_with("+") or c.rarity in ["Curse", "Affliction", "A", "T"] or c.target == "none":
			continue
		var u: Dictionary = c.duplicate(true)
		if c.has("up"):
			for k in c.up:
				u[k] = c.up[k]
		else:
			for f in u.fx:
				if typeof(f.get("n", null)) == TYPE_INT and int(f.n) > 0 and f.t != "add":
					f.n = int(ceil(f.n * 4 / 3.0))
			u.provisional = true
		u.name = c.name + "+"
		u.erase("up")
		u.base = id
		CARDS[id + "+"] = u
	return true
const CLASS_ORDER := ["bulwark", "duelist", "elementalist", "alchemist", "oracle", "hexweaver", "vessel", "pursuivant", "billman"]

static func _drop_wip(d: Dictionary) -> Dictionary:
	if OS.get_cmdline_user_args().has("--wip"):
		return d
	for k in d.keys():
		if typeof(d[k]) == TYPE_DICTIONARY and d[k].get("wip", false):
			d.erase(k)
	return d

static func _load_json(path: String) -> Dictionary:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		push_error("missing " + path)
		return {}
	var v = JSON.parse_string(f.get_as_text())
	return _ints(v)

## JSON numbers arrive as floats; turn integral ones back into ints so rank lists and costs compare cleanly.
static func _ints(v):
	match typeof(v):
		TYPE_FLOAT:
			return int(v) if v == floor(v) else v
		TYPE_ARRAY:
			var o := []
			for x in v:
				o.append(_ints(x))
			return o
		TYPE_DICTIONARY:
			var o := {}
			for k in v:
				o[k] = _ints(v[k])
			return o
	return v

## Cards a class can be offered as rewards (optionally including one subclass).
static func pool(cls: String, sub := "") -> Array:
	var o := []
	for id in CARDS:
		var c: Dictionary = CARDS[id]
		if c.cls != cls or id.ends_with("+"):
			continue
		if (c.rarity in ["C", "U", "R"] or (c.rarity == "X" and c.get("sub", "") == sub and sub != "")) and not Unlocks.is_locked(id):
			o.append(id)
	return o

## The neutral pool (rarity N) and one world's cards (rarity W).
static func neutral_pool() -> Array:
	var o := []
	for id in CARDS:
		if CARDS[id].rarity == "N" and not id.ends_with("+"):
			o.append(id)
	return o

static func world_pool(w: String) -> Array:
	var o := []
	for id in CARDS:
		if CARDS[id].rarity == "W" and CARDS[id].get("world", "") == w and not id.ends_with("+"):
			o.append(id)
	return o

# Enemies and rooms live in data/enemies.json and data/encounters.json, edited by hand (the only source).
static var ENEMIES: Dictionary = _load_json("res://data/enemies.json")
static var _ROOMS: Dictionary = _load_json("res://data/encounters.json")
static var ENCOUNTERS: Array = _ROOMS.rooms
static var GAUNTLET: Array = _ROOMS.gauntlet
## The crypt beneath the church: the guided first descent (data/crypt.json).
static var CRYPT: Dictionary = _load_json("res://data/crypt.json")
static var WORLDS: Dictionary = _load_json("res://data/worlds.json")
## Commissions: per world, the rulers a company can be sent after, with the Prior's charge (Gate 2 role maps).
static var COMMISSIONS: Dictionary = _load_json("res://data/commissions.json") if FileAccess.file_exists("res://data/commissions.json") else {}
## Descent shapes (Cole, 2026-12-02): the Hunt and the four other kinds of descent, plus the commission board.
static var SHAPES: Dictionary = _load_json("res://data/shapes.json")
## The road through the doors: fixed story order, five acts of three, and the finale line.
static var STORY: Dictionary = _load_json("res://data/story.json")
const WORLD_ORDER := ["drowned", "rime", "foundry", "baths", "pits", "pyre", "spire", "fleet", "barrow", "silence", "coast", "hive", "sky", "mire", "garden"]

