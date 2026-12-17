// Standing inside the organelle. K=0: green stacks of thylakoids. K=1: folds (cristae) with round ATP-making knobs.
// The middle is left open so molecules are easy to see. Styles: 1 clay, 2 sweets, 3 glow, 4 paper, 5 deep water, 6 white studio.
#define RO vec3(0,2.7,10.)
#define TA vec3(0,2.35,0)
#define LENS 1.9
#define STEPS 200
#define FS .75
#define MAXD 60.
#define SHD 14.
#define BNC 5
#define SUN normalize(vec3(-.55,1.,.45))
#define SUNR .12
#define DOF .06
#define FOC 11.
#if V==3
#define SUNC vec3(.12,.18,.3)
#define L0 vec3(.02,.05,.08)
#define FOG .06
#elif V==5
#define SUNC vec3(1.5,1.9,1.5)
#define L0 vec3(.35,.5,.45)
#define FOG .085
#elif V==6
#define SUNC vec3(1.9,1.8,1.65)
#define L0 vec3(.85)
#define FOG .045
#else
#define SUNC vec3(2.2,2.02,1.65)
#define L0 vec3(.62,.66,.62)
#define FOG .045
#endif
#define FOG0 (K==0?9.:11.)
#define EXPO (K==0?.82:.9)
vec3 bg(float y){vec3 a,b;
#if K==0
  a=hx(V==1?0xd9f2a8:V==2?0xd8f7dc:V==3?0x0b3b34:V==4?0xe6f0c4:V==5?0x7fd6b0:0xf7faf4);b=hx(V==1?0x7fc77a:V==2?0xa6e3d4:V==3?0x03141c:V==4?0xb9d79a:V==5?0x136a6a:0xe2efe2);
#else
  a=hx(V==1?0xffe2b0:V==2?0xffe3dc:V==3?0x4a1408:V==4?0xfbe5c3:V==5?0xffc765:0xfdf8f3);b=hx(V==1?0xf2a069:V==2?0xffb9b0:V==3?0x14050a:V==4?0xefb98a:V==5?0x9a4a10:0xf6e3d6);
#endif
  return mix(a,b,clamp(y,0.,1.));}
vec3 back(vec3 d){return bg(abs(d.y)*1.9+.05)*(V==3?1.:1.12);}
vec3 FOGC(vec3 d){return back(d);}
vec3 env(vec3 d){return mix(bg(.6),vec3(1),.45)*L0*1.15+vec3(1.2)*(V==3?.15:1.)*smoothstep(.85,.95,dot(d,normalize(vec3(.6,.6,.5))));}
float H; // random number for the nearest piece
vec2 map(vec3 p){vec2 r=vec2(1e9,0);
#if K==0
  r=vec2(p.y+.25+.1*sin(p.x*.8)*cos(p.z*.7),1);
  vec2 s=vec2(2.35,2.5),g=round(p.xz/s);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=g+vec2(i,j);if(c.y>2.)continue;float h=h1(c.x*17.+c.y*41.);vec2 o=c*s+vec2(h-.5,h1(h*9.)-.5)*.9;
    float open=smoothstep(2.,6.5,abs(o.x)),far=smoothstep(-3.,-12.,o.y),n=floor(mix(2.,15.,clamp(open*.85+far*.45+.15*h,0.,1.)));if(o.y>3.5&&abs(o.x)<3.6)continue;
    float R0=.82+.22*h,st=.4;vec3 q=p-vec3(o.x,.38*h1(h*77.),o.y);float k=clamp(round((q.y-.1)/st),0.,n);q.x+=.05*sin(k*2.+h*9.);float d=cyl(q-vec3(0,.1+k*st,0),V==4?.12:.155,R0,V==4?.02:V==2?.15:.12);if(d<r.x){r=vec2(d,2);H=h1(h*31.+(V==2?k:0.));}
    float b=cap(p,vec3(o.x,.1+st*min(3.,n),o.y),vec3(o.x+s.x,.1+st*min(3.,n),o.y+.3),.07);if(far>0.&&b<r.x)r=vec2(b,3);}
