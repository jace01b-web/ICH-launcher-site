/* ===================== IS THERE A NEWER LAUNCHER? =====================
   Every build has a number (the time it was made; tools/build.py puts it in the page and in version.json). A little
   after opening, then every few minutes, and when you come back to the tab, this reads version.json from GitHub. If the
   number there is higher, the new launcher is downloaded in the background, and only once it is really here does a bar
   drop in from the top. So the button always opens the new one at once, never an old copy that GitHub was still handing
   out. "Open new version" writes it into a fresh about:blank tab, waits until it is running, then closes this one. */
const BUILD=+document.querySelector('meta[name="launcher-build"]').content||0;
const UPD_FROM=['https://raw.githubusercontent.com/jace01b-web/ICH-launcher-site/main/','https://cdn.jsdelivr.net/gh/jace01b-web/ICH-launcher-site@main/'];
const UPD={next:null,html:'',bar:null,skip:0,last:0,busy:false,look:false};
const updOf=h=>+((/<meta name="launcher-build" content="(\d+)"/.exec(h)||[])[1]||0);
async function updGet(file,ok,ms){
  for(const b of UPD_FROM){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
    try{const r=await fetch(b+file+'?t='+Date.now(),{cache:'no-store',signal:c.signal});if(r.ok){const x=ok(await r.text());if(x)return x}}catch(_){}
    finally{clearTimeout(t)}
  }
  return null;
}
async function updCheck(){
  if(!BUILD||UPD.look||UPD.busy||UPD.bar||Date.now()-UPD.last<20000)return;
  UPD.look=true;UPD.last=Date.now();
  try{
    const m=await updGet('version.json',t=>{const j=JSON.parse(t);return j&&+j.build>BUILD&&+j.build!==UPD.skip?j:null},12000);
    if(m){
      const h=UPD.html&&updOf(UPD.html)>=+m.build?UPD.html:await updGet('index.html',t=>updOf(t)>=+m.build&&/<\/html>\s*$/.test(t)?t:null,60000);
      if(h){UPD.next=m;UPD.html=h;updShow()}
    }
  }catch(_){}
  UPD.look=false;
}
/* never on top of the tour, a question, the cloak or an app */
const updWait=()=>document.hidden||!READY_DONE||launching||CK.on||$$('.modal-bg.show').length>0||$('#qpause').classList.contains('on')||['ob-open','app-open','booting','covered','intro-on'].some(c=>ROOT.classList.contains(c));
function updShow(){
  if(UPD.bar||!UPD.next)return;
  if(updWait()){setTimeout(updShow,1500);return}
  const m=UPD.next,v=String(m.v||'').slice(0,12),notes=(Array.isArray(m.notes)?m.notes:[]).slice(0,4).map(n=>String(n).slice(0,220));
  const b=UPD.bar=document.createElement('div');b.id='updbar';b.setAttribute('role','status');
  b.innerHTML='<div class="up-row"><span class="up-ic">'+svgi('rocket')+'</span>'
    +'<div class="up-tx"><b>'+(v&&v!==LVER?'Launcher '+esc(v)+' is here':'A new launcher is here')+'</b><p id="upMsg">You’re on '+(v&&v!==LVER?esc(LVER):'an older copy')+'. It opens in a new tab and closes this one.</p></div>'
    +'<div class="up-act"><button class="up-go" type="button">Open new version</button><button class="up-no" type="button">Later</button></div></div>'
    +(notes.length?'<button class="up-more" type="button" aria-expanded="false">What’s new'+svgi('chevd')+'</button><div class="up-notes"><ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul></div>':'')
    +'<i class="up-bar"></i>';
  document.body.appendChild(b);
  $('.up-go',b).onclick=updOpen;$('.up-no',b).onclick=updLater;
  const more=$('.up-more',b);if(more)more.onclick=()=>{const on=b.classList.toggle('open');more.setAttribute('aria-expanded',on)};
}
function updHide(){const b=UPD.bar;if(!b)return;UPD.bar=null;b.classList.add('bye');setTimeout(()=>b.remove(),effects()==='off'?0:380)}
/* not now: quiet about this one until the launcher is opened again */
function updLater(){UPD.skip=+UPD.next.build;updHide()}
function updSay(t,err){const p=$('#upMsg');if(p)p.textContent=t;if(UPD.bar){UPD.bar.classList.toggle('busy',!err);UPD.bar.classList.toggle('err',!!err)}}
function updOpen(){
  if(UPD.busy)return;
  const w=openBlank();                       /* straight from the click, or the browser blocks it */
  if(!w){updSay('Your browser blocked the new tab. Allow pop-ups for this page, then try again.',true);return}
  UPD.busy=true;updSay('Opening it in the new tab…');
  const want=updOf(UPD.html),back=t=>{UPD.busy=false;shutTab(w);updSay(t,true)};
  try{writeInto(w,UPD.html)}
  catch(_){back('The new version couldn’t start. Try again.');return}
  try{w.focus()}catch(_){}
  /* this one only goes once the new one is up */
  const t0=Date.now(),iv=setInterval(()=>{
    let up=false,gone=false;
    try{gone=w.closed;const d=w.document,k=d.querySelector('meta[name="launcher-build"]');up=!!k&&+k.content===want&&!d.documentElement.classList.contains('booting')&&!!d.querySelector('#mtabs button')}catch(_){}
    if(up){clearInterval(iv);updDone(w);return}
    if(gone){clearInterval(iv);UPD.busy=false;updSay('The new tab was closed. This is still the old version.',true);return}
    if(Date.now()-t0>25000){clearInterval(iv);back('The new version didn’t start. Try again in a minute.')}
  },250);
}
function updDone(w){updHide();leaveSoon(w,'The new version is open in your other tab.')}
READY.then(()=>{
  setTimeout(updCheck,2500);setInterval(updCheck,5*60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-UPD.last>60000)updCheck()});
});
