// Bars (2026-11-28, glass tube revision): HP as blood in a glass vial, stress as violet ink, a foe's life in green.
// The tube is a rounded glass capsule held by iron collars at each end. The liquid is shaded as a cylinder, flows
// slowly, carries a few bubbles and ends in a curved meniscus; glass highlights sit over everything. Damage leaves a
// pale stain clinging to the glass that drains after it; a predicted loss is hatched in the liquid.
// One ColorRect per bar, its size in `box`.
shader_type canvas_item;

uniform vec2 box = vec2(200.0, 14.0);
uniform float frac = 1.0;
uniform float lag = 1.0;          // where the fill was before the last loss (drains toward frac)
uniform float preview = -1.0;     // predicted value, hatched between it and frac; < 0 for none
uniform vec4 col_a : source_color = vec4(0.62, 0.10, 0.08, 1.0);
uniform vec4 col_b : source_color = vec4(0.32, 0.03, 0.02, 1.0);
uniform vec3 light_dir = vec3(-0.55, -0.62, 0.56);
uniform sampler2D noise : filter_linear, repeat_enable;

float sd_capsule(vec2 p, float x0, float x1, float r, float cy) {
	vec2 q = vec2(clamp(p.x, x0, x1), cy);
	return length(p - q) - r;
}

