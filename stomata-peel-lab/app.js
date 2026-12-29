// Stomata Peel Lab: collect leaves, predict, make peels, look with the microscope, type the counts, compare. ?seed=5 in the address gives the same slides again.
// Mistakes are allowed: the lab shows what really happens, and he explains only then. No page ever shows the right count.
const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search);
const KEYS=['tomato','waterlily','maize'],SIDES=['top','under'],SIDE={top:'Top',under:'Underside',both:'Both sides'},SCENES=[['collect','Collect'],['predict','Predict'],['peel','Peel'],['count','Microscope'],['results','Results'],['compare','Compare']];
// slides, in the order they were made: {leaf, side, marks, truth (the count at the place they last looked at), done}
const newLab=()=>({seed:+Q.get('seed')||(Math.random()*1e9)|0,got:{},guess:{},goggles:false,miss:{},slides:[],mine:{},answers:{},at:null,want:null,redo:null,next:null});
let S=newLab(),DATA=SLIDES.make(S.seed),scene='collect',talked=false;
const keep=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}},kept=k=>{try{return JSON.parse(localStorage[k]||'false')}catch{return false}};
const leafSvg=(k,side='top')=>`<svg viewBox="-285 -285 570 630" aria-hidden="true">${ART.leaf(k,side)}</svg>`;

/* ---------- he speaks (words: lines.js). Always at the top of the side panel; mistakes and big facts drop in from the top of the screen ---------- */
// face: [without goggles, with goggles]. MAD: his faces from the top, one after the other when the same mistake comes back
const FACE={hello:['hello'],show:['show','explain'],leaf:['leaf'],notes:['notes'],explain:['explain'],think:['27','explain'],tip:['tip','careful-goggles'],careful:['careful','careful-goggles'],fact:['tip'],thumbs:['thumbs-free','thumbs'],look:['26'],lens:['32'],point:['07']};
const MAD={oops:[['careful','careful-goggles'],['scratch','shock-goggles'],['stern','stern-goggles']],wonder:[['think'],['scratch'],['stern']]};
const pic=a=>'assets/teacher/'+(a[S.goggles&&scene=='peel'?1:0]||a[0])+'.webp',face=f=>f=='notes'&&!S.goggles?face('explain'):pic(FACE[f]),fill=(t,v={})=>t.replace(/\{(\w+)\}/g,(_,q)=>v[q]),words=(k,v)=>fill([LINES[k][4]].flat()[0],v);
let away=0,land=()=>{};
// a problem: he drops in from the top, upside down, as in the starch test, and says it himself
function say(k,v){const[,where,f,,t]=LINES[k],n=MAD[f]?S.miss[k]=(S.miss[k]||0)+1:1,list=[t].flat(),line=fill(list[Math.min(n,list.length)-1],v),text=line[0].toUpperCase()+line.slice(1),src=MAD[f]?pic(MAD[f][Math.min(n,3)-1]):face(f);
 if(where!='top'||document.body.classList.contains('muted')){$('line').textContent=text;$('face').src=src;aim();return}
 clearTimeout(away);$('news').textContent=text;$('newsface').innerHTML=`<img src="${src}" alt="">`;$('say').classList.toggle('glad',f=='fact');$('say').classList.remove('away');Sound.play('dropin');
 // when he goes up again, his words stay in the side panel, unless he has said something newer there
 const old=$('line').textContent;land=()=>{hush();if($('line').textContent==old){$('line').textContent=text;$('face').src=src;aim()}};away=setTimeout(()=>land(),3000+text.length*65)}
const hush=()=>{clearTimeout(away);$('say').classList.add('away')};$('say').onclick=()=>land();
// facts about stomata: one paragraph in the side panel
const factCard=k=>`<div class="fact"><b>Did you know?</b><p>${FACTS[k]}</p></div>`;
// every arrow points at his mouth. [how far down, how far across] the mouth is in each picture
const MOUTH={hello:[.4,.58],show:[.4,.57],leaf:[.4,.58],notes:[.47,.5],explain:[.4,.57],tip:[.4,.62],thumbs:[.42,.56],'thumbs-free':[.42,.55],'careful-goggles':[.55,.53],26:[.3,.5],27:[.25,.46],32:[.32,.5],'07':[.24,.4],careful:[.55,.53],scratch:[.55,.55],stern:[.52,.55],think:[.52,.5],'shock-goggles':[.55,.5],'stern-goggles':[.52,.5]},mouth=i=>MOUTH[i.src.match(/([^/]+)\.webp/)?.[1]]||[.45,.5];
function aim(){const set=(b,y,room)=>{const h=b.offsetHeight,top=Math.max(3,Math.min(room-h-3,y-h/2));b.style.marginTop=top-(b.id=='line'?parseFloat(getComputedStyle($('guide')).paddingTop):0)+'px';b.style.setProperty('--tail',Math.max(14,Math.min(h-14,y-top))+'px')},f=$('face'),n=$('newsface').firstChild;
 if(f.naturalWidth&&f.offsetWidth){const h=Math.min(f.offsetHeight,f.offsetWidth*f.naturalHeight/f.naturalWidth);set($('line'),f.offsetTop+f.offsetHeight-h*(1-mouth(f)[0])-$('guide').offsetTop,$('guide').clientHeight)}else $('line').style.marginTop='';
 if(n?.naturalWidth)set($('news'),n.offsetHeight*(1-mouth(n)[0]),1e4);
 const t=$('talk').querySelector('img'),b=$('bubble');if(b&&t.naturalWidth){const r=t.getBoundingClientRect();b.style.setProperty('--tail',r.left+r.width*mouth(t)[1]-b.getBoundingClientRect().left+'px')}}
document.addEventListener('load',e=>{if(e.target.matches?.('#face,#newsface img,#talk img'))aim()},true);

