"""Shared settings for the Ostium audio pipeline. Paths can be overridden with environment variables
so the same scripts run in the cloud workspace and on Cole's PC."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))

SR = 48000                      # working and export sample rate
TARGET_LUFS = {                  # integrated loudness per bus, measured per file
    "sfx": -16.0,
    "ui": -20.0,
    "ambience": -26.0,
    "music": -18.0,
    "voice": -16.0,
}
TRUE_PEAK_DB = -1.0              # ceiling after normalisation

SURGE_VST3 = os.environ.get("OSTIUM_SURGE_VST3", "/home/claude/tools/surge/usr/lib/vst3/Surge XT.vst3")
SURGE_FX_VST3 = os.environ.get("OSTIUM_SURGE_FX_VST3", "/home/claude/tools/surge/usr/lib/vst3/Surge XT Effects.vst3")

# Raw source libraries (Sonniss bundles etc.). Never committed; staged from Cole's PC.
# Staged copies land under /mnt/user-data/uploads/<connected folder>/; relpaths are relative to C:\Ostium Audios
LIBRARY_DIRS = [p for p in os.environ.get("OSTIUM_SFX_LIBS", "/mnt/user-data/uploads/C:--Ostium Audios|/home/claude/sfx_libs").split("|") if p]
LIBRARY_INDEX = os.environ.get("OSTIUM_SFX_INDEX", "/home/claude/sfx_libs/index.json")

EVENTS_JSON = os.path.join(REPO, "data", "audio_events.json")   # the event inventory the game reads
GAME_AUDIO_DIR = os.path.join(REPO, "assets", "audio")          # finished, game-ready files
WORK_DIR = os.environ.get("OSTIUM_AUDIO_WORK", "/home/claude/audio_work")  # renders, variants, reports
