import {game,ok,done,bal} from './lib.mjs';
const w=+(process.argv[2]||1400),h=+(process.argv[3]||850),g=await game({w,h}),{D,ev,leaf,until,sh,shot,say,card}=g;
await g.intro();
const S=[1145,655];
await D([1180,500],[605,400]);ok('first cloth covers only the green plant',await ev('S.cloth.g&&!S.cloth.v'),await say());await D([1180,500],[188,500]);ok('second cloth covers the other plant',await ev('S.cloth.g&&S.cloth.v'),await say());await ev("$('w48').click()");await until('!S.busy');await shot('n1-cloth');
ok('destarched',await ev("S.leaves.every(l=>l.base<.02)"));
await D([605,400],[1180,520]);await D([188,520],[1180,520]);await g.p.sleep(500);await D(S,await leaf(6));ok('step 3 next',(await card()).includes('Step 3'),await card());
await D(S,[845,662]);await D([915,716],await leaf(1));ok('tape on',(await card()).includes('Step 4'),await card());
// soda lime: the jar opens, the spoon scoops
await g.p.click(...await g.at(914,540));await g.p.sleep(500);const a=await g.at(990,660),b=await g.at(916,500);await g.p.drag(a,b,{hold:500,up:false});ok('jar open and spoon full',await ev("lidK>.8&&sp.full"),await ev('[lidK,sp]'));await shot('n2-jar');
await g.p.drag(b,await g.at(1024,430));await until('!!S.lime',3000);ok('spoon was at the mouth of the bottle when the soda lime fell',await ev('Math.hypot(sp.x-MOUTH[0],sp.y-MOUTH[1])<8'));ok('lime in bottle',await ev('!!S.lime'),await say());await g.p.sleep(900);await g.p.click(...await g.at(914,540));await until('lidK==0',3000);ok('jar closed again',await ev('lidK<.05'),await ev('lidK'));
await D([1024,500],await leaf(4));await D([682,668],await leaf(4));await g.p.sleep(6500);
await D([1024,500],await leaf(5));await g.p.sleep(900);await shot('n3-bottles');ok('step 8 next',(await card()).includes('Step 8'),await card());
await ev("$('w24').click()");await until('!S.busy');ok('sun done',await ev('S.sunDone'),await say());
await D(S,await leaf(1));ok('tape must come off first',(await say()).includes('Peel')&&await ev("S.leaves.some(l=>l.spot==SPOTS[1])"),await say());{const b=await ev("(()=>{const r=document.querySelector('[data-d^=patch]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");await g.p.drag(b,await g.at(900,330))}await D(S,await leaf(1));ok('lists what is missing',(await card()).includes('Still to snip'),await card());
for(const i of[4,5]){await D(S,await leaf(i));ok('bottle must come off first '+i,(await say()).includes('bottle off')&&await ev(`S.leaves.some(l=>l.spot==SPOTS[${i}])`),await say());await D(await leaf(i),[900,330]);ok('bottle is off '+i,await ev(`!S.leaves.find(l=>l.spot==SPOTS[${i}]).bottle`),await say());await g.p.sleep(700)}
for(const i of [4,5,12,3])await D(S,await leaf(i));ok('six leaves, house complete',(await card()).includes('ready'),await card());
await g.p.sleep(900);await shot('n4-cut');
await ev("$('toLab').click()");await D(await sh('tray'),[160,620]);ok('goggles needed',await ev('!I.tray.placed'));await ev("$('gog').click()");
const start=await ev(bal);
await D(await sh('tray'),[150,620]);await D(await sh('tripod'),[400,640]);await D(await sh('burner'),[400,620]);await D(await sh('beaker'),[400,480]);await g.p.sleep(400);
ok('bench set',(await card()).includes('Step 3'),await card()+await ev('JSON.stringify(Object.keys(I).map(k=>[k,I[k].placed,I[k].on]))'));
const bx=await ev('I.tripod.x');const j=await sh('water');await D(j,[bx,400],{hold:700,up:false});await shot('n5-pour');await until('I.beaker.v>=195');await g.up(bx,400);const v0=await ev('I.beaker.v');ok('jug fell as beaker rose',await ev('I.water.v<230&&I.beaker.v>190&&I.beaker.v<240'),v0);
const br=[await ev('I.burner.x'),await ev('I.burner.y-12')];await g.p.click(...await g.at(...br));await until('I.beaker.temp>93',30000);
const ids=await ev("S.leaves.filter(l=>l.where=='tray').map(l=>l.id)");
for(const id of ids)await g.p.drag(await g.ink(id),await g.at(bx-20,440));
ok('all six in beaker',await ev("inn('beaker').length")==6,await ev("S.leaves.filter(l=>l.num).map(l=>l.where).join()"));
await until("inn('beaker').every(l=>l.boiled==1)");await shot('n6-boil');await g.p.click(...await g.at(...br));ok('flame off',await ev('!I.burner.lit'));
for(const t of[0,1,2]){const q=await sh('t'+t);await D(await sh('ethanol'),[q[0],120],{hold:300,up:false});if(!await until(`I.t${t}.v>=19`))console.log(await ev("JSON.stringify({drag,a:I.ethanol.a,v:I.ethanol.v,tg:target(),say:$('say').textContent,air:A.air.length,halt:S.halt,ph:document.visibilityState})"));if(t==0)await shot('n7-ethanol');await g.up(q[0],120);await g.p.sleep(120)}
ok('ethanol 19 to 24 ml in each',await ev("TUBES.every(t=>I[t].v>=19&&I[t].v<24)"),await ev("TUBES.map(t=>I[t].v)"));
for(const l of ids)await g.p.drag(await g.ink(l),await g.at(150,620)); // clear the beaker first
for(const t of[0,1,2])await D(await sh('t'+t),[bx,430]);ok('three tubes in the water',await ev("TUBES.every(t=>I[t].on=='beaker')"),await say());await shot('n8-tubes');
for(let i=0;i<6;i++){const q=await ev(`pos('t${i/2|0}').x`);await g.p.drag(await g.ink(ids[i]),await g.at(q,370))}
ok('two leaves in each tube',await ev("TUBES.every(t=>inn(t).length==2)"),await ev("S.leaves.filter(l=>l.num).map(l=>l.where).join()"));
await g.p.sleep(3500);await shot('n9-green');await until("cutLeaves().every(l=>l.chl==0)",30000);ok('temp after extraction',await ev('I.beaker.temp>50'),await ev('I.beaker.temp'));
await D(await sh('rinse'),[620,640]);await D(await sh('tile'),[900,620]);await g.p.sleep(300);const rx=await ev('I.rinse.x'),tx=await ev('I.tile.x');
for(const id of ids){await g.p.drag(await g.ink(id),await g.at(rx,615));await g.p.drag(await g.ink(id),await g.at(tx,600))}
ok('all rinsed on tile',await ev("inn('tile').length==6&&inn('tile').every(l=>l.rinsed)"),await say());await shot('n10-tile');
await D(await sh('iodine'),[1180,640]);await g.p.sleep(300);const ix=await ev('I.iodine.x'),iy=await ev('I.iodine.y');ok('iodine bottle on bench',await ev('I.iodine.placed'),await say());
// one leaf after another with the dropper, dipping when it is empty
let dips=0;const pq=await g.at(ix,iy-95);let cur=pq;await g.p.drag(pq,pq,{up:false,hold:700});ok('dropper filled',await ev('D.n')==8,await ev('D.n'));
const mv=async(x,y)=>{const n=await g.at(x,y);for(let i=1;i<=8;i++){await g.p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:cur[0]+(n[0]-cur[0])*i/8,y:cur[1]+(n[1]-cur[1])*i/8,button:'left',buttons:1});await g.p.sleep(10)}cur=n};
for(const id of ids){for(let k=0;k<3;k++){const[s,y]=await ev(`(()=>{const l=leafBy(${id});return [TX(l.slot)+pos('tile').x,pos('tile').y-130]})()`);await mv(s,y);await g.p.sleep(1500);if(dips==0)await shot('n11-drops');if(await ev(`leafBy(${id}).drops>=3`))break;ok('empty dropper message',(await say()).includes('empty'),await say()+await ev('D.n'));dips++;await mv(ix,iy-95);await g.p.sleep(700)}}
ok('had to refill twice',dips==2,dips);await g.up(ix,iy-95);await until("inn('tile').every(l=>l.iod==1)",6000);
await ev("$('snap').click()");await g.p.sleep(500);await shot('n12-result');
ok('results',await ev("Object.keys(S.rec).length==6&&S.rec['No light'].res=='no'&&S.rec['Black tape'].res=='part'&&S.rec['No CO₂'].res=='no'&&S.rec['Open bottle'].res=='yes'&&S.rec['Variegated'].res=='part'&&S.rec['Sunlight'].res=='yes'"),await ev('JSON.stringify(Object.entries(S.rec).map(([k,r])=>[k,r.res]))'));
for(const a of[0,1,2]){ok('question '+(a+1),(await card()).includes('Evidence '+(a+1)),await card());await ev(`document.querySelector('[data-q="${a}"]').click()`);if(a==1)await shot('n13-quiz');await ev("$('nx').click()")}
ok('finished',(await card()).includes('Your evidence supports'),await card());await ev('compare()');await g.p.sleep(200);await shot('n14-compare');
console.log('ledger',start,await ev(bal));ok('no liquid lost or made',start==await ev(bal));ok('no page errors',!g.p.errors.length,g.p.errors.slice(0,3));
await g.p.close();process.exit(done())
