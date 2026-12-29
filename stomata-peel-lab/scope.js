// MADE BY make-scope.mjs from the library's approved microscope. Do not change it here.
// Scope({say, change}) -> the microscope. stage (an svg group), view (the round picture) and controls (light and diaphragm) are put on the page by the lab.
const Scope=HOOK=>{const LAB={};
// Lab engine, part 1: items, what holds what, falling, standing, breaking and puddles.
// Rules work from what an item can do (its card in library/equipment/<item>/card.json), never from which item it is.
// Every drawing uses the same frame: 40 units = 1 cm, the item's bottom centre at x 430, y 1042.
(function(L){
const CM=40;
Object.assign(L,{CM,G:9.81*100*CM,BREAK:1.53*100*CM,ROOM:25,W:3300,items:[],puddles:[],bits:[],
  calm:matchMedia('(prefers-reduced-motion:reduce)').matches,say(){},$:id=>document.getElementById(id)});
// G: 4000 units = 1 m. BREAK: a hard landing for sounds; what breaks, and above which speed, is on each card
const A=L.A=(i,name)=>i&&i.card.abilities?.[name];
L.name=i=>i.card.kind.replace('-',' ');
L.keepIn=x=>Math.max(220,Math.min(L.W-220,x));

L.add=(card,p,x,more={})=>{const i={card,p,el:L.$(p+'-item'),x,home:x,up:card.stands?.bench_up??0,ang:0,parent:null,place:-1,ml:card.start?.ml||0,eth:card.start?.ethanol||0,T:L.ROOM,...more};L.items.push(i);return i};
L.kids=c=>L.items.filter(o=>o.parent==c&&!o.broken);
L.placeOf=i=>A(i.parent,'contains').places[i.place];
L.where=i=>{ // where an item's bottom centre is in the scene, how far it leans, and how much it is squashed by leaning towards or away from us
  if(!i.parent)return{x:i.x,up:i.up,ang:i.lying?-90:i.ang,squash:1};
  const w=L.where(i.parent),pl=L.placeOf(i),pv=i.parent.card.pivot||[430,1042],a=w.ang*Math.PI/180,dx=pl.x-pv[0],dy=pl.y-pv[1]; // a tilted holder turns what it holds
  return{x:w.x-430+pv[0]+dx*Math.cos(a)-dy*Math.sin(a),up:w.up+pv[1]+dx*Math.sin(a)+dy*Math.cos(a)-1042,ang:w.ang+pl.ang,squash:pl.rise||1}}; // shortcut: a tube leaning towards the back is filled as if it leaned only its side-on angle (about 0.3 ml off)
L.toWorld=(i,p)=>{ // a point of an item's drawing, in the scene
  const w=L.where(i),pv=i.parent?[430,1042]:i.card.pivot||[430,1042],a=w.ang*Math.PI/180,dx=p[0]-pv[0],dy=(p[1]-pv[1])*w.squash;
  return[w.x-430+pv[0]+dx*Math.cos(a)-dy*Math.sin(a),w.up+pv[1]+dx*Math.sin(a)+dy*Math.cos(a)]};

const onTop=i=>A(i,'contains')?.on_top; // a tile: things stand on it, in front of it
L.front=i=>{if(!onTop(i))return;const f=document.activeElement==i.el;L.$('free-layer').before(i.el);if(f)i.el.focus();L.kids(i).forEach(L.front)}; // in front of the other tiles, with the ones on it
L.draw=i=>{ // move an item's drawing (and its back part, if it has one) to where it is
  const w=L.where(i);if(i.parent){i.x=w.x;i.up=w.up}
  if(i.drawSelf)return i.drawSelf(w);
  let t;
  if(i.parent&&A(i.parent,'contains').nested){const pl=L.placeOf(i);t=`translate(${pl.x-430} ${pl.y-1042}) rotate(${pl.ang} 430 1042)`+(pl.depth?` translate(0 ${1042*(1-pl.depth)}) scale(1 ${pl.depth})`:'')}
  else if(i.inside){const c=L.where(i.inside);t=`translate(${w.x-c.x} ${w.up-c.up})`+(w.ang?` rotate(${w.ang} ${i.card.pivot||[430,1042]})`:'')} // drawn inside the glass it is coming out of
  else t=`translate(${w.x-430} ${w.up})`+(i.lying?` rotate(-90 ${(A(i,'needsSupport')||A(i,'liesFlat')).lying_pivot})`:w.ang?` rotate(${w.ang} ${i.card.pivot||[430,1042]})`:'');
  for(const e of[i.el,...document.querySelectorAll(`[data-part="${i.p}"]`)])e.setAttribute('transform',t);
  const sh=L.$(i.p+'-shadow'),stacked=onTop(i)&&onTop(i.parent);if(sh)sh.style.display=!stacked&&!i.held&&!i.lying&&(i.parent?!i.parent.held:i.up==i.card.stands.bench_up)?'':'none'};
L.layer=i=>{
  if(onTop(i))return L.front(i); // a held item's drawing goes where its holder's card says (inside a beaker's glass, behind the rack's front); free ones in front
  const c=i.parent&&A(i.parent,'contains'),key=c?c.before&&c.before.replace('{p}',i.parent.p):i.layered&&'free-layer';
  if(!key||i.layered==key)return;i.layered=key;
  const f=document.activeElement==i.el;L.$(key).before(i.el);
  if(c&&c.places.some(p=>p.z!=null))for(const o of L.kids(i.parent).sort((a,b)=>(L.placeOf(a).z??0)-(L.placeOf(b).z??0)))if(o.layered==key)L.$(key).before(o.el); // back ones first
  if(f)i.el.focus()};

// Putting things down: into the nearest free place that accepts it, otherwise onto the bench
const inside=L.inside=(c,i)=>{for(let o=c;o;o=o.parent)if(o==i)return true;return false};
L.findPlace=i=>{
  let best=null,far=1e9;
  for(const c of L.items){
    const k=A(c,'contains');if(!k||L.covered?.(c)||c.broken||c.held||c.lying||!k.accepts.includes(i.card.kind)||inside(c,i))continue;
    const w=L.where(c);if(k.capture_x<0||Math.abs(i.x-w.x)>k.capture_x)continue; // a holder only takes a tube by clipping on
    k.places.forEach((pl,n)=>{
      if(L.items.some(o=>o!=i&&o.parent==c&&o.place==n&&!o.broken))return;
      const x=w.x-430+pl.x,up=w.up+pl.y-1042,d=k.in_order?Math.abs(i.x-w.x)+n:Math.abs(i.x-x); // in_order: the next free place, so things spread round
      if(i.up<=up+k.capture_above&&d<far){far=d;best={c,n,x,up}}})}
  return best};
L.attach=(i,c,n)=>{if(i.inside)L.outOf(i);i.parent=c;i.place=n;i.lying=false;i.target=null;L.layer(i);L.onMove(i)};
L.detach=i=>{if(!i.parent)return;const w=L.where(i),c=i.parent;i.x=w.x;i.up=w.up;i.parent=null;i.place=-1;L.layer(i);L.onMove(i);L.onMove(c)};
// Taking a tube out of a beaker: it slides out along the line it leans on, so it never crosses the glass; above the rim it is free
L.liftOut=(i,by=i)=>{ // by: what the hand moves (the tube itself, or the holder gripping it)
  const c=i.parent,k=c&&A(c,'contains');if(!k?.nested){L.detach(i);L.front(i);return}
  const a=L.where(i).ang;L.detach(i);by.inside=c;by.a0=a;by.ang=a;by.start={x:by.x,up:by.up};
  by.home=by.el.nextSibling;by.homeIn=by.el.parentNode;by.wasL=by.layered;L.$(k.before.replace('{p}',c.p)).before(by.el);by.layered='inside'};
L.outOf=by=>{by.inside=null;by.homeIn.insertBefore(by.el,by.home);by.layered=by.wasL};
L.keepInside=(by,t=by)=>{ // after the hand moves: it slides up along its lean as far as the hand has lifted
  const c=by.inside;if(!c)return;
  const r=by.a0*Math.PI/180,u=[Math.sin(r),-Math.cos(r)],s=Math.max(0,by.start.up-by.up)/Math.cos(r); // only pulling up lifts it; pushing down or sideways does nothing
  by.ang=by.a0;by.x=by.start.x+u[0]*s;by.up=by.start.up+u[1]*s;
  if(1042+L.where(t).up<L.where(c).up+A(c,'holdsLiquid').mouth[1])L.outOf(by); // its bottom is above the rim: free
  L.onMove(t)};
L.onMove=i=>{}; // the liquid rules redraw water when something moves (set in liquid.js)
L.letGo=i=>{i.held=false;i.speed=0;i.from=i.up;i.target=L.findPlace(i);if(!i.target)L.makeRoom(i)};
L.putInto=(i,spot)=>{L.detach(i);i.x=spot.x;i.up=spot.up;i.from=spot.up;i.speed=0;i.held=false;L.attach(i,spot.c,spot.n)}; // gently, as the keyboard does

L.fall=(i,dt)=>{
  if(i.held||i.hover||i.broken||i.parent||!i.card.stands)return false; // hover: held still in the hand over something (a dropper)
  const floor=i.target?i.target.up:i.card.stands.bench_up,gx=i.target?i.target.x:i.goal;
  if(gx==null&&i.up==floor&&(i.lying||!A(i,'needsSupport')&&!A(i,'liesFlat')))return false;
  if(gx!=null){i.x+=(gx-i.x)*(L.calm?1:Math.min(1,dt*12));if(Math.abs(gx-i.x)<1){i.x=gx;if(!i.target)i.goal=null}}
  if(i.up<floor&&!L.calm){i.speed=(i.speed||0)+L.G*dt;i.up=Math.min(floor,i.up+i.speed*dt);if(i.up<floor)return true}
  i.up=floor; // landed (or it was just under the place and rises into it)
  const v=Math.sqrt(2*L.G*Math.max(0,floor-i.from));i.from=floor;i.speed=0;
  if(L.hit(i,v))return true;
  if(i.target){const t=i.target;if(t.c.broken||L.items.some(o=>o!=i&&o.parent==t.c&&o.place==t.n&&!o.broken))L.letGo(i); // the place was taken while it was on its way
    else if(Math.abs(t.x-i.x)<1)L.attach(i,t.c,t.n);return true}
  if(A(i,'needsSupport')&&!i.lying)L.tipOver(i);
  if(A(i,'liesFlat')&&!i.lying)L.layFlat(i);
  return gx!=null};
L.hit=(i,v)=>{ // it lands at speed v, and so does whatever stands on it: each breaks above the speed on its own card
  if(onTop(i))for(const o of L.kids(i))L.hit(o,v);
  if(!(v>A(i,'breaks')?.above_m_per_s*100*CM))return false;
  L.shatter(i);return true};
L.layFlat=i=>{const r=A(i,'liesFlat').lying_reach;i.lying=true;i.x=Math.max(220+r[0],Math.min(L.W-r[1]-20,i.x));L.layer(i)}; // all of it on the bench
L.tipOver=i=>{
  i.lying=true;L.layer(i);
  if(i.ml>.05){L.puddle(i.x+A(i,'needsSupport').mouth_when_lying,i.ml,i.eth);i.ml=i.iod=i.eth=0;L.redraw?.(i)}
  L.say('The '+L.name(i)+' fell over! It cannot stand on its own: put it in a rack.')};

// Making room: things that slide move aside so they never stand inside each other
L.makeRoom=g=>{
  g.goal=null;if(g.broken||g.held||g.parent||!g.card.slides)return;
  const R=g.card.room,no=L.items.filter(o=>o!=g&&o.card.room&&!o.parent&&!o.held&&!o.broken&&!o.lying&&!o.target).map(o=>[o.x-o.card.room.left-R.right,o.x+o.card.room.right+R.left]);
  const ok=[g.x,...no.flat()].filter(x=>x==L.keepIn(x)&&no.every(([a,b])=>x<=a||x>=b));
  if(ok.length)g.goal=ok.sort((a,b)=>Math.abs(a-g.x)-Math.abs(b-g.x))[0]};

// Puddles: water on the bench. Puddles close together join and grow
L.puddle=(x,ml,eth=0)=>{ // eth: ml of ethanol in it
  const scene=L.$('scene');let p=L.puddles.find(p=>Math.abs(p.x-x)<120);
  if(!p){p={x,ml:0,eth:0,el:document.createElementNS(scene.namespaceURI,'g')};p.el.setAttribute('class','puddle');scene.insertBefore(p.el,scene.querySelector(':scope>.tripod')||scene.querySelector(':scope>#shelf')?.nextSibling);L.puddles.push(p)}
  p.ml+=ml;p.eth+=eth;const r=30+14*Math.sqrt(p.ml),y=1042+60+8;p.el.style.transformOrigin=p.x+'px '+y+'px';
  p.el.innerHTML='<path transform="translate('+p.x+' '+y+') scale('+r/100+' '+Math.min(r,230)/620+')" d="M-100 4C-104 -30 -60 -32 -30 -52C10 -70 40 -44 70 -40C112 -30 108 14 84 30C56 60 20 40 -14 58C-60 70 -98 44 -100 4Z" fill="'+(p.eth>p.ml/2?'#C3E2FB':'#8ACBEC')+'" opacity=".75"/><path transform="translate('+(p.x-r*.2)+' '+(y-4)+') scale('+r/170+' '+Math.min(r,230)/1300+')" d="M-70 0C-60 -40 10 -50 60 -30C20 -30 -40 -20 -70 0Z" fill="#F2FBFF" opacity=".9"/>'};

// Breaking: pieces fly and settle; the water makes a puddle; anything inside falls out
L.shatter=g=>{
  const b=A(g,'breaks')||A(g,'bursts'),scene=L.$('scene'),NS=scene.namespaceURI,rnd=(a,c)=>a+Math.random()*(c-a),[main,light,dark]=b.colours||['#A5C5D2','#F4FAFC','#5F8A9E'],[wide,high]=b.spread,w=L.where(g);
  for(const o of L.kids(g)){L.detach(o);o.from=o.up;o.speed=0}
  g.broken=true;g.el.style.display='none';L.stopStream?.(g);
  const mess=document.createElementNS(NS,'g');mess.setAttribute('class','mess');scene.append(mess);g.mess=mess;
  if(g.ml>=.5)L.puddle(w.x,g.ml,g.eth);g.ml=g.iod=g.eth=0;
  for(let i=0;i<b.pieces;i++){
    const s=b.piece_size*rnd(24,i<8?105:62),n=i%3?3:4,p=[];
    for(let j=0;j<n;j++){const a=j/n*6.283+rnd(-.5,.5);p.push([(s*Math.cos(a)*rnd(.5,1)).toFixed(1),(s*Math.sin(a)*rnd(.5,1)).toFixed(1)])}
    const el=document.createElementNS(NS,'g'),mid=(+p[0][0]+ +p[1][0])/4+' '+(+p[0][1]+ +p[1][1])/4;
    el.innerHTML='<path d="M'+p.join('L')+'Z" fill="'+main+'" opacity=".92"/><path d="M'+p[0]+'L'+p[1]+'L'+mid+'Z" fill="'+light+'"/><path d="M'+p[1]+'L'+p[2]+'L'+mid+'Z" fill="'+dark+'" opacity=".75"/>';
    mess.append(el);const px=rnd(-1,1);
    L.bits.push({el,x:w.x+px*wide,y:1042+60-rnd(0,high),vx:px*rnd(200,700),vy:rnd(-900,300),turn:rnd(0,360),spin:rnd(-700,700),floor:1042+60+rnd(-22,44),hops:0})}
  L.say('The '+(g.card.material=='glass'?'glass':L.name(g))+' broke! Do not touch it. Tell your teacher.')};
L.renew=g=>{ // after an accident only what was lost is replaced: the pieces are swept up and a new one stands where it started
  if(g.mess){for(const b of L.bits)if(g.mess.contains(b.el))b.done=true;g.mess.remove();g.mess=null}
  Object.assign(g,{broken:false,held:false,hover:null,lying:false,parent:null,place:-1,target:null,inside:null,goal:null,ang:0,x:g.home,up:g.card.stands?.bench_up??0,ml:g.card.start?.ml||0,eth:g.card.start?.ethanol||0,iod:0,T:L.ROOM,speed:0});
  g.from=g.up;g.el.style.display='';L.layer(g);L.redraw?.(g);L.say('A new '+L.name(g)+' is on the bench. It is safe again: do that step once more.')};
L.moveBits=dt=>{
  let busy=false;
  for(const b of L.bits){
    if(b.done)continue;busy=true;
    b.vy+=L.G/6*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.turn+=b.spin*dt; // slower than real, so the eye can follow it
    if(L.calm||b.y>=b.floor){b.y=b.floor;b.vy*=-.25;b.vx*=.5;b.spin*=.4;b.done=L.calm||b.hops++>1}
    b.el.setAttribute('transform','translate('+b.x+' '+b.y+') scale(1 '+(b.hops||b.done?.5:1)+') rotate('+b.turn+')')}
  return busy};
})(LAB);
// Light through a microscope. Works from the numbers on a card (abilities.magnifies), never from an item's name. Lengths in mm.
const Optics={
 total:(m,o)=>m.eyepiece*o,
 view:(m,o)=>m.field_number_mm/o, // width of the round view on the slide
 // how wide a point looks (mm on the slide) when it is dz away from focus. open: diaphragm as a share of the lens NA; closing it keeps more depth sharp
 blur(m,o,dz,open=1){const L=m.lenses[o],na=L.NA*Math.min(1,Math.max(.25,open));return 2*Math.max(0,Math.abs(dz)-L.depth_of_field_um/2000)*Math.tan(Math.asin(na/(L.immersion_index||1)))},
 // light reaching the eye, next to the ×4 lens with the diaphragm fully matched: goes with (NA / magnification) squared
 light(m,o,open=1){const g=x=>m.lenses[x].NA/x;return(g(o)/g(4))**2*Math.min(1,open)**2},
 // room left between lens and slide when the stage is z above focus (0 or less: touching)
 room:(m,o,z)=>m.lenses[o].working_distance_mm-z,
};
// Lab engine: microscopes. Any item whose card has `magnifies` looks at any item whose card has `viewable` and that carries a specimen.
// A specimen is {name, layers:[{h, paint(x)}]}: h = its height on the slide (mm), paint draws it in mm, the right way up, on a canvas centred under the lens.
(function(L){
const M=L.mag=i=>i.card.abilities.magnifies;
const TOP=L.STAGE_TOP=1.5; // how far the stage rises past focus: a guess (the manual gives no number). Less than the ×10 lens's room, as the manual says
const OFF={4:0,10:.012,40:-.018,100:-.03}; // changing lens keeps focus nearly right: how nearly is a guess
const PUSH=.03,WAIT=700; // the lens touches: a warning first. It cracks only if the stage is still pushed up (mm) after this long (ms)
L.scope=i=>Object.assign(i,{lens:4,z:-10,lamp:false,bright:.5,open:.75,sx:0,sy:0,touch:null});
L.slideOn=i=>L.kids(i).find(o=>L.A(o,'viewable'));
L.off=(i,h=0)=>i.z+OFF[i.lens]+(L.slideOn(i)?.lift||0)+h; // mm out of focus for something h above the glass
const room=(i,o=i.lens,z=i.z)=>{const s=L.slideOn(i);return Optics.room(M(i),o,z+(s?(s.lift||0)+(L.beadTop?.(s)||0):-1.37))}; // no slide: 1.2 + 0.17 mm more room (standard slide and cover glass, Nikon E100 manual)
const dips=(i,o)=>{const s=L.slideOn(i);if(!s||!L.beadTop?.(s))return false;L.say('The ×'+o+' lens would dip into the drop. Take the slide off and put a cover slip on.');return true};
L.tooClose=i=>room(i)<=0;
L.turnLens=(i,o)=>{if(room(i,o)<=0){if(dips(i,o))return false;L.say('No room for the ×'+o+' lens: lower the stage first.');return false}i.lens=o;i.touch=null;return true};
L.turnFocus=(i,mm,now=performance.now())=>{
  const f=M(i).focus,to=Math.max(TOP-f.travel_mm,Math.min(TOP,i.z+mm)),s=L.slideOn(i);
  if(mm<0)i.touch=null;
  if(mm>0&&room(i,i.lens,to)<=0){
    i.z+=Math.max(0,room(i));if(dips(i,i.lens))return;
    if(!i.touch){i.touch={t:now,mm:0};L.say('Stop! The ×'+i.lens+' lens is touching the slide. Turn the knob the other way.');return}
    if(now-i.touch.t>WAIT)i.touch.mm+=mm;
    if(i.touch.mm>PUSH&&!s.cracked){s.cracked=true;L.say('The slide cracked: the lens pressed on it. Do not touch the glass. Tell your teacher, then take a new slide.')}
    return}
  i.z=to};
L.moveSlide=(i,dx,dy)=>{if(!L.slideOn(i))return;i.sx=Math.max(-12,Math.min(12,i.sx+dx));i.sy=Math.max(-8,Math.min(8,i.sy+dy))};
L.look=i=>{ // what the eye sees
  const m=M(i),s=L.slideOn(i),v=i.lamp?(Optics.light(m,i.lens,i.open)/.5625*i.bright*2)**(1/2.2):0; // the eye does not see half the light as half as bright
  return{view:Optics.view(m,i.lens),total:Optics.total(m,i.lens),dim:Math.max(0,1-v),glare:Math.min(.6,Math.max(0,v-1)),strength:i.open<=.75?1:1-(i.open-.75)*1.6, // open too far: washed out (by eye)
    layers:s?s.specimen.layers.map(l=>({...l,blur:Optics.blur(m,i.lens,L.off(i,l.h),i.open)})):[],cracked:!!s?.cracked}};
L.sharp=i=>{const v=L.look(i);return v.dim<.75&&v.layers.some(l=>l.blur/v.view<.012)}; // a point no wider than about 1% of the view looks sharp (by eye)
})(LAB);

const part=h=>{const b=document.createElement('div');b.innerHTML=h;return b.firstElementChild},SPECIMENS={current:{name:'',mark:'#8DB57A',layers:[]}};
const HOLD=part("<svg xmlns=\"http://www.w3.org/2000/svg\"><g id=\"mscene\"><g id=\"scope-item\">\n<!-- 40 units = 1 cm. Sizes from the Nikon ECLIPSE E100 dimensional diagram (brochure 2CE-MRTK-5): 37.8 cm tall, base 23.7 cm, stage top 19.0 cm, small knob centre 6.3 cm. x = 4 mm - 44, y = 1042 - 4 mm. Not a copy of any brand. Light from the top left. -->\n<!-- Moving parts: #stage-set (up and down, 88 units = 22 mm), #slide, #nosepiece (three places: which lens is in which place), #coarse .dial, #fine .dial, #diaphragm, #lamp-light, #switch. -->\n<style>\n#scope-item{--h:#FFFFFF;--l:#F8F5EE;--m:#E9E3D6;--s:#CFC6B5;--d:#B5AB99}\n.h{fill:var(--h)}.l{fill:var(--l)}.m{fill:var(--m)}.s{fill:var(--s)}.d{fill:var(--d)}\n#scope-item text{font:700 25px system-ui,Arial,sans-serif;fill:#fff;text-anchor:middle}\n</style>\n<defs>\n<filter id=\"b3\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feGaussianBlur stdDeviation=\"4\"/></filter>\n<filter id=\"b9\" x=\"-20%\" y=\"-60%\" width=\"140%\" height=\"220%\"><feGaussianBlur stdDeviation=\"11\"/></filter>\n<linearGradient id=\"beam\" x1=\"0\" y1=\"1\" x2=\"0\" y2=\"0\"><stop offset=\"0\" stop-color=\"#FFF6C8\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#FFF6C8\" stop-opacity=\".25\"/></linearGradient>\n<path id=\"arm\" d=\"M-32 966V150C-32 96 -8 62 40 40L300 -72C322 -81 346 -84 372 -84H850C872 -84 880 -76 868 -70L812 -50L536 62C516 68 500 73 470 76C330 94 262 158 262 280V600C262 690 330 704 430 720L772 772C826 782 846 812 858 860L884 966Z\"/>\n<clipPath id=\"cA\"><use href=\"#arm\"/></clipPath>\n<clipPath id=\"cT\"><circle cx=\"0\" cy=\"0\" r=\"205\"/></clipPath>\n<path id=\"plinth\" d=\"M-44 960C-44 940 -26 928 0 928H850C886 928 904 942 904 962V1046C904 1070 890 1082 864 1082H-6C-30 1082 -44 1070 -44 1048Z\"/>\n<clipPath id=\"cP\"><use href=\"#plinth\"/></clipPath>\n<path id=\"head\" d=\"M386 -84V-128C386 -146 394 -158 412 -168L640 -300C668 -316 690 -322 720 -322H848C868 -322 880 -314 890 -298L992 -122C1002 -104 994 -84 970 -84Z\"/>\n<clipPath id=\"cH\"><use href=\"#head\"/></clipPath>\n<!-- lenses: the top is the screw seat at 0,0; the tip is 45 mm less the working distance below it (4x: 20 mm, 10x: 38.3 mm, 40x: 44.4 mm) -->\n<g id=\"collar\"><path d=\"M-46 -9H46V27H-46Z\" fill=\"#B4C4CE\"/><path d=\"M-36 -9H-14V27H-36Z\" fill=\"#F7FBFD\"/><path d=\"M18 -9H46V27H18Z\" fill=\"#7D95A4\"/><path d=\"M-41 0V22M-31 0V22M-21 0V22M-11 0V22M-1 0V22M9 0V22M19 0V22M29 0V22M39 0V22\" stroke=\"#587182\" stroke-width=\"2.500\"/><path d=\"M-46 -9H46V-4H-46Z\" fill=\"#10161C\"/></g>\n<g id=\"lens4\"><use href=\"#collar\"/><path d=\"M-44 27H44V66L38 72H-38L-44 66Z\" fill=\"#2B3540\"/><path d=\"M-34 27H-18V66L-15.5 72H-29.4L-34 66Z\" fill=\"#6B7C8A\"/><path d=\"M18 27H44V66L38 72H15.5L18 66Z\" fill=\"#161D25\"/><path d=\"M-44 52H44V61H-44Z\" fill=\"#D8343A\"/><path d=\"M-34 72H34L30 80H-30Z\" fill=\"#B4C4CE\"/><path d=\"M13.6 72H34L30 80H12.0Z\" fill=\"#7D95A4\"/><text x=\"0\" y=\"49\" style=\"font:700 25px system-ui,Arial,sans-serif;fill:#fff;text-anchor:middle\">4×</text></g>\n<g id=\"lens10\"><use href=\"#collar\"/><path d=\"M-44 27H44V104L30 132H-30L-44 104Z\" fill=\"#2B3540\"/><path d=\"M-34 27H-18V104L-12.3 132H-23.2L-34 104Z\" fill=\"#6B7C8A\"/><path d=\"M18 27H44V104L30 132H12.3L18 104Z\" fill=\"#161D25\"/><path d=\"M-44 90H44V99H-44Z\" fill=\"#FFC22E\"/><path d=\"M-26 132H26L24 153H-24Z\" fill=\"#B4C4CE\"/><path d=\"M10.4 132H26L24 153H9.6Z\" fill=\"#7D95A4\"/><text x=\"0\" y=\"68\" style=\"font:700 25px system-ui,Arial,sans-serif;fill:#fff;text-anchor:middle\">10×</text></g>\n<g id=\"lens40\"><use href=\"#collar\"/><path d=\"M-44 27H44V116L27 152H-27L-44 116Z\" fill=\"#2B3540\"/><path d=\"M-34 27H-18V116L-11.0 152H-20.9L-34 116Z\" fill=\"#6B7C8A\"/><path d=\"M18 27H44V116L27 152H11.0L18 116Z\" fill=\"#161D25\"/><path d=\"M-44 102H44V111H-44Z\" fill=\"#5CC3F2\"/><path d=\"M-23 152H23L15 177.6H-15Z\" fill=\"#B4C4CE\"/><path d=\"M9.2 152H23L15 177.6H6.0Z\" fill=\"#7D95A4\"/><text x=\"0\" y=\"76\" style=\"font:700 25px system-ui,Arial,sans-serif;fill:#fff;text-anchor:middle\">40×</text></g>\n<g id=\"lens100\"><use href=\"#collar\"/><path d=\"M-44 27H44V116L27 152H-27L-44 116Z\" fill=\"#2B3540\"/><path d=\"M-34 27H-18V116L-11.0 152H-20.9L-34 116Z\" fill=\"#6B7C8A\"/><path d=\"M18 27H44V116L27 152H11.0L18 116Z\" fill=\"#161D25\"/><path d=\"M-44 102H44V111H-44Z\" fill=\"#F4F6F8\"/><path d=\"M-23 152H23L15 179.1H-15Z\" fill=\"#B4C4CE\"/><path d=\"M9.2 152H23L15 179.1H6.0Z\" fill=\"#7D95A4\"/><text x=\"0\" y=\"70\" style=\"font:700 24px system-ui,Arial,sans-serif;fill:#fff;text-anchor:middle\">100×</text><text x=\"0\" y=\"95\" style=\"font:700 20px system-ui,Arial,sans-serif;fill:#fff;text-anchor:middle\">OIL</text></g>\n</defs>\n\n<g id=\"shadow\"><ellipse cx=\"462\" cy=\"1078\" rx=\"500\" ry=\"38\" fill=\"#46687C\" opacity=\".5\" filter=\"url(#b9)\"/><path d=\"M-40 1052H908L896 1092H-26Z\" fill=\"#22384A\" opacity=\".65\" filter=\"url(#b3)\"/></g>\n\n<g id=\"base\">\n<use href=\"#plinth\" class=\"m\"/>\n<g clip-path=\"url(#cP)\"><path class=\"l\" d=\"M-60 920H920V968H-60Z\"/><path class=\"h\" d=\"M-20 936H560L540 944H-26Z\"/><path class=\"s\" d=\"M640 968H920V1090H600Z\"/><path class=\"d\" d=\"M800 968H920V1090H770Z\"/><path class=\"s\" d=\"M-60 1052H920V1090H-60Z\"/><path class=\"d\" d=\"M560 1052H920V1090H560Z\"/><path class=\"m\" d=\"M882 976H894V1050H882Z\"/></g>\n<path d=\"M20 1080H130V1092H20ZM730 1080H840V1092H730Z\" fill=\"#161D25\"/>\n</g>\n\n<g id=\"arm-and-body\">\n<use href=\"#arm\" class=\"m\"/>\n<g clip-path=\"url(#cA)\">\n<path class=\"l\" d=\"M-40 980V150C-40 80 0 46 50 26L320 -96H900V-56H372C346 -56 330 -52 310 -44L70 60C36 76 20 104 20 150V980Z\"/>\n<path class=\"h\" d=\"M-14 900V156C-14 116 0 90 34 72L250 -22L256 -12L46 84C14 98 2 122 2 156V900Z\"/>\n<path class=\"s\" d=\"M176 980V270C176 130 280 60 470 34L540 14L840 -96H900V90H470L262 300V640L300 690L820 760L900 980Z\"/>\n<path class=\"d\" d=\"M222 700V280C222 150 310 84 470 58L536 30L842 -80H900V100H470L280 300V690Z\"/>\n<path class=\"m\" d=\"M176 980V800C176 716 220 690 300 690L440 712L790 766C830 776 846 812 858 860L890 980Z\"/>\n<path class=\"l\" d=\"M300 690L440 712L790 766C812 772 826 784 836 800L440 742C330 726 230 716 200 800C204 730 240 686 300 690Z\"/>\n<path class=\"s\" d=\"M640 980L700 772L790 766L900 800V980Z\"/><path class=\"d\" d=\"M790 980L800 790L900 800V980Z\"/>\n<path d=\"M176 928H900V980H176Z\" class=\"d\" opacity=\".45\"/>\n</g>\n</g>\n\n<g id=\"lamp\">\n<path d=\"M508 716H716V776C716 806 508 806 508 776Z\" fill=\"#2B3540\"/><path d=\"M526 716H566V794C546 791 530 787 526 782Z\" fill=\"#556473\"/><path d=\"M650 716H716V776C716 788 690 794 650 797Z\" fill=\"#161D25\"/>\n<ellipse cx=\"612\" cy=\"716\" rx=\"104\" ry=\"19\" fill=\"#556473\"/><ellipse cx=\"612\" cy=\"716\" rx=\"82\" ry=\"14\" fill=\"#10161C\"/>\n<ellipse cx=\"612\" cy=\"717\" rx=\"70\" ry=\"11\" fill=\"#C9DFE8\"/><path d=\"M548 716A70 11 0 0 1 612 706L596 727A70 11 0 0 1 548 716Z\" fill=\"#fff\"/>\n<g id=\"lamp-light\"><ellipse cx=\"612\" cy=\"717\" rx=\"70\" ry=\"11\" fill=\"#FFF8D6\"/><path d=\"M546 717L586 436H638L678 717A66 10 0 0 1 546 717Z\" fill=\"url(#beam)\"/></g>\n</g>\n<g id=\"switch\"><rect x=\"600\" y=\"838\" width=\"76\" height=\"38\" rx=\"9\" fill=\"#161D25\"/><rect x=\"606\" y=\"843\" width=\"34\" height=\"28\" rx=\"6\" fill=\"#556473\"/><rect x=\"640\" y=\"843\" width=\"30\" height=\"28\" rx=\"6\" fill=\"#2B3540\"/><circle cx=\"702\" cy=\"857\" r=\"7\" fill=\"#7CE08A\"/></g>\n\n<g id=\"stage-set\">\n<g id=\"carrier\"><path d=\"M250 330H400V600C400 616 392 624 376 624H250Z\" fill=\"#2B3540\"/><path d=\"M250 330H282V624H250Z\" fill=\"#161D25\"/><path d=\"M290 340H312V612H290Z\" fill=\"#556473\"/><path d=\"M360 330H400V600C400 616 392 624 376 624H360Z\" fill=\"#161D25\"/></g>\n<g id=\"condenser\"><path d=\"M500 372H724V408H500Z\" fill=\"#3B4853\"/><path d=\"M524 408H700L668 446H556Z\" fill=\"#2B3540\"/><path d=\"M516 372H556V408H574L584 446H556L524 408H516Z\" fill=\"#6B7C8A\"/><path d=\"M654 372H724V408H700L668 446H640Z\" fill=\"#161D25\"/>\n<g id=\"diaphragm\"><path d=\"M676 420H772V430H676Z\" fill=\"#B4C4CE\"/><path d=\"M676 420H772V423H676Z\" fill=\"#F7FBFD\"/><circle cx=\"780\" cy=\"425\" r=\"13\" fill=\"#2B3540\"/><circle cx=\"776\" cy=\"421\" r=\"5\" fill=\"#B9C8D4\"/></g></g>\n<g id=\"slide-knobs\"><path d=\"M820 390H836V480H820Z\" fill=\"#7D95A4\"/><rect x=\"796\" y=\"450\" width=\"64\" height=\"66\" rx=\"7\" fill=\"#2B3540\"/><rect x=\"804\" y=\"450\" width=\"14\" height=\"66\" fill=\"#6B7C8A\"/><rect x=\"840\" y=\"450\" width=\"20\" height=\"66\" rx=\"7\" fill=\"#161D25\"/><rect x=\"804\" y=\"522\" width=\"48\" height=\"76\" rx=\"7\" fill=\"#3B4853\"/><rect x=\"811\" y=\"522\" width=\"11\" height=\"76\" fill=\"#B9C8D4\"/><rect x=\"836\" y=\"522\" width=\"16\" height=\"76\" rx=\"7\" fill=\"#161D25\"/></g>\n<g id=\"mstage\"><path d=\"M292 333H904V382C904 392 898 397 888 397H308C298 397 292 392 292 382Z\" fill=\"#2B3540\"/><path d=\"M292 333H904V342H292Z\" fill=\"#8296A5\"/><path d=\"M700 342H904V382C904 392 898 397 888 397H680Z\" fill=\"#161D25\"/><path d=\"M292 384H904C904 392 898 397 888 397H308C298 397 292 392 292 384Z\" fill=\"#10161C\"/>\n<path d=\"M330 231H872C880 231 884 234 886 240L904 334H292L314 240C316 234 322 231 330 231Z\" fill=\"#3B4853\"/><path d=\"M330 231H560L520 334H292L314 240C316 234 322 231 330 231Z\" fill=\"#556473\"/>\n<ellipse cx=\"612\" cy=\"284\" rx=\"58\" ry=\"13\" fill=\"#10161C\"/><g id=\"hole-light\"><ellipse cx=\"612\" cy=\"285\" rx=\"46\" ry=\"9\" fill=\"#FFF3B8\"/></g></g>\n<g id=\"slide\"><path d=\"M566 252H658L664 306H560Z\" fill=\"#DDF1F8\" opacity=\".62\"/><path d=\"M560 306H664V310H560Z\" fill=\"#7FA8BA\"/><path d=\"M566 252H574L569 306H560Z\" fill=\"#fff\" opacity=\".9\"/><path d=\"M590 270H634L636 292H588Z\" fill=\"#fff\" opacity=\".55\"/><ellipse id=\"specimen\" cx=\"612\" cy=\"281\" rx=\"13\" ry=\"5\" fill=\"#C06AA8\" opacity=\".85\"/></g>\n<g id=\"clip\"><path d=\"M690 238H716L728 318H700Z\" fill=\"#B4C4CE\"/><path d=\"M690 238H698L710 318H700Z\" fill=\"#F7FBFD\"/><path d=\"M700 246L656 250L654 257L702 260ZM708 300L664 299L663 306L710 313Z\" fill=\"#7D95A4\"/><circle cx=\"712\" cy=\"278\" r=\"9\" fill=\"#587182\"/><circle cx=\"710\" cy=\"276\" r=\"4\" fill=\"#F7FBFD\"/></g>\n</g>\n\n<g id=\"nosepiece\">\n<!-- one round turret, centre 612,-107, radius 205. Every lens points straight out from that centre (0, 27 and 54 degrees), so each sits square on it. Its ring leans 22 degrees. -->\n<g transform=\"translate(612 -107) rotate(-22)\"><g clip-path=\"url(#cT)\"><path d=\"M-126 130H150V210H-126Z\" fill=\"#556473\"/><path d=\"M-126 130H-62L-52 210H-126Z\" fill=\"#8296A5\"/><path d=\"M74 130H150V210H60Z\" fill=\"#2B3540\"/><path d=\"M-126 136H150V152H-126Z\" fill=\"#161D25\" opacity=\".55\"/></g></g>\n<g id=\"place-3\" transform=\"translate(777.800 13.500) rotate(-54)\"><use href=\"#lens40\"/></g>\n<g id=\"place-1\" transform=\"translate(612 98)\"><use href=\"#lens4\"/></g>\n<g id=\"place-2\" transform=\"translate(705 75.700) rotate(-27)\"><use href=\"#lens10\"/></g>\n<g transform=\"translate(612 -107) rotate(-22)\"><g transform=\"translate(-4 11)\"><rect x=\"-134\" y=\"101\" width=\"296\" height=\"31\" rx=\"7\" fill=\"#2B3540\"/><path d=\"M-127 101H155C159 101 162 104 162 108H-134C-134 104 -131 101 -127 101Z\" fill=\"#8296A5\"/><path d=\"M84 108H162V125C162 129 159 132 155 132H84Z\" fill=\"#161D25\"/><path d=\"M-120 112V127M-106 112V127M-92 112V127M-78 112V127M-64 112V127M-50 112V127M-36 112V127M-22 112V127M-8 112V127M6 112V127M20 112V127M34 112V127M48 112V127M62 112V127M76 112V127M90 112V127M104 112V127M118 112V127M132 112V127M146 112V127\" stroke=\"#6B7C8A\" stroke-width=\"4\"/></g></g>\n</g>\n\n<g id=\"head-part\">\n<path d=\"M400 -92H880V-70C880 -62 874 -58 866 -58H414C406 -58 400 -62 400 -70Z\" fill=\"#2B3540\"/><path d=\"M400 -92H880V-84H400Z\" fill=\"#556473\"/>\n<use href=\"#head\" class=\"m\"/>\n<g clip-path=\"url(#cH)\"><path class=\"l\" d=\"M380 -80V-150L640 -330H930V-292H730C700 -292 684 -286 662 -274L440 -146C426 -138 420 -128 420 -112V-80Z\"/><path class=\"h\" d=\"M420 -156L648 -288C672 -302 694 -306 724 -306H846V-298H726C698 -298 680 -293 656 -279L432 -150Z\"/><path class=\"s\" d=\"M760 -80L800 -292H894L1010 -80Z\"/><path class=\"d\" d=\"M876 -80L856 -292H894L1010 -80Z\"/><path class=\"s\" d=\"M380 -112H1010V-80H380Z\"/></g>\n</g>\n<g id=\"eyepiece\" transform=\"translate(941 -210) rotate(-30)\">\n<path d=\"M-4 -88H14C19 -88 22 -85 22 -80V80C22 85 19 88 14 88H-4Z\" fill=\"#2B3540\"/><path d=\"M-4 -88H14C19 -88 22 -85 22 -80V-52H-4Z\" fill=\"#6B7C8A\"/><path d=\"M-4 34H22V80C22 85 19 88 14 88H-4Z\" fill=\"#161D25\"/>\n<path d=\"M22 -68H42V68H22Z\" fill=\"#3B4853\"/><path d=\"M22 -58H42V-28H22Z\" fill=\"#8296A5\"/><path d=\"M22 26H42V68H22Z\" fill=\"#10161C\"/>\n<path d=\"M40 -62H62V62H40Z\" fill=\"#B4C4CE\"/><path d=\"M40 -52H62V-26H40Z\" fill=\"#F7FBFD\"/><path d=\"M40 22H62V62H40Z\" fill=\"#7D95A4\"/>\n<path d=\"M62 -52H330V52H62Z\" fill=\"#2B3540\"/><path d=\"M62 -43H330V-22H62Z\" fill=\"#6B7C8A\"/><path d=\"M62 20H330V52H62Z\" fill=\"#161D25\"/><path d=\"M62 -52H72V52H62Z\" fill=\"#10161C\" opacity=\".6\"/>\n<path d=\"M330 -47H354V47H330Z\" fill=\"#B4C4CE\"/><path d=\"M330 -39H354V-18H330Z\" fill=\"#F7FBFD\"/><path d=\"M330 17H354V47H330Z\" fill=\"#7D95A4\"/>\n<path d=\"M354 -54H440C450 -54 458 -50 458 -42V42C458 50 450 54 440 54H354Z\" fill=\"#2B3540\"/><path d=\"M354 -44H454V-24H354Z\" fill=\"#6B7C8A\"/><path d=\"M354 22H458V42C458 50 450 54 440 54H354Z\" fill=\"#161D25\"/><path d=\"M372 -54V54M388 -54V54M404 -54V54\" stroke=\"#10161C\" stroke-width=\"4\"/>\n<ellipse cx=\"458\" cy=\"0\" rx=\"11\" ry=\"45\" fill=\"#556473\"/><ellipse cx=\"460\" cy=\"0\" rx=\"7\" ry=\"33\" fill=\"#A9DDF5\"/><path d=\"M460 -33A7 33 0 0 0 454 6L462 -6Z\" fill=\"#fff\"/>\n<text x=\"210\" y=\"8\">10×</text>\n</g>\n\n<!-- two knobs, apart (owner, 23 Dec 2026). Turn .dial only, so the light stays top left. .hit: 150 units round, so it is wide enough for a finger on a phone; the two never overlap -->\n<g id=\"focus-knobs\">\n<g id=\"coarse\" transform=\"translate(112 520)\"><title>Big knob: moves the stage a lot</title><circle cx=\"16\" cy=\"18\" r=\"114\" fill=\"#5E5546\" opacity=\".4\"/><circle cx=\"3\" cy=\"4\" r=\"112\" fill=\"#161D25\"/><circle r=\"106\" fill=\"#2B3540\"/><path d=\"M-106 0A106 106 0 0 1 0 -106V-80A80 80 0 0 0 -80 0Z\" fill=\"#6B7C8A\"/>\n<g class=\"dial\"><circle r=\"107\" fill=\"none\" stroke=\"#10161C\" stroke-width=\"13\" stroke-dasharray=\"6 10.008\"/><circle cy=\"-58\" r=\"10\" fill=\"#F7FBFD\"/></g><circle r=\"80\" fill=\"#fff\" opacity=\".07\"/><path d=\"M-66 0A66 66 0 0 1 0 -66V-52A52 52 0 0 0 -52 0Z\" fill=\"#fff\" opacity=\".16\"/><circle r=\"30\" fill=\"#161D25\"/><circle cx=\"-3\" cy=\"-3\" r=\"26\" fill=\"#556473\"/><circle class=\"hit\" r=\"150\" fill=\"#fff\" fill-opacity=\"0\"/></g>\n<g id=\"fine\" transform=\"translate(316 806)\"><title>Small knob: moves the stage a tiny bit</title><circle cx=\"12\" cy=\"14\" r=\"86\" fill=\"#5E5546\" opacity=\".4\"/><circle cx=\"3\" cy=\"4\" r=\"84\" fill=\"#587182\"/><circle r=\"79\" fill=\"#B4C4CE\"/><path d=\"M-79 0A79 79 0 0 1 0 -79V-60A60 60 0 0 0 -60 0Z\" fill=\"#F7FBFD\"/><path d=\"M79 0A79 79 0 0 1 0 79V60A60 60 0 0 0 60 0Z\" fill=\"#7D95A4\"/>\n<g class=\"dial\"><circle r=\"80\" fill=\"none\" stroke=\"#587182\" stroke-width=\"9\" stroke-dasharray=\"3 5.378\"/></g><circle r=\"60\" fill=\"#DCE7EC\"/><path d=\"M42 -42A60 60 0 0 1 -42 42Z\" fill=\"#B4C4CE\"/><g class=\"dial\"><circle cy=\"-42\" r=\"8\" fill=\"#2B3540\"/></g><circle r=\"20\" fill=\"#7D95A4\"/><circle cx=\"-2\" cy=\"-2\" r=\"16\" fill=\"#F7FBFD\"/><circle class=\"hit\" r=\"150\" fill=\"#fff\" fill-opacity=\"0\"/></g>\n</g>\n</g><g id=\"current-item\" data-p=\"current\" class=\"item grab\" tabindex=\"0\" role=\"button\">\n<!-- made by make.mjs --><g><path d=\"M286 1040H590L596 1048H274Z\" fill=\"#46687C\" opacity=\".35\"/><path d=\"M280 1038L580 1038L572.5 1004L287.5 1004Z\" fill=\"#D3E9F1\" opacity=\"0.72\"/><path d=\"M280 1038L580 1038L580 1042L280 1042Z\" fill=\"#5F8A9E\"/><path d=\"M280 1038L580 1038L579.8 1037.2L280.2 1037.2Z\" fill=\"#F2FBFF\"/><path d=\"M287.3 1005L572.7 1005L572.5 1004L287.5 1004Z\" fill=\"#7FA8BA\" opacity=\"0.7\"/><path d=\"M578 1038L580 1038L572.5 1004L570.6 1004Z\" fill=\"#7FA8BA\" opacity=\"0.8\"/><path d=\"M280.1 1037.3L360.1 1037.3L363.4 1004.7L287.4 1004.7Z\" fill=\"#F8F5EE\"/><path d=\"M346.1 1037.3L360.1 1037.3L363.4 1004.7L350.1 1004.7Z\" fill=\"#E9E3D6\"/><path d=\"M280.1 1037.3L284.1 1037.3L291.2 1004.7L287.4 1004.7Z\" fill=\"#fff\"/><path d=\"M513.9 1037.3L533.9 1037.3L500.4 1005L481.4 1005Z\" fill=\"#fff\" opacity=\"0.75\"/><path d=\"M543.9 1037.3L549.9 1037.3L515.6 1005L509.9 1005Z\" fill=\"#fff\" opacity=\"0.6\"/></g>\n<ellipse cx=\"450\" cy=\"1021\" rx=\"17\" ry=\"7\" fill=\"#8DB57A\"/><text class=\"tag\" x=\"430\" y=\"985\"></text><rect class=\"zone\" x=\"270\" y=\"900\" width=\"320\" height=\"300\"/></g><g id=\"free-layer\"></g></g></svg>"),stage=HOLD.firstElementChild,view=part("<div id=\"mview\"><canvas></canvas><canvas></canvas><canvas></canvas><svg class=\"square\" viewBox=\"0 0 600 600\" aria-hidden=\"true\"><path class=\"sqd\" fill-rule=\"evenodd\" d=\"M0 0H600V600H0ZM133 133V467H467V133Z\"/><rect class=\"sq\" x=\"133\" y=\"133\" width=\"334\" height=\"334\"/></svg><svg class=\"marks\" viewBox=\"0 0 600 600\" aria-hidden=\"true\"></svg><svg id=\"crack\" viewBox=\"0 0 600 600\"><path d=\"M300 300L240 170L250 -10M300 300L420 230L610 240M300 300L330 450L300 610M300 300L170 340L-10 330M240 170L150 130M420 230L460 130M330 450L430 540\" fill=\"none\" stroke=\"#fff\" stroke-width=\"7\"/><path d=\"M304 302L244 172L254 -8M304 302L424 234L614 244M304 302L334 452L304 612M304 302L174 344L-6 334\" fill=\"none\" stroke=\"#33424E\" stroke-width=\"2.500\"/></svg><div id=\"glare\"></div><div id=\"dim\"></div></div>\n"),controls=part("<div id=\"controls\"><div id=\"facts\"></div><div class=\"row\"><label for=\"bright\">Brightness</label><input id=\"bright\" type=\"range\" min=\"5\" max=\"100\" value=\"50\"></div><div class=\"row\"><label for=\"open\">Diaphragm</label><input id=\"open\" type=\"range\" min=\"15\" max=\"110\" value=\"75\" aria-describedby=\"dh\"></div><span id=\"dh\" hidden>Left closes it, right opens it</span><div id=\"renew\" hidden></div></div>"),ROOT=[stage,view,controls];
const L=LAB,$=s=>{for(const r of ROOT){if(r.matches(s))return r;const e=r.querySelector(s);if(e)return e}return null},$$=s=>ROOT.flatMap(r=>[...r.querySelectorAll(s)]),CARDS={"microscope":{"id":"microscope","name":"School light microscope, ×4, ×10, ×40 and ×100 (oil) lenses, ×10 eyepiece","kind":"microscope","drawing":"microscope.svg","status":"approved 23 Dec 2026, drawing and working","size_cm":{"height":37.8,"base_length":23.7,"base_width":15,"stage_height":19,"stage":[15,13.4,1.6]},"sources":["Sizes, field number 18, lens NA and working distance, focus travel: Nikon ECLIPSE E100 brochure 2CE-MRTK-5 with dimensional diagram, https://downloads.microscope.healthcare.nikon.com/phase7/literature/Brochures/e100_2ce-mrtk-4.pdf (read 22 Dec 2026)","Raise the stage to its upper limit on ×10, then focus while lowering it: Nikon E100 quick guide, https://www.microscope.healthcare.nikon.com/guides/e100/en/quickguide (read 22 Dec 2026)","Diaphragm at 70 to 80% of the lens NA gives enough contrast: Nikon E100 guide, https://www.microscope.healthcare.nikon.com/guides/e100/en/page/condenserlens.html (read 22 Dec 2026)","Carry by the arm with both hands, never by the knobs, eyepiece tube or stage: Nikon E100 guide, https://www.microscope.healthcare.nikon.com/guides/e100/en/page/carrying.html (read 22 Dec 2026)","×4 and ×10 do not touch the specimen even with the stage at its upper limit (standard slide and cover glass); a high power lens can press on it. Carry by the arm with both hands, or by the arm and the bottom of the base: Nikon E100 instruction manual, https://sites.chemistry.unt.edu/~verbeck/LIMS/Manuals/E100_User.pdf (read 22 Dec 2026)","Depth of field: Florida State University Microscopy Primer, https://micro.magnet.fsu.edu/primer/anatomy/focusdepth.html (read 22 Dec 2026)","×100 oil lens, NA 1.25, working distance 0.23 mm: Nikon objective comparison, https://www.microscope.healthcare.nikon.com/products/optics/selector/comparison/-1672 (search summary, 27 Dec 2026). Its depth of field is worked out from wavelength 0.55 µm x oil index 1.515 / NA squared","Drawn by eye: one eyepiece tube (the E100 has two), three of the four lenses can be seen at a time, head and arm shape, clip, switch, knob ridges. 45 mm from lens seat to slide: measured off the diagram, a guess"],"abilities":{"magnifies":{"eyepiece":10,"field_number_mm":18,"lenses":{"4":{"NA":0.1,"working_distance_mm":25,"depth_of_field_um":15.5},"10":{"NA":0.25,"working_distance_mm":6.7,"depth_of_field_um":8.5},"40":{"NA":0.65,"working_distance_mm":0.6,"depth_of_field_um":1},"100":{"NA":1.25,"immersion_index":1.515,"working_distance_mm":0.23,"depth_of_field_um":0.55}},"focus":{"travel_mm":22,"coarse_mm_per_turn":37.7,"fine_mm_per_turn":0.2}},"contains":{"accepts":["slide"],"places":[{"x":612,"y":310,"ang":0}],"capture_x":330,"capture_above":120,"notes":"One slide, held by the clip. The place moves with the stage."}},"stands":{"bench_up":0},"slides":true,"room":{"left":480,"right":480,"notes":"The eyepiece hangs over the right side."},"material":"metal"},"slide":{"id":"microscope-slide","name":"Glass slide with cover slip","kind":"slide","drawing":"microscope-slide.svg","status":"drawing approved 23 Dec 2026 (view A); working approved 23 Dec 2026","size_cm":{"length":7.5,"width":2.5,"thickness":0.12},"sources":["Standard slide 1.2 mm thick, cover glass 0.17 mm: Nikon E100 instruction manual, p. 16 (read 22 Dec 2026)","75 x 25 mm, 0.9 to 1.1 mm thick: Corning 2947-75X25, https://ecatalog.corning.com/life-sciences/b2c/US/en/p/2947-75X25 (read 23 Dec 2026)"],"abilities":{"viewable":{},"takesSpots":{"surface":[450,1021],"half_width":70,"notes":"A drop from a dropper stays here as a bead (engine/drops.js)."},"contains":{"accepts":["cover slip"],"capture_x":90,"capture_above":20,"places":[{"x":450,"y":1040,"ang":0}],"notes":"One cover slip over the drop (engine/mount.js)."},"breaks":{"above_m_per_s":1.53,"why":"The same rule as our other glass (starch test), not a measured fact.","pieces":7,"piece_size":0.3,"spread":[90,30]}},"stands":{"bench_up":60},"slides":true,"room":{"left":155,"right":155},"material":"glass"}},scene=$('#mscene'),NS=scene.namespaceURI;L.W=2600;L.say=t=>HOOK.say(t);L.$=id=>$('#'+id);
const scope=L.scope(L.add(CARDS.microscope,'scope',1640)),slides=Object.entries(SPECIMENS).filter(([k])=>$('#'+k+'-item')).map(([k,s],n)=>L.add(CARDS.slide,k,190+360*n,{specimen:s,lift:[.06,-.09,.03][n]})); // lift: no two slides are equally thick, so each needs its own focus
const place0=scope.card.abilities.contains.places[0],Y0=place0.y,cv=[...$$('#mview canvas')];
// ---- the parts a hand can use: a name, and an area big enough for a finger
const zone=(sel,name,x,y,w,h,role='button')=>{const g=$(sel),r=document.createElementNS(NS,'rect');for(const[k,v]of Object.entries({x,y,width:w,height:h,class:'zone'}))r.setAttribute(k,v);const t=document.createElementNS(NS,'title');t.textContent=name;g.querySelector('title')?.remove();g.prepend(t);g.append(r);use(g,name,role);return g};
const use=(g,name,role)=>{g.classList.add('ctl');g.setAttribute('tabindex',0);g.setAttribute('role',role);g.setAttribute('aria-label',name)};
zone('#nosepiece','Lenses: click to turn to the next one',520,-60,440,240);zone('#switch','Lamp switch: on or off',520,705,340,320);
zone('#diaphragm','Diaphragm lever: drag it, or use the slider',490,400,300,280,'slider');zone('#slide-knobs','Slide knobs: drag to move the slide',800,400,300,290,'slider');
zone('#slide','The slide on the stage: drag it off, or press Down',480,228,420,165);
for(const[id,n]of[['coarse','Big knob: moves the stage a lot'],['fine','Small knob: moves the stage a tiny bit']])use($('#'+id),n,'slider');
// ---- drawing
let turn=0,shown='';const PLACES=[[612,98,0],[705,75.7,-27],[777.8,13.5,-54]];
scope.drawSelf=w=>$('#scope-item').setAttribute('transform',`translate(${w.x-430} ${w.up})`);
for(const s of slides)s.drawSelf=w=>{s.el.style.display=s.parent||s.broken?'none':'';s.el.setAttribute('transform',`translate(${w.x-430} ${w.up})`)};
function place(){for(const i of L.items)L.draw(i);
 const s=L.slideOn(scope),v=L.look(scope);place0.y=Y0-4*scope.z;
 $('#stage-set').setAttribute('transform',`translate(0 ${-4*scope.z})`);for(const[id,per]of[['coarse','coarse_mm_per_turn'],['fine','fine_mm_per_turn']]){$$('#'+id+' .dial').forEach(d=>d.setAttribute('transform',`rotate(${scope.z/L.mag(scope).focus[per]*360})`));aria(id,scope.z.toFixed(3),-20.5,1.5)}
 const order={4:[4,10,40],10:[10,40,100],40:[40,100,4],100:[100,4,10]}[scope.lens];PLACES.forEach(([x,y,a],n)=>{const g=$('#place-'+(n+1));g.setAttribute('transform',`rotate(${turn} 612 -107) translate(${x} ${y}) rotate(${a})`);g.firstElementChild.setAttribute('href','#lens'+order[n])});
 $('#slide').style.display=s?'':'none';if(s){$('#slide').setAttribute('transform',`translate(${-4*-scope.sy} ${-.63*scope.sx})`);$('#specimen').setAttribute('fill',s.specimen.mark)}
 $('#lamp-light').style.opacity=scope.lamp?.35+.65*scope.bright:0;$('#hole-light').style.opacity=scope.lamp?.3+.7*scope.bright:0;$('#switch circle').style.opacity=scope.lamp?1:.15;$('#switch').setAttribute('aria-pressed',scope.lamp);
 $('#lever').setAttribute('transform',`translate(${(scope.open-.75)*70} 0)`);aria('diaphragm',Math.round(scope.open*100),15,110);aria('slide-knobs',scope.sx.toFixed(2),-12,12);
 // the round view
 const key=[s?.p,s?.rev,scope.lens,scope.sx,scope.sy].join();if(key!=shown){shown=key;const W=900;cv.forEach((c,n)=>{c.width=c.height=W;const l=v.layers[n];if(!l)return;const x=c.getContext('2d'),k=W/1.5/v.view;x.translate(W/2,W/2);x.scale(-k,-k);x.translate(scope.sx,scope.sy);l.paint(x)})} // upside down and back to front, as in the real thing
 const px=$('#mview').clientWidth/v.view;cv.forEach((c,n)=>{const l=v.layers[n];c.style.filter=l?`blur(${Math.min(70,l.blur*px/4).toFixed(2)}px)`:'';c.style.opacity=v.strength});
 $('#dim').style.opacity=turn?1:v.dim;$('#glare').style.opacity=v.glare;$('#crack').style.display=v.cracked?'block':'';
 $('#facts').textContent=turn?'':!scope.lamp?'Dark: the lamp is off':`×${v.total} · the view is ${+v.view.toFixed(2)} mm wide`;
 $('#bright').value=scope.bright*100;$('#open').value=scope.open*100;
 const lost=L.items.filter(s=>s.broken||s.cracked),want=lost.map(s=>s.p).join();if($('#renew').dataset.for!=want){$('#renew').dataset.for=want;$('#renew').replaceChildren(...lost.map(s=>{const b=document.createElement('button');b.textContent=s.specimen?'New slide: '+s.specimen.name:'New '+s.card.kind;b.onclick=()=>{s.cracked=false;scope.touch=null;scope.z=Math.min(scope.z,-5);L.renew(s);wake()};return b}))}}
const aria=(id,v,a,b)=>{const g=$('#'+id);g.setAttribute('aria-valuenow',v);g.setAttribute('aria-valuemin',a);g.setAttribute('aria-valuemax',b)};
{const g=$('#diaphragm'),m=document.createElementNS(NS,'g');m.id='lever';m.append(...[...g.children].filter(e=>e.matches('path,circle')));g.insertBefore(m,g.lastElementChild)}
let last=0,on=false;function step(t){const dt=Math.min(.03,(t-last)/1000||.016);last=t;let busy=L.moveBits(dt);for(const i of L.items)if(L.fall(i,dt))busy=true;
 if(turn){turn=L.calm||turn>-1?0:turn+Math.max(1,-turn*.25);if(turn>0)turn=0;busy=true;if(!turn&&scope.said){L.say(scope.said);scope.said=''}}
 place();HOOK.change();if(busy)requestAnimationFrame(step);else on=false}
const wake=()=>{if(!on&&scene.isConnected){on=true;last=performance.now();requestAnimationFrame(step)}};
// ---- what the hands do
const attach0=L.attach;L.attach=(i,c,n)=>{attach0(i,c,n);if(c==scope){scope.sx=scope.sy=0;scope.touch=null;if(L.tooClose(scope))scope.z-=2;L.say('The clip holds the slide: '+i.specimen.name+'. '+(scope.lamp?'Turn the big knob to find it on ×4.':'Now switch on the lamp.'))}};
const nextLens=()=>{if(turn)return;const o=[4,10,40,100],n=o[(o.indexOf(scope.lens)+1)%4];if(L.turnLens(scope,n)){turn=-27;scope.said=`The ×${n} lens clicked into place. Together with the ×10 eyepiece: ×${10*n}. `+(n==4?'Use the big knob.':(n==100?'In a real lab, a drop of special oil goes between this lens and the glass. ':'')+'Use only the small knob now.')}wake()};
const lamp=()=>{scope.lamp=!scope.lamp;L.say(scope.lamp?'The lamp is on.':'The lamp is off.');wake()};
const takeOff=()=>{const s=L.slideOn(scope);if(!s)return;if(s.cracked){L.say('Do not touch cracked glass. Press the New slide button.');return}L.detach(s);return s};
const world=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(scene.getScreenCTM().inverse());return[p.x,p.y]};
const mid=el=>{const b=el.getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]};
let grab=null,sel='coarse';const pickKnob=c=>{sel=c;$('#'+c).focus({preventScroll:true})};
scene.addEventListener('pointerdown',e=>{if(grab)return;const t=e.target,p=world(e),c=t.closest('.ctl')?.id,it=t.closest('.item');if(!t.closest('#scope-item')&&!it)return;e.preventDefault();
 if(c=='coarse'||c=='fine'){pickKnob(c);const m=mid($('#'+c+' .hit'));grab={do:c,m,a:Math.atan2(e.clientY-m[1],e.clientX-m[0])}}
 else if(c=='diaphragm'||c=='slide-knobs')grab={do:c,p:[e.clientX,e.clientY]};
 else if(c=='nosepiece'){nextLens();return}else if(c=='switch'){lamp();return}
 else if(c=='slide'){const s=takeOff();if(!s)return place();hold(s,p)}
 else if(it)hold(slides.find(s=>s.p==it.dataset.p),p);
 else return;
 try{scene.setPointerCapture(e.pointerId)}catch{}grab.id=e.pointerId;wake()});
