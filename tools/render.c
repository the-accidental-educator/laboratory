// Path tracer that makes the background pictures. Build: cc -O3 -ffast-math render.c -o render -lm -lpthread
// Run: ./render house-day|house-night|lab WIDTH SAMPLES out.rgba   (raw RGBA; window openings are transparent)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){return(V){x,y,z};}
static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}static V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-20f));}
static V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static V lerp(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static V hex(int h){float c[3]={(h>>16&255)/255.f,(h>>8&255)/255.f,(h&255)/255.f};return v(powf(c[0],2.2f),powf(c[1],2.2f),powf(c[2],2.2f));}
enum{BOX,SPH,CYL};enum{PLAIN,WOOD,PLASTER,TILE,PAINT,TABLE};
typedef struct{int t,ax,tex;V a,b,col;float r,bev,gloss,emit;}P;
static P S[2000];static int n;static int mode;
static P*box(float x0,float x1,float y0,float y1,float z0,float z1,int c){P*p=&S[n++];*p=(P){BOX,0,0,v(x0,y0,z0),v(x1,y1,z1),hex(c),0,.012f,0,0};return p;}
static P*sph(float x,float y,float z,float r,int c){P*p=&S[n++];*p=(P){SPH,0,0,v(x,y,z),v(0,0,0),hex(c),r,0,0,0};return p;}
// cylinder along axis ax from a: length L
static P*cyl(int ax,float x,float y,float z,float L,float r,int c){P*p=&S[n++];*p=(P){CYL,ax,0,v(x,y,z),v(L,0,0),hex(c),r,0,0,0};return p;}
#define F 1100.f
#define EYE .873f
static float H0;
static V sunD,sunC,fill,outC;static float sunR,expo;

static float h3(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u;h=(h^h>>13)*1274126177u;return((h^h>>16)&0xffff)/65535.f;}
static float noise(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float f=p.x-x,g=p.y-y,h=p.z-z;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);
#define L(a,b,t)((a)+((b)-(a))*(t))
 return L(L(L(h3(x,y,z),h3(x+1,y,z),f),L(h3(x,y+1,z),h3(x+1,y+1,z),f),g),L(L(h3(x,y,z+1),h3(x+1,y,z+1),f),L(h3(x,y+1,z+1),h3(x+1,y+1,z+1),f),g),h);}
static V tex(const P*p,V q){V c=p->col;
 if(p->tex==WOOD){float g=noise(v(q.x*1.6f,q.y*26,q.z*26))*.6f+noise(v(q.x*5,q.y*90,q.z*90))*.4f;return mul(c,.68f+.55f*g);}
 if(p->tex==TABLE){float k=q.z/.62f;int i=floorf(k);float e=fabsf(k-roundf(k))*.62f,o=h3(i,3,7);
  float w=noise(v(q.x*1.1f+o*40,i*9.f,q.z*9+noise(v(q.x*.9f+o*9,1,q.z*3))*3));float g=noise(v(q.x*2+o*30,2,q.z*55))*.5f+w*.5f;
  return mul(c,(.66f+.16f*o+.42f*g)*(e<.006f?.45f:1));}
 if(p->tex==PLASTER)return mul(c,.955f+.07f*noise(mul(q,7)));
 if(p->tex==TILE){float a=fabsf(q.x/.42f-roundf(q.x/.42f)),b=fabsf(q.y/.3f-roundf(q.y/.3f));if(a<.018f||b<.025f)return mul(c,.72f);return mul(c,.94f+.07f*h3(floorf(q.x/.42f+.5f),floorf(q.y/.3f+.5f),1));}
 if(p->tex==PAINT){float u=(q.x-p->a.x)/(p->b.x-p->a.x),w=(q.y-p->a.y)/(p->b.y-p->a.y);float m1=.42f+.2f*sinf(u*5+.6f),m2=.26f+.1f*sinf(u*7+3);
  if(w<m2)return hex(0x3f6f5c);if(w<m1)return hex(0x86a98a);float d=hypotf(u-.68f,w-.74f);return d<.11f?hex(0xf2b35a):lerp(hex(0xf7dfb8),hex(0xe9b592),w);}
 return c;}
