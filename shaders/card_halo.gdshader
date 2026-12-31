// Behind a card (2026-11-28): the soft contact shadow and, while the card can be played, a faint ink-bleed outline in its
// element colour. One ColorRect larger than the card by `margin` on every side.
shader_type canvas_item;

uniform vec2 card = vec2(186.0, 252.0);
uniform float margin = 34.0;
uniform float lift = 0.0;              // 0 resting, 1 lifted: the shadow drops away and softens
uniform float outline = 0.0;           // 0 hidden, ~0.55 playable, 1 hovered
uniform vec4 outline_col : source_color = vec4(0.77, 0.34, 0.25, 1.0);
uniform sampler2D noise : filter_linear, repeat_enable;

float sd_box(vec2 p, vec2 b, float r) {
	vec2 q = abs(p) - b + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void fragment() {
	vec2 full = card + vec2(margin * 2.0);
	vec2 p = UV * full - vec2(margin) - card * 0.5;
	// contact shadow
	vec2 off = vec2(2.0, 5.0 + 9.0 * lift);
	float blur = 5.0 + 9.0 * lift;
	float sd = sd_box(p - off, card * 0.5 - vec2(2.0), 6.0);
	float sh = (1.0 - smoothstep(-blur, blur, sd)) * mix(0.62, 0.42, lift);
	vec4 col = vec4(0.0, 0.0, 0.0, sh);
	// ink-bleed outline, wandering slowly
	if (outline > 0.0) {
		float n = texture(noise, p / 380.0 + vec2(TIME * 0.012, TIME * 0.007)).g;
		float n2 = texture(noise, p / 90.0 - vec2(TIME * 0.02, 0.0)).r;
		float d = sd_box(p, card * 0.5, 4.0) + (n - 0.5) * 7.0 + (n2 - 0.5) * 2.5;
		float core = (1.0 - smoothstep(0.0, 2.6, abs(d - 1.0))) * step(-0.5, d);
		float glow = exp(-max(d, 0.0) / 5.5) * step(-0.5, d);
		float a = clamp(core * 0.75 + glow * 0.5, 0.0, 1.0) * outline * (0.85 + 0.15 * sin(TIME * 2.4));
		col.rgb = mix(col.rgb, outline_col.rgb, a / max(col.a + a, 1e-3));
		col.a = clamp(col.a + a, 0.0, 1.0);
	}
	COLOR = col * COLOR;      // it fades with its card: without this the shadow stood as a dark oblong until the faded card was gone
}
