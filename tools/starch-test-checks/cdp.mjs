// Tiny Chrome DevTools driver: open(file,{w,h}) -> page with eval, drag, click, shot
process.setMaxListeners(0);import {tmpdir} from 'node:os';import {spawn} from 'node:child_process';import {writeFileSync,mkdtempSync} from 'node:fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function open(url,{w=1400,h=850}={}){
  const dir=mkdtempSync(tmpdir()+'/prof-');
  const c=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0',`--user-data-dir=${dir}`,`--window-size=${w},${h}`,'--no-first-run','about:blank']);
  process.on('exit',()=>c.kill()); // also when a check crashes
  const ws=await new Promise(r=>{let b='';c.stderr.on('data',d=>{b+=d;const m=b.match(/127\.0\.0\.1:(\d+)/);if(m)r(m[1])})});
  let t;for(let i=0;i<40&&!t;i++){t=(await (await fetch(`http://127.0.0.1:${ws}/json`)).json()).find(t=>t.type=='page');await sleep(50)}
  const s=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>s.onopen=r);
  let id=0;const wait=new Map,errors=[];
  s.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){wait.get(m.id)?.(m);wait.delete(m.id)}else if(m.method=='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method=='Runtime.consoleAPICalled'&&['error','assert'].includes(m.params.type))errors.push(JSON.stringify(m.params.args.map(a=>a.value)))};
  const send=(method,params={})=>new Promise(r=>{wait.set(++id,r);s.send(JSON.stringify({id,method,params}))});
  await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url});await sleep(900);
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description);return r.result.result.value};
  const mouse=(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:type=='mouseMoved'?'none':'left',buttons:type=='mouseReleased'?0:1,clickCount:1});
  const p={errors,send,sleep,ev,
    async drag(a,b,{hold=0,steps=14,up=true}={}){await mouse('mousePressed',...a);for(let i=1;i<=steps;i++){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:a[0]+(b[0]-a[0])*i/steps,y:a[1]+(b[1]-a[1])*i/steps,button:'left',buttons:1});await sleep(12)}await sleep(hold);if(up)await mouse('mouseReleased',...b)},
    up:(x,y)=>mouse('mouseReleased',x,y),
    async click(x,y){await mouse('mousePressed',x,y);await mouse('mouseReleased',x,y)},
    async shot(f){const r=await send('Page.captureScreenshot',{format:'png'});writeFileSync(f,Buffer.from(r.result.data,'base64'))},
    async close(){s.close();c.kill()}};
  return p}
