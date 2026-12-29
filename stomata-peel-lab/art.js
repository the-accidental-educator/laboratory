// Every drawing that is new in this lab: leaves, the tools seen from above, the leaf cut open. Flat, no outlines, 3 to 5 hard tones, light from the top left.
// Used by the page and by make-assets.mjs (table and room pictures). Table scale: 60 units = 1 cm.
(g=>{
const n=v=>+v.toFixed(1),N=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join(''),L=p=>p.map(q=>n(q[0])+' '+n(q[1])).join('L'),P=(p,f,o='')=>`<path d="M${typeof p=='string'?p:L(p)}Z" fill="${f}" ${o}/>`,S=(d,c,w,o='')=>`<path d="M${typeof d=='string'?d:L(d)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,C=(x,y,r,f,o='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`,E=(x,y,a,b,f,o='')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${o}/>`,R=(x,y,w,h,r,f,o='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}" ${o}/>`;
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SOFT='<filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="9"/></filter>';

/* ---------- the three leaves, seen from above; middle at 0,0 ---------- */
const TONE={
 tomato:{top:['#2C7539','#378542','#46984C','#5BAB57','#C3E3A0'],under:['#6A9A70','#79AA7C','#8ABA8A','#9CC89A','#DCEECD']},
 maize:{top:['#3E8A3C','#4C9A45','#5EAB50','#77BC60','#DDEFB4'],under:['#6FA668','#7FB575','#91C385','#A5D098','#E8F4D2']},
 waterlily:{top:['#2F7F4D','#3B9059','#4BA166','#62B276','#BFE4B4'],under:['#84495A','#955866','#A66973','#B87D82','#E2B8AF']}};
// a leaf with side veins: each strip between two veins has a light and a dark half
function pinnate(H,W,k,c,lobes){const at=t=>H/2-t*H,out=(t,d)=>[d*W(t),at(t)],vein=(i,d)=>{const a=i/k*.86,b=Math.min(1,a+.17-.05*a),e=out(b,d);return N1(12,u=>{const v=u/12;return[e[0]*v,at(a)+(e[1]-at(a))*(v*.72+v*v*.28)]})};
 function N1(m,f){return Array.from({length:m+1},(_,i)=>f(i))}
 let s='';for(const d of[-1,1]){const q=d<0?0:1;
  s+=P([...N1(80,i=>out(i/80,d)),[0,at(0)]],c[q]);
  for(let i=0;i<k;i++){const A=vein(i,d),B=i+1<k?vein(i+1,d):N1(12,u=>[0,at(.86+.14*u/12)]),a0=Math.min(1,i/k*.86+.17-.05*i/k*.86),b0=i+1<k?Math.min(1,(i+1)/k*.86+.17-.05*(i+1)/k*.86):1,mid=A.map((p,j)=>[(p[0]+B[j][0])/2,(p[1]+B[j][1])/2]),m=(a0+b0)/2;mid[12]=out(m,d);
   s+=P([...mid,...N1(10,u=>out(m+(b0-m)*u/10,d)),...B.slice().reverse()],c[q+1]);
   s+=P([...A,out((a0+m)/2,d),...mid.slice().reverse()].map((p,j)=>p),c[q],'opacity=".9"');
   s+=P([...mid.slice(3,12),...B.slice(4,11).reverse().map((p,j)=>[p[0]*.96,p[1]+5])],c[q+2],'opacity=".55"')}
  for(let i=0;i<k;i++)s+=S(vein(i,d).slice(0,12),c[4],n(5-i*.45))}
 return s+P([[-6,at(0)+4],[-1.5,at(.97)],[1.5,at(.97)],[6,at(0)+4]],c[4])}
const LEAF={
 tomato(c){const H=500,W=t=>172*Math.pow(Math.sin(Math.PI*Math.pow(Math.min(1,Math.max(0,t)),.66)),.82)*(1-.2*Math.pow(1-(((t/.1625-.046)%1)+1)%1,1.6)*(t<.8?1:0));
  return S('0 250Q8 290 -4 330',c[0],15)+S('-3 250Q4 290 -7 326',c[3],5)+pinnate(H,W,5,c)},
 maize(c){const y0=-262,y1=262,w=y=>168+7*Math.sin(y/70)+4*Math.sin(y/29),edge=d=>Array.from({length:41},(_,i)=>{const y=y0+(y1-y0)*i/40;return[d*w(y),y+(d>0?14:0)*(1-Math.abs(i-20)/20)*0]});
  const strip=(a,b,f,o='')=>{const p=[],q=[];for(let i=0;i<=40;i++){const y=y0+(y1-y0)*i/40;p.push([a*w(y),y]);q.push([b*w(y),y])}return P([...p,...q.reverse()],f,o)};
  let s=P([...edge(-1),...edge(1).reverse()],c[1])+strip(-1,-.5,c[0])+strip(.04,.52,c[2])+strip(.82,1,c[2],'opacity=".6"');
  for(let i=-9;i<=9;i++)if(i)s+=strip(i/9.6-.012,i/9.6+.012,i%3?c[3]:c[4],`opacity="${i%3?.55:.7}"`);
  return s+strip(-.075,.075,c[4])+strip(.02,.075,c[3])+P([[-168,y0],[168,y0],[168,y0+9],[-168,y0+9]],'#fff','opacity=".22"')+P([[-172,y1-10],[172,y1-10],[172,y1],[-172,y1]],'#0E3A1E','opacity=".18"')},
 waterlily(c){const r=262,k=16,a0=Math.PI/2+.16,a1=Math.PI/2+2*Math.PI-.16,rr=a=>r*(1+.012*Math.sin(a*9)),p=(a,q=1)=>[Math.cos(a)*rr(a)*q,Math.sin(a)*rr(a)*q],o=[0,34],ang=i=>a0+(a1-a0)*i/k,arc=(a,b,q=1)=>Array.from({length:9},(_,i)=>p(a+(b-a)*i/8,q));
  let s=P([o,...arc(a0,(a0+a1)/2),...arc((a0+a1)/2,a1)].concat([]),c[1])+P([o,...Array.from({length:81},(_,i)=>p(a0+(a1-a0)*i/80))],c[1]);
  for(let i=0;i<k;i++){const a=ang(i),b=ang(i+1),m=(a+b)/2,dark=Math.cos(m)*.6+Math.sin(m)*.8>.15;s+=P([o,...arc(a,m)],c[dark?0:1])+P([o,...arc(m,b)],c[dark?1:2])+(dark?'':P([[Math.cos(m+.04)*70,34+Math.sin(m+.04)*70],...arc(m+.05,b-.04,.9)],c[3],'opacity=".4"'))}
  for(let i=1;i<k;i++){const a=ang(i),q=p(a,.93),f=p(a,.62),x=v=>[o[0]+(q[0]-o[0])*v,o[1]+(q[1]-o[1])*v];s+=S([x(.04),x(.66)],c[4],5)+S([x(.66),p(a-.07,.93)],c[4],3)+S([x(.66),p(a+.07,.93)],c[4],3)}
  s+=S(Array.from({length:81},(_,i)=>p(a0+(a1-a0)*i/80,.985)),c[3],7)+S(Array.from({length:40},(_,i)=>p(a0+(a1-a0)*(.28+i/39*.42),.985)),c[4],4,'opacity=".8"');
  return s+C(0,36,10,c[4])}};
const leaf=(k,side)=>LEAF[k](TONE[k][side]);
// where to paint: a flat place between the veins (varnish patch, 1.5 cm x 2 cm)
const PATCH={tomato:[58,40],maize:[74,-10],waterlily:[104,-70]};

/* ---------- tools on the table ---------- */
const shade=(d,o=.32)=>`<g transform="translate(9 13)" filter="url(#soft)" opacity="${o}">${d}</g>`;
const bottle=open=>shade(R(-88,170,176,235,40,'#3B2412'))+
 P('-84 206Q-84 176 -50 168L-34 158V140H34V158L50 168Q84 176 84 206V372Q84 400 56 400H-56Q-84 400 -84 372','#E9D3DC')+P('20 158L50 168Q84 176 84 206V372Q84 400 56 400H22Q46 390 46 366V212Q46 182 20 172','#D3B4C1')+
 P('-74 236Q-40 226 0 234T74 232V370Q74 390 54 390H-54Q-74 390 -74 370','#F6C9D6')+P('42 236Q60 238 74 232V370Q74 390 54 390H30Q46 382 46 364','#DFA3B5')+P('-74 212Q-74 186 -46 178L-36 176V392H-54Q-74 390 -74 370','#fff','opacity=".55"')+
 R(-66,262,132,104,8,'#FFFDF8')+P('30 262H58Q66 262 66 270V358Q66 366 58 366H30','#EFE6DA')+
 `<g font-family="Avenir Next,Segoe UI,sans-serif" font-weight="800" text-anchor="middle" fill="#3A2230"><text y="291" font-size="25">Clear nail</text><text y="317" font-size="25">varnish</text></g><g transform="translate(0 342) rotate(45)">${R(-13,-13,26,26,2,'#D5342B')+R(-9.5,-9.5,19,19,1,'#fff')}</g>`+P('0 332Q8 340 6 347Q3 353 0 353Q-6 352 -6 346Q-5 343 -2 342Q-3 337 0 332','#22272E')+
 (open?E(0,140,34,9,'#B98A9B')+E(0,140,24,5.5,'#7F5566'):cap(0));
const cap=()=>P('-38 146V-6Q-38 -22 -20 -22H20Q38 -22 38 -6V146','#2A333E')+P('-38 146V-6Q-38 -22 -20 -22H-12V146','#465463')+P('14 -22H20Q38 -22 38 -6V146H14','#161C24')+R(-29,-10,7,146,3.5,'#8494A3')+R(-40,132,80,16,5,'#C9A24A')+R(-40,132,26,16,5,'#EBCF86')+R(16,132,24,16,5,'#9A7628');
// the brush is part of the cap; its tip is at 0,0
const brush=`<g transform="translate(118 -250) rotate(27)">${cap()+R(-5,148,10,86,4,'#C5CDD3')+R(-5,148,4,86,2,'#EEF2F4')+P('-9 228H9L13 262Q8 290 0 296Q-8 290 -13 262','#4A3A34')+P('-9 228H-2L-3 288Q-9 284 -13 262','#75615A')+P('-13 262Q0 254 13 262Q8 290 0 296Q-8 290 -13 262','#F9DCE5','opacity=".75"')}</g>`;
const roll=shade(C(0,0,134,'#3B2412'))+C(0,0,132,'#D9E6EB')+P('93 -93A132 132 0 0 1 -93 93L-72 72A102 102 0 0 0 72 -72','#B7CBD4')+N(6,i=>`<circle r="${126-i*8}" fill="none" stroke="${i%2?'#EFF6F8':'#C3D5DD'}" stroke-width="2.4"/>`)+`<path d="M-108 -60A124 124 0 0 1 -40 -117" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" opacity=".95"/>`+C(0,0,80,'#B98A55')+P('57 -57A80 80 0 0 1 -57 57L-46 46A65 65 0 0 0 46 -46','#8F6638')+C(0,0,65,'#D9B27C')+P('-46 -46A65 65 0 0 1 46 -46L41 -41A58 58 0 0 0 -41 -41','#7A5630');
const rollHole=C(0,0,58,'#B27B45')+P('-41 -41A58 58 0 0 1 41 -41A64 64 0 0 0 -41 -41','#6B4524','opacity=".55"');
// a stopwatch, in the burner's blue and steel
const T0='font-family="Avenir Next,Segoe UI,sans-serif" text-anchor="middle"';
const watch=(min=0)=>shade(C(0,0,108,'#3B2412')+R(-20,-158,40,60,8,'#3B2412'))+
 [-42,42].map(a=>`<g transform="rotate(${a})">${R(-9,-128,18,26,3,'#5C6873')+R(-15,-142,30,20,6,'#2B333D')+R(-15,-142,11,20,5,'#5B6E8C')}</g>`).join('')+
 R(-13,-128,26,28,2,'#8D99A4')+R(-13,-128,9,28,2,'#D8E0E6')+R(-25,-160,50,36,8,'#8D99A4')+R(-25,-160,17,36,8,'#D8E0E6')+R(9,-160,16,36,8,'#5C6873')+N(5,i=>R(-19+i*9,-156,3,28,1,'#4B5762'))+
 C(0,0,108,'#2457B5')+P('76.4 -76.4A108 108 0 0 1 -76.4 76.4L-64 64A90.5 90.5 0 0 0 64 -64','#173E8A')+`<path d="M-88 -46A99 99 0 0 1 -31 -94" stroke="#6CA0EE" stroke-width="10" fill="none" stroke-linecap="round"/>`+
 C(0,0,88,'#8D99A4')+P('62 -62A88 88 0 0 1 -62 62L-57 57A80 80 0 0 0 57 -57','#5C6873')+P('-62 62A88 88 0 0 1 62 -62L57 -57A80 80 0 0 0 -57 57','#D8E0E6')+C(0,0,80,'#FDFDF9')+P('56.6 -56.6A80 80 0 0 1 -56.6 56.6','#ECEFEC')+
 (min>0?min>=10?C(0,0,66,'#F59A36','opacity=".45"'):`<path d="M0 0V-66A66 66 0 ${min>5?1:0} 1 ${n(66*Math.sin(min/10*6.283))} ${n(-66*Math.cos(min/10*6.283))}Z" fill="#F59A36" opacity=".45"/>`:'')+
 N(50,i=>`<path d="M0 -76V-${i%5?71:i%25?66:62}" stroke="#22314A" stroke-width="${i%5?1.6:4}" transform="rotate(${i*7.2})"/>`)+
 `<g ${T0} font-weight="800" fill="#22314A"><text y="-40" font-size="24">10</text><text x="47" y="9" font-size="20">2½</text><text y="60" font-size="22">5</text><text x="-47" y="9" font-size="20">7½</text></g><text y="34" font-size="15" font-weight="700" fill="#5B6B78" ${T0}>minutes</text>`+
 `<g transform="rotate(${n(min*36)})">${P('-4 16L-2 -64L0 -70L2 -64L4 16','#D9761F')+P('-4 16L-2 -64L0 -70V16','#F59A36')}</g>`+C(0,0,10,'#2B333D')+C(-2,-2,4.5,'#8494A3');
// a small cutter lying down, 10 cm; the blade's tip is at 0,0 and it points left
const cutter=(on=true)=>`<g>${on?shade(R(60,-30,540,64,22,'#3B2412'),.28):''}${P('0 13L34 -14H150V14H0','#B4BFC7')+P('0 13L34 -14H150V-4H22','#E4EBEF')+P('2 13L8 7H150V14H2','#8D99A4')+N(4,i=>S(`${52+i*24} -13L${42+i*24} 13`,'#7C8993',2.2))+R(128,-27,472,54,16,'#F59A36')+R(136,-23,456,15,7,'#FFC27A')+R(130,9,468,18,9,'#D9761F')+R(150,-6,250,12,6,'#7A3F10')+R(150,-6,250,5,3,'#552A08')+R(206,-17,66,34,8,'#2B333D')+R(210,-14,58,10,5,'#5B6E8C')+N(5,i=>R(218+i*10,-12,3,24,1,'#161C24'))+R(556,-27,44,54,14,'#2B333D')+R(562,-22,32,12,6,'#5B6E8C')}<text x="478" y="8" font-size="23" font-weight="800" fill="#5A2E08" ${T0}>Cutter</text></g>`;
const glass=shade(R(-225,-75,450,150,5,'#3B2412'),.26)+R(-225,-75,450,150,5,'#CFE7EF','opacity=".9"')+R(-225,-75,450,7,3,'#F4FBFD')+R(-225,68,450,7,3,'#8FB9C8')+P('-20 -68H60L-40 68H-120','#fff','opacity=".42"')+P('86 -68H108L8 68H-14','#fff','opacity=".42"')+R(-225,-75,118,150,5,'#F6F1E4')+P('-129 -75H-107V75H-129','#E5DCC6')+R(-225,68,118,7,3,'#CFC4A8');
// marker pen lying down, 10 cm; the tip is at 0,0 and it points left
const marker=(on=true)=>`<g>${on?shade(R(30,-26,570,56,26,'#3B2412'),.28):''}${P('0 0L34 -9V9','#1D3A8A')+R(30,-15,46,30,6,'#C6D0D6')+R(30,-15,46,10,5,'#EDF2F4')+R(70,-26,390,52,18,'#2F6FD0')+R(78,-22,376,13,6,'#7FB0F0')+R(74,8,382,18,9,'#1F4F9F')+R(150,-26,214,52,0,'#F7F9FA')+R(150,8,214,18,0,'#D6DEE3')+R(452,-28,148,56,16,'#22314A')+R(460,-22,132,12,6,'#5B6E8C')}<text x="257" y="8" font-size="24" font-weight="800" text-anchor="middle" fill="#22314A" font-family="Avenir Next,Segoe UI,sans-serif">Marker pen</text></g>`;
const DEFS=`<defs>${SOFT}</defs>`;
// clear sticky tape, 1.9 cm wide, 3.8 cm long. print: 0 nothing on it, 1 the leaf print, .5 a torn print
const tape=(print=0)=>{const w=57,h=114,z=N(7,i=>`L${n(-w+(i*2+1)*w/7)} ${-h-9}L${n(-w+(i*2+2)*w/7)} ${-h}`),r=rnd(4);let cells='';if(print)for(let i=0;i<8;i++)for(let j=0;j<11;j++)if(print==1||(i*3+j*5)%7<3)cells+=`<path d="M${n(-40+i*11.4+r()*4)} ${n(-54+j*11+r()*4)}q5 -5 9 0t-2 8t-8 -2Z" fill="#8FB98A" opacity="${n(.35+r()*.35)}"/>`;
 return P(`${-w} ${-h}${z}V${h}H${-w}`,'#DDEFF6','opacity=".62"')+(print?R(-45,-60,90,120,6,'#E6F0DA','opacity=".85"')+cells:'')+P(`${-w+10} ${-h}H${-w+30}L${-w+14} ${h}H${-w+2}V${-h+60}`,'#fff','opacity=".6"')+R(w-5,-h,5,h*2,2,'#9FC3D1','opacity=".8"')+R(-w,h-5,w*2,5,2,'#9FC3D1','opacity=".7"')};

/* ---------- the table top and the white tile, for make-assets.mjs ---------- */
function table(){const r=rnd(11),W=2600,x0=-580,c=['#C9965E','#C28E55','#CF9E68','#BE8A50','#C79259'];let s='';
 for(let i=-2;i<8;i++){const y=i*190-20,f=c[(i+10)%5];s+=R(x0,y,W,190,0,f);for(let k=0;k<9;k++){const yy=y+12+r()*166,a=r()*W+x0-200,l=300+r()*900,h=4+r()*10;s+=`<path d="M${n(a)} ${n(yy)}q${n(l/2)} ${n(-h)} ${n(l)} 0q${n(-l/2)} ${n(h*1.2)} ${n(-l)} 0Z" fill="${k%2?'#A87440':'#E0B684'}" opacity="${n(.22+r()*.22)}"/>`}
  for(let k=0;k<2;k++){const a=x0+r()*W;s+=E(a,y+60+r()*70,34,11,'#A06C39','opacity=".45"')+E(a,y+60+r()*2+30,16,5,'#87572A','opacity=".4"')}
  s+=R(x0,y,W,3,0,'#E9C595','opacity=".8"')+R(x0,y+186,W,4,0,'#7D5128','opacity=".55"');const j=x0+((i*773)%W+W)%W;s+=R(j,y,4,190,0,'#7D5128','opacity=".5"')+R(j+4,y,3,190,0,'#E9C595','opacity=".6"')}
 // light from a window falls across the table
 s+='<g fill="#FFF4D2" opacity=".26"><path d="M-300 -400H150L980 1500H480Z"/><path d="M230 -400H680L1560 1500H1080Z"/><path d="M760 -400H1210L2140 1500H1660Z"/></g>';
 const X=50,Y=66,w=720,h=720; // the white tile, 12 cm
 return DEFS+s+shade(R(X-6,Y-4,w+22,h+26,26,'#3B2412'),.5)+R(X,Y+8,w,h+8,24,'#B9C6CB')+R(X,Y,w,h,24,'#F3F7F7')+R(X+14,Y+14,w-28,h-28,16,'#FBFDFC')+P(`${X+110} ${Y+14}H${X+290}L${X+14} ${Y+430}V${Y+190}`,'#fff')+P(`${X+w-14} ${Y+330}V${Y+500}L${X+430} ${Y+h-14}H${X+300}`,'#EFF4F4')+R(X+24,Y+6,w-48,5,3,'#fff')}

/* ---------- a leaf cut open: skin, food-making cells, air spaces, a vein ---------- */
// pores: {top, under}: how many pores to draw on each side (0 to 6). W wide, 620 high
// tall:false is a maize leaf: it has no layer of tall cells
function section({W=1000,top=0,under=0,id='s',tall=true}={}){const r=rnd(23),yT=96,yP=158,yS=tall?356:yP,yL=520,yB=574;let s='';
 const slots=k=>Array.from({length:k},(_,i)=>(i+.5)*W/k+(k>1?(i%2?16:-16):30)),pT=slots(top),pU=slots(under),near=(x,L,d)=>L.some(p=>Math.abs(p-x)<d);
 const cell=(x,y,w,h,q,c)=>R(x,y,w,h,q,c[0])+R(x+4,y+4,w-8,h-8,Math.max(2,q-3),c[1])+P(`${n(x+4)} ${n(y+h*.42)}V${n(y+4+q*.6)}Q${n(x+4)} ${n(y+4)} ${n(x+4+q*.6)} ${n(y+4)}H${n(x+w*.62)}Q${n(x+w*.3)} ${n(y+h*.2)} ${n(x+4)} ${n(y+h*.42)}`,c[2]);
 const chl=(x,y,a=0,k=1)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${k})">${E(0,0,11.5,7,'#1F6B34')+E(-1.2,-1.2,9.4,5,'#3B9447')+E(-3.4,-2.6,4.2,1.8,'#8CCB74')}</g>`;
 // the top of the leaf, going back into the picture
 s+=`<clipPath id="${id}c"><rect width="${W}" height="640"/></clipPath><g clip-path="url(#${id}c)">`;
 s+=`<clipPath id="${id}t"><path d="M0 ${yT}L70 6H${W+70}V${yT}Z"/></clipPath><g clip-path="url(#${id}t)">`+P(`0 ${yT}L70 6H${W+70}V${yT}`,'#4FA553')+P(`0 ${yT}L70 6H${W*.42}L${W*.34} ${yT}`,'#67B862')+N(9,i=>S(`${n(i*W/8-20)} ${yT}Q${n(i*W/8+30)} 60 ${n(i*W/8+66)} 6`,'#8FD07C',3.5,'opacity=".75"'))+S(`0 40Q${W/2} 58 ${W} 34`,'#8FD07C',3,'opacity=".5"')+P(`70 6H${W+70}L${W+66} 14H64`,'#A7DC90')+'</g>';
 if(top)s+=N(top*2,i=>{const x=(i+.35)*W/(top*2),y=30+(i%3)*18;return E(x,y,13,6.5,'#2F7F3C')+E(x,y-1,10,4.6,'#A5D98C')+E(x,y-.5,6,1.9,'#16381F')});
 // inside: the air between the cells
 s+=R(0,yT,W,yB-yT+20,0,'#D6EEF4')+(tall?R(0,yP,W,yS-yP-26,0,'#A9D2A6'):'');
 // food-making cells, tall and packed
 const pw=43;for(let i=0;tall&&i<W/pw;i++){const x=i*pw+1,h=yS-yP-10-r()*14,cx=x+pw/2,cut=near(cx,pT,30)?62:0;s+=cell(x,yP+2+cut,pw-3,h-cut,15,['#3F8C46','#A9D98F','#C9EBB0']);
  for(let k=0;k<7;k++)for(const d of[-1,1]){const y=yP+20+cut+k*27+(d>0?8:0);if(y<yP+h-12)s+=chl(cx+d*11.5+(r()-.5)*3,y,82+r()*16,.86)}
  if(i%2==0)s+=C(cx,yP+cut+h*.62,8.5,'#7E5AA8')+C(cx-2.5,yP+cut+h*.62-2.5,3.4,'#C3A5E0')}
 // loose cells with air spaces
 const vx=W*.71,vy=tall?430:345,blobs=[];for(let t=0;t<4000&&blobs.length<W/(tall?22:9);t++){const q=30+r()*13,x=r()*(W+60)-30,y=yS+q-6+r()*(yL-yS-2*q+16);if(Math.hypot(x-vx,y-vy)<q+92||blobs.some(b=>Math.hypot(b[0]-x,b[1]-y)<(b[2]+q)*.93)||near(x,pU,50)&&y>yL-62||!tall&&near(x,pT,50)&&y<yP+62)continue;blobs.push([x,y,q])}
 for(const[x,y,q]of blobs){const m=9,ph=r()*6,k=.1+r()*.07,pt=(z,dx=0,dy=0)=>{let d='';const p=Array.from({length:m},(_,i)=>{const a=i/m*6.283,rr=q*z*(1+k*Math.sin(a*3+ph));return[x+dx+Math.cos(a)*rr*1.08,y+dy+Math.sin(a)*rr]});for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%m];d+=(i?'Q':`${n((p[m-1][0]+a[0])/2)} ${n((p[m-1][1]+a[1])/2)}Q`)+`${n(a[0])} ${n(a[1])} ${n((a[0]+b[0])/2)} ${n((a[1]+b[1])/2)}`}return d};
  s+=P(pt(1.04,4,6),'#8FBECB','opacity=".55"')+P(pt(1),'#3F8C46')+P(pt(.88),'#B4DF9C')+P(pt(.55,-q*.2,-q*.22),'#D2F0BC');for(let i=0;i<6;i++){const a=ph+i*1.047;s+=chl(x+Math.cos(a)*q*.68,y+Math.sin(a)*q*.64,a*57.3+90,.82)}}
 // the vein: water pipes above, food pipes below
 s+=C(vx+4,vy+6,88,'#8FBECB','opacity=".5"')+N(15,i=>{const a=i/15*6.283;return C(vx+Math.cos(a)*70,vy+Math.sin(a)*70,17.5,'#5E9C50')+C(vx+Math.cos(a)*70,vy+Math.sin(a)*70,13.6,'#C6E6A8')+C(vx+Math.cos(a)*70-3.5,vy+Math.sin(a)*70-4,6,'#E2F5CB')})+C(vx,vy,56,'#E8DDB4');
 for(const[a,b,q]of[[-26,-20,16],[8,-30,18],[34,-10,13],[-4,2,13],[-38,4,10],[22,12,9]])s+=C(vx+a,vy+b,q,'#A8432F')+C(vx+a,vy+b,q*.7,'#F7E6DC')+`<path d="M${vx+a-q*.5} ${vy+b-q*.1}A${q*.52} ${q*.52} 0 0 1 ${vx+a+q*.1} ${vy+b-q*.5}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 for(const[a,b,q]of[[-26,28,8],[-10,34,9],[8,34,8],[-14,20,6],[24,30,7],[4,22,6],[-2,46,6]])s+=C(vx+a,vy+b,q,'#2E7C9A')+C(vx+a,vy+b,q*.62,'#BDE3EE');
 // both skins; a pore is a gap between two guard cells
 const skin=(y,h,pores,d)=>{let q='',x=-20;while(x<W){const w=64+r()*26,cx=x+w/2,hit=pores.find(p=>p>x-24&&p<x+w+24);if(hit){const a=hit-44,b=hit+44;if(a-x>14)q+=cell(x,y,a-x,h,12,['#7FB46C','#EAF6D8','#FFFFFF']);x=b;continue}q+=cell(x,y,w-1.5,h,12,['#7FB46C','#EAF6D8','#FFFFFF']);if(r()<.45)q+=C(cx+8,y+h*.6,7,'#8A67B3')+C(cx+6,y+h*.6-2,2.8,'#CDB4E6');x+=w}
  for(const p of pores){q+=R(p-46,y-2,92,h+4,0,'#EAF8FC');for(const e of[-1,1]){const cx=p+e*25,cy=y+h/2+d*3;q+=E(cx,cy,20,h*.52,'#2C7A3B')+E(cx,cy,15.5,h*.42,'#7CC46A')+E(cx-4,cy-h*.14,7,h*.17,'#BDE69F')+chl(cx-1,cy+h*.2,e*40,.62)+S(`${cx-e*17} ${cy-h*.34}Q${cx-e*21.5} ${cy} ${cx-e*17} ${cy+h*.34}`,'#173F22',5)}}
  return q};
 s+=skin(yT+8,yP-yT-10,pT,-1)+skin(yL+4,yB-yL-10,pU,1);
 // the waxy layer: thick on top, thin below, with a gap at each pore
 const wax=(y,h,pores,c1,c2)=>{let q='',x=0;for(const p of[...pores,1e6]){const e=Math.min(W,p-11);q+=R(x,y,e-x,h,h/2,c1)+R(x,y,e-x,h*.42,h*.2,c2);x=p+11}return q};
 s+=wax(yT-4,14,pT,'#E3C766','#FBEFB4')+wax(yB-6,9,pU,'#D9BC5C','#F3E2A0');
 return s+'</g>'}
g.ART={leaf,TONE,PATCH,bottle,brush,roll:roll+rollHole,watch,cutter,glass,marker,tape,DEFS,table,section,parts:{P,S,C,E,R,N,rnd}}})(globalThis);
