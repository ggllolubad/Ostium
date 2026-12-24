"""The light where people walk in the yard:  python3 art/abbey_mock/yard3d/stage.py <scene.bin> [ray]  ->  data/stage/yard.json (scripts/stage_light.gd, yard_life.gd)
bake.py runs it after the picture. The scene is asked on a metre's grid (probe.h), at the shins and at the chest, six sides each; cells under a roof take the light of the
open ground beside them, for that is where people stand. Needs what bake.py needs."""
import base64, json, os, subprocess, sys, tempfile, zlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../../data/stage/yard.json'); X0, Z0, NX, NZ = -26, -30, 53, 58
lum = lambda c: c @ np.array([.30, .50, .20])
def main(scene, ray=None):
    with tempfile.TemporaryDirectory() as t:
        if not ray: ray = t + '/ray'; subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-pthread', '-w', os.path.join(HERE, 'ray.cpp'), '-o', ray], check=True)
        subprocess.run([ray, scene, 'light', t + '/l', *map(str, (X0, Z0, NX, NZ, 1))], check=True); a = np.fromfile(t + '/l', '<f4').reshape(2, NZ, NX, 20).astype(float)
    ok = a[0, ..., 19] < .5; v = a[..., :19].copy()
    for _ in range(12):   # out from the open ground, a metre at a time
        if ok.all(): break
        q = np.pad(v * ok[None, ..., None], ((0, 0), (1, 1), (1, 1), (0, 0))); w = np.pad(ok.astype(float), 1); n = lambda z, ax: sum(np.roll(np.roll(z, i, ax), j, ax + 1) for i in (-1, 0, 1) for j in (-1, 0, 1))
        s, c = n(q, 1)[:, 1:-1, 1:-1], n(w, 0)[1:-1, 1:-1]; new = ~ok & (c > 0); v[:, new] = s[:, new] / c[new][None, :, None]; ok |= new
    K = v[..., :18].reshape(2, NZ, NX, 6, 3); F = float(np.exp(np.log(np.maximum(lum(K[..., [0, 1, 4, 5], :]).mean(-1), .05))[:, a[0, ..., 19] < .5].mean())); K *= .95 * F ** -.40   # the eye used to the night as a whole: a lamp's pool stays brighter than the shade, by as much as it is
    m = np.maximum(K.max(-1, keepdims=True), 1e-4); K *= np.where(m > .7, .7 + .55 * (1 - np.exp(-(m - .7) / .55)), m) / m
    # how much of the ground's light is the moon's: what a shadow takes away
    up = v[0, ..., 6:9]; open_ = a[0, ..., 19] < .5; moon = open_ * np.clip(v[0, ..., 18] * .40 / np.maximum(lum(up), .05), 0, 1)
    T = np.concatenate([K.reshape(2, NZ, NX, 18), np.stack([np.stack([moon, lum(up)], -1), 0 * np.stack([moon, moon], -1)])], -1).astype('<f2')
    json.dump(dict(made_by='art/abbey_mock/yard3d/stage.py', x0=X0, z0=Z0, nx=NX, nz=NZ, heights=[.45, 1.45], n=T.nbytes, z=base64.b64encode(zlib.compress(T.tobytes(), 9)).decode()), open(OUT, 'w')); print('yard light', os.path.getsize(OUT) // 1024, 'KB', 'open ground', int((a[0, ..., 19] < .5).sum()), 'of', NX * NZ)
if __name__ == '__main__': main(*sys.argv[1:3])
