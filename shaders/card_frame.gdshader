// Card frame (2026-11-28): the metal frame, corner plates, element rule, cost orb and (upgraded) wax seal, drawn
// procedurally and lit as raised relief. One ColorRect the size of the card, under the card's text and art.
// Light: the game's key light (data/lighting.json key_dir) in screen space, so every card matches the scenes; the
// card's own rotation turns its normals, so each card in the fan catches the light a little differently.
shader_type canvas_item;

uniform vec2 size = vec2(186.0, 252.0);
uniform float frame_w = 6.0;
uniform float plate = 12.0;            // corner plate size, 0 for none
uniform vec4 metal_a : source_color = vec4(0.60, 0.42, 0.24, 1.0);
uniform vec4 metal_b : source_color = vec4(0.23, 0.14, 0.07, 1.0);
uniform float spec_k = 1.1;
uniform float spec_exp = 16.0;
uniform float grain_k = 0.14;
uniform vec4 rule_col : source_color = vec4(0.77, 0.34, 0.25, 1.0);
uniform vec4 orb_col : source_color = vec4(0.84, 0.68, 0.32, 1.0);
uniform vec2 orb_c = vec2(23.0, 22.0);
uniform float orb_r = 14.0;
uniform bool show_orb = true;
uniform bool upgraded = false;
uniform vec2 seal_c = vec2(166.0, 23.0);
uniform float seal_r = 11.5;
uniform bool inlay = false;            // Legendary: an ember line set into the frame
uniform float sheen = 0.0;             // 0..1, on while hovered
uniform float sheen_amt = 0.3;
uniform vec3 light_dir = vec3(-0.55, -0.62, 0.56);   // toward the light: x right, y down, z toward the viewer
uniform vec3 light_col = vec3(1.0, 0.93, 0.82);
uniform float ambient = 0.42;
uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec2 seed = vec2(0.0);

const vec3 INK = vec3(0.169, 0.114, 0.071);
varying vec2 rot;   // the card's rotation (cos, sin), for turning normals into screen space

void vertex() {
	rot = normalize(MODEL_MATRIX[0].xy);
}

