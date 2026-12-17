#!/bin/bash
# Renders every picture for photosynthesis/index.html. Set PW to a package.json folder that has playwright-core.
cd "$(dirname "$0")"; O=../../photosynthesis/img; S=${S:-110}
r(){ NAME=$1 TILES=$2 node render.mjs $3 1 2100 $4 $S $O ${5:-Z=0} && mv $O/${1}1.webp $O/$1.webp; }
r section 6 section 1400; r stoma-open 6 stoma 1400 OP=1.0; r stoma-closed 6 stoma 1400 OP=0.0; r mito 6 mito 1400; r cell 12 cell 1400; r field 40 field 1200
[ -n "$ALL" ] && { r chloroplast 6 plastid 1400; NAME=granum TILES=6 node render.mjs plastid 2 2100 1400 $S $O && mv $O/granum2.webp $O/granum.webp; }
echo done
