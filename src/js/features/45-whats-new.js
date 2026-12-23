/* ======== js_whatsnew.js ======== */
/* ===================== HALCYON FEATURE CARD + WHAT'S NEW =====================
   The featured slot on Home belongs to Halcyon (`halcyon:true` in HUBS): its black and white icon, what it does, and a
   real picture of its desktop (src/assets/halcyon-desktop.webp).

   What's new: a short update log, shown ONCE per browser for each launcher version (stored in this
   browser's localStorage, so a second browser or computer sees it once too). A first visit gets the tour
   first and the log right after it. It can be reopened any time from Settings > About. */
const WN_KEY='seenVersion';
const WN_SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 4.9L19 9.8l-5.1 1.9L12 17l-1.9-5.3L5 9.8l5.1-1.9z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
function halCard(h){
  return '<div class="hal-card" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="Open Halcyon, a desktop in your browser">'
   +'<i class="xm-cap" aria-hidden="true"></i>'
   +'<div class="hal-main">'
     +'<div class="hal-head"><img src="'+iconSrc(h)+'" alt="" draggable="false"><div><div class="hal-title">'+esc(h.name)+'<span>New</span></div>'
       +'<div class="hal-by">by Suki · the official OS of Itsuki’s Chat Hub</div></div></div>'
     +'<p class="hal-desc">A whole desktop that runs in your browser. Chat Hub, music, games, files, notes and even Windows programs, each in its own window over a moving wallpaper.</p>'
     +'<div class="hal-cta"><span class="hal-go">Open Halcyon'+svgi('arrow')+'</span><span class="hal-meta">Free, no account needed. Updates by itself.</span></div>'
   +'</div>'
   +'<div class="hal-shot" aria-hidden="true"><img src="'+window.__HALSHOT+'" alt="" draggable="false"></div>'
  +'</div>';
}

/* ---- What's new: the list of updates lives in js/core/03b-updates.js ---- */
function wnBuild(){
  let bg=document.getElementById('wnBg');if(bg)return bg;
  const u=UPDATES[0],app=u.open?ALL.find(x=>x.name===u.open):null;
  const list=n=>'<ul class="wn-list">'+n.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
  bg=document.createElement('div');bg.className='modal-bg';bg.id='wnBg';
  bg.innerHTML='<div class="modal wn" role="dialog" aria-modal="true" aria-labelledby="wnTitle">'
   +'<button class="m-x" id="wnX" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
   +'<div class="mi">'+WN_SPARK+'</div>'
   +'<h2 id="wnTitle">What’s new in '+esc(u.v)+'</h2>'
   +'<p class="wn-date">'+esc(u.date||'')+'</p>'
   +list(u.notes)
   +(UPDATES.length>1?'<details class="wn-old"><summary>Earlier updates</summary>'
     +UPDATES.slice(1).map(o=>'<div class="wn-prev"><b>'+esc(o.v)+'</b><span>'+esc(o.date||'')+'</span>'+list(o.notes)+'</div>').join('')+'</details>':'')
   +'<div class="mact">'
     +'<button class="btn pri" id="wnOk" type="button">Got it</button>'
     +(app?'<button class="btn sec" id="wnOpenApp" type="button">Open '+esc(app.name)+'</button>':'')
   +'</div></div>';
  document.body.appendChild(bg);
  const close=()=>{store.set(WN_KEY,LVER);modalHide(bg)};
  bg.addEventListener('mousedown',e=>{if(e.target===bg)close()});
  bg.querySelector('#wnX').onclick=close;bg.querySelector('#wnOk').onclick=close;
  const oa=bg.querySelector('#wnOpenApp');if(oa)oa.onclick=()=>{close();launch(app)};
  return bg;
}
function wnOpen(){const bg=wnBuild();store.set(WN_KEY,LVER);modalShow(bg);setTimeout(()=>{try{bg.querySelector('#wnOk').focus({preventScroll:true})}catch(_){}},60)}
/* called after boot and after the tour: shows the log once for this version in this browser */
function wnAuto(delay){
  if(store.get(WN_KEY,null)===LVER)return;
  if(!obDone())return;                                   // the tour goes first; obEnd calls us again
  if(PENDING_INVITE||ROOT.classList.contains('app-open')||osOn())return;
  setTimeout(()=>{
    if(store.get(WN_KEY,null)===LVER||launching||V.classList.contains('show')||$('#qpause').classList.contains('on')||$$('.modal-bg.show').length||ROOT.classList.contains('ob-open'))return;
    wnOpen();
  },delay==null?900:delay);
}