float sd_box(vec2 p, vec2 b, float r) {
	vec2 q = abs(p) - b + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float wob(vec2 p) {
	return texture(noise, p / 512.0 + seed).r;
}

// distance-based coverage of each layer and its relief height
struct Geo { float frame; float rule; float orb; float orb_ring; float seal; float sigil; float h; };

Geo geo(vec2 p) {
	Geo g;
	vec2 c = size * 0.5;
	float outer = sd_box(p - c, c, 3.0);
	float inner = sd_box(p - c, c - frame_w, 1.5);
	float band = max(outer, -inner);
	float pl = 1e3;
	if (plate > 0.0) {
		vec2 q = vec2(min(p.x, size.x - p.x), min(p.y, size.y - p.y));
		pl = sd_box(q - vec2(plate * 0.5), vec2(plate * 0.5), 1.5);
		pl = max(pl, outer);
	}
	float fr = min(band, pl);
	g.frame = fr;
	// the colour rule just inside the frame
	float rr = abs(inner + 1.2) - 0.75;
	g.rule = rr;
	float h = (1.0 - smoothstep(-1.8, 0.0, fr)) * 0.9 + (1.0 - smoothstep(-1.6, 0.0, -fr)) * 0.0;
	h = smoothstep(0.0, 2.2, -fr) * 1.0;
	if (plate > 0.0) {
		// a raised diamond rivet in each plate
		vec2 q = vec2(min(p.x, size.x - p.x), min(p.y, size.y - p.y)) - vec2(plate * 0.5);
		float dm = abs(q.x) + abs(q.y) - plate * 0.28;
		h += (1.0 - smoothstep(-1.2, 0.4, dm)) * 0.8 * step(pl, 0.0);
	}
	h += grain_k * (wob(p * 3.1) - 0.5) * step(fr, 0.0);
	h += (1.0 - smoothstep(-0.6, 0.4, rr)) * 0.35;
	// cost orb: a domed boss with an ink ring
	float od = length(p - orb_c) - orb_r;
	g.orb = show_orb ? od : 1e3;
	g.orb_ring = show_orb ? abs(od + 1.0) - 1.0 : 1e3;
	if (show_orb) {
		float t = clamp(1.0 - length(p - orb_c) / orb_r, 0.0, 1.0);
		h = max(h, step(od, 0.0) * (0.6 + sqrt(t) * 1.8));
		h -= (1.0 - smoothstep(0.1, 0.8, abs(length(p - orb_c) - orb_r * 0.73))) * 0.45 * step(od, 0.0);   // struck round its rim
	}
	// wax seal: a wobbly pressed blob with a sunk cross and ring
	g.seal = 1e3;
	g.sigil = 1e3;
	if (upgraded) {
		vec2 d = p - seal_c;
		float a = atan(d.y, d.x);
		float rw = seal_r + 0.9 * (texture(noise, vec2(a * 0.08, 0.37)).g - 0.5) * 2.0 + 0.5 * sin(a * 5.0 + 1.3);
		float sd = length(d) - rw;
		g.seal = sd;
		float t = clamp(1.0 - length(d) / rw, 0.0, 1.0);
		float ring = abs(length(d) - seal_r * 0.66) - 0.6;
		vec2 ad = abs(d);
		float arm = max(min(ad.x, ad.y) - (1.0 + 0.16 * max(ad.x, ad.y)), max(ad.x, ad.y) - seal_r * 0.5);
		float sg = min(ring, arm);
		g.sigil = sg;
		float hs = step(sd, 0.0) * (0.8 + sqrt(t) * 2.2) - (1.0 - smoothstep(-0.5, 0.5, sg)) * 0.9;
		h = max(h, hs);
	}
	g.h = h;
	return g;
}

void fragment() {
	vec2 p = UV * size;
	Geo g = geo(p);
	float aa = max(fwidth(p.x), 0.5);
	float hx = geo(p + vec2(0.5, 0.0)).h - geo(p - vec2(0.5, 0.0)).h;
	float hy = geo(p + vec2(0.0, 0.5)).h - geo(p - vec2(0.0, 0.5)).h;
	vec3 n = normalize(vec3(-hx * 1.6, -hy * 1.6, 1.0));
	n.xy = vec2(n.x * rot.x - n.y * rot.y, n.x * rot.y + n.y * rot.x);
	vec3 L = normalize(light_dir);
	float diff = max(dot(n, L), 0.0);
	vec3 hv = normalize(L + vec3(0.0, 0.0, 1.0));
	float sp = pow(max(dot(n, hv), 0.0), spec_exp);

	// albedo, layer by layer
	float t = clamp((UV.x + UV.y) * 0.5, 0.0, 1.0);
	vec3 metal = mix(metal_a.rgb, metal_b.rgb, smoothstep(0.0, 1.0, abs(fract(t * 1.3 + 0.1) - 0.5) * 2.0));
	metal *= 0.86 + 0.28 * wob(p * 2.0);
	float a_frame = 1.0 - smoothstep(-aa, aa, g.frame);
	float a_rule = 1.0 - smoothstep(-aa, aa, g.rule);
	vec3 col = metal;
	float alpha = a_frame;
	float k_spec = spec_k;
	if (inlay) {
		vec2 c = size * 0.5;
		float il = abs(sd_box(p - c, c - frame_w * 0.5, 2.0)) - 0.55;
		col = mix(col, vec3(0.95, 0.42, 0.18), (1.0 - smoothstep(-aa, aa, il)) * a_frame);
	}
	col = mix(col, rule_col.rgb, a_rule * (1.0 - a_frame));
	alpha = max(alpha, a_rule);
	float a_orb = 1.0 - smoothstep(-aa, aa, g.orb);
	vec3 orb = orb_col.rgb * (0.9 + 0.2 * wob(p * 1.4));
	float od_ = length(p - orb_c);
	orb *= 1.0 - 0.34 * (1.0 - smoothstep(0.15, 0.9, abs(od_ - orb_r * 0.73)));          // the struck line, dark with handling
	orb *= 1.0 - 0.30 * smoothstep(orb_r * 0.55, orb_r, od_) * smoothstep(-0.2, 0.9, dot(normalize(p - orb_c + 0.001), vec2(0.6, 0.8)));
	col = mix(col, orb, a_orb);
	col = mix(col, INK, (1.0 - smoothstep(-aa, aa, g.orb_ring)) * a_orb);
	k_spec = mix(k_spec, 0.7, a_orb);
	alpha = max(alpha, a_orb);
	float a_seal = 1.0 - smoothstep(-aa, aa, g.seal);
	if (upgraded) {
		float r = length(p - seal_c) / seal_r;
		vec3 wax = mix(vec3(0.77, 0.31, 0.25), vec3(0.42, 0.10, 0.07), smoothstep(0.1, 1.1, r + (p.y - seal_c.y) / seal_r * 0.3));
		wax = mix(wax, vec3(0.29, 0.07, 0.05), (1.0 - smoothstep(-aa, aa, g.sigil)) * 0.85);
		col = mix(col, wax, a_seal);
		k_spec = mix(k_spec, 1.5, a_seal);
		alpha = max(alpha, a_seal);
	}
	vec3 lit = col * (ambient + diff * 0.95 * light_col) + light_col * sp * k_spec * 0.6;
	// a slow sheen band across the metal while hovered
	float band = fract(TIME * 0.42) * (size.x + size.y + 120.0) - 60.0;
	float s = 1.0 - smoothstep(0.0, 16.0, abs(p.x + p.y * 0.45 - band));
	lit += vec3(1.0, 0.96, 0.86) * s * sheen * sheen_amt * a_frame;
	COLOR = vec4(lit, alpha * COLOR.a);
}
