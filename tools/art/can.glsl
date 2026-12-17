// Watering cans, six designs. Spout points left.
#define CUT
#define NOSH
#define RO vec3(1.2,2.6,11.)
#define TA vec3(-.25,.86,0)
#define LENS 3.6
#define STEPS 170
#define FS .75
#define MAXD 22.
#define SHD 8.
#define BNC 6
#define EXPO .85
#define SUN normalize(vec3(-.62,.95,.62))
#define SUNR .11
#define SUNC vec3(2.3,2.02,1.62)
#define GND vec3(.62,.46,.32)
vec3 env(vec3 d){return mix(vec3(.4,.33,.28),vec3(.72,.82,.98),smoothstep(-.3,.8,d.y))*.65+vec3(2.2,2.1,1.9)*smoothstep(.84,.92,dot(d,normalize(vec3(.75,.5,.6))))+vec3(1.4)*smoothstep(.9,.95,dot(d,normalize(vec3(-.8,.3,.5))));}
vec3 back(vec3 d){return vec3(0);}
float rose(vec3 p,vec3 o,float a,float r){p-=o;p.xy=rot(a)*p.xy;return max(length(p.yz)-mix(.07,r,clamp(-p.x/.22+.3,0.,1.)),abs(p.x+.08)-.16)*.8;}
float hdl(vec3 p,vec3 o,vec2 k,float r){p-=o;return tor(vec3(p.x/k.x,p.z/min(k.x,k.y),p.y/k.y),1.,0.)*min(k.x,k.y)-r;}
vec2 map(vec3 p){vec2 r;
#if V==1
  r=vec2(cyl(p-vec3(0,.65,0),.62,.62,.03),1);r=U(r,vec2(tor(p-vec3(0,.1,0),.62,.035),1));r=U(r,vec2(tor(p-vec3(0,1.2,0),.62,.035),1));r=U(r,vec2(cap2(p,vec3(-.55,.35,0),vec3(-1.45,1.35,0),.13,.07),1));r=U(r,vec2(rose(p,vec3(-1.45,1.35,0),.75,.24),1));r=U(r,vec2(max(hdl(p,vec3(.55,.75,0),vec2(.5,.5),.05),-p.x+.5),1));r=U(r,vec2(max(hdl(p,vec3(0,1.2,0),vec2(.5,.5),.045),-p.y+1.2),1));
#elif V==2
  r=vec2(ell(p-vec3(0,.62,0),vec3(.72,.6,.72)),1);r=U(r,vec2(cyl(p-vec3(0,1.18,0),.12,.2,.03),1));{vec3 a=vec3(-.5,.4,0),b=vec3(-1.2,.75,0),c2=vec3(-1.35,1.55,0),e=vec3(-1.7,1.6,0);r=U(r,vec2(smin(smin(cap2(p,a,b,.1,.06),cap2(p,b,c2,.06,.045),.1),cap2(p,c2,e,.045,.035),.08),1));}r=U(r,vec2(max(hdl(p,vec3(.35,1.05,0),vec2(.55,.6),.04),-(p.x+p.y-1.35)),1));
#elif V==3
  r=vec2(tub(p,1.1,.78,.5,.08),1);r=U(r,vec2(cap2(p,vec3(-.6,.3,0),vec3(-1.4,1.3,0),.14,.08),1));r=U(r,vec2(rose(p,vec3(-1.4,1.3,0),.75,.26),2));r=U(r,vec2(max(hdl(p,vec3(.35,.95,0),vec2(.62,.6),.06),-(p.x*.9+p.y-1.2)),1));r=U(r,vec2(tor(p-vec3(0,1.09,0),.5,.045),2));
#elif V==4
  r=vec2(smin(ell(p-vec3(.1,.72,0),vec3(.78,.62,.6)),sph(p-vec3(-.55,.95,0),.42),.2),1);for(int i=0;i<4;i++)r.x=smin(r.x,cap(p,vec3(i<2?-.3:.5,.1,i%2==0?-.3:.3),vec3(i<2?-.28:.48,.5,i%2==0?-.28:.28),.16),.08);
  {vec3 a=vec3(-.85,.85,0),b=vec3(-1.2,.75,0),c2=vec3(-1.55,1.2,0);r.x=smin(r.x,smin(cap2(p,a,b,.17,.12),cap2(p,b,c2,.12,.09),.12),.1);}{vec3 q=p-vec3(-.42,1.02,.42);q.xz=rot(.5)*q.xz;r=U(r,vec2(ell(q,vec3(.36,.42,.07))*.8,2));q=p-vec3(-.42,1.02,-.42);q.xz=rot(-.5)*q.xz;r=U(r,vec2(ell(q,vec3(.36,.42,.07))*.8,2));}
  r=U(r,vec2(sph(p-vec3(-.86,1.1,.26),.055),3));r=U(r,vec2(max(hdl(p,vec3(.25,1.2,0),vec2(.4,.42),.05),-p.y+1.2),4));
#elif V==5
  r=vec2(box(p-vec3(.05,.6,0),vec3(.68,.58,.48),.3),1);r=U(r,vec2(cap2(p,vec3(-.5,.4,0),vec3(-1.25,1.2,0),.16,.1),1));{vec3 q=p-vec3(-1.36,1.3,0);q.xy=rot(.78)*q.xy;r=U(r,vec2(max(length(q.yz)-.14,abs(q.x)-.09),4));float a=mod(atan(q.y,q.z)+.3927,.7854)-.3927,l=length(q.yz);r=U(r,vec2(ell(vec3(l*cos(a)-.25,l*sin(a),q.x),vec3(.17,.1,.05))*.8,2));}r=U(r,vec2(max(hdl(p,vec3(.35,.95,0),vec2(.6,.55),.085),-(p.x*.9+p.y-1.15)),2));
#else
  r=vec2(abs(tub(p-vec3(0,.04,0),1.15,.62,.5,.1)+.03)-.018,5);r.x=max(r.x,p.y-1.12);r=U(r,vec2(cap2(p,vec3(-.6,.45,0),vec3(-1.4,1.3,0),.085,.05),5));r=U(r,vec2(max(hdl(p,vec3(.45,.7,0),vec2(.45,.42),.05),-p.x+.5),5));if(SH)r.x=1e9;r=U(r,vec2(tub(p-vec3(0,.11,0),.68,.53,.48,.06),6));r=U(r,vec2(tor(p-vec3(0,1.12,0),.5,.03),4));
#endif
  return r;}
