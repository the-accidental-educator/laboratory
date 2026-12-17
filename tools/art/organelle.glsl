// K=0 chloroplast, K=1 mitochondrion. Both have a double membrane. Green coin stacks = grana, pale lumps = starch, folds = cristae.
#define CUT
#define NOSH
#define TA vec3(0,0,0)
#define STEPS 190
#define FS .7
#define MAXD 24.
#define SHD 7.
#define SUN normalize(vec3(-.5,1.,.75))
#define SUNR .12
#if V==3
#define RO vec3(0,9.,8.)
#elif V==6
#define RO vec3(2.2,1.6,11.)
#else
#define RO vec3(0,3.2,11.)
#endif
#define LENS 3.5
#if V==5
#define SUNC vec3(.35,.4,.55)
#define BNC 14
#else
#define SUNC vec3(2.2,2.02,1.75)
#define BNC 12
#endif
#define GND vec3(.5)
#define EXPO .85
vec3 env(vec3 d){
#if V==5
  return vec3(.05,.09,.14)+vec3(.8,1.1,1.2)*smoothstep(.9,.96,dot(d,normalize(vec3(.6,.6,.5))));
#else
  return mix(vec3(.5),vec3(.8,.86,.95),smoothstep(-.4,.8,d.y))*.72+vec3(2.)*smoothstep(.88,.94,dot(d,normalize(vec3(.7,.6,.5))));
#endif
}
vec3 back(vec3 d){return vec3(0);}
float body(vec3 p,float g){
#if K==0
  return ell(p,vec3(2.05,.98,1.15)-g);
#else
  p.x=abs(p.x)-min(abs(p.x),1.15);return length(p*vec3(1,1.,.95))-.88+g;
#endif
}
float cutp(vec3 p){ // positive = removed
#if V==3
  return p.y-.12;
#elif V==6
  return p.z-.02;
#elif V==4
  return .62-length((p.xy-vec2(.62,.0))/vec2(1.25,1.05))+min(p.z,0.)*9.;
#else
  return p.z*.8+p.y*.62-.1;
#endif
}
vec2 inside(vec3 p){vec2 r=vec2(1e9,0);
#if K==0
  const vec3 G[9]=vec3[9](vec3(-1.3,0,.0),vec3(-.78,.02,.42),vec3(-.72,0,-.35),vec3(-.12,0,.1),vec3(.42,.02,.5),vec3(.42,0,-.42),vec3(.98,0,.08),vec3(1.48,0,.1),vec3(-.15,0,-.62));
  for(int i=0;i<9;i++){vec3 q=p-G[i];float n=i==7||i==0?2.:3.,s=.135;q.y+=.04;float y=q.y-s*clamp(round(q.y/s),-n,n);r=U(r,vec2(cyl(vec3(q.x,y,q.z),.047,.235+.012*sin(float(i)*9.+round(q.y/s)*5.),.035),3));}
  {float e=body(p,.26);for(int k=0;k<2;k++){float y=p.y+.15-float(k)*.27+.04*sin(p.x*3.+p.z*2.);r=U(r,vec2(max(abs(y)-.014,e)*.8,4));}}
  r=U(r,vec2(ell(p-vec3(.72,-.22,.72),vec3(.2,.12,.13)),5));r=U(r,vec2(ell(p-vec3(-1.18,-.2,.45),vec3(.17,.1,.12)),5));
#else
  float s=.36,k=clamp(round(p.x/s),-4.,4.),x=p.x-k*s+.05*sin(p.y*4.+k*2.)+.03*sin(p.z*5.+k),o=mod(k,2.)<.5?1.:-1.,e=body(p,.12);
  float f=max(abs(x)-.062,-(o*p.y+.36+.1*sin(k*5.)));f=max(f,e);f=length(max(vec2(abs(x)-.03,-(o*p.y+.36+.1*sin(k*5.))),0.))-.045;f=max(f,e);r=U(r,vec2(f*.8,3));
  r=U(r,vec2(sph(p-vec3(-.2,-.6,.3),.06),5));r=U(r,vec2(sph(p-vec3(.9,.45,.2),.06),5));
#endif
  return r;}
vec2 map(vec3 p){float c=cutp(p);vec2 r;
#if V==2||V==5
  r=vec2(SH?1e9:abs(body(p,.0))-.02,7);vec2 q=inside(p);q.x=max(q.x,body(p,.1));return U(r,q);
#else
  r=vec2(max(abs(body(p,.03))-.034,c),1);r=U(r,vec2(max(abs(body(p,.125))-.03,c-.02),2));
  vec2 q=inside(p);q.x=max(q.x,body(p,.12));
#if V==6
  q.x=max(q.x,c+.0);r=U(r,q);r=U(r,vec2(max(body(p,.12),p.z+.09),6));r=U(r,vec2(cyl(p-vec3(0,-1.12,-.35),.3,.05,.01),8));r=U(r,vec2(cyl(p-vec3(0,-1.42,-.35),.06,.55,.03),8));
#elif V==4
  r=U(r,q);r=U(r,vec2(max(body(p,.15),p.z+.1),6));
#else
  r=U(r,q);r=U(r,vec2(max(body(p,.13),p.y+.4),6));
#endif
  return r;
#endif
}
M mat(float id,vec3 p,vec3 n){vec3 A,B,C,D,E,Fi;
#if K==0
  A=hx(0x4fae4d);B=hx(0x9bd672);C=hx(0x1f8a43);D=hx(0x66bb55);E=hx(0xfff4d6);Fi=hx(0xc4e88f);
#if V==4
  A=hx(0x7ccf58);B=hx(0xc9ee92);C=hx(0x2fa558);
#elif V==6
  A=hx(0x2c7a45);B=hx(0x7fbf62);C=hx(0x17643a);Fi=hx(0xe3efc0);
#endif
#else
  A=hx(0xe8703a);B=hx(0xffb07a);C=hx(0xf28a4c);D=hx(0xffb07a);E=hx(0x7a3fa0);Fi=hx(0xffd9ae);
#if V==4
  A=hx(0xff8f6b);B=hx(0xffc9a5);C=hx(0xff7a5c);
#elif V==6
  A=hx(0xa8452a);B=hx(0xe99a63);C=hx(0xd0653a);Fi=hx(0xffe7c8);
#endif
#endif
  float sh=.9;
#if V==4
  if(id<1.5&&p.z>0.){vec4 f=face((p.xy-vec2(-1.05,.02))/.42,hx(0x2a1712));vec3 c=mix(A,f.rgb,f.a);return mk(c,.2,.8);}
#endif
  if(id<1.5)return mk(A*(.94+.1*ns(p*7.)),.28,sh);if(id<2.5)return mk(B,.28,sh);
#if V==5
  if(id<3.5){M m=mk(C,.3,.6);m.e=(K==0?vec3(.08,1.5,.35):vec3(1.9,.5,.08))*(.45+.55*pow(1.-abs(n.z),1.));return m;}if(id<4.5){M m=mk(D,.4,.5);m.e=vec3(.03,.35,.12);return m;}
#endif
  if(id<3.5)return mk(C,.22,sh);if(id<4.5)return mk(D,.4,.5);if(id<5.5)return mk(E,.4,.6);if(id<6.5)return mk(Fi,.5,.3);
  if(id<7.5){M m=mk(K==0?hx(0xbfeeb0):hx(0xffd2b0),.02,1.5);m.gl=.9;return m;}
  return mk(hx(0xd9a441),.1,14.);}
