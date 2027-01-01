// The sea in the coast rooms (rebuilt 2026-12-31, second time). NO DRAWING IS BENT: this sea is worked out in the room's own space and seen from the room's own eye. It is built as an inker
// builds one: wave behind wave, each a line of crests of its own that comes in from far out, one after the other, always as long apart in time; nearer the shore the water is shallow, so they
// go slower, crowd together, stand up, fall and run out. For each point of the picture the nearest wave that stands over it is found, so every crest has a clean edge, however low one looks
// over the water. (The first sea was a surface followed ray by ray: seen that low it was torn rows of dots.)
// What stands behind and in it comes from the room's model: <room>_sea.webp is the room drawn without its sea, <room>_seaz.webp how far off everything in it is. Made by tools/art/room_sea.py,
// played by scripts/room_sea.gd. Metres: x across, y up, z into the room; the eye 1.2 m up, 652 units to a metre at one metre off.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D plate : filter_linear_mipmap, repeat_disable;
uniform sampler2D depth : filter_nearest, repeat_disable;
uniform sampler2D ripples : filter_linear_mipmap, repeat_enable;
uniform vec4 box = vec4(0.0, 0.0, 1480.0, 480.0);      // x, y, wide, high: the part of the painting this covers, its units
uniform float now = 0.0;
uniform float level = -0.4;                            // how high the water lies
uniform vec4 swell = vec4(5.0, 5.0, 0.2, 6.5);         // the nearest wave (z), from it to the next there, how much farther apart with every metre out, seconds from one to the next
uniform vec4 tall = vec4(0.10, 0.20, 9.0, 18.0);       // how high they are, as a part of the way from one to the next: near, out there, and where the one goes over into the other (z)
uniform float slant = 0.0;                             // how far a line of crests falls back with each metre across
uniform float ragged = 0.35;                           // and how far it wanders
uniform float far_z = 120.0;                           // where the sea ends: its horizon
uniform vec4 breaker = vec4(0.0);                      // how high it stands up (0: none does), where it falls (z), from which x on, over how many metres it rises there
uniform vec3 deep = vec3(0.08, 0.13, 0.15);
uniform vec3 thin = vec3(0.30, 0.42, 0.44);
uniform vec3 pale = vec3(0.52, 0.58, 0.61);            // the sky in it
uniform vec3 white = vec3(0.83, 0.86, 0.86);
uniform vec3 air = vec3(0.42, 0.47, 0.51);
uniform vec3 airz = vec3(14.0, 60.0, 0.55);
uniform vec4 bright = vec4(0.27, 0.19, 1.0, 0.0);      // the bright place in the sky: where (x / z), how wide, how strong
uniform float froth = 1.0;
uniform float pen = 1.0;                              // how heavy the pen lies on its crests
uniform float glitter = 0.0;                          // a quiet sea under a pale sky: its light lies on it in flat broken strokes, and the waves are only told by where those open and close
uniform float wild = 0.80;                             // how high a wave must be, of its kind, to fall white out at sea
uniform vec4 runup = vec4(0.0);                        // the breaker run out: how high it lifts the water on the shore, how far it comes in (z: to), how long until it has drained (s), 0 stone 1 sand
uniform vec2 melt = vec2(0.0);                         // where this sea goes over into water the room paints itself (z from, to): there only its waves go on, over the painted water
#define HEAD mix(1.9, 3.0, smoothstep(0.6, 1.5, breaker.x))      // heads of foam to as many metres as the breaker is high
uniform float awash = 0.0;                             // so many metres of a rock's foot stand under surf, as it was painted
uniform vec3 calm = vec3(0.93, 0.97, 0.97);            // and the colour of that water, which the sea takes on as it comes near
uniform vec3 shade = vec3(0.10, 0.16, 0.17);
uniform vec2 under = vec2(0.0);                        // from where to where (the painting's x) a hull hangs low over it: there it lies in shadow
varying vec2 world;
varying vec2 rp;
varying vec4 vcol;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	vcol = COLOR;
	rp = box.xy + UV * box.zw;
}

// noise read at a set fineness (no seams where one wave ends and the next begins): -1..1, a hump about a unit wide
float hump(vec2 p, float lod) { return textureLod(ripples, p / 7.0, max(lod, 0.0)).b * 2.0 - 1.0; }
float far_of(float u) { return swell.x + swell.y * (exp(swell.z * u) - 1.0) / swell.z; }      // where the wave stands that is u waves out
float gap(float z) { return swell.y + swell.z * (z - swell.x); }                               // from one to the next there