#else
  r=vec2(min(p.y+.5+.15*sin(p.x*.7+p.z*.5),IN||SH?1e9:7.2-p.y+.15*sin(p.x*.9)),1);
  float s=1.75,g=round(p.x/s);for(int i=-1;i<2;i++){float c=g+float(i),h=h1(c*7.3),up=mod(c,2.)<.5?0.:1.;if(up>.5&&(IN||SH))continue;float x=p.x-c*s-.28*sin(p.y*.9+h*6.+up*2.)-.35*sin(p.z*.55+h*9.);
    float open=smoothstep(1.2,7.,abs(c*s)),zf=-1.5-(1.-open)*5.5+h*1.5+open*4.5;float ht=mix(2.,4.9,clamp(open+.3*h,0.,1.))+.35*sin(p.z*.9+h*8.);float y=up>.5?6.9-p.y:p.y+.2;
    vec2 q=vec2(max(abs(x)-.12,0.),max(y-ht,0.));float d=max(length(vec2(length(q),max(p.z-zf,0.)))-.27,-y-1.)*.72;if(d<r.x){r=vec2(d,2);H=h;}
    float k=.62;vec3 w=vec3(abs(x)-.52,p.y-k*round(p.y/k),p.z-k*round(p.z/k));float a=max(sph(w,.115),max(y-ht+.1,p.z-zf+.1));a=min(a,max(cap(w,vec3(-.2,0,0),vec3(0),.035),max(y-ht+.1,p.z-zf+.1)));if(a*.7<r.x)r=vec2(a*.7,4);}
#endif
  return r;}
M mat(float id,vec3 p,vec3 n){map(p);float h=H;vec3 a,b,f;float co=.7,ro=.3;
#if K==0
  a=hx(0x1f8f45);b=hx(0x4fbb52);f=hx(0xa9d977);
#if V==2
  a=hx(0x57c98a);b=hx(0xb6e86a);f=hx(0xcdf3cf);co=1.;ro=.06;
#elif V==3
  a=hx(0x0d5c3c);b=hx(0x14784a);f=hx(0x07352c);
#elif V==4
  a=hx(0x4f9a4a);b=hx(0x86bd58);f=hx(0xcfe39c);co=0.;
#elif V==5
  a=hx(0x1d8a62);b=hx(0x3fb27a);f=hx(0x5fb98c);
#elif V==6
  a=hx(0x3fae5a);b=hx(0x66c872);f=hx(0xf6f8f3);co=1.;ro=.08;
#endif
#else
  a=hx(0xe8743c);b=hx(0xf79a58);f=hx(0xf6b679);
#if V==2
  a=hx(0xff8d84);b=hx(0xffc08a);f=hx(0xffd9d0);co=1.;ro=.06;
#elif V==3
  a=hx(0x7a2410);b=hx(0x8f3312);f=hx(0x35100a);
#elif V==4
  a=hx(0xe07b45);b=hx(0xf2a66a);f=hx(0xf8d3a2);co=0.;
#elif V==5
  a=hx(0xd98a1f);b=hx(0xf0ab38);f=hx(0xe0992e);
#elif V==6
  a=hx(0xef7f57);b=hx(0xf99a72);f=hx(0xfbf6f1);co=1.;ro=.08;
#endif
#endif
  vec3 c=mix(a,b,h);M m;if(id<1.5)m=mk(f*(.92+.14*ns(p*3.)),.5,co*.5);else if(id<2.5)m=mk(c*(V==4?.92+.14*ns(p*18.):1.),ro,co);else if(id<3.5)m=mk(b,ro,co);else m=mk(hx(V==6?0xffc83d:V==2?0xfff0b0:0xffd27a),.15,.9);
#if V==3
  if(id>1.5&&id<3.5){float e=pow(1.-abs(dot(n,normalize(RO-p))),2.);m.e=(K==0?vec3(.1,1.5,.6):vec3(2.,.5,.12))*(e*.9+.05);}if(id>3.5)m.e=vec3(2.6,1.5,.3);
#endif
  m.tr=V==4?.35:0.;return m;}
