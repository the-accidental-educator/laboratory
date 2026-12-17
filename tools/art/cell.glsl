// Leaf mesophyll cell, cut open. 1 unit = 10 micrometres. Wall drawn thicker than life.
#define CUT
#define NOSH
#define GND vec3(.5)
#define SUNR .1
#define RO vec3(2.2,12.4,12.6)
#define TA vec3(0,-.25,.1)
#define LENS 3.35
#define STEPS 380
#define FS .72
#define MAXD 30.
#define SHD 6.
#define BNC 9
#define SUN normalize(vec3(-.6,1.,.3))
#define SUNC vec3(2.4,2.25,1.95)
#define EXPO .92
vec2 A(vec2 r,float d,float i){return d<r.x?vec2(d,i):r;}
vec3 env(vec3 d){return mix(vec3(.18,.23,.2),vec3(.64,.74,.8),smoothstep(-.4,.9,d.y))*.8;}
vec3 back(vec3 d){return vec3(0);}
float body(vec3 p){p.x+=.06*sin(p.z*1.3);p.z+=.07*sin(p.x*1.1);return box(p,vec3(3.15,1.65,2.05),.75);}
vec2 nuc(vec3 p){vec2 r=vec2(1e9,0);vec3 q=p-vec3(-1.95,-.08,.3);float l=length(q);if(l>1.6)return vec2(l-1.3,0);float c=dot(q,normalize(vec3(.25,.85,.5)))-.12;
  float pores=.012*smoothstep(.35,.1,length(fract(q*7.)-.5));r=A(r,max(abs(l-.62+pores)-.022,c),5.);r=A(r,max(l-.56,c+.04),6.);r=A(r,max(sph(q-vec3(.12,.0,.1),.2),c-.2),7.);
  // endoplasmic reticulum: curved sheets round the nucleus
  float a=atan(q.z,q.x);float w=l+.05*sin(a*5.+q.y*4.);float k=clamp(round((w-.88)/.12),0.,2.);float d=abs(w-.88-k*.12)-.018;d=max(d,abs(q.y+.15)-.38);d=max(d,.35-smoothstep(-.35,.1,sin(a*1.+.9))*.7);r=A(r,max(d,c-.35)*.7,8.);return r;}
