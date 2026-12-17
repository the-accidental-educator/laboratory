// Block cut from a leaf. 1 unit = 10 micrometres; the leaf is about 190 micrometres thick.
#define CUT
#define NOSH
#define GND vec3(.5)
#define SUNR .1
#define RO vec3(9.,17.,62.)
#define TA vec3(0,-.5,-2.)
#define LENS 2.72
#define STEPS 600
#define FS .5
#define MAXD 100.
#define SHD 10.
#define BNC 7
#define SUN normalize(vec3(-.5,.85,1.))
#define SUNC vec3(2.3,2.15,1.85)
#define EXPO .88
vec2 A(vec2 r,float d,float i){return d<r.x?vec2(d,i):r;}
vec3 env(vec3 d){return mix(vec3(.2,.25,.2),vec3(.65,.74,.78),smoothstep(-.4,.9,d.y))*.8;}
vec3 back(vec3 d){return vec3(0);}
const float ZB=-9.,XW=17.;
// cell cut open at z=0
vec2 cel(vec2 r,float d,float z,float w,float f){if(d>.9)return A(r,d,w);r=A(r,max(abs(d+.045)-.045,z),w);return A(r,max(abs(d+.17)-.05,z+.03),f);}
vec2 map(vec3 p){vec2 r=vec2(1e9,0);float bb=box(p-vec3(0,0,ZB*.5),vec3(XW+.6,10.3,-ZB*.5+.8),.1);if(bb>1.)return vec2(bb,0);float z=p.z;r.x=1.2;
  vec3 VV=p-vec3(9.2,-3.35,0);float vr=length(VV.xy*vec2(1,.92));
  // upper epidermis and cuticle
  if(p.y>6.){for(int e=0;e<4;e++){float row=floor(p.z/3.2)+float(e&1)-0.,xs=3.9;float ox=row<-.5?h1(row+4.)*xs:0.;float i=floor((p.x+ox)/xs-.5)+float(e>>1);vec3 o=vec3((i+.5)*xs-ox,8.25,row*3.2);if(abs(o.x)>XW-1.||o.z<ZB||row>0.||row<0.&&abs(o.x)>13.6)continue;r=cel(r,box(p-o,vec3(1.92,.98+.06*sin(i*3.),1.57),.42),z,4.,10.);}
    r=A(r,box(p-vec3(0,9.28+.05*sin(p.x*1.6)*sin(p.z*2.),ZB*.5),vec3(15.6,.10,-ZB*.5),.08),7.);}
  // palisade
  if(p.y>-1.5){vec2 c=vec2(2.35,2.35);vec2 g=floor(p.xz/c-.5);for(int e=0;e<4;e++){vec2 k=g+vec2(e&1,e>>1);vec2 j=vec2(h3(vec3(k,1.)),h3(vec3(k,5.)))-.5;vec3 o=vec3((k.x+.5+.18*j.x)*c.x,3.65+.35*j.y,(k.y+.5)*c.y);if(k.y>=0.)o.z=c.y*.0;if(k.y>0.||o.z<ZB||abs(o.x)>15.2)continue;vec3 q=p-o;float R0=1.06;vec2 w=vec2(length(q.xz),abs(q.y));float H=3.45+.3*j.x;float d=length(vec2(w.x,max(w.y-H+R0,0.)))-R0;if(d<r.x+.5){r=cel(r,d,z,1.,2.);
      float a=atan(q.z,q.x),n=PI/3.,yy=1.02,ry=clamp(round(q.y/yy),-3.,3.),of=ry*.5+j.x*3.;a=mod(a+of,n)-n*.5;vec3 u=vec3(w.x*cos(a)-.74,q.y-ry*yy,w.x*sin(a));float s=ell(u,vec3(.16,.40,.28));r=A(r,max(s,z+.02),3.);if(k.y>-.5&&abs(j.y)<.42)r=A(r,max(sph(q-vec3(.2*j.x,1.4*j.y,-.25),.46),z-.0),5.);}}}
  // spongy
  if(p.y<1.4&&p.y>-8.2){vec3 c=vec3(2.95,2.3,2.8);vec3 g=floor(p/c-vec3(.5,.5,0));for(int e=0;e<8;e++){vec3 k=g+vec3(e&1,e>>1&1,e>>2);vec3 j=vec3(h3(k+2.),h3(k+6.),h3(k+11.))-.5;vec3 o=(k+.5+.36*j)*c+vec3(mod(k.y,2.)*1.5,-.2,-.5*c.z);if(k.z>=0.){if(k.z>0.)continue;o.z=-.1;}if(o.y>-.65||o.y<-6.4||o.z<ZB||abs(o.x)>14.6)continue;if(length((o.xy-vec2(9.2,-3.35)))<3.75)continue;if(length(o.xy-vec2(-5.,-7.))<2.1&&o.z>-3.)continue;
      vec3 q=p-o;float a=atan(q.y,q.x);float l=length(q);vec3 R3=vec3(1.36+.2*j.x,1.1+.2*j.y,1.3);float d=ell(q,R3)*.9-.07*sin(a*3.+j.x*12.)*smoothstep(.3,1.1,length(q.xy));if(d<r.x+.5){r=cel(r,d,z,8.,9.);float n=PI/3.;a=mod(a+j.z*9.,n)-n*.5;float lx=length(q.xy);r=A(r,max(ell(vec3(lx*cos(a)-.78,lx*sin(a),q.z+.35),vec3(.16,.36,.26)),z+.02),3.);}}}
  // vein
  if(vr<4.){float a=atan(VV.y,VV.x),n=2.*PI/13.,ia=floor(a/n),aa=a-(ia+.5)*n;vec2 w=vr*vec2(cos(aa),sin(aa));float zk=mod(z,4.)-4.;r=cel(r,box(vec3(w.x-2.42,w.y,0.),vec3(.52,.57,9.),.36),z,11.,12.);
    vec2 c=vec2(.80,.76);vec2 h=VV.xy;h.x+=mod(floor(h.y/c.y),2.)*.40;vec2 g=floor(h/c),o=(g+.5)*c;vec2 q=h-o;vec2 ro=o-vec2(mod(g.y,2.)*.40,0);if(length(ro)<1.62){bool X=ro.y>-.35;float R0=X?.32+.05*h1(g.x*3.+g.y):.22+.07*h1(g.x+g.y*5.);float d=length(q)-R0;r=A(r,max(abs(d)-(X?.06:.035),z),X?13.:14.);}else r.x=min(r.x,.35);
    r=A(r,max(vr-1.95,z+.5),15.);}
  // lower epidermis, stoma at x=-5
  if(p.y<-6.){for(int e=0;e<4;e++){float row=floor(p.z/3.2)+float(e&1);float xs=3.9,ox=row<-.5?h1(row+14.)*xs:0.;float i=floor((p.x+ox)/xs-.5)+float(e>>1);vec3 o=vec3((i+.5)*xs-ox,-8.35,row*3.2);if(row>0.||o.z<ZB||abs(o.x)>14.||row<0.&&abs(o.x)>13.6)continue;float w=1.92;if(row>-.5&&abs(o.x+5.85)<.1)continue;r=cel(r,box(p-o,vec3(w,.88,1.57),.4),z,4.,10.);}
    vec3 q=p-vec3(-5.85,-8.35,0.);float s=sign(q.x);q.x=abs(q.x)-.98;float d=ell(q,vec3(.82,.8,1.9));r=cel(r,d,z,6.,6.);r=A(r,max(min(ell(q-vec3(.12,.22,-.12),vec3(.2,.16,.26)),ell(q-vec3(.05,-.28,-.12),vec3(.2,.16,.26))),z),3.);
    if(abs(p.x+5.85)>1.8||p.z<-2.6)r=A(r,box(p-vec3(0,-9.3,ZB*.5),vec3(15.6,.07,-ZB*.5),.05),7.);}
  return vec2(r.x,r.y);}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);float t=ns(p*2.2)*.5+ns(p*6.)*.3+ns(p*15.)*.2;bool cut=n.z>.93&&p.z>-.02;vec3 c;float co=.35,ro=.45;
  if(i==1)c=mix(hx(0x55802f),hx(0x8dab52),t);else if(i==2)c=mix(hx(0x7c9155),hx(0xa4b580),t);else if(i==8)c=mix(hx(0x64893e),hx(0x9ab264),t);else if(i==9)c=mix(hx(0x86a25a),hx(0xb2c48a),t);
  else if(i==3)c=mix(hx(0x1c4a18),hx(0x3f7a2a),t);else if(i==4)c=mix(hx(0x83945f),hx(0xaebb88),t);else if(i==10)c=mix(hx(0x8f9c72),hx(0xb9c39c),t);else if(i==5)c=mix(hx(0x6d5a86),hx(0x9a86b0),t);else if(i==6)c=mix(hx(0x5c8438),hx(0x93b060),t);
  else if(i==7){c=mix(hx(0xbfc59a),hx(0xe2e2c0),t);co=.8;ro=.25;}else if(i==11||i==12)c=mix(hx(0x8ba066),hx(0xbccb98),t);else if(i==13)c=mix(hx(0x8c4436),hx(0xbd7358),t);else if(i==14)c=mix(hx(0x3f6c86),hx(0x78a2b4),t);else c=hx(0x50603c);
  if(cut&&(i==1||i==8||i==4||i==6||i==11))c=mix(c,hx(0xb9c78a),.6);return mk(c,ro,co);}