typedef struct{float t;int i;V n,g;}H;
static int hit(V o,V d,H*h,float tmax,int any){h->t=tmax;h->i=-1;V id=v(1/d.x,1/d.y,1/d.z);
 for(int i=0;i<n;i++){const P*p=&S[i];
  if(p->t==BOX){float x0=(p->a.x-o.x)*id.x,x1=(p->b.x-o.x)*id.x,y0=(p->a.y-o.y)*id.y,y1=(p->b.y-o.y)*id.y,z0=(p->a.z-o.z)*id.z,z1=(p->b.z-o.z)*id.z;
   float a=fmaxf(fmaxf(fminf(x0,x1),fminf(y0,y1)),fminf(z0,z1)),b=fminf(fminf(fmaxf(x0,x1),fmaxf(y0,y1)),fmaxf(z0,z1));
   if(a>b||b<1e-4f)continue;float t=a>1e-4f?a:b;if(t<h->t){h->t=t;h->i=i;if(any)return 1;}}
  else if(p->t==SPH){V q=sub(o,p->a);float b=dot(q,d),c=dot(q,q)-p->r*p->r,D=b*b-c;if(D<0)continue;D=sqrtf(D);float t=-b-D;if(t<1e-4f)t=-b+D;if(t>1e-4f&&t<h->t){h->t=t;h->i=i;if(any)return 1;}}
  else{V q=sub(o,p->a);float O[3]={q.x,q.y,q.z},Q[3]={d.x,d.y,d.z};int A=p->ax,B=(A+1)%3,C=(A+2)%3;float a=Q[B]*Q[B]+Q[C]*Q[C],b=O[B]*Q[B]+O[C]*Q[C],c=O[B]*O[B]+O[C]*O[C]-p->r*p->r,D=b*b-a*c;if(D<0)continue;D=sqrtf(D);
   float l0=(-b-D)/a,l1=(-b+D)/a,c0=-O[A]/Q[A],c1=(p->b.x-O[A])/Q[A];float t0=fmaxf(l0,fminf(c0,c1)),t1=fminf(l1,fmaxf(c0,c1));if(t0>t1||t1<1e-4f)continue;float t=t0>1e-4f?t0:t1;if(t<h->t){h->t=t;h->i=i;if(any)return 1;}}}
 if(h->i<0)return 0;const P*p=&S[h->i];V q=add(o,mul(d,h->t)),N;
 if(p->t==BOX){V c=mul(add(p->a,p->b),.5f),e=mul(sub(p->b,p->a),.5f),l=sub(q,c);float g[3]={e.x-fabsf(l.x),e.y-fabsf(l.y),e.z-fabsf(l.z)},s[3]={l.x>0?1:-1,l.y>0?1:-1,l.z>0?1:-1},m[3]={0,0,0};int k=g[0]<g[1]?(g[0]<g[2]?0:2):(g[1]<g[2]?1:2);m[k]=s[k];N=v(m[0],m[1],m[2]);h->g=N;
  for(int j=0;j<3;j++)if(j!=k&&g[j]<p->bev)m[j]=s[j]*(1-g[j]/p->bev);h->n=nrm(v(m[0],m[1],m[2]));}
 else if(p->t==SPH)h->n=h->g=nrm(sub(q,p->a));
 else{V l=sub(q,p->a);float a[3]={l.x,l.y,l.z};float s=a[p->ax];if(s<1e-3f||s>p->b.x-1e-3f){float m[3]={0,0,0};m[p->ax]=s<1e-3f?-1:1;N=v(m[0],m[1],m[2]);}else{a[p->ax]=0;N=nrm(v(a[0],a[1],a[2]));}h->n=h->g=N;}
 if(dot(h->g,d)>0){h->g=mul(h->g,-1);h->n=mul(h->n,-1);}return 1;}