vec2 map(vec3 p){float b=body(p);if(b>.5)return vec2(b,0);float c=p.y-.42+.0*p.z;vec2 r=vec2(1e9,0);r=A(r,max(abs(b+.07)-.07,c),1.);r=A(r,max(abs(b+.185)-.022,c-.02),2.);if(b>.1)return r;
  float in_=b+.21;vec2 q=nuc(p);
  // vacuole
  vec3 v=p-vec3(.75,-.12,-.1);float vd=box(v+.05*vec3(sin(p.z*2.),sin(p.x*2.),sin(p.x*1.7)),vec3(1.65,1.05,1.12),.8);if(!SH)q=A(q,max(abs(vd)-.016,p.y-.27),3.);q=A(q,max(vd+.06,p.y-.17+.012*sin(p.x*5.+p.z*3.)),4.);
  // chloroplasts, pressed against the wall
  for(int i=0;i<46;i++){float f=float(i),a=f*2.39996,h=h1(f+2.),y=-.5+.72*h1(f*3.+1.);vec2 d=vec2(cos(a),sin(a));vec2 e=d*min(2.60/abs(d.x),1.50/abs(d.y));e*=.985;if(abs(d.x)/2.6>.36&&abs(d.y)/1.5>.5)e*=.95;vec3 o=vec3(e.x,y,e.y);vec3 u=p-o;float L=dot(u,u);if(L>.5){q.x=min(q.x,sqrt(L)-.33);continue;}bool sx=abs(d.x)/2.6>abs(d.y)/1.5;if(sx)u=u.zyx;u.xy=rot(h*1.2-.6)*u.xy;q=A(q,ell(u,vec3(.31,.18,.145)),9.);}
  for(int i=0;i<10;i++){float f=float(i);vec3 o=vec3(-2.3+f*.5+.2*h1(f),-1.2,-1.+2.*h1(f*7.));vec3 u=p-o;q=A(q,ell(u,vec3(.31,.14,.19)),9.);}
  // mitochondria
  for(int i=0;i<24;i++){float f=float(i);vec3 o=vec3(-2.45+1.35*h1(f*5.+2.),-.32+.3*h1(f*7.),-1.35+2.75*h1(f*3.+.5));if(i>14)o=vec3(2.35-.0*f,-.3+.4*h1(f*2.),-1.15+.26*(f-14.));if(i>19)o=vec3(-.6+.75*(f-19.),-.2+.3*h1(f),1.33);if(length(o-vec3(-1.95,-.08,.3))<.9)o.z-=1.15;vec3 u=p-o;if(dot(u,u)>.2){q.x=min(q.x,length(u)-.18);continue;}u.xz=rot(h1(f)*6.)*u.xz;u.y+=.02*sin(u.x*20.);u.x-=clamp(u.x,-.07,.07);q=A(q,length(u)-.048,10.);}
  // Golgi
  for(int g=0;g<2;g++){vec3 u=p-(g==0?vec3(-1.1,.0,1.2):vec3(-1.5,.0,-1.15));float l=dot(u,u);if(l>.4){q.x=min(q.x,sqrt(l)-.42);continue;}u.y-=u.x*u.x*.9;float k=clamp(round(u.y/.052),-2.,2.);q=A(q,(length(vec3(max(abs(u.x)-.2+.02*abs(k),0.),u.y-k*.052,max(abs(u.z)-.1,0.)))-.016)*.75,11.);for(int s=0;s<4;s++){float f=float(s+g*4);q=A(q,sph(u-vec3(-.3+.2*f*(g==0?1.:.4),.2*h1(f)-.02,.2*h1(f+4.)-.1),.028),11.);}}
  // ribosomes in the cytoplasm
  {vec3 w=vec3(.2),j=floor(p/w),o=(j+.5+.5*vec3(h3(j)-.5,h3(j+5.)-.5,h3(j+9.)-.5))*w;if(h3(j+77.)<.4&&vd>.1&&o.y<.3)q=A(q,min(sph(p-o,.013),.06),12.);else q.x=min(q.x,.07);}
  q=A(q,max(p.y+.3+.03*ns(p*4.)+.02*ns(p*13.),-vd+.02),13.);
  q.x=max(q.x,in_);q.x=max(q.x,p.y-.75);return q.x<r.x?q:r;}
M mat(float id,vec3 p,vec3 n){int i=int(id+.5);float t=ns(p*8.)*.5+ns(p*21.)*.3+ns(p*50.)*.2;bool top=n.y>.95&&p.y>.35;vec3 c;float ro=.45,co=.35;
  if(i==1){c=mix(hx(0x6f8c3c),hx(0xa4b868),t);if(top)c=mix(hx(0xbcc98a),hx(0xd5dcae),t);}
  else if(i==2)c=top?hx(0xe0b25c):mix(hx(0xa8a45c),hx(0xc9c488),t);
  else if(i==3){M m=mk(hx(0x9cc4d6),.1,1.);m.gl=.34;return m;}
  else if(i==4){c=mix(hx(0x5f97ae),hx(0x8ab8c8),ns(p*1.5));ro=.12;co=.9;}
  else if(i==5)c=mix(hx(0x6b4f86),hx(0x9c7fb2),t);else if(i==6)c=mix(hx(0x7a6390),hx(0xb7a3c4),ns(p*11.));else if(i==7)c=mix(hx(0x44285c),hx(0x6a4684),t);
  else if(i==8)c=mix(hx(0x8a6a94),hx(0xb898b8),t);else if(i==9)c=mix(hx(0x1f4d1a),hx(0x4a8030),t)*(.85+.3*step(.5,fract(ns(p*16.)*4.)));
  else if(i==10)c=mix(hx(0xa5482c),hx(0xcf7848),t);else if(i==11)c=mix(hx(0xc08a3c),hx(0xe0b468),t);else c=hx(0x9a5a50);
  if(i==13)c=mix(hx(0x93a06a),hx(0xb9c290),t);
  return mk(c,ro,co);}
