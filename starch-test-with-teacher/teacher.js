// The teacher character. It listens to the simulation's own messages and changes none of its science or physics.
// index.html here is an exact copy of ../starch-test/index.html plus the one line that loads this file.
(()=>{
const pic=k=>`img/${k}.webp`,el=(t,a)=>Object.assign(document.createElement(t),a),stage=$('stage');
for(const k of['wave','think','excited','careful','doubt','shock','panic','soot','smile','goggles','focus','thumbs','proud','puzzled'])new Image().src=pic(k);
document.head.append(el('style',{textContent:`
body:has(#welcome[open]) #say{visibility:hidden}
body:has(main[data-drop],#teacher[open]) #face{visibility:hidden}
#drop{position:absolute;top:0;height:clamp(84px,27%,200px);z-index:2;pointer-events:none;rotate:180deg;translate:0 -115%;visibility:hidden;transition:translate .3s ease-in,visibility 0s .3s}
main[data-drop] #drop{translate:0 0;visibility:visible;transition:translate .5s cubic-bezier(.3,1.5,.5,1)}
main[data-drop] #say{left:calc(50% + 50px);width:max-content;max-width:44%;top:26px;background:#fff;color:var(--ink);border:3px solid #a82e20;border-radius:16px;padding:12px 18px;font-size:16px}
main[data-drop] #say::before{content:"";position:absolute;left:-18px;top:16px;border:9px solid transparent;border-left:0;border-right:17px solid #a82e20}
#welcome{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;background:none;overflow:hidden}
#welcome::backdrop{background:#0c2838b8}
#welcome img{position:absolute;left:5vw;bottom:0;height:min(80dvh,88vw);animation:rise .55s cubic-bezier(.3,1.4,.5,1)}
#welcome img.bust{height:min(58dvh,62vw)}
@keyframes rise{from{translate:0 100%}}
#talk{position:absolute;left:min(46vw,calc(5vw + 62dvh));right:5vw;top:14dvh;max-width:600px;background:#fff;border:3px solid var(--ink);border-radius:22px;padding:24px 28px;font-size:18px}
#talk::before{content:"";position:absolute;left:-27px;top:90px;border:13px solid transparent;border-left:0;border-right:25px solid var(--ink)}
#talk::after{content:"";position:absolute;left:-21px;top:93px;border:10px solid transparent;border-left:0;border-right:21px solid #fff}
#talk h2{font-size:32px;line-height:1.15;margin:0 0 10px;font-weight:600}#talk p{margin:0 0 12px}
#talk button{background:var(--soft)}#talk .go{background:var(--go);color:#fff;font-size:18px;padding:12px 22px;margin-right:8px}
#face{display:block;height:104px;margin:-8px 0 0 auto}
#tPic{display:block;height:24dvh;max-height:200px;position:absolute;bottom:100%;left:50%;translate:-50% -8px;pointer-events:none}
@media(min-height:561px){#teacher{overflow:visible;margin-top:26dvh}}
@media(max-height:560px){#face{display:none}main[data-drop] #say{left:calc(50% + 30px);font-size:14px;padding:8px 12px;top:14px}#tPic{display:none}#talk{top:4dvh;padding:12px 16px;font-size:14px}#talk h2{font-size:21px;margin-bottom:5px}#talk p{margin-bottom:7px}#talk .go{font-size:15px;padding:8px 14px}}
@media(min-height:380px) and (max-height:560px) and (min-width:800px){#teacher{overflow:visible}#tPic{display:block;height:50dvh;left:auto;right:100%;bottom:0;translate:-4px 0}}
@media(max-width:820px) and (orientation:portrait){#face{height:84px}main[data-drop] #say{font-size:13px;left:calc(50% + 48px);max-width:66%;padding:7px 11px;top:10px}
 #talk{left:5vw;top:5dvh;padding:18px;font-size:16px}#talk h2{font-size:25px}#talk::before{left:70px;top:100%;border:13px solid transparent;border-bottom:0;border-top:25px solid var(--ink)}#talk::after{left:73px;top:100%;border:10px solid transparent;border-bottom:0;border-top:20px solid #fff}#welcome img{height:min(50dvh,100vw)}#welcome img.bust{height:min(40dvh,70vw)}}
@media(prefers-reduced-motion:reduce){#drop,main[data-drop] #drop{transition:none}#welcome img{animation:none}}`}));

/* ---------- a mistake: drops in from the top, upside down, and says what went wrong ---------- */
const drop=stage.appendChild(el('img',{id:'drop',alt:''}));let timer,lastTip='';
const up=()=>{clearTimeout(timer);delete stage.dataset.drop};
function down(k){clearTimeout(timer);drop.src=pic(k);stage.dataset.drop=k;place();timer=setTimeout(up,2500+$('say').textContent.length*55)}
const place=()=>{if(stage.dataset.drop)drop.style.left=Math.max(4,$('say').offsetLeft-$('say').offsetWidth/2-drop.offsetWidth-22)+'px'};
drop.onload=place;addEventListener('resize',place);
const look=t=>/^DANGER|overflow/.test(t)?'panic':/broke|spilled/.test(t)?'shock':t==lastTip?'doubt':/hides|cannot tell/.test(t)?'think':'careful';
const say0=say;say=(t,warn)=>{say0(t,warn);if(warn&&!S.halt){down(look(t));lastTip=t}else up()};

/* ---------- an accident: the same face sits on top of the "Call your teacher" box ---------- */
const tPic=el('img',{id:'tPic',alt:''});$('teacher').prepend(tPic);
const teacher0=teacher;teacher=(k,wait)=>{if(S.halt)return;teacher0(k,wait);up();tPic.src=pic(k=='boom'?'soot':k=='burner'?'panic':'shock');
  if(k=='boom')setTimeout(()=>S.halt=='boom'&&!$('teacher').open&&down('soot'),800),setTimeout(up,3200)};
$('teacher').addEventListener('close',up);

/* ---------- the side panel: a small face that goes with the step ---------- */
const mood=()=>{const g=G[S.scene],k=stepNow();if(k<0)return S.scene=='house'?'thumbs':'proud';if(S.scene=='house')return k==3?'careful':'smile';
  if(!cutLeaves().length)return'think';return k==0?'goggles':k==g.length-1?lacking().length?'puzzled':'think':k==5||k==6?'careful':k==9?'focus':'smile'};
const guide0=guide;guide=()=>{guide0();$('card').prepend(el('img',{id:'face',alt:'',src:pic(mood())}))};
$('card').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b&&$('face'))$('face').src=pic(b.classList.contains('go')?'thumbs':'doubt')});
guide();