// Heaped white water: round backs of every size with a cleft between (|noise|, whose valleys are sharp and whose tops are round; the other way about it stands in peaks. Never cells, which are read as cobbles, never streaks, which are read as snow on a hill).
float heapd(vec2 q, float lod) { return sqrt(0.50 * abs(hump(q * 0.62, lod - 1.0)) + 0.30 * abs(hump(q * 1.45 + 5.0, lod)) + 0.20 * abs(hump(q * 3.4 + 11.0, lod + 1.2))); }
// x: how far it stands out, y: the light on it (from above), z: a cleft. `lod`: how fine one line of the picture is there
vec3 billows(vec2 p, float churn, float lod) {
	vec2 q = p * vec2(1.0, 0.80) + 0.16 * vec2(hump(p * 0.55 + vec2(0.0, churn * 0.31), 1.0), hump(p * 0.55 + vec2(9.0, -churn * 0.27), 1.0)) + 0.10 * vec2(hump(p * 2.6 + churn * 0.4, 0.0), hump(p.yx * 2.6 - churn * 0.3, 0.0));      // (stirred harder it was marble, with an eye in it)
	float h = heapd(q, lod), up = heapd(q + vec2(-0.09, 0.22), lod), wide = heapd(q * 0.45 + 3.0, 0.0) - heapd(q * 0.45 + 3.0 + vec2(-0.10, 0.26), 0.0);
	float froth_ = hump(p * 7.3 + vec2(0.0, churn * 0.9), lod + 1.6), pits = smoothstep(0.30, 0.62, hump(p * 4.1 + vec2(3.0, churn * 0.7), lod + 0.8) + 0.45 * hump(p * 9.0 + 5.0, lod + 1.9));      // bubbles and torn holes: the grain of it
	return vec3(h, clamp(0.60 + 1.25 * (h - up) + 1.3 * wide + 0.45 * (h - 0.52) + 0.18 * froth_ - 0.28 * pits, 0.0, 1.0), max(smoothstep(0.30, 0.18, h), 0.55 * pits));
}
float top1(float x, float y, float lod) { float k = 1.0 - clamp(abs(hump(vec2(x, y), lod)) * 3.4, 0.0, 1.0); return sqrt(1.0 - k * k); }      // a round head
float tops(float x, float churn) { return 0.62 * top1(x * 0.55, churn * 0.13, 4.0) + 0.27 * top1(x * 1.3, 3.0 + churn * 0.21, 4.0) + 0.11 * top1(x * 3.0, 5.0 + churn * 0.33, 3.5); }      // their line against what stands behind

struct Wave { float z; float x; float h; float row; float id; float broke; float fall; float gap; float wall; float spent; };

Wave wave(float u, float id, float rx) {
	Wave w; w.id = id;
	float z = far_of(u), g = gap(z), x = rx * z;
	z += slant * x + g * ragged * (hump(vec2(x / g * 0.42 + id * 3.71, id * 1.37), 0.0) + 0.35 * hump(vec2(x / g * 1.3 + id * 1.9, id * 2.11 + 4.0), 0.0));
	w.z = z; w.x = rx * z; w.gap = g;
	float k = mix(tall.x, tall.y, smoothstep(tall.z, tall.w, z));
	// how high it is changes along it and as it goes: groups rise and die away
	float a = 0.5 + 0.5 * hump(vec2(w.x / g * 0.55 + id * 5.3, id * 2.9 + now * 0.05), 0.0), b = hump(vec2(w.x / g * 1.9 - id * 2.3, id * 1.7 - now * 0.09), 0.0);
	float rel = clamp(0.30 + 0.85 * a + 0.16 * b, 0.12, 1.2);
	w.h = k * g * rel;
	w.broke = smoothstep(wild, wild + 0.24, rel + 0.10 * hump(vec2(id * 7.7, now * 0.23), 0.0)); w.fall = 0.0; w.wall = 0.0; w.spent = 0.0;
	if (breaker.x > 0.0) {      // it feels the ground: it stands up, its top goes over, it falls and runs out
		float on = smoothstep(breaker.z, breaker.z + breaker.w, w.x), d = far_of(u) - breaker.y + 1.5 * hump(vec2(w.x * 0.11 + id * 4.4, id * 3.3), 4.0);      // (not all along it at once)
		// it stands up, its top goes over, and what has fallen is half as high and level: white water that runs on, and runs out. (It never keeps the shape of the wave it was: that stood there as a snowy peak and sank)
		float q_ = mix(0.42, 1.0, smoothstep(0.6, 1.5, breaker.x)), up = smoothstep(7.5 * q_, 0.6, d), down_ = smoothstep(0.6, -0.9, d), out_ = smoothstep(-0.7, -2.5, d), c_ = hump(vec2(w.x * 0.55 / breaker.x + id * 1.7, id * 4.1 + now * 0.06), 0.0);
		w.fall = on * on * smoothstep(1.3, -0.5, d);
		w.wall = on * smoothstep(8.5 * q_, 3.5 * q_, d); w.spent = on * out_; w.z = mix(w.z, max(w.z - 1.7 * smoothstep(0.1, -2.4, d), breaker.y - 1.45), on); w.x = rx * w.z;      // it goes on forward as it falls, it does not sink where it stands; the shore stops it, and there wash() takes over
		w.h = mix(w.h, breaker.x * up * mix(0.74 + 0.12 * b + 0.34 * a + 0.16 * c_, 0.44 + 0.07 * b + 0.10 * a, down_) * mix(1.0, 0.05, out_), w.wall);
		w.broke = max(w.broke * (1.0 - on * smoothstep(8.0, 4.0, d)), on * on * smoothstep(3.4, 0.9, d));      // (its shoulder, where it is low, does not fall white)
	}
	if (w.z > far_z * 0.35) { w.h *= smoothstep(far_z, far_z * 0.35, w.z); w.z = min(w.z, far_z); w.x = rx * w.z; }
	return w;
}