const hold=(i,p)=>{i.held=true;i.goal=i.target=null;grab={do:'carry',i,p,x:i.x,up:i.up};if(i==scope)L.say('One hand on the arm, one under the base. Carry it gently.')};
scene.addEventListener('pointermove',e=>{if(!grab||e.pointerId!=grab.id)return;const g=grab;
 if(g.do=='coarse'||g.do=='fine'){const n=Math.atan2(e.clientY-g.m[1],e.clientX-g.m[0]);let d=n-g.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;g.a=n;knob(g.do,d/2/Math.PI)}
 else if(g.do=='carry'){const p=world(e),i=g.i,floor=i.card.stands.bench_up;i.x=i==scope?Math.max(480,Math.min(L.W-480,g.x+p[0]-g.p[0])):Math.max(150,Math.min(L.W-150,g.x+p[0]-g.p[0]));i.up=Math.max(i==scope?floor-120:-1500,Math.min(floor,g.up+p[1]-g.p[1]))} // shortcut: the microscope is heavy, so it is lifted 3 cm at most and never dropped
 else{const dx=e.clientX-g.p[0],dy=e.clientY-g.p[1];g.p=[e.clientX,e.clientY];if(g.do=='diaphragm')open(scope.open+dx/100);else nudge(dx/300,dy/300)}
 wake()});
