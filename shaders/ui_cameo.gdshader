// Portrait cameo (2026-11-28): an engraved metal frame lit by the key light (rect or oval), and the hero's state worn
// on it: its glass cracked further as HP falls, a blood stain, and the whole frame blackened at Death's Door.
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
	if (wound > 0.0) {
		// the wear lies on the glass, inside the frame's opening
		vec2 q0 = (p - box * 0.5) / (box * vec2(0.4125, 0.427));
		float in_glass = (frame || !oval) ? smoothstep(frame_w - aa, frame_w + aa, d) : 1.0 - smoothstep(-aa, aa, (length(q0) - 1.0) * min(box.x, box.y) * 0.41);
		// blood soaking up from the bottom edge, darker where it dried at its rim
		float n = texture(noise, p / max(box.x, box.y) * 0.42 + seed + vec2(0.2)).g;
		float lv = UV.y + (n - 0.5) * 0.5 - (1.06 - wound * 0.34);
		float f = max(aa / box.y, 0.004);
		float stain = smoothstep(-f, f, lv);
		float dried = stain * (1.0 - smoothstep(0.0, 0.03, lv));
		vec4 bl = vec4(mix(vec3(0.40, 0.035, 0.025), vec3(0.23, 0.015, 0.012), dried), stain * (0.5 + 0.25 * dried));
		col.rgb = mix(col.rgb, bl.rgb, bl.a * in_glass);
		col.a = max(col.a, bl.a * in_glass);
		// the glass over the face, struck at the lower right: a few long cracks run from the blow, fork, and reach
		// further the deeper the wound; each has its dark line and the light caught on its lip
		float R = max(box.x, box.y);
		vec2 hit = box * (vec2(0.76, 0.70) + (fract(seed * 7.31) - 0.5) * 0.16);
		vec2 v = p - hit;
		float rr = length(v);
		float line = 0.0;
		float lip = 0.0;
		for (int k = 0; k < 8; k++) {
			float fk = float(k);
			float h1 = fract(sin(fk * 12.989 + seed.x * 50.0) * 43758.545);
			float h2 = fract(sin(fk * 78.233 + seed.y * 50.0) * 24634.634);
			float a = 6.28318 * (fk + 0.7 * h1) / 8.0;
			float len = R * (0.12 + 0.62 * h2) * wound * smoothstep(fk * 0.07, fk * 0.07 + 0.3, wound + 0.15);
			for (int b = 0; b < 2; b++) {
				float s0 = b == 0 ? 0.0 : len * (0.35 + 0.25 * h1);        // the fork leaves part way along
				float ang = a + (b == 0 ? 0.0 : (h2 > 0.5 ? 0.55 : -0.55));
				vec2 o = b == 0 ? vec2(0.0) : vec2(cos(a), sin(a)) * s0;
				float L = b == 0 ? len : len * 0.42;
				vec2 dir = vec2(cos(ang), sin(ang));
				float s = dot(v - o, dir);
				float bend = (texture(noise, vec2(s / R * 0.55 + fk * 0.113, fk * 0.271 + float(b) * 0.4)).g - 0.5) * R * 0.16 * smoothstep(0.0, R * 0.12, s)
					+ (abs(fract(s / R * 9.0 + h1) - 0.5) - 0.25) * R * 0.012;
				float off = dot(v - o, vec2(-dir.y, dir.x)) - bend;
				float u = clamp(s / max(L, 1.0), 0.0, 1.0);
				float w = max(R * 0.0042 * (1.0 - u), 0.22 * aa);
				float on = step(0.0, s) * (1.0 - smoothstep(L - aa, L + aa, s)) * step(1.0, L);
				line = max(line, (1.0 - smoothstep(w, w + aa, abs(off))) * on * (1.0 - 0.45 * u));
				lip = max(lip, (1.0 - smoothstep(0.0, aa, abs(off + w + 0.8 * aa))) * on * (1.0 - u));
			}
		}
		// the ring the blow left round itself, broken
		float ring = abs(rr - R * 0.075 * (0.6 + wound) - (texture(noise, vec2(atan(v.y, v.x) * 0.16, 0.3)).g - 0.5) * R * 0.05);
		line = max(line, (1.0 - smoothstep(R * 0.002, R * 0.002 + aa, ring)) * step(0.42, texture(noise, vec2(atan(v.y, v.x) * 0.3, 0.7) + seed).g) * smoothstep(0.35, 0.6, wound) * 0.8);
		line *= in_glass;
		lip *= in_glass * (1.0 - line);
		col.rgb = mix(col.rgb, vec3(0.98, 0.95, 0.86), lip * 0.6);
		col.a = max(col.a, lip * 0.5);
		col.rgb = mix(col.rgb, vec3(0.06, 0.035, 0.025), line);
		col.a = max(col.a, line * 0.92);
	}
	if (doom > 0.0) {
		float edge = 1.0 - smoothstep(0.0, min(box.x, box.y) * 0.25, d);
		col.rgb = mix(col.rgb, vec3(0.02), edge * doom * step(0.0, d));
		col.a = max(col.a, edge * doom * 0.75 * step(0.0, d));
	}
	COLOR = col;
}
