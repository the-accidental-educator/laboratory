// Six places for Sprout to live. Same camera and sun as sprout.glsl, so the plant sits on y=0 correctly.
#define RO vec3(.5,2.5,11.)
#define TA vec3(0,1.62,0)
#define LENS 2.75
#define STEPS 190
#define FS .8
#define MAXD 70.
#define SHD 16.
#define BNC 5
#define EXPO .72
#define SUNR .09
#define DOF .075
#define FOC 11.
#ifdef NIGHT
#define SUN normalize(vec3(-.35,.8,-.9))
#define SUNC vec3(.16,.22,.42)
#define SKY(x) (mix(vec3(.03,.05,.13),vec3(.01,.015,.06),x))
#define AMB .13
#else
#define SUN normalize(vec3(-.62,.95,.62))
#define SUNC vec3(2.35,2.05,1.6)
#define SKY(x) (mix(hx(0xcfe8f7),hx(0x4f9fe0),x)*1.25)
#define AMB 1.
#endif
vec3 env(vec3 d){return (mix(vec3(.45,.38,.32),vec3(.72,.82,.98),smoothstep(-.3,.8,d.y))*.72+vec3(1.1,1.,.85)*smoothstep(.8,.95,dot(d,normalize(vec3(.7,.5,.6)))))*AMB*mix(vec3(1),vec3(.5,.65,1.2),1.-AMB);}
vec3 back(vec3 d){float y=clamp(d.y*2.2+.1,0.,1.);vec3 c=SKY(y);
#ifdef NIGHT
  c+=vec3(1)*step(.9985,h3(floor(d*180.)))*step(.02,d.y);
#else
  float k=smoothstep(.5,.75,ns(d*vec3(5,11,5)+4.)*.6+ns(d*vec3(12,24,12))*.4)*smoothstep(.02,.16,d.y);c=mix(c,vec3(1.35),k*.75);
#endif
  return c;}
