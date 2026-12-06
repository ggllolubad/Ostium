// The abbey yard seen from its middle (Cole, 2026-12-05: the ring abbey, pre-rendered ink): the yard is baked as one
// 360-degree cylindrical panorama (art/abbey_mock/pano.py) and this turns it back into a true flat perspective view at
// any heading, so straight walls stay straight as the player turns. Works the same on Forward+ and Compatibility.
shader_type canvas_item;

uniform sampler2D pano : source_color, filter_linear, repeat_enable;
uniform float heading = 0.0;          // radians; 0 faces the church, + turns right
uniform float fl = 760.0;             // stage px per radian at the middle of the view
uniform float pano_fl = 760.0;        // panorama px per radian (the cylinder's radius)
uniform float pano_hz = 720.0;        // the panorama's horizon row
uniform vec2 pano_size = vec2(4775.0, 1244.0);
uniform vec2 rect_origin = vec2(0.0); // this rect's top-left, in stage px
uniform vec2 rect_size = vec2(1600.0, 1000.0);
uniform vec2 eye = vec2(800.0, 600.0); // the view's centre column and horizon, in stage px
uniform float lift = 0.0;              // the view tilted up by this many stage px (the title looks up into the night sky)
uniform float vignette = 0.7;
// hover: the building whose mask colour is hover_col lifts a little and is ringed in gold (yard_mask.png, pano.py --mask)
uniform sampler2D mask : filter_nearest, repeat_enable;
uniform vec2 mask_size = vec2(2388.0, 621.0);
uniform vec3 hover_col = vec3(-1.0);
uniform float hover_amt = 0.0;

vec2 pano_uv(vec2 sp) {
	float t = (sp.x - eye.x) / fl;
	float a = heading + atan(t);
	float v = pano_hz + (sp.y - eye.y - lift) / fl * pano_fl / sqrt(1.0 + t * t);
	return vec2(a / (2.0 * PI), clamp(v, 0.5, pano_size.y - 0.5) / pano_size.y);
}
bool hovered(vec2 sp) {
	vec3 m = texture(mask, pano_uv(sp)).rgb;
	return distance(m, hover_col) < 0.08;
}

void fragment() {
	vec2 sp = rect_origin + UV * rect_size;   // (lift tilts the view: see pano_uv)
	float t = (sp.x - eye.x) / fl;
	float a = heading + atan(t);
	float v0 = pano_hz + (sp.y - eye.y - lift) / fl * pano_fl / sqrt(1.0 + t * t);
	float v = clamp(v0, 0.5, pano_size.y - 0.5);
	vec3 c = texture(pano, vec2(a / (2.0 * PI), v / pano_size.y)).rgb;
	if (v0 < 0.5) {
		// above the panorama's top the night sky carries on up, darkening as it climbs, with stars that turn with it.
		// Its colour is the panorama's top rows averaged over a short stretch (stars clipped out), so the grain and the
		// stars painted there are not dragged up into streaks; the grain is put back as fresh noise.
		vec3 top = vec3(0.0);
		for (int r = 0; r < 3; r++) {
			for (int i = -16; i <= 16; i++) {
				vec2 uv = vec2((a + float(i) * 0.0014) / (2.0 * PI), (1.5 + float(r) * 2.0) / pano_size.y);
				top += min(texture(pano, uv).rgb, vec3(0.16, 0.16, 0.24));
			}
		}
		top /= 99.0;
		float k = clamp((0.5 - v0) / 1100.0, 0.0, 1.0);
		c = mix(top, vec3(0.012, 0.014, 0.035), k);
		vec2 px = floor(vec2(a * pano_fl, v0));
		float n = fract(sin(dot(px, vec2(41.31, 289.17))) * 15731.743) - 0.5;
		c += n * vec3(0.08, 0.065, 0.025) * (1.0 - k);
		vec2 g = vec2(a * 240.0, v0 * 0.25);
		float h = fract(sin(dot(floor(g), vec2(12.9898, 78.233))) * 43758.5453);
		if (h > 0.985) c += vec3(0.85, 0.85, 0.95) * (h - 0.985) / 0.015 * smoothstep(0.35, 0.0, length(fract(g) - 0.5)) * (0.3 + 0.7 * k);
	}
	if (hover_amt > 0.0) {
		if (hovered(sp)) {
			c = mix(c, c * 1.22 + vec3(0.05, 0.035, 0.0), hover_amt);
			// a gold rim where the building meets what is not it
			float edge = 0.0;
			for (int k = 0; k < 8; k++) {
				float an = float(k) * PI / 4.0;
				if (!hovered(sp + vec2(cos(an), sin(an)) * 3.0)) edge = 1.0;
			}
			c = mix(c, vec3(1.0, 0.82, 0.45), edge * 0.85 * hover_amt);
		}
	}
	// the frame's edges falling into the dark, on the stage (the panorama itself has none)
	vec2 q = (sp - vec2(800.0, 500.0)) / vec2(1152.0, 720.0);
	c *= 1.0 - smoothstep(0.55, 1.0, length(q)) * vignette;
	COLOR = vec4(c, 1.0);
}
