// The teacher character. It listens to the simulation's own messages and changes none of its science or physics.
// index.html here is an exact copy of ../starch-test/index.html plus the one line that loads this file.
(()=>{
const el=(t,a)=>Object.assign(document.createElement(t),a),stage=$('stage'),say$=$('say');
// every face is a picture plus see-through layers: -b closed eyes, -m the other mouth shape, -h the waving hand
const STILL=['focus'],src=(k,x='')=>`img/${k+x}.webp`;
const DUCK='<svg viewBox="0 0 40 34"><path d="M4 19Q1 12 6 13Q11 18 18 16Q15 12 16 8Q18 1 25 2Q32 3 32 10Q32 14 29 17Q35 21 31 27Q27 32 16 31Q6 30 4 19Z" fill="#ffd23f" stroke="#14303f" stroke-width="2" stroke-linejoin="round"/><path d="M31 8Q39 7 39 11Q36 14 31 13Z" fill="#f08a24" stroke="#14303f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="26" cy="8.500" r="2" fill="#14303f"/><path d="M11 22Q17 27 23 21" fill="none" stroke="#d99a12" stroke-width="2.400" stroke-linecap="round"/></svg>';
const STAR='<svg viewBox="0 0 40 40"><path d="M20 3L25 15L38 16L28 24L31 37L20 30L9 37L12 24L2 16L15 15Z" fill="#fff27a" stroke="#14303f" stroke-width="2.200" stroke-linejoin="round"/></svg>';
function pose(f,k,talk=3){if(f.dataset.pose!=k||k=='soot'&&talk){f.dataset.pose=k;
    f.innerHTML=`<img src="${src(k)}" alt=""><img class="lids" src="${src(k,'-b')}" alt="">`+(STILL.includes(k)?'':`<img class="lips" src="${src(k,'-m')}" alt="">`)+(k=='wave'?`<img class="palm" src="${src(k,'-h')}" alt="">`:'');
    if(k=='soot')for(let i=0;i<6;i++){const e=f.appendChild(el('i',{className:'orbit',innerHTML:i%2?STAR:DUCK})),at=p=>{const a=(p+i/6)*2*Math.PI,s=Math.sin(a);return{left:50+48*Math.cos(a)+'%',top:13+9*s+'%',scale:`${(s<0?-1:1)*(1+.25*s)} ${1+.25*s}`,zIndex:s>0?3:0}}; // a ring round the head: in front, then behind
      Object.assign(e.style,at(0));if(!calm)e.animate([...Array(33)].map((_,n)=>at(n/32)),{duration:2600,iterations:Infinity})}}
  const m=f.querySelector('.lips');if(m){m.style.animation='none';m.offsetWidth;m.style.animation='';m.style.animationIterationCount=talk}return f}
const figure=(id,k,talk)=>pose(el('span',{id,className:'fig'}),k,talk),chat=t=>Math.min(16,Math.max(4,Math.round(t.length/9)));
for(const k of['wave','think','excited','careful','doubt','shock','panic','soot','smile','goggles','focus','thumbs','proud','puzzled'])for(const x of['','-b',...STILL.includes(k)?[]:['-m']])new Image().src=src(k,x);
document.head.append(el('style',{textContent:`
body:has(#welcome[open]) #say{visibility:hidden}
body:has(main[data-drop],#teacher[open]) #face{visibility:hidden}
.fig{display:block;position:relative;width:max-content;pointer-events:none}
.fig img{display:block;height:100%;position:relative;z-index:1;transform-origin:50% 100%;animation:breathe 3.4s ease-in-out infinite alternate}
.fig img+img{position:absolute;left:0;top:0;width:100%}
.fig .lids{opacity:0;animation:breathe 3.4s ease-in-out infinite alternate,blink 4.3s infinite}
.fig .lips{opacity:0;animation:breathe 3.4s ease-in-out infinite alternate,talk .28s}
.fig .palm{transform-origin:14.4% 42.2%;z-index:0;animation:palm .42s ease-in-out 9 alternate}
.fig[data-pose=soot] img{animation-name:dizzy}.fig[data-pose=soot] .lids{animation:dizzy 3.4s ease-in-out infinite alternate,blink 1.5s infinite}.fig[data-pose=soot] .lips{animation:dizzy 3.4s ease-in-out infinite alternate,talk .28s}
.orbit{position:absolute;width:17%;translate:-50% -50%}.orbit svg{display:block;width:100%}
@keyframes breathe{to{transform:scaleY(1.012)}}@keyframes dizzy{from{transform:skewX(-2.5deg)}to{transform:skewX(2.5deg)}}
@keyframes blink{0%,90%,96%,100%{opacity:0}91%,95%{opacity:1}}@keyframes talk{0%,49%{opacity:0}50%,100%{opacity:1}}@keyframes palm{from{transform:rotate(-9deg)}to{transform:rotate(13deg)}}
#drop{position:absolute;height:clamp(84px,27%,200px);z-index:2;visibility:hidden}
main[data-drop] #drop{visibility:visible}
#drop[data-pose=soot]{height:clamp(110px,40%,300px)}
main[data-drop] #say{width:max-content;transform:none;background:#fff;color:var(--ink);border:3px solid #a82e20;border-radius:16px;padding:12px 18px;font-size:16px}
main[data-drop] #say::before{content:"";position:absolute;left:-18px;top:calc(50% - 9px);border:9px solid transparent;border-left:0;border-right:17px solid #a82e20}
main[data-from=right] #say::before{left:auto;right:-18px;border:9px solid transparent;border-right:0;border-left:17px solid #a82e20}
#welcome{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;background:none;overflow:hidden}
#welcome::backdrop{background:#0c2838b8}
#welcome .fig{position:absolute;left:5vw;bottom:0;height:min(80dvh,88vw);animation:rise .55s cubic-bezier(.3,1.4,.5,1)}
#welcome .bust{height:min(58dvh,62vw)}
@keyframes rise{from{translate:0 100%}}
#talk{position:absolute;left:min(46vw,calc(5vw + 62dvh));right:5vw;top:14dvh;max-width:600px;background:#fff;border:3px solid var(--ink);border-radius:22px;padding:24px 28px;font-size:18px}
#talk::before{content:"";position:absolute;left:-27px;top:90px;border:13px solid transparent;border-left:0;border-right:25px solid var(--ink)}
#talk::after{content:"";position:absolute;left:-21px;top:93px;border:10px solid transparent;border-left:0;border-right:21px solid #fff}
#talk h2{font-size:32px;line-height:1.15;margin:0 0 10px;font-weight:600}#talk p{margin:0 0 12px}
#talk button{background:var(--soft)}#talk .go{background:var(--go);color:#fff;font-size:18px;padding:12px 22px;margin-right:8px}
#face{height:104px;margin:-8px 0 0 auto}
#tPic{height:24dvh;max-height:200px;position:absolute;bottom:100%;left:50%;translate:-50% -8px}
@media(min-height:561px){#teacher{overflow:visible;margin-top:26dvh}}
@media(max-height:560px){#face,#tPic{display:none}main[data-drop] #say{font-size:14px;padding:8px 12px}#talk{top:4dvh;padding:12px 16px;font-size:14px}#talk h2{font-size:21px;margin-bottom:5px}#talk p{margin-bottom:7px}#talk .go{font-size:15px;padding:8px 14px}}
@media(min-height:380px) and (max-height:560px) and (min-width:800px){#teacher{overflow:visible}#tPic{display:block;height:50dvh;left:auto;right:100%;bottom:0;translate:-4px 0}}
@media(max-width:820px) and (orientation:portrait){#face{height:84px}main[data-drop] #say{font-size:13px;padding:7px 11px}
 #talk{left:5vw;top:5dvh;padding:18px;font-size:16px}#talk h2{font-size:25px}#talk::before{left:70px;top:100%;border:13px solid transparent;border-bottom:0;border-top:25px solid var(--ink)}#talk::after{left:73px;top:100%;border:10px solid transparent;border-bottom:0;border-top:20px solid #fff}#welcome .fig{height:min(50dvh,100vw)}#welcome .bust{height:min(40dvh,70vw)}}
@media(prefers-reduced-motion:reduce){#welcome .fig,.fig img,.fig .lids,.fig .lips,.fig .palm,.fig[data-pose=soot] :is(img,.lids,.lips){animation:none}}`}));

/* ---------- a mistake: comes in from the top, a side or the bottom, and says what went wrong ---------- */
const drop=stage.appendChild(figure('drop','careful')),WAYS=['top','left','bottom','right'],AWAY={top:'0 -115%',bottom:'0 115%',left:'-115% 0',right:'115% 0'},TURN={top:'180deg',left:'90deg',right:'-90deg',bottom:'0deg'};
let timer,lastTip='',turnNo=0,from='top',shown=0,move$;
// puts the figure flat against its edge, with the speech bubble beside the face
function place(){if(!stage.dataset.drop)return;const W=drop.offsetWidth,H=drop.offsetHeight,w=stage.clientWidth,h=stage.clientHeight,gap=24,cam=S.scene=='lab'&&w>500?130:10,s=say$.style,d=drop.style;
  const tall=from=='left'||from=='right',wide=tall?H:W,x0=from=='bottom'&&w>700?w*.34:8;s.left=s.top='0';s.maxWidth=Math.min(520,w-x0-wide-gap-(from=='bottom'?10:cam))+'px';
  const bw=say$.offsetWidth,bh=say$.offsetHeight,x=from=='top'?Math.max(8,(w-W-gap-bw)/2-40):x0,y=from=='right'?58:12,faceY=from=='top'?H*.42:from=='bottom'?h-H*.6:y+W/2;
  if(tall){d.left=(from=='left'?0:w-H)+(H-W)/2+'px';d.top=y+(W-H)/2+'px'}else{d.left=x+'px';d.top=(from=='top'?0:h-H)+'px'}
  d.rotate=TURN[from];s.left=(from=='right'?w-H-gap-bw:(tall?H:x+W)+gap)+'px';s.top=Math.max(10,Math.min(h-bh-10,faceY-bh/2))+'px'}
const slide=(a,b,o)=>{move$?.cancel();if(!calm)move$=drop.animate([{translate:a},{translate:b}],o)};
function up(){clearTimeout(timer);if(!stage.dataset.drop)return;delete stage.dataset.drop;delete stage.dataset.from;say$.style.cssText='';
  if(!calm){drop.style.visibility='visible';slide('0 0',AWAY[from],{duration:280,easing:'ease-in'});move$.onfinish=()=>drop.style.visibility=''}}
function down(k,way){clearTimeout(timer);const here=stage.dataset.drop,t=say$.textContent;if(!here){from=way||WAYS[turnNo++%4];shown=N()}
  drop.style.visibility='';pose(drop,k,chat(t));stage.dataset.drop=k;stage.dataset.from=from;place();if(!here)slide(AWAY[from],'0 0',{duration:520,easing:'cubic-bezier(.3,1.35,.5,1)'});timer=setTimeout(up,2500+t.length*55)}
drop.addEventListener('load',place,true);addEventListener('resize',place);
stage.addEventListener('pointerdown',()=>{if(N()-shown>1)up()}); // out of the way as soon as the student carries on
const look=t=>/^DANGER|overflow/.test(t)?'panic':/broke|spilled/.test(t)?'shock':t==lastTip?'doubt':/hides|cannot tell/.test(t)?'think':'careful';
const say0=say;say=(t,warn)=>{say0(t,warn);if(warn&&!S.halt){down(look(t));lastTip=t}else up()};

/* ---------- an accident: the same face sits on top of the "Call your teacher" box ---------- */
const tPic=figure('tPic','shock');$('teacher').prepend(tPic);
const teacher0=teacher;teacher=(k,wait)=>{if(S.halt)return;teacher0(k,wait);up();pose(tPic,k=='boom'?'soot':k=='burner'?'panic':'shock',12);
  if(k=='boom')setTimeout(()=>S.halt=='boom'&&!$('teacher').open&&down('soot','bottom'),800),setTimeout(up,3200)};
$('teacher').addEventListener('close',up);

/* ---------- the side panel: a small face that goes with the step ---------- */
const mood=()=>{const g=G[S.scene],k=stepNow();if(k<0)return S.scene=='house'?'thumbs':'proud';if(S.scene=='house')return k==3?'careful':'smile';
  if(!cutLeaves().length)return'think';return k==0?'goggles':k==g.length-1?lacking().length?'puzzled':'think':k==5||k==6?'careful':k==9?'focus':'smile'};
const guide0=guide;guide=()=>{guide0();$('card').prepend(figure('face',mood()))};
$('card').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b&&$('face'))pose($('face'),b.classList.contains('go')?'thumbs':'doubt',6)});
guide();

