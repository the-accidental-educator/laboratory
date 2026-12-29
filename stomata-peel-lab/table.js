// The table seen from above. Each tool works two ways: drag it to its place, or click it and then click the place.
// Table.start(box, {say, change, made, torn, turn, resume}); say(key) names a line in lines.js. made({leaf, side, label}) is called for every finished slide.
// Nobody warns them. A mistake shows itself: wet varnish tears (torn), tape without varnish comes off empty, a slide without a name waits for its name. 60 units = 1 cm
const Table=(()=>{
const LEAF=[410,410],BOTTLE=[905,62],ROLL=[1130,320],WATCH=[1322,178],SLIDE=[1080,592],STUCK=[1135,592],PEN=[815,727],CUTTER=[815,802],STRIP=[1290,393],PIECE=[1318,412],PW=90,PH=120,NAME={watch:'Stopwatch',leaf:'Turn the leaf over',slide:'Glass slide',bottle:'Clear nail varnish: paint the leaf',roll:'Roll of tape',pen:'Marker pen: label the slide',cutter:'Cutter: cut the tape',piece:'Piece of tape: press it on the leaf',tape:'Tape on the leaf: peel it off'};
const at=(p,g,t='',a=0,extra='')=>`<g transform="translate(${p[0]} ${p[1]}) rotate(${a})"${t?` data-t="${t}" tabindex="0" role="button" aria-label="${NAME[t]}"`:''} ${extra}>${g}</g>`;
let box,svg,o,T,hold=null,press=null,ptr=[0,0],raf=0,warned=false,line=null;
// cells: the parts of the box the brush has touched; rows: the parts of the red line the blade has cut
const fresh=()=>({leaf:null,side:'under',picked:false,label:false,strokes:[],cells:new Set(),painted:false,min:0,rows:new Set(),tape:'none',tapeAt:null,lift:0});
const CUTX=1272,CUTY=[326,462],WORK={bottle:p=>over(p,patch(),95,110),cutter:p=>over(p,[CUTX,394],80,115)};
const patch=()=>{const q=ART.PATCH[T.leaf];return[LEAF[0]+q[0],LEAF[1]+q[1]]},over=(p,c,w,h)=>Math.abs(p[0]-c[0])<w&&Math.abs(p[1]-c[1])<h;
const STEPS=[['Choose a leaf and a side',()=>T.picked],['Label the slide',()=>T.label],['Paint a thin coat of varnish',()=>T.painted],['Let it dry for 10 minutes',()=>T.min>=MODEL.DRY_MIN],['Cut a piece of tape',()=>T.tape!='none'],['Press the tape on it',()=>!['none','cut'].includes(T.tape)],['Peel the tape off',()=>['off','slide'].includes(T.tape)],['Stick it on the slide',()=>T.tape=='slide']];
const HELP=['','Click the marker pen, then the slide.','Take the brush. Rub it over the whole dashed box.','Click the stopwatch.','Take the cutter. Pull it down along the red line.','Click the piece of tape, then the leaf.','Click the tape, or pull it away.','Take the tape to the slide.'];
// the step to show next. A step they jumped over stays empty in the list, and nobody warns them
const step=()=>{if(T.tape=='slide'&&!T.label)return 1;const t={on:6,off:7,slide:8}[T.tape];if(t)return t;const i=STEPS.findIndex((s,j)=>!s[1]()&&!(j==1&&T.painted));return i<0?8:i};
const HOT=['','pen','bottle','watch','cutter','piece','tape','tape'];

function draw(){const had=svg.contains(document.activeElement)?document.activeElement.dataset.t:null,i=step(),hot=t=>HOT[i]==t&&hold!=t?'class="hot"':'';let s=ART.DEFS+'<image href="assets/table.webp" x="-560" y="-200" width="2560" height="1400"/>'+at(WATCH,ART.watch(T.min),'watch',0,hot('watch'));
 if(T.leaf){const[px,py]=patch(),x=px-PW/2,y=py-PH/2;
  s+=at([LEAF[0]+9,LEAF[1]+13],`<g opacity=".3" style="filter:url(#soft) brightness(0)">${ART.leaf(T.leaf,T.side)}</g>`)+at(LEAF,ART.leaf(T.leaf,T.side),T.picked?'':'leaf');
  if(T.picked){const wet=1-T.min/MODEL.DRY_MIN;
   s+=`<clipPath id="pc"><rect x="${x}" y="${y}" width="${PW}" height="${PH}" rx="8"/></clipPath>`;
   if(!T.painted&&T.tape!='torn')s+=`<rect x="${x}" y="${y}" width="${PW}" height="${PH}" rx="8" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-width="4" stroke-dasharray="11 8"/>`;
   if(T.tape=='torn')s+=`<g clip-path="url(#pc)"><path d="M${x} ${y+18}L${x+22} ${y+6}L${x+30} ${y+30}L${x+58} ${y+14}L${x+64} ${y+44}L${x+88} ${y+34}V${y+70}L${x+70} ${y+62}L${x+62} ${y+92}L${x+40} ${y+76}L${x+26} ${y+108}L${x+14} ${y+84}L${x} ${y+92}Z" fill="#fff" opacity=".62"/><path d="M${x+8} ${y+100}q14 -16 26 6M${x+48} ${y+104}q12 -14 30 2" stroke="#fff" stroke-width="7" opacity=".55" fill="none" stroke-linecap="round"/></g>`;
   if(['none','cut','on'].includes(T.tape))s+=`<g clip-path="url(#pc)">${T.painted?`<rect x="${x}" y="${y}" width="${PW}" height="${PH}" fill="#fff" opacity="${.24+.2*wet}"/><path d="M${x+14} ${y+PH}L${x+52} ${y}h22L${x+36} ${y+PH}Z" fill="#fff" opacity="${(.2+.6*wet).toFixed(2)}"/>`:T.strokes.map(q=>`<path d="M${q.map(p=>p.join(' ')).join('L')}" stroke="#fff" stroke-opacity=".5" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join('')}</g>`}}
 s+=at(SLIDE,ART.glass+(T.label?`<g font-family="'Bradley Hand','Segoe Print',cursive" font-weight="700" fill="#1D3A8A" text-anchor="middle" font-size="22"><text x="-172" y="-12">${PLANTS[T.leaf].name}</text><text x="-172" y="24">${T.side=='top'?'top':'under'}</text></g>`:'<path d="M-208 -18H-138M-208 18H-160" stroke="#CFC4A8" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 8"/>'),'slide');
 if(i==7)s+=`<rect x="${STUCK[0]-118}" y="${STUCK[1]-62}" width="236" height="124" rx="10" fill="#F4AD42" fill-opacity=".18" stroke="#F4AD42" stroke-width="5" stroke-dasharray="12 9" pointer-events="none"/>`;
 s+=at(BOTTLE,ART.bottle(hold=='bottle'),'bottle',0,hot('bottle'));
 // the end of the tape sticks out from under the roll; after the cut only a short end is left
 s+=at(T.tape=='none'||T.tape=='torn'?STRIP:[STRIP[0]-88,STRIP[1]],ART.tape(0),'roll',-90)+(T.picked&&T.tape=='none'?`<path d="M1272 326V462" stroke="#C8352B" stroke-width="5" stroke-dasharray="12 9" pointer-events="none"/>`+[...T.rows].map(r=>`<path d="M${CUTX} ${CUTY[0]+r*8-1}v10" stroke="#5A3A1C" stroke-width="7" pointer-events="none"/>`).join(''):'')+at(ROLL,ART.roll,'roll');
 if(hold!='pen')s+=at(PEN,ART.marker(),'pen',0,hot('pen'));if(hold!='cutter')s+=at(CUTTER,ART.cutter(),'cutter',0,hot('cutter'));
 if(T.tape=='cut'&&hold!='piece')s+=at(PIECE,ART.tape(0),'piece',-84,hot('piece'));
 if(T.tape=='slide')s+=at(STUCK,ART.tape(1),'',90);
 if(T.tape=='on'){const[px,py]=patch(),k=T.lift;s+=at([px+k*30,py-k*60],ART.tape(k>.05?1:0),'tape',k*13,hot('tape'))}
 if(T.tape=='off'&&hold!='tape')s+=at(T.tapeAt,ART.tape(1),'tape',12,hot('tape'));
 if(hold=='bottle')s+=at(ptr,ART.brush);if(hold=='pen')s+=at(ptr,ART.marker(false),'',28);if(hold=='cutter')s+=at(ptr,ART.cutter(false),'',36);
 if(hold=='piece')s+=at(ptr,ART.tape(0),'',over(ptr,patch(),170,190)?0:-60);if(hold=='tape')s+=at(ptr,ART.tape(1),'',over(ptr,SLIDE,330,170)?90:12);
 svg.innerHTML=s;box.classList.toggle('hold',!!hold);if(had)(svg.querySelector(`[data-t=${had}]`)||svg.querySelector('.hot')?.closest('[data-t]')||svg.querySelector('[data-t]')).focus()}
const redraw=()=>{raf||=requestAnimationFrame(()=>{raf=0;if(svg.isConnected)draw()})};
const change=()=>{draw();o.change()};

/* ---------- what each tool does ---------- */
const NOTYET={pen:()=>!T.picked&&'pickFirst',bottle:()=>!T.picked?'pickFirst':T.painted?'oneCoat':T.tape=='on'&&'pressed',cutter:()=>!T.picked?'pickFirst':T.tape!='none'&&'haveTape'};
function take(t){if(T.tape=='torn')return;const no=NOTYET[t]?.();if(no)return o.say(no);hold=t;line=null;if(t=='cutter'&&!warned){warned=true;o.say('blade')}draw()}
// the brush and the blade work wherever they are rubbed with the button down. from: the point before, or nothing at the start. A click does a small piece
function rub(p,from){if(!WORK[hold](p)){line=null;return}const n=from?Math.ceil(Math.hypot(p[0]-from[0],p[1]-from[1])/8)||1:1,way=Array.from({length:n},(_,k)=>from?[from[0]+(p[0]-from[0])*(k+1)/n,from[1]+(p[1]-from[1])*(k+1)/n]:p);
 if(hold=='bottle'){const[px,py]=patch();if(!line)T.strokes.push(line=[p.map(Math.round)]);line.push(p.map(Math.round));Sound.play('brush');
  for(const q of way)for(let k=0;k<30;k++)if(Math.hypot(px-36+k%5*18-q[0],py-50+(k/5|0)*20-q[1])<25)T.cells.add(k);if(T.cells.size>27)return painted();return redraw()}
 for(const q of way)if(Math.abs(q[0]-CUTX)<45)for(let r=0;r<17;r++)if(Math.abs(CUTY[0]+4+r*8-q[1])<(from?10:26))T.rows.add(r);if(T.rows.size>16)return cut();redraw()}
function painted(){hold=press=line=null;T.painted=true;T.min=0;o.say('painted');change()}
function cut(){hold=press=line=null;T.tape='cut';Sound.play('cut');o.say('cut');change()}
// wet varnish, or no varnish at all: the peel shows it
function pressOn(){hold=null;Sound.play('press');Object.assign(T,{tape:'on',lift:0,wet:T.painted&&T.min<MODEL.DRY_MIN});o.say('pressed');change()}
// the tape finishes coming off by itself: a click is enough
function peelOff(){if(T.peeling)return;T.peeling=true;const my=T,from=T.lift,t0=performance.now();Sound.play('peel');
 const f=()=>{if(T!=my||T.tape!='on')return;T.lift=Math.min(1,from+(performance.now()-t0)/650);draw();if(T.lift<1)return requestAnimationFrame(f);const[px,py]=patch();if(!lifted())return;T.tapeAt=[px+150,py-60];change()};f()}
function lifted(){T.lift=0;if(T.wet){hold=press=null;T.tape='torn';o.torn({leaf:T.leaf,side:T.side,label:T.label});change();return false}
 if(!T.painted){hold=press=null;Object.assign(T,{tape:'none',peeling:false,rows:new Set()});Sound.play('wrong');o.say('noVarnish');change();return false}T.tape='off';o.say('lifted');return true}
function stick(){hold=null;T.tape='slide';Sound.play('put');if(T.label)finish();else{Sound.play('wrong');o.say('noLabel')}change()}
function finish(){const my=T;setTimeout(()=>{if(T!=my||!svg.isConnected)return;T=fresh();o.made({leaf:my.leaf,side:my.side,label:true});draw()},900)}
// a tool works where it is let go, or at the next click. false: nothing happens there
function use(p){const t=hold;
 if(t=='pen'&&over(p,SLIDE,270,130)){hold=null;T.label=true;Sound.play('write');o.say('labelled');if(T.tape=='slide')finish();return change()}
 if(t=='piece'&&over(p,patch(),130,150))return pressOn();if(t=='tape'){if(over(p,SLIDE,300,170))return stick();hold=null;T.tapeAt=p;return change()}
 return false}
function dry(){if(!T.painted&&T.tape!='torn')return o.say(T.picked?'nothingToDry':'pickFirst');if(T.min>=MODEL.DRY_MIN||T.drying)return;T.drying=true;const t0=performance.now()-T.min*200,my=T;
 const f=()=>{if(T!=my||!T.painted||!svg.isConnected)return;if(T.tape!='none'&&T.tape!='cut'){T.drying=false;return}T.min=Math.min(10,(performance.now()-t0)/200);Sound.play('watch');draw();if(T.min<10)return requestAnimationFrame(f);T.drying=false;Sound.play('ready');o.say('dry');change()};f()}

const pt=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[q.x,q.y]};
function down(e){ptr=pt(e);const t=e.target.closest('[data-t]')?.dataset.t;
 if(WORK[hold]){if(!WORK[hold](ptr)){hold=null;return draw()}svg.setPointerCapture(e.pointerId);press={p:ptr,held:true};return rub(ptr)}
 if(hold){press={p:ptr,held:true};if(use(ptr)===false){hold=null;draw()}return}
 if(t=='watch')return dry();if(t=='leaf')return o.turn();
 if(t=='tape'&&T.tape=='on'){press={p:ptr,peel:true};return svg.setPointerCapture(e.pointerId)}
 // clicking the place itself also works for the tape
 if(T.tape=='cut'&&T.painted&&t!='piece'&&over(ptr,patch(),70,90))return pressOn();if(T.tape=='off'&&t=='slide')return stick();
 if(t=='roll')return o.say(T.tape=='none'?'useCutter':'haveTape');
 if(['tape','pen','cutter','piece','bottle'].includes(t)){svg.setPointerCapture(e.pointerId);press={p:ptr};take(t);if(!hold)press=null}}
function move(e){const was=ptr;ptr=pt(e);
 if(press?.peel){if(T.peeling)return;T.lift=Math.min(1,Math.hypot(ptr[0]-press.p[0],ptr[1]-press.p[1])/170);if(T.lift>=1){Sound.play('peel');if(!lifted())return;hold='tape';press={p:ptr,far:true};return change()}return redraw()}
 if(!hold)return;if(press&&Math.hypot(ptr[0]-press.p[0],ptr[1]-press.p[1])>30)press.far=true;if(press&&WORK[hold])rub(ptr,line||hold=='cutter'?was:null);redraw()}
function up(){const p=press;press=null;line=null;if(p?.peel)return peelOff();
 // a brush or cutter that is let go at its work stays in the hand, so they can go on
 if(WORK[hold]){if(p?.far&&!WORK[hold](ptr))hold=null}else if(hold&&p?.far&&!p.held&&use(ptr)===false)hold=null;if(svg.isConnected)draw()}

// with the keyboard: Tab to a tool, Enter does its job at the right place; the brush and the cutter need Enter a few times
const aside=()=>{line=null;if(hold){hold=null;draw()}}; // back on the table, so that Enter finds it again
const KEY={leaf:()=>o.turn(),watch:dry,bottle:()=>{if(hold!='bottle')take('bottle');if(hold!='bottle')return;const[x,y]=patch(),k=T.strokes.length%4;line=null;rub([x-36+k*24,y-50]);if(hold)rub([x-36+k*24,y+50],[x-36+k*24,y-50]);aside()},pen:()=>{take('pen');if(hold)use(SLIDE)},cutter:()=>{if(hold!='cutter')take('cutter');if(hold=='cutter')rub([CUTX,346+Math.min(2,T.rows.size/5|0)*48]);aside()},piece:pressOn,tape:()=>T.tape=='on'?peelOff():stick(),roll:()=>o.say(T.tape=='none'?'useCutter':'haveTape')};
function keys(e){const t=e.target.dataset?.t;if(!t||e.key!='Enter'&&e.key!=' ')return;e.preventDefault();if(T.tape!='torn')KEY[t]?.()}
return{start(el,opts){box=el;o=opts;T={...fresh(),...o.resume};hold=press=null;box.innerHTML='<svg viewBox="0 0 1440 860" role="group" aria-label="The table from above"></svg>';svg=box.firstChild;svg.onkeydown=keys;svg.onpointerdown=down;svg.onpointermove=move;svg.onpointerup=up;svg.onpointercancel=()=>{press=hold=line=null;draw()};svg.style.touchAction='none';draw()},
 choose(k,s){T.leaf=k;if(s)T.side=s;change()},side(s){T.side=s;change()},pick(){T.picked=true;o.say('picked',{leaf:PLANTS[T.leaf].name,side:T.side=='top'?'top':'underside'});change()},step,STEPS,HELP,get state(){return T},get hold(){return hold},
 spots:{LEAF,BOTTLE,ROLL,WATCH,SLIDE,STUCK,PEN,CUTTER,STRIP,PIECE,patch}}})();