/* ---------- the side panel: always the same order: step, title, one line, work, buttons ---------- */
function panel(title,lead,body='',foot=''){const n=SCENES.findIndex(s=>s[0]==scene)+1,y=$('panel').scrollTop;$('panel').innerHTML=`<p class="eye">Step ${n} of ${SCENES.length}</p><h2>${title}</h2><p class="lead">${lead}</p>${body}`;$('foot').innerHTML=foot;$('panel').scrollTop=y}
const on=(sel,f,root=document)=>root.querySelectorAll(sel).forEach(b=>b.onclick=()=>f(b.dataset,b)),slot=(k,has,attr='',word)=>`<${attr?'button':'div'} class="slot${has?' has':''}" ${attr} data-k="${k}">${leafSvg(k).replace('<svg','<svg class="'+(has?'':'no')+'"')}${word||PLANTS[k].name}</${attr?'button':'div'}>`;
const name=q=>`${PLANTS[q.leaf].name}, ${SIDE[q.side].toLowerCase()}`;
const done={collect:()=>KEYS.some(k=>S.got[k]),predict:()=>KEYS.some(k=>S.guess[k])&&KEYS.every(k=>!S.got[k]||S.guess[k]),peel:()=>S.slides.length>0,count:()=>S.slides.length>0&&S.slides.every(q=>q.done),results:()=>KEYS.some(k=>means(k).every(v=>v!=null)),compare:()=>Object.keys(S.answers).length>1};
function tabs(){$('tabs').innerHTML=SCENES.map(([k,t],i)=>`<button data-go="${k}" class="${done[k]()?'done':''}" ${k==scene?'aria-current="step"':''}><b>${done[k]()&&k!=scene?'✓':i+1}</b>${t}</button>`).join('');on('[data-go]',d=>go(d.go),$('tabs'))}
function go(k){if(scene=='collect'&&k!='collect')talked=true;scene=k;document.body.dataset.scene=k;document.body.classList.remove('opening');$('scene').className='';$('scene').innerHTML='';$('tray').hidden=!['peel','count'].includes(k);$('view').hidden=k!='count';for(const i of['wear','call','talk'])$(i).hidden=true;hush();$('panel').scrollTop=0;clearTimeout(talking);putBack();
 // a step opened from the top bar with no leaf in hand: all three leaves are given
 if(k!='collect'&&!S.redo&&!KEYS.some(q=>S.got[q]))for(const q of KEYS)S.got[q]=true;
 ({collect,predict,peel,count,compare,results})[k]();tabs()}

/* ---------- the slide plate: every slide goes on it with the name they wrote, and the microscope takes slides from it ---------- */
function tray(click){const n=Math.max(6,S.slides.length+(S.slides.length>5?1:0));$('tray').innerHTML=Array.from({length:n},(_,i)=>{const q=S.slides[i];if(!q)return'<div><svg viewBox="-232 -82 464 172" aria-hidden="true"><rect x="-225" y="-75" width="450" height="150" rx="8" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-dasharray="16 12"/></svg></div>';
  return`<button data-n="${i}" ${click?`aria-pressed="${S.at==q}"${!S.at&&q==(S.want||S.slides.find(p=>!p.done))?' class="next"':''}`:'disabled'}><svg viewBox="-232 -82 464 172" aria-hidden="true">${ART.glass}<g transform="translate(55 0) rotate(90)">${ART.tape(1)}</g></svg><span>${PLANTS[q.leaf].name}</span><small>${SIDE[q.side].toLowerCase()}</small>${q.done?'<i aria-label="counted">✓</i>':''}</button>`}).join('');if(click)$('tray').querySelectorAll('button').forEach(b=>{b.onpointerdown=e=>{if(carry||e.button)return;e.stopPropagation();lift(S.slides[b.dataset.n],b,e)};b.onclick=e=>{if(!e.detail)click(S.slides[b.dataset.n])}})}

/* ---------- 1. collect: first he talks, then a leaf from the garden, the pond or the field ---------- */
let talking=0; // he goes on by himself after the time it takes to read a line
const TALK=['hello1','hello2','hello3','hello4','hello5'];
function talk(i=0){clearTimeout(talking);const muted=document.body.classList.contains('muted');if(muted||i>=TALK.length){talked=true;$('talk').hidden=true;document.body.classList.remove('opening');say('collect');return}
 document.body.classList.add('opening');$('talk').hidden=false;$('talk').innerHTML=`<div id="bubble"><p role="status">${words(TALK[i])}</p><button class="main" id="more">${i<TALK.length-1?'Next':'Pick a leaf'}</button>${i<TALK.length-1?'<button class="quiet" id="skip">Skip</button>':''}</div><img src="${face(LINES[TALK[i]][2])}" alt="">`;
 talking=setTimeout(()=>talk(i+1),2200+words(TALK[i]).length*50);$('more').onclick=()=>{Sound.play('tap');talk(i+1);$('more')?.focus()};if($('skip'))$('skip').onclick=()=>{Sound.play('tap');talk(99)}}
function collect(){$('scene').innerHTML=KEYS.map(k=>`<button class="place" data-k="${k}"><svg preserveAspectRatio="xMidYMax slice" viewBox="0 0 427 700" aria-hidden="true">${PLACES[k]()}</svg><b>${PLANTS[k].place}</b><span></span></button>`).join('');
 on('.place',(d,b)=>pickLeaf(d.k,b));if(S.redo)say(S.got[S.redo.leaf]?'redoGot':'redo',{leaf:PLANTS[S.redo.leaf].name.toLowerCase()});else if(talked)say(KEYS.every(k=>S.got[k])?'three':'collect');else talk();showCollect()}
function showCollect(){const n=KEYS.filter(k=>S.got[k]).length,R=S.redo;document.querySelectorAll('.place').forEach(b=>{const k=b.dataset.k,g=S.got[k];b.classList.toggle('got',!!g);b.disabled=!!g;b.lastChild.textContent=g?`✓ ${PLANTS[k].name}`:`Pick ${R?'a new':'the'} ${PLANTS[k].name.toLowerCase()} leaf`});
 panel(R?'Get a new leaf':'Collect leaves',R?'The old one is covered in wet varnish.':'Click a plant to take a leaf.',`<div class="leaves">${KEYS.map(k=>slot(k,S.got[k])).join('')}</div>`+(R?'':factCard('collect')),R?`<button class="main" id="next" ${S.got[R.leaf]?'':'disabled'}>Back to the table</button>`:`<button class="main" id="next" ${n?'':'disabled'}>${n?'Predict':'Pick a leaf first'}</button>`);on('#next',()=>go(R?'peel':'predict'));tabs()}
