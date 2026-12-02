// The vigour counter (playtest 2026-12-01: it was still flat colours). A cast-bronze reliquary boss: a scalloped,
// hammered rim with inked edges and lit relief, round a glass well of blue ink that sinks as vigour is spent and
// sways while it waits. Crosshatched shade on the far side keeps it in the Living Ink look.
shader_type canvas_item;

uniform vec2 box = vec2(130.0, 130.0);
uniform float fill = 1.0;          // vigour left / vigour this round
uniform float pulse = 0.0;         // 1 for a moment when vigour changes
uniform vec3 light_dir = vec3(-0.55, -0.62, 0.56);
uniform sampler2D noise : filter_linear, repeat_enable;

const vec3 INK = vec3(0.17, 0.11, 0.07);
const vec3 BRONZE_D = vec3(0.35, 0.24, 0.12);
const vec3 BRONZE_L = vec3(0.80, 0.62, 0.30);
const vec3 BLUE_D = vec3(0.10, 0.17, 0.30);
const vec3 BLUE_L = vec3(0.42, 0.57, 0.78);
const vec3 GLASS = vec3(0.09, 0.08, 0.07);

float rim_sd(vec2 p, vec2 c) {
	vec2 q = p - c;
	float a = atan(q.y, q.x);
	float r = length(q);
	float scallop = 58.0 + 3.0 * cos(a * 16.0);
	return r - scallop + (texture(noise, p / 40.0).g - 0.5) * 2.5;
}

float hatch(vec2 p, float ang, float spacing) {
	vec2 d = vec2(cos(ang), sin(ang));
	float v = abs(fract(dot(p, d) / spacing) - 0.5) * 2.0;
	return 1.0 - smoothstep(0.55, 0.85, v);
}

void fragment() {
	vec2 p = UV * box;
	vec2 c = vec2(box.x * 0.5, box.y * 0.48);
	float rd = rim_sd(p, c);
	float aa = max(fwidth(p.x), 0.5);
	float outer = 1.0 - smoothstep(-aa, aa, rd);
	float r = length(p - c);
	float well_r = 41.0;
	float well = 1.0 - smoothstep(well_r - aa, well_r + aa, r);
	vec3 col;
	if (well > 0.5) {
		// the glass well: dark glass above the ink line, blue ink below it, swaying
		float top = c.y + well_r;
		float level = top - clamp(fill, 0.0, 1.0) * well_r * 2.0;
		level += sin(p.x * 0.11 + TIME * 1.7) * 1.6 + sin(p.x * 0.05 - TIME * 1.1) * 1.1;
		float ink = smoothstep(level - 0.8, level + 0.8, p.y);
		float depth = clamp((p.y - level) / (well_r * 2.0), 0.0, 1.0);
		vec3 liquid = mix(BLUE_L, BLUE_D, depth * 0.9 + (texture(noise, p / 26.0 + vec2(TIME * 0.02, 0.0)).g - 0.5) * 0.25);
		col = mix(GLASS + (texture(noise, p / 18.0).g - 0.5) * 0.05, liquid, ink);
		// a pale meniscus on the ink line
		col = mix(col, BLUE_L * 1.25, (1.0 - smoothstep(0.0, 1.6, abs(p.y - level))) * step(0.01, fill) * 0.8);
		// glass curvature: dark at the edge, a glint top left
		col *= mix(1.0, 0.55, smoothstep(well_r * 0.55, well_r, r));
		float glint = 1.0 - smoothstep(0.0, 7.0, length(p - (c + vec2(-15.0, -18.0))));
		col += vec3(0.9, 0.88, 0.8) * glint * 0.35;
		// crosshatched shade on the side away from the light
		float far = smoothstep(-0.1, 0.8, dot(normalize(p - c + 0.001), -light_dir.xy));
		col *= 1.0 - 0.35 * hatch(p, 0.8, 4.0) * far;
		col += pulse * vec3(0.25, 0.3, 0.4) * (1.0 - smoothstep(well_r * 0.4, well_r, r));
		// the well's inked lip
		col = mix(col, INK, 1.0 - smoothstep(0.0, 2.4, well_r - r));
	} else {
		// hammered bronze rim with relief from its distance to both edges
		float t = clamp((r - well_r) / 18.0, 0.0, 1.0);
		float hx = rim_sd(p + vec2(0.8, 0.0), c) - rim_sd(p - vec2(0.8, 0.0), c);
		float hy = rim_sd(p + vec2(0.0, 0.8), c) - rim_sd(p - vec2(0.0, 0.8), c);
		vec3 n = normalize(vec3(-hx * (1.0 - t) + (p.x - c.x) / r * 0.6, -hy * (1.0 - t) + (p.y - c.y) / r * 0.6, 1.0));
		float lit = clamp(dot(n, normalize(light_dir * vec3(1.0, 1.0, 1.0))), 0.0, 1.0);
		float hammer = texture(noise, p / 9.0).g;
		col = mix(BRONZE_D, BRONZE_L, lit * 0.85 + (hammer - 0.5) * 0.35);
		col *= 1.0 - 0.3 * hatch(p, -0.7, 3.4) * (1.0 - lit);
		// grime in the scallops and ink on both edges
		col = mix(col, INK, (1.0 - smoothstep(0.0, 2.6, -rd)) * 0.95);
		col = mix(col, INK, (1.0 - smoothstep(0.0, 2.2, r - well_r)) * 0.9);
	}
	COLOR = vec4(col, outer);
}
