// Bars (2026-11-28): HP as blood seeping along an engraved channel, stress as violet ink, the foe's life in green.
// The fill wanders and has a wet meniscus at its end; damage leaves a pale lag that drains after it; a predicted loss is
// hatched. One ColorRect per bar, its size in `box`.
shader_type canvas_item;

uniform vec2 box = vec2(200.0, 14.0);
uniform float frac = 1.0;
uniform float lag = 1.0;          // where the fill was before the last loss (drains toward frac)
uniform float preview = -1.0;     // predicted value, hatched between it and frac; < 0 for none
uniform vec4 col_a : source_color = vec4(0.62, 0.10, 0.08, 1.0);
uniform vec4 col_b : source_color = vec4(0.32, 0.03, 0.02, 1.0);
uniform vec4 track : source_color = vec4(0.13, 0.08, 0.05, 1.0);
uniform vec4 rim : source_color = vec4(0.17, 0.11, 0.07, 1.0);
uniform sampler2D noise : filter_linear, repeat_enable;

void fragment() {
	vec2 p = UV * box;
	float t = TIME;
	// engraved channel: dark track with a lit lower lip
	vec3 c = track.rgb * (0.8 + 0.3 * smoothstep(box.y * 0.5, box.y, p.y));
	float wave = (texture(noise, vec2(p.y / 40.0, t * 0.15)).g - 0.5) * 3.0;
	float end = frac * box.x + wave * step(0.001, frac) * step(frac, 0.999);
	// liquid: flowing grain, darker at the floor of the channel, brighter at the wet front
	float flow = texture(noise, vec2(p.x / 60.0 - t * 0.05, p.y / 14.0)).g;
	vec3 liquid = mix(col_b.rgb, col_a.rgb, 0.45 + 0.55 * flow) * (1.05 - 0.35 * (p.y / box.y));
	float shine = (1.0 - smoothstep(0.0, 2.0, abs(p.y - box.y * 0.3))) * 0.25;
	liquid += vec3(shine);
	float filled = 1.0 - smoothstep(end - 1.0, end, p.x);
	float front = (1.0 - smoothstep(0.0, 6.0, end - p.x)) * filled;
	liquid = mix(liquid, col_a.rgb * 1.25, front * 0.5);
	// the lag: a paler, thinner wash that drains after a loss
	float lagged = (1.0 - smoothstep(lag * box.x - 1.0, lag * box.x, p.x)) * (1.0 - filled);
	c = mix(c, mix(col_a.rgb, vec3(0.95, 0.85, 0.7), 0.45), lagged * 0.85);
	c = mix(c, liquid, filled);
	// predicted loss: hatched over the part that will go
	if (preview >= 0.0 && preview < frac) {
		float inloss = step(preview * box.x, p.x) * filled;
		float hatch = step(0.5, fract((p.x + p.y) / 5.0));
		c = mix(c, mix(vec3(0.17, 0.11, 0.07), vec3(0.95, 0.9, 0.8), hatch * 0.6), inloss * 0.75);
	}
	// ink rim
	float rr = min(min(p.x, p.y), min(box.x - p.x, box.y - p.y));
	c = mix(rim.rgb, c, smoothstep(0.6, 1.6, rr));
	COLOR = vec4(c, COLOR.a);
}
