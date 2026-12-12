/* ======== js_whatsnew.js ======== */
/* ===================== SURGE FEATURE CARD + WHAT'S NEW (3.2) =====================
   The featured slot on Home can hold an AI app (`ai:true` in HUBS). It gets its own card that says plainly
   it is an AI: a badge, a live-looking chat preview and a short "it can make mistakes" line.
   Every animation is transform/opacity only and stops when Effects is Off.

   What's new: a short update log, shown ONCE per browser for each launcher version (stored in this
   browser's localStorage, so a second browser or computer sees it once too). A first visit gets the tour
   first and the log right after it. It can be reopened any time from Settings > About. */
const WN_KEY='seenVersion';
const SURGE_SYM='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="srgMark" viewBox="0 0 100 100"><path fill="currentColor" d="M83.8 30.8 L82.9 30.5 L82.3 30.1 L81.9 29.8 L81.4 29.4 L81.0 29.0 L80.7 28.6 L80.3 28.1 L80.0 27.7 L79.7 27.3 L79.3 26.9 L79.0 26.5 L78.7 26.0 L78.4 25.6 L78.2 25.2 L77.8 24.6 L77.2 23.9 L76.7 23.3 L76.1 22.7 L75.6 22.1 L75.0 21.6 L74.3 21.1 L73.7 20.6 L73.1 20.2 L72.4 19.7 L71.7 19.3 L71.0 19.0 L70.3 18.6 L69.6 18.3 L68.8 18.1 L68.1 17.8 L67.4 17.6 L66.6 17.4 L65.8 17.2 L65.1 17.1 L64.3 17.0 L63.5 16.9 L62.7 16.8 L61.9 16.8 L61.1 16.8 L60.3 16.8 L59.6 16.8 L58.8 16.9 L58.0 17.0 L57.2 17.1 L56.4 17.2 L55.6 17.4 L54.8 17.6 L54.1 17.8 L53.3 18.0 L52.5 18.3 L51.8 18.5 L51.0 18.8 L50.3 19.2 L49.6 19.5 L48.9 19.9 L48.2 20.3 L47.5 20.7 L46.8 21.1 L46.1 21.6 L45.5 22.1 L44.9 22.6 L44.3 23.1 L43.7 23.6 L43.1 24.2 L42.6 24.8 L42.0 25.4 L41.6 26.0 L41.1 26.6 L40.6 27.3 L40.2 28.0 L39.8 28.7 L39.5 29.4 L39.2 30.1 L38.9 30.8 L38.6 31.6 L38.4 32.3 L38.2 33.1 L38.1 33.9 L38.0 34.7 L38.0 35.4 L37.9 36.2 L38.0 37.0 L38.1 37.9 L38.2 38.7 L38.3 39.5 L38.6 40.3 L38.8 41.1 L39.1 41.9 L39.5 42.7 L39.9 43.5 L40.3 44.3 L40.8 45.1 L41.4 45.9 L41.9 46.7 L42.0 46.8 L42.0 46.9 L42.1 46.9 L42.1 47.0 L42.2 47.1 L42.2 47.2 L42.2 47.3 L42.3 47.3 L42.3 47.4 L42.4 47.5 L42.4 47.6 L42.4 47.7 L42.5 47.8 L42.5 47.9 L42.5 48.0 L42.3 48.0 L42.2 48.0 L42.0 48.0 L41.9 48.0 L41.8 48.0 L41.7 48.0 L41.6 48.0 L41.4 48.0 L41.3 48.0 L41.2 48.0 L41.1 48.0 L41.0 48.0 L40.9 48.0 L40.8 47.9 L40.1 47.8 L38.9 47.5 L37.7 47.1 L36.6 46.7 L35.5 46.1 L34.5 45.5 L33.5 44.8 L32.6 44.1 L31.7 43.3 L30.9 42.5 L30.1 41.6 L29.4 40.7 L28.8 39.7 L28.2 38.7 L27.7 37.6 L27.3 36.5 L27.0 35.4 L26.7 34.3 L26.5 33.1 L26.4 31.9 L26.4 30.7 L26.5 29.4 L26.6 28.2 L26.8 27.0 L27.1 25.7 L27.5 24.4 L28.0 23.2 L28.5 21.9 L29.1 20.7 L29.8 19.5 L30.6 18.3 L31.4 17.1 L32.4 15.9 L33.3 14.8 L34.4 13.7 L35.5 12.7 L36.7 11.7 L38.0 10.7 L39.3 9.7 L40.6 8.9 L42.0 8.0 L43.4 7.3 L44.9 6.5 L46.4 5.9 L48.0 5.3 L49.5 4.7 L51.1 4.3 L52.7 3.9 L54.4 3.5 L56.0 3.2 L57.6 3.0 L59.3 2.9 L60.9 2.8 L62.5 2.8 L64.1 2.9 L65.6 3.1 L67.2 3.3 L68.7 3.6 L70.2 3.9 L71.6 4.3 L73.0 4.8 L74.3 5.3 L75.6 5.9 L76.8 6.6 L78.0 7.3 L79.1 8.1 L80.2 8.9 L81.1 9.8 L82.0 10.7 L82.8 11.7 L83.6 12.7 L84.3 13.7 L84.8 14.8 L85.3 15.9 L85.7 17.0 L86.0 18.1 L86.3 19.3 L86.4 20.4 L86.5 21.6 L86.4 22.7 L86.3 23.3 L86.3 23.8 L86.2 24.3 L86.1 24.8 L86.0 25.4 L85.9 25.9 L85.8 26.4 L85.7 27.0 L85.6 27.5 L85.4 28.1 L85.2 28.6 L85.0 29.2 L84.7 29.8 L84.3 30.4ZM16.2 69.2 L17.1 69.5 L17.7 69.9 L18.1 70.2 L18.6 70.6 L19.0 71.0 L19.3 71.4 L19.7 71.9 L20.0 72.3 L20.3 72.7 L20.7 73.1 L21.0 73.5 L21.3 74.0 L21.6 74.4 L21.8 74.8 L22.2 75.4 L22.8 76.1 L23.3 76.7 L23.9 77.3 L24.4 77.9 L25.0 78.4 L25.7 78.9 L26.3 79.4 L26.9 79.8 L27.6 80.3 L28.3 80.7 L29.0 81.0 L29.7 81.4 L30.4 81.7 L31.2 81.9 L31.9 82.2 L32.6 82.4 L33.4 82.6 L34.2 82.8 L34.9 82.9 L35.7 83.0 L36.5 83.1 L37.3 83.2 L38.1 83.2 L38.9 83.2 L39.7 83.2 L40.4 83.2 L41.2 83.1 L42.0 83.0 L42.8 82.9 L43.6 82.8 L44.4 82.6 L45.2 82.4 L45.9 82.2 L46.7 82.0 L47.5 81.7 L48.2 81.5 L49.0 81.2 L49.7 80.8 L50.4 80.5 L51.1 80.1 L51.8 79.7 L52.5 79.3 L53.2 78.9 L53.9 78.4 L54.5 77.9 L55.1 77.4 L55.7 76.9 L56.3 76.4 L56.9 75.8 L57.4 75.2 L58.0 74.6 L58.4 74.0 L58.9 73.4 L59.4 72.7 L59.8 72.0 L60.2 71.3 L60.5 70.6 L60.8 69.9 L61.1 69.2 L61.4 68.4 L61.6 67.7 L61.8 66.9 L61.9 66.1 L62.0 65.3 L62.0 64.6 L62.1 63.8 L62.0 63.0 L61.9 62.1 L61.8 61.3 L61.7 60.5 L61.4 59.7 L61.2 58.9 L60.9 58.1 L60.5 57.3 L60.1 56.5 L59.7 55.7 L59.2 54.9 L58.6 54.1 L58.1 53.3 L58.0 53.2 L58.0 53.1 L57.9 53.1 L57.9 53.0 L57.8 52.9 L57.8 52.8 L57.8 52.7 L57.7 52.7 L57.7 52.6 L57.6 52.5 L57.6 52.4 L57.6 52.3 L57.5 52.2 L57.5 52.1 L57.5 52.0 L57.7 52.0 L57.8 52.0 L58.0 52.0 L58.1 52.0 L58.2 52.0 L58.3 52.0 L58.4 52.0 L58.6 52.0 L58.7 52.0 L58.8 52.0 L58.9 52.0 L59.0 52.0 L59.1 52.0 L59.2 52.1 L59.9 52.2 L61.1 52.5 L62.3 52.9 L63.4 53.3 L64.5 53.9 L65.5 54.5 L66.5 55.2 L67.4 55.9 L68.3 56.7 L69.1 57.5 L69.9 58.4 L70.6 59.3 L71.2 60.3 L71.8 61.3 L72.3 62.4 L72.7 63.5 L73.0 64.6 L73.3 65.7 L73.5 66.9 L73.6 68.1 L73.6 69.3 L73.5 70.6 L73.4 71.8 L73.2 73.0 L72.9 74.3 L72.5 75.6 L72.0 76.8 L71.5 78.1 L70.9 79.3 L70.2 80.5 L69.4 81.7 L68.6 82.9 L67.6 84.1 L66.7 85.2 L65.6 86.3 L64.5 87.3 L63.3 88.3 L62.0 89.3 L60.7 90.3 L59.4 91.1 L58.0 92.0 L56.6 92.7 L55.1 93.5 L53.6 94.1 L52.0 94.7 L50.5 95.3 L48.9 95.7 L47.3 96.1 L45.6 96.5 L44.0 96.8 L42.4 97.0 L40.7 97.1 L39.1 97.2 L37.5 97.2 L35.9 97.1 L34.4 96.9 L32.8 96.7 L31.3 96.4 L29.8 96.1 L28.4 95.7 L27.0 95.2 L25.7 94.7 L24.4 94.1 L23.2 93.4 L22.0 92.7 L20.9 91.9 L19.8 91.1 L18.9 90.2 L18.0 89.3 L17.2 88.3 L16.4 87.3 L15.7 86.3 L15.2 85.2 L14.7 84.1 L14.3 83.0 L14.0 81.9 L13.7 80.7 L13.6 79.6 L13.5 78.4 L13.6 77.3 L13.7 76.7 L13.7 76.2 L13.8 75.7 L13.9 75.2 L14.0 74.6 L14.1 74.1 L14.2 73.6 L14.3 73.0 L14.4 72.5 L14.6 71.9 L14.8 71.4 L15.0 70.8 L15.3 70.2 L15.7 69.6Z"/></symbol></svg>';
const srgMark=cls=>'<svg class="'+(cls||'')+'" viewBox="0 0 100 100" aria-hidden="true"><use href="#srgMark"/></svg>';
(function(){try{if(!document.getElementById('srgMark'))document.body.insertAdjacentHTML('beforeend',SURGE_SYM)}catch(_){}})();