M mat(float id,vec3 p,vec3 n){
#if V==1
  return mk(hx(0xbfc8cc)*(.85+.25*ns(p*5.)),.16,13.);
#elif V==2
  return mk(hx(0xe08a58),.09,15.);
#elif V==3
  if(id>1.5)return mk(hx(0xfaf3e6),.05,1.);{float a=atan(p.x,p.z)*2.6,y=p.y*3.4;vec2 q=vec2(fract(a+.5*floor(y))-.5,fract(y)-.5);return mk(p.x>-.5&&p.y<.95&&length(q*vec2(.8,1.))<.2?hx(0xfff6e6):hx(0xd8352f),.05,1.1);}
#elif V==4
  if(id<1.5)return mk(hx(0x8fb6d9),.25,.8);if(id<2.5)return mk(hx(0xf2b0b8),.25,.8);if(id<3.5)return mk(hx(0x1c1a20),.02,1.2);return mk(hx(0x6b93b8),.25,.8);
#elif V==5
  if(id<1.5)return mk(hx(0xffc21f),.2,.9);if(id<2.5)return mk(hx(0xfffaf0),.2,.9);return mk(hx(0xf27d2a),.2,.9);
#else
  if(id<4.5)return mk(hx(0xe9f6f5),.03,2.);if(id<5.5){M m=mk(hx(0xc9ece8),.01,1.6);m.gl=1.;return m;}return mk(hx(0x3fa9e0),.02,1.8);
#endif
}