static float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)/16777216.f;}
static V cosd(V N,unsigned*s){float a=6.2831853f*rnd(s),z=2*rnd(s)-1,r=sqrtf(1-z*z);return nrm(add(N,mul(v(r*cosf(a),r*sinf(a),z),.999f)));}
static V cone(V d,float r,unsigned*s){float a=6.2831853f*rnd(s),q=r*sqrtf(rnd(s));V u=nrm(cross(fabsf(d.y)>.9f?v(1,0,0):v(0,1,0),d)),w=cross(d,u);return nrm(add(d,add(mul(u,q*cosf(a)),mul(w,q*sinf(a)))));}
static V env(V d){if(d.z>.05f)return outC;return mul(fill,.75f+.45f*fmaxf(d.y,0)+(H0>250?-.35f*d.x:0));}
static V trace(V o,V d,unsigned*s,int*out){V L=v(0,0,0),T=v(1,1,1);*out=0;
 for(int b=0;b<5;b++){H h;if(!hit(o,d,&h,1e9f,0)){if(!b){*out=1;return L;}return add(L,had(T,env(d)));}
  const P*p=&S[h.i];V q=add(o,mul(d,h.t));V c=tex(p,q);if(p->emit>0)return add(L,had(T,mul(c,b?p->emit:fminf(p->emit,1.5f))));
  V q2=add(q,mul(h.g,2e-3f));float ct=fmaxf(-dot(h.n,d),0);
  if(p->gloss>0){float f=p->gloss*(.06f+.94f*powf(1-ct,5));if(rnd(s)<f*1.0f){V r=sub(d,mul(h.n,2*dot(d,h.n)));d=cone(nrm(r),.09f,s);if(dot(d,h.g)<=0)d=nrm(add(d,mul(h.g,-2*dot(d,h.g)+.01f)));o=q2;continue;}}
  T=had(T,c);V l=cone(sunD,sunR,s);float k=dot(l,h.n);H sh;if(k>0&&dot(l,h.g)>0&&!hit(q2,l,&sh,1e9f,1))L=add(L,mul(had(T,sunC),k));
  d=cosd(h.n,s);if(dot(d,h.g)<=0)d=nrm(add(d,mul(h.g,-2*dot(d,h.g)+.01f)));o=q2;}
 return L;}

