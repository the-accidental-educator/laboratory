// Small path tracer for signed-distance scenes. Each asset file adds map() and mat().
#ifndef ROLL
#define ROLL .75
#endif
#define PI 3.14159265
uniform vec2 R;uniform int fr;out vec4 o4;
bool IN=false; // true once light has bounced, so a closed room can still be lit from outside
bool SH=false; // true while testing shadows, so glass lets light through
uint sd;float rn(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;return float((w>>22u)^w)/4294967296.;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 hx(int h){return pow(vec3(h>>16&255,h>>8&255,h&255)/255.,vec3(2.2));}
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sph(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float h,float r,float e){vec2 q=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(q.x,q.y),0.)+length(max(q,0.))-e;}
// tapered tub from y=0 to y=h
float tub(vec3 p,float h,float r0,float r1,float e){float t=clamp(p.y/h,0.,1.),r=mix(r0,r1,t);vec2 q=vec2((length(p.xz)-r)*.95+e,abs(p.y-h*.5)-h*.5+e);return min(max(q.x,q.y),0.)+length(max(q,0.))-e;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cap2(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r,s,t);}
float tor(vec3 p,float R0,float r){return length(vec2(length(p.xz)-R0,p.y))-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 LU; // where on a leaf we are: along, across
float leaf(vec3 p,vec3 o,float yaw,float pit,float L,float W,float bend,float cut){p-=o;p.xz=rot(yaw)*p.xz;p.xy=rot(pit)*p.xy;p.yz=rot(ROLL*cos(yaw))*p.yz;
  float b=length(p-vec3(L*.5,0,0))-L*.8;if(b>.3)return b;p.y+=bend*p.x*p.x;p.y-=.28*abs(p.z);
  float t=clamp(p.x/L,0.,1.),w=W*pow(max(sin(PI*pow(t,.72)),0.),.75)+.004;if(cut>0.)w*=1.-cut*smoothstep(.35,.95,sin(t*26.+.6))*smoothstep(.12,.25,t)*smoothstep(1.,.8,t)*step(.35,abs(p.z)/w);
  vec2 q=vec2((abs(p.z)-w)*.7,abs(p.y)-.012);float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.014;LU=vec2(t,p.z/w);return length(vec2(max(d,0.),max(max(-p.x,p.x-L),0.)))+min(d,0.);}
vec3 leafC(vec3 a,vec3 b,vec3 v){float s=abs(LU.y),m=smoothstep(.07,.03,s),k=abs(fract(LU.x*7.-s*1.5)-.5);m=max(m,smoothstep(.07,.02,k)*.55*smoothstep(1.,.7,s));return mix(mix(a,b,smoothstep(0.,1.,LU.x*.5+s*.4)),v,m);}
struct M{vec3 c;float ro,co;vec3 e;float tr,gl;}; // colour, roughness, shine, glow, light through, see-through
M mk(vec3 c,float ro,float co){return M(c,ro,co,vec3(0),0.,0.);}
// face drawn on a surface. q: position, 1 = half the face width. x: colour, w: cover
vec4 face(vec2 q,vec3 ink){vec4 r=vec4(0);vec2 a=vec2(abs(q.x),q.y);
  r=mix(r,vec4(hx(0xff8f86),1),.55*smoothstep(1.1,.55,length((a-vec2(.8,-.3))/vec2(.24,.15))));
  if(length((a-vec2(.5,.06))/vec2(.15,.21))<1.)r=vec4(ink,1);
  if(length(q-vec2(.5,.06)-vec2(-.04,.08))<.055||length(q-vec2(-.5,.06)-vec2(-.04,.08))<.055)r=vec4(1);
  vec2 m=q-vec2(0,-.1);float l=length(m);if(MOUTH==0){if(abs(l-.2)<.035&&m.y<-.06||length(vec2(abs(m.x)-.19,m.y+.063))<.035)r=vec4(ink,1);}
  else if(l<.2&&m.y<.0){r=vec4(hx(0x7a1f26),1);if(length(m-vec2(0,-.2))<.12)r=vec4(hx(0xff8a8f),1);}
  return r;}
