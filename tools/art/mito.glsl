// Mitochondrion cut open. 1 unit = 0.5 micrometres. The inner membrane is one folded sheet; the folds are the cristae.
#define CUT
#define NOSH
#define GND vec3(.5)
#define SUNR .1
#define RO vec3(1.2,8.2,8.4)
#define TA vec3(0,-.12,.05)
#define LENS 4.12
#define STEPS 420
#define FS .6
#define MAXD 22.
#define SHD 3.
#define HE .0003
#define NE .0008
#define BNC 8
#define SUN normalize(vec3(-.6,1.,.25))
#define SUNC vec3(2.5,2.3,2.)
#define EXPO .95
vec2 A(vec2 r,float d,float i){return d<r.x?vec2(d,i):r;}
vec3 env(vec3 d){return mix(vec3(.22,.18,.17),vec3(.66,.72,.78),smoothstep(-.4,.9,d.y))*.8;}
vec3 back(vec3 d){return vec3(0);}
float body(vec3 p){p.z+=.07*sin(p.x*1.3);p.x-=clamp(p.x,-1.15,1.15);return length(p)-.9;}
float cr,ct; 
// matrix: the inside of the inner membrane. Negative inside.
float matr(vec3 p){float b=body(p)+.10;float s=.335,e=1e9;ct=1.;float g=floor(p.x/s);for(int i=0;i<2;i++){float k=g+float(i);if(abs(k)>5.5)continue;float o=mod(k+20.,2.)<.5?1.:-1.,h=h1(k+9.);float x=p.x-(k+.0)*s-.055*sin(p.z*4.+k*2.)-.03*sin(p.y*5.+k)-.05*(h-.5);float z=o*p.z;float tip=.34+.22*h+.12*sin(p.y*3.+k);float d=length(vec2(x,max(-(z+tip),0.)))-.052-.012*sin(p.z*9.+k*3.);if(d<e){e=d;ct=z+tip;}}
  cr=e;float k=.07,m=max(b,-e),h=max(k-abs(b+e),0.)/k;return m+h*h*k*.25;}
vec2 map(vec3 p){float b=body(p);if(b>.3)return vec2(b,0);float c=dot(p,normalize(vec3(0,.9,.12)))-.06;vec2 r=vec2(1e9,0);r=A(r,max(abs(b+.014)-.014,c),1.);if(b>.08)return r;float m=matr(p),cm=cr,cz=ct;r=A(r,max(abs(m)-.012,c)*.85,2.);
  if(m<.02){vec3 w=vec3(.105),j=floor(p/w),o=(j+.5+.5*vec3(h3(j)-.5,h3(j+5.)-.5,h3(j+9.)-.5))*w;float hh=h3(j+77.);if(hh<.42&&o.y<.03){float mo=matr(o);if(mo<-.04)r=A(r,sph(p-o,.02),hh<.36?3.:4.);}r.x=min(r.x,max(.05,-0.)); }
  // ATP synthase heads on the cristae, pointing into the matrix
  {vec3 w=vec3(1.,.088,.088);vec2 g=floor(p.yz/w.yz),o=(g+.5)*w.yz;if(m<.01&&m>-.11&&cm<.16&&cz>.05){float q=h3(vec3(g,floor(p.x/.335)));if(q>.5){float mo=matr(vec3(p.x,o.x,o.y));vec3 d=vec3(mo+.05,p.y-o.x,p.z-o.y);if(body(vec3(p.x,o))<-.2)r=A(r,max((length(d)-.02)*.8,c-.05),5.);}}}
  for(int i=0;i<2;i++){vec3 o=i==0?vec3(-1.42,.02,-.25):vec3(1.2,.02,.42),q=p-o;float l=length(q)-.2;if(l>.1){r.x=min(r.x,l+.05);continue;}for(int j=0;j<3;j++){vec3 u=q;u.xy=rot(float(j)*.7-.5)*u.xy;u.yz=rot(float(j)*1.1)*u.yz;float a=atan(u.z,u.x);r=A(r,length(vec2(length(u.xz)-.09-.03*sin(a*4.+float(j)),u.y-.03*sin(a*6.+float(j)*2.)))*.7-.0085,6.);}}
  return r;}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);float t=ns(p*12.)*.5+ns(p*33.)*.3+ns(p*80.)*.2;bool cut=dot(n,normalize(vec3(0,.9,.12)))>.97&&dot(p,normalize(vec3(0,.9,.12)))>.045;
  if(i==1){M m=mk(cut?hx(0xc98f72):mix(hx(0x6e3a2c),hx(0x985942),t),.35,.6);if(!cut&&p.z>.2)m.gl=0.;return m;}
  if(i==2)return mk(cut?hx(0xe3b184):mix(hx(0x8a4a2e),hx(0xb87648),t),.42,.4);
  if(i==3)return mk(hx(0x8a5568),.6,.2);if(i==4)return mk(hx(0x3f4a5c),.5,.3);if(i==5)return mk(hx(0xb08436),.35,.5);M m=mk(hx(0x7fb4e6),.5,.3);m.e=hx(0x3f74b0)*.25;return m;}