const AI_IC={
  spark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 4.9L19 9.8l-5.1 1.9L12 17l-1.9-5.3L5 9.8l5.1-1.9z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
  chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>',
  file:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  brain:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h0a3 3 0 0 1-3-3"/></svg>',
  lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  info:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>'
};

function aiCard(h){
  return '<div class="ai-card" role="button" tabindex="0" data-k="'+esc(h.key)+'" aria-label="Start chatting with '+esc(h.name)+', an AI chatbot">'
   +'<span class="ai-ring" aria-hidden="true"></span><i class="xm-cap" aria-hidden="true"></i>'
   +'<div class="ai-main">'
     +'<div class="ai-top"><span class="ai-badge">'+AI_IC.spark+'AI chatbot</span><span class="ai-new">New</span><span class="ai-by">by Suki</span></div>'
     +'<div class="ai-head"><span class="ai-logo">'+srgMark()+'</span><div><div class="ai-title">'+esc(h.name)+'</div>'
       +'<div class="ai-sub">An AI assistant you can ask anything</div></div></div>'
     +'<p class="ai-desc">Homework help, essays, code, or just explaining stuff. Surge is an <b>AI</b> that answers in seconds. Drop in a PDF, Word doc or code file and it reads it, fixes it, or makes you a new one.</p>'
     +'<ul class="ai-feats">'
       +'<li>'+AI_IC.chat+'Ask anything</li><li>'+AI_IC.file+'Reads &amp; edits files</li>'
       +'<li>'+AI_IC.brain+'Remembers you</li><li>'+AI_IC.lock+'Chats stay on this device</li>'
     +'</ul>'
     +'<div class="ai-cta"><span class="ai-go">Start chatting'+AI_IC.arrow+'</span>'
       +'<span class="ai-meta">'+AI_IC.bolt+'Free · no sign-up · powered by Groq</span></div>'
   +'</div>'
   +'<div class="ai-demo" aria-hidden="true"><div class="ai-win">'
     +'<div class="ai-bar"><i></i><i></i><i></i><span>'+srgMark('m')+'Surge</span><b>GPT-OSS 120B</b></div>'
     +'<div class="ai-msgs">'
       +'<div class="ai-u">explain photosynthesis like I’m 12</div>'
       +'<div class="ai-b"><span class="ai-av">'+srgMark()+'</span><div class="ai-reply">'
         +'<span class="ai-dots"><i></i><i></i><i></i></span>'
         +'<p><span>Plants are basically solar-powered kitchens 🌱</span></p>'
         +'<p><span>They grab sunlight, water and CO₂ from the air</span></p>'
         +'<p><span>and cook it into sugar for energy, breathing</span></p>'
         +'<p><span>out the oxygen we need. Want a quick quiz?</span></p>'
       +'</div></div>'
     +'</div>'
     +'<div class="ai-input"><span>Message Surge</span><i>'+'<svg viewBox="0 0 24 24"><path d="M12 19V5m0 0-6 6m6-6 6 6"/></svg>'+'</i></div>'
   +'</div></div>'
   +'<p class="ai-fine">'+AI_IC.info+'Surge is an AI. It can make mistakes, so double-check anything important and don’t share passwords or private info.</p>'
  +'</div>';
}

