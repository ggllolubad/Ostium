#!/bin/bash
# builds the pen beside the old one and swaps it in, so that a figure being drawn elsewhere is not disturbed
cd "$(dirname "$0")" && gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so.new -lm && mv pen.so.new pen.so
