"""Cuts the layer sheets of layers_fast.js into one picture per layer.   python3 split_layers.py <_split.json>"""
import json, os, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
for j in json.load(open(sys.argv[1])):
    s = Image.open(j["png"]).convert("RGBA")
    for k, n in enumerate(j["names"]):
        x, y = k % j["cols"] * j["w"], k // j["cols"] * j["h"]
        s.crop((x, y, x + j["w"], y + j["h"])).save(n, compress_level=1)
    os.remove(j["png"])
os.remove(sys.argv[1])
