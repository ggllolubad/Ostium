"""Checks that the audio toolchain works: Surge XT renders through pedalboard, effects load, analysis libs import.

Run: python3 tools/audio/check_toolchain.py [path/to/Surge XT.vst3]
"""
import os
import sys

import numpy as np
from mido import Message
from pedalboard import load_plugin

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402


def main() -> int:
    synth_path = sys.argv[1] if len(sys.argv) > 1 else config.SURGE_VST3
    print("Surge XT:", synth_path)
    synth = load_plugin(synth_path)
    print("  instrument:", synth.is_instrument, "| parameters:", len(synth.parameters))
    audio = synth(
        [Message("note_on", note=48, velocity=110), Message("note_off", note=48, time=1.0)],
        duration=2.0,
        sample_rate=config.SR,
    )
    peak = float(np.abs(audio).max())
    print("  render shape:", audio.shape, "| peak:", round(peak, 4))
    if peak <= 0.0:
        print("FAIL: Surge rendered silence")
        return 1
    fx = load_plugin(config.SURGE_FX_VST3)
    print("Surge XT Effects: effect:", fx.is_effect, "| parameters:", len(fx.parameters))
    import librosa, pyloudnorm, soundfile, scipy  # noqa: F401
    print("analysis libs: ok (librosa", librosa.__version__ + ")")
    print("PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
