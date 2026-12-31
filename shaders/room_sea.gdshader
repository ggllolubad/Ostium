// The sea in the coast rooms (2026-12-31). NO DRAWING IS BENT: this sea is worked out, wave by wave, in the room's own space, and seen from the room's own eye. Waves are real ones (each
// length runs at its own speed), a breaker comes in, stands up, falls and runs out. What stands behind and in it comes from the room's model: <room>_sea.webp is the room drawn without its sea,
// <room>_seaz.webp how far off everything in it is, so that water rises and falls on a rock's foot where it should. Made by tools/art/room_sea.py, played by scripts/room_sea.gd.
// Metres: x across, y up, z into the room; the eye 1.2 m up, 652 units to a metre at one metre off.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D plate : filter_linear_mipmap, repeat_disable;
uniform sampler2D depth : filter_nearest, repeat_disable;
uniform sampler2D ripples : filter_linear_mipmap, repeat_enable;
uniform vec4 box = vec4(0.0, 0.0, 1480.0, 480.0);      // x, y, wide, high: the part of the painting this covers, its units
uniform float now = 0.0;
uniform vec4 sea = vec4(-0.4, 1.0, 0.1, 0.55);         // how high it lies, how large its waves are drawn (metres to a metre), how high they run near the shore, and out there
uniform vec2 out_there = vec2(9.5, 17.0);              // where the one goes over into the other
uniform vec2 dir = vec2(-0.1, -0.995);
uniform float far_z = 120.0;                           // where the sea ends: its horizon
uniform float flat_from = 34.0;
uniform vec4 breaker = vec4(0.0);                      // how high (0: none), where it stands and falls (z), from which x on, seconds from one to the next
uniform vec3 deep = vec3(0.08, 0.13, 0.15);
uniform vec3 thin = vec3(0.30, 0.42, 0.44);
uniform vec3 pale = vec3(0.52, 0.58, 0.61);            // the sky in it
uniform vec3 white = vec3(0.83, 0.86, 0.86);
uniform vec3 air = vec3(0.42, 0.47, 0.51);
uniform vec3 airz = vec3(14.0, 60.0, 0.55);
uniform vec4 bright = vec4(0.27, 0.19, 1.0, 0.0);      // the bright place in the sky: where (x / z), how wide, how strong
uniform float froth = 1.0;
uniform vec2 melt = vec2(0.0);                         // where this sea goes over into water the room paints itself (z from, to)
uniform vec2 under = vec2(0.0);                        // from where to where (the painting's x) a hull hangs low over it: there it lies in shadow
uniform float far_foam = 0.25;                         // how much of the foam is still seen far out
varying vec2 world;
varying vec2 rp;
varying vec4 vcol;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	vcol = COLOR;
	rp = box.xy + UV * box.zw;
}

float soft_noise(vec2 p) { return texture(ripples, p / 7.0).b * 2.0 - 1.0; }      // -1..1, a hump about a unit wide

const vec4 K = vec4(0.62, 1.13, 2.1, 3.7);      // the four trains of waves: how close (a metre), how high, how fast they turn
const vec4 A = vec4(1.0, 0.45, 0.20, 0.09);
const vec4 W = vec4(1.95, 2.75, 3.75, 5.0);

// height of the open sea at a place, without its scale; `ph`: where the great wave stands there
float open_sea(vec2 p, float px, out float ph1) {
	float a = dot(p, dir), c = -p.x * dir.y + p.y * dir.x;
	vec4 n = texture(ripples, vec2(c * 0.043, a * 0.043 + now * 0.004)) * 2.0 - 1.0;      // four slow humps at once: this runs at every step of every ray
	vec4 ph = a * K - now * W + vec4(0.0, 1.9, 0.7, 4.1) + 1.5 * n.b + 0.5 * sin(c * K * 0.37 + vec4(0.0, 1.9, 0.7, 4.1));
	vec4 pk = vec4(0.5) + 0.5 * sin(ph); pk *= pk * (0.6 + 0.4 * pk);
	vec4 see = smoothstep(vec4(3.0), vec4(7.0), 6.28 / (K * px));
	ph1 = ph.x;
	return dot(A * see, (pk * 1.25 - 0.40) * (vec4(0.80) + 0.55 * n.rgba));
}