function pickLeaf(k,b){if(S.got[k])return;if(!talked&&!$('talk').hidden)talk(99);Sound.play('leaf');const a=b.querySelector('.take').getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.innerHTML=leafSvg(k);f.style.cssText=`left:${a.x+a.width/2-75}px;top:${a.y+a.height/2-85}px`;document.body.append(f);S.got[k]=true;b.disabled=true;b.classList.add('got');
 const wide=document.body.classList.contains('wide'),t=wide?{x:innerWidth,y:innerHeight/2,width:0}:document.querySelector(`.slot[data-k=${k}]`).getBoundingClientRect();f.getBoundingClientRect();f.style.cssText=`left:${t.x+t.width/2-36}px;top:${t.y+10}px;width:72px;height:80px`;
 setTimeout(()=>{f.remove();if(scene!='collect')return;showCollect();const all=KEYS.every(q=>S.got[q]);if(all)Sound.play('right');say(S.redo?S.redo.leaf==k?'redoGot':k:all?'three':k,{leaf:S.redo&&PLANTS[S.redo.leaf].name.toLowerCase()})},820)}

/* ---------- 2. a leaf cut open: where are the holes? ---------- */
const LABELS=[[100,'Waxy layer','keeps water in'],[178,'Top skin','clear cells'],[290,'Food-making cells','full of green'],[404,'Vein','water and food pipes'],[496,'Air spaces','gases move here'],[590,'Underside skin','clear cells']],AIM=[[992,97],[985,130],[985,250],[776,430],[925,480],[985,548]];
function predict(){$('scene').innerHTML=`<svg viewBox="-40 -170 1500 886" role="img" aria-label="A leaf cut open, seen from the side">${ART.DEFS}<g filter="url(#soft)" opacity=".22"><rect x="10" y="60" width="990" height="546" fill="#12382A"/></g>${ART.section({W:1000})}
 <text x="0" y="-34" class="lab">A leaf, cut open</text><text x="0" y="650" class="sub">Drawn much bigger than real life. The holes are not shown yet.</text>
 ${LABELS.map(([y,t,u],i)=>`<path d="M${AIM[i].join(' ')}L1040 ${y}H1062" stroke="#14303F" stroke-width="3" fill="none"/><circle cx="${AIM[i][0]}" cy="${AIM[i][1]}" r="7" fill="#14303F"/><text x="1074" y="${y+2}" class="lab">${t}</text><text x="1074" y="${y+34}" class="sub">${u}</text>`).join('')}</svg>`;
 say(done.predict()?'guessed':'predict');say('stomata');showPredict()}
function showPredict(){const ok=done.predict(),mine=KEYS.filter(k=>S.got[k]);panel('Predict first','Where are most of the stomata?',mine.map(k=>`<div class="guess">${leafSvg(k)}<strong id="g${k}">${PLANTS[k].name}</strong><div class="seg" role="group" aria-labelledby="g${k}">${['top','both','under'].map(v=>`<button data-k="${k}" data-v="${v}" aria-pressed="${S.guess[k]==v}">${v=='both'?'Both':SIDE[v]}</button>`).join('')}</div></div>`).join('')+factCard('predict'),`<button class="main" id="next" ${ok?'':'disabled'}>${ok?'Make a peel':mine.length>1?'Choose for every leaf':'Choose a side'}</button>`);
 on('[data-v]',d=>{S.guess[d.k]=d.v;Sound.play('tap');if(done.predict())say('guessed');showPredict();$('panel').querySelector(`[data-k=${d.k}][data-v=${d.v}]`).focus();tabs()},$('panel'));on('#next',()=>go('peel'))}

/* ---------- 3. the peel, on the table seen from above ---------- */
function peel(){const back=S.redo&&S.got[S.redo.leaf];
 Table.start($('scene'),{say,change:showPeel,made:madeSlide,resume:back?{...S.redo,picked:true}:null,turn(){Table.side(Table.state.side=='top'?'under':'top')},torn(q){S.redo=q;S.got[q.leaf]=false;Sound.play('wrong');say('torn')}});
 if(back)S.redo=null;else if(S.next){if(S.got[S.next.leaf])Table.choose(S.next.leaf,S.next.side);S.next=null}showPeel();
 if(!S.goggles){$('wear').hidden=false;say('goggles')}else say(back?'redoGot':S.slides.length?'again':'gogglesOn')}
$('wear').onclick=()=>{if(S.goggles)return;S.goggles=true;Sound.play('goggles');$('wear').classList.add('on');setTimeout(()=>{$('wear').hidden=true;$('wear').classList.remove('on');if(scene=='peel'){say('gogglesOn');showPeel()}},700)};
function madeSlide(q){S.slides.push({...q,marks:[],truth:null,done:false,nr:S.slides.filter(p=>p.leaf==q.leaf&&p.side==q.side).length});hush();Sound.play('right');say('made',{n:S.slides.length});showPeel();$('tray').scrollLeft=1e5}
function showPeel(){const T=Table.state,i=Table.step(),n=S.slides.length;if(!T)return;
 const steps=`<ol class="steps">${Table.STEPS.map((s,j)=>`<li class="${s[1]()?'done':j==3&&T.tape=='torn'?'miss':j==i?'now':''}"${j==i?' aria-current="step"':''}><b>${s[1]()?'✓':j==3&&T.tape=='torn'?'!':j+1}</b>${s[0]}</li>`).join('')}</ol>`,look=n?'<button class="quiet" id="look">Go to the microscope</button>':'';
 if(T.tape=='torn')panel('The copy tore','Wet varnish does not lift in one piece. Which step was missed?',steps,`<button class="main" id="new">Get a new leaf</button>`);
 else if(i==0)panel(n?'Make another slide':'Choose a leaf',n?`${n} on the plate.`:'Then choose the side to copy.',`<div class="leaves">${KEYS.map(k=>S.got[k]?slot(k,true,`aria-pressed="${T.leaf==k}"`):slot(k,false,'data-get="1"',`Get ${PLANTS[k].name.toLowerCase()}`)).join('')}</div><h3 id="sd">Which side?</h3><div class="seg" role="group" aria-labelledby="sd">${SIDES.map(v=>`<button data-v="${v}" aria-pressed="${T.side==v}">${SIDE[v]}</button>`).join('')}</div>`,
  `<button class="main" id="next" ${T.leaf&&S.goggles?'':'disabled'}>${T.leaf?'Use this side':'Choose a leaf'}</button>`+look);
 else panel(Table.STEPS[Math.min(i,7)][0],i>7?'Done!':Table.HELP[i],steps);
 on('.slot[data-k]',d=>{if(d.get)return go('collect');Sound.play('tap');Table.choose(d.k)},$('panel'));on('[data-v]',d=>{Sound.play('tap');Table.side(d.v)},$('panel'));on('#next',()=>{Table.pick();document.querySelector('[data-t=pen]')?.focus({preventScroll:true})});on('#look',()=>go('count'));on('#new',()=>go('collect'));
 tray();tabs()}

