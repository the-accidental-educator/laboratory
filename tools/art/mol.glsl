// Molecule styles: carbon dioxide, water, oxygen. Letters are added on top later.
#define CUT
#define NOSH
#define RO vec3(0,0,40.)
#define TA vec3(0)
#define LENS 13.
#define STEPS 110
#define FS .8
#define MAXD 60.
#define SHD 8.
#define BNC 7
#define SUN normalize(vec3(-.5,.8,.8))
#define SUNR .12
#define SUNC vec3(2.1,2.,1.85)
#define GND vec3(.5)
vec3 env(vec3 d){return mix(vec3(.42),vec3(.8,.86,.95),smoothstep(-.4,.8,d.y))*.7+vec3(2.4)*smoothstep(.88,.93,dot(d,normalize(vec3(-.55,.7,.6))));}
vec3 back(vec3 d){return vec3(0);}
#define NA 8
const vec4 A[NA]=vec4[NA](vec4(-2.95,0,0,.5),vec4(-2.15,0,0,.46),vec4(-1.35,0,0,.5),vec4(.35,.12,0,.5),vec4(-.19,-.34,0,.34),vec4(.89,-.34,0,.34),vec4(2.05,0,0,.5),vec4(2.7,0,0,.5));
int own(vec3 p){int k=0;float m=1e9;for(int i=0;i<NA;i++){float d=length(p.xy-A[i].xy)-A[i].w;if(d<m){m=d;k=i;}}return k;}
vec2 map(vec3 p){float d=1e9;
#if V==3
  for(int i=0;i<NA;i++)d=min(d,sph(p-A[i].xyz*vec3(1),A[i].w*.74));vec2 r=vec2(d,1);float b=1e9;
  for(int s=-1;s<2;s+=2){float z=.085*float(s);b=min(b,cap(p,vec3(-2.95,z,0),vec3(-1.35,z,0),.05));b=min(b,cap(p,vec3(2.05,z,0),vec3(2.7,z,0),.05));}
  b=min(b,cap(p,A[3].xyz,A[4].xyz,.07));b=min(b,cap(p,A[3].xyz,A[5].xyz,.07));return U(r,vec2(b,2));
#elif V==2
  for(int i=0;i<NA;i++)d=smin(d,sph(p-A[i].xyz,A[i].w),.16);return vec2(d,1);
#elif V==6
  for(int i=0;i<NA;i++)d=min(d,sph(p-A[i].xyz,A[i].w));return vec2((d-.055*ns(p*26.)-.03*ns(p*60.))*.7,1);
#else
  for(int i=0;i<NA;i++)d=min(d,sph(p-A[i].xyz,A[i].w));return vec2(d,1);
#endif
}
M mat(float id,vec3 p,vec3 n){int k=own(p);bool H=k==4||k==5,Cc=k==1;vec3 c=H?hx(0xf7f5f0):Cc?hx(0x3b4248):hx(0xd8302a);
#if V==2
  c=H?hx(0xfdf1e0):Cc?hx(0x55616b):hx(0xf0614f);return mk(c,.7,.25);
#elif V==3
  if(id>1.5)return mk(hx(0xb9c0c4),.2,9.);return mk(c,.08,1.);
#elif V==4
  c=H?hx(0xbfe6ff):Cc?hx(0x7c8cff):hx(0xff4d5e);M m=mk(c*.5,.1,1.);m.e=c*(.25+1.5*pow(1.-max(n.z,0.),2.));return m;
#elif V==5
  c=H?hx(0xfdf6ea):Cc?hx(0x5d6f86):hx(0xf2564a);vec4 f=face((p.xy-A[k].xy-vec2(0,-.02))/(A[k].w*.62),Cc?hx(0x10151c):hx(0x2a1712));return mk(mix(c,f.rgb,f.a),.15,.9);
#elif V==6
  c=H?hx(0xfaf2e4):Cc?hx(0x4a545d):hx(0xe04a3c);return mk(c*(.8+.3*ns(p*40.)),1.,0.);
#else
  return mk(c,.04,1.2);
#endif
}