void fragment() {
	vec2 p = UV * box;
	float h = box.y;
	float cy = h * 0.5;
	float aa = max(fwidth(p.x), 0.5);
	float collar = clamp(h * 0.75, 3.0, 12.0);          // iron fitting width at each end
	float r = h * 0.42;                                  // tube radius
	float x0 = collar - r * 0.3;
	float x1 = box.x - collar + r * 0.3;
	float tube = sd_capsule(p, x0, x1, r, cy);
	float wall = max(0.9, h * 0.12);
	float inner = tube + wall;                           // < 0 inside the liquid space
	float yn = clamp((p.y - cy) / r, -1.0, 1.0);         // -1 top .. 1 bottom of the tube
	float cyl = sqrt(max(0.0, 1.0 - yn * yn));           // cylinder bulge, 1 at the centre line
	vec4 col = vec4(0.0);

	// glass behind the liquid: a faint grey-green tint, darker toward its curved edges (looking through more glass)
	float a_tube = 1.0 - smoothstep(-aa, aa, tube);
	vec3 glass = mix(vec3(0.55, 0.6, 0.55), vec3(0.12, 0.13, 0.12), 1.0 - cyl);
	col = vec4(glass, a_tube * mix(0.55, 0.16, cyl));

	// the length the liquid can fill, between the collars
	float span0 = x0 - r + wall;
	float span1 = x1 + r - wall;
	float end = mix(span0, span1, frac);
	float t = TIME;
	end += (texture(noise, vec2(t * 0.11, 0.3)).g - 0.5) * min(h * 0.25, 2.0) * step(0.001, frac) * step(frac, 0.999);
	// meniscus: the surface curves back at the walls
	float surf = end - (1.0 - cyl) * min(h * 0.45, 5.0);
	float a_in = 1.0 - smoothstep(-aa, aa, inner);
	float filled = (1.0 - smoothstep(surf - aa, surf + aa, p.x)) * a_in * step(0.0001, frac);

	// the pale stain the liquid leaves on the glass as it drops, draining after a loss
	float lsurf = mix(span0, span1, lag) - (1.0 - cyl) * min(h * 0.45, 5.0);
	float stain = (1.0 - smoothstep(lsurf - aa, lsurf + aa, p.x)) * a_in * (1.0 - filled);
	stain *= 0.55 + 0.45 * texture(noise, p / 18.0).g;
	col.rgb = mix(col.rgb, mix(col_a.rgb, vec3(0.9, 0.78, 0.72), 0.35), stain * 0.75);
	col.a = max(col.a, stain * 0.7);

	// the liquid, lit as a cylinder: dark at the walls, brightest just under the centre line
	float flow = texture(noise, vec2(p.x / 70.0 - t * 0.04, p.y / max(h, 1.0) * 0.6 + t * 0.01)).g;
	vec3 liquid = mix(col_b.rgb * 0.7, col_a.rgb * 1.15, clamp(pow(cyl, 1.6) * (0.7 + 0.5 * flow) - max(-yn, 0.0) * 0.25, 0.0, 1.0));
	// bubbles drifting slowly, a few, small
	for (int i = 0; i < 3; i++) {
		float fi = float(i);
		float bx = mod(p.x + t * (6.0 + fi * 3.0) + fi * 97.0, 160.0 + fi * 40.0);
		float by = cy + (fi - 1.0) * r * 0.45 + sin(t * 1.3 + fi * 2.0) * r * 0.15;
		float br = max(0.6, h * 0.06);
		float bd = length(vec2(bx - 20.0, p.y - by)) - br;
		float ring = (1.0 - smoothstep(0.0, 0.7, abs(bd))) * step(h, 30.0) * step(5.0, h);
		liquid = mix(liquid, col_a.rgb * 1.6 + 0.15, ring * 0.6);
	}
	// a thin bright line where the meniscus catches the light
	float lip = (1.0 - smoothstep(0.0, 1.3, abs(p.x - surf))) * a_in * step(0.001, frac) * step(frac, 0.999);
	liquid = mix(liquid, col_a.rgb * 1.5 + 0.1, lip * 0.7);
	col.rgb = mix(col.rgb, liquid, filled);
	col.a = max(col.a, filled);

	// predicted loss: hatched over the part that will go
	if (preview >= 0.0 && preview < frac) {
		float px = mix(span0, span1, preview);
		float inloss = step(px, p.x) * filled;
		float hatch = step(0.5, fract((p.x + p.y) / 5.0));
		col.rgb = mix(col.rgb, mix(vec3(0.17, 0.11, 0.07), vec3(0.95, 0.9, 0.8), hatch * 0.55), inloss * 0.7);
	}

	// glass in front: a sharp highlight along the upper curve, a soft one low down, a dark rim at the edge
	float hi1 = (1.0 - smoothstep(max(0.3, h * 0.03) / r, max(0.8, h * 0.08) / r, abs(yn + 0.5))) * a_tube;
	float hi2 = (1.0 - smoothstep(0.0, max(0.7, h * 0.08) / r, abs(yn - 0.6))) * a_tube * 0.3;
	float fade_ends = smoothstep(x0 - r * 0.2, x0 + r * 1.5, p.x) * (1.0 - smoothstep(x1 - r * 1.5, x1 + r * 0.2, p.x));
	col.rgb = mix(col.rgb, vec3(1.0, 0.98, 0.94), (hi1 * 0.9 + hi2) * fade_ends);
	col.a = max(col.a, (hi1 * 0.8 + hi2) * fade_ends);
	float rim = (1.0 - smoothstep(0.0, max(0.7, wall), abs(tube + wall * 0.5))) * a_tube;
	col.rgb = mix(col.rgb, vec3(0.1, 0.09, 0.08), rim * 0.6);
	col.a = max(col.a, rim * 0.75);

	// iron collars: a banded cuff at each end, lit from the key light, with a rivet
	float ce = min(p.x, box.x - p.x);
	float cuff = (1.0 - smoothstep(collar - aa, collar + aa, ce)) * step(h * 0.04, p.y) * step(p.y, h * 0.96);
	if (cuff > 0.0) {
		float ny = (p.y - cy) / (h * 0.46);
		float bulge = sqrt(max(0.0, 1.0 - ny * ny));
		vec3 n = normalize(vec3(0.0, -ny * 1.2, bulge + 0.2));
		vec3 L = normalize(light_dir);
		float df = max(dot(n, L), 0.0);
		float sp = pow(max(dot(n, normalize(L + vec3(0, 0, 1))), 0.0), 18.0);
		vec3 iron = vec3(0.3, 0.31, 0.33) * (0.85 + 0.3 * texture(noise, p / 25.0).r);
		vec3 c2 = iron * (0.35 + 0.9 * df) + vec3(1.0, 0.93, 0.82) * sp * 0.6;
		float band = 1.0 - smoothstep(0.0, 0.8, abs(ce - collar * 0.55));
		c2 *= 1.0 - band * 0.45;
		float rivet = 1.0 - smoothstep(0.0, aa, length(vec2(ce - collar * 0.3, p.y - cy)) - max(0.7, h * 0.09));
		c2 = mix(c2, vec3(0.75, 0.73, 0.7), rivet * 0.7);
		float edge = 1.0 - smoothstep(0.0, 1.0, min(abs(p.y - h * 0.04), abs(p.y - h * 0.96)));
		c2 = mix(c2, vec3(0.08), edge * 0.6);
		col = mix(col, vec4(c2, 1.0), cuff);
	}
	COLOR = vec4(col.rgb, col.a * COLOR.a);
}
