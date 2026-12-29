// The six slides: three leaves, two sides. What the microscope sees, and the three counting squares on each slide. The same seed gives the same slides.
const SLIDES=(()=>{
const HALF=4000,H=FIELD.hash,SIDE={top:'upper',under:'lower'};
const inSquare=(pe,x,y)=>FIELD.inView(pe,x,y,180).filter(s=>Math.abs(s.x-x)<=MODEL.SQUARE_UM/2&&Math.abs(s.y-y)<=MODEL.SQUARE_UM/2);
function slide(plant,side,seed){
 const pe=FIELD.peel({plant,surface:SIDE[side],seed}),rows=PLANTS[plant].cells=='rows',best=48+FIELD.rng(H(seed,5,side.length,plant.length))()*3;
 return{id:plant+side,plant,side,pe,lift:(best-49.5)*.05,paint(c,cx,cy,u,S){
  const H2=S/2,v=u*2,img=c.createImageData(H2,H2),d=img.data,G=45,wall=Math.max(1.6,1.6*u),A=[232,241,220],B=[222,235,207],W=[126,164,106];
  for(let j=0;j<H2;j++)for(let i=0;i<H2;i++){let x=cx+(i-H2/2)*v,y=cy+(j-H2/2)*v;const o=(j*H2+i)*4;d[o+3]=255;let w,t;
   if(rows){const wy=y+1.6*Math.sin(x*.19),j0=Math.floor(wy/20),yy=wy-j0*20,L=115,sh=(H(seed,j0,3)%100)/100*L,i0=Math.floor((x+sh)/L),near=q=>q*L+(H(seed,q,j0)%60-30)-sh;w=yy<wall*.6||yy>20-wall*.6||[i0-1,i0,i0+1,i0+2].some(q=>Math.abs(x-near(q))<wall*.6);t=H(seed,j0,8)%3==0}
   else{const wx=x+4*Math.sin(y*.35)+3*Math.sin((x+y)*.21),wy=y+4*Math.sin(x*.33)+3*Math.sin((x-y)*.19),gx=wx/G,gy=wy/G,ix=Math.floor(gx),iy=Math.floor(gy);let f1=1e9,f2=1e9;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const h=H(seed,ix+a,iy+b),dd=Math.hypot((gx-ix-a-.15-.7*(h&1023)/1023)*G,(gy-iy-b-.15-.7*(h>>>10&1023)/1023)*G);if(dd<f1){f2=f1;f1=dd;t=h%3==0}else if(dd<f2)f2=dd}w=f2-f1<wall}
   const q=w?W:t?B:A;d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2]}
  const off=document.createElement('canvas');off.width=off.height=H2;off.getContext('2d').putImageData(img,0,0);c.drawImage(off,0,0,S,S); // drawImage, so the cells turn with the image
  const k=1/u,el=(x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=f;c.fill()};
  for(const s of FIELD.inView(pe,cx,cy,S*u*.75)){const open=FIELD.isOpen(s,MODEL.OPEN_P);c.save();c.translate((s.x-cx)*k+S/2,(s.y-cy)*k+S/2);c.rotate(s.a);c.scale(k,k);if(u>4){el(0,0,13,9,'#5D8A4C');el(0,0,7,3,'#1E2C18');c.restore();continue}
   if(rows){for(const t of[-1,1]){el(0,t*9,13,6.5,'#7FA56B');el(0,t*9,11.6,5.2,'#D3E6BF')}for(const t of[-1,1]){el(-8.5,t*3.4,5.2,4.4,'#5D8A4C');el(8.5,t*3.4,5.2,4.4,'#5D8A4C');c.fillStyle='#5D8A4C';c.fillRect(-9,t*3.4-2,18,4);el(-8.5,t*3.4,3.8,3,'#A6CB8A');el(8.5,t*3.4,3.8,3,'#A6CB8A')}open?el(0,0,7,2,'#1E2C18'):el(0,0,8,.7,'#1E2C18')}
   else{el(0,0,13.4,9.6,'#4F7D41');el(0,0,12,8.3,'#A3CC86');el(-1,-3.6,8,2.6,'#C9E4B0');for(let i=0;i<8;i++){const a=i*.785+.4;el(Math.cos(a)*9.2,Math.sin(a)*6.1,1.5,1.2,'#3F7A38')}el(0,0,8.4,open?3.9:1.5,'#5D8A4C');open?el(0,0,7.2,2.9,'#1B2916'):el(0,0,7.6,.7,'#1B2916')}
   c.restore()}}}}
function make(seed){const out={};for(const plant in PLANTS){let a,b,t=0;
  do{a=slide(plant,'top',H(seed,t,1));b=slide(plant,'under',H(seed,t,2));const r=FIELD.rng(H(seed,t++,9));for(const s of[a,b]){s.squares=[0,1,2].map(()=>[(r()-.5)*2*HALF,(r()-.5)*2*HALF]);s.truth=s.squares.map(q=>inSquare(s.pe,...q).length)}}
  // three squares are few: draw again when they happen to hide the known pattern of this leaf
  while(MODEL.pattern(a.truth.reduce((x,y)=>x+y),b.truth.reduce((x,y)=>x+y))!=MODEL.pattern(PLANTS[plant].upper,PLANTS[plant].lower)&&t<40);
  out[plant]={top:a,under:b}}return out}
return{make,inSquare}})();
