// node render.mjs ASSET VARIANTS WIDTH HEIGHT SAMPLES OUTDIR [extra defines]   e.g. node render.mjs sprout 1-6 600 760 200 out
import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(process.env.PW||import.meta.url)('playwright-core');
const D=path.dirname(new URL(import.meta.url).pathname.replace(/%20/g,' ')),[,,asset,vs,W,H,S,out,...def]=process.argv,rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const [a,z]=vs.split('-').map(Number);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}),p=await b.newPage();
p.on('console',m=>console.log(m.text()));
for(let v=a;v<=(z||a);v++){const body=rd(asset+'.glsl'),fs_='#version 300 es\nprecision highp float;precision highp int;\n#define V '+v+'\n'+def.map(d=>'#define '+d.replace('=',' ')+'\n').join('')+(def.some(d=>d.startsWith('MOUTH'))?'':'#define MOUTH 0\n')+rd('lib.glsl')+body+rd('trace.glsl');
 const t0=Date.now();
 const r=await p.evaluate(async([src,W,H,S,T])=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('webgl2',{premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!window.said){window.said=1;const e=g.getExtension('WEBGL_debug_renderer_info');console.log('GPU',g.getParameter(e.UNMASKED_RENDERER_WEBGL))}
  g.getExtension('EXT_color_buffer_float');g.getExtension('EXT_float_blend');
  const mk=f=>{const q=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))return g.getShaderInfoLog(h);g.attachShader(q,h)}g.linkProgram(q);if(!g.getProgramParameter(q,g.LINK_STATUS))return g.getProgramInfoLog(q);return q};
  const A=mk(src);if(typeof A=='string')return'ERR '+A;
  const B=mk('#version 300 es\nprecision highp float;uniform sampler2D t;uniform float k;out vec4 o;void main(){vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0)*k;float a=clamp(c.a,0.,1.);vec3 x=a>0.?c.rgb/a:vec3(0);x*=1.05;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=mix(vec3(dot(x,vec3(.3,.6,.1))),x,1.12);x=pow(max(x,0.),vec3(1./2.2));o=vec4(x*a,a);}');
  const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32F,W,H);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);
  g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(A);g.uniform2f(g.getUniformLocation(A,'R'),W,H);const f=g.getUniformLocation(A,'fr');g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
  for(let i=0;i<S;i++){g.uniform1i(f,i);for(let k=0;k<T;k++){const y=Math.floor(H*k/T);g.enable(g.SCISSOR_TEST);g.scissor(0,y,W,Math.floor(H*(k+1)/T)-y);g.drawArrays(g.TRIANGLES,0,3);if(T>1||i%4==3){const px=new Float32Array(4);g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,px);await new Promise(r=>setTimeout(r,0))}}}g.disable(g.SCISSOR_TEST);
  g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(B);g.uniform1f(g.getUniformLocation(B,'k'),1/S);g.drawArrays(g.TRIANGLES,0,3);
  const u=cv.toDataURL('image/webp',.9);g.getExtension('WEBGL_lose_context').loseContext();return u},[fs_,+W,+H,+S,+(process.env.TILES||1)]);
 if(r.startsWith('ERR')){console.log(asset,v,r.slice(0,900));continue}
 fs.writeFileSync(path.join(out,(process.env.NAME||asset)+v+'.webp'),Buffer.from(r.split(',')[1],'base64'));console.log(asset,v,Date.now()-t0+'ms')}
await b.close();
