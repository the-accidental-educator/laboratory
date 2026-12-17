// A slice of leaf, cut open, to scale: 1 unit = 10 micrometres. Repeats every 24 units sideways so it can be tiled.
// Styles: 1 clay, 2 see-through cells, 3 stained slide, 4 fluorescence, 5 paper, 6 white studio.
#define CUT
#define NOSH
#define RO vec3(0,4.,110.)
#define TA vec3(0,-7.4,0)
#define LENS 5.1
#define STEPS 130
#define FS .7
#define MAXD 150.
#define SHD 14.
#define BNC 6
#define EXPO .85
#define SUN normalize(vec3(-.5,.75,1.))
#define SUNR .12
#define SUNC (V==4?vec3(.05,.08,.2):vec3(1.9,1.75,1.5))
#define GND vec3(.5)
vec3 env(vec3 d){return V==4?vec3(.015,.03,.09):mix(vec3(.55),vec3(.85,.9,1.),smoothstep(-.4,.8,d.y))*.72+vec3(1.2)*smoothstep(.9,.95,dot(d,normalize(vec3(.5,.6,.7))));}
vec3 back(vec3 d){return vec3(0);}
vec2 A(vec2 r,float d,float id){return d<r.x?vec2(d,id):r;}
float chl(vec3 p,float a){p.xy=rot(a)*p.xy;return ell(p,vec3(.3,.15,.22));}
// an open cell: shell with the front taken off
vec2 cell(vec2 r,float d,float z,float w,float f){if(d>.6)return A(r,d,w);r=A(r,max(abs(d+.07)-.07,z),w);return A(r,max(d+.1,z+1.),f);}
vec2 map(vec3 p){vec2 r=vec2(1e9,0);float z=p.z;p.x=mod(p.x+12.,24.)-12.;
  if(p.y>-.2){float x=mod(p.x,4.)-2.;r=cell(r,box(vec3(x,p.y-1.78,z),vec3(1.96,1.05,1.5),.35),z,4.,10.);r=A(r,box(vec3(0,p.y-3.,z+.7),vec3(30,.16,.8),.08),7.);}
  if(p.y<1.4&&p.y>-8.){float c=floor(p.x/2.4),x=mod(p.x,2.4)-1.2,h=h1(c+20.);float d=box(vec3(x,p.y+3.3,z),vec3(1.14,3.8,1.4),.7);r=cell(r,d,z,1.,2.);
    float y=p.y+3.3-.62*clamp(round((p.y+3.3)/.62),-4.,4.);float s=sign(x);r=A(r,chl(vec3(abs(x)-.82,y+.06*sin(c*3.+round(p.y/.62)*2.),z+.32),1.57),3.);r=A(r,chl(vec3(x,p.y-.15,z+.32),0.),3.);r=A(r,chl(vec3(x,p.y+6.75,z+.32),0.),3.);
    r=A(r,chl(vec3(abs(x)-.45,y,z+.85),1.2),3.);r=A(r,sph(vec3(x-.12,p.y+3.+1.6*(h-.5),z+.6),.36),5.);}
  if(p.y<-6.&&p.y>-17.){vec2 s=vec2(3.,2.8),g=floor(vec2(p.x/s.x,(p.y+7.6)/s.y));for(int j=0;j<2;j++)for(int i=-1;i<2;i++){vec2 c=g+vec2(i,j);if(c.y>-1.||c.y<-3.)continue;float cx=mod(c.x+64.,8.),h=h1(cx*3.+c.y*17.),k=h1(cx*5.+c.y*7.+2.);vec3 q=vec3(p.x-(c.x+.5+.25*(mod(c.y+4.,2.)-.5)*2.)*s.x-(h-.5)*.7,p.y+7.6-(c.y+.5)*s.y-(k-.5)*.5,z);
      float R0=1.22+.22*h;vec3 R3=vec3(R0,R0*.88,1.2);float d=ell(q,R3);if(d<r.x+.2){r=cell(r,d,z,8.,9.);float a=atan(q.y,q.x),n=1.0472;a=mod(a+h*3.+n*.5,n)-n*.5;float l=length(q.xy);r=A(r,chl(vec3(l*cos(a)-R0*.68,l*sin(a),z+.35),1.57),3.);}}}
  if(p.y<-14.5){float x=mod(p.x+12.,24.)-12.;float c=floor(p.x/4.),u=mod(p.x,4.)-2.;if(mod(c+30.,3.)<.5){r=A(r,ell(vec3(abs(u)-1.05,p.y+16.75,z+.6),vec3(.72,.85,.8)),6.);}else r=cell(r,box(vec3(u,p.y+16.75,z),vec3(1.96,.78,1.5),.3),z,4.,10.);}
  return r;}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);vec3 w=hx(0x86c25a),f=hx(0xd5efb0),ch=hx(0x1f8a3c),e=hx(0xd9ecb8),nu=hx(0x9a7fd0),g=hx(0x5fb04a),cu=hx(0xf0dc8c);float co=.6,ro=.3;
#if V==2
  w=hx(0xa9dcc0);f=hx(0xeffaf2);e=hx(0xcfeee0);ch=hx(0x17a04a);co=1.;ro=.06;
#elif V==3
  w=hx(0x2f9c9c);f=hx(0xd6f0ee);ch=hx(0x1f6f86);e=hx(0xd9488a);nu=hx(0xb3205f);g=hx(0xb02a6e);cu=hx(0xf28ab8);
#elif V==4
  w=hx(0x16324f);f=hx(0x0a1626);ch=hx(0xff2a1a);e=hx(0x1a3f66);nu=hx(0x3f7fe0);g=hx(0x35506a);cu=hx(0x2b6a8c);
#elif V==5
  w=hx(0x9cc46a);f=hx(0xf3f2d2);ch=hx(0x3d8b45);e=hx(0xe8dfae);nu=hx(0xc79ad0);co=0.;
#elif V==6
  w=hx(0xffffff);f=hx(0xf0f4ee);ch=hx(0x35b257);e=hx(0xf7f7f3);nu=hx(0xffc83d);g=hx(0x8ad08a);cu=hx(0xffffff);co=1.;ro=.08;
#endif
  vec3 c=i==1||i==8?w:i==2||i==9?f:i==3?ch*(.85+.3*h3(floor(p*1.6))):i==4?e:i==5?nu:i==6?g:i==7?cu:mix(e,vec3(1),V==4?0.:.5);if(V==4&&i==10)c=f;
  M m=mk(c,ro,i==2||i==9||i==10?.2:co);
#if V==4
  if(i==3)m.e=vec3(2.6,.12,.06);if(i==5)m.e=vec3(.05,.25,1.1);if(i==1||i==8||i==4||i==6||i==7)m.e=vec3(.01,.06,.14);
#endif
  return m;}
