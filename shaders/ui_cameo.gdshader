// Portrait cameo (2026-11-28): an engraved metal frame lit by the key light (rect or oval), and the hero's state worn
// on it: cracks spreading as HP falls, a blood stain, and the whole frame blackened at Death's Door.
// For portraits whose frame is already painted (`frame = false`) only the wear is drawn.
shader_type canvas_item;

uniform vec2 box = vec2(46.0, 52.0);
uniform bool oval = false;
uniform bool frame = true;
uniform float frame_w = 3.0;
uniform vec4 metal_a : source_color = vec4(0.48, 0.49, 0.51, 1.0);
uniform vec4 metal_b : source_color = vec4(0.17, 0.18, 0.2, 1.0);
uniform float wound = 0.0;       // 0 whole, 1 near death
uniform float doom = 0.0;        // Death's Door
uniform vec3 light_dir = vec3(-0.55, -0.62, 0.56);
uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec2 seed = vec2(0.0);

float sd(vec2 p) {
	vec2 c = box * 0.5;
	if (oval) {
		vec2 q = (p - c) / c;
		return (length(q) - 1.0) * min(c.x, c.y);
	}
	vec2 q = abs(p - c) - c + 2.0;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 2.0;
}

float height(vec2 p) {
	float d = -sd(p);
	return smoothstep(0.0, 1.2, d) * (1.0 - smoothstep(frame_w - 1.2, frame_w, d));
}

void fragment() {
	vec2 p = UV * box;
	float d = -sd(p);
	float aa = max(fwidth(p.x), 0.5);
	float band = smoothstep(-aa, aa, d) * (1.0 - smoothstep(frame_w - aa, frame_w + aa, d));
	vec4 col = vec4(0.0);
	if (frame) {
		float hx = height(p + vec2(0.5, 0.0)) - height(p - vec2(0.5, 0.0));
		float hy = height(p + vec2(0.0, 0.5)) - height(p - vec2(0.0, 0.5));
		vec3 n = normalize(vec3(-hx * 2.0, -hy * 2.0, 1.0));
		vec3 L = normalize(light_dir);
		float df = max(dot(n, L), 0.0);
		float sp = pow(max(dot(n, normalize(L + vec3(0, 0, 1))), 0.0), 14.0);
		vec3 m = mix(metal_a.rgb, metal_b.rgb, UV.x * 0.5 + UV.y * 0.5);
		m *= 0.85 + 0.3 * texture(noise, p / 80.0 + seed).r;
		vec3 lit = m * (0.4 + 0.9 * df) + vec3(1.0, 0.93, 0.82) * sp * 0.7;
		lit = mix(lit, vec3(0.05, 0.04, 0.04), doom * 0.8);
		col = vec4(lit, band);
	}
	// cracks: branching dark lines from the lower right corner inward, more of them the deeper the wound
	if (wound > 0.0) {
		vec2 q = p / max(box.x, box.y);
		float n1 = texture(noise, q * 0.9 + seed).g;
		float n2 = texture(noise, q * 2.3 + seed.yx).g;
		float vein = abs(n1 - 0.5) * 2.0;
		float vein2 = abs(n2 - 0.5) * 2.0;
		float crack = (1.0 - smoothstep(0.0, 0.05, vein)) + (1.0 - smoothstep(0.0, 0.035, vein2)) * 0.8;
		float reach = smoothstep(1.4 - wound * 1.3, 1.45 - wound * 1.3, (1.0 - UV.x) + (1.0 - UV.y) * 0.8 + 0.4);
		crack *= reach * clamp(wound * 1.6, 0.0, 1.0) * step(0.0, d);
		col.rgb = mix(col.rgb, vec3(0.05, 0.03, 0.02), clamp(crack, 0.0, 1.0));
		col.a = max(col.a, clamp(crack, 0.0, 1.0) * 0.85);
		// blood soaking up from the bottom edge
		float stain = smoothstep(0.55, 0.85, texture(noise, q * 0.6 + seed + vec2(0.2)).g + UV.y * 0.6 - (1.0 - wound) * 0.9);
		col.rgb = mix(col.rgb, vec3(0.42, 0.04, 0.03), stain * 0.7 * step(0.0, d));
		col.a = max(col.a, stain * 0.55 * step(0.0, d));
	}
	if (doom > 0.0) {
		float edge = 1.0 - smoothstep(0.0, min(box.x, box.y) * 0.25, d);
		col.rgb = mix(col.rgb, vec3(0.02), edge * doom * step(0.0, d));
		col.a = max(col.a, edge * doom * 0.75 * step(0.0, d));
	}
	COLOR = col;
}
