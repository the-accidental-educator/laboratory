// Overlaps, racks, every liquid in a test tube, iodine on unprepared leaves, extra soda lime, touch. 17 December 2026
import {game,ok,done,quick,bal,O} from './lib.mjs';
const overlap=`(()=>{const hid=[...document.querySelectorAll('#hMain [data-d]')].filter(e=>!/^(patch|onbottle)/.test(e.dataset.d)),lab=[...document.querySelectorAll('#hMain g[pointer-events=none]')].filter(e=>e.children.length==2&&e.querySelector('rect')&&e.querySelector('text'));
 const solid=e=>{const r=[...e.querySelectorAll('*')].filter(q=>q.getBBox&&q.tagName!='g'&&q.getAttribute('fill')!='transparent'&&q.getAttribute('stroke')!='transparent'&&!(q.getAttribute('fill')||'').startsWith('url(#sh')&&!q.closest('clipPath')).map(q=>q.getBoundingClientRect());return r};
 const a=[...hid.map(e=>[e.dataset.d,solid(e)]),...lab.map(e=>['label '+e.textContent,solid(e)])],out=[];
 const clock=$('time').getBoundingClientRect();a.push(['clock',[clock]]);
 a.forEach(([n,p],i)=>a.slice(i+1).forEach(([m,q])=>{let big=0;for(const c of p)for(const d of q){const w=Math.min(c.right,d.right)-Math.max(c.left,d.left),h=Math.min(c.bottom,d.bottom)-Math.max(c.top,d.top);if(w>2&&h>2)big=Math.max(big,w*h)}if(big)out.push(n+' / '+m+' '+Math.round(big))}));return out})()`;
for(const[w,h]of[[1400,850],[1180,820],[1024,768],[1920,1080]]){const g=await game({w,h}),{ev,p}=g;
  for(const[n,x]of[['cloth off',"S.cloth={g:false,v:false}"],['cloth on',"S.cloth={g:true,v:true}"],['cloth on, jar open',"S.cloth={g:true,v:true};S.lidOpen=true;lidK=1"],['longest tape, filled bottle',"S.cloth={g:true,v:true};S.tail=130;S.lime=newLime()"]]){await ev(x+';drawHouse()');const r=await ev(overlap);ok(`${w}x${h} ${n}: nothing overlaps`,!r.length,r)}
  if(w==1180){await p.shot(O+'m0-tablet.png')}
  await ev("S.cloth={g:true,v:true};drawHouse()");const bare=await ev("(()=>{const c=document.querySelectorAll('#hMain [data-d^=cover]')[0].getBoundingClientRect();return S.leaves.filter(l=>{const q=new DOMPoint(0,-150).matrixTransform(l.m).matrixTransform($('house').getScreenCTM());return !document.elementsFromPoint(q.x,q.y).some(e=>e.closest('[data-d^=cover]'))}).length})()");ok(`${w}x${h} cloth covers every leaf tip`,bare==0,bare);
  await p.close()}
