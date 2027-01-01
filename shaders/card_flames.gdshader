// The fire on a struck card (scripts/card_fate.gd): it stands on the line where the card is burning (the same line as in card_lie.gdshader, `line` below) and licks upward from it.
// Every point looks down along a swaying path for that line: near it the heart, higher up the tongues, torn by the draught. Flat steps of colour, as the game's own fire has them. One quad over the card; VERTEX is stage px.
shader_type canvas_item;
render_mode blend_premul_alpha;
uniform float burn = 0.0;
uniform vec2 wound = vec2(0.5);
uniform vec2 size = vec2(0.36, 0.49);     // the card, metres
uniform vec2 seed = vec2(0.0);
uniform vec2 corner = vec2(0.0);          // the card's upper left corner on the stage, and its two sides
uniform vec2 side = vec2(300.0, 0.0);
uniform vec2 down = vec2(0.0, 400.0);
uniform float taper = 0.0;              // how much wider the card's near edge is than its far one, of its middle width
uniform float tall = 92.0;                // how high a tongue may stand, stage px
uniform float clock = 0.0;
varying vec2 at;

void vertex() {
	at = VERTEX;
}

vec2 on_card(vec2 p) {
	vec2 q = p - corner;
	float k = side.x * down.y - side.y * down.x;
	vec2 uv = vec2(q.x * down.y - q.y * down.x, side.x * q.y - side.y * q.x) / k;
	uv.x = 0.5 + (uv.x - 0.5) / (1.0 + taper * (uv.y - 0.5));
	return uv;
}

// smooth noise of our own: the game's noise picture has a grain that shows as loose pixels along a line
float lump(vec2 p) {
	vec2 i = floor(p);
	vec2 f = p - i;
	f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7)), dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7)), dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7)))) * 43758.5453);
	return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
float lumps(vec2 p) {
	return lump(p) * 0.57 + lump(p * 2.1 + 7.3) * 0.28 + lump(p * 4.3 + 3.1) * 0.15;
}

// Where the card is burning (the same in card_lie.gdshader and card_flames.gdshader): 0 on the line, more where it is still whole.
float line(vec2 uv) {
	float r = length((uv - wound) * size) / length(size);
	return r + 0.24 * (lumps(uv * vec2(4.2, 5.6) + seed * 31.0) - 0.5) - burn * 1.06 + 0.07;
}

void fragment() {
	float heat = 0.0;
	float reek = 0.0;
	float col = lumps(vec2(at.x / 44.0, clock * 2.4));
	float col2 = lump(vec2(at.x / 15.0 + 9.7, clock * 5.0));
	float h = tall * (0.25 + 1.15 * col * (0.45 + 0.9 * col2));
	for (int k = 0; k < 34; k++) {
		float t = float(k) / 33.0;
		float y = at.y + t * h;
		float sway = (lumps(vec2(0.13 + at.x / 90.0, y / 54.0 + clock * 5.0)) - 0.5) * 30.0 * t;
		vec2 uv = on_card(vec2(at.x + sway, y));
		vec2 e = min(uv, 1.0 - uv);
		float lick = (lump(vec2(at.y / 19.0 + 3.0, clock * 6.0 + at.x / 60.0)) * 0.7 + lump(vec2(at.y / 8.0, clock * 9.0)) * 0.3) * 0.085;      // over the card's head it reaches up in tongues, no two of a length; at its sides hardly, and below not at all: it burns paper, not air
		float bite = lump(vec2(y / 15.0 + 20.0, clock * 5.5)) * 0.060;            // at the sides and along the foot it ends in tongues too, longer and shorter, never in the card's own straight line
		float gnaw = lump(vec2(at.x / 12.0 + 40.0, clock * 5.0)) * 0.060;
		float there = smoothstep(-0.018, 0.012, min(min(e.x + lick * 0.75 - bite, uv.y + lick), 1.0 - uv.y + 0.012 - gnaw) - 0.012);
		float m = line(uv);
		float band = smoothstep(-0.034, -0.004, m) * (1.0 - smoothstep(0.010, 0.040, m)) * there;
		heat = max(heat, band * (1.0 - 0.86 * pow(t, 0.8)));
		reek = max(reek, band * t * (1.0 - t) * 2.0);
	}
	float torn = lumps(vec2(at.x / 21.0, at.y / 36.0 + clock * 7.0));
	heat *= 1.0 - smoothstep(0.90, 0.99, burn);                // with the last of the card it is out
	reek *= 1.0 - smoothstep(0.90, 0.99, burn);
	heat -= 0.70 * (1.0 - torn) * (1.0 - 0.6 * smoothstep(0.55, 0.95, heat));
	float aa = max(fwidth(heat), 0.012);
	float skin = smoothstep(0.13 - aa, 0.13 + aa, heat);
	float body = smoothstep(0.27 - aa, 0.27 + aa, heat);
	float heart = smoothstep(0.47 - aa, 0.47 + aa, heat);
	float white = smoothstep(0.70 - aa, 0.70 + aa, heat);
	vec3 c = mix(vec3(0.62, 0.13, 0.03), vec3(0.95, 0.40, 0.07), body);
	c = mix(c, vec3(1.0, 0.72, 0.22), heart);
	c = mix(c, vec3(1.0, 0.93, 0.66), white);
	float a = skin * mix(0.80, 1.0, body);
	float s = clamp(reek * 0.30 * torn, 0.0, 0.22) * (1.0 - a);
	COLOR = vec4(c * a + vec3(0.05, 0.04, 0.035) * s, a * 0.94 + s);
}
