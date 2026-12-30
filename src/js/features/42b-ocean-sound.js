/* ===================== OCEAN SOUND + THE TOUR'S VOICE =====================
   Waves and far-off gulls behind everything, off until somebody turns it on (the wave button in the top bar, or Settings > Effects).
   Two players take turns so the loop has no seam. It goes quiet for holiday music, the intro, an open app, Quick Pause and a hidden tab. */
const SEA={a:null,i:0,on:false,hush:false,tm:0,armed:false};
const SEAV=[['low','Quiet',.22],['mid','Normal',.45],['high','Loud',.85]];
const seaOn=()=>store.get('sea.on',false)===true;
const seaVol=()=>(SEAV.find(v=>v[0]===store.get('sea.vol','mid'))||SEAV[1])[2];
function seaMake(){
  if(SEA.a)return;
  SEA.a=[0,1].map(()=>{const e=new Audio(),l=scUrls('music/cove/sea.mp3');let i=0;e.preload='auto';e.volume=0;e._t=0;e.onerror=()=>{if(++i<l.length){e.src=l[i];if(e._t)e.play().catch(()=>{})}};e.src=l[0];return e});
}
const seaWant=()=>seaOn()&&!SEA.hush&&!document.hidden&&!hmCovered()&&!(HM.running&&!HM.userPaused);
function seaSync(){
  const b=$('#btnSea');if(b){const on=seaOn();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.title=on?'Ocean sound is on':'Ocean sound'}
  const w=seaWant();if(w===SEA.on)return;
  if(w){
    seaMake();const e=SEA.a[SEA.i];
    e.play().then(()=>{e._t=1}).catch(()=>{SEA.on=false;seaArm()});
  }
  SEA.on=w;if(!SEA.tm)SEA.tm=setInterval(seaStep,60);
}
/* eases both players to where they should be, and hands over from one to the other near the end */
function seaStep(){
  const X=4,v=seaVol();let loud=false;
  if(SEA.on){const e=SEA.a[SEA.i];if(e.duration&&e.currentTime>e.duration-X){e._t=0;SEA.i=1-SEA.i;const n=SEA.a[SEA.i];n.currentTime=0;n._t=1;n.play().catch(()=>{})}}
  SEA.a.forEach((e,i)=>{
    const to=SEA.on&&i===SEA.i?v:0,st=v*.06/(SEA.on?X*.6:.7);
    e.volume=Math.max(0,Math.min(1,Math.abs(to-e.volume)<=st?to:e.volume+Math.sign(to-e.volume)*st));
    if(e.volume>0)loud=true;else if(!to&&!e.paused)e.pause();
  });
  if(!loud&&!SEA.on){clearInterval(SEA.tm);SEA.tm=0}
}
/* no sound before the first click: start with it */
function seaArm(){
  if(SEA.armed)return;SEA.armed=true;
  const f=()=>{removeEventListener('pointerup',f,true);removeEventListener('keydown',f,true);SEA.armed=false;setTimeout(seaSync,0)};
  addEventListener('pointerup',f,true);addEventListener('keydown',f,true);
}
function seaHush(on){SEA.hush=on;seaSync()}
function seaSet(on){store.set('sea.on',on);seaSync();const t=$('#tsea');if(t){t.classList.toggle('on',on);t.setAttribute('aria-checked',on)}toast(on?'Ocean sound on':'Ocean sound off')}
new MutationObserver(seaSync).observe(ROOT,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',seaSync);
READY.then(()=>{seaSync();setInterval(seaSync,1500)});

/* the tour, read out loud: music/cove/tour-<step>.mp3. The welcome screen says nothing */
let obVo=null;
const obVoOn=()=>store.get('ob.voice',true)!==false;
function obHush(){if(obVo){obVo.onerror=null;obVo.pause();obVo=null}}
function obSay(n){
  obHush();if(!n||!obVoOn())return;
  const a=obVo=new Audio(),l=scUrls('music/cove/tour-'+n+'.mp3?v=2');let i=0;
  const go=()=>{a.src=l[i];a.play().catch(()=>{})};
  a.volume=1;a.onerror=()=>{if(obVo===a&&++i<l.length)go()};go();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)obHush()});
