/* ===================== INTERFACE SOUNDS =====================
   Soft air and small bubbles: a swish when you change section (it moves across the speakers the way the page slides), a shorter one for the
   tabs inside Games and Settings, and quiet ones for switches, dialogs, favorites, opening an app and every other button.
   Volume: Settings > Effects > Interface sounds.
   uiSay(name) asks for a sound. One click makes one sound: when several ask at once, the most important one wins (UIP).
   The sounds are in js/data/09b-ui-sound-data.js. */
const UISV=[['off','Off',0],['low','Quiet',.35],['mid','Normal',.8],['high','Loud',1.7]];
const uiVol=()=>(UISV.find(v=>v[0]===store.get('ui.snd','mid'))||UISV[2])[2];
const UIP={tick:1,on:2,off:2,close:3,open:4,sub:5,fav:6,unfav:6,tab:7,launch:8};
const UIS={ctx:null,buf:{},ask:null,t:0,at:0,top:0,live:new Set(),idle:0};
/* unpacked in a quiet moment, so the first click is on time too. The bit of silence an MP3 starts with is skipped */
READY.then(()=>(window.requestIdleCallback||setTimeout)(()=>{
  let c;try{c=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100)}catch(_){return}
  Object.entries(UIS_DATA).forEach(([n,b])=>{try{
    const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    c.decodeAudioData(u.buffer,x=>{const d=x.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.0008)i++;UIS.buf[n]={x,s:i<d.length?i/x.sampleRate:0}},()=>{});
  }catch(_){}});
},{timeout:3000}));
/* browsers only allow sound from a press on. It is switched off again after a few seconds without any, so it costs nothing */
function uiWake(){
  if(!uiVol())return;
  try{
    if(!UIS.ctx)UIS.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    if(UIS.ctx.state!=='running')UIS.ctx.resume().catch(()=>{});
    clearTimeout(UIS.idle);UIS.idle=setTimeout(()=>{UIS.ctx.suspend().catch(()=>{})},5000);
  }catch(_){}
}
addEventListener('pointerdown',uiWake,{passive:true,capture:true});
addEventListener('keydown',uiWake,{passive:true,capture:true});
const uiHush=()=>ROOT.classList.contains('covered')||ROOT.classList.contains('intro-on')||ROOT.classList.contains('booting');
function uiSay(n,dir,el){
  if(!UIS.ctx||!uiVol())return;
  if(n==='launch'){clearTimeout(UIS.t);UIS.t=0;UIS.ask=null;uiPlay(n);return}       /* right away: this tab is about to be behind the new one */
  if(!UIS.ask||UIP[n]>UIP[UIS.ask.n])UIS.ask={n,dir:dir||0,el};
  if(!UIS.t)UIS.t=setTimeout(()=>{
    const a=UIS.ask;UIS.t=0;UIS.ask=null;if(!a||document.hidden)return;
    /* a switch: by now it shows which way it went */
    if(a.el)a.n=a.el.getAttribute('aria-checked')==='true'?'on':'off';
    uiPlay(a.n,a.dir);
  },0);
}
function uiPlay(n,dir){
  const c=UIS.ctx,b=UIS.buf[n],v=uiVol(),now=performance.now();
  if(!c||!b||!v||uiHush())return;
  if(now-UIS.at<140&&UIP[n]<UIS.top)return;
  UIS.at=now;UIS.top=UIP[n];uiWake();
  try{
    const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime,big=n==='tab'||n==='sub';
    /* clicking through quickly: the last swish makes room for the next */
    if(big)UIS.live.forEach(o=>{if(o.big){o.g.gain.setTargetAtTime(0,t,.025)}});
    s.buffer=b.x;g.gain.value=v;
    /* never exactly the same twice, and a touch lower on the way back */
    s.playbackRate.value=(dir<0?.92:1)*(.965+Math.random()*.07);
    let out=g;
    if(n==='tab'&&dir&&c.createStereoPanner){const p=c.createStereoPanner(),d=b.x.duration;p.pan.setValueAtTime(dir*.6,t);p.pan.linearRampToValueAtTime(dir*-.45,t+d*.75);g.connect(p);out=p}
    s.connect(g);out.connect(c.destination);
    const o={s,g,big};UIS.live.add(o);s.onended=()=>UIS.live.delete(o);s.start(0,b.s);
  }catch(_){}
}
/* Quick Pause and the cloak: silence, at once */
new MutationObserver(()=>{if(UIS.live.size&&ROOT.classList.contains('covered'))UIS.live.forEach(o=>{try{o.s.stop()}catch(_){}})}).observe(ROOT,{attributes:true,attributeFilter:['class']});
/* every button that has no sound of its own */
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('button,a[href],summary,[role="button"],[role="option"],[role="switch"],[data-th]');
  if(!b||b.disabled)return;
  if(b.getAttribute('role')==='switch')uiSay('on',0,b);else uiSay('tick');
},true);
