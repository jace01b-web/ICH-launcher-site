/* ======== js_abdoc.js ======== */
const AB_RAW='https://raw.githubusercontent.com/jace01b-web/ICH-launcher-site/main/index.html';
/* Is this the about:blank copy? Then never launch again (that was the infinite loop).
   Only things that end with the page count: the mark blankGo leaves on the window, or an address that really is
   about:blank. The tab's name used to count too, but a name stays with the tab, so opening the site in a tab that had been the
   about:blank launcher made it think it was still there, and clicking did nothing. */
const AB_OLDNAME='ich-blank';
try{if(window.name===AB_OLDNAME)window.name=''}catch(_){}
function inBlank(){
  try{if(window.__ICH_BLANK)return true}catch(_){}
  try{if(location.href==='about:blank')return true}catch(_){}
  try{if(window.top!==window&&(window.top.__ICH_BLANK||window.top.location.href==='about:blank'))return true}catch(_){}
  return false;
}
/* Writes a page into a tab openBlank() made. The tab does it itself: a page written from out here takes over this page's
   address, and then it isn't really at about:blank any more */
function writeInto(w,html){
  w.__ICH_BLANK=true;w.__ichdoc=html;
  w.setTimeout('var h=window.__ichdoc;delete window.__ichdoc;document.open();document.write(h);document.close()',0);
}
/* the about:blank launcher asks before it closes. The normal site never does. */
if(inBlank())askClose(window);
/* base64 so the embedded copy can never confuse the HTML parser of the page it sits in */
function b64(str){
  try{return btoa(unescape(encodeURIComponent(str)))}catch(_){}
  const u=new TextEncoder().encode(str);let o='';
  for(let i=0;i<u.length;i+=0x8000)o+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));
  return btoa(o);
}
function abDoc(){
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
   +'<title>'+esc(launcherTitle())+'</title><link rel="icon" href="'+esc(launcherIcon())+'">'
   +'<style>html,body{margin:0;height:100%;background:#0b0c1a;color:#eef0ff;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;'
   +'display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px}'
   +'.r{width:46px;height:46px;border-radius:50%;border:4px solid rgba(255,255,255,.12);border-top-color:#7c6cff;border-right-color:#ff6cb4;animation:s .8s linear infinite}'
   +'@keyframes s{to{transform:rotate(360deg)}}p{font:600 13px Inter,system-ui,sans-serif;color:#9a9dc4}<\/style></head><body>'
   +'<div class="r"></div><p id="m">Opening the launcher\u2026</p>'
   +'<script type="text/plain" id="ichfb">'+b64(SRC)+'<\/script>'
   +'<script>(function(){window.__ICH_BLANK=true;'
   +'var U='+JSON.stringify(AB_RAW)+',T=3500,B='+(+BUILD||0)+',done=false;'
   /* The page is replaced only once this document has finished parsing: calling document.open()
      from a script the parser is still running leaves the rest of this page's own markup in the
      stream, which cuts the new page short and can wipe the tab — what happens offline, where the
      update fetch fails while the parser is still inside this very script. */
   +'function run(h){if(done)return;done=true;'
   +'var go=function(){document.open();document.write(h);document.close()};'
   +'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(go,0)});else setTimeout(go,0)}'
   +'function dec(b){var r=atob(b);try{return decodeURIComponent(escape(r))}catch(_){}'
   +'var u=new Uint8Array(r.length);for(var i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return new TextDecoder("utf-8").decode(u)}'
   +'function local(){var e=document.getElementById("ichfb");if(!e)return;try{run(dec(e.textContent.trim()))}catch(_){document.getElementById("m").textContent="Couldn\'t load the launcher."}}'
   +'var c=window.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},T);'
   +'try{fetch(U+"?v="+Date.now(),{cache:"no-store",signal:c?c.signal:undefined})'
   +'.then(function(r){if(!r.ok)throw 0;return r.text()})'
   +'.then(function(h){clearTimeout(t);if(h.indexOf("<html")===-1)throw 0;'
   /* only when it really is newer than the copy that came along */
   +'var m=/name="launcher-build" content="(\\d+)"/.exec(h);if(!m||+m[1]<=B){local();return}run(h)})'
   +'.catch(function(){clearTimeout(t);local()})}catch(_){local()}'
   +'setTimeout(function(){if(!done)local()},T+600);})()<\/script></body></html>';
}

