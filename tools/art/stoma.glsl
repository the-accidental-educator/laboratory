// Lower surface of a leaf with stomata. 1 unit = 10 micrometres. OP: 1 open, 0 closed.
#define CUT0
#define GND vec3(.5)
#define SUNR .12
#define RO vec3(0,20.,15.)
#define TA vec3(0,0,.2)
#define LENS 2.35
#define STEPS 260
#define FS .5
#define MAXD 70.
#define SHD 10.
#define BNC 7
#define SUN normalize(vec3(-.8,.75,.15))
#define SUNC vec3(2.5,2.3,1.9)
#define EXPO .8
#ifndef OP
#define OP 1.
#endif
vec2 A(vec2 r,float d,float i){return d<r.x?vec2(d,i):r;}
float fbm0(vec3 p){return ns(p*4.)*.5+ns(p*9.)*.3+ns(p*21.)*.2;}
vec3 env(vec3 d){return mix(vec3(.2,.26,.2),vec3(.62,.74,.8),smoothstep(-.3,.9,d.y))*.75;}
vec3 back(vec3 d){return vec3(.01,.03,.02);}
const vec3 S[6]=vec3[6](vec3(0,.6,.45),vec3(-7.6,-3.2,-.5),vec3(7.4,-3.8,1.2),vec3(-6.6,4.6,1.5),vec3(6.6,4.3,-.25),vec3(-.6,-8.2,.2));
vec3 loc(vec3 p,int i){p.xz-=S[i].xy;p.xz=rot(S[i].z)*p.xz;return p;}
float cellF(vec2 p,out vec2 id){p+=.34*sin(p.yx*2.1)+.16*sin(p.yx*4.7+1.);vec2 c=vec2(4.4,3.4),g=floor(p/c);float a=1e9,b=1e9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=g+vec2(i,j),o=(k+.5+.62*(vec2(h3(vec3(k,2.)),h3(vec3(k,8.)))-.5))*c;float d=length(p-o);if(d<a){b=a;a=d;id=k;}else b=min(b,d);}return b-a;}
float ring(vec3 q,float a,float b,out float ang){ang=atan(q.z/b,q.x/a);vec2 e=q.xz/vec2(a,b);float l=length(e);float k=l*(l-1.)/max(length(q.xz/vec2(a*a,b*b)),1e-3);return k;}
vec2 map(vec3 p){vec2 id;vec2 r=vec2(1e9,0);if(p.y>2.)return vec2(p.y-1.2,0);float f=cellF(p.xz,id);float H=.62*(1.-exp(-f*1.5))-.05+.05*ns(p*3.);float m=1e9;
  for(int i=0;i<6;i++){vec3 q=loc(p,i);if(length(q.xz)>4.)continue;float a0,b=.26+.50*OP;float k=ring(q,1.42,b,a0);float e=ell(vec3(q.x,0,q.z),vec3(2.05,1.,b+.62));H=mix(H,-.25,smoothstep(.5,-.05,e));if(k<0.&&k<-.12)H=min(H,-.25-6.*OP*smoothstep(.1,.3,-k));
    float th=.40+.08*abs(cos(a0))-.05*OP;float d=length(vec2(k,(q.y-.12)*1.0))-th;d=max(d,-(length(vec2(q.z,q.y-.5))-.0)*0.-9.);if(abs(q.x)>1.){float g=abs(q.z);d+=.16*exp(-g*g*90.)*smoothstep(1.,1.25,abs(q.x));}if(OP<.5){float u=q.x/1.5;d=length(vec3(max(abs(q.x)-1.35,0.),q.y-.12,abs(q.z)-.43+.1*u*u))-.45+.06*u*u;r=A(r,d*.85,2.);continue;}r=A(r,d*.8,2.+float(i)*.01);
    r=A(r,length(vec2(k+th*.62,q.y-.34))-.075,3.);}
  r=A(r,(p.y-H)*.6,1.);return r;}
M mat(float id,vec3 p,vec3 n){vec2 c;float f=cellF(p.xz,c);float t=fbm0(p);
  if(id<1.5){vec3 a=mix(hx(0x5c7546),hx(0x869a66),h3(vec3(c,4.))*.5+t*.5);a=mix(hx(0xb4c58a),a,smoothstep(.03,.28,f));a=mix(a,hx(0x4a6638),.4*smoothstep(.52,.7,ns(p*1.1+9.)));if(p.y<-.5)a=hx(0x1c3014)*exp(p.y*.5);M m=mk(a,.38,.5);return m;}
  if(id>2.9)return mk(hx(0xc3cf96),.4,.4);
  vec3 q=p*4.6,i=floor(q);float d=1e9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int e=-1;e<2;e++){vec3 k=i+vec3(a,b,e);vec3 o=k+.5+.6*(vec3(h3(k),h3(k+3.),h3(k+8.))-.5);d=min(d,length(q-o));}
  vec3 a=mix(hx(0x4a7030),hx(0x869f5a),smoothstep(.22,.62,d));return mk(a*(.85+.3*t),.35,.6);}