vec2 cellr(vec2 i) { return vec2(fhash(i), fhash(i.yx + 17.3)); }
// a net of foam: threads where there is little, closed where there is much
float net(vec2 p, float k, float soft) {      // `soft`: how much of it one line of the picture covers
	if (k <= 0.01) { return 0.0; }
	vec2 q = p * vec2(1.7, 2.3) + 0.55 * vec2(hump(p * 1.7, 0.0), hump(p.yx * 1.7 + 3.0, 0.0)), i = floor(q), f = fract(q); float a = 9.0, b = 9.0;
	for (int y = -1; y < 2; y++) { for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)); vec2 r = o + cellr(i + o) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) { b = d; } } }
	float e = sqrt(b) - sqrt(a), n = smoothstep(0.26 + soft, 0.02 - soft, e) * 0.8 + 0.35 * hump(p * vec2(2.4, 3.1), 7.0 * min(soft, 1.0));
	return clamp(smoothstep(1.0 - k - 0.35 * soft, 1.30 - k + 0.9 * soft, n + 0.45 * k), 0.0, 1.0);
}

// the lace that foam lies in once it is spread out: closed while there is much of it, then holes, then threads. thick: 1 .. 0
float lace(vec2 p, float thick, float lod) {
	vec2 q = p + 0.30 * vec2(hump(p * 0.7, 0.0), hump(p.yx * 0.7 + 4.0, 0.0));
	float v = 0.62 * (1.0 - abs(hump(q * 0.95, lod))) + 0.38 * (1.0 - abs(hump(q * 2.3 + 6.0, lod + 1.0))), at = mix(0.90, 0.34, thick);
	return smoothstep(at - 0.05, at + 0.05, v);
}