/* The AI card's little chat loops forever, so it only plays while the card is fully on screen:
   scrolled away, or slid up under the frosted top bar (which would have to re-blur it), it pauses. */
let aiIO=null;
function aiWatch(){
  const c=document.querySelector('.ai-card');if(!c||!window.IntersectionObserver)return;
  if(aiIO)aiIO.disconnect();
  const top=Math.round(parseFloat(getComputedStyle(ROOT).getPropertyValue('--barh'))||64);
  aiIO=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('ai-idle',e.intersectionRatio<.98)),{rootMargin:'-'+top+'px 0px 0px 0px',threshold:[0,.98,1]});
  aiIO.observe(c);
}
/* The chat preview leans toward the cursor, a little, and only while the cursor is near it.
   One rAF-throttled listener; it writes two CSS variables and nothing else. */
let aiTiltRaf=0,aiTiltEv=null,aiTilted=false;
function aiTiltFrame(){
  aiTiltRaf=0;const e=aiTiltEv,d=document.querySelector('.ai-card:not(.ai-idle) .ai-demo');if(!d)return;
  const w=d.querySelector('.ai-win'),r=(w||d).getBoundingClientRect(),PAD=120;
  const near=e&&effects()!=='off'&&e.clientX>r.left-PAD&&e.clientX<r.right+PAD&&e.clientY>r.top-PAD&&e.clientY<r.bottom+PAD;
  if(!near){if(aiTilted){aiTilted=false;d.classList.remove('tilt');d.style.setProperty('--rx','0deg');d.style.setProperty('--ry','0deg')}return}
  const nx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2+PAD))),ny=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/(r.height/2+PAD)));
  aiTilted=true;d.classList.add('tilt');
  d.style.setProperty('--ry',(nx*9).toFixed(2)+'deg');d.style.setProperty('--rx',(-ny*6).toFixed(2)+'deg');
  d.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');d.style.setProperty('--gy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
}
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;aiTiltEv=e;if(!aiTiltRaf)aiTiltRaf=requestAnimationFrame(aiTiltFrame)},{passive:true});
document.addEventListener('pointerleave',()=>{aiTiltEv=null;if(!aiTiltRaf)aiTiltRaf=requestAnimationFrame(aiTiltFrame)});

/* ---- What's new: the list of updates lives in js/core/03b-updates.js ---- */
function wnBuild(){
  let bg=document.getElementById('wnBg');if(bg)return bg;
  const u=UPDATES[0],app=u.open?ALL.find(x=>x.name===u.open):null;
  const list=n=>'<ul class="wn-list">'+n.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
  bg=document.createElement('div');bg.className='modal-bg';bg.id='wnBg';
  bg.innerHTML='<div class="modal wn" role="dialog" aria-modal="true" aria-labelledby="wnTitle">'
   +'<button class="m-x" id="wnX" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
   +'<div class="mi">'+AI_IC.spark+'</div>'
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