/* ---------- welcome ---------- */
const TALK=[
 ['wave','Hello! Welcome to my laboratory','<p>Look at the plants behind me. They have no mouth and no kitchen, yet they make their own food.</p><p>Do you know how?</p>','Tell me how'],
 ['think','Did you know? Leaves make starch','<p>Green leaves use <b>light</b> to turn <b>carbon dioxide</b> and <b>water</b> into a sugar called <b>glucose</b>. Oxygen is released too. This is <b>photosynthesis</b>.</p><p>The leaf stores some of the glucose as <b>starch</b>. So starch is our clue: if we find new starch in a leaf, photosynthesis has happened there.</p>','What if it stops?'],
 ['excited','Can we stop a leaf making food?','<p>Photosynthesis needs <b>light</b>, <b>carbon dioxide</b>, <b>water</b> and <b>chlorophyll</b>. We will test three of them.</p><p>We will not remove water: without it the whole plant suffers, so the test would not be fair.</p><p>First, tell me what you think will happen. Then it is your turn to do the experiment!</p>','Make my predictions']];
if(!S.started){
  const w=document.body.appendChild(el('dialog',{id:'welcome'}));w.setAttribute('aria-labelledby','talkH');
  const turn=i=>{const[k,h,t,b]=TALK[i];w.innerHTML=`<div id="talk"><h2 id="talkH">${h}</h2>${t}<button class="go">${b}</button>${i<2?'<button>Skip</button>':''}</div>`;
    const f=figure('',k,chat(t)*1.5|0);f.classList.toggle('bust',i>0);w.prepend(f);const[next,skip]=w.querySelectorAll('button');next.onclick=()=>i<2?turn(i+1):w.close();if(skip)skip.onclick=()=>w.close();next.focus()};
  const page0=page;page=i=>{page0(i);if(i==2&&w.open)w.close()}; // the side panel goes straight to the predictions
  w.onclose=()=>{side(true);if(!S.started){page0(2);say('Choose what you think you will find, then press “Start the experiment”.')}};
  side(false);turn(0);w.showModal();w.querySelector('.go').focus()}
})();
