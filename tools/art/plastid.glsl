// Textbook chloroplast. V=1 whole organelle, 1 unit = 1 micrometre. V=2 one granum cut open, 1 unit = 100 nanometres.
// Inside parts are to scale; only the envelope is drawn thicker. BG=1 gives a white page for printing.
#ifndef BG
#define BG 0
#endif
#define CUT
#define NOSH
#define BNC 8
#define SUNR .1
#define SUN normalize(vec3(-.55,1.,.35))
#define SUNC vec3(2.5,2.35,2.05)
#define GND vec3(.5)
#define EXPO .95
#if V==1
#define RO vec3(1.6,8.2,10.2)
#define TA vec3(0,-.12,.05)
#define LENS 3.2
#define STEPS 420
#define FS .62
#define MAXD 22.
#define SHD 3.
#define HE .00022
#define NE .0007
#else
#define RO vec3(3.4,4.6,11.4)
#define TA vec3(.3,-.1,0)
#define LENS 2.12
#define STEPS 800
#define FS .5
#define MAXD 24.
#define SHD 6.
#define HE .0004
#endif
vec3 env(vec3 d){return mix(vec3(.16,.22,.2),vec3(.62,.74,.8),smoothstep(-.5,.9,d.y))*.8;}
vec3 back(vec3 d){return vec3(0);}
vec2 A(vec2 r,float d,float i){return d<r.x?vec2(d,i):r;}
float disc(float q,float y,float r,float h){vec2 a=vec2(q-r+h,abs(y));return length(max(a,0.))+min(a.x,0.)*0.-h;} // round-edged flat sac
#if V==1
float body(vec3 p,float g){p.z+=.10*p.x*p.x*.25-.12;return ell(p,vec3(3.02,1.2,1.95)-g);}
float cutp(vec3 p){float w=length((p.xz-vec2(.1,.2))/vec2(2.3,1.36))-1.;return min(-w*1.2,p.y-.02);} // >0: window in the top
const float RP=.018;
vec2 inner(vec3 p){vec2 r=vec2(.22,0);const vec3 c=vec3(.64,.47,.6);vec3 g=floor(p/c-.5);
  vec3 O[8];float G[8];
  for(int i=0;i<8;i++){vec3 id=g+vec3(i&1,i>>1&1,i>>2);float h=h3(id+3.),k=h3(id+17.),m=h3(id+31.);vec3 o=(id+.5+vec3(h-.5,(k-.5)*.35,m-.5)*.26)*c;O[i]=o;G[i]=0.;
    if(body(o,0.)>-.27||o.y>.42||h3(id+57.)<.05)continue;
    if(ell(o-vec3(1.25,.1,.62),vec3(.72,.3,.46))<.05||ell(o-vec3(-1.55,.12,-.5),vec3(.62,.28,.42))<.05)continue;
    G[i]=1.;vec3 q=p-o;q.xy=rot((h-.5)*.16)*q.xy;q.yz=rot((m-.5)*.16)*q.yz;float n=5.+floor(k*6.),R0=.18+.07*m,l=length(q.xz);
    float y=round(clamp(q.y/RP,-n,n)),jy=sin(y*12.9+h*40.)*.008;r=A(r,disc(l+jy,q.y-y*RP,R0,.0068),1.);
    if(k>.45)r=A(r,sph(q-vec3(.29*cos(h*50.),.05*(m-.5),.29*sin(h*50.)),.034+.02*m),4.);}
  // stroma lamellae: thin sheets bridging each granum to the next one
  for(int i=0;i<8;i++)for(int e=0;e<2;e++){int st=e==0?1:4;if((i&st)!=0)continue;int j=i+st;if(G[i]*G[j]<.5)continue;vec3 a=O[i],d=O[j]-a;float L2=length(d.xz);vec2 u=d.xz/L2;vec3 q=p-a;float x=dot(q.xz,u),w=dot(q.xz,vec2(-u.y,u.x)),t=clamp(x/L2,0.,1.);
    float hh=h3(a*9.),y=q.y-d.y*smoothstep(.2,.8,t)+.018*sin(x*13.+hh*20.)+.02*sin(w*11.+hh*9.),s=RP*4.;y-=s*clamp(round(y/s),-1.,1.);
    float W=.12+.05*hh+.035*sin(x*16.+hh*30.);vec3 v=vec3(max(abs(x-L2*.5)-L2*.5+.15,0.),max(abs(w)-W,0.),y);r=A(r,(length(v)-.0062)*.62,2.);}
  {vec3 w=vec3(.13),j=floor(p/w),o=(j+.5+.5*vec3(h3(j)-.5,h3(j+5.)-.5,h3(j+9.)-.5))*w;if(h3(j+77.)<.5&&o.y<.3)r=A(r,min(sph(p-o,.0125),.04),5.);else r.x=min(r.x,.05);}
  r=A(r,ell(p-vec3(1.25,.1,.62),vec3(.62,.3,.36))+.006*ns(p*9.),3.);r=A(r,ell(p-vec3(-1.55,.12,-.5),vec3(.5,.27,.31))+.006*ns(p*9.),3.);
  for(int i=0;i<3;i++){vec3 o=i==0?vec3(-.35,.5,.82):i==1?vec3(.75,.5,-.72):vec3(-1.5,.42,.55),q=p-o;float b=length(q)-.2;if(b>.1){r.x=min(r.x,b+.05);continue;}
    for(int j=0;j<4;j++){vec3 u=q;u.xy=rot(float(j)*.9+float(i))*u.xy;u.yz=rot(float(j)*1.3)*u.yz;float a=atan(u.z,u.x);r=A(r,length(vec2(length(u.xz)-.1-.03*sin(a*5.+float(j)),u.y-.035*sin(a*7.+float(j)*2.)))*.7-.0055,6.);}}
  return r;}