// a wave that comes in, stands up, falls: how high at x, z; w how high it stands here, t how far before or behind its crest, `fallen` how far it has broken
float roller(float x, float z, float y, float turn, out float w, out float t, out float fallen) {
	float u = fract(now / breaker.w + turn - 0.030 * (x - breaker.z) + 0.012 * sin(x * 1.3 + turn * 20.0) + 0.008 * sin(x * 3.1 + turn * 7.0));
	float come = 1.0 - pow(clamp(u / 0.60, 0.0, 1.0), 0.85);
	float c = breaker.y + 8.5 * come - 0.55 * smoothstep(0.60, 0.80, u) + 0.32 * sin(x * 0.55) + 0.14 * sin(x * 1.37 + 3.0 + turn * 4.0);
	fallen = smoothstep(0.60, 0.72, u);
	float up = mix(0.30, 1.0, smoothstep(0.12, 0.56, u)) * (1.0 - 0.80 * smoothstep(0.62, 0.86, u)) * smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.86, u);
	float lean = 0.62 * smoothstep(0.36, 0.64, u) * (1.0 + 0.5 * fallen);
	w = smoothstep(breaker.z, breaker.z + 2.1, x) * (0.90 + 0.13 * sin(x * 0.9 + 1.0 + turn * 9.0) + 0.05 * sin(x * 3.7 + turn * 3.0 + now * 0.3)) * up;
	t = z + lean * pow(max(y - sea.x + 0.27, 0.0), 2.0) - c;
	float s = t < 0.0 ? mix(1.1, 0.46, smoothstep(0.1, 0.5, u)) : mix(2.2, 1.5, u), h = w * breaker.x * exp(-t * t / (s * s));
	float torn = fallen * (1.0 - smoothstep(0.80, 0.98, u));      // once it falls its top is torn to spray
	if (torn > 0.0 && h > 0.02) { h *= 1.0 + torn * (0.30 * soft_noise(vec2(x * 1.1 + turn * 5.0, z * 0.9 + now * 0.9)) + 0.13 * soft_noise(vec2(x * 2.6 + 2.0, z * 1.6 + now * 1.5))); }      // (more than this and it stands up in spikes like ice: the spray itself is thrown by room_sea.gd)
	return h;
}

struct Wave { float ph; float far; float w; float t; float fallen; float v; };

float height(vec2 p, float y, float px, out Wave q) {
	float far = smoothstep(out_there.x, out_there.y, p.y), ph;
	float h = sea.x + sea.y * mix(sea.z, sea.w, far) * open_sea(p / sea.y, px / sea.y, ph);
	q = Wave(ph, far, 0.0, 9.0, 0.0, 0.0);
	if (breaker.x > 0.0 && p.y < breaker.y + 14.0 && p.x > breaker.z) {
		float w, t, f, w2, t2, f2, a = roller(p.x, p.y, y, 0.0, w, t, f), b = roller(p.x, p.y, y, 0.5, w2, t2, f2);
		if (b > a) { w = w2; t = t2; f = f2; a = b; }
		h += a;
		q.w = w; q.t = t; q.fallen = f; q.v = clamp((y - sea.x) / max(breaker.x * w, 0.3), 0.0, 1.0);
	}
	return h;
}