/* ---------- boxes over the scene: broken glass, and the real photo ---------- */
let back=null;function box(html,then){if($('call').hidden)back=document.activeElement;$('call').innerHTML=`<div>${html}</div>`;$('call').hidden=false;const x=$('call').querySelector('.main');x.focus();const shut=()=>{$('call').hidden=true;then?.();back?.isConnected&&back.focus?.()};x.onclick=shut;$('call').onkeydown=e=>{if(e.key=='Escape')shut();if(e.key=='Tab'){const f=[...$('call').querySelectorAll('button,a')],i=f.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();f[(i+f.length)%f.length].focus()}}}
function crack(){Sound.play('smash');hush();const q=S.at;box(`<img src="assets/teacher/36.webp" alt=""><p class="eye" style="color:var(--red)">Call your teacher</p><h2 id="callh">The slide cracked</h2><p>The lens pushed on the glass.</p><p><strong>Do not touch the glass. Tell your teacher. Near the slide, turn only the small knob.</strong></p><button class="main">My teacher has made it safe. Give me a new slide</button>`,()=>load(q))}
const COM='https://commons.wikimedia.org/wiki/File:',CC='https://creativecommons.org/licenses/',PHOTOS={
 tomato:{t:'Tomato',line:'photo',alt:'A print of tomato leaf skin with several stomata, each with two guard cells, and some big dark spots',what:'A print of a real tomato leaf, ×400. The big dark spots are not stomata.',by:'ChrisInMilton',page:'Solanum_lycopersicum_Leaf_epidermis_print_with_stomata_400x.jpg',lic:'CC BY-SA 4.0',url:'by-sa/4.0'},
 lily:{t:'Water lily',line:'photoLily',alt:'A print of the top of a water lily leaf, covered with very many small round stomata',what:'A print of the top of a yellow water lily leaf, a cousin of ours. It is about 0.45 mm wide, like our view at ×400. Each ring is one stoma.',by:'ChrisInMilton',page:'277_Yellow_Water_Lily_Nuphar_lutea_TOP_of_LEAF_epidermis_print.jpg',lic:'CC BY-SA 4.0',url:'by-sa/4.0',cut:', cropped'},
 tradescantia:{t:'Another plant',line:'photo',alt:'Leaf skin with two stomata, each with two green guard cells',what:'A real leaf skin under a microscope. This leaf is Tradescantia, not one of our three.',by:'Trương Minh Khải',page:'Stomata_of_Tradescantia_spathacea_leaves.jpg',lic:'CC BY 4.0',url:'by/4.0'}};
// at the microscope: the photo of the leaf on the stage, unless that would tell them something they have not found out (the other side of the lily)
const photoOf=q=>q.leaf=='tomato'?'tomato':q.leaf=='waterlily'&&q.side=='top'?'lily':'tradescantia';
function photo(k,all){Sound.play('tap');$('call').classList.add('wide-box');const p=PHOTOS[k];box(`<figure><img src="assets/photos/${k}.jpg" alt="${p.alt}"></figure><section><img src="${face('point')}" alt=""><h2 id="callh">Real stomata</h2>${all?`<div class="seg" role="group" aria-label="Which photo?">${Object.keys(PHOTOS).map(o=>`<button data-ph="${o}" aria-pressed="${o==k}">${PHOTOS[o].t}</button>`).join('')}</div>`:''}<p>${words(p.line)}</p><p class="cap">${p.what}<br>Photo: <a href="${COM+p.page}" target="_blank" rel="noopener">${p.by}</a>, <a href="${CC+p.url}" target="_blank" rel="noopener">${p.lic}</a>${p.cut||', made smaller'}</p><button class="main">Back</button></section>`,()=>$('call').classList.remove('wide-box'));
 on('[data-ph]',d=>{photo(d.ph,true);$('call').querySelector(`[data-ph=${d.ph}]`).focus()},$('call'))}

