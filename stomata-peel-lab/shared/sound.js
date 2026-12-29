// Short lab sounds. Each has three files, a b c (library/sounds/stomata); the owner chooses one by ear in choose-sounds.html. Nothing here is needed to finish the lab.
// Sound.play(name); Sound.mute = true to silence. Sound.log lists what played, for the checks.
const Sound=(()=>{const GAP={knob:90,watch:320,brush:420,blind:300},heard={},S={mute:false,log:[],PICK:{leaf:'c',goggles:'b',write:'c',brush:'a',watch:'c',ready:'a',cut:'c',press:'a',peel:'b',put:'a',lens:'a',knob:'a',blind:'a',smash:'b',dropin:'b',tap:'a',right:'a',wrong:'a',finish:'a',lamp:'a'},
 play(k){const now=performance.now();if(S.mute||now-(heard[k]??-1e4)<(GAP[k]||50))return;heard[k]=now;S.log.push(k);let mine={};try{mine=JSON.parse(localStorage['stomata-sounds']||'{}')}catch{}
  const a=new Audio(`assets/sounds/${k}-${/^[abc]$/.test(mine[k])?mine[k]:S.PICK[k]||'a'}.mp3`);a.volume=k=='watch'||k=='knob'?.45:.7;a.play().catch(()=>{})}};
 return S})();
