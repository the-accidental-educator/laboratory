#ifndef SHW
#define SHW 3.4
#endif
#ifndef HE
#define HE .0006
#endif
#ifndef NE
#define NE .0012
#endif
float T(vec3 o,vec3 d,float mx){float t=.001;for(int i=0;i<STEPS;i++){float h=map(o+d*t).x;if(h<HE*(1.+t*.3))return t;t+=h*FS;if(t>mx)break;}return 1e9;}
bool vis(vec3 o,vec3 d){SH=true;float t=T(o,d,SHD);SH=false;return t>1e8;}
vec3 N(vec3 p){vec2 e=vec2(NE,-NE);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 dome(vec3 n){float a=rn()*2.*PI,z=rn()*2.-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
void main(){sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(fr)*26699u+1u;rn();rn();
  vec2 uv=(gl_FragCoord.xy+vec2(rn(),rn())-.5*R)/R.y;vec3 f=normalize(TA-RO),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f),o=RO,d=normalize(f*LENS+r*uv.x+u*uv.y);
#ifdef DOF
  {float a=rn()*2.*PI,k=sqrt(rn())*DOF;vec3 fp=o+d*(FOC/dot(d,f)),q=o+(r*cos(a)+u*sin(a))*k;o=q;d=normalize(fp-q);}
#endif
  vec3 c=vec3(0),th=vec3(1);float al=1.;bool first=true;
  for(int b=0;b<BNC;b++){float t=T(o,d,MAXD);
#if defined(CUT)&&!defined(NOSH)
    float g=d.y<0.?-o.y/d.y:1e9;if(g>0.&&g<t&&g<MAXD){vec3 p=o+d*g;p.y+=.002;
      if(first){vec3 s=normalize(SUN+SUNR*(dome(vec3(0,1,0))));float v=.62*step(1e8,T(p,s,14.))+.38*step(1e8,T(p,dome(vec3(0,1,0)),3.));al=(1.-v)*.8*smoothstep(SHW,SHW*.45,length(p.xz));c=vec3(.012,.01,.016)*al;break;}
      th*=GND;o=p;d=dome(vec3(0,1,0));continue;}
#endif
    if(t>1e8){if(first){
#ifdef CUT
        al=0.;
#else
        c+=th*back(d);
#endif
      }else c+=th*env(d);break;}
    vec3 p=o+d*t,n=N(p);vec2 h=map(p);M m=mat(h.y,p,n);if(dot(n,d)>0.)n=-n;
    
#ifdef FOG
    if(first){float k=exp(-FOG*max(t-FOG0,0.));c+=th*FOGC(d)*(1.-k);th*=k;}
#endif
    c+=th*m.e;float fz=min(m.co*(.04+.96*pow(1.-max(dot(-d,n),0.),5.)),.95);
    if(m.gl>0.){float q=clamp(.15+1.2*pow(1.-abs(dot(d,n)),2.2),0.,1.)*m.gl;if(rn()>q){th*=mix(vec3(1),m.c,.12);o=p+d*.004;float esc=0.;for(int i=0;i<24;i++){if(map(o).x>.003)break;o+=d*.006;}continue;}}
    first=false;IN=true;
    if(rn()<fz){if(m.co>2.)th*=m.c;d=normalize(reflect(d,n)+m.ro*dome(n)*.9);if(dot(d,n)<0.)d=reflect(d,n);o=p+n*.004;continue;}
    th*=m.c;vec3 s=normalize(SUN+SUNR*(vec3(rn(),rn(),rn())*2.-1.));float nl=dot(n,s);
    if(nl>0.){if(vis(p+n*.004,s))c+=th*SUNC*nl;}else if(m.tr>0.&&vis(p-n*.05,s))c+=th*SUNC*-nl*m.tr;
    o=p+n*.004;d=dome(n);
    if(b>1){float k=max(th.x,max(th.y,th.z));if(rn()>k)break;th/=k;}
  }
  c=min(c,vec3(12));
#ifdef EXPO
  c*=EXPO;
#endif
 o4=vec4(c,al);}
