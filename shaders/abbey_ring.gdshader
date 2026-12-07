// The abbey yard seen from its middle (Cole, 2026-12-05: the ring abbey, pre-rendered ink): the yard is baked as one
// 360-degree cylindrical panorama (art/abbey_mock/pano.py) and this turns it back into a true flat perspective view at
// any heading, so straight walls stay straight as the player turns. Works the same on Forward+ and Compatibility.
shader_type canvas_item;

uniform sampler2D pano : source_color, filter_linear;    // the strip's first half (with a few wrapped columns either side)
uniform sampler2D pano1 : source_color, filter_linear;   // and its second (Cole, 2026-12-06: baked at 2x, so in two halves
uniform float pano_pad = 8.0;                            // to stay under 8192 px a texture; pano.py --split)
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

// the panorama's colour at uv (x in turns, any value; y 0..1), read from whichever half holds it
vec3 pano_rgb(vec2 uv) {
	float hw = pano_size.x * 0.5, x = fract(uv.x) * pano_size.x, tw = hw + 2.0 * pano_pad;
	if (x < hw) {
		return textureLod(pano, vec2((x + pano_pad) / tw, uv.y), 0.0).rgb;
	}
	return textureLod(pano1, vec2((x - hw + pano_pad) / tw, uv.y), 0.0).rgb;
}