float G;vec2 A(vec2 r,float d,float id){return d<r.x?vec2(d,id):r;}
float tree(vec3 p,float s){float d=1e9;for(int i=0;i<5;i++){float f=float(i);d=smin(d,sph(p-vec3(sin(f*2.4)*.6,1.6+.35*f*.7,cos(f*2.4)*.5)*s,s*(.75-.05*f)),.25*s);}return d*.85;}
vec2 pot(vec2 r,vec3 p,float s,float id){if(length(p-vec3(0,s,0))>s*3.)return A(r,length(p-vec3(0,s,0))-s*2.4,id);r=A(r,tub(p,s*.8,s*.4,s*.55,.03),id);for(int i=0;i<4;i++){float f=float(i)*1.57+s;r=A(r,ell(p-vec3(cos(f)*.28,1.25,sin(f)*.28)*s,vec3(.36,.55,.36)*s)*.8,20.);}return r;}
vec2 map(vec3 p){vec2 r=vec2(1e9,0);
#if V==1
  r=A(r,box(p-vec3(0,-.3,1.2),vec3(9,.3,3.6),.06),1.);                            // sill
  {vec3 q=p-vec3(-.2,2.6,-2.3);float w=1e9;for(int i=-2;i<3;i++)w=min(w,box(q-vec3(float(i)*2.1,0,0),vec3(i==-2||i==2?.16:.085,2.8,.12),.03));w=min(w,box(q-vec3(0,-2.45,0),vec3(4.4,.16,.2),.03));w=min(w,box(q-vec3(0,.55,0),vec3(4.3,.08,.1),.03));r=A(r,w,2.);}
  for(int s=-1;s<2;s+=2){float x=p.x+.2-float(s)*4.7;r=A(r,(max(abs(p.z+1.75+.11*sin(x*13.))-.05,max(abs(x)-.75,-p.y)))*.6,3.);}
  r=A(r,p.y+2.8+1.1*sin(p.x*.22+1.)*smoothstep(-6.,-16.,p.z)-.9*smoothstep(-8.,-24.,p.z)*(1.+sin(p.x*.16)),4.);for(int i=0;i<5;i++){float f=float(i);r=A(r,tree(p-vec3(-8.+f*4.1+sin(f*5.),-2.7,-11.-3.*h1(f)),1.15+.4*h1(f+3.)),21.);}
#elif V==2
  for(int i=0;i<1;i++){float z=abs(p.z-1.)-min(abs(p.z-1.),3.4);float y=p.z-1.;float k=y-.72*clamp(round(y/.72),-5.,5.);r=A(r,box(vec3(p.x,p.y+.08,k),vec3(9,.08,.33),.03),1.);}
  {vec3 q=p-vec3(0,0,-4.5);float w=1e9,x=q.x-1.7*clamp(round(q.x/1.7),-4.,4.);w=min(w,box(vec3(x,q.y-2.5,q.z),vec3(.06,4.,.07),.02));float y=q.y-.6-1.6*clamp(round((q.y-.6)/1.6),0.,2.);w=min(w,box(vec3(q.x,y,q.z),vec3(8,.05,.06),.02));r=A(r,w,5.);}
  r=A(r,box(p-vec3(0,1.02,-3.6),vec3(8,.06,.55),.02),1.);r=A(r,box(p-vec3(2.5,2.72,-3.7),vec3(3.2,.05,.45),.02),1.);
  for(int i=0;i<8;i++){float f=float(i);r=pot(r,p-vec3(-5.6+f*1.55,1.08,-3.5),.48+.16*h1(f),i%3==0?6.:i%3==1?7.:8.);}for(int i=0;i<4;i++){float f=float(i);r=pot(r,p-vec3(.3+f*1.45,2.77,-3.65),.42+.12*h1(f+9.),i%2==0?7.:6.);}
  for(int i=0;i<6;i++){float f=float(i);r=A(r,tree(p-vec3(-9.+f*3.6,-1.5+h1(f),-9.-h1(f+2.)*3.),2.),21.);}
#elif V==3
  r=A(r,box(p-vec3(0,-.2,1.2),vec3(9,.2,3.5),.08),9.);r=A(r,p.z+2.5,10.);
  r=A(r,box(p-vec3(2.6,2.95,-2.1),vec3(2.5,.07,.42),.03),1.);{vec3 q=p-vec3(-3.1,2.95,-2.45);r=A(r,max(box(q,vec3(1.5,1.75,.2),.05),-box(q,vec3(1.3,1.55,.6),.02)),2.);r=A(r,min(box(q,vec3(.06,1.6,.08),.02),box(q,vec3(1.4,.06,.08),.02)),2.);r=A(r,box(q-vec3(0,0,-.0),vec3(1.35,1.6,.04),.0),11.);}
  for(int i=0;i<5;i++){float f=float(i);vec3 q=p-vec3(.6+f*.95,3.02,-2.1);if(i==1||i==4){r=A(r,tub(q,.5,.24,.28,.05),12.+f);r=A(r,max(tor((q-vec3(.3,.26,0)).xzy,.13,.035),0.)+0.,12.+f);}else if(i==3)r=pot(r,q,.4,7.);else{r=A(r,cyl(q-vec3(0,.38,0),.38,.25,.06),12.+f);r=A(r,cyl(q-vec3(0,.8,0),.06,.21,.03),1.);}}
  {vec3 q=p-vec3(-2.75,0,-1.);r=A(r,max(abs(ell(q-vec3(0,.62,0),vec3(.85,.6,.85)))-.035,q.y-.55),13.);for(int i=0;i<6;i++){float f=float(i);vec3 w=q-vec3(cos(f*1.25)*.42*step(.5,f),.5+.16*step(f,.5)+.05*sin(f),sin(f*1.25)*.42*step(.5,f));r=A(r,ell(w,vec3(.29,.23,.23)),14.);}}
  r=A(r,box(p-vec3(3.9,.07,-.6),vec3(1.1,.07,.6),.05),1.);
#elif V==4
  {float z=p.z-1.2;r=A(r,box(p-vec3(0,-.2,1.2),vec3(9,.2,3.5),.05),1.);}r=A(r,p.z+3.2,15.);
  r=A(r,box(p-vec3(-.6,3.05,-3.1),vec3(5.2,1.9,.09),.03),16.);{vec3 q=p-vec3(-.6,3.05,-3.02);float w=max(box(q,vec3(5.35,2.05,.12),.04),-box(q,vec3(5.12,1.82,.5),.02));r=A(r,w,1.);r=A(r,box(q-vec3(0,-2.,.18),vec3(5.,.05,.15),.02),1.);}
  {vec3 q=p-vec3(-2.75,0,-1.1);float m=box(q-vec3(0,.1,0),vec3(.62,.1,.5),.08);m=min(m,box(q-vec3(.38,.95,0),vec3(.14,.85,.16),.08));vec3 a=q-vec3(-.02,1.75,0);a.xy=rot(.5)*a.xy;m=min(m,cyl(a,.6,.17,.04));m=min(m,cyl(a-vec3(0,.72,0),.16,.12,.02));r=A(r,m,17.);m=cyl(a+vec3(0,.72,0),.2,.09,.02);m=min(m,cyl((q-vec3(.38,.75,.22)).xzy,.09,.17,.03));r=A(r,m,18.);r=A(r,box(q-vec3(-.12,.72,0),vec3(.42,.04,.36),.02),18.);}
  {vec3 q=p-vec3(.75,0,-1.3);float y=clamp(q.y/1.,0.,1.);float d=max((length(q.xz)-mix(.5,.13,smoothstep(0.,.85,y)))*.8,max(-q.y,q.y-1.15));r=A(r,d-.02,19.);}{vec3 q=p-vec3(1.75,0,-1.5);r=A(r,cyl(q-vec3(0,.5,0),.5,.34,.05),22.);q=p-vec3(2.5,0,-1.4);r=A(r,cyl(q-vec3(0,.36,0),.36,.27,.05),23.);}
  {vec3 q=p-vec3(3.75,0,-1.2);for(int i=0;i<4;i++){float f=float(i);vec3 w=q-vec3(.05*sin(f*3.),.13+f*.26,0);w.xz=rot(.1*sin(f*5.))*w.xz;r=A(r,box(w,vec3(.95-.08*f,.12,.6),.03),24.+f);}}
#elif V==5
  for(int i=0;i<1;i++){float y=p.z-1.,k=y-.9*clamp(round(y/.9),-3.,3.);r=A(r,box(vec3(p.x,p.y+.1,k),vec3(5.4,.1,.42),.04),1.);}
  r=A(r,p.y+1.7+.12*sin(p.x*.8)*sin(p.z*.7)-2.2*smoothstep(-12.,-30.,p.z)*(1.+.5*sin(p.x*.2+.6))-.05*ns(p*9.),4.);
  {float x=p.x-.72*round(p.x/.72);vec3 q=vec3(x,p.y+.35,p.z+6.);float w=box(q,vec3(.27,1.25,.06),.04);w=max(w,(abs(x)+q.y-1.36)*.7);w=min(w,box(vec3(0,p.y-.2,p.z+6.12),vec3(1,.1,.05),.02));w=min(w,box(vec3(0,p.y+1.,p.z+6.12),vec3(1,.1,.05),.02));r=A(r,w,2.);}
  for(int i=0;i<5;i++){float f=float(i);r=A(r,tree(p-vec3(-11.+f*5.3+sin(f*3.),-3.1,-13.-3.*h1(f)),1.75+.6*h1(f+1.)),21.);r=A(r,cap(p,vec3(-11.+f*5.3+sin(f*3.),-3.,-13.-3.*h1(f)),vec3(-11.+f*5.3+sin(f*3.),.5,-13.-3.*h1(f)),.3),33.);}
  for(int i=0;i<12;i++){float f=float(i);vec3 q=p-vec3(-6.5+f*1.2+.5*sin(f*4.),-.75+.35*h1(f),-4.6-.8*h1(f+5.));r=A(r,cap(q,vec3(0),vec3(0,-1.,0),.03),20.);vec3 w=q;float a=atan(w.y,w.x),l=length(w.xy);a=mod(a+.628,1.2566)-.628;r=A(r,ell(vec3(l*cos(a)-.17,l*sin(a),w.z),vec3(.15,.12,.05))*.8,28.+float(i%3));r=A(r,sph(w-vec3(0,0,.05),.09),14.);}
#else
  {float d=cyl(p-vec3(0,-.5,.6),.5,4.6,.12);d-=.03*ns(p*vec3(7,2,7));r=A(r,d*.8,31.);}
  r=A(r,(p.y+1.4+.5*sin(p.x*.5)*sin(p.z*.45)-.1*ns(p*5.))*.8,32.);
  for(int i=0;i<11;i++){float f=float(i);vec3 q=p-vec3(-11.+f*2.3+1.2*h1(f),0,-7.-9.*h1(f+4.));q.x+=.15*sin(q.y*.7+f);r=A(r,(length(q.xz)-.42-.22*h1(f+2.)-.5*smoothstep(1.,-1.8,q.y)-.05*ns(q*vec3(6,1.2,6)))*.75,33.);}
  for(int i=0;i<4;i++){float f=float(i);float s=i==0?1.25:i==1?.75:i==2?.95:.6;vec3 q=p-(i==0?vec3(-4.6,-.5,-2.4):i==1?vec3(-3.4,-.4,-1.8):i==2?vec3(4.9,-.4,-2.8):vec3(3.8,-.3,-2.2));r=A(r,cap2(q,vec3(0,-.6,0),vec3(0,1.1*s,0),.22*s,.15*s),34.);r=A(r,max(ell(q-vec3(0,1.1*s,0),vec3(.85,.62,.85)*s),-(q.y-1.08*s))*.85,35.);}
  for(int i=0;i<10;i++){float f=float(i);float L2=float(i%5);vec3 o=vec3(i<5?-5.7:5.9,-.7,-3.6);r=A(r,leaf(p,o,L2*1.25+.3,.95-.2*h1(f),2.1,.3,.22,.6)*.8,36.);}
  r=A(r,tree(p-vec3(-9.,4.4,-9.),2.6),21.);r=A(r,tree(p-vec3(8.,4.8,-10.),2.8),21.);
#endif
  return r;}
