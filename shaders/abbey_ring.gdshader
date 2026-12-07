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
const float SKY_ROW = 380.0;          // the panorama row (2x strip) where its painted sky starts handing over to the open sky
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

// the world direction through a stage point: the camera turned to `heading` and pitched up by the title's lift. A true
// pitch, so looking up the walls lean in and the sky opens overhead; at lift 0 it is exactly the flat view the yard
// has always had (Cole, 2026-12-06: a shift of the picture instead made the sky above read as the inside of a dome)
vec3 view_dir(vec2 sp) {
	float ph = atan(lift / fl);
	vec3 r = vec3((sp.x - eye.x) / fl, (eye.y - sp.y) / fl, 1.0);
	r = vec3(r.x, r.y * cos(ph) + sin(ph), cos(ph) - r.y * sin(ph));
	float ch = cos(heading), sh = sin(heading);
	return normalize(vec3(r.x * ch + r.z * sh, r.y, r.z * ch - r.x * sh));
}
// a view direction on the panorama: x in turns, y the cylinder row (negative above its top)
vec2 pano_at(vec3 d) {
	return vec2(atan(d.x, d.z) / (2.0 * PI), pano_hz - pano_fl * d.y / max(length(d.xz), 1e-4));
}
vec2 pano_uv(vec2 sp) {
	vec2 q = pano_at(view_dir(sp));
	return vec2(q.x, clamp(q.y, 0.5, pano_size.y - 0.5) / pano_size.y);
}
// ---- the sky above the panorama (the title looks up into it). Worked out from each pixel's true view direction
// with a real upward pitch, not from the panorama's cylinder: the cylinder drew every height as a ring round the
// viewer, so looking up the stars and cloud bands bent into a dome (Cole, 2026-12-06). Stars and the Milky Way sit on
// a sphere of directions and clouds on a flat layer overhead, so the sky opens out instead of closing in.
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
// a direction as a cube face and its square coordinates (-1..1): a grid on these never pinches at the zenith
vec3 to_face(vec3 d) {
	vec3 ad = abs(d);
	if (ad.x >= ad.y && ad.x >= ad.z) return vec3(d.x > 0.0 ? 0.0 : 1.0, d.y / ad.x, d.z / ad.x);
	if (ad.y >= ad.z) return vec3(d.y > 0.0 ? 2.0 : 3.0, d.x / ad.y, d.z / ad.y);
	return vec3(d.z > 0.0 ? 4.0 : 5.0, d.x / ad.z, d.y / ad.z);
}
vec3 from_face(float f, vec2 uv) {
	if (f < 0.5) return normalize(vec3(1.0, uv.x, uv.y));
	if (f < 1.5) return normalize(vec3(-1.0, uv.x, uv.y));
	if (f < 2.5) return normalize(vec3(uv.x, 1.0, uv.y));
	if (f < 3.5) return normalize(vec3(uv.x, -1.0, uv.y));
	if (f < 4.5) return normalize(vec3(uv.x, uv.y, 1.0));
	return normalize(vec3(uv.x, uv.y, -1.0));
}
// one layer of stars: one chance per cell of about `cell` stage px, `p` the odds of a star, `r` its radius in stage px.
// A star keeps its size and shape wherever it is in the sky (its distance is measured as an angle).
float stars(vec3 d, vec3 fc, float cell, float p, float r, float tw, float seed) {
	float n = floor(1.5708 * 760.0 / cell);
	vec2 g = (fc.yz * 0.5 + 0.5) * n;
	vec2 id = floor(g);
	float h = hash3(vec3(id, fc.x * 17.0 + seed));
	if (h > p) return 0.0;
	vec2 off = vec2(fract(h * 17.31), fract(h * 91.7)) * 0.7 + 0.15;
	vec3 sd = from_face(fc.x, (id + off) / n * 2.0 - 1.0);
	float dpx = length(d - sd) * 760.0;
	float b = 0.35 + 0.65 * fract(h * 53.1);
	b *= 1.0 - tw * (0.5 + 0.5 * sin(TIME * (1.3 + fract(h * 7.0) * 2.0) + h * 40.0));
	return b * smoothstep(r + 0.7, max(r - 0.5, 0.0), dpx);
}
// `up`: 0 at the panorama's top edge, 1 well clear of it
vec3 high_sky(vec3 d, float up, vec3 base) {
	vec3 c = base;
	vec3 fc = to_face(d);
	// the Milky Way: a band of light along a great circle, crossing the sky from the north-west, mottled, with dark lanes
	float band = dot(d, normalize(vec3(0.62, 0.38, -0.69)));
	float mw = exp(-pow(band / 0.2, 2.0)) * up;
	float mott = fbm(d * 3.2 + vec3(2.0, 7.0, 1.0));
	c += vec3(0.16, 0.16, 0.22) * mw * smoothstep(0.25, 0.75, mott) + vec3(0.03, 0.03, 0.05) * mw;
	c -= vec3(0.03, 0.03, 0.05) * mw * smoothstep(0.55, 0.7, fbm(d * 9.5 + vec3(5.0)));
	// stars: dust, then middling ones that twinkle, then a few bright ones
	float s = stars(d, fc, 11.0, 0.2 + 0.6 * mw, 0.55, 0.0, 0.0) * 0.55 + stars(d, fc, 5.0, 0.5 * mw, 0.45, 0.0, 9.0) * 0.4;
	s += stars(d, fc, 38.0, 0.32, 0.9, 0.35, 3.0);
	s += stars(d, fc, 150.0, 0.3, 1.5, 0.15, 6.0) * 1.4;
	c += vec3(0.86, 0.88, 0.97) * s * up;   // thinning out toward the panorama's own painted stars
	// cloud: banks on a flat layer overhead, drifting, dark slate with their undersides lit by the moon. Seen straight
	// up they are broad and near; toward the horizon they crowd together and thin, as a real cloud deck does.
	if (d.y > 0.0) {
		vec2 q = d.xz / max(d.y, 0.08);
		float drift = TIME * 0.012;
		vec3 cp = vec3(q * 0.85 + vec2(drift, 0.0), 0.0);
		float n = fbm(cp);
		float az = atan(d.x, d.z);
		vec2 to_moon = vec2(sin(-0.49), cos(-0.49));
		float nb = fbm(cp + vec3(to_moon * 0.05, 0.0));   // a little nearer the moon
		float cov = 0.52;
		float far = length(q);
		float cl = smoothstep(cov, cov + 0.16, n) * up * mix(1.0, 0.55, smoothstep(0.6, 1.6, far));
		float rim = clamp((n - nb) * 9.0, 0.0, 1.0) * cl;
		float moon = 1.0 - clamp(abs(atan(sin(az + 0.49), cos(az + 0.49))) / 1.5, 0.0, 1.0);
		vec3 body = mix(vec3(0.075, 0.085, 0.13), vec3(0.11, 0.12, 0.17), smoothstep(cov, cov + 0.4, n));
		c = mix(c, body, cl * 0.82);
		c += mix(vec3(0.12, 0.13, 0.18), vec3(0.42, 0.45, 0.55), moon) * rim * 0.75;
	}
	return c;
}
bool hovered(vec2 sp) {
	vec3 m = texture(mask, pano_uv(sp)).rgb;
	return distance(m, hover_col) < 0.08;
}

