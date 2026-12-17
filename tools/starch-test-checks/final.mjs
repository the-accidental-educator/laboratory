// The final edits of 17 December 2026: honest record, evidence gate, saving, two cloths, house gravity, keyboard, screens
import {game,ok,done,quick,O} from './lib.mjs';
const start="document.querySelector('[data-p]').click();document.querySelector('[data-p]').click();document.querySelector('[data-go]').click()";
const process1="S.goggles=1;go('lab');for(const l of cutLeaves())Object.assign(l,{boiled:1,chl:0,rinsed:true,iod:1,drops:3,where:'tile',slot:cutLeaves().indexOf(l)});$('snap').click()";
let g=await game({}),{ev,p,say,card,until,shot,D}=g;const day=async h=>{await ev(`wait(${h})`);await until('!S.busy')};
// the record says what really happened
await ev(start);await ev('S.cloth={g:true,v:false}');await day(24);ok('only the covered plant lost starch',await ev('S.leaves[0].base<.5&&S.leaves[12].base==1'));
await ev("S.cloth.g=false;cutLeaf(S.leaves[0])");ok('a leaf with old starch is not the No light leaf',await ev("missing().includes('No light')"));await ev(process1);
ok('record: 1 day, only a little starch',await ev("S.rec['No light'].story=='1 day in the dark'&&S.rec['No light'].res=='little'"),await ev("JSON.stringify(S.rec['No light'])"));
ok('no conclusion from one leaf',(await card()).includes('cannot draw a conclusion'),await card());await shot('f1-evidence');
// closed bottle without soda lime: a little starch, once
await ev("go('house');S.leaves.forEach(l=>{l.base=0;l.log=[]});S.leaves.find(l=>l.spot==SPOTS[5]).bottle={lime:false,seal:N(),t:N()};0");await day(24);const b5="S.leaves.find(l=>l.spot==SPOTS[5]).base";ok('closed bottle, no soda lime: a little starch',await ev(b5)==.3,await ev(b5));await day(24);ok('and it is used up later',await ev(b5)<.01,await ev(b5));
ok('the day ends at 16:00',await ev('S.hour')==16);
// refresh keeps the work, restart asks first
await p.sleep(1200);const before=await ev("JSON.stringify([S.day,cutLeaves().length,Object.keys(S.rec),S.leaves.map(l=>[l.id,l.base,SPOTS.indexOf(l.spot),!!l.bottle])])");await g.refresh();await p.sleep(1000);ok('refresh keeps everything',await ev("JSON.stringify([S.day,cutLeaves().length,Object.keys(S.rec),S.leaves.map(l=>[l.id,l.base,SPOTS.indexOf(l.spot),!!l.bottle])])")==before,await say());
await ev("$('restart').click()");ok('restart asks first',await ev("$('sure').open&&cutLeaves().length==1"));await ev("$('sureNo').click()");ok('keep working',await ev("cutLeaves().length==1"));await ev("$('restart').click();$('sureYes').click()");await p.sleep(1000);ok('start again clears',await ev("cutLeaves().length==0&&!$('intro').hidden"));
// gravity in the house: scissors let go in the air
await ev(start);await p.drag(await g.at(1145,655),await g.at(1000,120));const t=await ev("new Promise(r=>{const a=N(),h=fallen&&(650-fallen.y)/CM/100;if(!fallen)return r(null);(function f(){fallen&&!fallen.down?requestAnimationFrame(f):r([N()-a,Math.sqrt(2*h/9.81)])})()})");ok('scissors fall at 9.81 m/s²',t&&Math.abs(t[0]-t[1])<.06,JSON.stringify(t));await until('!fallen',3000);ok('and go back to their place',await ev('!fallen'));
// a second finger cannot take over
ok('second finger is ignored',await ev(`(()=>{const el=$('house');el.setPointerCapture=()=>{};const s=document.querySelector('[data-d=scissors] rect'),b=s.getBoundingClientRect(),f=(t,i,x,y,e)=>e.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x,clientY:y,bubbles:true}));f('pointerdown',1,b.x+30,b.y+30,s);const x=drag.x;f('pointermove',2,200,400,el);f('pointerup',2,200,400,el);const r=drag&&drag.x==x;delete el.setPointerCapture;f('pointercancel',1,0,0,el);return r&&!drag})()`));
// Esc on the teacher's message
await ev(quick);await p.click(700,60);await ev("teacher('glass',50)");await p.sleep(400);const key=async(k,sh=0)=>{const c={' ':32,Escape:27,n:78,ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39}[k];for(const type of['rawKeyDown','keyUp'])await p.send('Input.dispatchKeyEvent',{type,key:k,code:k==' '?'Space':k,windowsVirtualKeyCode:c,modifiers:sh?8:0});await p.sleep(45)};
await key('Escape');await key('Escape');await p.sleep(200);ok('Esc never locks the lab',await ev("!$('teacher').open==!S.halt"));if(await ev("$('teacher').open"))await ev("$('tB').click()");
// wrong and right message for a green leaf with iodine
await ev("(()=>{const l=cutLeaves()[0];Object.assign(l,{boiled:1,chl:1,iod:1,drops:3,where:'tile',slot:0});$('snap').click()})()");ok('green leaf with iodine: helpful message',(await say()).includes('still green'),await say());
// boiling ethanol
ok('ethanol stops at 78 °C',await ev("(()=>{Object.assign(I.beaker,{placed:true,x:640,y:640,v:200,temp:96});Object.assign(I.t0,{v:20,ww:0,on:'beaker'});for(let i=0;i<600;i++){I.beaker.temp=96;tick(1/60)}return Math.abs(I.t0.temp-78)<.1})()"),await ev('I.t0.temp'));
// keyboard only: cloth on and off, soda lime jar, snip, then the lab
await p.send('Page.reload');await p.sleep(900);await ev(start+";$('stage').focus()");
const name=()=>ev("$('hand').textContent"),to=async n=>{for(let i=0;i<40;i++){await key('n');if((await name()).startsWith(n))return true}console.log('NO PLACE',n,await ev("places().map(p=>p.name).join()"));return false},carry=async(a,b)=>{await to(a);await key(' ');await to(b);await key(' ');await p.sleep(120)};
await carry('Black cloth','Green leaf 7');await carry('Black cloth','Variegated leaf 1');ok('keys: both cloths on',await ev('S.cloth.g&&S.cloth.v'),await say());await shot('f2-keys');await day(48);
await carry('Cloth on the green','Away');await carry('Cloth on the var','Away');ok('keys: cloths off',await ev('!anyCloth()'),await say());await p.sleep(600);
await carry('Scissors','Green leaf 4');ok('keys: leaf snipped',await ev("cutLeaves().length==1&&cutLeaves()[0].label=='No light'"),await say());
await to('Soda lime');await key(' ');await p.sleep(400);await to('Lab spoon');await key(' ');await to('Inside');await p.sleep(700);ok('keys: spoon full',await ev('sp&&sp.full'));await to('Mouth');await p.sleep(900);await key(' ');ok('keys: soda lime in the bottle',await ev('!!S.lime'),await say());await p.sleep(900);
await carry('Filled bottle','Green leaf 5');await carry('Cork','Green leaf 5');ok('keys: bottle closed',await ev('S.leaves.some(l=>airtight(l))'),await say());
await carry('Scissors','End of the tape');await carry('Black tape','Green leaf 2');ok('keys: tape on',await ev('S.leaves.some(l=>l.patches.some(p=>p.on))'),await say());
await ev("S.goggles=1;go('lab');$('stage').focus()");await carry('Tripod','The bench');ok('keys: tripod on the bench',await ev('I.tripod.placed'));await carry('Beaker','Top of the tripod');await p.sleep(300);ok('keys: beaker on the tripod',await ev("I.beaker.on=='tripod'&&!S.halt"),await say());
await to('Water');await key(' ');await to('Beaker');await until('I.beaker.v>120',6000);await key('Escape');ok('keys: water poured',await ev('I.beaker.v>120'),await ev('I.beaker.v'));ok('Esc puts the jug back',await ev('!drag&&!I.water.placed'));
ok('no page errors',!p.errors.length,p.errors.slice(0,3));await p.close();
// screens: nothing wider than the window, tray and tile easy to grab
for(const[w,h]of[[1024,768],[768,1024],[844,390],[390,844]]){g=await game({w,h});({ev,p}=g);await ev(start);await p.sleep(300);ok(`${w}x${h} fits the window`,await ev('document.documentElement.scrollWidth<=innerWidth&&$("stage").clientWidth<=innerWidth&&$("panel").clientHeight>100'),await ev('[document.documentElement.scrollWidth,$("stage").clientWidth,$("stage").clientHeight,$("panel").clientHeight]'));await p.shot(O+`f-${w}-house.png`);if(w>390)ok(`${w}x${h} clock covers no tool`,await ev("(()=>{const c=$('time').getBoundingClientRect();return [...document.querySelectorAll('#hMain [data-d]')].every(e=>{const r=e.getBoundingClientRect();return r.left>c.right||r.right<c.left||r.top>c.bottom||r.bottom<c.top})})()"));await ev(quick);await p.sleep(300);await p.shot(O+`f-${w}-lab.png`);
 if(w==1024){const s=await ev("['tray','tile'].map(k=>document.querySelector(`[data-d=\"item:${k}\"]`).getBoundingClientRect().height)");ok('shelf tray and tile at least 24 px tall',s.every(v=>v>=24),s)}await p.close()}
console.log(O);process.exit(done());
