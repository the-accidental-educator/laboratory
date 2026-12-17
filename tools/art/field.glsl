// One sunflower in a field, with the soil cut away to show the roots. 1 unit = 25 cm.
#define SUNR .1
#define GND vec3(.5)
#define RO vec3(0,3.2,21.)
#define TA vec3(0,2.42,0)
#define LENS 1.88
#define STEPS 420
#define FS .55
#define MAXD 90.
#define SHD 12.
#define BNC 5
#define SUN normalize(vec3(-.6,.85,.75))
#define SUNC vec3(2.6,2.35,1.95)
#define EXPO .82
vec2 A(vec2 r,float d,float i){return d<r.x?vec2(d,i):r;}
float fbm(vec3 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*8.7)*.08;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(hx(0xc9def0),hx(0x4f8fd0),pow(clamp(y*3.2,0.,1.),.6));float k=smoothstep(.5,.78,fbm(vec3(d.x*7.,d.y*22.,2.)));return mix(c,vec3(.95),k*.65*smoothstep(0.,.08,y));}
vec3 env(vec3 d){return sky(d)*.95*(d.y<0.?.35:1.);}
vec3 back(vec3 d){float x=d.x/-d.z;float h=.006+.026*fbm(vec3(x*26.,1.,0))+.012*fbm(vec3(x*110.,5.,0));float e=d.y+.0;if(e<h)return mix(hx(0x3c5c33),hx(0x7f9a66),fbm(vec3(x*190.,d.y*190.,3.)))*.75+hx(0xc9def0)*.16;return sky(d);}
float LF=0.;
vec2 lfs(vec3 p){vec2 r=vec2(1e9,0);vec2 b=vec2(0);
  for(int i=0;i<11;i++){float f=float(i),y=.75+f*.46,a=f*2.4+.35+.2*sin(f*3.),L=(2.05-f*.095)*(i<2?.72:1.),pt=.55-.02*f;vec3 s=vec3(.06*sin(y),y,0),u=vec3(cos(a),.62,-sin(a)*.8);vec3 e=s+u*pt;
    if(length(p-e-vec3(cos(a),0,-sin(a))*L*.5)>L*.95+.4){r.x=min(r.x,length(p-e-vec3(cos(a),0,-sin(a))*L*.5)-L*.95-.1);continue;}
    r=A(r,cap2(p,s,e,.045,.032),2.);float w=.02*sin(p.x*13.+f)*sin(p.y*11.);float d=leaf(p+vec3(0,w,0),e,a,-.30-.02*f,L,L*.40,.11,0.);if(d<r.x){r=vec2(d,3.);b=LU;LF=f;}}
  LU=b;return r;}
vec2 head(vec3 p){vec3 o=vec3(.02,6.35,.12),q=p-o;q.yz=rot(-.22)*q.yz;vec2 r=vec2(1e9,0);float l=length(q.xy);if(length(q)>2.2)return vec2(length(q)-2.,0);
  r=A(r,ell(q-vec3(0,0,-.02),vec3(.62,.62,.17))-.02*ns(q*26.),5.);r=A(r,ell(q-vec3(0,0,-.2),vec3(.56,.56,.2)),2.);
  for(int k=0;k<2;k++){float n=k==0?21.:21.,w=2.*PI/n,a=atan(q.y,q.x)+float(k)*w*.5,id=floor(a/w+.5);a-=id*w;vec2 v=l*vec2(cos(a),sin(a));float L=1.22+.12*h1(id+float(k)*40.),t=clamp((v.x-.45)/(L-.45),0.,1.),W=.125*pow(sin(PI*pow(t*.96+.03,.65)),.7);
    float z=q.z+.04+.06*float(k)-.16*sin(t*2.2+h1(id)*1.2)+.35*v.y*v.y/.1*.3;vec2 c=vec2(max(abs(v.y)-W,0.),max(abs(z)-.008,0.));float d=length(vec3(c,max(max(.4-v.x,v.x-L),0.)))-.008;r=A(r,d*.65,6.+.0*id);}
  return r;}
float soilH(vec3 p){return .10*fbm(p*2.2)+.05*fbm(p*7.)-.1+.07*sin(p.z*3.2+.3*sin(p.x));}
vec2 roots(vec3 p){vec2 r=vec2(1e9,0);if(p.y>.4||abs(p.x)>3.2||p.z<-1.||p.z>1.2)return vec2(max(max(p.y-.2,abs(p.x)-3.),max(-p.z-.8,p.z-1.)),0.);
  vec3 w=p+.09*vec3(sin(p.y*5.+p.z*3.),sin(p.x*4.),.15*sin(p.y*4.+p.x*3.));r=A(r,cap2(w,vec3(0,.1,0),vec3(.05,-2.55,.04),.13,.015),4.);
  for(int i=0;i<16;i++){float f=float(i),y=-.12-f*.145,s=mod(f,2.)<.5?1.:-1.,L=(1.9-f*.085)*(.75+.4*h1(f+5.));vec3 a=vec3(0,y,.04),e=vec3(s*L,y-.3-.3*h1(f),.07+.05*sin(f*2.));vec3 q=w;q.y+=.16*sin(p.x*2.2+f);q.y-=.16*sin(f);r=A(r,cap2(q,a,e,.04,.009),4.);
    for(int k=0;k<3;k++){float t=.3+.24*float(k),g=h1(f*3.+float(k));vec3 b=mix(a,e,t);r=A(r,cap2(q,b,b+vec3(s*(.3+.2*g),-.36-.2*g,.02),.014,.004),4.);}}
  return r;}