vec2 map(vec3 p){float b=body(p,0.);if(b>.3)return vec2(b,0);float c=cutp(p);vec2 r=vec2(1e9,0);
  if(!SH||p.y<0.){r=A(r,max(abs(b+.012)-.012,c)*.8,7.);r=A(r,max(abs(b+.062)-.012,c)*.8,8.);}
  if(b<.1){vec2 q=inner(p);q.x=max(q.x,b+.09);r=q.x<r.x?q:r;}return r;}
#else
float side(vec3 p){return max(-p.z*.9-p.x*.0+.15,-99.);} // keep where >0
vec2 map(vec3 p){vec2 r=vec2(1e9,0);const float s=.18;float n=6.;float l=length(p.xz),a=atan(p.z,p.x);
  float cut=p.z-.35; // front removed, so the hollow insides show
  for(int j=-1;j<7;j++){float y=j<2?clamp(round(p.y/s)+float(j),-n,n):float(j-4)*3.,R0=2.25+.1*sin(y*5.),ext=mod(y+9.,3.)<.5?1.:0.;if(j<2&&ext>.5)continue;
    float e=ext*(1.9*smoothstep(-.1,.7,sin(a*2.+y*1.1+.6)));float yy=p.y-y*s-.10*(1.+.6*sin(y))*pow(max(l-R0,0.),1.4)*sign(y+.01)*ext;
    float q=l-(R0+e)+.02*ns(p*6.);vec2 w=vec2(q+.07,abs(yy));float d=length(max(w,0.))-.07;d=max(d,0.)+min(d,0.);
    float f=abs(d+.022)-.022;f=max(f,cut);r=A(r,f*(.8-.35*ext),ext>.5&&l>R0+.05?2.:1.);
    // protein complexes on the membranes: PSII mostly in the stack, ATP synthase on the open sheets
    if(ext>.5&&l>R0-.2&&q<.3){vec2 g=floor(p.xz/.26),o=(g+.5+.4*(vec2(h3(vec3(g,y)),h3(vec3(g,y+9.)))-.5))*.26;float lo=length(o),Ro=R0+1.9*smoothstep(-.1,.7,sin(atan(o.y,o.x)*2.+y*1.1+.6));if(h3(vec3(g,y+3.))>.4&&lo>R0+.15&&lo<Ro-.1&&o.y<.27){float c=o.y>.25?1.:0.;if(c<.5){r=A(r,length(vec3(p.x-o.x,yy-.14,p.z-o.y))-.052,4.);r=A(r,max(length(p.xz-o)-.016,abs(yy-.1)-.05),4.);}}}
  }
  return r;}
#endif
M mat(float id,vec3 p,vec3 n){float t=ns(p*(V==1?26.:9.))*.6+ns(p*(V==1?70.:30.))*.4;
#if V==1
  if(id<1.5)return mk(mix(hx(0x234a1e),hx(0x567d38),t)*(.8+.35*fract(p.y*9.+.3)),.45,.35);
  if(id<2.5)return mk(mix(hx(0x4b6b35),hx(0x86a05c),t),.5,.25);
  if(id<3.5)return mk(mix(hx(0xa39a80),hx(0xd2cab2),t),.45,.4);
  if(id<4.5)return mk(hx(0xd9a032),.3,.6);
  if(id<5.5)return mk(hx(0xb4645a),.6,.2);
  if(id<6.5){M m=mk(hx(0x7fb4e6),.5,.3);m.e=hx(0x3f74b0)*.25;return m;}
  M m=mk(id<7.5?mix(hx(0x35592a),hx(0x66864a),t):mix(hx(0x4a7040),hx(0x8fac6e),t),.35,.7);if(p.y>-.1&&cutp(p)<-.02)m.gl=.42;return m;
#else
  float l=length(p.xz);bool c=n.z>.9&&p.z>.3;
  if(id>3.5)return mk(hx(0xc98a3a),.4,.4);
  if(c)return mk(hx(0xa3b983),.5,.2);
  vec3 a=id<1.5?mix(hx(0x2a5522),hx(0x56803a),t):mix(hx(0x4f7238),hx(0x84a25c),t);return mk(a,.45,.35);
#endif
}
