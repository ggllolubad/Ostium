// The clouds of a painted room, which the wind carries on (Cole, 2026-12-31: everything in the game moves, the backgrounds included; and: no drawing is bent or stretched). The painted sky stays as
// it is. tools/art/room_sky.py took the noise the sky was made with out of the room's model, as a strip (how much cloud, how much of its lit side, one more) wider than the picture, and measured
// what each of the three does to the painted colour in each part of the sky. Here two strips are asked, the painting's own where it lies and one of the same kind of clouds where the wind has carried it, and the
// colour is changed by the difference. Nearer the horizon clouds are farther off and go slower over the picture, as they do.
uniform bool sky_on = false;
uniform sampler2D sky_strip : filter_linear, repeat_enable;      // rows: from the horizon (below) to the top of the picture
uniform sampler2D sky_does : filter_linear, repeat_disable;      // three pictures one above the other, 0.5: nothing
uniform sampler2D sky_rest : filter_linear, repeat_disable;      // painted clouds the strips do not account for, 0.5: nothing
uniform sampler2D sky_mask : filter_linear, repeat_disable;      // where there is sky, rows 0 to 480
uniform vec4 sky_lie = vec4(4.0, 0.46, 1.0, 0.0);                // how wide the strip is, how high, and how much wider the sky grows toward the horizon: z / (height + w)
uniform vec4 sky_how = vec4(0.0, 1.0, 0.0, 0.0);                 // height measured as an angle; how strongly; and, if its clouds are lit from one place (w: 1), ...
uniform vec2 sky_lit = vec2(0.0);                                // ... where that is
uniform vec3 sky_least = vec3(0.0);                              // the darkest and the lightest this sky was painted
uniform vec3 sky_most = vec3(1.0);
uniform float sky_gone = 0.0;                                    // how far the wind has carried them

uniform vec3 sky_shift = vec3(0.0);                              // so that there is not more cloud on the whole than was painted; and how much stronger than painted they are (the foundry's sky is all but blank)
uniform float sky_gain = 1.0;

vec3 sky_ask(vec2 d, float gone, float which) {      // which: 0 the clouds that drift, 1 those of the painting      // d: the direction one looks in, x / z and y / z
	float e = sky_how.x > 0.5 ? d.y / sqrt(1.0 + d.x * d.x) : d.y, per = sky_lie.w > 0.0 ? sky_lie.z / (max(e, 0.0) + sky_lie.w) : 1.0;
	return textureLod(sky_strip, vec2((d.x * per + gone) / sky_lie.x + 0.5, 0.5 * (which + clamp(1.0 - e / sky_lie.y, 0.003, 0.997))), 0.0).rgb;
}
vec3 sky_at(vec2 d, float gone, float which) {
	vec3 b = sky_ask(d, gone, which);
	if (sky_how.w > 0.5) { vec2 to = sky_lit - d; b.z = clamp((b.z - sky_ask(d + 0.05 * to / (length(to) + 1e-3), gone, which).z) / 0.55 * 2.6, 0.0, 1.0); }      // the edge that looks toward the light
	return b;
}
vec3 sky_soft(vec3 v, vec3 lo, vec3 hi) {      // kept between the two without an edge where it reaches them
	const float R = 0.14;
	v = mix(v, hi - R * exp(-max(v - hi + R, vec3(0.0)) / R), step(hi - R, v));
	return mix(v, lo + 0.5 * R * exp(-max(lo + 0.5 * R - v, vec3(0.0)) / (0.5 * R)), step(v, lo + 0.5 * R));
}
vec3 room_sky(vec3 col, vec2 rp, float m) {      // rp: the painting's units; m: how much of this point is sky, under 0: ask the painting's own mask
	if (rp.y > 478.0) { return col; }
	vec2 uv = rp / vec2(1480.0, 480.0); if (m < 0.0) { m = textureLod(sky_mask, uv, 0.0).r; }
	if (m < 0.01) { return col; }
	vec2 d = vec2(rp.x - 740.0, 300.0 - rp.y) / 652.0; vec3 b = sky_gain * sky_at(d, sky_gone, 0.0) + sky_shift - sky_at(d, 0.0, 1.0), c = vec3(0.0); float y = clamp(uv.y, 0.006, 0.994);
	vec3 rest = (textureLod(sky_rest, uv, 0.0).rgb - 0.50196) * 0.5;      // painted clouds that the strips do not account for: taken out, or they stand still behind the others
	for (int i = 0; i < 3; i++) { c += (textureLod(sky_does, vec2(uv.x, (y + float(i)) / 3.0), 0.0).rgb - 0.50196) * 2.0 * sky_how.y * b[i]; }
	vec3 lo = min(col, sky_least), hi = max(col, sky_most);
	return clamp(col + sky_soft(col + m * (c - rest), lo, hi) - sky_soft(col, lo, hi), 0.0, 1.0);
}