vec2 map(vec3 p){vec2 r=vec2(1e9,0);
  float g=p.y-soilH(p);float f=p.z+.10-.05*fbm(p*3.)-.02*fbm(p*14.);float s=max(g,f)*.8;r=A(r,s,1.);
  if(p.z<-1.6&&p.z>-34.&&p.y<1.4){vec2 c=vec2(p.z>-11.2?.16:.32),i=floor(p.xz/c);float h=h3(vec3(i,1.)),k=h3(vec3(i,7.));vec2 o=(i+.5+.3*(vec2(h,k)-.5))*c;vec3 q=p-vec3(o.x,-.06,o.y);float H=(.28+.42*h*k)*smoothstep(-1.5,-3.2,o.y);q.x-=q.y*q.y*(k-.5)*1.4;q.z-=q.y*q.y*(h-.5);r=A(r,(length(q.xz)-.028*(1.-clamp(q.y/max(H,.01),0.,1.))*(c.x/.16)+max(q.y-H,0.))*.6,7.+h*.9);r.x=min(r.x,max(.12,p.y-.8));}
  r=U(r,roots(p));
  if(length(p.xz)<3.6&&p.y>-.2){r=A(r,cap2(p-vec3(.06*sin(p.y),0,0),vec3(0,-.2,0),vec3(0,6.1,0),.115,.075),2.);vec2 l=lfs(p);if(l.x<r.x)r=l;r=U(r,head(p));}else r.x=min(r.x,max(length(p.xz)-3.4,.05));
  return r;}
M mat(float id,vec3 p,vec3 n){
  if(id<1.5){float t=fbm(p*3.),u=fbm(p*17.);float dp=smoothstep(.0,-2.2,p.y);vec3 c=mix(mix(hx(0x3a281c),hx(0x6e5038),t),mix(hx(0x6a4c33),hx(0x96714c),t),dp)*(.65+.7*u);{vec3 w=p*5.,j=floor(w);vec3 o=j+.5+.4*(vec3(h3(j),h3(j+3.),h3(j+6.))-.5);float k=h3(j+9.);if(k>.86&&length((w-o)*vec3(1,1.5,1.))<.12+.3*h3(j+4.))c=mix(hx(0x7d7264),hx(0xa39a8a),u);}if(n.y>.5&&p.z<-2.2)c=mix(c,hx(0x46602c),smoothstep(-2.,-4.,p.z));return mk(c,.9,.05);}
  if(id<2.5)return mk(mix(hx(0x4f6f2c),hx(0x87a04c),ns(p*9.)),.55,.25);
  if(id<3.5){lfs(p);vec3 c=leafC(hx(0x2c5220),hx(0x4c7a2e),hx(0x9db36a));c*=.8+.4*ns(p*7.);if(n.y<-.2)c=mix(c,hx(0x8ca56a),.5);M m=mk(c,.45,.35);m.tr=.55;return m;}
  if(id<4.5)return mk(mix(hx(0xc9b48e),hx(0xe8dcc0),ns(p*8.)),.7,.1);
  if(id<5.5){vec3 q=p-vec3(.02,6.35,.12);float l=length(q.xy),a=atan(q.y,q.x);float sp=sin(a*21.+log(l+.02)*16.)*sin(a*34.-log(l+.02)*24.);vec3 c=mix(hx(0x2b170c),hx(0x7a4a1c),.5+.5*sp);c=mix(c,hx(0x8f8a34),smoothstep(.2,.0,l));c=mix(c,hx(0xc98a1c),smoothstep(.42,.6,l)*.7);return mk(c,.8,.05);}
  if(id<6.9){float l=length(p.xy-vec2(.02,6.35));M m=mk(mix(hx(0xd98a08),hx(0xf2b81a),smoothstep(.5,1.1,l))*(.85+.3*ns(p*vec3(22))),.6,.15);m.tr=.5;return m;}
  vec3 c=mix(hx(0x4b6a26),hx(0x8a9c48),(id-7.)*1.1);return mk(c*(.6+.8*clamp(p.y*2.+.1,0.,1.)),.6,.15);}
