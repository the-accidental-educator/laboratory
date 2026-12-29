// The numbers and rules, no drawing. Counts per mm2: College Board, AP Biology Investigation 11 (tomato, corn, water lily). Focus steps and blur are for feel, not measured.
(g=>{
g.PLANTS={
 tomato:{name:'Tomato',place:'Garden',upper:12,lower:130,cells:'wavy'},
 waterlily:{name:'Water lily',place:'Pond',upper:460,lower:0,cells:'wavy'},
 maize:{name:'Maize',place:'Field',upper:70,lower:88,cells:'rows'}};
const OBJ={low:{mag:4,tol:6},medium:{mag:10,tol:3},high:{mag:40,tol:1.2}};
g.MODEL={OBJ,COARSE_STEP:5,FINE_STEP:.3,
 fovMm:o=>18/OBJ[o].mag,total:o=>10*OBJ[o].mag,
 sharpness:(f,best,tol)=>1-Math.min(1,Math.abs(f-best)/tol),blurPx:s=>12*(1-s),
 contrast:d=>Math.exp(-(((d-.5)/.25)**2)),COUNTABLE_CONTRAST:.4,coarseCrunches:o=>o=='high',focusTol:o=>OBJ[o].tol,
 MIN_SPACING_UM:36, // 40 leaves no room for 460 pores in 1 mm2
 OPEN_PORE_UM:6,OPEN_P:.9,SQUARE_UM:250,DRY_MIN:10,
 // a count is accepted within 15%, and never stricter than 1 out; "none" is wrong when there are some
 accepted:(n,t)=>(n>0||t==0)&&Math.abs(n-t)<=Math.max(1,.15*t),
 // our own rule: both sides, when the smaller total is at least half of the larger
 pattern:(top,under)=>Math.min(top,under)*2>=Math.max(top,under)?'both':top>under?'top':'under'};
})(globalThis);
