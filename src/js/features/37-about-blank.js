/* ======== js_abdoc.js ======== */
const AB_RAW='https://raw.githubusercontent.com/jace01b-web/ICH-launcher-site/main/index.html';
const AB_NAME='ich-blank';
/* already running inside the about:blank copy? then never launch again (that was the infinite loop) */
function inBlank(){
  try{if(window.name===AB_NAME)return true}catch(_){}
  try{if(window.__ICH_BLANK)return true}catch(_){}
  try{if(location.href==='about:blank')return true}catch(_){}
  try{if(window.top!==window&&window.top.location.href==='about:blank')return true}catch(_){}
  try{if(window.top!==window&&window.top.name===AB_NAME)return true}catch(_){}
  return false;
}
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
   +'<div class="r"></div><p id="m">Loading the latest version\u2026</p>'
   +'<script type="text/plain" id="ichfb">'+b64(SRC)+'<\/script>'
   +'<script>(function(){window.__ICH_BLANK=true;try{window.name='+JSON.stringify(AB_NAME)+'}catch(_){}'
   +'var U='+JSON.stringify(AB_RAW)+',T=9000,done=false;'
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
   +'.then(function(h){clearTimeout(t);if(h.indexOf("<html")===-1)throw 0;run(h)})'
   +'.catch(function(){clearTimeout(t);local()})}catch(_){local()}'
   +'setTimeout(function(){if(!done)local()},T+600);})()<\/script></body></html>';
}

/* ======== js_blankgo.js ======== */
function killTab(){
  const W=(()=>{try{return window.top}catch(_){return window}})();
  try{W.close()}catch(_){}
  try{window.close()}catch(_){}
  setTimeout(()=>{
    try{const s=W.open('','_self');if(s){s.close()}}catch(_){}
    try{window.open('','_self').close()}catch(_){}
    setTimeout(()=>{                                     // a tab the script didn't open can't be closed: say so, don't navigate anywhere
      try{toast('This tab can only be closed by you \u2014 use the tab\u2019s X.','err')}catch(_){}
    },350);
  },220);
}
let abBusy=false;
/* opens the about:blank copy. close=true also kills this tab. returns false when the popup was blocked. */
function blankGo(close){
  if(abBusy)return true;
  const w=openBlank();
  if(!w)return false;
  abBusy=true;
  try{w.name=AB_NAME}catch(_){}
  try{w.document.open();w.document.write(abDoc());w.document.close()}
  catch(_){try{w.close()}catch(e){}abBusy=false;toast('Could not write to about:blank','err');return false}
  try{w.focus()}catch(_){}
  if(close!==false)setTimeout(killTab,260);else abBusy=false;
  return true;
}


/* ---- move to about:blank on the first click ----
   On by default. The first click anywhere in the launcher (an app card
   included) reopens the launcher in an about:blank tab and closes this one.
   It has to wait for a click because browsers only allow a new tab from one.
   That click is used up by the move; in the new tab everything works as
   normal, and nothing happens at all when already running in about:blank.
   If the browser blocks the new tab, the click goes through as usual and a
   note says how to allow it, once, rather than on every click after. */
const blankClickOn=()=>store.get('blankOnClick',true)!==false;
(function(){
  if(inBlank())return;
  let done=false;
  const h=e=>{
    if(done||!blankClickOn()||inBlank())return;
    if(e.button!==0||!e.isTrusted)return;
    /* the switch for this very setting, so it can always be turned off */
    if(e.target&&e.target.closest&&e.target.closest('#tbc'))return;
    done=true;
    if(blankGo(true)){e.preventDefault();e.stopImmediatePropagation();removeEventListener('click',h,true)}
    else{try{toast('Your browser blocked the about:blank tab. Allow popups for this page to use it.','err')}catch(_){}}
  };
  addEventListener('click',h,true);
})();