vec2 cellr(vec2 i) { return vec2(fhash(i), fhash(i.yx + 17.3)); }
// a net of foam: thin where there is little, closed where there is much
float net(vec2 p, float k) {
	if (k <= 0.01) { return 0.0; }
	vec2 q = p * vec2(1.7, 2.6) + 0.6 * vec2(soft_noise(p * 1.7), soft_noise(p.yx * 1.7 + 3.0)), i = floor(q), f = fract(q); float a = 9.0, b = 9.0;
	for (int y = -1; y < 2; y++) { for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)); vec2 r = o + cellr(i + o) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) { b = d; } } }
	float e = sqrt(b) - sqrt(a), fine = texture(ripples, p * vec2(0.9, 1.3)).a, wide = soft_noise(p * vec2(2.4, 3.1));
	float n = smoothstep(0.24, 0.03, e) * 0.7 + (fine - 0.35) * 0.6;
	return clamp(smoothstep(1.02 - k, 1.35 - k, n + 0.55 * k + 0.25 * wide), 0.0, 1.0);
}

// how high the wave that was struck at zs stands over the ray one line, and two lines, of the picture higher up, metres: where it does not, that is its edge
vec2 over(vec2 ray, float zs) {
	Wave q; vec2 best = vec2(-9.0);
	for (int i = 0; i < 5; i++) { float z = zs * (0.99 + 0.05 * float(i)), y = 1.2 + ray.y * z, h = height(vec2(ray.x * z, z), y, z / 652.0, q) - y; best = max(best, vec2(h) - vec2(1.0, 2.3) / 652.0 * z); }
	return best;
}