vec2 pano_uv(vec2 sp) {
	float t = (sp.x - eye.x) / fl;
	float a = heading + atan(t);
	float v = pano_hz + (sp.y - eye.y - lift) / fl * pano_fl / sqrt(1.0 + t * t);
	return vec2(a / (2.0 * PI), clamp(v, 0.5, pano_size.y - 0.5) / pano_size.y);
}
// ---- the sky above the panorama (the title looks up into it): stars, the Milky Way and drifting cloud, all fixed to
// the heavens (they turn with the view) and periodic round the full circle, so nothing jumps where the angle wraps
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vnoise(vec3 p) {
	vec3 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
		mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {
	float s = 0.0, w = 0.5;
	for (int i = 0; i < 5; i++) { s += w * vnoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); w *= 0.5; }
	return s;
}
// the sky point at angle a (radians) and panorama row v (negative above its top) as a point on a cylinder, in units of `px`
vec3 skyp(float a, float v, float px, float stretch) {
	float R = 760.0 / px;   // (in stage px: the sky above keeps its size whatever the panorama's resolution)
	return vec3(cos(a) * R, v / (px / stretch), sin(a) * R);
}
// one layer of stars: one chance per cell of `cell` px, `p` the odds of a star, `r` its radius in px
float stars(float a, float v, float cell, float p, float r, float tw) {
	float n = floor(2.0 * PI * 760.0 / cell);
	vec2 g = vec2(a / (2.0 * PI) * n, v / cell);
	vec2 id = floor(g);
	id.x = mod(id.x, n);
	float h = fract(sin(dot(id, vec2(12.9898, 78.233)) + cell) * 43758.5453);
	if (h > p) return 0.0;
	vec2 off = vec2(fract(h * 17.31), fract(h * 91.7)) * 0.7 + 0.15;
	float d = length((fract(g) - off) * cell);
	float b = 0.35 + 0.65 * fract(h * 53.1);
	b *= 1.0 - tw * (0.5 + 0.5 * sin(TIME * (1.3 + fract(h * 7.0) * 2.0) + h * 40.0));
	return b * smoothstep(r + 0.7, max(r - 0.5, 0.0), d);
}
vec3 high_sky(float a, float v0, vec3 base) {
	vec3 c = base;
	float up = smoothstep(-20.0, -260.0, v0);   // how far into the sky above the panorama
	float aw = mod(a, 2.0 * PI);
	// the Milky Way: a faint river of light rising across the sky, mottled, thick with dust stars
	float mw_v = -620.0 + 360.0 * sin(aw + 0.9);
	float mw = exp(-pow((v0 - mw_v) / 200.0, 2.0)) * smoothstep(-60.0, -420.0, v0);
	float mott = fbm(skyp(aw, v0, 260.0, 1.6));
	c += vec3(0.16, 0.16, 0.22) * mw * smoothstep(0.25, 0.75, mott) + vec3(0.03, 0.03, 0.05) * mw;
	c -= vec3(0.03, 0.03, 0.05) * mw * smoothstep(0.55, 0.7, fbm(skyp(aw, v0, 90.0, 2.5) + vec3(5.0)));   // its dark lanes
	// stars: dust, then middling ones that twinkle, then a few bright ones with a soft glow
	float s = stars(aw, v0, 11.0, 0.28 + 0.6 * mw, 0.55, 0.0) * 0.55 + stars(aw, v0 + 9000.0, 5.0, 0.5 * mw, 0.45, 0.0) * 0.4;
	s += stars(aw, v0 + 3000.0, 38.0, 0.32, 0.9, 0.35);
	s += stars(aw, v0 + 6000.0, 150.0, 0.3, 1.5, 0.15) * 1.4;
	c += vec3(0.86, 0.88, 0.97) * s * (0.55 + 0.45 * up);
	// cloud: banks that drift slowly along the sky, dark slate with their undersides lit by the moon below them
	float drift = TIME * 0.0035;
	vec3 q = skyp(aw + drift, v0, 260.0, 1.5);
	float n = fbm(q);
	float nb = fbm(skyp(aw + drift, v0 + 26.0, 260.0, 1.5));   // a little lower in the sky
	float cov = mix(0.5, 0.56, smoothstep(-200.0, -1400.0, v0));
	float cl = smoothstep(cov, cov + 0.16, n) * up;
	float rim = clamp((n - nb) * 9.0, 0.0, 1.0) * cl;
	float moon = 1.0 - clamp(abs(atan(sin(a + 0.49), cos(a + 0.49))) / 1.5, 0.0, 1.0);
	vec3 body = mix(vec3(0.075, 0.085, 0.13), vec3(0.11, 0.12, 0.17), smoothstep(cov, cov + 0.4, n));
	c = mix(c, body, cl * 0.82);
	c += mix(vec3(0.12, 0.13, 0.18), vec3(0.42, 0.45, 0.55), moon) * rim * 0.75;
	return c;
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
	vec3 c = pano_rgb(vec2(a / (2.0 * PI), v / pano_size.y));
	float ps = pano_fl / 760.0;   // panorama px per stage px
	v0 /= ps;                     // the sky above is worked out in stage px
	if (v0 < 40.0) {
		vec3 pc = c;
		// above the panorama's top the night sky carries on up, darkening as it climbs, with stars that turn with it.
		// Its colour is the panorama's top rows averaged over a short stretch (stars clipped out), so the grain and the
		// stars painted there are not dragged up into streaks; the grain is put back as fresh noise.
		vec3 top = vec3(0.0);
		for (int r = 0; r < 3; r++) {
			for (int i = -16; i <= 16; i++) {
				vec2 uv = vec2((a + float(i) * 0.0014) / (2.0 * PI), (1.5 + float(r) * 2.0) * ps / pano_size.y);
				top += min(pano_rgb(uv), vec3(0.16, 0.16, 0.24));
			}
		}
		top /= 99.0;
		float k = clamp((0.5 - min(v0, 0.5)) / 1100.0, 0.0, 1.0);
		c = mix(top, vec3(0.012, 0.014, 0.035), k);
		vec2 px = floor(vec2(a * 760.0, v0));
		float n = fract(sin(dot(px, vec2(41.31, 289.17))) * 15731.743) - 0.5;
		c += n * vec3(0.08, 0.065, 0.025) * (1.0 - k);
		c = high_sky(a, v0, c);
		c = mix(pc, c, smoothstep(40.0, 0.5, v0));   // the panorama's top rows eased into it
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
