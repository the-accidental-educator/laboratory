# the-accidental-educators-lab
Interactive science simulations for the classroom, built one at a time.


## Simulations

Open them online: https://the-accidental-educator.github.io/laboratory/

| Simulation | What students do |
|---|---|
| [What is in our food?](what-is-in-our-food/index.html) | Prepare apple, dal, egg white and milk, then test them for starch, protein and sugar ([about it](what-is-in-our-food/README.md)) |
| [Virtual Microscope Lab](virtual-microscope-lab/index.html) | Put a slide on the stage, focus it with the knobs, then compare a sketch with a real photo: 52 slides, 5 of them mysteries ([about it](virtual-microscope-lab/README.md), [photo credits](virtual-microscope-lab/credits.html)) |
| [Food test with iodine](food-test-with-iodine/index.html) | Buy food at the market, test it with iodine in the lab, and find out which foods have starch ([science and sources](food-test-with-iodine/README.md)) |
| [Starch test V3](starch-test-v3/index.html) | Testing a leaf for starch, with Mr. Aruvi: set up six leaves in the house, test them in the lab, compare photos and draw a conclusion ([about it](starch-test-v3/README.md)) |
| [Testing a leaf for starch](starch-test/index.html) | Set up six leaves at home, then boil, decolourise and test them with iodine in the lab, to find out what a leaf needs to make starch |
| [Testing a leaf for starch, with your teacher](starch-test-with-teacher/index.html) | The same experiment, with a cartoon teacher who welcomes students and drops in when something goes wrong |
| [Testing a leaf for starch, with your teacher (v2, animated)](starch-test-with-teacher-v2/index.html) | The same experiment, with an animated teacher who blinks, talks, waves and gets dizzy after an explosion |
| [From leaf to energy](photosynthesis/index.html) | Follow photosynthesis and respiration from the whole leaf to the inside of a cell |
| [Build the Equation](build-equation/index.html) | Find out where the atoms go |
| [Sprout's Secret Kitchen](plant-story/index.html) | Read a story about photosynthesis and respiration |

They open in a browser and need no installation.

To run the checks (Node 22+ and Google Chrome on a Mac):

```
cd tools/starch-test-checks
node full.mjs && node accidents.mjs && node reported.mjs && node mixing.mjs && node final.mjs && node others.mjs
node ../../starch-test-with-teacher/check.mjs
```
