// Checks the teacher character. Run: node check.mjs (needs Node 22+ and Google Chrome)
import {readFileSync} from 'node:fs';import {open} from '../tools/starch-test-checks/cdp.mjs';import {ok,done,quick} from '../tools/starch-test-checks/lib.mjs';
const at=f=>readFileSync(new URL(f,import.meta.url),'utf8');
ok('simulation is the original plus one line',at('index.html').replace('<script src="teacher.js"></script>\n','')==at('../starch-test/index.html'));
const p=await open(new URL('index.html',import.meta.url).href),{ev,sleep}=p,face=()=>ev("$('stage').dataset.drop||''"),pic=id=>ev(`$('${id}').dataset.pose`);
const key=async k=>{for(const type of['keyDown','keyUp'])await p.send('Input.dispatchKeyEvent',{type,key:k,code:k,windowsVirtualKeyCode:k=='Enter'?13:27,text:k=='Enter'&&type=='keyDown'?'\r':undefined})};
ok('welcome opens',await ev("$('welcome').open&&$('talkH').textContent.includes('Welcome')"));
await key('Enter');ok('Enter goes to page 2',await ev("$('talkH').textContent.includes('starch')"),await ev("$('talkH').textContent"));
await key('Enter');await key('Enter');await sleep(300);ok('then the predictions, with the panel open',await ev("!$('welcome').open&&!document.body.classList.contains('wide')&&!!document.querySelector('#intro [data-go]')"));
await ev("document.querySelector('[data-go]').click()");ok('then the experiment',await ev("S.started==1&&!$('steps').hidden")&&await pic('face')=='smile');
await ev("say('Take the cloth off first.',1)");await sleep(700);ok('a mistake brings the teacher down',await face()=='careful'&&await ev("(()=>{const d=$('drop').getBoundingClientRect(),s=$('say').getBoundingClientRect(),m=$('stage').getBoundingClientRect();return Math.abs(d.top-m.top)<2&&d.right<=s.left})()"));
await ev("say('Take the cloth off first.',1)");ok('only one teacher at a time',await ev("getComputedStyle($('face')).visibility")=='hidden');ok('the same mistake again gets a raised eyebrow',await face()=='doubt');
await sleep(4300);ok('the teacher leaves but the message stays',await face()==''&&await ev("$('say').textContent")=='Take the cloth off first.');
const seen=[];for(let i=0;i<4;i++){await ev("say('Take the bottle off first. Drag it away from the plant, then snip the stalk.',1)");await sleep(800);
  seen.push(await ev(`(()=>{const d=$('drop').getBoundingClientRect(),s=$('say').getBoundingClientRect(),m=$('stage').getBoundingClientRect(),w=$('stage').dataset.from,e=w=='right'?d.right-m.right:d[w]-m[w];return w+(Math.abs(e)<4&&(d.right<=s.left||d.left>=s.right)&&s.left>=m.left&&s.right<=m.right&&s.top>=m.top&&s.bottom<=m.bottom?'':' BAD '+JSON.stringify([d,s,m]))})()`));await ev("say('ok')");await sleep(350)}
ok('comes from all four sides, flat on the edge, bubble clear of the face',seen.slice().sort().join()=='bottom,left,right,top',seen);
await ev("say('x',1)");await sleep(1100);await ev("$('stage').dispatchEvent(new PointerEvent('pointerdown'))");ok('moves away when the student carries on',await face()=='');
ok('eyes blink',await ev("(async()=>{const e=$('face').querySelector('.lids');let a=0,b=1;for(let i=0;i<500;i++){const o=+getComputedStyle(e).opacity;a=Math.max(a,o);b=Math.min(b,o);await new Promise(r=>setTimeout(r,10))}return a==1&&b==0})()"));
await ev("say('x',1);say('Good.')");ok('good news sends the teacher away',await face()=='');
await ev(quick);await sleep(100);ok('lab panel face',(await pic('face'))=='smile');
await ev("explode(null,600,500)");await sleep(1300);ok('soot after the blast, from below, with ducks and stars going round',await face()=='soot'&&await ev("$('stage').dataset.from=='bottom'&&$('drop').querySelectorAll('.orbit svg').length==6")&&await ev("(async()=>{const o=$('drop').querySelector('.orbit'),a=o.getBoundingClientRect().x;await new Promise(r=>setTimeout(r,200));return Math.abs(o.getBoundingClientRect().x-a)>1})()"));
await sleep(2300);ok('soot on the teacher box, and only there',await ev("$('teacher').open")&&await pic('tPic')=='soot'&&await face()=='');
await ev("$('tB').click()");await sleep(200);ok('carry on after the accident',await ev("!S.halt&&!$('teacher').open"));
await ev("smash('beaker',400,600)");await ev("teacher('glass')");await sleep(1200);ok('shocked face for broken glass',await pic('tPic')=='shock'&&await face()=='');await ev("$('tB').click()");
for(let i=0;i<40&&await ev("!!S.halt");i++)await sleep(50);ok('the accident is over before saving',await ev("!S.halt"));await ev("keep()");await p.send('Page.reload');await sleep(1000);ok('no second welcome after a refresh',await ev("!$('welcome')&&S.scene=='lab'"));
await ev("forget()");await p.send('Page.reload');await sleep(1000);await key('Escape');await sleep(300);ok('Esc skips the welcome',await ev("!$('welcome').open&&!!document.querySelector('[data-go]')"));
ok('every picture loads',await ev("Promise.all(['wave','think','excited','careful','doubt','shock','panic','soot','smile','goggles','focus','thumbs','proud','puzzled'].flatMap(k=>['','-b',k=='focus'?'':'-m',k=='wave'?'-h':''].map(x=>k+x)).map(k=>{const i=new Image;i.src='img/'+k+'.webp';return i.decode()})).then(()=>true,()=>false)"));
await p.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await p.send('Page.reload');await sleep(1000);await ev("$('welcome').close()");await sleep(200);await ev("document.querySelector('[data-go]').click();say('x',1)");await sleep(200);ok('keeps still for people who turn animation off',await face()!=''&&await ev("document.getAnimations().filter(a=>a.effect.target?.closest('.fig')).length==0"),await ev("document.getAnimations().length"));
ok('no page errors',!p.errors.length,p.errors);await p.close();process.exit(done()?1:0);
