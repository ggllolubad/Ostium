// Card paper (2026-11-28): multiplied over the card's parchment, text and art, so the ink reads as printed.
// Grain, mottling, foxing, edge darkening and an element-coloured wash on the parchment; a soft vignette on the art.
// Nothing inside the frame band, the cost orb or the seal (card_frame draws those).
shader_type canvas_item;
render_mode blend_mul;

uniform vec2 size = vec2(186.0, 252.0);
uniform float frame_w = 6.0;
uniform vec4 art_rect = vec4(9.0, 39.0, 168.0, 86.0);   // x, y, w, h in card px
uniform vec2 orb_c = vec2(23.0, 22.0);
uniform float orb_r = 14.0;
uniform vec4 wash_col : source_color = vec4(0.77, 0.34, 0.25, 1.0);
uniform float wash = 0.16;
uniform float grit = 1.0;        // overall strength of grain, mottling, foxing and edge darkening
uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec2 seed = vec2(0.0);

const vec3 BROWN = vec3(0.36, 0.24, 0.12);

void fragment() {
	vec2 p = UV * size;
	vec3 nz = texture(noise, (p * 1.3) / 512.0 + seed).rgb;
	vec3 nz2 = texture(noise, p / 512.0 * 0.45 + seed.yx).rgb;
	float e = min(min(p.x, p.y), min(size.x - p.x, size.y - p.y)) - frame_w;
	vec3 m = vec3(1.0);
	vec2 ap = p - art_rect.xy;
	bool in_art = ap.x >= 0.0 && ap.y >= 0.0 && ap.x <= art_rect.z && ap.y <= art_rect.w;
	if (e <= 0.0 || length(p - orb_c) < orb_r) {
		m = vec3(1.0);
	} else if (in_art) {
		float v = min(min(ap.x, ap.y), min(art_rect.z - ap.x, art_rect.w - ap.y));
		float dark = 0.22 * (1.0 - smoothstep(0.0, 9.0, v));
		m = mix(vec3(1.0), vec3(0.12, 0.07, 0.04), dark);
	} else {
		float dark = grit * (0.05 * nz.r + 0.05 * smoothstep(0.35, 0.95, 1.0 - nz2.g) + 0.10 * nz.b
			+ 0.10 * (1.0 - smoothstep(0.0, 15.0, e)));
		m = mix(vec3(1.0), BROWN, clamp(dark, 0.0, 1.0));
		float w = wash * (1.0 - smoothstep(0.0, 13.0, e));
		m *= mix(vec3(1.0), wash_col.rgb, w);
	}
	COLOR = vec4(m, 1.0);
}