void fragment() {
	vec2 sp = rect_origin + UV * rect_size;   // (lift tilts the view: see pano_uv)
	vec3 d = view_dir(sp);
	vec2 pq = pano_at(d);
	float v0 = pq.y;
	float v = clamp(v0, 0.5, pano_size.y - 0.5);
	vec3 c = pano_rgb(vec2(pq.x, v / pano_size.y));
	// the sky: from a little below the panorama's top the painted sky hands over to the open sky worked out per
	// direction, over a band wide enough that no edge shows; painted things there (the church's cross, a roof, the
	// moon) stay, as only the dark blue of the painted sky is replaced
	float e = asin(clamp(d.y, -1.0, 1.0));
	float e0 = atan((pano_hz - SKY_ROW) / pano_fl);   // where the handover starts
	if (e > e0) {
		// the painted sky's own colour at that row (its median all round, measured from yard_0/1): one colour, not
		// sampled per column, so roofs and crosses at that row are not drawn up into the sky as streaks
		vec3 base = vec3(0.098, 0.114, 0.194);
		float rise = e - e0;
		vec3 sky = mix(base, vec3(0.012, 0.014, 0.035), smoothstep(0.0, 1.0, rise / (1.62 - e0)));
		vec3 fc = to_face(d);
		sky += (hash3(vec3(floor(fc.yz * 900.0), fc.x)) - 0.5) * vec3(0.05, 0.04, 0.02) * (1.0 - smoothstep(0.0, 0.6, rise));
		sky = high_sky(d, smoothstep(0.0, 0.55, rise), sky);
		float lum = dot(c, vec3(0.3, 0.5, 0.2));
		float skyness = v0 < 0.5 ? 1.0 : smoothstep(0.2, 0.13, lum) * smoothstep(-0.015, 0.03, c.b - c.r);
		c = mix(c, sky, smoothstep(0.0, 0.16, rise) * skyness);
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