/* ---------- 4. the microscope: the same one as in the Virtual Microscope Lab. Everything on it works, in any order ---------- */
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,fmt=v=>v>=10?Math.round(v):Math.round(v*10)/10;
// the room is drawn at .8614 of its picture, moved by -420, -62. b: how far the blind is down, 0 to 1
let BLIND=.2,told=false;
const blindArt=b=>{const h=30+b*606,B=64+h,r=(x,y,w,q,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${q}" fill="${f}" ${o}/>`;return r(320,64,1260,h,'#6C9FB3')+Array.from({length:12},(_,i)=>r(320+i*105,64,8,h,'#5C8FA4')+r(328+i*105,64,20,h,'#86B4C6','opacity=".6"')).join('')+r(320,64,1260,16,'#0B2233','opacity=".22"')+r(320,B-6,1260,18,'#3C6D82')+r(320,B-6,1260,6,'#7FB0C2')+`<path d="M1408 ${B+12}v54" stroke="#3C6D82" stroke-width="7"/><circle cx="1408" cy="${B+88}" r="60" fill="transparent"/><circle cx="1408" cy="${B+88}" r="27" fill="#D9761F"/><circle cx="1405" cy="${B+84}" r="23" fill="#F4AD42"/><circle cx="1397" cy="${B+76}" r="9" fill="#FFE2A8"/>`};
function setBlind(b){BLIND=Math.max(0,Math.min(1,b));$('blind').innerHTML=blindArt(BLIND);$('blind').setAttribute('aria-valuenow',Math.round(BLIND*100));$('dark').setAttribute('opacity',(BLIND*.46).toFixed(3));
 if(BLIND>.8&&!told){told=true;say('dark')}}
function blindMoves(){const g=$('blind');let from=null;const y=e=>e.clientY/(g.getScreenCTM().a*606);
 g.onpointerdown=e=>{e.preventDefault();g.setPointerCapture(e.pointerId);from={y:y(e),b:BLIND};Sound.play('blind')};g.onpointermove=e=>{if(!from)return;const d=y(e)-from.y;if(Math.abs(d)>.01)from.moved=true;setBlind(from.b+d)};
 g.onpointerup=()=>{if(from&&!from.moved){const a=BLIND,z=a<.5?1:.06,t0=performance.now(),f=()=>{if(!g.isConnected)return;const t=Math.min(1,(performance.now()-t0)/600);setBlind(a+(z-a)*t*(2-t));if(t<1)requestAnimationFrame(f)};f()}from=null};g.onpointercancel=()=>{from=null};
 g.onkeydown=e=>{const d={ArrowDown:.1,ArrowUp:-.1,PageDown:.5,PageUp:-.5}[e.key];if(d){e.preventDefault();e.stopPropagation();Sound.play('blind');setBlind(BLIND+d)}};setBlind(BLIND)}
// the round view hangs beside the microscope, over the empty wall
function placeView(){if(scene!='count')return;const m=$('scene').querySelector('svg').getScreenCTM(),q=$('stage').getBoundingClientRect(),r=255*m.a;$('view').style.cssText=`width:${2*r}px;height:${2*r}px;left:${1147*m.a+m.e-q.left-r}px;top:${372*m.d+m.f-q.top-r}px`}
// the microscope is made once and put back each time
let M=null,seen='';const FOV=()=>18000/M.scope.lens; // width of the round view, in µm
const home=q=>DATA[q.leaf][q.side].squares[q.nr%3],centre=()=>{const[a,b]=home(S.at);return[a-1000*M.scope.sx,b-1000*M.scope.sy]};
const ready=()=>!!S.at&&!!M.L.slideOn(M.scope)&&M.scope.lamp&&M.scope.lens==40&&!M.turning&&!M.slide.cracked&&M.L.sharp(M.scope);
const inSquare=()=>SLIDES.inSquare(DATA[S.at.leaf][S.at.side].pe,...centre());
function layers(q){ // the skin is painted once and then only shifted while the slide moves a little: painting it takes about a tenth of a second
 let old={};return[{h:0,paint(x){const W=x.canvas.width,u=1.5*FOV()/W,[cx,cy]=centre();if(old.u!=u||Math.hypot(cx-old.cx,cy-old.cy)>120*u){const c=document.createElement('canvas');c.width=c.height=W;const b=c.getContext('2d');b.translate(W,W);b.rotate(Math.PI);DATA[q.leaf][q.side].paint(b,cx,cy,u,W);old={u,cx,cy,c}}
  x.setTransform(1,0,0,1,0,0);x.drawImage(old.c,(cx-old.cx)/u,(cy-old.cy)/u)}}]}
function engineSays(t){if(/Tell your teacher/.test(t))crack();else if(/^Stop!/.test(t))say('touch');else if(/^No room/.test(t))say('noRoom')}
function count(){M||=Scope({say:engineSays,change:showCount});
 $('scene').innerHTML=`<svg viewBox="0 50 1440 1000">${ART.DEFS}<image href="assets/room.webp" x="-420" y="-62" width="2412" height="1120"/><rect id="dark" x="-900" y="-900" width="3400" height="2800" fill="#0B2233" pointer-events="none"/><g transform="translate(-420 -62) scale(.8614)"><g id="blind" role="slider" tabindex="0" aria-label="Window blind" aria-valuemin="0" aria-valuemax="100" aria-orientation="vertical"></g></g><path id="ray" d="M738 84L1040 160V584L752 128Z" fill="#fff" pointer-events="none"/><ellipse cx="410" cy="828" rx="330" ry="26" fill="#5A3A1C" opacity=".35" pointer-events="none"/><g id="bench" transform="translate(30 62) scale(.4875) translate(-460 540)"></g></svg>`;
 $('bench').append(M.stage);$('view').replaceChildren(M.view);blindMoves();placeView();
 M.scope.x=M.scope.home=1000;M.slide.home=2060;S.at=null;seen='';
 panel('Look through the microscope','','<div id="work"></div>');$('work').append(M.controls);
 $('work').insertAdjacentHTML('beforeend',`<div class="knobs">${[['coarse','Big knob'],['fine','Small knob']].map(([k,t])=>`<div class="knob"><button data-turn="-1" data-n="${k}" aria-label="${t}, down">◀</button>${t}<button data-turn="1" data-n="${k}" aria-label="${t}, up">▶</button></div>`).join('')}</div>`);
 takeOff();say(S.slides.length?'scope':'noSlides')}
// the stage is empty; the slide is back on the plate
function takeOff(){S.at=null;seen='';if(M.slide.parent)M.L.detach(M.slide);M.slide.x=9000;M.place();M.wake();showCount()}
function load(q){S.at=q;S.want=null;seen='';Sound.play('put');hush();M.slide.x=2060;M.fresh(name(q),layers(q),DATA[q.leaf][q.side].lift);M.place();showCount()}
// a slide is carried from the plate to the stage: drag it, or click it and then click the stage
let carry=null;const overStage=e=>{const r=$('spot').getBoundingClientRect();return e.clientX>r.left-20&&e.clientX<r.right+20&&e.clientY>r.top-30&&e.clientY<r.bottom+30};
function lift(q,b,e){const g=document.createElement('div'),r=$('mstage').getBoundingClientRect(),s=$('stage').getBoundingClientRect(),w=b.getBoundingClientRect().width;g.id='carried';g.style.width=w+'px';g.append(b.querySelector('svg').cloneNode(true));document.body.append(g);Sound.play('tap');carry={q,g,x:e.clientX,y:e.clientY};b.classList.add('gone');
 const t=document.createElement('div');t.id='spot';t.style.cssText=`left:${r.left-s.left}px;top:${r.top-s.top-14}px;width:${r.width}px;height:${Math.min(r.height,70)}px`;$('stage').append(t);follow(e)}
const follow=e=>{carry.g.style.translate=`calc(${e.clientX}px - 50%) calc(${e.clientY}px - 50%)`};
function putBack(){if(!carry)return;carry.g.remove();$('spot').remove();carry=null;document.querySelector('#tray .gone')?.classList.remove('gone')}
function letGo(e){const q=carry.q,ok=overStage(e);putBack();if(ok)load(q);else say('onStage')}
addEventListener('pointermove',e=>{if(!carry)return;if(Math.hypot(e.clientX-carry.x,e.clientY-carry.y)>12)carry.far=true;follow(e)});
addEventListener('pointerup',e=>{if(carry){if(carry.far&&!carry.waits)letGo(e);else if(!carry.waits)carry.waits=true;return}
 // a slide that is pulled off the stage goes back to the plate
 setTimeout(()=>{if(scene=='count'&&S.at&&!M.slide.held&&!M.L.slideOn(M.scope)&&$('call').hidden)takeOff()},700)});
addEventListener('pointerdown',e=>{if(carry?.waits){e.preventDefault();e.stopPropagation();letGo(e)}},true);
addEventListener('pointercancel',putBack);addEventListener('keydown',e=>{if(e.key=='Escape')putBack()});
// what to do next. They may do something else
const hint=()=>{const m=M.scope,o=M.L.off(m);if(!S.at)return'Drag a slide from the plate onto the stage.';if(!m.lamp)return'Click the lamp switch on the base.';if(M.L.look(m).dim>=.75)return'Too dark. Open the diaphragm, or make it brighter.';
 if(!M.L.sharp(m))return m.lens==4?(o>0?'You went past the sharp point. Turn the big knob back a little.':'Turn the big knob slowly until it is sharp.'):'Turn the small knob a little, until it is sharp.';
 if(m.lens<40)return'Sharp! Click the lenses to go closer, up to ×400.';if(m.lens==100)return'×1000 is too close to count. Click the lenses, and come back to ×400.';
 return S.at.done?'Counted. Take another slide, or type your results.':'Count the stomata in the blue square. Click each one to mark it.'};
const marked=(m,s)=>Math.hypot(m[0]-s.x,m[1]-s.y)<1;
function showCount(){if(scene!='count'||!M||!$('work'))return;const q=S.at,ok=ready(),m=M.scope;$('ray').setAttribute('opacity',m.lamp?.3:0);
 if(q){const on40=m.lens==40&&!M.turning&&m.lamp&&M.L.slideOn(m);M.view.querySelector('.square').style.display=on40?'':'none';const[cx,cy]=centre(),k=600/FOV();M.view.querySelector('.marks').innerHTML=!M.L.slideOn(m)||!m.lamp?'':q.marks.map(([x,y])=>`<circle class="mark" cx="${(300-(x-cx)*k).toFixed(1)}" cy="${(300-(y-cy)*k).toFixed(1)}" r="${Math.max(5,18*k).toFixed(1)}"/>`).join('');
  if(ok&&!q.done)q.truth=inSquare().length;
  if(ok&&!q.told){q.told=true;Sound.play('ready');say(q.truth?'sharp':'zero')}}
 const left=S.slides.some(p=>!p.done),key=[S.slides.indexOf(q),hint(),ok,q?.done,left].join();if(key==seen)return;seen=key;
 $('panel').querySelector('h2').textContent=q?name(q):S.slides.length?'Take a slide':'No slides yet';$('panel').querySelector('.lead').textContent=S.slides.length?hint():'Make a slide at the table first.';
 $('foot').innerHTML=!q?`<button class="${S.slides.length?'quiet':'main'}" id="more1">Make a slide</button>${S.slides.length&&!left?'<button class="main" id="next">Type the results</button>':''}`:`<div class="pair"><button class="quiet" id="photo" ${q.truth||q.done?'':'disabled'}>Real photo</button><button class="quiet" id="more1">Make a slide</button></div>`+(q.done?`<button class="main" id="next">${left?'Next slide':'Type the results'}</button>`:`<button class="main" id="count" ${ok?'':'disabled'}>I have counted</button>`);
 on('#photo',()=>photo(photoOf(q)));on('#more1',()=>go('peel'));on('#count',()=>{q.done=true;Sound.play(S.slides.some(p=>!p.done)?'right':'finish');say('counted');showCount();tabs()});
 on('#next',()=>{if(!left)return go('results');takeOff();say('nextSlide')});tray(load)}
// a click on the round picture marks a stoma, or takes the mark away
$('view').addEventListener('click',e=>{const q=S.at;if(!q||!ready())return;const r=M.view.getBoundingClientRect(),k=FOV()/r.width,[cx,cy]=centre(),x=cx-(e.clientX-r.left-r.width/2)*k,y=cy-(e.clientY-r.top-r.height/2)*k;
 const near=FIELD.inView(DATA[q.leaf][q.side].pe,x,y,17).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!near)return say('notStoma');const i=q.marks.findIndex(m=>marked(m,near));i<0?q.marks.push([near.x,near.y]):q.marks.splice(i,1);Sound.play('tap');showCount()});
// knobs turn while they are held down; every part makes its sound
let turning=0,was=null;const turnKnob=b=>{if(!M?.stage.isConnected)return;M.knob(b.n,+b.turn*(b.n=='coarse'?.012:.01));M.wake()};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-turn]');if(!b)return;const d={...b.dataset};turnKnob(d);clearInterval(turning);const t0=performance.now();turning=setInterval(()=>{if(performance.now()-t0>300)turnKnob(d)},50)});
for(const ev of['pointerup','pointercancel','blur'])addEventListener(ev,()=>clearInterval(turning));
document.addEventListener('click',e=>{const b=e.target.closest('[data-turn]');if(b&&e.detail==0)turnKnob(b.dataset)}); // Enter or Space
setInterval(()=>{if(!M?.stage.isConnected)return was=null;const m=M.scope,now=[m.lens,m.lamp,m.z];if(was){if(now[0]!=was[0]&&S.at==was[3])Sound.play('lens');if(now[1]!=was[1])Sound.play('lamp');if(now[2]!=was[2]&&S.at==was[3])Sound.play('knob')}was=[...now,S.at]},60);

