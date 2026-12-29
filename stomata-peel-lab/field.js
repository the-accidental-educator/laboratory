// Builds a peel from a seed: where every stoma is, and whether it is open. No drawing.
// The peel is a square of P µm that repeats edge to edge (spacing is kept across the joins), so the stage can move anywhere.
(g=>{
const P=1500;
const hash=(...a)=>{let h=2166136261;for(const v of a){h=Math.imul(h^(v|0),16777619);h^=h>>>13}return h>>>0};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function poisson(mean,r){if(mean<=0)return 0;if(mean>50){const u=1-r(),v=r();return Math.max(0,Math.round(mean+Math.sqrt(mean)*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)))}
 let k=0,p=1;const L=Math.exp(-mean);do{k++;p*=r()}while(p>L);return k-1}
const wrap=d=>d-P*Math.round(d/P);
// peel({plant, surface, seed}) -> {stomata:[{x,y,a,u}], P}; u is fixed per stoma: it is open when u < p(open)
function peel({plant,surface,seed}){
 const pl=PLANTS[plant],r=rng(hash(seed,plant.length,surface=='upper'?1:2)),density=pl[surface];
 const want=poisson(density*(P/1000)**2,r),S=MODEL.MIN_SPACING_UM,out=[];
 const n=Math.floor(P/S),C=P/n,grid=new Map,key=(i,j)=>((i+n)%n)*n+((j+n)%n);
 const free=(x,y)=>{const i=Math.floor(x/C),j=Math.floor(y/C);for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++)for(const q of grid.get(key(i+di,j+dj))||[])if(Math.hypot(wrap(q.x-x),wrap(q.y-y))<S)return false;return true};
 const rows=pl.cells=='rows',ROW=60; // maize: stomata in rows, 60 µm apart (wider than the 40 µm spacing)
 if(rows){ // maize: along each row the stomata are spaced fairly evenly (a jitter of ±30% of the gap), as in real grass leaves
  const nR=P/ROW;for(let j=0;j<nR;j++){const n=Math.floor(want/nR)+(j<want%nR?1:0),gap=P/n,off=r()*gap;
   console.assert(!n||gap*.4>=S,'maize row too crowded for 40 µm spacing');
   for(let i=0;i<n;i++)out.push({x:(off+(i+.5+.6*(r()-.5))*gap)%P,y:j*ROW+ROW/2,a:0,u:r()})}
  return{plant,surface,seed,P,stomata:out,want}}
 for(let tries=0;out.length<want&&tries<want*400;tries++){
  const x=r()*P,y=r()*P;
  if(!free(x,y))continue;
  const s={x,y,a:rows?0:r()*Math.PI,u:r()};out.push(s);const k=key(Math.floor(x/C),Math.floor(y/C));(grid.get(k)||grid.set(k,[]).get(k)).push(s)}
 return{plant,surface,seed,P,stomata:out,want}}
// every stoma whose centre is inside a circle (µm), with the repeat taken into account
function inView(pe,cx,cy,rad){const o=[];for(const s of pe.stomata)
 for(let i=Math.ceil((cx-rad-s.x)/P);s.x+i*P<=cx+rad;i++)for(let j=Math.ceil((cy-rad-s.y)/P);s.y+j*P<=cy+rad;j++){const x=s.x+i*P,y=s.y+j*P;if((x-cx)**2+(y-cy)**2<=rad*rad)o.push({...s,x,y})}
 return o}
const trueCount=(pe,cx,cy,o='high')=>inView(pe,cx,cy,MODEL.fovMm(o)*500).length;
const isOpen=(s,p)=>s.u<p;
g.FIELD={P,hash,rng,peel,inView,trueCount,isOpen,
 randomPlace:(seed,i)=>{const r=rng(hash(seed,i,99));return[r()*P,r()*P]}}})(globalThis);
