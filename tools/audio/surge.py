"""Surge XT driven from Python through pedalboard: load any factory or custom .fxp patch, tweak parameters,
render notes to numpy.

Surge's VST3 state is a JUCE XML wrapper around a JUCE-base64 MemoryBlock that holds the same patch chunk an
.fxp file carries after its 60-byte header, so loading a patch means swapping that chunk into the state.
"""
import glob
import os
import re

import numpy as np
from mido import Message
from pedalboard import load_plugin

import config

_JUCE_B64 = ".ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+"
_JUCE_IDX = {c: i for i, c in enumerate(_JUCE_B64)}
FXP_HEADER = 60
PATCH_ROOTS = [
    os.path.join(os.path.dirname(os.path.dirname(config.SURGE_VST3)), "..", "share", "surge-xt", "patches_factory"),
    os.path.join(os.path.dirname(os.path.dirname(config.SURGE_VST3)), "..", "share", "surge-xt", "patches_3rdparty"),
    os.path.join(config.HERE, "patches"),  # Ostium's own saved patches
]


def juce_b64_decode(s: str) -> bytes:
    size_str, data = s.split(".", 1)
    size = int(size_str)
    out = bytearray(size)
    pos = 0
    for ch in data:
        v = _JUCE_IDX[ch]
        for b in range(6):
            if v & (1 << b):
                byte, bit = divmod(pos, 8)
                if byte < size:
                    out[byte] |= 1 << bit
            pos += 1
    return bytes(out)


def juce_b64_encode(b: bytes) -> str:
    nbits = len(b) * 8
    chars = []
    for start in range(0, nbits, 6):
        v = 0
        for k in range(6):
            pos = start + k
            if pos < nbits and (b[pos // 8] >> (pos % 8)) & 1:
                v |= 1 << k
        chars.append(_JUCE_B64[v])
    return "%d.%s" % (len(b), "".join(chars))


def find_patch(name: str) -> str:
    """Find a patch by path fragment, e.g. 'FX/Wind' or 'Pads/Abyss'."""
    if os.path.isfile(name):
        return name
    hits = []
    for root in PATCH_ROOTS:
        hits += [p for p in glob.glob(os.path.join(root, "**", "*.fxp"), recursive=True)
                 if name.lower() in p.replace("\\", "/").lower()]
    if not hits:
        raise FileNotFoundError("no Surge patch matches %r" % name)
    hits.sort(key=len)
    return hits[0]


def list_patches(fragment: str = "") -> list:
    out = []
    for root in PATCH_ROOTS:
        for p in glob.glob(os.path.join(root, "**", "*.fxp"), recursive=True):
            rel = os.path.relpath(p, root).replace("\\", "/")
            if fragment.lower() in rel.lower():
                out.append(rel)
    return sorted(out)


class Surge:
    def __init__(self, path: str = config.SURGE_VST3):
        self.plugin = load_plugin(path)
        self._blank = self.plugin.raw_state

    def load_patch(self, name: str) -> str:
        path = find_patch(name)
        chunk = open(path, "rb").read()[FXP_HEADER:]
        head, xml = self._blank[:8], self._blank[8:].rstrip(b"\x00").decode("utf-8")
        new_xml = re.sub(r"<IComponent>.*?</IComponent>",
                         lambda m: "<IComponent>%s</IComponent>" % juce_b64_encode(chunk), xml, flags=re.S)
        body = new_xml.encode("utf-8")
        # JUCE's VST3 state header: 'VC2!' + little-endian uint32 byte count of the XML, then the XML and a NUL
        self.plugin.raw_state = head[:4] + len(body).to_bytes(4, "little") + body + b"\x00"
        # Surge applies a loaded patch on its next audio block, so run one silent block before rendering
        self.plugin([], duration=0.25, sample_rate=config.SR, reset=False)
        self.plugin.reset()
        return path

    def set(self, **params) -> None:
        for k, v in params.items():
            setattr(self.plugin, k, v)

    def render(self, notes, duration: float, sr: int = config.SR) -> np.ndarray:
        """notes: list of (midi_note, velocity, start_s, length_s). Returns (channels, samples) float32."""
        msgs = []
        for note, vel, start, length in notes:
            msgs.append((Message("note_on", note=int(note), velocity=int(vel)).bytes(), float(start)))
            msgs.append((Message("note_off", note=int(note)).bytes(), float(start + length)))
        msgs.sort(key=lambda m: m[1])
        self.plugin.reset()
        return self.plugin(msgs, duration=duration, sample_rate=sr)