/* ---------- 5. results: everybody types what they counted. A box says only "fits" or "check again", never the answer ---------- */
const esc=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`),BOXES=KEYS.flatMap(leaf=>SIDES.map(side=>({leaf,side,id:leaf+side})));
let FRIENDS=[{name:'',v:{}}];try{const f=JSON.parse(sessionStorage['stomata-friends']);if(Array.isArray(f)&&f.length&&f.every(p=>typeof p.name=='string'&&p.v&&typeof p.v=='object'))FRIENDS=f}catch{}
const keepFriends=()=>{try{sessionStorage['stomata-friends']=JSON.stringify(FRIENDS)}catch{}},people=()=>[{name:'Me',v:S.mine},...FRIENDS];
// close enough? My own count: next to the square I really looked at. A friend looked at another place of the same leaf, so chance is allowed for: 2.5 times the spread that counts of this size have
function fits(who,leaf,side,n){const mine=who?[]:S.slides.filter(q=>q.leaf==leaf&&q.side==side&&q.truth!=null);if(mine.length)return mine.some(q=>MODEL.accepted(n,q.truth));const m=PLANTS[leaf][side=='top'?'upper':'lower']*(MODEL.SQUARE_UM/1000)**2;return m?Math.abs(n-m)<=2.5*Math.sqrt(m)+1&&(n>0||m<3):n==0}
const good=(p,i,b)=>{const n=p.v[b.id];return Number.isInteger(n)&&fits(i,b.leaf,b.side,n)},means=k=>SIDES.map(side=>{const b={leaf:k,side,id:k+side},a=people().map((p,i)=>good(p,i,b)?p.v[b.id]:null).filter(v=>v!=null);return a.length?mean(a):null});
function results(){say('results');showResults()}
function showResults(){const P=people();
 $('scene').innerHTML=`<div id="sheet"><h2>Our results</h2><p>Stomata in one blue square (0.25 mm wide)</p><div id="roll"><table><thead><tr><th>Leaf and side</th>${P.map((p,i)=>`<th>${i?`<input class="who" data-w="${i}" maxlength="14" autocomplete="off" aria-label="Name of friend ${i}" placeholder="${i>1?'Friend '+i:'Lab partner'}" value="${esc(p.name)}">`:'Me'}</th>`).join('')}<th><button id="add" class="quiet">+ Friend</button></th></tr></thead><tbody>${BOXES.map(b=>`<tr><td><span class="lf">${leafSvg(b.leaf)}<span>${PLANTS[b.leaf].name}<small>${SIDE[b.side].toLowerCase()}</small></span></span></td>${P.map((p,i)=>`<td data-c="${i}-${b.id}"><input class="num" data-i="${i}" data-b="${b.id}" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="${i?esc(p.name)||'Friend '+i:'Me'}: ${PLANTS[b.leaf].name}, ${SIDE[b.side].toLowerCase()}" value="${p.v[b.id]??''}"><em></em></td>`).join('')}<td></td></tr>`).join('')}</tbody></table></div></div>`;
 BOXES.forEach(b=>P.forEach((p,i)=>mark(i,b)));
 panel('Type your counts','Yours first. Then your lab partner’s, from their own computer.','<ul class="key"><li class="ok"><em>✓</em>It fits well.</li><li class="no"><em>↻</em>Check it again.</li></ul><p class="small">A small difference is normal: you both looked at different places.</p>','<button class="main" id="next">Compare the leaves</button><button class="quiet" id="look">Back to the microscope</button>');
 on('#next',()=>go('compare'));on('#look',()=>go('count'));
 $('add').onclick=()=>{Sound.play('tap');FRIENDS.push({name:'',v:{}});keepFriends();showResults();$('roll').scrollLeft=1e5;document.querySelector(`[data-w="${FRIENDS.length}"]`).focus()};
 document.querySelectorAll('.who').forEach(e=>e.onchange=()=>{FRIENDS[e.dataset.w-1].name=e.value.trim();keepFriends()});
 document.querySelectorAll('.num').forEach(e=>{e.onchange=()=>typed(e);e.onkeydown=k=>{const d={Enter:1,ArrowDown:1,ArrowUp:-1}[k.key];if(!d)return;k.preventDefault();const all=[...document.querySelectorAll(`.num[data-i="${e.dataset.i}"]`)];(all[all.indexOf(e)+d]||e).focus();if(k.key=='Enter'&&all.at(-1)==e)e.blur()}})}
function mark(i,b){const c=document.querySelector(`[data-c="${i}-${b.id}"]`),p=people()[i],has=p.v[b.id]!=null,ok=has&&good(p,i,b);c.className=has?ok?'ok':'no':'';c.lastChild.innerHTML=!has?'':ok?'✓':i?'↻':`<button aria-label="Look again: ${PLANTS[b.leaf].name}, ${SIDE[b.side].toLowerCase()}">↻</button>`;const x=c.querySelector('button');if(x)x.onclick=()=>lookAgain(b)}
function lookAgain(b){const q=S.slides.findLast(q=>q.leaf==b.leaf&&q.side==b.side);if(q){q.done=false;q.marks=[];S.want=q;go('count')}else{S.next=b;go('peel')}}
function typed(e){const i=+e.dataset.i,b=BOXES.find(b=>b.id==e.dataset.b),p=people()[i],t=e.value.trim(),v={leaf:PLANTS[b.leaf].name.toLowerCase(),side:SIDE[b.side].toLowerCase(),who:p.name||(i>1?'your friend':'your lab partner')};
 if(t&&!/^\d{1,2}$/.test(t)){e.value='';delete p.v[b.id];Sound.play('wrong');say('number')}else{if(t)p.v[b.id]=+t;else delete p.v[b.id];if(t){const ok=good(p,i,b);hush();Sound.play(ok?'write':'wrong');say(ok?'good':i?'friend':'recheck',v)}}
 keepFriends();mark(i,b);tabs()}
// what the two means say; null while one side is missing
const verdict=([a,b])=>a==null||b==null?null:a==0&&b==0?'none':MODEL.pattern(a,b),WORDS=(p,[a,b])=>({none:'No stomata found',both:'Plenty on both sides',top:b==0?'Only on the top':'Most on the top',under:a==0?'Only on the underside':'Most on the underside'})[p]||'Not counted yet';

/* ---------- 6. compare ---------- */
const pores=m=>!m?0:m<2?1:Math.min(6,Math.round(2+m/7)),QUIZ=[['A plant gets no water for days. What do its stomata do?',['They close, to save water.','They open, to let water in.','Nothing. They cannot move.'],'Guard cells without water go soft, and the holes close.'],['A new leaf has 2 holes on top and 24 underneath. Which leaf is it most like?',['Tomato','Water lily','Maize'],'Tomato: most holes are underneath. Compare the two sides.']];
function compare(){const M=Object.fromEntries(KEYS.map(k=>[k,means(k)])),max=Math.max(1,...Object.values(M).flat()),FOUND=S.found=Object.fromEntries(KEYS.map(k=>[k,verdict(M[k])])),all=KEYS.every(k=>FOUND[k]);
 $('scene').innerHTML=KEYS.map(k=>`<article class="card"><div class="pic"><svg viewBox="${{tomato:'0 180 427 250',waterlily:'0 400 427 250',maize:'0 200 427 250'}[k]}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PLACES[k]()}</svg></div><h3>${PLANTS[k].name}</h3><svg class="cut" viewBox="0 0 700 592" role="img" aria-label="${PLANTS[k].name} leaf cut open${FOUND[k]?', with its holes':''}">${ART.section({W:700,top:pores(M[k][0]),under:pores(M[k][1]),id:k,tall:k!='maize'})}</svg>
  <div class="bars">${SIDES.map((v,i)=>`<div class="${v=='under'?'un':''}"><span>${SIDE[v]}</span><u style="width:${(M[k][i]||0)/max*100}%"></u><em>${M[k][i]==null?'–':fmt(M[k][i])}</em></div>`).join('')}</div><p>${WORDS(FOUND[k],M[k])}</p></article>`).join('');
 say(FOUND.waterlily=='top'?'lily':all?'compare':'compareSome');showCompare(all)}
function showCompare(all){panel('Which has more, and where?','And why there?',`<ul class="whys">${KEYS.map(k=>`<li>${leafSvg(k)}<div><strong>${PLANTS[k].name}</strong><span>You said: ${S.guess[k]?SIDE[S.guess[k]].toLowerCase():'–'}. You found: ${S.found[k]=='none'?'none':S.found[k]?SIDE[S.found[k]].toLowerCase():'–'}${S.found[k]&&S.guess[k]==S.found[k]?' ✓':''}</span>${S.found[k]?`<p>${WHY[k]}</p>`:''}</div></li>`).join('')}</ul>${QUIZ.map(([q,a,w],i)=>{const g=S.answers[i],order=i?[0,1,2]:[1,0,2];return`<h3>${q}</h3><div class="opts">${order.map(j=>`<button data-q="${i}" data-a="${j}" class="${g==j?j?'no':'yes':''}">${a[j]}</button>`).join('')}</div>${g==null?'':`<p class="why">${g==0?w:i?'Not quite. Look at the two sides again.':'Not quite. Think of the guard cells.'}</p>`}`}).join('')}`+factCard('compare'),'<button class="main" id="photo">See real photos</button><div class="pair"><button class="quiet" id="back">Results</button><button class="quiet" id="again">Start again</button></div>');
 on('[data-q]',d=>{S.answers[d.q]=+d.a;Sound.play(+d.a?'wrong':'right');showCompare(all);tabs();$('panel').querySelector(`[data-q="${d.q}"][data-a="${d.a}"]`).focus()},$('panel'));on('#photo',()=>photo('tomato',true));on('#back',()=>go('results'));
 // everything typed would be lost, so ask once more
 on('#again',(d,b)=>{if(!b.sure){b.sure=true;b.textContent='Clear all?';return}FRIENDS=[{name:'',v:{}}];keepFriends();S=newLab();DATA=SLIDES.make(S.seed);talked=false;go('collect')})}

/* ---------- top bar and side panel ---------- */
function muteHim(v,told){document.body.classList.toggle('muted',v);$('mute').setAttribute('aria-pressed',v);$('mute').textContent=(v?'Unmute':'Mute')+' Mr. Aruvi';keep('aravind-mute',v);if(v){hush();if(!$('talk').hidden)talk(99)}else if(told)say('back')}
$('mute').onclick=()=>muteHim(!document.body.classList.contains('muted'),true);$('sound').onclick=()=>{Sound.mute=!Sound.mute;$('sound').setAttribute('aria-pressed',!Sound.mute)};
const slim=v=>{document.body.classList.toggle('slim',v);keep('bar-hidden',v)};$('bar').onclick=()=>{slim(true);$('unbar').focus()};$('unbar').onclick=()=>{slim(false);$('bar').focus()};
$('side').onclick=()=>{const w=document.body.classList.toggle('wide');$('side').setAttribute('aria-expanded',!w);$('side').setAttribute('aria-label',w?'Show the side panel':'Hide the side panel')};
new ResizeObserver(()=>{placeView();aim();M?.wake()}).observe($('stage'));muteHim(!!kept('aravind-mute'));slim(!!kept('bar-hidden'));go('collect');