/* ---------- welcome ---------- */
const TALK=[
 ['wave','Hello! Welcome to my laboratory','<p>Look at the plants behind me. They have no mouth and no kitchen, yet they make their own food.</p><p>Do you know how?</p>','Tell me how'],
 ['think','Did you know? Leaves make starch','<p>Green leaves use <b>light</b> to turn <b>carbon dioxide</b> and <b>water</b> into a sugar called <b>glucose</b>. Oxygen is released too. This is <b>photosynthesis</b>.</p><p>The leaf stores some of the glucose as <b>starch</b>. So starch is our clue: if we find new starch in a leaf, photosynthesis has happened there.</p>','What if it stops?'],
 ['excited','Can we stop a leaf making food?','<p>Photosynthesis needs <b>light</b>, <b>carbon dioxide</b>, <b>water</b> and <b>chlorophyll</b>. We will test three of them.</p><p>We will not remove water: without it the whole plant suffers, so the test would not be fair.</p><p>First, tell me what you think will happen. Then it is your turn to do the experiment!</p>','Make my predictions']];
if(!S.started){
  const w=document.body.appendChild(el('dialog',{id:'welcome'}));w.setAttribute('aria-labelledby','talkH');
  const turn=i=>{const[k,h,t,b]=TALK[i];w.innerHTML=`<img src="${pic(k)}" alt="" class="${i?'bust':''}"><div id="talk"><h2 id="talkH">${h}</h2>${t}<button class="go">${b}</button>${i<2?'<button>Skip</button>':''}</div>`;
    const[next,skip]=w.querySelectorAll('button');next.onclick=()=>i<2?turn(i+1):w.close();if(skip)skip.onclick=()=>w.close();next.focus()};
  const page0=page;page=i=>{page0(i);if(i==2&&w.open)w.close()}; // the side panel goes straight to the predictions
  w.onclose=()=>{side(true);if(!S.started){page0(2);say('Choose what you think you will find, then press “Start the experiment”.')}};
  side(false);turn(0);w.showModal();w.querySelector('.go').focus()}
})();