/* ======== js_blankgo.js ======== */
/* close this tab */
function killTab(){
  const W=(()=>{try{return window.top}catch(_){return window}})();
  noAsk(W);noAsk(window);
  const shut=()=>{try{W.close()}catch(_){}try{window.close()}catch(_){}};
  shut();setTimeout(()=>{shut();try{const s=W.open('','_self');if(s)s.close()}catch(_){}},250);
}
/* The launcher is running in another tab now: close this one. Browsers don't let a page close a tab that has been on
   other pages. Then the tab says to close it, in the page and in its own name up top, and once it has been
   looked at for a few seconds it goes to Google, so an old launcher is never left lying around. */
function leaveTab(title){
  try{hmPauseAll()}catch(_){}
  $$('audio,video').forEach(e=>{try{e.pause()}catch(_){}});
  killTab();
  if($('#updgone'))return;
  const g=document.createElement('div');g.id='updgone';g.setAttribute('role','alert');
  g.innerHTML='<div>'+ichMark({label:''})+'<h2>Close this tab</h2><p>'+esc(title)+'</p>'
   +'<p class="ug-n">This tab goes to Google in <b>8</b></p><button type="button" class="btn sec">Go to Google now</button></div>';
  document.body.appendChild(g);ROOT.classList.add('covered');
  const go=()=>{clearInterval(iv);location.replace('https://www.google.com/')};
  let n=8;
  const iv=setInterval(()=>{
    try{if(document.title!=='Close this tab')document.title='Close this tab'}catch(_){}
    if(document.hidden)return;                 /* the count waits until somebody is looking */
    if(--n<=0){go();return}
    $('.ug-n b',g).textContent=n;
  },1000);
  $('button',g).onclick=go;
}
/* the same, once the new tab's opening animation has had its sound (see 41-intro.js). Coming back to this tab closes it right away */
function leaveSoon(w,title){
  let hold=false;try{hold=opHold()&&w.__coveOpen!=='done'}catch(_){}
  if(!hold){leaveTab(title);return}
  try{hmPauseAll()}catch(_){}try{seaHush(true)}catch(_){}
  const t0=Date.now(),back=()=>{if(!document.hidden)end()};
  const iv=setInterval(()=>{let done=true;try{done=w.closed||w.__coveOpen==='done'}catch(_){}if(done||Date.now()-t0>15000)end()},250);
  const end=()=>{clearInterval(iv);document.removeEventListener('visibilitychange',back);removeEventListener('pointerdown',end,true);leaveTab(title)};
  document.addEventListener('visibilitychange',back);addEventListener('pointerdown',end,true);
}
let abBusy=false;
/* opens the about:blank copy. close=true also closes this tab, once the new one has its page. returns false when the
   popup was blocked. */
function blankGo(close){
  if(abBusy)return true;
  const w=openBlank();
  if(!w)return false;
  abBusy=true;
  try{writeInto(w,abDoc())}
  catch(_){shutTab(w);abBusy=false;toast('Could not write to about:blank','err');return false}
  try{w.focus()}catch(_){}
  const t0=Date.now(),iv=setInterval(()=>{
    let up=false,gone=false;
    try{gone=w.closed;up=!!(w.document.getElementById('ichfb')||w.document.querySelector('#mtabs,#boot'))}catch(_){}
    if(!up&&!gone&&Date.now()-t0<6000)return;
    clearInterval(iv);
    if(!up){abBusy=false;if(!gone)shutTab(w);return}       /* it never started, so this one stays */
    if(close===false){abBusy=false;return}
    leaveSoon(w,'The launcher is open in your other tab.');
  },60);
  return true;
}


/* ---- move to about:blank on the first click ----
   On by default. The first click anywhere in the launcher (an app card
   included) reopens the launcher in an about:blank tab and closes this one.
   It has to wait for a click because browsers only allow a new tab from one.
   That click is used up by the move; in the new tab everything works as
   normal, and nothing happens at all when already running in about:blank.
   If the browser blocks the new tab, the click goes through as usual, a note
   says how to allow it (once), and the next click tries again. */
const blankClickOn=()=>store.get('blankOnClick',true)!==false;
(function(){
  if(inBlank())return;
  let done=false,told=false;
  const h=e=>{
    if(done||!blankClickOn()||inBlank())return;
    if(e.button!==0||!e.isTrusted)return;
    /* the switch for this very setting, so it can always be turned off */
    if(e.target&&e.target.closest&&e.target.closest('#tbc,#updbar,#updgone'))return;
    done=true;
    if(blankGo(true)){e.preventDefault();e.stopImmediatePropagation();removeEventListener('click',h,true)}
    else{done=false;if(told)return;told=true;try{toast('Your browser blocked the about:blank tab. Allow popups for this page to use it.','err')}catch(_){}}
  };
  addEventListener('click',h,true);
})();
