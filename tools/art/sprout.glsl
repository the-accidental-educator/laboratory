// Sprout the plant, six designs. Pot stands on y=0. Transparent background with a soft shadow.
#define CUT
#define SHW 2.2
#define RO vec3(.5,2.5,11.)
#define TA vec3(0,1.62,0)
#define LENS 2.75
#define STEPS 170
#define FS .72
#define MAXD 22.
#define SHD 9.
#define BNC 5
#define EXPO .85
#define SUN normalize(vec3(-.62,.95,.62))
#define SUNR .11
#define SUNC vec3(2.3,2.02,1.62)
#define GND vec3(.62,.46,.32)
vec3 env(vec3 d){return mix(vec3(.5,.42,.36),vec3(.72,.82,.98),smoothstep(-.3,.8,d.y))*.6+vec3(1.9,2.1,1.9)*smoothstep(.86,.93,dot(d,normalize(vec3(.75,.5,.6))));}
vec3 back(vec3 d){return vec3(0);}
float stem(vec3 p,float h,float r){p.x+=.06*sin(p.y*2.2);return cap2(p,vec3(0,.8,0),vec3(0,h,0),r,r*.6)*.9;}
vec2 LB;vec2 lf(vec2 a,float d,float id){if(d<a.x){LB=LU;return vec2(d,id);}return a;}
vec2 map(vec3 p){vec2 r=vec2(1e9,0);LB=vec2(0);
#if V==1
  r=vec2(tub(p,.95,.42,.6,.04),1);r=U(r,vec2(tub(p-vec3(0,.84,0),.24,.66,.68,.05),1));r.x=max(r.x,-cyl(p-vec3(0,1.1,0),.12,.58,.02));
  r=U(r,vec2(cyl(p-vec3(0,1.,0),.04,.6,.02)-.03*ns(p*14.),2));r=U(r,vec2(cyl(p-vec3(0,.04,0),.05,.6,.03),1));r=U(r,vec2(stem(p,2.9,.06),3));
  for(int i=0;i<7;i++){float f=float(i);r=lf(r,leaf(p,vec3(0,1.55+f*.21,0),f*2.4+.35,.5+f*.09,1.2-f*.085,.36-f*.018,.28,0.),4.);}
#elif V==2
  r=vec2(ell(p-vec3(0,.62,0),vec3(.82,.66,.82)),1);r.x=max(r.x,-(cyl(p-vec3(0,1.25,0),.2,.56,.02)));r.x=max(r.x,-(p.y-.02));r=U(r,vec2(tor(p-vec3(0,1.07,0),.6,.055),1));
  r=U(r,vec2(cyl(p-vec3(0,1.02,0),.05,.57,.02)-.03*ns(p*14.),2));for(int i=0;i<2;i++)r=U(r,vec2(ell(p-vec3(i==0?-.36:.36,.07,.28),vec3(.2,.1,.26)),5));
  r=U(r,vec2(stem(p,2.1,.075),3));r=lf(r,leaf(p,vec3(-.02,2.05,0),PI+.25,.42,1.12,.56,.34,0.),4.);r=lf(r,leaf(p,vec3(-.02,2.05,0),.25,.42,1.12,.56,.34,0.),4.);
  r=lf(r,leaf(p,vec3(-.02,2.08,0),-1.1,1.25,.5,.17,.1,0.),4.);
#elif V==3
  r=vec2(tub(p,.92,.5,.56,.1),1);r=U(r,vec2(tor(p-vec3(0,.9,0),.54,.07),1));r=U(r,vec2(cyl(p-vec3(0,.9,0),.05,.5,.02)-.03*ns(p*14.),2));r=U(r,vec2(stem(p,2.35,.07),3));
  r=lf(r,leaf(p,vec3(0,1.3,0),.3,.45,1.05,.36,.35,0.),4.);r=lf(r,leaf(p,vec3(0,1.5,0),PI-.3,.45,1.05,.36,.35,0.),4.);
  {vec3 q=p-vec3(0,2.5,.12);q.yz=rot(.12)*q.yz;float a=atan(q.y,q.x),l=length(q.xy);for(int k=0;k<2;k++){float n=13.,s=2.*PI/n,b=a+float(k)*s*.5;b=mod(b+s*.5,s)-s*.5;vec3 w=vec3(l*cos(b),l*sin(b),q.z+.05*float(k)-.1*l*l+.06);r=U(r,vec2(ell(w-vec3(.74,0,0),vec3(.34,.145,.045))*.8,k==0?6:7));}
   r=U(r,vec2(ell(q,vec3(.56,.56,.2)),8));}
#elif V==4
  r=vec2(tub(p-vec3(0,.36,0),.8,.6,.6,.12),1);r.x=max(r.x,-cyl(p-vec3(0,1.2,0),.14,.51,.02));r=U(r,vec2(cyl(p-vec3(0,1.05,0),.04,.54,.02)-.03*ns(p*14.),2));
  {vec3 q=p;q.xz=rot(PI/4.)*q.xz;q.xz=abs(q.xz);q=q.x>q.z?q:q.zyx;r=U(r,vec2(cap2(q,vec3(.67,.03,0),vec3(.62,.62,0),.045,.06),9));}r=U(r,vec2(max(tor((p-vec3(0,.38,0))*vec3(1,1,1),.57,.06),0.)+0.,9));
  for(int i=0;i<6;i++){float f=float(i),a=f*2.2+.5,y=1.75+f*.27;vec3 e=vec3(cos(a)*.42,y,-sin(a)*.42+.0);r=U(r,vec2(cap(p,vec3(0,1.,0),e,.035),3));r=lf(r,leaf(p,e,a,.1+.07*f,1.22-f*.07,.6-f*.04,.36,.62),4.);}
#elif V==5
  r=vec2(tub(p,.42,.78,.98,.08),1);r.x=max(r.x,-cyl(p-vec3(0,.5,0),.16,.86,.02));r=U(r,vec2(cyl(p-vec3(0,.36,0),.05,.88,.02)-.04*ns(p*12.),2));
  {vec3 q=p-vec3(0,1.12,.05);q.x+=.16*q.y*q.y;r=U(r,vec2(ell(q,vec3(.6,.82,.52))*.85,5));}
  r=U(r,vec2(cap2(p,vec3(-.1,1.85,0),vec3(.02,2.35,0),.07,.05),3));r=lf(r,leaf(p,vec3(.02,2.32,0),.35,.5,1.05,.44,.34,0.),4.);r=lf(r,leaf(p,vec3(.02,2.32,0),PI-.2,.62,.95,.4,.34,0.),4.);
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;r=U(r,vec2(cap2(p,vec3(s*.5,1.1,.1),vec3(s*.9,.95+.25*float(i),.3),.06,.075),5));}
#else
  r=vec2(box(p-vec3(0,.52,0),vec3(.62-.06*(1.-p.y),.52,.62-.06*(1.-p.y)),.14)*.9,1);r.x=max(r.x,-box(p-vec3(0,1.1,0),vec3(.5,.14,.5),.06));r=U(r,vec2(box(p-vec3(0,.96,0),vec3(.54,.05,.54),.03)-.03*ns(p*14.),2));
  r=U(r,vec2(stem(p,2.5,.05),3));for(int i=0;i<16;i++){float f=float(i),k=f/15.,a=f*2.4;vec3 e=vec3(cos(a),0,-sin(a))*(.12+.22*sin(k*3.))+vec3(0,1.25+k*1.35,0);if(i%2==0)r=U(r,vec2(cap(p,vec3(0,1.+k*1.2,0),e,.025),3));r=lf(r,leaf(p,e,a,.35+k*.75,.8-k*.22,.31-k*.06,.5,0.),4.);}