const g=await game({}),{D,ev,until,sh,shot,say,p}=g;
// spoon and jar
await p.click(...await g.at(914,540));ok('jar: tap opens it, hand stays empty',await ev('S.lidOpen&&!drag&&!sp'));await p.sleep(500);await shot('m1-open');
for(let i=0;i<2;i++){await p.drag(await g.at(990,660),await g.at(916,500),{hold:700,up:false});await p.drag(await g.at(916,500),await g.at(1024,430),{hold:900});await p.sleep(600)}
ok('two spoons of soda lime',await ev('S.lime.length')==28,await ev('S.lime&&S.lime.length'));ok('told that more is faster, same result',(await say()).includes('same'),await say());await p.sleep(900);await shot('m2-two');
for(let i=0;i<3;i++){await p.drag(await g.at(990,660),await g.at(916,500),{hold:700,up:false});await p.drag(await g.at(916,500),await g.at(1024,430),{hold:900});await p.sleep(600)}
ok('stops at four spoons',await ev('S.lime.length')==56&&(await say()).includes('enough'),await say());await p.sleep(800);await shot('m3-four');
ok('pellets stay inside the bottle',await ev('S.lime.every(p=>p.y>=-183&&Math.abs(p.x)<53)'));
await D([1024,500],await g.leaf(5));await p.sleep(1800);await ev("S.leaves[5].base=0;S.leaves[5].bottle.seal=N()");await ev('wait(24)');await until('!S.busy');ok('four spoons, same result as one',await ev('S.leaves[5].base==0'));
// the panel tab
await p.send('Page.reload');await p.sleep(900);await ev(quick);const c=await ev("(()=>{const a=$('side').getBoundingClientRect(),b=$('panel').getBoundingClientRect();return Math.abs(a.right-b.left)})()");ok('tab sits on the edge of the white panel',c<2,c);
await ev("$('side').click()");await p.sleep(700);ok('tab still on screen when hidden',await ev("$('side').getBoundingClientRect().right<=innerWidth+1&&document.body.classList.contains('wide')"));await shot('m4-hidden');await ev("$('side').click()");await p.sleep(500);
// racks
await D(await sh('t0'),await ev('(()=>{const q=pos("rackB");return [q.x,q.y-60]})()'));ok('tube goes into the spare rack',await ev("I.t0.rk=='rackB'"),await ev('[I.t0.rk,I.t0.hole]'));
const bar=r=>ev(`(()=>{const q=pos('${r}');return [q.x,q.y-1*q.s]})()`);
await D(await bar('rackB'),[700,650]);await p.sleep(300);ok('spare rack stands on the bench with its tube',await ev("I.rackB.placed&&I.t0.rk=='rackB'&&!I.t0.broken"),await say());
await D(await sh('t1'),await ev('(()=>{const q=pos("rackB");return [q.x-56,q.y-60]})()'));ok('second tube joins it, different hole',await ev("I.t1.rk=='rackB'&&I.t1.hole!=I.t0.hole"),await ev('[I.t1.rk,I.t1.hole,I.t0.hole]'));
// every mix
const st=await ev(bal),q=()=>sh('t0'),pour=async(b,t,ml)=>{const a=await sh(t),y=b.startsWith('t')?a[1]-230:a[1]-150;await D(await sh(b),[a[0],Math.max(60,y)],{hold:200,up:false});const t0=await ev(`I.${t}.v`);await until(`I.${t}.v>=${t0+ml}`,9000);await g.up(a[0],Math.max(60,y));await p.sleep(350)};
await pour('water','t0',10);ok('water in a test tube',await ev('I.t0.ww>=10&&part(I.t0)==0')&&(await say()).includes('water'),await say());
await pour('ethanol','t0',8);ok('ethanol and water mix',await ev('part(I.t0)>.3&&part(I.t0)<.6')&&(await say()).includes('%'),await say());await shot('m5-mix');
await pour('ethanol','t1',12);ok('pure ethanol still right',await ev('part(I.t1)==1'));
await D(await sh('iodine'),[1000,640]);await p.sleep(300);
const drip=async t=>{const i=await ev("[I.iodine.x,I.iodine.y-95]"),a=await ev(`[pos('${t}').x,mouthY('${t}')-75]`);await p.drag(await g.at(...i),await g.at(...i),{hold:700,up:false});await p.drag(await g.at(...i),await g.at(...a),{hold:2200});await p.sleep(400)};
await drip('t1');ok('no stray drop in the tube it passed over',await ev('I.t0.i')==0,await ev('I.t0.i'));ok('iodine in ethanol: brown, and explained',await ev('I.t1.i>.2')&&(await say()).includes('thanol dissolves iodine'),await say()+await ev('I.t1.i'));await shot('m6-iodine');
await pour('t0','t2',5);ok('tube pours into tube, same strength',await ev('I.t2.v>=5&&Math.abs(part(I.t2)-part(I.t0))<.02'),await ev('[I.t2.v,part(I.t2),part(I.t0)]'));
ok('no liquid lost or made in any mix',await ev(bal)==st,st+await ev(bal));ok('no accident so far',!await ev('S.halt'),await ev('S.halt'));
// table of the science: what burns, what dissolves, what turns blue-black
ok('flash points match the table',await ev("[[96,4,14],[50,50,26],[25,75,36]].every(([e,w,f])=>Math.abs(flash({v:100,ww:w,i:0})-f)<4)"),await ev("[[96,4],[50,50],[25,75]].map(([e,w])=>flash({v:100,ww:w,i:0}))"));
const lab=(e,w,i,o)=>ev(`(()=>{const l=S.leaves.filter(l=>l.num)[5];Object.assign(l,{where:'t2',chl:${o.chl},boiled:${o.boiled??1},rinsed:false,iod:0,drops:0,base:1});Object.assign(I.t2,{v:${e+w+i},ww:${w},i:${i},green:0,on:${o.bath?"'beaker'":'null'}});Object.assign(I.beaker,{placed:true,x:1180,y:640,v:200});for(let k=0;k<60*${o.s||10};k++){I.beaker.temp=${o.bath||25};tick(1/60)}const r=[l.chl,l.iod,l.boiled];l.where='tray';I.t2.on=null;return r})()`);
let r=await lab(20,0,0,{chl:1,bath:90}),r5=await lab(12,8,0,{chl:1,bath:90}),r0=await lab(0,20,0,{chl:1,bath:90});ok('chlorophyll: ethanol takes it, watery ethanol slower, water none',r[0]==0&&r5[0]>.1&&r5[0]<.9&&r0[0]==1,[r[0],r5[0],r0[0]]);
ok('hot water in a tube softens a leaf',(await lab(0,20,0,{chl:1,boiled:0,bath:95}))[2]==1);
ok('iodine water stains a pale leaf',(await lab(0,20,.3,{chl:0}))[1]==1);ok('but not in strong ethanol',(await lab(20,0,.3,{chl:0}))[1]==0);ok('and not while hot',(await lab(0,20,.3,{chl:0,bath:90}))[1]==0);
// watery ethanol near a flame
await p.send('Page.reload');await p.sleep(900);await ev(quick);await ev("Object.assign(I.burner,{placed:true,x:400,y:640,lit:true});Object.assign(I.t0,{v:20,ww:16});A.in.water+=16;A.in.ethanol+=4");
await D(await sh('t0'),[470,600],{hold:500,up:false});ok('20% ethanol, cold: no fire',!await ev('!!boom'));{const a=await sh('rackA');await g.p.drag(await g.at(470,600),await g.at(...a))}
await ev("Object.assign(I.t1,{v:20});A.in.ethanol+=20");{const b0=await ev(bal);await D(await bar('rackA'),[470,600],{hold:600});ok('rack with ethanol near the flame: boom',await ev('!!boom'));await until("$('teacher').open",6000);ok('total right after the boom',await ev(bal)==b0,b0+await ev(bal));await ev("$('tB').click()");await p.sleep(300)}
// dropping a rack with tubes
await p.send('Page.reload');await p.sleep(900);await ev(quick);await p.sleep(150);await D(await bar('rackA'),[700,345]);await until("S.halt",3000);ok('rack dropped from high: tubes break',await ev("TUBES.every(t=>I[t].broken)&&S.halt=='glass'"));await until("$('teacher').open",6000);await ev("$('tB').click()");await p.sleep(300);ok('three new tubes, each in its own hole',await ev("TUBES.every(t=>!I[t].broken)&&new Set(TUBES.map(t=>I[t].rk+I[t].hole)).size==3"));
// iodine on leaves that are not ready
await p.send('Page.reload');await p.sleep(900);await ev(quick);await ev("Object.assign(I.tray,{placed:true,x:150,y:620});Object.assign(I.tile,{placed:true,x:700,y:610});Object.assign(I.rinse,{placed:true,x:1030,y:630})");await p.sleep(100);
await p.drag(await g.ink(5),await g.at(600,600)).catch(()=>{});await ev("Object.assign(I.iodine,{placed:true,x:370,y:640})");await p.sleep(100);
const L=await ev("inn('tile')[0]?.id");ok('fresh leaf goes on the tile',L!=null,await say());const i=[370,545],a=await ev(`[pos('tile').x+TX(leafBy(${L}).slot),pos('tile').y-130]`);
await p.drag(await g.at(...i),await g.at(...i),{hold:700,up:false});await p.drag(await g.at(...i),await g.at(...a),{hold:1900});await p.sleep(300);
ok('iodine sits on a fresh leaf in drops',await ev(`leafBy(${L}).beads==3&&leafBy(${L}).iod==0`)&&(await say()).includes('waxy'),await say());await shot('m7-fresh');
await p.drag(await g.ink(L),await g.at(1030,610));await p.sleep(100);ok('it washes off in the cold water',await ev(`!leafBy(${L}).beads`)&&(await say()).includes('washed'),await say());
// touch
await p.send('Page.reload');await p.sleep(900);await p.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await ev("$('intro').hidden=true;$('steps').hidden=false");
const th=(t,pt)=>p.send('Input.dispatchTouchEvent',{type:t,touchPoints:pt?[{x:pt[0],y:pt[1]}]:[]}),touch=async(a,b,hold=0)=>{await th('touchStart',a);for(let k=1;k<=12;k++){await th('touchMove',[a[0]+(b[0]-a[0])*k/12,a[1]+(b[1]-a[1])*k/12]);await p.sleep(14)}await p.sleep(hold);await th('touchEnd')};
const j=await g.at(914,540);await th('touchStart',j);await th('touchEnd');await p.sleep(500);ok('touch: jar opens',await ev('!!S.lidOpen'));
let hit=0;for(const[dx,dy]of[[0,0],[15,0],[30,-4],[45,0],[55,2],[8,8],[20,-9],[40,8]]){await th('touchStart',await g.at(985+dx,662+dy));if(await ev("is('spoon')"))hit++;await th('touchEnd');await p.sleep(250)}ok('touch: spoon is easy to pick up',hit>=7,hit+' of 8');
const s0=await g.at(990,660),s1=await g.at(916,500),s2=await g.at(1024,430);await th('touchStart',s0);for(const[u,v,w]of[[s0,s1,800],[s1,s2,900]]){for(let k=1;k<=12;k++){await th('touchMove',[u[0]+(v[0]-u[0])*k/12,u[1]+(v[1]-u[1])*k/12]);await p.sleep(14)}await p.sleep(w)}await th('touchEnd');ok('touch: soda lime in the bottle',await ev('S.lime&&S.lime.length==14'));
await touch(await g.at(1180,500),await g.at(605,400));ok('touch: cloth over the plants',await ev('S.cloth.g'));
ok('no page errors',!p.errors.length,p.errors.slice(0,3));console.log(O);await p.close();process.exit(done());
