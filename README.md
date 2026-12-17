# the-accidental-educators-lab
Interactive science simulations for the classroom, built one at a time.


## Simulations

| Simulation | What students do |
|---|---|
| [Testing a leaf for starch](starch-test/index.html) | Set up six leaves at home, then boil, decolourise and test them with iodine in the lab, to find out what a leaf needs to make starch |

Each simulation is one HTML file. Download it and open it in a browser. It needs no installation.

To run the checks for the starch test (Node 22+ and Google Chrome on a Mac):

```
cd tools/starch-test-checks
node full.mjs && node accidents.mjs && node reported.mjs && node mixing.mjs && node final.mjs
```
