// Fight room lighting (2026-11-29): the painted room is darkened away from its own light sources and warmed in their
// pools, so the candles, fires and windows the art shows are what lights the room. What glows in the painting itself
// keeps its brightness. Lights come from RoomLight (data/rooms/<room>_lights.json), in canvas px.
shader_type canvas_item;
render_mode unshaded;

uniform vec4 light_pos[24];    // x, y (canvas px), range (px), kind (0 flame, 1 fire, 2 window, 3 moon, 4 sky)
uniform vec4 light_col[24];    // rgb, intensity
uniform int light_count = 0;
uniform float ambient = 0.42;
uniform vec4 ambient_col : source_color = vec4(0.78, 0.8, 0.88, 1.0);
uniform float depth_k = 1.0;   // the far layer takes a little less of the light than the midground
uniform float flicker = 0.07;

varying vec2 world;
varying vec4 vcol;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	vcol = COLOR;
}

vec3 to_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 to_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }

float reach(int i, vec2 p) {
	vec2 lp = light_pos[i].xy;
	float rng = max(light_pos[i].z, 1.0);
	float d = length((p - lp) * vec2(1.0, 1.25));
	float win = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0);
	float att = light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0));
	float fi = float(i);
	float fl = sin(TIME * 7.3 + fi * 1.7) * 0.5 + sin(TIME * 13.1 + fi * 2.9) * 0.3 + sin(TIME * 2.3 + fi * 0.7) * 0.2;
	float small = light_pos[i].w < 1.5 ? 1.0 : 0.0;
	return att * (1.0 + flicker * fl * small);
}

void fragment() {
	vec4 a = texture(TEXTURE, UV) * vcol;
	vec3 lin = to_lin(a.rgb);
	vec3 s = vec3(0.0);
	for (int i = 0; i < light_count; i++) {
		s += light_col[i].rgb * reach(i, world);
	}
	s *= depth_k;
	// pools saturate rather than blow out, so twelve candles in a row read as candlelight, not a lamp
	vec3 L = ambient * ambient_col.rgb + s / (1.0 + s) * 0.95;
	vec3 o = lin * L;
	// what glows in the painting (flames, embers, the moon) keeps its own brightness
	float lum = max(max(a.r, a.g), a.b);
	float emis = smoothstep(0.72, 0.95, lum);
	o = mix(o, lin * 1.1, emis);
	COLOR = vec4(to_srgb(o), a.a);
}