static void pot(float x,float y,float z,float s,int c,int g){cyl(1,x,y,z,.15f*s,.085f*s,c);cyl(1,x,y+.13f*s,z,.04f*s,.1f*s,c);for(int i=0;i<9;i++){float a=i*2.4f,r=.07f*s*sqrtf(i/9.f);sph(x+r*cosf(a),y+(.21f+.05f*(1-i/9.f))*s,z+r*sinf(a),.055f*s,g);}}
static void books(float x,float y,float z,int k,unsigned s){int c[]={0xb9523f,0x2f6079,0xd99b3c,0x557a5c,0x7c4a68,0xe6d8bd,0x31485a,0xc97b4a};for(int i=0;i<k;i++){float w=.05f+.035f*rnd(&s),h=.29f+.13f*rnd(&s),D=.2f+.05f*rnd(&s);int q=c[(i*5+s%3)%8];box(x,x+w,y,y+h,z,z+D,q)->bev=.014f;box(x+.006f,x+w-.006f,y+h*.74f,y+h*.8f,z-.002f,z+.01f,0xf3e6c8);box(x+.006f,x+w-.006f,y+h*.14f,y+h*.17f,z-.002f,z+.01f,0xf3e6c8);x+=w+.004f;}}
static void house(void){H0=300;float W=5.2f;int wall=0xe9d3b8,tr=0xfaf5ea;
 P*t=box(-9,9,-.1f,0,.4f,4,0xbd8352);t->tex=TABLE;t->gloss=.55f;t->bev=.03f;
 float x0=-2.58f,x1=-.6f,y0=.1f,y1=1.86f;
 P*w[]={box(-9,x0,-3,5,W,W+.4f,wall),box(x1,2.62f,-3,5,W,W+.4f,wall),box(x0,x1,-3,y0,W,W+.4f,wall),box(x0,x1,y1,5,W,W+.4f,wall),box(2.6f,3,-3,5,.3f,W+.4f,0xe2c9ac)};
 for(int i=0;i<5;i++){w[i]->tex=PLASTER;w[i]->bev=0;}
 box(x0-.1f,x0,y0,y1+.1f,W-.05f,W+.02f,tr);box(x1,x1+.1f,y0,y1+.1f,W-.05f,W+.02f,tr);box(x0-.13f,x1+.13f,y1,y1+.12f,W-.07f,W+.02f,tr);
 box(x0-.16f,x1+.16f,y0-.06f,y0,W-.24f,W+.3f,tr)->bev=.02f;box(x0-.1f,x1+.1f,y0-.16f,y0-.06f,W-.05f,W,tr);
 float z=W+.2f;box(x0,x0+.07f,y0,y1,z,z+.07f,tr);box(x1-.07f,x1,y0,y1,z,z+.07f,tr);box(x0,x1,y0,y0+.07f,z,z+.07f,tr);box(x0,x1,y1-.07f,y1,z,z+.07f,tr);
 float m=(x0+x1)/2;box(m-.035f,m+.035f,y0,y1,z-.01f,z+.06f,tr);box(x0,x1,1.16f,1.21f,z,z+.05f,tr);
 cyl(0,x0-.75f,2.07f,W-.3f,x1-x0+1.4f,.026f,0x7b5233);sph(x1+.67f,2.07f,W-.3f,.055f,0x7b5233);
 for(int k=0;k<2;k++)for(int i=0;i<8;i++){float x=(k?x1-.02f:x0-.62f)+i*.077f;cyl(1,x,-.9f,W-.3f+(i&1?.045f:-.02f),2.98f,.058f,k?0x7fa49a:0x86aba1);if(!(i&1))cyl(0,x-.01f,2.07f,W-.3f,.02f,.045f,0x5d3e27);}
 pot(-2.2f,y0,W-.12f,.95f,0xc96f48,0x5f8f4e);pot(-1.02f,y0,W-.12f,.75f,0xf1e7d6,0x79a65a);
 // shelves
 for(int i=0;i<2;i++){float y=i?1.33f:.7f,a=i?1.25f:.78f;P*s=box(a,2.5f,y-.05f,y,W-.36f,W,0xa8703f);s->tex=WOOD;s->gloss=.3f;box(a+.15f,a+.19f,y-.2f,y-.05f,W-.28f,W,0x4b4038);box(2.3f,2.34f,y-.2f,y-.05f,W-.28f,W,0x4b4038);}
 books(.86f,.7f,W-.31f,8,77);books(1.72f,1.33f,W-.31f,6,991);
 box(1.62f,2.02f,.7f,1.12f,W-.16f,W-.12f,0x6f4a2c);P*p=box(1.66f,1.98f,.74f,1.08f,W-.165f,W-.12f,0);p->tex=PAINT;p->bev=0;
 cyl(1,2.24f,.7f,W-.18f,.03f,.07f,0x8a5a34);cyl(1,2.24f,.73f,W-.18f,.06f,.014f,0xc9a24f);sph(2.24f,.93f,W-.18f,.145f,0x4d8fa8)->gloss=.6f;
 pot(1.48f,1.33f,W-.18f,1.25f,0xe8dcc8,0x4f8348);sph(2.36f,1.41f,W-.18f,.085f,0xd9a441)->gloss=.5f;cyl(1,2.36f,1.47f,W-.18f,.1f,.03f,0xd9a441);
 cyl(2,.756f,1.487f,W-.1f,.1f,.27f,0x6b4529);cyl(2,.756f,1.487f,W-.11f,.1f,.235f,0xfdf8ec);
 for(int i=0;i<12;i++){float a=i*.5236f;sph(.756f+.195f*sinf(a),1.487f+.195f*cosf(a),W-.11f,i%3?.008f:.014f,0x3a2c20);}
 // books and mug on the table
 box(-2.15f,-1.5f,0,.085f,3.25f,3.7f,0x2f6079)->bev=.02f;box(-2.13f,-1.49f,.012f,.073f,3.235f,3.69f,0xf2e8d2);box(-2.08f,-1.5f,.085f,.15f,3.3f,3.7f,0xc9573f)->bev=.02f;
 cyl(1,-1.8f,.15f,3.5f,.17f,.085f,0xf4ead6)->gloss=.6f;cyl(1,-1.8f,.318f,3.5f,.004f,.07f,0x4b2d1a);
 sunD=nrm(v(-.7f,.47f,.86f));sunR=.035f;
 if(mode==0){sunC=mul(v(1,.83f,.58f),6.f);fill=mul(v(1,.95f,.88f),.54f);outC=v(1.5f,1.9f,2.3f);expo=.92f;}
 else{sunC=mul(v(.45f,.62f,1),.42f);fill=mul(v(.42f,.52f,.95f),.1f);outC=v(.1f,.16f,.35f);expo=1.15f;}
}
static void flask(float x,float y,float z,float s,int c){sph(x,y+.1f*s,z,.1f*s,c)->gloss=.8f;cyl(1,x,y+.15f*s,z,.17f*s,.032f*s,0xe6f2f2)->gloss=.8f;}
static void micro(float x,float y,float z){int d=0x3b4a55,l=0xe9edee;box(x-.2f,x+.2f,y,y+.06f,z-.15f,z+.15f,d);box(x+.1f,x+.18f,y,y+.55f,z-.05f,z+.07f,l);box(x-.17f,x+.15f,y+.23f,y+.27f,z-.12f,z+.1f,d);box(x-.1f,x+.18f,y+.48f,y+.6f,z-.06f,z+.07f,l);cyl(1,x-.04f,y+.31f,z,.2f,.04f,d);cyl(1,x-.04f,y+.58f,z,.2f,.045f,d);}
static void lab(void){H0=200;float W=8.5f;
 P*t=box(-9,9,-.12f,0,.4f,4,0x4c6068);t->gloss=.9f;t->bev=.03f;
 // reagent shelf standing on the bench
 P*s=box(-2.17f,2.17f,.588f,.703f,3.72f,4,0x9d6a3f);s->tex=WOOD;s->gloss=.3f;s->bev=.015f;
 for(int i=0;i<3;i++){float x=(i-1)*2.13f;box(x-.028f,x+.028f,0,.588f,3.82f,3.9f,0xb9c3c6)->gloss=.6f;box(x-.09f,x+.09f,0,.02f,3.76f,3.96f,0x8d999d);}
 // far room
 P*w=box(-12,12,-4,6,W,W+.2f,0xd9e7e3);w->tex=PLASTER;w->bev=0;w=box(-12,12,-.2f,.62f,W-.03f,W,0xeef6f3);w->tex=TILE;
 box(-12,12,-3,-.07f,7.5f,W,0x5f948a);P*c=box(-12,12,-.07f,0,7.4f,W,0xf3f4ef);c->bev=.02f;c->gloss=.5f;
 for(int i=-9;i<9;i++){box(i*.72f+.02f,i*.72f+.7f,-2,-.12f,7.46f,7.5f,0x76aba0)->bev=.03f;box(i*.72f+.26f,i*.72f+.46f,-.26f,-.23f,7.42f,7.47f,0xe8ecec);}
 for(int k=0;k<2;k++){float a=k?-2.6f:-5.6f,b=a+2.6f;box(a,b,.75f,2.6f,W-.02f,W,0xcfe9ff)->emit=1.9f;box(a-.1f,b+.1f,.65f,.75f,W-.14f,W,0xffffff);for(int i=0;i<4;i++)box(a+i*.8667f-.04f,a+i*.8667f+.04f,.7f,2.6f,W-.07f,W,0xffffff);box(a,b,1.75f,1.81f,W-.06f,W,0xffffff);}
 // fume cupboard
 box(2.9f,5.3f,0,.14f,7.6f,W,0xe9eeee);box(2.9f,3.05f,0,2.3f,7.6f,W,0xe9eeee);box(5.15f,5.3f,0,2.3f,7.6f,W,0xe9eeee);box(2.9f,5.3f,1.35f,2.4f,7.6f,W,0xf2f5f4);box(3,5.2f,1.2f,1.26f,7.58f,7.66f,0x3f7f75);box(3.05f,5.15f,1.3f,1.33f,7.8f,8.2f,0xfff4dd)->emit=2.5f;
 flask(3.6f,.14f,8,1.5f,0x3f9a6a);flask(4.4f,.14f,8,1.8f,0xd86a3f);
 // periodic table poster
 box(.42f,2.42f,.85f,2.1f,W-.03f,W,0xfbfaf3);{int pc[]={0xe4674f,0xf0a94b,0x5aa9c4,0x6bb07a,0x9b7bb8};for(int r=0;r<6;r++)for(int q=0;q<14;q++){if((r==0&&q>0&&q<13)||(r<3&&q>1&&q<8))continue;float x=.53f+q*.128f,y=1.93f-r*.17f;box(x,x+.11f,y-.145f,y,W-.035f,W,pc[q<1?0:q<2?1:q<8?2:q<12?3:4])->bev=0;}}
 micro(-3.6f,0,7.85f);micro(.4f,0,7.85f);micro(1.5f,0,7.85f);
 int fc[]={0x3f8fc4,0xe0a23a,0xc9503f,0x58a06a};for(int i=0;i<4;i++)flask(-2.5f+i*.42f,0,7.9f+(i&1)*.2f,1.3f+.3f*(i&1),fc[i]);
 for(int i=0;i<4;i++)cyl(1,-.95f+i*.2f,0,8.1f,.34f+.05f*(i&1),.07f,fc[3-i])->gloss=.7f;
 for(int i=0;i<3;i++){float x=-2.9f+i*2.9f;cyl(1,x,-.62f,6.1f,.08f,.3f,0xd79b55);cyl(1,x,-3,6.1f,2.4f,.04f,0x8d999d);}
 sunD=nrm(v(-.55f,.95f,-.15f));sunR=.16f;sunC=mul(v(1,.95f,.87f),1.15f);fill=mul(v(.93f,.98f,1),.62f);outC=mul(v(.9f,.97f,1),.8f);expo=.95f;}

