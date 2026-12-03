"""DSP building blocks for the Ostium audio pipeline: loading and cutting source audio, effect chains,
loudness normalisation and export. Everything works on float32 arrays shaped (channels, samples) at config.SR.
"""
import os

import numpy as np
import pyloudnorm
import soundfile as sf
from pedalboard import (Bitcrush, Chorus, Compressor, Convolution, Delay, Distortion, Gain, HighShelfFilter,
                        HighpassFilter, Limiter, LowShelfFilter, LowpassFilter, Pedalboard, PeakFilter, Phaser,
                        PitchShift, Resample, Reverb, time_stretch)
from scipy.signal import resample_poly

import config

SR = config.SR


# --- io ---------------------------------------------------------------------------------------------------------

def load(path: str, sr: int = SR) -> np.ndarray:
    """Any audio file -> float32 (2, n) stereo at sr."""
    try:
        data, fsr = sf.read(path, dtype="float32", always_2d=True)
    except sf.LibsndfileError:
        # some library files carry chunks libsndfile rejects (a bad PEAK chunk); ffmpeg reads them fine
        import subprocess
        import tempfile
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-c:a", "pcm_f32le", tmp.name], check=True)
            data, fsr = sf.read(tmp.name, dtype="float32", always_2d=True)
    a = data.T
    if a.shape[0] == 1:
        a = np.vstack([a, a])
    elif a.shape[0] > 2:
        a = a[:2]
    if fsr != sr:
        g = np.gcd(int(fsr), int(sr))
        a = resample_poly(a, sr // g, int(fsr) // g, axis=1).astype(np.float32)
    return np.ascontiguousarray(a)


def save(path: str, a: np.ndarray, sr: int = SR, compression: float = None) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ext = os.path.splitext(path)[1].lower()
    if ext == ".ogg":
        # written in blocks: one large Vorbis write can crash libsndfile
        x = np.ascontiguousarray(a.T, dtype=np.float32)
        kw = {} if compression is None else {"compression_level": compression}
        with sf.SoundFile(path, "w", sr, x.shape[1], format="OGG", subtype="VORBIS", **kw) as f:
            for i in range(0, x.shape[0], sr):
                f.write(x[i:i + sr])
    else:
        sf.write(path, a.T, sr, subtype="PCM_24")


def silence(seconds: float) -> np.ndarray:
    return np.zeros((2, int(seconds * SR)), dtype=np.float32)


# --- cutting ------------------------------------------------------------------------------------------------------

def onsets(a: np.ndarray, min_gap: float = 0.08) -> np.ndarray:
    """Onset sample positions (backtracked to the quiet before each hit)."""
    import librosa
    mono = a.mean(axis=0)
    idx = librosa.onset.onset_detect(y=mono, sr=SR, units="samples", backtrack=True,
                                     wait=int(min_gap * SR / 512), pre_max=3, post_max=3, delta=0.12)
    return np.asarray(idx, dtype=int)


def region(a: np.ndarray, spec, length: float = 0.0) -> np.ndarray:
    """Cut part of a source. spec: None (whole), [start_s, end_s], or "hit:N" (the Nth detected onset, to the next
    onset or `length` seconds, whichever is first). Library files often hold many takes in one file."""
    if spec is None:
        out = a
    elif isinstance(spec, str) and spec.startswith("hit:"):
        n = int(spec.split(":")[1])
        on = onsets(a)
        if len(on) == 0:
            on = np.array([0])
        n = n % len(on)
        s0 = max(0, on[n] - int(0.004 * SR))
        s1 = on[n + 1] if n + 1 < len(on) else a.shape[1]
        if length > 0:
            s1 = min(s1, s0 + int(length * SR))
        out = a[:, s0:s1]
    else:
        out = a[:, int(spec[0] * SR):int(spec[1] * SR)]
    if length > 0 and out.shape[1] > int(length * SR):
        out = out[:, :int(length * SR)]
    return np.ascontiguousarray(out)


def trim(a: np.ndarray, thresh_db: float = -60.0, pad: float = 0.005, tail: bool = True) -> np.ndarray:
    """Cut leading (and, with tail, trailing) audio below thresh_db relative to peak. tail=False with a high
    threshold starts a sound at its body, skipping a slow rise, without shortening its decay."""
    env = np.abs(a).max(axis=0)
    pk = env.max() if env.size else 0.0
    if pk <= 0:
        return a
    on = np.where(env > pk * 10 ** (thresh_db / 20))[0]
    if on.size == 0:
        return a
    s0 = max(0, on[0] - int(pad * SR))
    s1 = min(a.shape[1], on[-1] + int(pad * SR)) if tail else a.shape[1]
    return np.ascontiguousarray(a[:, s0:s1])


def fade(a: np.ndarray, fin: float = 0.002, fout: float = 0.03) -> np.ndarray:
    a = a.copy()
    n = a.shape[1]
    i = min(n, int(fin * SR))
    o = min(n, int(fout * SR))
    if i > 0:
        a[:, :i] *= np.linspace(0, 1, i, dtype=np.float32)
    if o > 0:
        a[:, n - o:] *= np.linspace(1, 0, o, dtype=np.float32) ** 2
    return a


def mix(layers) -> np.ndarray:
    """layers: list of (array, start_seconds, gain_db). Returns the summed (2, n) array."""
    n = max(int(st * SR) + x.shape[1] for x, st, _ in layers)
    out = np.zeros((2, n), dtype=np.float32)
    for x, st, g in layers:
        s0 = int(st * SR)
        out[:, s0:s0 + x.shape[1]] += x * (10 ** (g / 20))
    return out


def envelope(a: np.ndarray, attack: float = 0.0, hold: float = 0.0, decay: float = 0.0, curve: float = 2.0) -> np.ndarray:
    """Shape a layer's amplitude: ramp in over `attack`, hold, then fall to silence over `decay`."""
    n = a.shape[1]
    e = np.ones(n, dtype=np.float32)
    ai = min(n, int(attack * SR))
    if ai > 0:
        e[:ai] = np.linspace(0, 1, ai)
    if decay > 0:
        d0 = min(n, int((attack + hold) * SR))
        di = min(n - d0, int(decay * SR))
        e[d0:d0 + di] = np.linspace(1, 0, di) ** curve
        e[d0 + di:] = 0
    return a * e


def noise(seconds: float, color: str = "pink", seed: int = 0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    w = rng.standard_normal((2, n)).astype(np.float32)
    if color == "white":
        return w * 0.3
    f = np.fft.rfft(w, axis=1)
    k = np.arange(f.shape[1]); k[0] = 1
    f *= (1 / np.sqrt(k)) if color == "pink" else (1 / k)
    out = np.fft.irfft(f, n=n, axis=1).astype(np.float32)
    return out / (np.abs(out).max() + 1e-9) * 0.5


# --- effects ------------------------------------------------------------------------------------------------------

def _fx(spec: dict):
    k = spec["fx"]
    g = spec.get
    if k == "hpf":
        return HighpassFilter(cutoff_frequency_hz=g("hz", 80))
    if k == "lpf":
        return LowpassFilter(cutoff_frequency_hz=g("hz", 8000))
    if k == "peak":
        return PeakFilter(cutoff_frequency_hz=g("hz", 1000), gain_db=g("db", 0), q=g("q", 1.0))
    if k == "lowshelf":
        return LowShelfFilter(cutoff_frequency_hz=g("hz", 200), gain_db=g("db", 0), q=g("q", 0.7))
    if k == "highshelf":
        return HighShelfFilter(cutoff_frequency_hz=g("hz", 6000), gain_db=g("db", 0), q=g("q", 0.7))
    if k == "comp":
        return Compressor(threshold_db=g("thresh", -18), ratio=g("ratio", 4), attack_ms=g("attack", 2), release_ms=g("release", 80))
    if k == "sat":
        return Distortion(drive_db=g("drive", 6))
    if k == "crush":
        return Bitcrush(bit_depth=g("bits", 10))
    if k == "downsample":
        return Resample(target_sample_rate=g("hz", 12000))
    if k == "reverb":
        return Reverb(room_size=g("room", 0.4), damping=g("damp", 0.5), wet_level=g("wet", 0.2), dry_level=g("dry", 1.0), width=g("width", 1.0))
    if k == "ir":
        return Convolution(g("path"), mix=g("mix", 0.25))
    if k == "delay":
        return Delay(delay_seconds=g("time", 0.12), feedback=g("fb", 0.2), mix=g("mix", 0.15))
    if k == "chorus":
        return Chorus(rate_hz=g("rate", 1.0), depth=g("depth", 0.25), mix=g("mix", 0.3))
    if k == "phaser":
        return Phaser(rate_hz=g("rate", 0.5), depth=g("depth", 0.5), mix=g("mix", 0.4))
    if k == "pitch":
        return PitchShift(semitones=g("st", 0))
    if k == "gain":
        return Gain(gain_db=g("db", 0))
    if k == "limit":
        return Limiter(threshold_db=g("thresh", -1), release_ms=g("release", 60))
    raise ValueError("unknown fx %r" % k)


def chain(a: np.ndarray, specs: list, tail: float = 0.0) -> np.ndarray:
    """Run a list of effect specs (dicts with "fx") over a; `tail` seconds of silence are appended first so
    reverbs and delays can ring out. Special specs: {"fx": "stretch", "rate": r}, {"fx": "reverse"},
    {"fx": "env", attack, hold, decay}, {"fx": "trim"}, {"fx": "fade", "in", "out"}."""
    if tail > 0:
        a = np.concatenate([a, silence(tail)], axis=1)
    pend = []

    def flush(x):
        if pend:
            x = Pedalboard(list(pend))(x, SR)
            pend.clear()
        return x

    for sp in specs or []:
        k = sp["fx"]
        if k == "stretch":
            a = flush(a)
            a = time_stretch(a, SR, stretch_factor=sp.get("rate", 1.0), pitch_shift_in_semitones=sp.get("st", 0.0))
        elif k == "reverse":
            a = flush(a)[:, ::-1].copy()
        elif k == "env":
            a = envelope(flush(a), sp.get("attack", 0), sp.get("hold", 0), sp.get("decay", 0), sp.get("curve", 2.0))
        elif k == "trim":
            a = trim(flush(a), sp.get("db", -60), tail=sp.get("tail", True))
        elif k == "fade":
            a = fade(flush(a), sp.get("in", 0.002), sp.get("out", 0.03))
        elif k == "width":
            a = flush(a)
            m, s = (a[0] + a[1]) / 2, (a[0] - a[1]) / 2 * sp.get("amount", 1.0)
            a = np.vstack([m + s, m - s]).astype(np.float32)
        else:
            pend.append(_fx(sp))
    return np.ascontiguousarray(flush(a), dtype=np.float32)


# --- loudness -----------------------------------------------------------------------------------------------------

def lufs(a: np.ndarray) -> float:
    meter = pyloudnorm.Meter(SR, block_size=0.1 if a.shape[1] < 0.4 * SR else 0.4)
    x = a.T
    if x.shape[0] < int(0.11 * SR):
        x = np.vstack([x, np.zeros((int(0.11 * SR) - x.shape[0], 2), dtype=np.float32)])
    v = meter.integrated_loudness(x)
    return float(v) if np.isfinite(v) else -99.0


def true_peak_db(a: np.ndarray) -> float:
    up = resample_poly(a, 4, 1, axis=1)
    return float(20 * np.log10(np.abs(up).max() + 1e-12))


def normalize(a: np.ndarray, target_lufs: float, ceiling_db: float = config.TRUE_PEAK_DB) -> np.ndarray:
    """Bring a to target integrated loudness, then hold true peak under the ceiling with a limiter."""
    cur = lufs(a)
    if cur > -98:
        a = a * (10 ** ((target_lufs - cur) / 20))
    tp = true_peak_db(a)
    if tp > ceiling_db:
        a = Pedalboard([Limiter(threshold_db=ceiling_db - 0.3, release_ms=40)])(a.astype(np.float32), SR)
        # JUCE's limiter adds make-up gain (its threshold comes out at 0 dBFS), so bring loudness back to target
        cur = lufs(a)
        if cur > target_lufs + 0.2:
            a = a * (10 ** ((target_lufs - cur) / 20))
        tp = true_peak_db(a)
        if tp > ceiling_db:
            a = a * (10 ** ((ceiling_db - tp) / 20))
    return np.ascontiguousarray(a, dtype=np.float32)


# --- loops ----------------------------------------------------------------------------------------------------------

def tile(a: np.ndarray, length: float, xfade: float = 1.0) -> np.ndarray:
    """Repeat a short layer to `length` seconds with equal-power crossfades at the seams."""
    n = int(length * SR)
    x = int(min(xfade, a.shape[1] / SR / 3) * SR)
    out = a.copy()
    while out.shape[1] < n:
        k = np.linspace(0, np.pi / 2, x, dtype=np.float32)
        head = out[:, :out.shape[1] - x]
        seam = out[:, out.shape[1] - x:] * np.cos(k) + a[:, :x] * np.sin(k)
        out = np.concatenate([head, seam, a[:, x:]], axis=1)
    return np.ascontiguousarray(out[:, :n])


def loopify(a: np.ndarray, length: float, xfade: float = 2.0) -> np.ndarray:
    """Make a seamless loop of `length` seconds: the audio past the loop point is crossfaded into the start."""
    n = int(length * SR)
    x = int(xfade * SR)
    if a.shape[1] < n + x:
        a = np.concatenate([a, np.zeros((2, n + x - a.shape[1]), dtype=np.float32)], axis=1)
    out = a[:, :n].copy()
    k = np.linspace(0, np.pi / 2, x, dtype=np.float32)
    out[:, :x] = out[:, :x] * np.sin(k) + a[:, n:n + x] * np.cos(k)
    return np.ascontiguousarray(out)
