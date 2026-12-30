shader_type canvas_item;
// Writing that lies on a thing (scripts/laid_ink.gd). TEXTURE holds the words as they were written flat; this puts them INTO what is under them: dark ink darkens the skin and keeps its light,
// its stains and its grain; light letters (chalk, gilding, thread) take the light of the place and break where the ground is rough.
uniform sampler2D ground : hint_screen_texture, repeat_disable, filter_linear_mipmap;
uniform vec4 holes[12];          // stage px: rectangles that a net draws instead (x, y, w, h)
uniform int n_holes = 0;
uniform bool in_net = false;
uniform float grain = 1.0;
varying vec2 at;

void vertex() { at = VERTEX; }

float lum(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }

void fragment() {
	vec4 t;
	if (in_net) {          // a slanting sheet is seen smaller than it is written: four looks to a pixel, or thin strokes break into steps
		vec2 dx = dFdx(UV) * 0.25, dy = dFdy(UV) * 0.25;
		t = 0.25 * (texture(TEXTURE, UV + dx + dy) + texture(TEXTURE, UV + dx - dy) + texture(TEXTURE, UV - dx + dy) + texture(TEXTURE, UV - dx - dy));
	} else {
		t = texture(TEXTURE, UV);
	}
	if (!in_net) {
		for (int i = 0; i < n_holes; i++) {
			vec2 p = at - holes[i].xy;
			if (p.x >= 0.0 && p.y >= 0.0 && p.x < holes[i].z && p.y < holes[i].w) { t = vec4(0.0); }
		}
	}
	vec3 c = t.rgb / max(t.a, 0.001);          // the viewport gives colour times cover
	vec3 g = textureLod(ground, SCREEN_UV, 0.0).rgb;
	vec3 s = textureLod(ground, SCREEN_UV, 3.5).rgb;
	float rough = mix(1.0, clamp(lum(g) / max(lum(s), 0.02), 0.55, 1.45), grain);
	float l = lum(c);
	vec3 ink = g * min(c * 1.32, vec3(1.0));
	vec3 paint = c * mix(1.0, rough, 0.55) * clamp(0.80 + 0.7 * lum(s), 0.80, 1.08);
	float light = smoothstep(0.34, 0.62, l);
	bool likeness = t.a > 0.970 && t.a < 0.993;
	if (likeness) { light = 1.0; paint = c * mix(1.0, rough, 0.25); }
	float a = t.a * mix(clamp(1.16 - 0.30 * abs(rough - 1.0), 0.0, 1.0), clamp(0.72 + 0.34 * rough, 0.0, 1.0), light);
	vec3 r = mix(g, mix(ink, paint, light), clamp(a, 0.0, 1.0));
	COLOR = vec4(r, smoothstep(0.0, 0.015, t.a));
}