static int WD,HT,SP;static unsigned char*img;static int row;static pthread_mutex_t mx=PTHREAD_MUTEX_INITIALIZER;
static float tm(float x){x*=expo*.8f;x=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);return powf(fminf(fmaxf(x,0),1),1/2.2f);}
static void*work(void*_){for(;;){pthread_mutex_lock(&mx);int y=row++;pthread_mutex_unlock(&mx);if(y>=HT)return 0;
 for(int x=0;x<WD;x++){unsigned s=(x*1973u+y*9277u+26699u)*2654435761u|1;for(int i=0;i<4;i++)rnd(&s);V c=v(0,0,0);int in=0;float foc=H0>250?3.6f:3.3f,R=H0>250?.016f:.03f;
  for(int i=0;i<SP;i++){float px=-160+(x+rnd(&s))*1600/WD,py=-90+(y+rnd(&s))*900/HT;V f=v((px-640)*foc/F,EYE-(py-H0)*foc/F,foc);float a=6.2831853f*rnd(&s),r=R*sqrtf(rnd(&s));V o=v(r*cosf(a),EYE+r*sinf(a),0);int out;V q=trace(o,nrm(sub(f,o)),&s,&out);if(out)continue;in++;
   c=add(c,v(fminf(q.x,6),fminf(q.y,6),fminf(q.z,6)));}
  unsigned char*p=img+(size_t)(y*WD+x)*4;if(in){c=mul(c,1.f/in);}p[0]=255*tm(c.x);p[1]=255*tm(c.y);p[2]=255*tm(c.z);p[3]=255*in/SP;}}}
int main(int c,char**a){if(c<5)return 1;mode=!strcmp(a[1],"house-night");if(strstr(a[1],"house"))house();else lab();WD=atoi(a[2]);HT=WD*9/16;SP=atoi(a[3]);img=malloc((size_t)WD*HT*4);
 pthread_t t[16];for(int i=0;i<10;i++)pthread_create(t+i,0,work,0);for(int i=0;i<10;i++)pthread_join(t[i],0);
 FILE*f=fopen(a[4],"wb");fwrite(img,4,(size_t)WD*HT,f);fclose(f);return 0;}
