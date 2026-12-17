// Checks for starch-test/index.html. Run: node full.mjs && node accidents.mjs && node reported.mjs && node mixing.mjs && node final.mjs (needs Node 22+ and Google Chrome)
import {tmpdir} from 'node:os';import {mkdtempSync} from 'node:fs';import {open} from './cdp.mjs';
export const O=mkdtempSync(tmpdir()+'/starch-shots-')+'/';let fails=0;
export const ok=(n,c,x='')=>{if(!c)fails++;console.log(c?'PASS':'FAIL',n,c?'':x)};export const done=()=>{console.log(fails?`${fails} FAILED`:'ALL PASSED');return fails};
export async function game(o){const p=await open(new URL('../../starch-test/index.html',import.meta.url).href,o);
 const at=(x,y)=>p.ev(`(()=>{const q=new DOMPoint(${x},${y}).matrixTransform($(S.scene).getScreenCTM());return [q.x,q.y]})()`);
 const send=p.send;p.send=async(m,x)=>{if(m=='Page.reload')await p.ev('forget()');return send(m,x)}; // a check starts fresh; final.mjs tests the saving
 const g={p,at,refresh:()=>send('Page.reload'),ev:p.ev,say:()=>p.ev("$('say').textContent"),card:()=>p.ev("$('card').innerText.replace(/\\n+/g,' | ')"),
  D:async(a,b,o)=>p.drag(await at(...a),await at(...b),o),up:async(x,y)=>p.up(...await at(x,y)),
  until:async(x,ms=20000)=>{for(let t=0;t<ms;t+=60){if(await p.ev(x))return true;await p.sleep(60)}console.log('TIMEOUT',x);return false},
  leaf:i=>p.ev(`(()=>{const l=S.leaves.find(l=>l.spot==SPOTS[${i}]);const q=new DOMPoint(0,-70).matrixTransform(l.m);return [q.x,q.y]})()`),
  ink:async l=>{await p.sleep(90);for(let i=0;i<40;i++){const r=await p.ev(`(()=>{const e=document.querySelector('#lab [data-d="leaf:${l}"]');if(!e)return null;const r=e.getBoundingClientRect();for(let j=1;j<12;j++)for(let i=1;i<12;i++){const x=r.x+r.width*((i*5)%12)/12,y=r.y+r.height*((j*5)%12)/12;if(document.elementFromPoint(x,y)?.closest('[data-d]')===e)return [x,y]}return null})()`);if(r)return r;await p.sleep(50)}console.log('NO LEAF',l,await p.ev("JSON.stringify([drag,S.halt,S.scene,S.leaves.filter(l=>l.num).map(l=>[l.id,l.where])])"),await p.ev("$('say').textContent"));return [0,0]},
  sh:async k=>(await p.sleep(90),p.ev(`(()=>{const q=pos('${k}');return [q.x,q.y-(I['${k}'].lift?0:30*q.s)]})()`)),
  shot:n=>p.shot(O+n+'.png'),
  intro:async()=>{await p.ev("document.querySelector('[data-p]').click();document.querySelector('[data-p]').click()");for(const[t,v]of[['No light','no'],['Black tape','part'],['No CO₂','no'],['Open bottle','yes'],['Variegated','yes'],['Sunlight','yes']])await p.ev(`document.querySelector('input[name="g-${t}"][value=${v}]').click()`);await p.shot(O+'n0-predict.png');await p.ev("document.querySelector('[data-go]').click()")},
  lab:async()=>{await p.ev("go('lab');document.getElementById('gog')?.click()");S0(p)}};
 return g}
const S0=()=>{};
// put six cut leaves straight in the lab, for the accident tests
export const quick=`(()=>{TESTS.forEach((t,i)=>{const l=S.leaves[i<4?i:i==4?12:5];l.where='tray';l.num=++S.n;l.label=t;l.base=t=='No light'||t=='No CO₂'?0:1;if(i==1)l.patches=[{x:0,y:-70,L:120,s:0,on:false}]});S.sunDone=true;$('intro').hidden=true;$('steps').hidden=false;S.goggles=1;go('lab')})()`;
export const bal=`JSON.stringify(Object.values(ledger()).map(v=>+v.toFixed(3)))`;