float far_at(ivec2 i, ivec2 n) { vec4 c = texelFetch(depth, clamp(i, ivec2(0), n - 1), 0); float z = 2.0 * pow(2.0, (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0 * 6.4); return z > 158.0 ? 9000.0 : z; }      // (as far as that: open sky)

void fragment() {
	vec2 ray = vec2((rp.x - 740.0) / 652.0, (300.0 - rp.y) / 652.0);      // at one metre off
	float top = sea.x + sea.y * max(sea.z, sea.w) * 1.45 + breaker.x * 1.4, low = sea.x - sea.y * max(sea.z, sea.w) * 0.95;
	// the stretch of the ray that can meet water
	float z0 = 2.0, z1 = far_z;
	if (ray.y < -1e-4) { z0 = max(z0, (top - 1.2) / ray.y); z1 = min(z1, (low - 1.2) / ray.y); }
	else if (top < 1.2) { z0 = far_z; }
	else { z1 = min(z1, breaker.y + 11.0); }      // only a wave taller than the eye stands over the horizon
	z0 = max(z0, breaker.x > 0.0 ? 7.0 : 5.0);
	float zs = -1.0; Wave q; float px = 1.0 / 652.0;
	// what stands before all of it
	ivec2 n = textureSize(depth, 0); vec2 g = UV * vec2(n) - 0.5; ivec2 i0 = ivec2(floor(g)); vec2 f = fract(g);
	vec4 far4 = vec4(far_at(i0, n), far_at(i0 + ivec2(1, 0), n), far_at(i0 + ivec2(0, 1), n), far_at(i0 + ivec2(1, 1), n));
	vec4 pl = texture(plate, UV);
	float most = max(max(far4.x, far4.y), max(far4.z, far4.w));
	if (most < z0 && pl.a < 0.02) { discard; }
	// farther off than this a wave is thinner than a line of the picture: there it is a plain, and only its light moves
	float plain = flat_from, zp = ray.y < -1e-4 ? (sea.x - 1.2) / ray.y : 1e6;
	z1 = min(z1, min(most + 1.0, plain * 1.25));
	bool none = z0 >= z1;
	if (!none) {
		float za = z0, r = pow(z1 / z0, breaker.x > 0.0 ? 1.0 / 38.0 : 1.0 / 24.0);
		for (int i = 0; i <= 38; i++) {
			float y = 1.2 + ray.y * za, d = y - height(vec2(ray.x * za, za), y, za * px, q);
			if (d < 0.0) {      // between the last step and this one
				float a = i == 0 ? za : za / r, b = za;
				for (int j = 0; j < 5; j++) { float m = 0.5 * (a + b); y = 1.2 + ray.y * m; if (y < height(vec2(ray.x * m, m), y, m * px, q)) { b = m; } else { a = m; } }
				zs = b; break;
			}
			za *= r;
			if (za > z1 * 1.01) { break; }
		}
	}
	if (zp > plain && (zs < 0.0 || zs > plain)) { zs = zp < far_z ? zp : (zs > 0.0 && zs < far_z ? zs : -1.0); }
	else if (zs < 0.0 && zp < far_z && most > zp) { zs = zp; }
	if (zs < 0.0 && melt.y > melt.x && zp < plain) { zs = max(zp, melt.x); }      // where it has drawn back from the room's own water it lies flat
	if (zs < 0.0) { if (pl.a < 0.02) { discard; } COLOR = pl; }
	else {
		// how much of this point is water: what stands nearer hides it, asked at the four nearest points so that every edge stays smooth
		vec4 on = step(vec4(zs), far4), wt = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
		float cover = dot(on, wt); cover = smoothstep(0.25, 0.75, cover);
		if (cover < 0.01 && pl.a < 0.02) { discard; }
		float behind = dot(min(far4, vec4(300.0)), wt) - zs;      // metres to what stands behind it
		vec3 at = vec3(ray.x * zs, 1.2 + ray.y * zs, zs);
		Wave a, b; float e = max(zs * px * 1.5, 0.02 * sea.y);
		float sp = max(zs * px, 0.45 * zs * zs / 652.0 / max(1.2 - sea.x, 0.5));
		float h0 = height(at.xz, at.y, sp, q), hx = height(at.xz + vec2(e, 0.0), at.y, sp, a), ez = max(e, zs * zs / 652.0 / max(1.2 - sea.x, 0.5) * 1.2), hz = height(at.xz + vec2(0.0, ez), at.y, sp, b);      // (a line of the picture covers that much of the sea, looking so low over it)
		vec3 nn = normalize(vec3((h0 - hx) / e, 1.0, (h0 - hz) / ez));
		vec2 s = at.xz / sea.y;
		float foot_px = zs * zs / 652.0 / max(1.2 - sea.x, 0.5) / sea.y, see_ = smoothstep(2.6, 0.9, foot_px);
		float set = 0.45 * soft_noise(s * vec2(0.8, 1.1) - dir * now * 0.35) * see_ + 0.02 - 0.5 * smoothstep(3.0, 6.0, foot_px), pk1 = 0.5 + 0.5 * sin(q.ph), far = mix(0.35, 1.0, q.far);
		float br = smoothstep(0.62, 0.95, pk1 + set) * far, back = fract((q.ph - 1.5708) / 6.2832);      // where the great wave breaks; behind it the water still carries its foam
		float after = exp(-(1.0 - back) * 5.0) * smoothstep(-0.05, 0.40, set) * far;
		float near = pow(clamp(9.0 * sea.y / zs, 0.0, 1.0), 1.3);      // ripples finer than a line of the picture are not drawn as lines
		vec2 lean = ((texture(ripples, (s + dir * now * 0.45) / 2.1).rg - 0.5) + (texture(ripples, (s.yx - now * 0.13) / 1.27 + 0.3).rg - 0.5).yx) * near * mix(0.25, 1.0, see_);
		nn = normalize(nn + vec3(lean.x, 0.0, lean.y) * 0.55);
		vec3 v = normalize(vec3(-ray.x, -ray.y, -1.0));
		float fr = pow(1.0 - clamp(abs(dot(nn, v)), 0.0, 1.0), 3.0), high = clamp((at.y - sea.x) / (sea.y * max(sea.z, sea.w)) * 0.5 + 0.4, 0.0, 1.0);
		float away = clamp(nn.z * 1.4 + 0.35, 0.0, 1.0);      // the backs of the waves lean toward the light over there, their faces are dark
		vec3 c = mix(deep, thin, 0.55 * high * high + 0.25 * br);
		c = mix(c, pale, clamp(0.60 * fr * (0.35 + 0.65 * away), 0.0, 1.0));
		float glow = exp(-pow((ray.x - bright.x) / bright.y, 2.0)) * bright.z;
		c += pale * glow * away * (0.10 + 0.55 * smoothstep(0.55, 0.95, fr + lean.y)) ;
		c *= 1.0 + 0.35 * lean.y;
		// foam: where it breaks, what that leaves on the water behind it, and round whatever stands in it
		float foot = smoothstep(0.50, 0.05, behind + 0.20 * soft_noise(s * 2.3 + now * 0.2)) * 0.95;
		float k = clamp(max(max(0.80 * br, 0.50 * after) * froth, foot * (0.62 + 0.42 * soft_noise(s * vec2(0.9, 0.5) + now * 0.12))), 0.0, 1.15);
		vec2 fp = s - dir * 0.0; float fz = zs / sea.y;
		// near, a net that closes where there is much of it; farther off, as the painter does it: white heaped along the top of each great wave, ragged, with dark water between
		float top_ = smoothstep(0.86, 1.12, 0.5 + 0.5 * sin(q.ph - 0.35) + 0.55 * set + 0.30 * soft_noise(s * vec2(0.55, 0.30) - dir * now * 0.12) + 0.16 * soft_noise(s * vec2(2.3, 0.9) - dir * now * 0.6)) * (0.70 + 0.45 * soft_noise(s * vec2(3.1, 1.2) + now * 0.3)) * smoothstep(5.0, 2.2, foot_px);
		float fo = mix(net(fp, k), max(clamp(top_, 0.0, 1.0) * far, foot * net(fp, 0.55) * 0.8), smoothstep(5.0, 9.0, fz) * step(foot_px, 90.0)) * clamp(22.0 * froth / fz, max(far_foam, 0.55), 1.0);      // far off the net is finer than the picture: there only how much of it there is
		
		if (q.w > 0.02) {      // the wall of water: black green at its foot, sea glass where it thins, its top falling white. What it drags up runs in long streaks with the face
			float wv = q.v, yy = (at.y - sea.x) / breaker.x, face = smoothstep(0.14, 0.42, q.w) * smoothstep(0.75, 0.15, q.t) * smoothstep(-2.4, -1.2, q.t);
			float u = at.x * 1.5 + 0.9 * yy * yy + 0.45 * soft_noise(vec2(at.x * 0.7, yy * 0.8));
			float s1 = 1.0 - abs(texture(ripples, vec2(u * 0.30, yy * 0.22 - now * 0.10)).b * 2.0 - 1.0), s2 = 1.0 - abs(texture(ripples, vec2(u * 0.75 + 0.3, yy * 0.4 - now * 0.16)).b * 2.0 - 1.0);
			float vein = 0.62 * max(smoothstep(0.93, 0.995, s1), 0.7 * smoothstep(0.95, 0.998, s2)) * smoothstep(-0.45, 0.25, soft_noise(vec2(u * 0.8, yy * 1.6 - now * 0.5)));
			float edge = mix(1.02, 0.66, smoothstep(0.35, 1.0, q.w)); edge = mix(edge, -0.3, q.fallen);
			float rough = 0.20 * soft_noise(vec2(at.x * 3.3, yy * 2.4 - now * 0.9)) + 0.13 * soft_noise(vec2(at.x * 7.0, yy * 7.0 - now * 2.2)) + 0.07 * soft_noise(vec2(at.x * 18.0, yy * 20.0 - now * 4.0));
			float top_ = wv - edge + rough, crest = smoothstep(-0.02, 0.05, top_), low_ = smoothstep(0.26, 0.08, wv + 0.12 * soft_noise(vec2(at.x * 2.6, 1.0)));
			vec3 col = mix(deep * 0.55, deep * 1.15, smoothstep(0.08, 0.50, wv)); col = mix(col, thin * vec3(0.92, 1.12, 1.04), smoothstep(0.42, 0.95, wv));
			col *= 0.80 + 0.5 * clamp(0.5 + 1.1 * soft_noise(vec2(at.x * 0.8, yy * 0.7 - now * 0.2)), 0.0, 1.0);
			float lump = soft_noise(vec2(at.x * 3.1, yy * 5.0 - now * 2.0)) + 0.6 * soft_noise(vec2(at.x * 8.0, yy * 13.0 - now * 4.5)) + 0.35 * soft_noise(vec2(at.x * 21.0, yy * 30.0 - now * 8.0));
			vec3 fc = mix(thin * 1.05, white * 1.03, clamp(0.12 + 0.42 * lump + 0.55 * smoothstep(0.02, 0.25, top_) + 0.25 * smoothstep(0.80, 1.0, wv), 0.0, 1.0));
			float ff = clamp(max(crest, max(0.80 * vein, 0.8 * low_ * net(vec2(at.x * 1.4, yy * 3.0 - now * 0.6), 0.55))), 0.0, 1.0);
			c = mix(c, mix(col, fc, ff), face); fo *= 1.0 - face;
			fo = max(fo, (1.0 - face) * q.fallen * net(at.xz * 1.2, 0.8) * smoothstep(0.02, 0.2, q.w));
		}
		vec3 fw = white * (0.62 + 0.30 * clamp(0.5 + lean.y * 2.0 + 0.4 * soft_noise(s * 2.1), 0.0, 1.0)) * mix(1.0, 0.80, smoothstep(12.0, 40.0, zs / sea.y));      // foam has its own light and shade: it is heaped, not painted flat
		c = mix(c, fw, fo * mix(1.0, 0.55 + 0.4 * soft_noise(s * vec2(2.6, 1.0) + now * 0.3), foot));
		// the pen: a dark line along the top of a wave that stands before something farther off, broken where it falls white
		vec2 ov = over(ray, zs); float ln = max(smoothstep(0.004, -0.010, ov.x), 0.55 * smoothstep(0.004, -0.012, ov.y));
		c = mix(c, deep * 0.55, ln * (1.0 - mix(0.72, 0.25, smoothstep(9.0, 13.0, zs)) * max(fo, q.fallen)) * smoothstep(30.0 * sea.y, 12.0 * sea.y, zs) * 0.9);
		c = mix(c, pl.rgb * 0.60, step(0.02, pl.a) * 0.55 * smoothstep(1.6 * sea.y, 0.0, behind));      // what stands in it darkens the water at its foot
		c = mix(c, deep * vec3(0.17, 0.25, 0.26), 0.94 * smoothstep(under.x - 2.0, under.x + 8.0, rp.x) * smoothstep(under.y + 2.0, under.y - 8.0, rp.x));
		c = mix(c, air, airz.z * smoothstep(airz.x, airz.y, zs));
		vec2 far_edge = abs(rp.xx / 1480.0 - 0.5) * 2.0; c *= 1.0 - 0.3 * pow(far_edge.x, 2.6);
		COLOR = vec4(mix(pl.rgb, c, cover), max(cover, pl.a));
	}
	// the fight's lights on it, as on the painted room (shaders/room_fx.gdshader)
	vec3 F = thrown_on(world, vec3(0.0, 0.3, 0.95), 0.0) * 0.76 * mix(0.06, 1.0, smoothstep(30.0, 11.0, zs > 0.0 ? zs : 99.0));
	COLOR.rgb = COLOR.rgb * (1.0 + F * 1.2) + max(F, vec3(0.0)) * 0.03;
	COLOR.a *= smoothstep(0.0, 0.004, UV.y);
	if (melt.y > melt.x && ray.y < 0.0) { COLOR.a *= max(smoothstep(under.x, under.x + 6.0, rp.x) * step(rp.x, under.y) * step(1.0, under.y), smoothstep(melt.x, melt.y, min(zs > 0.0 ? zs : 999.0, (sea.x - 1.2) / ray.y) + 0.2 * sin(ray.x * 40.0 + now * 0.7))) * smoothstep(far_z * 0.80, far_z * 0.50, (sea.x - 1.2) / ray.y); }
	COLOR *= vcol;
}
