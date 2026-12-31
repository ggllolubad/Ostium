#!/usr/bin/env python3
"""assets/fx/ripples.png: the skin of water, one tile that repeats, made of some thousands of real waves (2026-12-31).
R, G how it leans (right, toward us; 0.5 level), B how high it stands, A threads: the same drawn out long, for foam lines and falling water.
Played by shaders/room_fx.gdshader in layers that run over each other, so that no pattern is seen to repeat."""
import numpy as np, os, cv2
N = 512; r = np.random.RandomState(11); f = np.fft.fftfreq(N, 1 / N); kx, ky = np.meshgrid(f, f); k = np.hypot(kx, ky) + 1e-9
def field(amp): h = np.fft.ifft2(amp * np.exp(2j * np.pi * r.rand(N, N)) * N * N).real; return h / h.std()
lean = .55 + .45 * np.abs(ky / k)                                       # crests lie a little across the way it runs
h = field(np.where((k > 2) & (k < 60), k ** -2.7, 0) * np.exp(-(8.5 / k) ** 2 - (k / 34) ** 2) * lean); h = h + .22 * (h ** 2 - 1); h /= h.std()   # a narrow band of lengths, or it looks like rock; crests sharper than troughs
H = np.fft.fft2(h); sx, sy = np.fft.ifft2(2j * np.pi * kx * H / N).real, np.fft.ifft2(2j * np.pi * ky * H / N).real; q = np.percentile(np.abs(np.r_[sx.ravel(), sy.ravel()]), 99.7)
t = field(np.where((k > 1) & (k < 160), 1., 0) * np.exp(-((kx / 34) ** 2 + (ky / 3.2) ** 2)) * (1 / (1 + (np.abs(kx) / 14) ** 1.2)))
u = lambda v: (v * 255 + .5).clip(0, 255).astype(np.uint8)
im = np.dstack([u(h / 7 + .5), u(sy / q / 2 + .5), u(sx / q / 2 + .5), u(t / 6 + .5)])      # cv2 writes B G R A
cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../assets/fx/ripples.png"), im)
