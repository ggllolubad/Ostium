// _skull.cpp : the shared skull by itself, three ways (kit2/more.h), to look at it large: bash kit2/crop.sh _skull "" 1.5 "0 0 600 300" /tmp/skull.png
#include "kit.h"
#include "build.h"
#include "people.h"
#include "more.h"
void build() { camera({0, .1f, -1.2f}, {0, .0f, 0}, 30); lamp({-.6f, .6f, -.8f}, 0xffc88a, 2.4f, 3, 1, 5); lamp({.8f, .5f, -.6f}, 0x7d9ab0, .9f, 3, 0); look("\"near\":1.2,\"amb\":\"#2a343c\",\"ambk\":0.6"); Mat b = mat(BONE, 0xab9d7c, 0x76684a, .35f, 26);
  at({-.20f, .05f, 0}, facing({.0f, 0, -1}), [&] { skull(b, .02f); }); at({0, .05f, 0}, facing({-.55f, -.15f, -1}), [&] { skull(b, .16f); }); at({.20f, .05f, 0}, facing({.9f, .1f, -.6f}), [&] { skull(b, .5f); }); add({0, -1, 0}, 1e6f, mat(STONE, 0x2c2c30, 0x3a3a3e), [](v3 p) { return p.y + .25f; }); }
#include "main.h"
