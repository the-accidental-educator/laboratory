import {game,ok,done,bal,quick} from './lib.mjs';
const g=await game({}),{D,ev,until,sh,shot,say,card,p}=g;
const fresh=async(set='')=>{await p.send('Page.reload');await p.sleep(900);await ev(quick);await ev(`(()=>{for(const[k,x]of[['tray',150],['tripod',400],['burner',400]])Object.assign(I[k],{placed:true,x,y:k=='burner'?636:k=='tray'?620:644});Object.assign(I.beaker,{placed:true,on:'tripod'});A.in.water+=200;I.beaker.v=200;I.beaker.temp=95;${set}})()`);await p.sleep(120)};
const call=async(n,k,b)=>{const t=await until("$('teacher').open",6000);ok(n+': teacher is called',t&&(await ev("S.done&&S.halt"))==k,await ev('S.halt')+await say());ok(n+': no liquid lost',await ev(bal)==b,await ev(bal)+b)};
const clear=async()=>{await ev("$('tB').click()");await p.sleep(250)};
const E=k=>ev(bal);
// 1 ethanol bottle near the lit burner
await fresh('I.burner.lit=true;I.beaker.on=null;I.beaker.placed=false;I.tripod.placed=false');let b=await E();await D(await sh('ethanol'),[470,560],{hold:250,up:false});await p.sleep(250);await shot('a1-boom');ok('ethanol bottle near flame: boom',await ev('!!boom&&!I.burner.lit'),await say());await g.up(470,560);await call('bottle boom','boom',b);await shot('a2-teacher');await clear();ok('new bottle, leaves kept',await ev("!I.ethanol.broken&&I.ethanol.v==250&&inn('tray').length==6"));ok('bottle boom: total right after redo',await ev(bal)==b,await ev(bal));
// 2 test tube with ethanol near the flame
await fresh('I.burner.lit=true;I.beaker.on=null;I.beaker.placed=false;I.tripod.placed=false;I.t1.v=20;I.ethanol.v-=20');b=await E();await D(await sh('t1'),[440,600],{hold:300});ok('test tube near flame: boom',await ev('!!boom&&I.t1.broken&&!I.t0.broken'),await say());await call('tube boom','boom',b);await clear();ok('new tube in rack',await ev('!I.t1.broken&&I.t1.v==0'));
// 3 forgotten burner under tubes
await fresh("for(const t of TUBES){I[t].v=20;I.ethanol.v-=20;I[t].on='beaker'}I.burner.lit=true;S.leaves[0].where='t0'");b=await E();ok('forgotten burner: boom',await until('!!boom',5000));await p.sleep(200);await shot('a3-boom2');await call('water bath boom','boom',b);await clear();ok('leaf saved, other tubes fine, guide goes back',await ev("S.leaves.filter(l=>l.num).length==6&&TUBES.filter(t=>I[t].v==20).length==2"));
// 4 beaker let go over the burner, no tripod
await fresh('I.tripod.placed=false;I.beaker.on=null;I.beaker.placed=true;I.beaker.x=800;I.beaker.y=640');b=await E();await D(await sh('beaker'),[400,460]);await p.sleep(350);await shot('a4-glass');await call('beaker with no tripod','burner',b);await clear();ok('beaker replaced',await ev("!I.beaker.broken&&!I.beaker.placed&&I.beaker.v==0"));ok('guide asks for the beaker again',(await card()).includes('Bring down'),await card());
// 5 drop a test tube from a height
await fresh();b=await E();await D(await sh('t2'),[800,340]);await call('dropped tube','glass',b);await clear();
// 6 set the beaker down gently
await fresh();b=await E();await D(await sh('beaker'),[800,480]);await p.sleep(500);ok('gentle beaker does not break',await ev("!I.beaker.broken&&I.beaker.placed&&!S.halt&&I.beaker.v==200"),await say());
// 7 each other glass thing breaks when dropped, metal does not
for(const k of['water','ethanol','iodine','waste','tile','rinse']){await fresh();b=await E();await D(await sh(k),[900,335]);await call('dropped '+k,'glass',b);await clear();ok(k+' is back on the shelf',await ev(`!I.${k}.broken&&!I.${k}.placed`))}
await fresh('I.burner.placed=false');await D(await sh('burner'),[900,400]);await p.sleep(500);ok('burner does not break',await ev('I.burner.placed&&!S.halt'));
// 8 overfill the beaker
await fresh();b=await E();await D(await sh('water'),[400,390],{hold:500,up:false});await until("S.halt",8000);await shot('a5-overflow');await call('overflow','water',b);await g.up(400,390);await clear();ok('beaker kept after mopping',await ev('I.beaker.v>200&&I.beaker.v<=220'),await ev('I.beaker.v'));
// 9 overfill a tube
await fresh();b=await E();{const q=await sh('t0');await D(await sh('ethanol'),[q[0],120],{hold:500,up:false});await until('S.halt',8000);await call('ethanol overflow','ethanol',b);await g.up(q[0],120);await clear()}
// 10 empty a used tube into the waste bottle
await fresh("Object.assign(I.waste,{placed:true,x:900,y:640});I.t0.v=20;I.t0.green=1;I.ethanol.v-=20");b=await E();await D(await sh('t0'),[900,500],{hold:600,up:false});await shot('a6-waste');await until('I.t0.v==0');await g.up(900,500);await p.sleep(300);ok('waste bottle filled and green',await ev('I.waste.v>19.8&&I.waste.green>.9'),await ev('[I.waste.v,I.waste.green]'));ok('waste: total right',await ev(bal)==b,await ev(bal));
// 11 spilled ethanol beside a flame
await fresh('I.burner.lit=true');b=await E();await D(await sh('ethanol'),[620,340]);ok('broken ethanol bottle near flame: boom',await until('!!boom',2000),await say());await call('ethanol fire','boom',b);await clear();
// 12 wrong order is caught
await fresh("Object.assign(I.tile,{placed:true,x:900,y:620})");await p.drag(await g.ink(0),await g.at(800,600));ok('green leaf on tile: warned',(await say()).includes('green'),await say());
// 13 house: 1 day of dark is not enough; open bottle with lime; early sun
await p.send('Page.reload');await p.sleep(900);await ev("$('intro').hidden=true;$('steps').hidden=false;S.cloth={g:true,v:true};wait(24)");await until('!S.busy');ok('1 day of dark is not enough',(await say()).includes('not enough')&&await ev('S.leaves[0].base>.3'));await ev('wait(24)');await until('!S.busy');ok('2 x 1 day is enough',await ev('S.leaves.every(l=>l.base<.02)'));
await ev("S.cloth={g:false,v:false};S.leaves[0].bottle={lime:newLime(),seal:0,t:0};wait(24)");await until('!S.busy');ok('open soda lime bottle makes starch',await ev('S.leaves[0].base==1')&&(await say()).includes('left open'),await say());ok('guide returns to step 1',(await card()).includes('Step 1'),await card());
ok('no page errors',!p.errors.length,p.errors.slice(0,3));await p.close();process.exit(done());
