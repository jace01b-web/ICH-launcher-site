/* ======== js_viewer.js ======== */
const V=$('#viewer');let vCur=null,vText=null,vTok=0,vFr=$('#vFrame');
/* vBlockT is the timer behind the "this site won't embed" panel; vScroll is
   where the launcher was scrolled to when the viewer opened, so closing it
   puts you back on the same row of the same section rather than at the top. */
let vBlockT=0,vScroll=null;
function vFresh(){
  const f=document.createElement('iframe');f.id='vFrame';f.title='Viewer';
  f.setAttribute('allow','fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; geolocation; encrypted-media; picture-in-picture; display-capture; screen-wake-lock; gamepad');f.setAttribute('allowfullscreen','');
  vFr.replaceWith(f);vFr=f;return f;
}
/* ---- the loading screen ----
   Two honest states and nothing in between. When the loader can actually say
   how far along it is, the bar shows that figure. When it can't — a plain URL
   dropped into an iframe reports nothing at all — the bar runs as an
   indeterminate sweep rather than inventing a percentage.

   The wait itself is real: it is the launch delay from Settings, whatever
   the person set it to, and the message quotes that number rather than a
   hardcoded six. After six seconds a second line appears to say that taking
   longer is normal — it reassures, it does not cancel anything, and it is
   not an error. */
let vSlowT=0;
const delaySecs=()=>Math.round(loadDelay()/1000);
function vLoadReset(name){
  clearTimeout(vSlowT);
  const s=delaySecs();
  setT('vLoadTxt','Preparing '+name+'…');
  setT('vLoadSub',s>0
    ?'Most apps take around '+s+' second'+(s===1?'':'s')+' to start. Please don’t close this tab.'
    :'Getting it ready. Please don’t close this tab.');
  const bar=$('#vLoadBar'),fill=$('#vLoadFill'),sp=$('#vLoadSpin'),
        slow=$('#vLoadSlow'),act=$('#vLoadAct');
  if(bar){bar.hidden=false;bar.classList.add('ind')}      /* no real figure yet */
  if(fill)fill.style.width='';
  if(sp)sp.style.display='';
  if(slow)slow.hidden=true;
  if(act)act.innerHTML='';
  vSlowT=setTimeout(()=>{const e=$('#vLoadSlow');if(e)e.hidden=false},6000);
}
/* a real fraction from the repo loader: switch the bar to the true figure */
function vLoadProgress(fr,label,name){
  const bar=$('#vLoadBar'),fill=$('#vLoadFill');
  if(label)setT('vLoadTxt',label+' '+name+'…');
  if(fr>0&&fr<1){
    if(bar)bar.classList.remove('ind');
    if(fill)fill.style.width=(fr*100).toFixed(1)+'%';
  }else if(bar)bar.classList.add('ind');
}
function vLoadError(h){
  clearTimeout(vSlowT);
  setT('vLoadTxt','Couldn’t load '+h.name);
  setT('vLoadSub','Something actually went wrong this time — it isn’t just slow.');
  const bar=$('#vLoadBar'),sp=$('#vLoadSpin'),slow=$('#vLoadSlow'),act=$('#vLoadAct');
  if(bar)bar.hidden=true;
  if(sp)sp.style.display='none';
  if(slow)slow.hidden=true;
  if(act){
    act.innerHTML='<button class="btn pri sm" id="vRetry" type="button">Try again</button>'
                 +'<button class="btn ghost sm" id="vGiveUp" type="button">Close</button>';
    const r=$('#vRetry');if(r)r.onclick=()=>viewerOpen(h);
    const g=$('#vGiveUp');if(g)g.onclick=viewerClose;
  }
}
/* ---- the toolbar ----
   The bar's own height drives where the loading screen starts, so it is
   measured rather than assumed: it changes with the design, with the font
   setting, and on a phone where the buttons wrap. */
function vBarSync(){
  const bar=$('.vbar',V);
  if(!bar)return;
  const h=Math.round(bar.getBoundingClientRect().height);
  if(h>0)V.style.setProperty('--vbar',h+'px');
}
/* The app's own icon and host, so the bar says what you are looking at
   rather than just carrying a green dot. The icon is the same tile the card
   in the library uses, which is the point — it is the thing you clicked. */
function vIdent(h){
  const ic=$('#vIcon');
  if(ic){
    ic.style.background='';ic.style.color='';ic.textContent='';ic.innerHTML='';
    if(h&&h.main)ic.innerHTML=ichMark({label:"Itsuki's Chat Hub"});
    else if(h&&iconSrc(h))ic.innerHTML='<img src="'+iconSrc(h)+'" alt="">';
    else if(h){
      const c=HUB_COLORS[(h.color||'').toLowerCase()]||HUB_COLORS.grey;
      ic.style.background=c.bg;ic.style.color=c.fg;
      ic.textContent=String(h.icon||h.name.slice(0,2)).slice(0,3);
    }
  }
  setT('vName',h?h.name:'');
  const host=$('#vHost');
  if(host){
    let t='';
    if(h&&h.repo)t='Multi-file app';
    else if(h&&h.url){try{t=new URL(h.url,location.href).hostname.replace(/^www\./,'')}catch(_){t=''}}
    host.textContent=t;
  }
}