const drop=e=>{if(!grab||e.pointerId!=grab.id)return;const g=grab;grab=null;if(g.do=='carry')L.letGo(g.i);wake()};
scene.addEventListener('pointerup',drop);scene.addEventListener('pointercancel',drop);
const knob=(id,turns)=>{const was=L.sharp(scope);L.turnFocus(scope,turns*(scope.lens==100?.3:1)*L.mag(scope).focus[id=='coarse'?'coarse_mm_per_turn':'fine_mm_per_turn']);if(id=='coarse'&&scope.lens!=4&&!scope.touch&&!L.slideOn(scope)?.cracked)L.say('Use only the small knob on ×'+scope.lens+'. The big knob moves too far.');else if(!was&&L.sharp(scope)&&!scope.touch)L.say(scope.lens>=40?`Sharp at ×${scope.lens*10}!`+(L.look(scope).layers.length>1?' Turn the small knob a little: other layers come into focus.':''):'Sharp! Click the lenses to go to the next one.')};
scene.addEventListener('wheel',e=>{const c=e.target.closest('.ctl')?.id,k=c=='coarse'||c=='fine'?c:['coarse','fine'].includes(document.activeElement?.id)?sel:'';if(!k)return;e.preventDefault();knob(k,Math.max(-.03,Math.min(.03,-e.deltaY*(e.deltaMode?16:1)*.0002)));wake()},{passive:false}); // two fingers on the touchpad, or a mouse wheel: up raises the stage
document.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d&&scene.isConnected&&document.activeElement==document.body){e.preventDefault();knob(sel,d/100);wake()}});
const nudge=(x,y)=>{const v=L.look(scope).view;L.moveSlide(scope,x*v,y*v);if(L.slideOn(scope)&&!scope.flip){scope.flip=true;L.say('The slide goes one way and the picture goes the other: the microscope turns the picture upside down and back to front.')}}; // shortcut: the hand moves more finely at high power, so one drag crosses the same share of the view at each lens
const open=v=>{scope.open=Math.max(.15,Math.min(1.1,v));L.say(scope.open<.5?'Diaphragm nearly closed: darker, more contrast, less detail.':scope.open>.85?'Diaphragm wide open: bright and washed out.':'Diaphragm about right for a clear picture.')};
$('#bright').oninput=e=>{scope.bright=e.target.value/100;wake()};$('#open').oninput=e=>{open(e.target.value/100);wake()};
scene.addEventListener('keydown',e=>{const c=e.target.closest('.ctl')?.id,it=e.target.closest('.item'),press=e.key=='Enter'||e.key==' ',h={ArrowRight:1,ArrowLeft:-1}[e.key]||0,v={ArrowUp:1,ArrowDown:-1}[e.key]||0;if(!press&&!h&&!v)return;e.preventDefault();
 if(it){const s=slides.find(s=>s.p==it.dataset.p);if(press||v>0){if(L.slideOn(scope))L.say('There is already a slide on the stage. Take it off first.');else{const w=L.where(scope);L.putInto(s,{c:scope,n:0,x:w.x+182,up:w.up+place0.y-1042});place();$('#slide').focus()}}else if(h){s.x=L.keepIn(s.x+h*40);L.makeRoom(s)}}
 else if(c=='coarse'||c=='fine')knob(c,(h||v)/100);else if(c=='nosepiece'){if(press)nextLens()}else if(c=='switch'){if(press)lamp()}else if(c=='diaphragm')open(scope.open+(h||v)*.05);else if(c=='slide-knobs')nudge(h*.08,-v*.08);
 else if(c=='slide'&&(press||v<0)){const s=takeOff();if(s){s.x=s.home;s.up=s.from=60;s.held=false;L.makeRoom(s);place();s.el.focus()}}
 wake()});
return{L,scope,slide:slides[0],stage,view,controls,wake,place,knob,nextLens,lamp,nudge,open,get turning(){return turn},
 // a new slide goes straight on the stage; the lamp stays as it was
 fresh(name,layers,lift){const s=slides[0];if(s.parent)L.detach(s);s.cracked=s.broken=false;s.held=false;s.lift=lift;s.specimen={name,mark:'#8DB57A',layers};s.rev=(s.rev||0)+1;s.el.querySelector('.tag').textContent=name;s.el.setAttribute('aria-label','Slide: '+name+'. Press Enter to put it on the stage.');
  Object.assign(scope,{lens:4,z:-6,touch:null,bright:.7,open:.75});turn=0;const w=L.where(scope);L.putInto(s,{c:scope,n:0,x:w.x+182,up:w.up+place0.y-1042});wake()}}};