float far_at(ivec2 i, ivec2 n) { vec4 c = texelFetch(depth, clamp(i, ivec2(0), n - 1), 0); float z = 2.0 * pow(2.0, (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0 * 6.4); return z > 158.0 ? 9000.0 : z; }      // (as far as that: open sky)

float shade_at(float x) { return smoothstep(under.x - 2.0, under.x + 8.0, x) * smoothstep(under.y + 2.0, under.y - 8.0, x); }

// the sea at a point of the picture; `edge`: how near (lines) the top of a wave is
vec4 look(vec2 at_, vec4 pl, float unit, out float edge) {
	vec2 rq = at_, ray = vec2((rq.x - 740.0) / 652.0, (300.0 - rq.y) / 652.0);      // at one metre off
	float eye = 1.2 - level; edge = 99.0;
	// the nearest wave that stands over this point
	float t = now / swell.w, beat = floor(t), late = fract(t);
	Wave w, near_, q; bool hit = false; vec4 o = vec4(0.0); near_.row = 1e5; near_.z = swell.x * 0.7; near_.h = 0.0; near_.broke = 0.0; near_.fall = 0.0; near_.gap = swell.y;
	for (int i = 0; i < 15; i++) {
		q = wave(float(i) - late, float(i) + beat, ray.x);
		float lk = mix(1.0 / q.gap, 0.42, q.wall), lumps = q.broke * ((0.10 * q.fall * hump(vec2(q.x * lk * 2.2 + q.id, now * 0.8), 0.0) + 0.10 * hump(vec2(q.x * lk * 4.0 + q.id * 3.0, now * 0.55 + q.id), 1.5) + 0.05 * hump(vec2(q.x * lk * 10.0, now * 0.9 + q.id), 1.5)));      // where it falls white its edge is broken
		q.h *= 1.0 + lumps * (1.0 - 0.6 * q.fall); if (q.fall > 0.0) { q.h += q.h * 0.25 * q.fall * (tops(ray.x * breaker.y * HEAD / breaker.x + q.id * 5.0, now) - 0.6); }
		q.row = 300.0 + (eye - q.h) * 652.0 / q.z;
		edge = min(edge, abs(rq.y - q.row));
		if (rq.y >= q.row || q.z >= far_z) { w = q; hit = rq.y >= q.row; break; }
		near_ = q;
	}
	float plane = ray.y < -1e-4 ? eye / -ray.y : 1e6;      // where one looks at the water as if it lay still
	if (!hit) { return pl; }
	{
		float m = w.z / 652.0, below = (rq.y - w.row) * m;      // metres under its crest
		float trough = (eye + 0.10 * w.h) / max(-ray.y, 1e-4);   // where the ray meets the low water before it
		float zs = clamp(trough, near_.z, w.z), s = clamp((w.z - trough) / max(w.z - near_.z, 0.5), 0.0, 1.0);      // 0 at the foot of its face, 1 at the crest of the nearer one
		// what stands before it, asked at the four nearest points so that every edge stays smooth
		ivec2 n = textureSize(depth, 0); vec2 g = (rq - box.xy) / box.zw * vec2(n) - 0.5; ivec2 i0 = ivec2(floor(g)); vec2 f = fract(g);
		vec4 far4 = vec4(far_at(i0, n), far_at(i0 + ivec2(1, 0), n), far_at(i0 + ivec2(0, 1), n), far_at(i0 + ivec2(1, 1), n));
		vec4 wt = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
		float lap = zs < 24.0 ? 0.07 * hump(vec2(ray.x * zs * 4.0, now * 0.7 + zs * 0.3), 0.0) + 0.03 * hump(vec2(ray.x * zs * 11.0, now * 1.3), 0.0) : 0.0;      // (it laps at what stands in it, and comes over wood as a film: never a ruled line)
		float climb = clamp(1.0 - below / max(w.h, 0.05), 0.0, 1.0) + 0.22 * hump(vec2(ray.x * zs * 3.1 + w.id, now * 0.4), 0.0) + 0.10 * hump(vec2(ray.x * zs * 9.0, now * 0.8 + w.id), 0.0);      // (what it comes upon goes under from the foot up, with an edge: both halves shown through each other were a ghost of a post)
		float cover = smoothstep(0.35, 0.65, dot(zs < 24.0 ? smoothstep(vec4(-0.05), vec4(0.05), clamp((far4 - zs - lap) / 1.1 + 0.5, vec4(0.0), vec4(1.0)) * 1.5 - 0.15 - vec4(mix(0.35, climb, step(w.z - 0.1, zs)))) : step(vec4(zs), far4), wt)), behind = dot(min(far4, vec4(300.0)), wt) - zs;
		float rocks = awash > 0.0 ? smoothstep(17.3, 18.3, zs + behind) : 0.0, surf = rocks * smoothstep(0.3, 0.9, pl.a);      // (rocks that far out only: posts and ribs on the shore stand in the water as they are)
		if (awash > 0.0) { float keep = awash > 20.0 ? 8.0 : 0.0; cover = min(cover * mix(1.0, smoothstep(keep, keep + 1.5, behind), rocks) + smoothstep(-awash, -0.2 * awash, behind) * surf, 1.0); }      // (added, not the larger of the two: where the one goes over into the other half of each was left, and the bare ground shone through in pale dashes. a wave does not slap up a rock in patches: it swells over its foot. Over 20: what stands in the sea keeps the edge the painter gave it, the water never climbs it)
		float lip_ = 0.0;
		if (awash > 20.0) {      // the water laps up and down the wood that stands in it, each at its own moment, with a thin light edge
			float fz = dot(min(far4, vec4(300.0)), wt), up = 1.2 + ray.y * fz - level - 0.02 - 0.045 * hump(vec2(ray.x * fz * 2.6, now * 0.55), 0.0) - 0.022 * hump(vec2(ray.x * fz * 7.0 + 4.0, now * 1.1), 0.0), on_ = step(fz, 17.0) * step(12.5, fz);
			cover = max(cover, on_ * smoothstep(0.02, -0.02, up)); lip_ = on_ * smoothstep(0.045, 0.0, abs(up)) * smoothstep(-0.5, 0.3, hump(vec2(ray.x * fz * 5.0, now * 0.4), 0.0));
		}
		if (cover < 0.01) { return pl; }

		float yw = 1.2 + ray.y * w.z - level;      // metres over the still water: what is drawn on a face is laid by this, not by its ragged top
		float G = w.gap, fine = zs / 652.0, deepz = zs * zs / (652.0 * eye);      // metres to a line of the picture, across and into it
		vec2 at = vec2(ray.x * zs, min(trough, w.z) - 1.6 * below * smoothstep(0.4, 0.0, s));      // (down a face, too, the water has length)
		float hw = clamp(w.h / (tall.y * G + 1e-3), 0.0, 1.6), hn = clamp(near_.h / (tall.y * near_.gap + 1e-3), 0.0, 1.6);
		float face = smoothstep(1.15, 0.10, below / max(w.h * 1.22, 1e-3)) * smoothstep(0.02, 0.25, hw);      // 1 at its crest, 0 at its foot
		// the skin of the water: long low ripples that ride in with it, finer the nearer they are
		float lod = log2(max(fine * 0.55, deepz) * 512.0 / 7.0 / 0.9);
		vec2 rip = at * vec2(0.55, 1.0) / 0.9;
		float skin = hump(rip + vec2(0.0, now * 0.30), lod) + 0.6 * hump(rip * 2.3 + vec2(3.0, now * 0.40), lod + 1.2);
		float dash = hump(vec2(at.x / G * 2.6, (s * 5.0 + w.id * 7.0)) + vec2(now * 0.05, 0.0), 0.0);

		vec3 c = mix(deep, mix(deep, thin, 0.55), 0.35 + 0.35 * skin);
		c = mix(c, mix(thin, pale, 0.70), clamp(pow(s, 1.7) * (0.25 + 0.55 * hn) + 0.10 * dash + 0.16 * smoothstep(0.2, 0.8, skin), 0.0, 0.8));      // the backs of the waves lean toward the light over there
		vec3 wall = mix(deep * 0.62, mix(deep, thin, 0.85), face * face);                                         // their faces are dark, and thin out to glass toward the top
		c = mix(c, wall * (1.0 + 0.16 * skin), clamp(smoothstep(0.0, 0.30, face) * (0.45 + 0.55 * hw), 0.0, 1.0));
		float glow = exp(-pow((ray.x - bright.x) / bright.y, 2.0)) * bright.z;
		c += pale * glow * (0.10 + 0.42 * smoothstep(0.10, 0.75, skin + 0.35 * s)) * (1.0 - 0.75 * smoothstep(0.0, 0.4, face));

		// foam. On the crest where it breaks, ragged, hanging down the face; on the back of the wave that has passed, a net that thins
		if (melt.y > melt.x) { c = mix(c, calm * (1.0 - 0.20 * face * hw + 0.03 * skin), (1.0 - 0.75 * glitter) * smoothstep(melt.y + 11.0, melt.y, trough)); }
		if (glitter > 0.0) {      // two sets of strokes that cross, each lying flat; thick on the backs of the waves, thin on their faces: the same as the room's own still water has (lying() in room_move.gdshaderinc)
			float ro = max(rq.y - 300.0 - eye * 652.0 / far_z, 0.0) + 7.0, lv = log2(ro) * 0.60, wx = 0.78 * ray.x * 652.0 / clamp(ro / 45.0, 0.30, 1.3);
			float g1 = textureLod(ripples, vec2(wx / 330.0 + now * 0.012, lv - now * 0.045), 0.0).b, g2 = textureLod(ripples, vec2(wx / 240.0 - now * 0.016, lv * 1.31 + now * 0.036 + 0.37), 0.0).b, g3 = textureLod(ripples, vec2(wx / 120.0 + now * 0.02, lv * 2.1 - now * 0.08), 0.0).b;
			float gs = g1 + g2 - 1.0 + 0.40 * (g3 - 0.5) + 0.34 * (s - 0.45) - 0.42 * face * hw + 0.30 * smoothstep(melt.y + 7.0, melt.y, zs);
			vec3 flat_c = mix(deep, thin, 0.55 + 0.25 * s - 0.30 * face * hw);
			c = mix(c, flat_c, 0.75 * glitter); c = mix(c, deep * 0.74, glitter * 0.55 * smoothstep(0.06, 0.26, -gs)); c = mix(c, white * 0.985, glitter * smoothstep(-0.02, 0.16, gs + 0.22 * glow));
		}
		float fx = w.x / G, tear = 0.5 + 0.5 * hump(vec2(fx * 1.9 + w.id * 2.0, now * 0.20 + w.id), 0.0) + 0.30 * hump(vec2(fx * 5.0, yw / G * 7.0 - now * 0.5), 0.0) + 0.14 * hump(vec2(fx * 13.0, yw / G * 20.0 - now * 0.9), 0.0);
		float cap = w.broke * froth * (0.07 + 0.62 * tear * tear) * max(w.h, 1e-3), foam = smoothstep(0.35 * m * unit + 0.40 * cap, -0.35 * m * unit - 0.35 * cap, below - cap) * smoothstep(0.02, 0.16, w.broke * froth);
		foam = max(foam, 0.62 * smoothstep(0.30, 0.62, hump(vec2(fx * 2.3 + w.id * 3.0 + 1.6 * below / G, yw / G * 30.0 - now * 0.5), 0.0)) * smoothstep(0.05, 0.4, w.broke * froth) * smoothstep(4.5, 0.5, below / max(cap, 1e-3)) * smoothstep(0.0, 0.3, face) * (1.0 - smoothstep(0.0, 0.3, w.wall)));
		float left = near_.broke * froth * smoothstep(0.25, 1.0, s) * 0.85 + w.broke * froth * 0.35 * smoothstep(0.35, 0.0, s) * (1.0 - face) * (1.0 - smoothstep(0.0, 0.3, w.wall));
		float mesh = net(at / G * vec2(3.0, 3.0) + vec2(near_.id * 3.1, 0.0), clamp(left, 0.0, 0.95), deepz * 5.0 / G) * smoothstep(0.12, 0.35, left) * smoothstep(0.30, 0.10, deepz * 3.0 / G);
		float heap = clamp(0.50 + 0.55 * hump(vec2(fx * 8.0, yw / G * 14.0 - now * 0.35 + w.id), 0.0) + 0.35 * hump(vec2(fx * 21.0, yw / G * 34.0 - now * 0.6), 0.0), 0.0, 1.0);      // it is heaped: it has a lit and a shaded side
		vec3 fc = mix(mix(thin, white, 0.42), white, heap * mix(1.0, 0.55, clamp(below / max(cap, 1e-3), 0.0, 1.0)));

		if (w.wall > 0.02) {      // the wall of water: black green at its foot, sea glass where it thins, streaks drawn up its face, its top going over
			float v = clamp(1.0 - below / max(w.h * 1.08, 1e-3), 0.0, 1.0), on = w.wall * mix(smoothstep(0.25, 0.60, w.h / breaker.x), 1.0, w.fall) * smoothstep(0.0, mix(0.45, 0.16, smoothstep(0.6, 1.5, breaker.x)), v), up = below / breaker.x, qx = w.x * 1.5 / breaker.x, qy = yw * 1.5 / breaker.x;      // (a small one is drawn like the large one, smaller; its foot goes over into the water before it, or it is a pipe)
			vec3 col = mix(deep * 0.50, deep * 1.10, smoothstep(0.02, 0.40, v)); col = mix(col, thin * vec3(0.86, 1.12, 1.04), smoothstep(0.38, 0.92, v)); col = mix(col, thin * vec3(1.05, 1.34, 1.22), 0.55 * smoothstep(0.70, 1.0, v));
			col *= 0.84 + 0.30 * hump(vec2(qx * 0.8 + 0.5 * up * up, qy * 0.6 - now * 0.25), 0.0);
			// drawn up its face: broad bands of light in the glass, and a few long threads of foam
			float sx = qx + 0.25 * (qy - 1.0) * (qy - 1.0) + 0.20 * hump(vec2(qx * 0.8 + w.id, qy), 0.0), wide = hump(vec2(sx * 1.9 + w.id * 2.0, qy * 0.45 - now * 0.12), 0.0), r1 = abs(hump(vec2(sx * 1.5 + w.id, qy * 0.65 - now * 0.16), 0.0)), r2 = abs(hump(vec2(sx * 2.3 + 9.0 + w.id, qy * 0.50 - now * 0.10), 0.0));
			col = mix(col, thin * vec3(1.05, 1.32, 1.22), 0.42 * smoothstep(0.05, 0.65, wide) * smoothstep(0.12, 0.6, v));
			float streak = smoothstep(0.20, 0.0, r1) * smoothstep(0.0, 0.5, hump(vec2(sx * 1.1 + 5.0, qy * 0.9 - now * 0.2), 0.0)) * smoothstep(0.15, 0.5, v) * smoothstep(0.55, 0.85, w.h / breaker.x);
			col = mix(col, mix(thin, white, 0.55), 0.24 * streak);
			col = mix(col, deep * 0.42, 0.55 * smoothstep(0.10, 0.02, r2) * smoothstep(0.95, 0.5, v) * smoothstep(0.10, 0.35, v) * smoothstep(-0.2, 0.3, hump(vec2(sx * 0.7, qy * 0.6 + 2.0), 0.0)));      // and the pen's own strokes, up the hollow of it
			c = mix(c, col, on);
			// the lip: tongues of it run down before the rest, and as it falls it takes the whole face with it
			float big = HEAD / breaker.x; vec2 lp = vec2(ray.x * breaker.y * big + w.id * 5.0, (yw + now * 0.42) * big);      // (they tumble down its front. Across it is counted from us, not by the wave's own place, which jumps where it falls: that drew them out to streaks)
			vec3 bl = billows(lp, now + w.id, log2(max(fine * big * 512.0 / 7.0, 1.0)));
			float tongue = 0.80 * hump(vec2(w.x * 0.8 * 1.5 / breaker.x + w.id * 3.0, now * 0.12), 0.0) + 0.45 * hump(vec2(w.x * 1.9 * 1.5 / breaker.x + w.id, now * 0.18), 0.0);
			float lip = w.h * (0.10 * smoothstep(0.0, 0.5, w.broke) + 1.20 * smoothstep(0.05, 0.85, w.fall)) + breaker.x * (0.26 * tongue + 0.45 * (bl.x - 0.5)) * smoothstep(0.0, 0.6, w.broke) * smoothstep(0.0, 0.35, v + w.fall) * (1.0 - 0.8 * smoothstep(0.75, 1.0, w.fall));      // its lower edge is made of the same round heads: hanging points were read as fangs
			foam = max(foam * (1.0 - on), smoothstep(0.10, 0.30, on + 0.10 * (bl.x - 0.5)) * smoothstep(0.5 * m * unit + 0.012, -0.5 * m * unit - 0.012, below - lip));
			float rim = smoothstep(0.30 * breaker.x / 1.5, 0.0, lip - below) * (1.0 - w.fall), lit = clamp(bl.y * 1.18 - 0.16 * smoothstep(0.1, 0.9, below / max(w.h, 1e-3)) - 0.26 * rim, 0.0, 1.0);      // less light the lower it lies, and on what hangs over
			vec3 heap_c = mix(mix(thin, pale, 0.22), mix(thin, pale, 0.72), smoothstep(0.08, 0.36, lit)); heap_c = mix(heap_c, mix(pale, white, 0.62), smoothstep(0.34, 0.60, lit)); heap_c = mix(heap_c, white, smoothstep(0.58, 0.86, lit));
			heap_c = mix(heap_c, mix(deep, thin, 0.7), 0.50 * bl.z);      // the pen in the clefts
			fc = mix(fc, heap_c, smoothstep(0.05, 0.25, on));
			c = mix(c, c * 0.62, on * smoothstep(0.20, 0.02, below - lip) * (1.0 - w.fall));      // and throws a shadow on the face under it
		}
		if (w.spent > 0.0) { foam *= smoothstep(0.0, 0.10, hump(vec2(ray.x * breaker.y * 1.9 + w.id, yw * 2.6 + now * 0.3) * 1.5 / breaker.x, 0.0) * 0.5 + 0.5 - 0.9 * smoothstep(0.35, 1.0, w.spent)); }      // run out, it is a net again and sinks away
		c = mix(c, mix(mix(thin, white, 0.55), white, 0.5 + 0.5 * skin), mesh * 0.92);
		c = mix(c, fc, foam);
		// where it washes against what stands in it: a thin broken line
		float foot = smoothstep(0.13, 0.02, behind + 0.05 * hump(at * 1.3 + now * 0.2, 0.0)) * step(0.0, behind);
		c = mix(c, pl.rgb * 0.60, step(0.02, pl.a) * 0.55 * (1.0 - smoothstep(0.02, 0.35, w.wall)) * smoothstep(1.6, 0.0, behind) * smoothstep(-0.5, -0.1, behind) * (1.0 - foam) * (1.0 - face) * (1.0 - surf));
		c = mix(c, mix(thin, white, 0.7), 0.34 * foot * froth * (1.0 - foam) * (1.0 - face) * (1.0 - surf) * (1.0 - smoothstep(0.02, 0.35, w.wall)));      // (a wave that stands up there passes over the post: no line round it)
		c = mix(c, mix(thin, white, 0.6), 0.75 * lip_ * (1.0 - foam) * (1.0 - smoothstep(0.0, 0.12, w.wall)));
		// what stands in the water near the shore has its dark picture under it, broken by the ripples: without it a post ends in a level cut
		if (awash > 20.0 && zs < 17.0 && behind > 0.3) {
			float im = 0.0; for (int k_ = 1; k_ < 6; k_++) { float fk = float(k_), dz = far_at(i0 + ivec2(int(3.0 * skin * fk), -5 * k_), n); im = max(im, (1.0 - 0.17 * fk) * step(12.0, dz) * smoothstep(1.3, 0.5, abs(dz - min(trough, 17.0)))); }
			c = mix(c, deep * 0.42, 0.72 * im * smoothstep(-0.9, 0.1, skin) * (1.0 - foam) * (1.0 - mesh) * (1.0 - smoothstep(0.05, 0.5, w.wall * face)));
		}
		// the pen: a dark line along the crest, heavier the nearer, let go where it falls white
		float line = (rq.y - w.row) / unit, thick = mix(2.1, 1.0, smoothstep(0.15, 0.8, G * 0.0 + fine * 30.0));
		float ink = smoothstep(-0.6, 0.3, line) * smoothstep(thick + 0.7, thick - 0.3, line) * smoothstep(0.10, 0.45, hw) * (1.0 - 0.55 * w.broke);
		ink *= smoothstep(-0.75, -0.1, hump(vec2(fx * 1.6 + w.id * 4.0, now * 0.1), 0.0) + 0.4 * hw);
		c = mix(c, deep * 0.45, ink * 0.9 * pen * smoothstep(far_z * 0.6, far_z * 0.2, w.z));

		c = mix(c, shade, 0.94 * shade_at(rq.x));
		c = mix(c, air, airz.z * smoothstep(airz.x, airz.y, zs));
		c *= 1.0 - 0.3 * pow(abs(rq.x / 1480.0 - 0.5) * 2.0, 2.6);
		o = vec4(mix(pl.rgb, c, cover), max(cover, pl.a));
		if (melt.y > melt.x) {      // nearer than that the room's own water shows, mirror and all, and only the dark line of a wave still runs in over it (a pale one lay like a flap over the rock's mirror)
			float whole = smoothstep(melt.x, melt.y, min(plane, zs + 2.0)), run_ = 0.34 * ink * smoothstep(swell.x + 0.3, swell.x + 2.5, w.z) * (1.0 - whole);
			o = vec4(mix(deep * 0.45, o.rgb, whole), o.a * max(whole, run_));
		}
	}
	return o;
}

// What the fallen wave sends up the shore: a thin skin of water that slides in over sand and stone with a white edge, goes round what stands there, stops, and drains. What it wets stays dark a while.
// A point of the shore is under it if it lies lower than the water has been lifted, and not farther in than it has come.
vec4 wash(vec2 at_, vec4 under_, float unit) {
	vec2 ray = vec2((at_.x - 740.0) / 652.0, (300.0 - at_.y) / 652.0); ivec2 n = textureSize(depth, 0); vec2 g = (at_ - box.xy) / box.zw * vec2(n) - 0.5; ivec2 i0 = ivec2(floor(g)); vec2 f = fract(g);
	float z = mix(mix(far_at(i0, n), far_at(i0 + ivec2(1, 0), n), f.x), mix(far_at(i0 + ivec2(0, 1), n), far_at(i0 + ivec2(1, 1), n), f.x), f.y);
	if (z > breaker.y + 2.0) { return under_; }
	vec2 p = vec2(ray.x * z, z); float y = 1.2 + ray.y * z, on = smoothstep(breaker.z + 0.15 * breaker.w, breaker.z + 0.6 * breaker.w, p.x);
	if (on <= 0.0) { return under_; }
	float z_up = far_at(i0 + ivec2(0, -3), n), z_dn = far_at(i0 + ivec2(0, 4), n), step_ = 7.0 * box.w / float(n.y) * z * z / (652.0 * max(1.2 - y, 0.2));      // how much nearer the floor comes from one line to another lower one: a chest's side does not, and no water lies on it
	on *= smoothstep(0.22, 0.45, (z_up - z_dn) / step_) * smoothstep(0.22, 0.45, (z_up - z) / step_ * 2.33) * smoothstep(0.22, 0.45, (z - z_dn) / step_ * 1.75) * smoothstep(0.30, 0.50, (far_at(i0 + ivec2(0, -7), n) - far_at(i0 + ivec2(0, 9), n)) / step_ * 0.44); float z_l = far_at(i0 + ivec2(-3, 0), n), z_r = far_at(i0 + ivec2(3, 0), n); on *= smoothstep(2.2, 1.2, max(abs(z_l - z), abs(z_r - z)) / step_); if (on <= 0.0) { return under_; }      // (nor on the edge of an anchor)
	float ub = log(1.0 + swell.z * (breaker.y - swell.x) / swell.y) / swell.z, turn = now / swell.w + ub, wet = 0.0, film = 0.0, edge = 0.0, foam = 0.0;
	for (int i = 0; i < 2; i++) {
		float id = floor(turn) - float(i), s = (turn - id) * swell.w - 1.5 * hump(vec2(p.x * 0.11 + id * 4.4, id * 3.3), 4.0) / (gap(breaker.y) / swell.w) * 0.8 + 0.55;      // seconds since it fell here
		if (s <= 0.0) { continue; }
		float up = 1.0 - pow(1.0 - clamp(s / (0.50 * runup.z), 0.0, 1.0), 1.8), down = smoothstep(0.30 * runup.z, runup.z, s), k = up * (1.0 - down);
		float far_in = 0.60 + 0.16 * hump(vec2(p.x * 0.30 + id * 2.7, id * 1.9), 1.0) + 0.045 * hump(vec2(p.x * 0.9 + id, id + now * 0.05), 3.0);      // (seen this flat a small notch is a long tooth)
		float front = mix(breaker.y - 0.6, runup.y, clamp(k * far_in * 1.5, 0.0, 1.15)), most = mix(breaker.y - 0.6, runup.y, clamp(far_in * 1.5, 0.0, 1.15) * up), lift = level + runup.x * (0.25 + 0.75 * k) ;
		float low = smoothstep(lift + 0.05, lift - 0.02, y + 0.03 * hump(vec2(p.x * 2.0, now * 0.3), 0.0)), in_ = low * smoothstep(-0.03, 0.05, z - front) * smoothstep(0.02, 0.10, k);
		film = max(film, in_ * on);
				edge = max(edge, low * on * smoothstep(0.20, 0.03, abs(z - front - 0.06)) * smoothstep(0.02, 0.25, k) * (1.0 - 0.65 * down));
		foam = max(foam, in_ * on * lace(vec2(p.x * 1.25, (z - 0.9 * k) * 0.95) + vec2(id * 3.0, 0.0), 0.78 * smoothstep(0.42, 0.10, s / runup.z) * smoothstep(breaker.y - 2.6, breaker.y - 1.3, z) + 0.12 * smoothstep(0.75, 0.3, s / runup.z) + 0.80 * smoothstep(0.75, 0.10, z - front) * smoothstep(0.62, 0.35, s / runup.z), log2(max(z * z / 782.0 * 512.0 / 7.0, 1.0))) * (1.0 - smoothstep(0.55, 1.0, s / runup.z)));
		wet = max(wet, smoothstep(level + runup.x + 0.05, level + runup.x - 0.03, y) * on * smoothstep(-0.05, 0.08, z - most) * smoothstep(2.4 * runup.z, 0.9 * runup.z, s));
	}
	if (wet <= 0.0 && film <= 0.0) { return under_; }
	float sk = hump(vec2(p.x * 0.8, z * 1.6 + now * 0.5), 0.0) + 0.5 * hump(vec2(p.x * 2.1 + 3.0, z * 3.9 + now * 0.9), 0.0);
	vec3 skin_ = mix(deep, mix(thin, pale, 0.45), 0.42 + 0.30 * sk), white_ = mix(mix(pale, white, 0.25), white, smoothstep(0.30, 0.62, heapd(vec2(p.x * 1.6, z * 1.3 + now * 0.25), 1.0)));      // (it is heaped there too)
	float solid = 1.0 - under_.a;
	float a = film * 0.50, w_ = clamp(max(foam * 0.90, edge * 0.80), 0.0, 1.0);
	vec4 o = vec4(vec3(0.0), 0.30 * wet * (1.0 - film));      // wet sand, wet stone: only darker
	o = vec4(mix(o.rgb, skin_, a), max(o.a, a)); o = vec4(mix(o.a > 0.0 ? o.rgb : white_, white_, w_), max(o.a, w_));
	return vec4(mix(o.rgb, under_.rgb, under_.a), under_.a + o.a * solid);
}

void fragment() {
	float unit = max(fwidth(rp.y), 0.2), e, e2;
	vec4 pl = texture(plate, UV);
	pl.rgb = mix(pl.rgb, shade, 0.94 * shade_at(rp.x));
	vec4 c = look(rp, pl, unit, e);
	if (e < 1.3 * unit) {      // where a crest crosses this point: asked four times, so that its line is as smooth as a drawn one
		vec2 o = vec2(0.125, 0.375) * unit;
		vec4 a = look(rp + vec2(o.x, o.y), pl, unit, e2), b = look(rp + vec2(-o.y, o.x), pl, unit, e2), d = look(rp - vec2(o.x, o.y), pl, unit, e2), f = look(rp + vec2(o.y, -o.x), pl, unit, e2);
		c = vec4((a.rgb * a.a + b.rgb * b.a + d.rgb * d.a + f.rgb * f.a) / max(a.a + b.a + d.a + f.a, 1e-3), 0.25 * (a.a + b.a + d.a + f.a));
	}
	if (runup.x > 0.0 && rp.y > 300.0) { c = wash(rp, c, unit); }
	if (c.a < 0.01) { discard; }
	// the fight's lights on it, as on the painted room (shaders/room_fx.gdshader)
	float off = clamp((1.2 - level) / max((rp.y - 300.0) / 652.0, 1e-3), 0.0, 99.0);
	vec3 F = thrown_on(world, vec3(0.0, 0.3, 0.95), 0.0) * 0.76 * mix(0.06, 1.0, smoothstep(30.0, 11.0, off));
	c.rgb = c.rgb * (1.0 + F * 1.2) + max(F, vec3(0.0)) * 0.03;
	COLOR = c * vcol;
	COLOR.a *= smoothstep(0.0, 0.004, UV.y);
}