vec3 wood(vec3 c,vec3 p){float g=ns(vec3(p.x*.9,p.y*6.,p.z*16.))*.6+ns(vec3(p.x*2.5,p.y*20.,p.z*60.))*.4;return c*(.68+.5*g);}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);
  if(i==1){vec3 c=hx(V==2?0xb98a5e:V==4?0xc58a4e:V==5?0xd6b48a:0xc98d52);return mk(wood(c*(.9+.2*h1(floor(p.z/.72))),p),.35,.5);}
  if(i==2)return mk(hx(0xf6f1e6),.3,.5);if(i==3){M m=mk(hx(0xf3c9a8)*(.94+.1*sin(p.x*40.)*0.+.06),.9,0.);m.tr=.6;return m;}
  if(i==4)return mk(mix(hx(0x5fa343),hx(0x9ccb5c),ns(p*vec3(.5,.5,.5)))*(.8+.35*ns(p*8.)),1.,0.);
  if(i==5)return mk(hx(0xf2f5ee),.3,.6);if(i==6)return mk(hx(0xd9764a),.6,.3);if(i==7)return mk(hx(0xf4efe4),.1,.9);if(i==8)return mk(hx(0x5aa6a0),.1,.9);
  if(i==9){float s=ns(p*24.);return mk(hx(0xf3efe8)*(s>.8?.62:1.),.12,.8);}
  if(i==10){vec2 q=vec2(p.x/.62+.5*mod(floor(p.y/.31),2.),p.y/.31),f=abs(fract(q)-.5);bool g=f.x>.48||f.y>.455;return mk(g?hx(0xf2ede2):hx(0x8fcdbd)*(.9+.2*h3(vec3(floor(q),1))),g?.9:.08,g?0.:1.);}
