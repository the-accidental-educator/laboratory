// One check for each problem a teacher reported on 16 December 2026
import {game,ok,done,quick,O} from './lib.mjs';
const g=await game({}),{D,ev,until,sh,shot,say,card,leaf,p}=g;
const zoom="!!document.querySelector('#zc')",S=[1145,655];
// goggles without any leaves, straight from the welcome page
await ev("$('tLab').click()");await D(await sh('tripod'),[400,640]);ok('no goggles: told where the button is',(await say()).includes('Put on goggles'));
ok('goggles button is there with no leaves',await ev("!!$('gog')&&$('gog').getBoundingClientRect().width>0"));await shot('r1-noleaves');
await ev("$('side').click()");await p.sleep(700);const wide=await ev("$('stage').clientWidth==innerWidth&&getComputedStyle($('panel')).visibility=='hidden'");ok('side panel hides',wide,await ev("$('stage').clientWidth"));await shot('r2-hidden');
await D(await sh('tripod'),[400,640]);await p.sleep(400);ok('panel comes back when goggles are needed',await ev("$('stage').clientWidth<innerWidth"));
await ev("$('gog').click()");await D(await sh('tripod'),[400,640]);await p.sleep(200);ok('equipment works with no leaves',await ev('I.tripod.placed'));
// house: tape
await ev("$('tHouse').click();for(const l of S.leaves)l.base=0");await p.sleep(200);
await D(S,[845,662]);await D([915,716],await leaf(1));await p.sleep(150);ok('tape: no close-up',await ev("S.leaves[1].patches.length==1")&&!await ev(zoom));
// spoon
await p.click(...await g.at(914,540));await p.sleep(500);
await p.drag(await g.at(990,660),await g.at(700,640),{hold:300});ok('spoon away from the jar mouth stays empty',!await ev('!!S.lime'));await p.sleep(500);
await p.drag(await g.at(990,660),await g.at(916,500),{hold:600,up:false});ok('spoon fills in the jar',await ev('sp.full'));await p.drag(await g.at(916,500),await g.at(700,400),{hold:300});await p.sleep(400);ok('full spoon let go away from the bottle: bottle empty',!await ev('!!S.lime'));
await p.drag(await g.at(990,660),await g.at(916,500),{hold:600,up:false});await p.drag(await g.at(916,500),await g.at(1024,400),{hold:150,up:false});await shot('r3-spoon');await until('!!S.lime',3000);await p.sleep(170);await shot('r4-pour');await g.up(1024,400);await p.sleep(1600);
ok('pellets rest on the bottom, none overlapping',await ev("S.lime.every(p=>p.y<-150&&p.y>=-183)&&S.lime.every((p,i)=>S.lime.every((q,j)=>i==j||Math.hypot(p.x-q.x,p.y-q.y)>8))"),await ev("S.lime.map(p=>[R(p.x),R(p.y)]).join(' ')"));ok('soda lime: no close-up',!await ev(zoom));await shot('r5-filled');
// bottle on a leaf
await D([1024,500],await leaf(4));await p.sleep(450);await shot('r6-turn');ok('bottle on leaf: close-up',await ev(zoom));await p.sleep(2300);await shot('r7-rolled');
ok('sideways bottle: pellets rest on the lower side, packed from the neck, no gaps',await ev("(()=>{const y=S.leaves[4].bottle.lime.map(p=>p.y).sort((a,b)=>b-a);return y[0]>-45&&y.every((v,i)=>!i||y[i-1]-v<11.5)&&S.leaves[4].bottle.lime.every(p=>p.x<0)})()"),await ev("S.leaves[4].bottle.lime.map(p=>[R(p.x),R(p.y)]).join(' ')"));
ok('upright bottle: pellets fall to the neck',await ev("(()=>{const L=newLime();stepLime(L,Math.PI,false,2);const base=L.every(p=>p.y<-150);stepLime(L,.02,true,3);return base&&L.every(p=>p.y>-75)})()"));
await until('!'+zoom,4000);ok('close-up ends',!await ev(zoom));
await D([682,668],await leaf(4));await p.sleep(300);ok('cork: no close-up',await ev('!!S.leaves[4].bottle.seal')&&!await ev(zoom));await p.sleep(4500);await shot('r8-corked');
// tape and glass
await D(S,[845,662]);await D([915,716],await leaf(4));await p.sleep(100);ok('tape cannot go into a bottle',await ev("S.leaves[4].patches.length==0&&S.pieces.length==1")&&(await say()).includes('glass'),await say());ok('tape on bottle: no close-up',!await ev(zoom));
await D([915,716],[1024,520]);await p.sleep(100);ok('tape cannot lie in the empty bottle',await ev("S.pieces.length==1&&S.pieces[0].x==915"));
// cold water and green ethanol
await p.send('Page.reload');await p.sleep(900);await ev(quick);
await ev(`(()=>{const a=S.leaves.filter(l=>l.num);a.forEach(l=>{l.boiled=1;l.chl=0});Object.assign(I.tray,{placed:true,x:150,y:620});Object.assign(I.rinse,{placed:true,x:700,y:630})})()`);await p.sleep(100);
for(const i of await ev("S.leaves.filter(l=>l.num).map(l=>l.id)"))await p.drag(await g.ink(i),await g.at(700,620));await p.sleep(100);
ok('six leaves in the cold water',await ev("inn('rinse').length==6&&inn('rinse').every(l=>l.rinsed)"),await ev("inn('rinse').length"));await shot('r9-rinse');
for(const i of await ev("inn('rinse').map(l=>l.id).reverse()"))await p.drag(await g.ink(i),await g.at(150,620));ok('all six can be taken out again',await ev("inn('tray').length")==6);
const green=n=>ev(`(()=>{const a=S.leaves.filter(l=>l.num);a.forEach(l=>{l.where='tray';l.chl=1});Object.assign(I.beaker,{placed:true,x:400,y:640,v:200,temp:95});I.t0.v=20;I.t0.green=0;I.t0.on='beaker';
 for(let r=0;r<${n};r+=2){const b=a.slice(r,Math.min(r+2,${n}));b.forEach(l=>l.where='t0');for(let i=0;i<1500;i++){I.beaker.temp=95;tick(1/60)}b.forEach(l=>l.where='tray')}return [I.t0.green,mixCol(I.t0)]})()`);
const c=[];for(const n of[1,2,4,6]){c.push(await green(n));await p.sleep(80);await shot('r10-green'+n)}ok('more leaves, darker ethanol',c.every((q,i)=>!i||q[0]>c[i-1][0]+.5),JSON.stringify(c));console.log(JSON.stringify(c));
ok('fresh ethanol makes it paler',await ev("(()=>{const g=I.t0.green;fill('t0',{v:10,green:0,k:'ethanol'});A.in.ethanol+=10;return I.t0.green<g*.7})()"));
ok('no page errors',!p.errors.length,p.errors.slice(0,3));console.log(O);await p.close();process.exit(done());
