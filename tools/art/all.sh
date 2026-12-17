#!/bin/bash
# Renders every option picture into plant-story/options. Needs playwright-core (set PW to its package.json folder).
cd "$(dirname "$0")"; O=../../plant-story/options; S=${S:-220}
node render.mjs sprout 1-6 800 720 $S $O; node render.mjs can 1-6 520 400 $S $O; node render.mjs mol 1-6 1000 344 $S $O
NAME=chloro node render.mjs organelle 1-6 720 480 $S $O K=0; NAME=mito node render.mjs organelle 1-6 720 480 $S $O K=1
node render.mjs leafslice 1-6 1200 800 $S $O
NAME=wm node render.mjs world 1-6 1120 630 $S $O K=1; NAME=wc node render.mjs world 1-6 1120 630 $S $O K=0; node render.mjs room 1-6 1120 630 $S $O
echo done