#ifdef NIGHT
  if(i==11){M m=mk(vec3(.02),1.,0.);m.e=vec3(.02,.035,.1);return m;}
#endif
  if(i==11){M m=mk(vec3(.6),1.,0.);float y=p.y-2.;m.e=mix(hx(0xa9d88a),hx(0xbfe2f7),smoothstep(-.1,.5,y+.25*sin(p.x*2.)))*1.25;return m;}
  if(i==12)return mk(hx(0xf3b63f),.1,1.);if(i==13)return mk(hx(0xe8eef2),.05,1.);if(i==14)return mk(hx(V==5?0xffc832:0xffd62e),.3,.6);
  if(i==15){
#if V==3
    return mk(hx(0xef8e70),.1,1.);
#endif
    return mk(hx(0xf0e2c4),.9,0.);}
  if(i==16){
#if V==3
    return mk(hx(0x5d8fc9),.1,1.);
#endif
    float s=ns(p*vec3(1.3,2.2,1.))*.5+ns(p*vec3(6.,9.,1.))*.5;vec3 c=hx(0x2f6b52)*(.8+.45*s);vec2 q=p.xy-vec2(1.25,3.05);float l=1e9;l=min(l,abs(length(q-vec2(-3.4,.2))-.42));for(int k=0;k<8;k++){float a=float(k)*.785;vec2 u=q-vec2(-3.4,.2);u=mat2(cos(a),-sin(a),sin(a),cos(a))*u;l=min(l,max(abs(u.y),abs(u.x-.72)-.13));}if(l<.022)c=mix(c,hx(0xf7f3dc),.8);return mk(c,.9,0.);}
  if(i==17)return mk(hx(0x2d4f7c),.15,.9);if(i==18)return mk(hx(0xc9ced2),.2,10.);
  if(i==19)return mk(p.y<.55?hx(0x3fb6d8):hx(0xe8f5f5),.03,1.6);if(i==22)return mk(p.y<.62?hx(0xf07fa0):hx(0xeef5f5),.03,1.6);if(i==23)return mk(p.y<.45?hx(0xf2c13a):hx(0xeef5f5),.03,1.6);
  if(i==20)return mk(hx(0x5fa84a)*(.8+.4*ns(p*9.)),.5,.3);if(i==21)return mk(mix(hx(0x3f8f45),hx(0x86c45a),ns(p*1.7))*(.75+.45*ns(p*7.)),1.,0.);
  if(i>=24&&i<=27)return mk(i==24?hx(0xc94b3c):i==25?hx(0x2f6fa8):i==26?hx(0xf0b53b):hx(0x3d8f68),.5,.4);
  if(i==28)return mk(hx(0xf48fb1),.6,.2);if(i==29)return mk(hx(0xfdfaf2),.6,.2);if(i==30)return mk(hx(0xa78be0),.6,.2);
  if(i==31){float l=length(p.xz-vec2(0,.6));if(n.y>.7&&l<4.2)return mk(mix(hx(0xd8ab72),hx(0xb98350),.5+.5*sin(l*17.+ns(p*2.)*5.))*(.9+.2*ns(p*9.)),.7,.2);return mk(mix(hx(0x6b4a30),hx(0x6f9c45),smoothstep(.45,.7,ns(p*2.5)))*(.7+.5*ns(p*12.)),1.,0.);}
  if(i==32)return mk(mix(hx(0x4c7a37),hx(0x7fae4c),ns(p*1.3))*(.7+.5*ns(p*9.)),1.,0.);if(i==33)return mk(mix(hx(0x6f4f38),hx(0x658a48),smoothstep(1.5,-.5,p.y)*ns(p*2.))*(.7+.5*ns(p*vec3(9,1.5,9))),1.,0.);
  if(i==34)return mk(hx(0xfbf1dc),.6,.2);if(i==35){vec3 q=p*3.2;vec3 g=floor(q),f=fract(q)-.5;return mk(length(f)<.34&&h3(g)>.35&&n.y>.05?hx(0xfff6e6):hx(0xe0483a),.15,.9);}
  if(i==36){M m=mk(hx(0x4f9a44)*(.85+.3*ns(p*6.)),.4,.5);m.tr=.5;return m;}
  return mk(vec3(.5),.5,0.);}
#if V==6
#define FOG .055
#define FOG0 14.
vec3 FOGC(vec3 d){return mix(hx(0xd9efb0),hx(0xa8dcd0),clamp(d.y*2.+.3,0.,1.))*(AMB>.5?1.1:.05);}
#elif V==5||V==1
#define FOG .012
#define FOG0 15.
vec3 FOGC(vec3 d){return SKY(0.);}
#endif