#endif
  return r;}
M mat(float id,vec3 p,vec3 n){
  vec3 ink=hx(0x2a1712);vec2 q=vec2(9);vec3 body=vec3(1);float co=.5,ro=.5;
#if V==1
  body=hx(0xd9764a)*(.9+.16*ns(p*9.));q=(p.xy-vec2(0,.5))/.36;co=.35;ro=.6;
#elif V==2
  body=hx(0xfaf3e6);{float w=.86+.07*sin(atan(p.x,p.z)*5.)+.05*sin(atan(p.x,p.z)*11.+1.);if(p.y>w)body=hx(0xf2a9a0);}q=(p.xy-vec2(0,.52))/.46;co=1.;ro=.06;
#elif V==3
  body=hx(0x4d8fd1);co=1.;ro=.08;if(abs(p.y-.45)<.12&&abs(fract(atan(p.x,p.z)*2.2)-.5)<.28)body=hx(0xfff6e0);
#elif V==4
  body=hx(0xf1ece2);{float s=ns(p*34.);if(s>.78)body=hx(0x4b4a48);else if(s<.13)body=hx(0xd08a55);}q=(p.xy-vec2(0,.78))/.42;co=.7;ro=.2;
#elif V==5
  body=hx(0xb98350)*(.75+.4*ns(p*vec3(3,26,3)));co=.3;
#else
  body=hx(0x1f9a94);q=(p.xy-vec2(0,.52))/.4;co=1.;ro=.07;if(p.y<.14+.02*sin(p.x*9.))body=hx(0xcaa27a);
#endif
  if(id<1.5){if(p.z>0.&&length(q)<1.5){vec4 f=face(q,ink);body=mix(body,f.rgb,f.a);if(f.a>.9){co=1.;ro=.05;}}return mk(body,ro,co);}
  if(id<2.5)return mk(hx(0x4a2f20)*(.6+.8*ns(p*22.)),1.,0.);
  if(id<3.5){M m=mk(hx(0x6fae45),.5,.4);m.tr=.2;return m;}
  if(id<4.5){LU=LB;vec3 a=hx(0x3f9a3c),b=hx(0x7cc552),v=hx(0xbfe58d);
#if V==2
    a=hx(0x6cc04a);b=hx(0xa6dc66);v=hx(0xd8f5a0);
#elif V==4
    a=hx(0x1f7a45);b=hx(0x3fa257);v=hx(0x9bd68a);
#elif V==5
    a=hx(0x7cc93f);b=hx(0xb5e35c);v=hx(0xe4f9ab);
#elif V==6
    a=hx(0x2f8f3a);b=hx(0x6fbf45);v=hx(0xa9dd78);
#endif
    M m=mk(leafC(a,b,v),.28,.8);m.tr=.55;return m;}
  if(id<5.5){
#if V==5
    vec3 c=mix(hx(0xe9b872),hx(0xf7d79b),smoothstep(.5,1.7,p.y));q=(p.xy-vec2(-.02,1.2))/.4;if(p.z>.1&&length(q)<1.5){vec4 f=face(q,ink);c=mix(c,f.rgb,f.a);}return mk(c,.25,.7);
#else
    return mk(hx(0xf2a9a0),.1,1.);
#endif
  }
  if(id<6.5)return mk(hx(0xffb81f),.5,.4);if(id<7.5)return mk(hx(0xf59a12),.5,.4);
  if(id<8.5){vec3 c=hx(0x8a5326);vec2 w=p.xy-vec2(0,2.5);float l=length(w);if(l>.42)c*=.55+.5*step(.5,fract(atan(w.y,w.x)*6.5));vec4 f=face(w/.36,hx(0x1c0d06));c=mix(c,f.rgb,f.a*(f.r>.8&&f.g>.8?1.:.95));return mk(c,.5,.5);}
  return mk(hx(0xb9814a)*(.75+.4*ns(p*vec3(26,3,26))),.4,.4);}
